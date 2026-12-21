#!/usr/bin/env python3
"""Makes one small preview page per product at p/<id>/index.html so WhatsApp can show a card
(photo, name, starting price, description). Run again after prices, descriptions or photos change.
Reads tools/share-items.json (a snapshot of the live menu) and updates the SHP list in index.html and admin.html."""
import json, html, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gstutil import with_gst
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://order.cravellabakehouse.com'
API = 'https://cravella-api.connect-679.workers.dev'
items = json.load(open(os.path.join(ROOT, 'tools/share-items.json'), encoding='utf-8'))
# photo versions from admin (tools/share-photos.json: id -> version). Re-copy after photos change, then re-run.
PH = json.load(open(os.path.join(ROOT, 'tools/share-photos.json'), encoding='utf-8')) if os.path.exists(os.path.join(ROOT, 'tools/share-photos.json')) else {}
SUF = {'muffin': 'Muffins', 'brownie': 'Brownies', 'blondie': 'Blondies', 'cookie': 'Cookies', 'cupcake': 'Cupcakes'}
def title(it):
    n, s = it['name'], SUF.get(it['kind'])
    return n if not s or n.lower().endswith(s.lower()) else n + ' ' + s
os.makedirs(os.path.join(ROOT, 'p/img'), exist_ok=True)
ids = []
for it in items:
    i = it['id']; t = title(it); e = html.escape
    if PH.get(i):
        pic = '%s/?mp=%s&v=%s' % (API, i, PH[i])
    elif it.get('img'):
        im = Image.open(os.path.join(ROOT, it['img'])).convert('RGB'); im.thumbnail((800, 800))
        im.save(os.path.join(ROOT, 'p/img/%s.jpg' % i), 'JPEG', quality=85)
        pic = '%s/p/img/%s.jpg' % (SITE, i)
    else:
        pic = '%s/?mp=%s' % (API, i)
    d0 = it['desc'].strip()
    if d0 and d0[-1] not in '.!?': d0 += '.'
    desc = (it['price'] + '. ' + d0 + ' 100% eggless, baked fresh to order.').replace('..', '.')
    go = '/?item=%s&src=share' % i
    # A real, readable product page (so Google can index each item). It no longer jumps straight to the app:
    # the customer sees the photo and details and taps "Order this".
    alt = '%s, 100%% eggless, baked fresh to order in Yelahanka, Bengaluru' % t
    m = re.search(r'\u20b9\s*([\d,]+)', it['price'])
    gst_amt, gst_txt = with_gst(it['price'])
    ld = {'@context': 'https://schema.org', '@type': 'Product', 'name': t, 'image': pic,
          'description': desc, 'brand': {'@type': 'Brand', 'name': 'Cravella Bake House'},
          'category': SUF.get(it['kind'], 'Cakes') if it['kind'] != 'cake' else 'Cakes'}
    if m and gst_amt is not None:
        ld['offers'] = {'@type': 'Offer', 'priceCurrency': 'INR', 'price': str(gst_amt),
                        'url': '%s/p/%s/' % (SITE, i), 'availability': 'https://schema.org/InStock',
                        'seller': {'@type': 'Organization', 'name': 'Cravella Bake House'}}
    page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(t)} | Eggless, Yelahanka Bengaluru | Cravella Bake House</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}/p/{i}/">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:site_name" content="Cravella Bake House">
<meta property="og:title" content="{e(t)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}/p/{i}/"><meta property="og:image" content="{e(pic)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace('</', '<\\/')}</script>
<style>body{{margin:0;font-family:system-ui,sans-serif;background:#fff3dc;color:#3a1f12}}main{{max-width:560px;margin:0 auto;padding:20px 16px 40px;text-align:center}}
img{{width:100%;max-width:420px;border-radius:16px;background:#fff}}h1{{font-size:26px;margin:14px 0 6px}}.pr{{font-weight:700;font-size:18px}}
.b{{display:inline-block;margin:18px 6px 6px;padding:13px 26px;border-radius:999px;background:#b4532a;color:#fff;font-weight:700;text-decoration:none}}
.b.o{{background:none;color:#b4532a;border:1px solid #b4532a}}small{{display:block;margin-top:18px;color:#7d6a58}}a{{color:#b4532a}}</style>
</head><body><main>
<p><a href="/">Cravella Bake House</a></p>
<img src="{e(pic)}" alt="{e(alt)}" width="420" height="420">
<h1>{e(t)}</h1>
<p class="pr">{e(gst_txt or it['price'])}</p>
<p>{e(d0)}</p>
<p>100% eggless, baked fresh to order in our private home bakery kitchen in Yelahanka, Bengaluru. Delivery within Bengaluru, charged extra at the actual Porter fare based on distance.</p>
<a class="b" href="{go}">Order this</a><a class="b o" href="/">See the full menu</a>
<small>Cravella Bake House, DS Max Synergy, C-246, Agrahara Layout, Yelahanka, Bengaluru 560064 · <a href="/about/">About us</a> · <a href="/policy/">Our policy</a></small>
</main></body></html>
'''
    d = os.path.join(ROOT, 'p', i); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page)
    ids.append(i)
line = '/*SHP*/const SHP=%s;/*/SHP*/' % json.dumps(ids)
for f in ('index.html', 'admin.html'):
    p = os.path.join(ROOT, f); s = open(p, encoding='utf-8').read()
    s2, n = re.subn(r'/\*SHP\*/.*?/\*/SHP\*/', lambda m: line, s, flags=re.S)
    if n != 1: sys.exit('marker missing in ' + f)
    open(p, 'w', encoding='utf-8').write(s2)
print('made', len(ids), 'pages')
