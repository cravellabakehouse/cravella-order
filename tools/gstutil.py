"""One place for the GST sum, written to match the ordering app: GST = whole-rupee rounding (half up) of price x rate.
The rate comes from tools/share-gst.json, which the 15-minute sync copies from the live admin setting (0 = GST off)."""
import json, os, re
from decimal import Decimal, ROUND_HALF_UP
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rate():
    try: return Decimal(str(json.load(open(os.path.join(ROOT, 'tools/share-gst.json')))['rate']))
    except Exception: return Decimal('5')
def with_gst(price):
    """price: text like 'From \u20b9750 + taxes (500 g)'. Returns (amount including GST, wording), or (None, price) if no amount."""
    m = re.search(r'\u20b9\s*([\d,]+)', price)
    if not m: return None, price
    r = rate(); base = Decimal(m.group(1).replace(',', ''))
    if r == 0: return base, price
    amt = base + (base * r / 100).quantize(Decimal('1'), ROUND_HALF_UP)
    pct = format(r.normalize(), 'f')
    txt = re.sub(r'\u20b9\s*[\d,]+', '\u20b9%s' % format(amt, ',.0f'), price, count=1).replace('+ taxes', 'including %s%% GST' % pct)
    return amt, txt
