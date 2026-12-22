#!/usr/bin/env python3
"""Descarga los mapas oficiales de Foxhole (War API de Clapfoot) y los deja en mapas/.

Uso: python3 herramientas/mapas.py  (desde la carpeta del repositorio)
Volver a ejecutarlo al empezar una guerra nueva por si cambian las regiones.
"""
import io, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

API = 'https://war-service-live.foxholeservices.com/api/worldconquest'
IMG = 'https://raw.githubusercontent.com/clapfoot/warapi/master/Images/Maps/'
OUT = 'mapas'
TMP = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mapas-tga'
NOMBRES = {  # nombres con apóstrofe o artículo
    'Callahans': "Callahan's", 'Allods': "Allod's", 'Morgens': "Morgen's", 'Kings': "King's",
    'Fishermans': "Fisherman's", 'Pipers': "Piper's", 'Callums': "Callum's", 'Olavis': "Olavi's",
    'Reavers': "Reaver's",
}
ESPECIALES = {'LinnMercy': 'The Linn of Mercy', 'LochMor': 'Loch Mór', 'DeadLands': 'Deadlands', 'Deadlands': 'Deadlands',
              'Heartlands': 'The Heartlands', 'Oarbreaker': 'The Oarbreaker Isles', 'DrownedVale': 'The Drowned Vale',
              'Clahstra': 'The Clahstra', 'Gutter': 'The Gutter'}

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'tablon-actividades'}), timeout=60) as r:
        return r.read()

def nombre(mid):
    base = mid[:-3] if mid.endswith('Hex') else mid
    if base in ESPECIALES: return ESPECIALES[base]
    return ' '.join(NOMBRES.get(w, w) for w in re.findall(r'[A-Z][a-z]*', base))

def una(mid):
    key = re.sub(r'hex$', '', mid.lower())
    fn = next((f for f in FILES if re.sub(r'^map|hex\.tga$', '', f.lower()) == key), None)
    if not fn: return None
    tga = os.path.join(TMP, fn)
    if not os.path.exists(tga):
        open(tga, 'wb').write(get(IMG + fn))
    im = Image.open(tga).convert('RGBA')
    w = 720; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, mid + '.webp'), 'WEBP', quality=72, method=6)
    try:
        st = json.loads(get(f'{API}/maps/{mid}/static'))
        t = [[i['text'], round(i['x'], 4), round(i['y'], 4), 1 if i.get('mapMarkerType') == 'Major' else 0]
             for i in st.get('mapTextItems', []) if i.get('text')]
    except Exception:
        t = []
    return {'id': mid, 'n': nombre(mid), 'r': round(im.height / im.width, 4), 't': t}

os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
FILES = [f['name'] for f in json.loads(get('https://api.github.com/repos/clapfoot/warapi/contents/Images/Maps'))]
maps = json.loads(get(API + '/maps'))
with ThreadPoolExecutor(8) as ex:
    res = [r for r in ex.map(una, maps) if r]
res.sort(key=lambda r: r['n'].replace('The ', ''))
json.dump(res, open(os.path.join(OUT, 'regiones.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(res), 'regiones;', 'sin imagen:', [m for m in maps if m not in {r['id'] for r in res}])
