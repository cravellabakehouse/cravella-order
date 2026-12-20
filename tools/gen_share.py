#!/usr/bin/env python3
"""Makes one small preview page per product at p/<id>/index.html so WhatsApp can show a card
(photo, name, starting price, description). Run again after prices, descriptions or photos change.
Reads tools/share-items.json (a snapshot of the live menu) and updates the SHP list in index.html and admin.html."""
import json, html, os, re, sys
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
    page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(t)} | Cravella Bake House</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}/p/{i}/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Cravella Bake House">
<meta property="og:title" content="{e(t)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}/p/{i}/"><meta property="og:image" content="{e(pic)}">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url={go}">
<script>location.replace("{go}"+location.hash)</script>
</head><body style="font-family:sans-serif;background:#fff3dc;color:#3a1f12;text-align:center;padding:40px 16px">
<p>Opening {e(t)}…</p><p><a href="{go}">Tap here if the page does not open</a></p></body></html>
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
