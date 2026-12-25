#!/usr/bin/env python3
"""Keeps the search-engine side of the site in step with the menu. Run after tools/gen_share.py.
Makes: about/index.html and policy/index.html (from the same text the app shows), sitemap.xml, robots.txt,
and the plain-text menu list inside index.html (between the SEOMENU markers; the app replaces it as soon as it loads)."""
import html, json, os, re, subprocess, sys
from gstutil import with_gst
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://order.cravellabakehouse.com'
e = html.escape
idx = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
items = json.load(open(os.path.join(ROOT, 'tools/share-items.json'), encoding='utf-8'))
SUF = {'muffin': 'Muffins', 'brownie': 'Brownies', 'blondie': 'Blondies', 'cookie': 'Cookies', 'cupcake': 'Cupcakes'}
def title(it):
    n, s = it['name'], SUF.get(it['kind'])
    return n if not s or n.lower().endswith(s.lower()) else n + ' ' + s

# --- About / Policy: read the POLICY text straight out of the app so there is one place to edit ---
m = re.search(r'const POLICY=(\[.*?\]\]);\nconst polBody', idx, re.S)
if not m: sys.exit('POLICY text not found in index.html')
POLICY = json.loads(subprocess.run(['node', '-e', 'console.log(JSON.stringify(' + m.group(1) + '))'],
                                   capture_output=True, text=True, check=True).stdout)
def body(ps):
    out = []
    for x in ps:
        if x.startswith('## '): out.append('<h3>%s</h3>' % e(x[3:]))
        else: out.append('<p>%s</p>' % re.sub(r'^\*\*(.+?)\*\*', r'<b>\1</b>', e(x)))
    return '\n'.join(out)
STYLE = ('<style>body{margin:0;font-family:system-ui,sans-serif;background:#fffdf6;color:#3b2416;line-height:1.55}'
         'main{max-width:640px;margin:0 auto;padding:20px 16px 48px}h1{font-size:28px}h2{font-size:20px;margin-top:28px}h3{font-size:17px;margin-top:20px}'
         'a{color:#b4532a}.b{display:inline-block;margin:18px 0;padding:13px 26px;border-radius:999px;background:#b4532a;color:#fff;font-weight:700;text-decoration:none}</style>')
def page(path, ttl, desc, h1, inner):
    d = os.path.join(ROOT, path); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(ttl)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}/{path}/">
<meta name="robots" content="index,follow">
{STYLE}</head><body><main>
<p><a href="/">&larr; Cravella Bake House: order eggless cakes</a></p>
<h1>{e(h1)}</h1>
{inner}
<p><a class="b" href="/">See the menu and order</a></p>
<p style="font-size:13px;color:#7d6a58">Cravella Bake House, DS Max Synergy, Agrahara Layout, Yelahanka, Bengaluru 560064 · <a href="/about/">About us</a> · <a href="/policy/">Our policy</a></p>
</main></body></html>
''')
about = POLICY[0]
page('about', 'About Cravella Bake House | Eggless Home Bakery, Yelahanka, Bengaluru',
     'The story of Cravella Bake House, a 100% eggless home bakery in Yelahanka, Bengaluru, baking cakes, cupcakes, brownies and cookies fresh to order.',
     'About Cravella Bake House', body(about[2]))
pol = ''.join('<h2>%s</h2>\n%s\n' % (e(t), body(ps)) for t, ic, ps in POLICY[1:])
pol += '<p>Delivery is within Bengaluru, Karnataka only. Delivery is booked through Porter and paid by you directly to the courier.</p>'
page('policy', 'Our Policy | Cravella Bake House, Yelahanka, Bengaluru',
     'Ordering, payment, delivery, cancellation and refund policy of Cravella Bake House, an eggless home bakery in Yelahanka, Bengaluru.',
     'Our policy', pol)

# --- plain-text menu list for search engines, inside the page (replaced by the app on load) ---
groups = [('cake', 'Eggless cakes'), ('cupcake', 'Eggless cupcakes'), ('brownie', 'Eggless brownies'), ('blondie', 'Eggless blondies'),
          ('muffin', 'Eggless muffins'), ('cookie', 'Eggless cookies')]
parts = ['<section><h2>Eggless cakes, cupcakes, brownies and cookies in Yelahanka, Bengaluru</h2>']
for k, label in groups:
    li = [it for it in items if it['kind'] == k]
    if not li: continue
    parts.append('<h3>%s</h3><ul>' % label)
    for it in li:
        parts.append('<li><a href="/p/%s/">%s</a>: %s</li>' % (it['id'], e(title(it)), e(re.sub(r'including [\d.]+% GST', 'incl. GST', with_gst(it['price'])[1]))))
    parts.append('</ul>')
parts.append('<p><a href="/about/">About us</a> · <a href="/policy/">Our policy</a></p></section>')
block = '<!--SEOMENU-->' + ''.join(parts) + '<!--/SEOMENU-->'
idx2, n = re.subn(r'<!--SEOMENU-->.*?<!--/SEOMENU-->', lambda _: block, idx, flags=re.S)
if n != 1: sys.exit('SEOMENU marker missing in index.html')
if idx2 != idx: open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(idx2)

# --- sitemap + robots ---
urls = ['/', '/about/', '/policy/'] + ['/p/%s/' % it['id'] for it in items]
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join('<url><loc>%s%s</loc></url>\n' % (SITE, u) for u in urls) + '</urlset>\n')
open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(
    'User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n' % SITE)
print('seo files made:', len(urls), 'urls')
