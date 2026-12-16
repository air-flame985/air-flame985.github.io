from pathlib import Path
import json
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'site-media' / 'nav-emblems-svg'
OUT.mkdir(parents=True, exist_ok=True)
source = cv2.imdecode(np.fromfile(str(ROOT / 'reference/source/DXTR-Denimals.jpg'), dtype=np.uint8), cv2.IMREAD_COLOR)
crops = {'projects': (240, 30, 363, 181), 'blog': (375, 205, 550, 370), 'github': (387, 1063, 540, 1220)}
traces = {}
for name, (x0, y0, x1, y1) in crops.items():
    crop = source[y0:y1, x0:x1]
    cv2.imencode('.png', crop)[1].tofile(str(OUT / (name + '-source.png')))
    if name == 'github':
        cv2.imencode('.png', cv2.resize(crop, None, fx=4, fy=4, interpolation=cv2.INTER_NEAREST))[1].tofile(str(OUT / 'source-zoom.png'))
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    gray = cv2.resize(gray, None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC)
    gray = cv2.GaussianBlur(gray, (5,5), .8)
    _, mask = cv2.threshold(gray, 112, 255, cv2.THRESH_BINARY)
    if name == 'github':
        # Remove the insect only, preserving the surrounding wreath and symbols.
        insect = np.array([[46,39],[96,39],[87,48],[118,45],[123,55],[114,64],
                           [108,67],[108,77],[86,78],[90,94],[85,109],[54,109],
                           [57,94],[54,82],[61,76],[35,77],[32,68],[41,66],
                           [24,56],[23,46],[44,49],[60,57]], np.int32) * 4
        cv2.fillPoly(mask, [insect], 0)
        cv2.rectangle(mask, (24*4,43*4), (122*4,77*4), 0, -1)
        cv2.rectangle(mask, (44*4,38*4), (99*4,62*4), 0, -1)
        cv2.rectangle(mask, (54*4,77*4), (90*4,109*4), 0, -1)
    # Trace at source resolution; no synthetic ornamental geometry is added.
    contours, hierarchy = cv2.findContours(mask, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
    paths = []
    for contour in contours:
        if cv2.contourArea(contour) < 12.8:
            continue
        contour = cv2.approxPolyDP(contour, .85, True).reshape(-1, 2) / 4
        if len(contour) < 3:
            continue
        paths.append('M' + 'L'.join(f'{x:g},{y:g}' for x,y in contour) + 'Z')
    traces[name] = {'width': x1-x0, 'height': y1-y0, 'path': ''.join(paths)}
(OUT / 'traced-geometry.json').write_text(json.dumps(traces), encoding='utf-8')
print('Traced source contours:', ', '.join(traces))
