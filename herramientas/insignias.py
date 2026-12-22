"""Dibuja las insignias y escenas de la web (img/*.svg) con el estilo y los colores del logo del 1erBH.
Uso: python3 -I herramientas/insignias.py     (desde la raíz del repo)"""
import math, pathlib
N, S1, S2, S3, G1, G2, G3, C1, C2, T = '#13202f', '#5f7b98', '#3e536c', '#a9bfcc', '#f3b54f', '#c98b2c', '#8a5a17', '#f1efe8', '#b9b8b2', '#2f4d63'
OUT = pathlib.Path('herramientas/svg')   # de aquí a img/*.webp con herramientas/exportar.py

def pol(k, cx=100, cy=106):
    return ' '.join(f'{cx+(x-cx)*k:.1f},{cy+(y-cy)*k:.1f}' for x, y in [(100, 4), (178, 38), (171, 150), (100, 212), (29, 150), (22, 38)])

def laurel(cx=100, cy=112, r=104, n=8, a0=72, a1=212, k=1.0):
    """Dos ramas de hojas alrededor del escudo; ángulos medidos desde abajo."""
    o = []
    for lado in (-1, 1):
        o.append(f'<g transform="translate({cx} {cy}) scale({lado} 1)">')
        pts = []
        for i in range(n):
            a = math.radians(18 + i * (118 / (n - 1)))
            x, y = r * math.sin(a), r * math.cos(a) * 1.02
            pts.append((x, y))
        o.append('<path d="M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + f'" fill="none" stroke="{N}" stroke-width="8" stroke-linecap="round"/>')
        o.append('<path d="M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + f'" fill="none" stroke="{G2}" stroke-width="3" stroke-linecap="round"/>')
        for i, (x, y) in enumerate(pts):
            tang = 90 - (18 + i * (118 / (n - 1)))          # hacia dónde crece la rama
            for d in (38, -38):
                o.append(hoja(x, y, -tang + d, 34 * k, 13 * k))
        o.append('</g>')
    return ''.join(o)

def hoja(x, y, ang, l, w):
    return (f'<g transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f})"><path d="M0 0Q{l*.45:.1f} {-w:.1f} {l:.1f} 0Q{l*.45:.1f} {w:.1f} 0 0Z" fill="{G1}" stroke="{N}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M3 0Q{l*.45:.1f} {w*.86:.1f} {l-3:.1f} 0Z" fill="{G2}"/><path d="M4 0H{l*.7:.1f}" stroke="{G3}" stroke-width="1.6"/></g>')

def escudo():
    rayos = ''.join(f'<path d="M100 112L{100+150*math.cos(math.radians(a)):.1f} {112-150*math.sin(math.radians(a)):.1f}" stroke="{N}" stroke-width="2.4" opacity=".75"/>' for a in range(18, 170, 12))
    return (f'<polygon points="{pol(1)}" fill="{N}"/><polygon points="{pol(.955)}" fill="{S1}"/><polygon points="{pol(.90)}" fill="{N}"/>'
            f'<polygon points="{pol(.88)}" fill="{G1}"/><path d="M100 {106+106*.88:.1f}L{100+71*.88:.1f} {106+44*.88:.1f}L{100+78*.88:.1f} {106-68*.88:.1f}" fill="none" stroke="{G2}" stroke-width="3"/>'
            f'<polygon points="{pol(.815)}" fill="{N}"/><clipPath id="c"><polygon points="{pol(.785)}"/></clipPath>'
            f'<g clip-path="url(#c)"><rect width="200" height="112" fill="{T}"/>{rayos}<rect y="112" width="200" height="110" fill="#16273a"/></g>')

def g(s, t=''):
    return f'<g stroke="{N}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"{" transform=" + chr(34) + t + chr(34) if t else ""}>{s}</g>'
def linea(d, c, w):
    return f'<path d="{d}" fill="none" stroke="{N}" stroke-width="{w+7}"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{w}"/>'
def rueda(x, y, r=12):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{S2}"/><circle cx="{x}" cy="{y}" r="{r*.42:.1f}" fill="{G1}" stroke-width="2.5"/>'
def estrella(x, y, r, c=G1):
    return '<polygon points="' + ' '.join(f'{x+(r if i%2==0 else r*.42)*math.sin(math.pi*i/5):.1f},{y-(r if i%2==0 else r*.42)*math.cos(math.pi*i/5):.1f}' for i in range(10)) + f'" fill="{c}"/>'
def saco(x, y, w=36, h=17):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{C1}"/><path d="M{x+6} {y+h-3}H{x+w-6}" stroke="{C2}" stroke-width="3"/><path d="M{x+w*.5:.0f} {y+4}v5" stroke-width="2"/>')
def caja(x, y, w, h):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{G1}"/><path d="M{x+3} {y+h-4}H{x+w-3}" stroke="{G2}" stroke-width="5"/><path d="M{x} {y+h/2}H{x+w}M{x+w*.28:.1f} {y}V{y+h}M{x+w*.72:.1f} {y}V{y+h}" stroke-width="2.5"/>')

CASCO = (f'<path d="M38 124Q36 66 98 62Q152 62 160 118Z" fill="{S1}"/><path d="M112 64Q152 70 160 118H136Q142 82 112 64Z" fill="{S2}" stroke="none"/>'
         f'<path d="M80 66Q72 52 80 46Q118 44 140 74Q112 56 80 66Z" fill="{S2}"/><path d="M50 108Q54 82 76 74" fill="none" stroke="{S3}" stroke-width="5"/>'
         f'<path d="M34 122H164V134H34Z" fill="{C1}"/><path d="M100 128H158" stroke="{S1}" stroke-width="5"/>'
         f'<path d="M34 134L12 156Q56 166 104 150Q132 142 150 158Q166 166 186 156L164 134Z" fill="{S1}"/><path d="M34 138L22 151Q56 156 90 146" fill="none" stroke="{S3}" stroke-width="4"/>'
         f'{estrella(74, 100, 12, C1)}')
PALA = (linea('M100 74V150', G1, 7) + f'<path d="M100 28Q128 46 124 86Q100 94 76 86Q72 46 100 28Z" fill="{S1}"/><path d="M100 32Q122 50 119 84Q108 88 100 88Z" fill="{S2}" stroke="none"/><path d="M84 78Q82 56 94 42" fill="none" stroke="{S3}" stroke-width="4"/>')
def fusil(sx):
    return (f'<g transform="translate(100 118) scale({sx} 1) rotate(-40)"><path d="M-80 6L-76 -8L-38 -6L-24 -7H20V5H-22Q-32 8 -42 12L-76 22Z" fill="{G2}"/><path d="M-76 -3L-38 -2" stroke="{G1}" stroke-width="4"/>'
            f'<path d="M-26 -9H16V1H-26Z" fill="{S2}"/><path d="M16 -8H70V-2H16Z" fill="{S1}"/><path d="M62 -13V-2" /><path d="M-18 4Q-14 16 -4 5" fill="none"/></g>')

ICONOS = {
 'logistica': g(f'<path d="M34 134V92Q66 76 98 92V134Z" fill="{C1}"/><path d="M56 86V132M78 86V132" stroke="{C2}" stroke-width="4"/><path d="M104 134V98H130L146 116H164V134Z" fill="{S1}"/><path d="M111 104H127L137 116H111Z" fill="{S3}"/><path d="M28 132H168V142H28Z" fill="{S2}"/><path d="M154 122H164" stroke="{G1}" stroke-width="5"/>' + rueda(52, 146) + rueda(82, 146) + rueda(146, 146) + estrella(100, 58, 15)),
 'recursos': g(linea('M58 152L134 66', G1, 8) + linea('M142 152L66 66', G1, 8)
   + f'<path d="M96 40Q140 44 160 88Q136 68 112 60Z" fill="{S1}"/><path d="M106 45Q134 52 150 74" fill="none" stroke="{S3}" stroke-width="4"/>'
   + f'<g transform="rotate(-41 64 64)"><rect x="38" y="46" width="52" height="28" rx="4" fill="{S1}"/><path d="M42 52H86" stroke="{S3}" stroke-width="5"/><rect x="78" y="44" width="14" height="32" rx="3" fill="{S2}"/></g>'
   + f'<path d="M66 164L78 140L100 132L124 142L136 164Z" fill="{S2}"/><path d="M78 142L98 150L122 144M98 150L96 162" fill="none" stroke="{S3}" stroke-width="3"/>'),
 'construccion': g(PALA + saco(44, 146) + saco(82, 146) + saco(120, 146) + saco(63, 130) + saco(101, 130)),
 'partisanos': g(f'<g transform="rotate(0)"><path d="M100 172L86 146V84H114V146Z" fill="{S1}" transform="rotate(180 100 108)"/><path d="M100 48V130" stroke="{S2}" stroke-width="4"/><path d="M92 74V128" stroke="{S3}" stroke-width="4"/><path d="M66 128H134V140H66Z" fill="{G1}"/><path d="M90 140H110V168H90Z" fill="{G2}"/><path d="M90 150H110M90 159H110" stroke-width="3"/><circle cx="100" cy="174" r="8" fill="{G1}"/></g>'
   + f'<path d="M50 118V96Q56 82 62 96V118Z" fill="{G1}"/><path d="M50 112H62" stroke-width="3"/><path d="M138 118V96Q144 82 150 96V118Z" fill="{G1}"/><path d="M138 112H150" stroke-width="3"/>'),
 'instruccion': g(f'<path d="M100 88Q70 70 36 80V140Q70 132 100 148Q130 132 164 140V80Q130 70 100 88Z" fill="{C1}"/><path d="M100 88V148"/><path d="M50 94Q70 91 88 100M50 107Q70 104 88 113M50 120Q70 117 88 126M150 94Q130 91 112 100M150 107Q130 104 112 113M150 120Q130 117 112 126" fill="none" stroke="{C2}" stroke-width="4"/>' + estrella(100, 56, 17)
   + f'<path d="M76 158L100 172L124 158V168L100 182L76 168Z" fill="{G1}"/>'),
 'operacion': g(fusil(1) + fusil(-1)) + g(CASCO, 'translate(38 36) scale(.62)'),
 'recoleccion': g(caja(38, 118, 58, 40) + caja(104, 118, 58, 40) + caja(71, 74, 58, 40) + f'<path d="M84 74V60Q100 44 116 60V74" fill="none" stroke-width="9"/><path d="M84 74V60Q100 44 116 60V74" fill="none" stroke="{S1}" stroke-width="4"/>'),
 'estadisticas': g(f'<path d="M72 44H128V84L100 100L72 84Z" fill="{S1}"/><path d="M90 46V92M110 46V92" stroke="{C1}" stroke-width="7"/><circle cx="100" cy="130" r="36" fill="{G1}"/><circle cx="100" cy="130" r="27" fill="{G2}" stroke-width="3"/>' + estrella(100, 131, 23, C1)),
 'sugerencias': g(f'<path d="M58 92L128 58V132L58 106Z" fill="{C1}"/><path d="M62 101L126 124" stroke="{C2}" stroke-width="5"/><rect x="38" y="86" width="24" height="26" rx="5" fill="{S1}"/><path d="M66 110L76 142H90L82 116Z" fill="{G1}"/><ellipse cx="128" cy="95" rx="9" ry="38" fill="{S1}"/><path d="M148 74L164 64M150 95H168M148 116L164 126" stroke="{G1}" stroke-width="6"/>'),
 'mensajes': g(f'<rect x="44" y="72" width="112" height="74" rx="5" fill="{C1}"/><path d="M46 142L88 108M154 142L112 108" fill="none" stroke="{C2}" stroke-width="4"/><path d="M46 76L100 118L154 76" fill="none"/><circle cx="100" cy="118" r="15" fill="{G1}"/>' + estrella(100, 119, 9, C1)),
 'ajustes': g(''.join(f'<rect x="89" y="56" width="22" height="26" rx="3" fill="{S1}" transform="rotate({a} 100 108)"/>' for a in range(0, 360, 45)) + f'<circle cx="100" cy="108" r="36" fill="{S1}"/><circle cx="100" cy="108" r="21" fill="{G1}"/>' + estrella(100, 109, 14, C1)),
 'casco': None,
}

def svg(vb, body, w=None):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{body}</svg>\n'

def insignias():
    for k, ic in ICONOS.items():
        if ic is None: continue
        (OUT / f'{k}.svg').write_text(svg('-34 -4 268 246', laurel() + escudo() + ic), encoding='utf-8')
    (OUT / 'casco.svg').write_text(svg('-6 20 212 172', g(linea('M36 178L164 178', G1, 5)) + g(CASCO)), encoding='utf-8')

# ---------- escenas anchas (1200x240) ----------
def fondo(extra):
    rayos = ''.join(f'<path d="M860 230L{860+900*math.cos(math.radians(a)):.0f} {230-900*math.sin(math.radians(a)):.0f}L{860+900*math.cos(math.radians(a+4)):.0f} {230-900*math.sin(math.radians(a+4)):.0f}Z" fill="#35566f" opacity=".55"/>' for a in range(4, 180, 11))
    return (f'<linearGradient id="g" x2="0" y2="1"><stop stop-color="#1c3148"/><stop offset="1" stop-color="{T}"/></linearGradient><rect width="1200" height="240" fill="url(#g)"/>{rayos}{extra}'
            f'<rect y="224" width="1200" height="16" fill="{N}"/><path d="M0 222H1200" stroke="{G1}" stroke-width="4"/>')
def chimenea(x, h, w=26):
    return f'<path d="M{x} 222L{x+4} {222-h}H{x+w-4}L{x+w} 222Z" fill="{S2}"/><path d="M{x+3} {222-h+14}H{x+w-3}M{x+3} {222-h+26}H{x+w-3}" stroke="{G1}" stroke-width="5"/>'
def humo(x, y):
    return f'<path d="M{x} {y}Q{x-14} {y-18} {x+8} {y-26}Q{x+4} {y-50} {x+36} {y-46}Q{x+70} {y-54} {x+72} {y-28}Q{x+60} {y-12} {x+34} {y-16}Q{x+20} {y-2} {x} {y}Z" fill="{S3}" opacity=".55" stroke="none"/>'
def camion(x, k=1.0):
    return f'<g transform="translate({x} {222-160*k:.0f}) scale({k})">' + ICONOS['logistica'].replace(estrella(100, 58, 15), '') + '</g>'
def bandera(x, h):
    return linea(f'M{x} 222V{222-h}', G1, 4) + f'<path d="M{x+4} {222-h+4}Q{x+30} {222-h-8} {x+56} {222-h+6}T{x+104} {222-h+4}V{222-h+58}Q{x+80} {222-h+68} {x+54} {222-h+56}T{x+4} {222-h+58}Z" fill="{S1}"/><path d="M{x+5} {222-h+31}Q{x+30} {222-h+19} {x+55} {222-h+32}T{x+103} {222-h+31}" fill="none" stroke="{C1}" stroke-width="15" stroke-linecap="butt"/>'

def escenas():
    ref = humo(706, 78) + humo(796, 48) + g(chimenea(690, 140) + chimenea(780, 170) + f'<path d="M640 222V150L680 128V150L720 128V150L760 128V222Z" fill="{S1}"/><path d="M654 170H672V188H654ZM694 170H712V188H694ZM730 170H748V188H730Z" fill="{G1}"/>'
          + f'<rect x="822" y="138" width="70" height="84" rx="8" fill="{S1}"/><path d="M822 160H892M822 200H892" stroke="{S2}" stroke-width="5"/><path d="M836 150V212" stroke="{S3}" stroke-width="5"/><path d="M806 196H822M760 184H790V196H806" fill="none" stroke-width="10"/><path d="M806 196H822M760 184H790V196H806" fill="none" stroke="{G1}" stroke-width="4"/>'
          + caja(910, 186, 50, 36) + caja(964, 186, 50, 36) + caja(937, 146, 50, 36)) + camion(1016, .92)
    est = g(bandera(664, 190) + bandera(1064, 190) + f'<path d="M790 222V150H870V222Z" fill="{S1}"/><path d="M870 222V116H950V222Z" fill="{S1}"/><path d="M950 222V172H1030V222Z" fill="{S1}"/><path d="M790 152H870M870 118H950M950 174H1030" stroke="{G1}" stroke-width="8"/>') \
        + g(CASCO, 'translate(864 38) scale(.46)') + g(CASCO, 'translate(792 84) scale(.38)') + g(CASCO, 'translate(952 106) scale(.38)') \
        + ''.join(f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Saira Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="34" fill="{C1}">{t}</text>' for x, y, t in [(910, 172, '1'), (830, 202, '2'), (990, 212, '3')])
    sug = g(linea('M740 222V44', S1, 6) + f'<path d="M740 60L700 222M740 60L780 222M728 110H752M720 150H760M712 188H768" fill="none" stroke-width="7"/><path d="M740 60L700 222M740 60L780 222M728 110H752M720 150H760M712 188H768" fill="none" stroke="{S3}" stroke-width="3"/>'
          + ''.join(f'<path d="M{740-r} {44-r*.55:.0f}Q{740-r*1.35:.0f} 44 {740-r} {44+r*.55:.0f}M{740+r} {44-r*.55:.0f}Q{740+r*1.35:.0f} 44 {740+r} {44+r*.55:.0f}" fill="none" stroke="{G1}" stroke-width="5"/>' for r in (20, 36, 52))
          + f'<path d="M850 222L900 104H1070L1120 222Z" fill="{S2}"/><path d="M868 222L910 122H1060L1102 222Z" fill="{C1}"/><path d="M930 140L1000 170L1040 146M900 196L960 184L1020 204L1074 188" fill="none" stroke="{C2}" stroke-width="4"/><path d="M930 140L1000 170" stroke="#c23a2b" stroke-width="5" stroke-dasharray="9 9"/><circle cx="1000" cy="170" r="9" fill="#c23a2b"/><circle cx="930" cy="140" r="7" fill="{G1}"/>') + g(CASCO, 'translate(1080 150) scale(.42)')
    # Fondo del cuadro de honor
    ray = ''.join(f'<path d="M800 -90L{800+2200*math.cos(math.radians(d)):.0f} {-90+2200*math.sin(math.radians(d)):.0f}L{800+2200*math.cos(math.radians(d+5)):.0f} {-90+2200*math.sin(math.radians(d+5)):.0f}Z"/>' for d in range(2, 180, 12))
    (OUT / 'rayos.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice"><linearGradient id="g" x2="0" y2="1"><stop stop-color="#1c3148"/><stop offset="1" stop-color="#13202f"/></linearGradient><linearGradient id="r" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="620"><stop stop-color="#5f7b98" stop-opacity=".22"/><stop offset="1" stop-color="#5f7b98" stop-opacity="0"/></linearGradient><rect width="1600" height="1000" fill="url(#g)"/><g fill="url(#r)">' + ray + '</g></svg>\n', encoding='utf-8')
    for k, v in dict(recoleccion=ref, estadisticas=est, sugerencias=sug).items():
        (OUT / f'escena-{k}.svg').write_text(svg('0 0 1200 240', fondo(v)), encoding='utf-8')

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True); insignias(); escenas(); print(sorted(p.name for p in OUT.glob('*.svg')))
