"""Convierte los dibujos de herramientas/svg en img/*.webp usando Chrome sin ventana.
Las imágenes ya pintadas gastan mucha menos memoria gráfica que los SVG, y aquí casi todos tienen Foxhole abierto.
Uso: python3 -I herramientas/exportar.py     (desde la raíz del repo; con nombres detrás, solo esos)"""
import pathlib, re, subprocess, sys, tempfile
from PIL import Image
tmp = pathlib.Path(tempfile.mkdtemp())
for f in sorted(pathlib.Path('herramientas/svg').glob('*.svg')):
    if sys.argv[1:] and not f.stem.startswith(tuple(sys.argv[1:])): continue
    s = f.read_text(encoding='utf-8')
    w, h = map(float, re.search(r'viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"', s).groups())
    W = 1200 if f.stem.startswith('escena') else 1950 if f.stem.startswith(('cabecera', 'paisaje')) else 1600 if f.stem in ('rayos', 'convoy') else 420 if f.stem == 'casco' else 300
    H = round(W * h / w)
    (tmp / 'p.html').write_text(f'<body style="margin:0;background:transparent"><img src="{f.resolve().as_uri()}" style="display:block;width:{W}px;height:{H}px">', encoding='utf-8')
    subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', f'--user-data-dir={tmp}/u',
                    '--default-background-color=00000000', f'--window-size={max(W,500)},{H+200}', f'--screenshot={tmp}/p.png', (tmp / 'p.html').as_uri()],
                   check=True, capture_output=True, timeout=60)
    Image.open(tmp / 'p.png').convert('RGBA').crop((0, 0, W, H)).save(f'img/{f.stem}.webp', quality=86, method=6)
    print(f.stem, W, H, pathlib.Path(f'img/{f.stem}.webp').stat().st_size)
