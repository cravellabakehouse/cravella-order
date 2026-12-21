#!/usr/bin/env python3
"""Makes google-feed.csv, a product list in Google Merchant Center's format, from the same menu snapshot
(tools/share-items.json) that the product pages use. Run after tools/gen_share.py. The file is separate from
catalog.csv, which other tools may use. Prices are the 'from' prices shown on the site (shown here including GST)."""
import csv, json, os, re
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gstutil import with_gst
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://order.cravellabakehouse.com'
API = 'https://cravella-api.connect-679.workers.dev'
items = json.load(open(os.path.join(ROOT, 'tools/share-items.json'), encoding='utf-8'))
ph_path = os.path.join(ROOT, 'tools/share-photos.json')
PH = json.load(open(ph_path, encoding='utf-8')) if os.path.exists(ph_path) else {}
SUF = {'muffin': 'Muffins', 'brownie': 'Brownies', 'blondie': 'Blondies', 'cookie': 'Cookies', 'cupcake': 'Cupcakes'}
CAT = {'cake': 'Food, Beverages & Tobacco > Food Items > Bakery > Cakes & Dessert Bars',
       'cupcake': 'Food, Beverages & Tobacco > Food Items > Bakery > Cakes & Dessert Bars',
       'brownie': 'Food, Beverages & Tobacco > Food Items > Bakery > Cakes & Dessert Bars',
       'blondie': 'Food, Beverages & Tobacco > Food Items > Bakery > Cakes & Dessert Bars',
       'muffin': 'Food, Beverages & Tobacco > Food Items > Bakery > Muffins',
       'cookie': 'Food, Beverages & Tobacco > Food Items > Bakery > Cookies'}
def incl(price):
    return with_gst(price)
def title(it):
    n, s = it['name'], SUF.get(it['kind'])
    return n if not s or n.lower().endswith(s.lower()) else n + ' ' + s
rows = []
for it in items:
    if it['id'] == 'custom': continue  # priced per kg as a service, not a fixed product
    m = re.search(r'\u20b9\s*([\d,]+)', it['price'])
    if not m: continue
    i = it['id']
    if PH.get(i): pic = '%s/?mp=%s&v=%s' % (API, i, PH[i])
    elif it.get('img'): pic = '%s/p/img/%s.jpg' % (SITE, i)
    else: pic = '%s/?mp=%s' % (API, i)
    size = re.search(r'\(([^)]*g)\)', it['price']) or re.search(r'(box of \d+)', it['price'], re.I)
    t = '%s (eggless%s)' % (title(it), ', ' + size.group(1) if size else '')
    d = (it['desc'].strip().rstrip('.') + '. ' if it['desc'].strip() else '') + \
        '100% eggless, baked fresh to order in Yelahanka, Bengaluru. Delivery within Bengaluru, charged extra at the actual Porter fare based on distance. ' + incl(it['price'])[1] + '.'
    rows.append({'id': i, 'title': t, 'description': d, 'link': '%s/p/%s/' % (SITE, i), 'image_link': pic,
                 'availability': 'in_stock', 'price': '%s.00 INR' % incl(it['price'])[0], 'condition': 'new',
                 'brand': 'Cravella Bake House', 'identifier_exists': 'no', 'product_type': it['kind'], 'google_product_category': CAT[it['kind']]})
with open(os.path.join(ROOT, 'google-feed.csv'), 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print('feed rows:', len(rows))
