"""Dibuja los paisajes grandes de la portada («paisaje-frente»), El batallón («paisaje-cuartel») y Æsir («paisaje-aesir»).
Uso: python3 -I herramientas/paisajes.py     (desde la raíz del repo; después, herramientas/exportar.py)"""
import math, pathlib, random
OUT = pathlib.Path('herramientas/svg')
exec(pathlib.Path('herramientas/bandera.py').read_text(encoding='utf-8').split('if __name__')[0])     # tela(): la bandera warden
SOL = '<path d="M-13-47C-13-53-7-59 1-59S14-53 14-47Z"/><rect x="-16" y="-48" width="33" height="3.4" rx="1.7"/><path d="M-6-46H8V-39Q1-35-6-39Z"/><path d="M-9-38Q1-42 11-37L13-8H-12Z"/><path d="M-22-36H-9V-17H-20Z"/><path d="M-12-10H1L-4 12-7 30H-16L-13 10Z"/><path d="M0-10H13L15 10 22 29H13L6 11Z"/>'
ARMA = '<path d="M8-34 22-22 19-18 5-27Z"/><path d="M-4-20 33-37 34.500-34-2-16Z"/>'
HOMBRO = '<path d="M9-35 19-24 12-15 6-20Z"/><path d="M10-18 13-17-14-72-17-71Z"/>'          # fusil al hombro
SENT = '<path d="M-13-47C-13-53-7-59 1-59S14-53 14-47Z"/><rect x="-16" y="-48" width="33" height="3.4" rx="1.7"/><path d="M-6-46H8V-39Q1-35-6-39Z"/><path d="M-10-38Q1-42 11-37L14-10H-12Z"/><path d="M-12-14H14Q30-16 32-6L34 14H25L22 0H-10Z"/><path d="M7-32 26-18 23-13 4-24Z"/>'  # sentado
TANQUE = '<path d="M6 60 24 38H190L214 58 204 72H14Z"/><path d="M66 38 76 14H138L152 38Z"/><rect x="92" y="5" width="24" height="10" rx="3"/><path d="M76 20-28 14V21L74 30Z"/><rect x="-38" y="12" width="13" height="11" rx="2"/><path d="M12 62H208Q222 76 204 90H20Q0 78 12 62Z"/><path d="M150 38V-6" stroke-width="2"/>'
CAM = '<path d="M0 0H96V-44Q48-62 0-44Z"/><path d="M100 0V-40H124L134-22H156V0Z"/><rect x="-4" y="-2" width="164" height="8"/><circle cx="22" cy="10" r="13"/><circle cx="54" cy="10" r="13"/><circle cx="132" cy="10" r="13"/>'
DEFS = f'<g id="sol">{SOL}{ARMA}</g><g id="mar">{SOL}{HOMBRO}</g><g id="sen">{SENT}</g><g id="tan">{TANQUE}</g><g id="cam">{CAM}</g>'
def u(i, x, y, k=1.0, extra=''):
    return f'<use href="#{i}" transform="translate({x} {y}) scale({k if not isinstance(k, tuple) else f"{k[0]} {k[1]}"})"{extra}/>'
def warden(x, y, h, w, asta='#0a1322', g=5):
    return tela(x, y - h + 6, w, w * .57) + f'<path d="M{x} {y}V{y-h-6}" stroke="{asta}" stroke-width="{g}" stroke-linecap="round"/><circle cx="{x}" cy="{y-h-8}" r="{g}" fill="#f0b04d"/>'
def grad(i, *st):
    return f'<linearGradient id="{i}" x2="0" y2="1">' + ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in st) + '</linearGradient>'
def bandera(x, y, h, w, luz='#2b5590', somb='#1d3d6b', blanco='#eef0ee', asta='#0a1322', g=5):
    a, b = w * .52, h * .36
    f = lambda t: f'M{x} {y-h+t:.1f}q{a*.5:.1f}-{h*.07:.1f} {a:.1f} 0t{w-a:.1f}-{h*.01:.1f}'
    return (f'<path d="{f(4)}v{b:.1f}q-{(w-a)*.5:.1f} {h*.06:.1f}-{w-a:.1f} 0t-{a:.1f}-{h*.01:.1f}Z" fill="{luz}"/><path d="{f(4+b*.35)}v{b*.32:.1f}q-{(w-a)*.5:.1f} {h*.06:.1f}-{w-a:.1f} 0t-{a:.1f}-{h*.01:.1f}Z" fill="{blanco}"/>'
            f'<path d="M{x+a:.1f} {y-h+4:.1f}q{(w-a)*.5:.1f} {h*.06:.1f} {w-a:.1f}-{h*.01:.1f}v{b:.1f}q-{(w-a)*.5:.1f} {h*.06:.1f}-{w-a:.1f} 0Z" fill="{somb}" opacity=".35"/><path d="M{x} {y}V{y-h-6}" stroke="{asta}" stroke-width="{g}" stroke-linecap="round"/><circle cx="{x}" cy="{y-h-8}" r="{g}" fill="#f0b04d"/>')
def humo(x, y, k, c, o):
    return f'<path transform="translate({x} {y}) scale({k})" d="M-8 0C-26-46 8-66-8-112-20-150 22-176 66-194 50-156 46-132 52-104 60-56 24-36 26 0Z" fill="{c}" opacity="{o}"/>'
def alambre(y, c, n=13, p=112):
    r = ''
    for i in range(n):
        x = 30 + i * p
        r += f'<path d="M{x} {y}l5-50M{x+22} {y}l-36-48" stroke-width="5"/><path d="M{x-6} {y-40}q{p/2} {16 if i%2 else 9} {p} 0M{x-2} {y-20}q{p/2}-{14 if i%2 else 9} {p} 0" stroke-width="1.8"/>'
    return f'<g fill="none" stroke="{c}" stroke-linecap="round">{r}</g>'

def frente():
    W, H = 1300, 620
    sx, sy = 905, 372
    rayos = ''.join(f'<path d="M{sx} {sy}L{sx+1100*math.cos(math.radians(a)):.0f} {sy-1100*math.sin(math.radians(a)):.0f}L{sx+1100*math.cos(math.radians(a+5)):.0f} {sy-1100*math.sin(math.radians(a+5)):.0f}Z"/>' for a in range(6, 176, 13))
    s = f'<defs>{DEFS}' + grad('c', (0, '#13233d'), (.34, '#34547d'), (.52, '#8a8f9c'), (.62, '#e6b06a')) + grad('t', (0, '#14253f'), (1, '#070e1a')) + '<radialGradient id="r" gradientUnits="userSpaceOnUse" cx="905" cy="372" r="620"><stop stop-color="#ffe2a8" stop-opacity=".34"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient></defs>'
    s += f'<rect width="{W}" height="{H}" fill="url(#c)"/><g fill="url(#r)">{rayos}</g>'
    s += f'<circle cx="{sx}" cy="{sy}" r="128" fill="#ffe9c2" opacity=".28"/><circle cx="{sx}" cy="{sy}" r="82" fill="#fff3da"/>'
    s += '<g fill="#f3e3cc" opacity=".38"><path d="M250 150q70-30 150-8 62-20 130 8 52 0 66 14H214q8-12 36-14Z"/><path d="M960 96q56-24 124-6 66-16 130 10 40 2 52 12H926q10-14 34-16Z"/><path d="M620 226q40-14 84-4 44-12 86 6 24 2 32 8H598q6-8 22-10Z"/></g>'
    s += humo(1128, 372, 1.25, '#2c4263', .6) + humo(664, 376, .8, '#3b5272', .5)
    s += '<path d="M0 372 96 316 190 350 318 288 452 354 580 322 706 366 842 334 978 366 1108 312 1216 350 1300 326V620H0Z" fill="#6d83a3"/><path d="M318 288 362 312 336 322 372 344 276 326ZM1108 312 1142 330 1122 340 1156 356 1072 338ZM96 316 128 334 108 342 134 356 66 340Z" fill="#f6e6cd" opacity=".75"/>'
    # pueblo
    s += '<path d="M0 404Q180 372 360 396T720 392 1020 390 1300 384V620H0Z" fill="#466084"/><g fill="#38506f"><path d="M592 396V350H612V330H624V350H652V376H668V396ZM678 396V362L698 344 718 362V396ZM728 396V372H770V396ZM1040 392V346H1060V312H1074V346H1100V392ZM1108 392V360L1130 342 1152 360V392ZM1160 392V368H1204V392Z"/></g><g fill="#ffd894" opacity=".8"><rect x="600" y="360" width="6" height="8"/><rect x="694" y="368" width="7" height="9"/><rect x="1066" y="356" width="6" height="9"/><rect x="1126" y="366" width="7" height="9"/></g>'
    # carretera con convoy y carro
    s += '<path d="M0 436Q240 412 520 424T1000 424 1300 426V620H0Z" fill="#2c4569"/><path d="M300 446Q760 424 1300 434V445Q760 436 280 460Z" fill="#54708f" opacity=".5"/><g fill="#1b3152">' + ''.join(u('cam', x, y, .5) for x, y in ((468, 432), (566, 429), (664, 427))) + u('tan', 1200, 382, (-.52, .52)) + '</g>'
    # columna en la loma
    loma = lambda x: 540 - 22 * math.exp(-((x - 900) / 330) ** 2)
    s += '<path d="M0 552' + ''.join(f'L{x} {loma(x):.1f}' for x in range(0, 1301, 20)) + 'V620H0Z" fill="#162946"/><g fill="#0c1729">'
    for x, k in ((560, 1.0), (640, 1.06), (722, 1.02), (804, 1.08), (886, 1.04), (1086, 1.06), (1164, 1.02), (1242, 1.07)):
        s += u('mar', x, f'{loma(x) + 3 - 30 * k:.1f}', k)
    s += '</g>' + warden(996, loma(996) + 2, 236, 176) + '<g fill="#0c1729">' + u('mar', 984, f'{loma(984) + 3 - 34:.1f}', 1.14) + '</g>'
    # primer plano
    s += f'<path d="M0 578Q220 540 470 562T900 548 1300 556V620H0Z" fill="url(#t)"/><g fill="#0f1d33"><rect x="1010" y="544" width="58" height="21" rx="10"/><rect x="1064" y="546" width="58" height="21" rx="10"/><rect x="1118" y="544" width="58" height="21" rx="10"/><rect x="1036" y="527" width="58" height="21" rx="10"/><rect x="1090" y="528" width="58" height="21" rx="10"/></g>' + alambre(622, '#050b15')
    return W, H, s

def cuartel():
    W, H = 1300, 520
    rnd = random.Random(7)
    s = f'<defs>{DEFS}' + grad('c', (0, '#0a1526'), (.55, '#1f3a5f'), (.8, '#3f5f86')) + grad('t', (0, '#13233c'), (1, '#070e1a')) + '<radialGradient id="f"><stop stop-color="#ffb95a" stop-opacity=".85"/><stop offset=".35" stop-color="#f08a35" stop-opacity=".34"/><stop offset="1" stop-color="#f08a35" stop-opacity="0"/></radialGradient><linearGradient id="foco" x1="1" x2="0"><stop stop-color="#fff1cf" stop-opacity=".55"/><stop offset="1" stop-color="#fff1cf" stop-opacity="0"/></linearGradient><linearGradient id="tela" x2="0" y2="1"><stop stop-color="#7189a8"/><stop offset="1" stop-color="#3b5273"/></linearGradient></defs>'
    s += f'<rect width="{W}" height="{H}" fill="url(#c)"/><g fill="#e8eef7">' + ''.join(f'<circle cx="{x}" cy="{y}" r="{rnd.choice((.9,1.2,1.7))}" opacity="{rnd.choice((.45,.7,.95))}"/>' for x, y in [(rnd.randint(0, W), rnd.randint(6, 210)) for _ in range(120)] if math.hypot(x - 560, y - 96) > 70) + '</g>'
    s += '<circle cx="560" cy="96" r="62" fill="#f3ead6" opacity=".12"/><circle cx="560" cy="96" r="38" fill="#f3ead6"/><g fill="#ddd0b6"><circle cx="548" cy="86" r="7"/><circle cx="572" cy="104" r="9"/><circle cx="556" cy="114" r="4"/></g>'
    s += '<path d="M0 318 130 262 260 304 402 246 560 312 720 276 880 318 1040 268 1180 306 1300 280V520H0Z" fill="#2c466b"/><path d="M402 246 446 270 420 278 456 300 360 278ZM1040 268 1076 286 1054 294 1086 308 1004 290Z" fill="#c9d3e2" opacity=".35"/><path d="M0 362Q240 326 520 344T1300 330V520H0Z" fill="#1e3455"/>'
    # torre con foco
    s += '<path d="M1168 214 430 120 430 246Z" fill="url(#foco)" opacity=".5"/><g stroke="#0c182b" fill="none" stroke-width="7"><path d="M1160 392 1178 236M1244 392 1226 236M1166 340H1238M1172 288H1232M1166 340 1232 288M1238 340 1172 288"/></g><path d="M1158 196H1246V240H1158Z" fill="#14253f"/><path d="M1146 190 1202 158 1258 190Z" fill="#0c182b"/><rect x="1176" y="204" width="52" height="18" fill="#ffd58a"/><circle cx="1164" cy="214" r="9" fill="#fff1cf"/>'
    # tiendas
    def tienda(x, y, w, h, luz):
        return (f'<path d="M{x} {y}L{x+w*.36:.0f} {y-h}H{x+w*.8:.0f}L{x+w} {y}Z" fill="url(#tela)"/><path d="M{x} {y}L{x+w*.36:.0f} {y-h}L{x+w*.62:.0f} {y}Z" fill="#5a7395"/><path d="M{x+w*.2:.0f} {y}L{x+w*.36:.0f} {y-h*.78:.0f}L{x+w*.5:.0f} {y}Z" fill="{luz}"/>'
                f'<path d="M{x+w*.36:.0f} {y-h}V{y}" stroke="#22395a" stroke-width="3"/><path d="M{x+w*.36:.0f} {y-h}H{x+w*.8:.0f}" stroke="#a9bbd6" stroke-width="4"/>')
    s += tienda(600, 392, 210, 96, '#f0b04d') + tienda(960, 388, 190, 88, '#e39a3c')
    s += warden(858, 404, 232, 156)
    s += '<path d="M0 420Q260 382 560 396T1300 386V520H0Z" fill="#14253f"/>'
    s += '<g fill="#0c182b">' + u('cam', 1080, 412, .98) + '</g><path d="M1186 376H1198L1206 390H1186Z" fill="#8fa5c4" opacity=".7"/>'
    s += '<g fill="#8a6a3a"><rect x="604" y="396" width="44" height="30"/><rect x="652" y="396" width="44" height="30"/><rect x="628" y="364" width="44" height="30"/></g><path d="M604 407H696M628 375H672" stroke="#5c4522" stroke-width="3.500"/><g fill="#c23a2b"><rect x="706" y="392" width="24" height="34" rx="4"/><rect x="734" y="392" width="24" height="34" rx="4"/></g><path d="M706 403H758M706 415H758" stroke="#8d281c" stroke-width="2.500"/>'
    # hoguera y gente
    s += '<ellipse cx="900" cy="440" rx="330" ry="120" fill="url(#f)"/><g stroke="#2a1a10" stroke-width="9" stroke-linecap="round"><path d="M872 452 928 440M872 440 928 452"/></g><path d="M900 372Q926 402 922 424 920 444 900 446 878 444 878 424 878 410 888 402 890 412 896 412 892 392 900 372Z" fill="#f08a35"/><path d="M901 400Q914 418 911 430 908 442 900 442 889 441 889 430 890 420 901 400Z" fill="#ffe08a"/>'
    s += '<g fill="#0a1424">' + u('sen', 800, 440, 1.12) + u('sen', 1000, 440, (-1.12, 1.12)) + u('sen', 742, 452, 1.16) + u('sol', 1064, 436, (-1.16, 1.16)) + u('mar', 676, 446, 1.18) + '<rect x="722" y="452" width="112" height="14" rx="7"/><rect x="966" y="440" width="66" height="14" rx="7"/></g>'
    s += '<path d="M0 478Q240 446 520 466T1300 462V520H0Z" fill="url(#t)"/><g fill="#1a2c47"><rect x="1120" y="452" width="56" height="21" rx="10"/><rect x="1172" y="454" width="56" height="21" rx="10"/><rect x="1224" y="452" width="56" height="21" rx="10"/><rect x="1146" y="434" width="56" height="21" rx="10"/><rect x="1198" y="435" width="56" height="21" rx="10"/><rect x="1172" y="417" width="56" height="20" rx="10"/></g>'
    return W, H, s

BARCO = '<path d="M0 0H232L250-30H-22Z"/><path d="M62-30V-62H96V-84H138V-62H164V-30Z"/><rect x="108" y="-112" width="6" height="30"/><path d="M98-104H124" stroke-width="4"/><path d="M182-30V-46H206V-30ZM204-42H244V-37H204ZM18-30V-46H42V-30ZM-22-42H20V-37H-22Z"/>'

def aesir():
    """La coalición: una columna con las banderas de varios regimientos, y la flota detrás."""
    W, H = 1300, 520
    s = f'<defs>{DEFS}<g id="bar">{BARCO}</g>' + grad('c', (0, '#14213a'), (.4, '#3b4f77'), (.62, '#a9808a'), (.74, '#efb277')) + grad('m', (0, '#4a628a'), (1, '#1c3152')) + grad('t', (0, '#14253f'), (1, '#070e1a')) + '</defs>'
    s += f'<rect width="{W}" height="{H}" fill="url(#c)"/><circle cx="820" cy="300" r="112" fill="#ffe9c2" opacity=".25"/><circle cx="820" cy="300" r="70" fill="#fff0d2"/>'
    s += '<g fill="#f6dccb" opacity=".34"><path d="M190 120q70-28 150-8 62-18 130 8 50 0 64 13H156q8-12 34-13Z"/><path d="M900 84q56-22 124-6 66-14 130 10 40 2 52 11H866q10-13 34-15Z"/><path d="M560 190q40-14 84-4 44-12 86 6 24 2 32 8H538q6-8 22-10Z"/></g>'
    s += '<path d="M0 304 120 262 236 300 360 250 520 304H0ZM1010 304 1130 258 1220 284 1300 252V304Z" fill="#6b7593"/><path d="M360 250 398 270 374 276 410 290 322 266ZM1130 258 1164 272 1142 278 1170 290 1092 272Z" fill="#f6e0cc" opacity=".7"/>'
    s += '<rect y="300" width="1300" height="220" fill="url(#m)"/><g stroke="#ffe3b5" stroke-linecap="round" stroke-width="3" opacity=".5"><path d="M772 312H868M752 324H896M786 336H858M764 350H884"/></g><g stroke="#8ea4c6" stroke-linecap="round" stroke-width="2.500" opacity=".45"><path d="M560 330H620M640 348H700M1000 334H1060M1130 350H1210M960 360H1010M480 356H540"/></g>'
    s += '<g fill="#1a2d4c" stroke="#1a2d4c">' + u('bar', 566, 322, .5) + u('bar', 934, 318, .44) + '</g><g fill="#122340" stroke="#122340">' + u('bar', 1060, 350, .8) + '</g>' + humo(652, 278, .5, '#3a4766', .6) + humo(1158, 262, .7, '#3a4766', .6)
    loma = lambda x: 452 - 20 * math.exp(-((x - 900) / 340) ** 2)
    s += '<path d="M0 462' + ''.join(f'L{x} {loma(x):.1f}' for x in range(0, 1301, 20)) + 'V520H0Z" fill="#14253f"/>'
    # la warden y una distinta por regimiento; colores inventados, ninguna copia un emblema
    tel = [None, ('#c23a2b', '#f1d9a0'), ('#3d7a56', '#eef0ee'), ('#f0b04d', '#17273a'), ('#6d4f9c', '#eef0ee'), ('#2f8296', '#f1d9a0'), ('#e9e6dc', '#c23a2b')]
    for i, c in enumerate(tel):
        x = 572 + i * 100
        y = loma(x)
        alto = 190 + (i * 37) % 44
        s += (bandera(x + 11, y, alto, 88, luz=c[0], somb='#0a1322', blanco=c[1], g=4) if c else warden(x + 11, y, alto, 96, g=4)) + '<g fill="#0b1628">' + u('mar', x, f'{y + 3 - 32:.1f}', 1.08) + '</g>'
    s += '<path d="M0 484Q240 456 520 474T1300 468V520H0Z" fill="url(#t)"/>' + alambre(524, '#050b15')
    return W, H, s

if __name__ == '__main__':
    for k, f in dict(frente=frente, cuartel=cuartel, aesir=aesir).items():
        w, h, s = f()
        (OUT / f'paisaje-{k}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{s}</svg>\n', encoding='utf-8')
