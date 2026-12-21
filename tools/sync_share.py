#!/usr/bin/env python3
"""Keeps the WhatsApp/Facebook link-preview pages (p/<id>/) in step with the live menu.
Reads the live menu JSON (from dump_live_menu.mjs) on stdin, updates tools/share-items.json and
tools/share-photos.json, then the caller runs gen_share.py. Refuses to change anything if the data looks wrong."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
live = json.load(sys.stdin)
items, photos = live['items'], live['photos']
bad = [i['id'] for i in items if re.search(r'NaN|undefined|null|Infinity', i['price'] + i['name'])]
if len(items) < 25 or bad or not isinstance(photos, dict) or len(photos) < 10:
    sys.exit('Live menu looks wrong (items=%d, bad=%s). Nothing changed.' % (len(items), bad))
P = os.path.join(ROOT, 'tools/share-items.json')
old = json.load(open(P, encoding='utf-8'))
byid = {i['id']: i for i in old}
liveids = {i['id'] for i in items}
out = []
for it in old:                                   # keep the existing order and wording
    l = next((x for x in items if x['id'] == it['id']), None)
    if not l: continue                           # removed from the menu
    n = dict(it); n['name'] = l['name']; n['price'] = l['price']
    if l['desc'] and not it.get('desc'): n['desc'] = l['desc']
    out.append(n)
for l in items:                                  # new items you added in admin
    if l['id'] not in byid:
        out.append({'id': l['id'], 'kind': l['kind'], 'name': l['name'], 'desc': l['desc'] or l['name'], 'price': l['price']})
with open(P, 'w', encoding='utf-8') as f:
    f.write('[\n' + ',\n'.join(json.dumps(i, ensure_ascii=False, separators=(',', ':')) for i in out) + '\n]\n')
ph = {i['id']: photos[i['id']] for i in out if photos.get(i['id'])}
with open(os.path.join(ROOT, 'tools/share-photos.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps(ph, separators=(',', ':')) + '\n')
g = live.get('gst')
if isinstance(g, (int, float)) and 0 <= g <= 28:      # live GST rate from admin (0 = GST off); kept if the dump lacks it
    with open(os.path.join(ROOT, 'tools/share-gst.json'), 'w', encoding='utf-8') as f:
        f.write(json.dumps({'rate': g}) + '\n')
print('synced %d items, %d photos' % (len(out), len(ph)))
