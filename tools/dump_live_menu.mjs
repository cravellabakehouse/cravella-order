// Opens the live ordering site in a headless browser, waits for the live settings (prices, names,
// photos, items you added in admin) to load, and prints the menu as JSON. Used by sync_share.py.
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = process.env.SITE_URL || 'https://order.cravellabakehouse.com/';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(SITE + '?sp=1&sync=' + Date.now(), { waitUntil: 'load' });
await p.waitForFunction(() => window.CB_CFG_READY === 1, null, { timeout: 60000 });
await p.waitForTimeout(2500);
const out = await p.evaluate(async () => {
  const f = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const del = id => (CFG.del || []).includes(id);
  const items = [];
  MENU.cakes.filter(c => !c.bento && !del(c.id)).forEach(c => {
    const ws = c.weights || MENU.weights, p = Math.min(...c.creams.map(x => x.prices[0]).filter(n => n > 0));
    items.push({ id: c.id, kind: 'cake', name: c.name, desc: c.desc || '',
      price: c.custom ? 'From ' + f(c.creams[0].prices[0]) + ' per kg + taxes' : 'From ' + f(p) + ' + taxes (' + kgLabel(ws[0]) + ')' });
  });
  pcTop(MENU.cupcakes).filter(d => !del(d.id)).forEach(d => items.push({ id: d.id, kind: 'cupcake', name: d.name, desc: d.desc || '',
    price: 'From ' + f(Math.min(...pcVars(d).map(x => x.box))) + ' + taxes · box of ' + d.size }));
  [['muffin', MENU.muffins], ['brownie', MENU.brownies], ['blondie', MENU.blondies || []]].forEach(([k, a]) =>
    a.filter(d => !del(d.id)).forEach(d => items.push({ id: d.id, kind: k, name: d.name, desc: d.desc || '',
      price: 'Box of ' + d.size + ' · ' + f(d.box) + ' + taxes' })));
  MENU.cookies.filter(d => !del(d.id)).forEach(d => items.push({ id: d.id, kind: 'cookie', name: d.name, desc: d.desc || '',
    price: f(d.rate) + ' per 250 g + taxes' }));
  const photos = await (await fetch(API_URL + '?mp=_map&c=' + Date.now(), { cache: 'no-store' })).json();
  let gst = null; try { gst = typeof GSTR === 'function' ? GSTR() : null; } catch (e) {}
  return { items, photos, gst };
});
await b.close();
console.log(JSON.stringify(out));
