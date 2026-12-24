"""La bandera warden, ondeando. La usan paisajes.py e insignias.py; suelto, la pone en cabecera.svg y rehace img/bot-banner.png.
Uso: python3 -I herramientas/bandera.py     (desde la raíz del repo; después, herramientas/exportar.py cabecera)"""
import math, pathlib, re, subprocess, tempfile
AGUILA = [(0, -12), (26, -40), (104, -42), (68, -9), (50, -9), (68, 10), (33, 10), (36, 31), (17, 22)]      # media silueta, del cuello a la cola
def tela(x, y, w, h, campo='#27568c', borde='#7197bf', blanco='#eceae4', sombra='#0a1322', op=.3):
    """x, y: esquina de arriba junto al asta."""
    def p(u, v):
        return f'{x + u * w:.1f} {y + v * h - h * .085 * math.sin(2 * math.pi * u) + h * .03 * u:.1f}'
    def forma(pts, c, extra=''):
        r = []
        for (a, b), (c2, d) in zip(pts, pts[1:] + pts[:1]):       # se parte cada lado para que siga la onda
            n = max(1, round(abs(c2 - a) * 24))
            r += [p(a + (c2 - a) * i / n, b + (d - b) * i / n) for i in range(n)]
        return f'<path d="M{"L".join(r)}Z" fill="{c}"{extra}/>'
    def caja(u0, v0, u1, v1, c, extra=''):
        return forma([(u0, v0), (u1, v0), (u1, v1), (u0, v1)], c, extra)
    ex, ey = .0019, .0033
    ala = [(.5 + a * ex, .5 + b * ey) for a, b in AGUILA] + [(.5, .5 + 90 * ey)] + [(.5 - a * ex, .5 + b * ey) for a, b in AGUILA[:0:-1]]
    cabeza = [(.5, .5 - 84 * ey), (.5 + 24 * ex, .5 - 48 * ey), (.5, .5 - 21 * ey), (.5 - 24 * ex, .5 - 48 * ey)]
    s = caja(0, 0, 1, 1, borde) + caja(.022, .045, .978, .955, campo) + caja(.4, .02, .422, .98, borde) + caja(.578, .02, .6, .98, borde)
    s += ''.join(forma([(u, v - .042), (u + .021, v), (u, v + .042), (u - .021, v)], borde) for u in (.085, .915) for v in (.3, .5, .7))
    return s + forma(ala, blanco) + forma(cabeza, blanco) + caja(.5, 0, 1, 1, sombra, f' opacity="{op}"')

if __name__ == '__main__':
    f = pathlib.Path('herramientas/svg/cabecera.svg')
    s, n = re.subn(r'<g class="bandera".*?</g>', lambda m: '<g class="bandera" transform="translate(1168 296)"><path d="M0 0V-190" stroke="#122340" stroke-width="5"/>' + tela(2, -186, 122, 70) + '</g>', f.read_text(encoding='utf-8'), flags=re.S)
    assert n == 1
    f.write_text(s, encoding='utf-8')
    t = pathlib.Path(tempfile.mkdtemp())
    (t / 'b.svg').write_text(s.replace('viewBox="0 0 1300 400"', 'viewBox="166.67 0 1133.33 400" width="1360" height="480"', 1), encoding='utf-8')
    (t / 'b.html').write_text('<body style="margin:0"><img src="b.svg" style="display:block">', encoding='utf-8')
    subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', f'--user-data-dir={t}/u', '--window-size=1360,480', f'--screenshot={pathlib.Path("img/bot-banner.png").resolve()}', (t / 'b.html').as_uri()], check=True, capture_output=True, timeout=60)
