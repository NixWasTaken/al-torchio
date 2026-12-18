"""Renders the static "Dove siamo" map from open data (no embeds, no third-party requests at runtime).

Input : .tmp/strigno-map.json  (Overture Maps release 2026-12-16.0, transportation/buildings/water
        around Via Marconi 11; Overture's road and building data derive from OpenStreetMap, ODbL)
Output: public/map/strigno.svg  (line drawing, transparent background, colours via currentColor)
        src/data/map.json       (pin + label positions in % of the frame, for HTML overlays)

Run with: python3 -I tools/make-map.py .tmp/strigno-map.json
"""
import json
import math
import sys
from pathlib import Path

from shapely import wkt
from shapely.geometry import LineString, Polygon, MultiPolygon, MultiLineString, box

ROOT = Path(__file__).resolve().parent.parent
src = json.load(open(sys.argv[1]))
PIN = (11.5219745, 46.0667484)            # Google Maps position of Ristorante Pizzeria Al Torchio
W_PX, H_PX = 1200, 640                    # frame (≈ 15:8)
M_PER_PX = 0.62                           # ≈ 745 m × 400 m on screen

k_lon = 111320 * math.cos(math.radians(PIN[1]))
k_lat = 110574


def project(lon, lat):
    x = (lon - PIN[0]) * k_lon / M_PER_PX + W_PX * 0.5
    y = (PIN[1] - lat) * k_lat / M_PER_PX + H_PX * 0.52
    return x, y


frame = box(-20, -20, W_PX + 20, H_PX + 20)


def to_px(geom):
    def ring(coords):
        return [project(x, y) for x, y in coords]
    if isinstance(geom, LineString):
        return LineString(ring(geom.coords))
    if isinstance(geom, MultiLineString):
        return MultiLineString([LineString(ring(g.coords)) for g in geom.geoms])
    if isinstance(geom, Polygon):
        return Polygon(ring(geom.exterior.coords), [ring(i.coords) for i in geom.interiors])
    if isinstance(geom, MultiPolygon):
        return MultiPolygon([to_px(g) for g in geom.geoms])
    return None


def d_line(g):
    parts = [g] if isinstance(g, LineString) else list(getattr(g, 'geoms', []))
    out = []
    for p in parts:
        if not isinstance(p, LineString) or len(p.coords) < 2:
            continue
        pts = [f'{x:.1f} {y:.1f}' for x, y in p.coords]
        out.append('M' + ' L'.join(pts))
    return ''.join(out)


def d_poly(g):
    polys = [g] if isinstance(g, Polygon) else list(getattr(g, 'geoms', []))
    out = []
    for p in polys:
        if not isinstance(p, Polygon) or p.is_empty:
            continue
        pts = [f'{x:.1f} {y:.1f}' for x, y in p.exterior.coords[:-1]]
        if len(pts) >= 3:
            out.append('M' + ' L'.join(pts) + 'Z')
    return ''.join(out)


# road classes → stroke width (px at 1200 wide) and layer
ROAD = {
    'secondary': 7.0, 'tertiary': 6.0, 'residential': 4.6, 'unclassified': 4.2, 'living_street': 4.2,
    'pedestrian': 3.2, 'service': 2.6, 'track': 1.6, 'footway': 1.2, 'path': 1.2, 'steps': 1.2, 'unknown': 1.6,
}

buildings, water = [], []
roads = {c: [] for c in ROAD}
marconi = []
for r in src['data']['building']:
    g = to_px(wkt.loads(r['wkt']))
    if g is None:
        continue
    g = g.simplify(0.4).intersection(frame)
    if not g.is_empty:
        buildings.append(d_poly(g))
for r in src['data']['water']:
    g = to_px(wkt.loads(r['wkt']))
    if g is None:
        continue
    g = g.simplify(0.6).intersection(frame)
    if not g.is_empty:
        water.append(d_line(g) if 'Line' in g.geom_type else d_poly(g))
for r in src['data']['segment']:
    if r['class'] not in ROAD or (r['name'] or '').startswith('Nuova ferrovia'):
        continue
    g = to_px(wkt.loads(r['wkt']))
    if g is None:
        continue
    g = g.simplify(0.4).intersection(frame)
    if g.is_empty:
        continue
    d = d_line(g)
    if (r['name'] or '') in ('Via Guglielmo Marconi', 'Via Marconi'):
        marconi.append(d)
    else:
        roads[r['class']].append(d)

px, py = project(*PIN)
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W_PX} {H_PX}" fill="none" stroke-linecap="round" stroke-linejoin="round">']
svg.append(f'<path d="{"".join(buildings)}" fill="#f6efdc" fill-opacity=".09" stroke="#f6efdc" stroke-opacity=".22" stroke-width=".8"/>')
if water:
    svg.append(f'<path d="{"".join(water)}" stroke="#f6efdc" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="2 5"/>')
for cls in ['path', 'footway', 'steps', 'track', 'unknown']:
    if roads[cls]:
        svg.append(f'<path d="{"".join(roads[cls])}" stroke="#f6efdc" stroke-opacity=".32" stroke-width="{ROAD[cls]}" stroke-dasharray="1 4"/>')
for cls in ['service', 'pedestrian', 'unclassified', 'living_street', 'residential', 'tertiary', 'secondary']:
    if roads[cls]:
        svg.append(f'<path d="{"".join(roads[cls])}" stroke="#f6efdc" stroke-opacity="{.42 if cls == "service" else .62}" stroke-width="{ROAD[cls]}"/>')
if marconi:
    svg.append(f'<path d="{"".join(marconi)}" stroke="#efd57c" stroke-width="5.4"/>')
svg.append('</svg>')
out = ROOT / 'public' / 'map' / 'strigno.svg'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(''.join(svg))


def pct(lon, lat):
    x, y = project(lon, lat)
    return round(100 * x / W_PX, 2), round(100 * y / H_PX, 2)


# label anchors: a point near the middle of each named street segment that falls inside the frame
labels = {}
for r in src['data']['segment']:
    n = r['name']
    if n not in ('Via Guglielmo Marconi', 'Piazza Quattro Novembre', 'Via Roma', 'Strada Provinciale 78 del Tesino'):
        continue
    g = wkt.loads(r['wkt'])
    mid = g.interpolate(0.5, normalized=True)
    x, y = pct(mid.x, mid.y)
    if 6 < x < 94 and 8 < y < 92:
        labels.setdefault(n, (x, y))

json.dump({
    'frame': [W_PX, H_PX],
    'pin': dict(zip(('x', 'y'), (round(100 * px / W_PX, 2), round(100 * py / H_PX, 2)))),
    'labels': [{'name': k, 'x': v[0], 'y': v[1]} for k, v in labels.items()],
    'scale': {'meters': 100, 'px': round(100 / M_PER_PX, 1)},
    'attribution': '© OpenStreetMap contributors · Overture Maps Foundation (ODbL)',
}, open(ROOT / 'src' / 'data' / 'map.json', 'w'), indent=1)
print('svg bytes', out.stat().st_size, 'labels', labels.keys())
