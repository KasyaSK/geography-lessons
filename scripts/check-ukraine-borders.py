"""Перевірка геометрії Криму та Севастополя в локальних GeoJSON."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1] / 'assets' / 'maps'
def contains_ring(p, ring):
    x, y = p
    inside = False
    for a, b in zip(ring, ring[1:]):
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]:
            inside = not inside
    return inside
def contains(p, f):
    g = f['geometry']
    polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
    return any(contains_ring(p, poly[0]) and not any(contains_ring(p, h) for h in poly[1:]) for poly in polys)
points = {'Сімферополь': (34.1024,44.9521), 'Севастополь': (33.5264,44.6167), 'Центральний Крим': (34.3,45.55), 'Східний Крим': (36.2,45.3), 'Київ': (30.52,50.45), 'Луганськ': (39.67,48.57)}
for name in ('world-countries-ukraine-110m.geojson','europe-recognized-50m.geojson','ukraine-recognized-50m.geojson'):
    data = json.loads((root/name).read_text(encoding='utf8'))
    features = data['features'] if data['type']=='FeatureCollection' else [data]
    ua = next(f for f in features if f['id']=='804')
    ru = next((f for f in features if f['id']=='643'), None)
    for label, point in points.items():
        assert contains(point, ua), (name, label, 'не в Україні')
        if ru:
            assert not contains(point, ru), (name, label, 'помилково в Росії')
    print(name, 'OK')
