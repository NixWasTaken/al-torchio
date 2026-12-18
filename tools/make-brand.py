"""Extracts Al Torchio's brand assets from the official menu PDF (cover page).

  logo (handwritten "alTorchio", 5 vector shapes) + tagline "good food | good mood" (17 shapes)
      → src/data/brand.json   (path data, coordinates rounded to 0.01 pt)

The contour-line corners (public/brand/contour-{left,right}.webp, white on transparent) were cut
once from a 3x render of the same cover's line pattern; they are not regenerated here.

Usage: python3 -I tools/make-brand.py <cover.svg from `pdftocairo -svg -f 1 -l 1 menu.pdf`>
"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
svg = open(sys.argv[1]).read()
body = svg[svg.index('</defs>'):]
white = re.findall(r'<path\b[^>]*fill="rgb\(100%, 100%, 100%\)"[^>]*\sd="([^"]*)"', body)
assert len(white) == 22, len(white)
r2 = lambda d: re.sub(r'-?\d+\.\d+', lambda m: f"{float(m.group(0)):.2f}".rstrip('0').rstrip('.'), re.sub(r'\s+', ' ', d.strip()))
mark, tagline = [r2(d) for d in white[:5]], [r2(d) for d in white[5:]]
brand = {
  'source': 'Menu ufficiale Al Torchio (copertina), 18/12/2026',
  'colors': {'olive': '#998d66'},
  'markViewBox': '122 291 350 142',      # logo only
  'lockupViewBox': '122 291 350 146',    # logo + tagline
  'mark': mark, 'tagline': tagline,
}
out = ROOT / 'src' / 'data' / 'brand.json'
json.dump(brand, open(out, 'w'), indent=1)
print('brand.json', out.stat().st_size, 'bytes; mark', sum(map(len, mark)), 'tagline', sum(map(len, tagline)))
