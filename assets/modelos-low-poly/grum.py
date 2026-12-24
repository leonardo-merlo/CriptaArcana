"""Grum, orc brutamontes da prancha docs/referencias/grum-v1.png. Blender 4.2.

Cabeça e músculos esculpidos só para ele. Nomes e pontos de giro seguem docs/guia-blender-personagens.md.
Ombreira de espinhos no ombro esquerdo dele (+x). Pintura no ombro direito e argola na orelha direita (-x).
"""
import sys
from math import sin, cos, pi, tau, sqrt
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *
from pele import sup, faixa, piramide, exporta

OMBRO, CABECA, PERNA, QUADRIL = .5, 1.55, .215, .84
PELE, PELE2, ESCURA = rgb(0x6C9434), rgb(0x8CB246), rgb(0x46621F)
NARIZ, PINTURA, UNHA = rgb(0x94783A), 0xF2F2F2, 0x9C9A5C
CRINA, CRINA2, OSSO, DENTE = 0x1A1719, 0x272226, 0xD8C8A4, 0xEADFC0
FERRO, FERRO2, BRONZE, ESPINHO = 0x434A6C, 0x5A6288, 0xB07A3E, 0xA8A4A8
COURO, COURO2, OURO, LATAO = 0x4A3028, 0x68452F, 0xB87C34, 0xDCA040
PELO = 0x94877A
folha = [(-1, 0), (-.45, .7), (.12, 1), (1, 0), (0, -.35)]

# ---------------------------------------------------------------- cabeça
peca('head', (0, CABECA, .03))
rosto = Argila()
rosto.elipse((0, .195, -.02), (.138, .125, .155)).elipse((0, .05, .045), (.17, .1, .14), .06)      # crânio pequeno, mandíbula larga
rosto.dois('elipse', (.125, .03, .03), (.06, .07, .085), .05)                                     # canto do queixo quadrado
rosto.elipse((0, -.022, .135), (.135, .055, .058), .05)                                            # queixo para a frente
rosto.elipse((0, .085, .12), (.105, .055, .08), .04)
rosto.dois('capsula', (.02, .2, .15), (.112, .222, .1), .03, .026, k=.03)                          # testa pesada
rosto.dois('elipse', (.115, .118, .095), (.045, .04, .055), .03)                                   # maçãs altas, de quem ri
rosto.dois('elipse', (.063, .166, .162), (.036, .019, .025), .018, tira=True)                      # órbitas
rosto.capsula((0, .195, .155), (0, .142, .2), .024, .034, .02)
rosto.elipse((0, .13, .212), (.044, .033, .036), .014); rosto.dois('elipse', (.041, .12, .19), (.024, .021, .027), .012)
for s in (-1, 1):      # sorriso em arco, que sobe nos cantos, e o lábio de baixo acompanhando
    rosto.capsula((0, .03, .205), (s*.07, .042, .185), .026, .026, .012, tira=True).capsula((s*.07, .042, .185), (s*.12, .088, .135), .026, .017, .012, tira=True)
for s in (-1, 1): rosto.capsula((0, -.01, .186), (s*.07, .002, .172), .019, .018, .016).capsula((s*.07, .002, .172), (s*.122, .05, .125), .018, .015, .016)
rosto.capsula((0, .05, -.05), (0, -.16, -.075), .125, .15, .05)                                    # pescoço de touro
def cor_rosto(p):
    x, y, z = p; c = PELE+(PELE2-PELE)*np.clip((y+.05)*2.2, 0, 1)*.7
    def mancha(cx, cy, cz, r, k):
        d = ((x-cx)/r[0])**2+((y-cy)/r[1])**2+((z-cz)/r[2])**2; return k*max(0, 1-d)
    c = c+(NARIZ-c)*min(1, mancha(0, .128, .225, (.065, .04, .06), 1.5))
    if .012+x*x*3.5 < y < .066+x*x*4 and abs(x) < .115 and z > .125 and rosto.campo(np.array([[x, y, z-.0]]))[0] > -.02 and z < rosto_fora(x, y): c = rgb(0x3A1614)
    return c
rosto_fora = lambda x, y: .185-.35*abs(x)**1.4-.0
def fino_rosto(p): return 1 if p[2] > .09 and -.01 < p[1] < .25 and abs(p[0]) < .15 else 0
rosto.malha((-.24, -.33, -.26), (.24, .36, .29), .0058, 1900, cor_rosto, fino_rosto, alisa=2)
rente = lambda x, y, d=0: np.array([x, y, rosto.frente(x, y)+d])
for s in (-1, 1):
    olho((s*.062, .166, .1375), .031, 0xFFC414, (-s*.02, -.05), .62)
    mecha([(s*.022, .163, .166), (s*.06, .189, .173), (s*.1, .186, .14)], [.006, .011, .006], [.009, .013, .009], (0, .4, 1), PELE*.85, 4)
    mecha([(s*.026, .156, .165), (s*.06, .143, .169), (s*.096, .16, .139)], [.005, .009, .005], [.006, .009, .006], (0, -.3, 1), PELE*.95, 4)
    # Sobrancelha de músculo, que desce para o nariz.
    mecha([rente(s*.012, .19, .002), rente(s*.05, .206, .004), rente(s*.1, .229, .002), rente(s*.128, .232, 0)], [.013, .017, .015, .004], [.012, .016, .013, .003], (0, .4, 1), PELE*.8, 5)
    # Vinco do sorriso.
    mecha([rente(s*.052, .108, -.002), rente(s*.1, .092, .001), rente(s*.122, .05, -.002)], [.003, .008, .002], [.003, .007, .002], (0, 0, 1), PELE*.72, 4, secao=[(-1, 0), (0, 1), (1, 0)])
    # Presa que sobe do lábio de baixo.
    tubo(DENTE, [(s*.094, .0, .155), (s*.102, .028, .184), (s*.113, .064, .19), (s*.12, .1, .174)], [.0165, .0185, .0125, .0015], 7, 6, lambda t: .82+.25*t)
    torneado(PELE*.86, [(0, -.012, 0, .028, .026, .8), (0, .008, 0, .027, .025, 1), (0, .014, 0, .02, .02, 1.1)], 8, m=lambda p: np.array([s*.088, .004, .172])*1.0+p*.9)
    # Orelha larga em folha, com a concha escura e dois rasgos na borda de baixo.
    P = [(0, .035), (.06, .075), (.13, .083), (.235, .04), (.19, .012), (.165, .018), (.15, -.022), (.115, -.008), (.1, -.052), (.045, -.05), (0, -.03)]
    f = lambda u, v, d: (s*(.128+u*.95), .125+v-u*.06, -.005-u*.42-.0+d*(1 if v == v else 0)+.0)
    chapa(P, f, PELE*1.02, None, .014, .026, .004, .2, (.07, .012))
    chapa([(.025, .02), (.07, .052), (.14, .056), (.195, .034), (.12, .012), (.06, -.022)], lambda u, v, d: f(u, v, d+.024), ESCURA, None, .008, .006, .001, .2)
# Dentes de cima e de baixo, um por um.
from math import atan
for i, x in enumerate(np.linspace(-.074, .074, 6)): caixa(rgb(0xFFF6DC)*(1-.04*(i % 2)), (x, .044+x*x*4.6, .19-abs(x)**1.5*1.3), (.0152, .0165, .012), .2, (0, x*4, atan(9.2*x)*.8))
for i, x in enumerate(np.linspace(-.06, .06, 5)): caixa(rgb(0xFFF6DC)*.88, (x, .0155+x*x*4.6, .19-abs(x)**1.5*1.3), (.0152, .012, .011), .2, (0, x*4, atan(9.2*x)*.8))
# Pintura de guerra: três riscos em cada bochecha. Peças _cor são brancas aqui e o jogo dá a cor de cada jogador.
peca('head_cor', (0, CABECA, .03))
for s in (-1, 1):
    for i, (y0, y1, w) in enumerate(((.152, .108, .008), (.132, .078, .0095), (.108, .058, .007))):
        faixa(rosto, [((0, y, .02), (s*sin(a), 0, cos(a))) for a, y in ((.62+.05*i, y0), (.92+.04*i, (y0+y1)/2+.006), (1.2, y1))], [.002, w, .001], PINTURA, .005, 5)
peca('head')
# Argola de ouro na orelha direita dele.
C = np.array([-.182, .058, -.022]); A = [tau*i/12 for i in range(12)]
friso(LATAO, [C+np.array([.006*sin(a), .026*cos(a)-.024, .026*sin(a)]) for a in A], [(0, cos(a), sin(a)) for a in A], .011, .009)
# Cabelo raspado dos lados e puxado para o topo, preso por um osso.
NO = np.array([0, .335, -.055])
for a in np.linspace(pi-1.25, pi+1.25, 7):
    y = .2-.05*abs(cos(a)); base, q = sup(rosto, (0, y, -.02), (sin(a), 0, cos(a)), .3); alto, q2 = sup(rosto, (0, .3, -.02), (sin(a), .5, cos(a)), .3)
    mecha([base+q*.001, alto+q2*.006, NO+np.array([sin(a)*.03, .006, cos(a)*.03])], [.006, .036, .024], [.004, .014, .014], q+np.array([0, .5, 0]), CRINA, 4, luz=.1)
torneado(COURO2, [(0, -.018, 0, .04, .04, .8), (0, -.008, 0, .046, .046), (0, .03, 0, .046, .046, 1.1), (0, .038, 0, .036, .036)], 9, m=lambda p: NO+p)
osso = Argila().capsula((-.1, .345, -.012), (.1, .345, -.012), .0165, k=.01)
osso.dois('elipse', (.108, .36, -.012), (.024, .02, .021), .012).dois('elipse', (.112, .331, -.012), (.022, .02, .021), .012)
osso.malha((-.16, .3, -.06), (.16, .4, .04), .006, 210, OSSO)

# ---------------------------------------------------------------- crina
peca('braid', (0, CABECA+.35, -.03))
for x, y, z, l, c in ((.0, .22, .02, .05, CRINA2), (.06, .25, -.05, .058, CRINA), (-.06, .27, -.07, .06, CRINA2), (.01, .3, -.13, .064, CRINA), (.075, .23, -.17, .06, CRINA2), (-.075, .22, -.2, .06, CRINA), (.02, .22, -.26, .062, CRINA2), (-.03, .12, -.31, .06, CRINA), (.05, .06, -.29, .055, CRINA2), (-.055, -.04, -.27, .05, CRINA2), (.045, -.12, -.25, .05, CRINA), (-.01, -.21, -.2, .05, CRINA)):
    sobe = max(.09, y*.62) if y > .1 else .07
    mecha([(x*.2, -.01, -.005), (x*.8, sobe, z*.28-.004), (x*1.25, (y+sobe)/2+.03, z*.72), (x*1.4, y, z*1.12)], [.022, l*.92, l*.86, .002], [.022, l*.95, l*.8, .003], (x*3, .6, .75) if y > .1 else (x*4, .5, -1), c, 6, luz=.09)

# ---------------------------------------------------------------- tronco
peca('coat')
T = Argila()
T.elipse((0, .87, 0), (.265, .15, .2)).elipse((0, 1.04, .005), (.262, .2, .195), .06).elipse((0, 1.27, -.03), (.375, .22, .25), .08)
T.dois('elipse', (.29, 1.2, -.06), (.125, .19, .15), .05)                                            # grande dorsal
T.dois('capsula', (.06, 1.56, -.1), (.4, 1.47, -.04), .1, .1, k=.06)                                 # trapézio
T.elipse((0, 1.45, -.03), (.3, .11, .17), .06)
T.dois('elipse', (.178, 1.345, .125), (.195, .128, .125), .028)                                      # peitoral
T.dois('elipse', (.19, 1.4, -.2), (.165, .12, .08), .035).dois('elipse', (.13, 1.2, -.2), (.1, .17, .07), .04)
T.capsula((0, .98, -.24), (0, 1.5, -.31), .026, .03, .035, tira=True)                                # sulco das costas
T.capsula((0, 1.27, .29), (0, 1.43, .27), .016, .012, .025, tira=True)
for i, (y, r) in enumerate(((1.19, .058), (1.105, .06), (1.02, .058))): T.dois('elipse', (.068, y, .175-.004*i), (.07, .043, .042), .013)     # abdome
T.dois('elipse', (.205, 1.1, .1), (.06, .13, .08), .03)
def cor_tronco(p):
    x, y, z = p; c = PELE+(PELE2-PELE)*np.clip((z+.02)*2.4, 0, .75); return c*(.96+.05*sin(x*31+y*17))
T.malha((-.56, .7, -.4), (.56, 1.72, .36), .0125, 1500, cor_tronco, alisa=2)
# Cicatriz no peito direito dele.
faixa(T, [((-.1, 1.39, 0), (-.2, 0, 1)), ((-.17, 1.36, 0), (-.25, 0, 1)), ((-.23, 1.31, 0), (-.3, 0, 1))], [.002, .008, .001], ESCURA*.8, .003, 5)
faixa(T, [((-.2, 1.29, 0), (-.3, 0, 1)), ((-.25, 1.31, 0), (-.35, 0, 1))], [.002, .005], ESCURA*.8, .003, 4)

# Correia cruzada do ombro esquerdo ao quadril direito dele, com caveira.
def correia(a, h=0):
    d = np.array([sin(a), .9*sin(a), cos(a)]); p, q = sup(T, (.0, 1.235, -.02), d, .7); return p+q*h, q
A = [tau*i/34 for i in range(34)]
pts = [correia(a) for a in A]
friso(COURO, [p+q*.008 for p, q in pts], [q for _, q in pts], .092, .02)
for lado in (-1, 1):
    L = []
    for (p, q), (p2, _), (p0, _) in zip(pts, pts[1:]+pts[:1], pts[-1:]+pts[:-1]): t = p2-p0; t /= np.linalg.norm(t); L.append(p+np.cross(t, q)*.036*lado+q*.022)
    friso(COURO2, L, [q for _, q in pts], .012, .007)
def fivela(a, w, h, cor=OURO):
    p, q = correia(a, .028); t = correia(a+.05)[0]-correia(a-.05)[0]; t /= np.linalg.norm(t); l = np.cross(q, t)
    chapa([(-w, -h), (w, -h), (w, h), (-w, h)], lambda u, v, d: p+t*u+l*v+q*d, COURO, cor, .018, .015, .003, .3)
    for u in (-w*.0,): caixa(LATAO, p+t*u+q*.014, (.011, .011, .009), .4)
fivela(-.62, .042, .06); fivela(.92, .04, .058); fivela(pi+.55, .042, .06)
for a in (-1.0, -.25, 2.2, 2.75, 3.3): p, q = correia(a, .03); caixa(LATAO, p, (.011, .011, .009), .4)
# Caveira pequena no peito.
p, q = correia(.2, .03); cav = Argila().elipse((0, .018, 0), (.062, .056, .05)).elipse((0, -.034, .008), (.036, .03, .034), .02).dois('elipse', (.04, -.01, .02), (.02, .016, .022), .014)
cav.dois('elipse', (.026, .004, .05), (.018, .017, .022), .006, tira=True).elipse((0, -.022, .052), (.008, .012, .016), .005, tira=True)
v0 = len(PECAS['coat']['partes']); cav.malha((-.08, -.08, -.07), (.08, .09, .08), .0048, 300, lambda c: rgb(0x3A2820) if c[2] < .036 and ((abs(abs(c[0])-.026) < .016 and abs(c[1]-.004) < .015) or (abs(c[0]) < .008 and -.036 < c[1] < -.01)) and c[2] > .018 else rgb(OSSO), alisa=1)
def assenta(ini, m):
    P_ = PECAS['coat']['partes']
    for i in range(ini, len(P_)): v, f, c = P_[i]; P_[i] = (np.array([m(x) for x in v]), f, c)
cores = PECAS['coat']['partes'][v0]; fc = [cores[2](np.mean([cores[0][k] for k in g], 0)) for g in cores[1]]; PECAS['coat']['partes'][v0] = (cores[0], cores[1], fc)
for x in (-.018, 0, .018): caixa(OSSO, (x, -.066, .03), (.0075, .014, .01), .3)
k = 1.2; assenta(v0, lambda x: p+np.array([x[0]*k, x[1]*k, x[2]*k*.9+.012]))

# Cinto largo com fivela quadrada e segunda correia caída.
cint = lambda g, y0=.93: (.272+g, .212+g)
torneado(COURO, [(0, .885, 0, .285, .225, .7), (0, .892, 0, .3, .24, .85), (0, .985, 0, .3, .24, 1), (0, .995, 0, .285, .225, 1.2)], 20, quina=2.15)
for y in (.9, .968): cinta(COURO2, y, (.299, .239), .013, .007, 20)
for x, y, a, b in ((0, .056, .088, .0145), (0, -.056, .088, .0145), (-.074, 0, .0145, .056), (.074, 0, .0145, .056)): caixa(OURO, (x, .94+y, .252), (a, b, .02), .32)
caixa(COURO2, (0, .94, .243), (.06, .042, .012)); caixa(LATAO, (.02, .94, .268), (.056, .0115, .012))
for a in (.75, 1.2, -.75, -1.2, 2.4, -2.4): caixa(LATAO, (.303*sin(a), .94, .243*cos(a)), (.012, .012, .012), .4, (0, a, 0))

# Saiote de pele em tufos que se cobrem, mais comprido na frente e atrás.
for fila, (y0, qt, L0, cor) in enumerate(((.8, 12, .245, .8), (.86, 13, .22, .95), (.905, 13, .165, 1.1))):
    for i in range(qt):
        a = tau*(i+.5*(fila % 2)+random.uniform(-.12, .12))/qt; s_, c_ = sin(a), cos(a)
        L = L0*(1+.3*max(0, abs(c_)-.45)+random.uniform(-.1, .14)); g = .262+.012*fila; gz = .205+.012*fila; vira = random.uniform(-.07, .07)
        P = [np.array([(g+t*(.05+.1*L)+.012*sin(t*3))*sin(a+vira*t), y0-L*t, (gz+t*(.05+.1*L)+.012*sin(t*3))*cos(a+vira*t)]) for t in (0, .35, .72, 1)]
        mecha(P, [.052, .084, .056, .002], [.014, .03, .024, .003], (s_, .3, c_), rgb(PELO)*cor*random.uniform(.94, 1.08), 4, secao=folha, luz=.17)
# Aba de couro com borda de bronze, no quadril esquerdo dele.
aba = lambda u, v, d: ((.318+(.9-v)*.2+d)*sin(u), v, (.258+(.9-v)*.22+d)*cos(u))
chapa([(.42, .895), (.98, .9), (1.1, .665), (.62, .615)], aba, COURO, OURO, .018, .018, .008, .13)
caixa(LATAO, aba(.88, .7, .018), (.011, .011, .009), .4)

# ---------------------------------------------------------------- braços
def braco(s, nome, cotovelo):
    peca(nome, (s*OMBRO, 1.426, 0))
    A = Argila().elipse((s*.0, .0, 0), (.165, .16, .17)).capsula((0, -.05, 0), (s*.004, -.35, 0), .115, .094, .05)
    A.elipse((s*.018, -.2, .045), (.105, .115, .1), .03).elipse((s*.03, -.18, -.055), (.105, .13, .095), .03)
    A.elipse((s*.075, -.045, .0), (.105, .13, .13), .03)
    A.malha((-.26, -.48, -.26), (.26, .22, .26), .0115, 380, lambda p: PELE+(PELE2-PELE)*np.clip(.35+p[1]*1.5+p[2], 0, .8))
    if s < 0:      # três rasgos de tinta no ombro direito dele
        peca('freeArm_cor', (s*OMBRO, 1.426, 0))
        for i, (z0, z1, y0, y1, w) in enumerate(((.2, .12, .11, -.13, .022), (.115, .035, .17, -.12, .025), (.02, -.04, .19, -.08, .021))):
            faixa(A, [((0, 0, 0), (-1, y*7, z*7)) for z, y in ((z0, y0), ((z0+z1)/2+.012, (y0+y1)/2), (z1, y1))], [.003, w, .002], PINTURA, .0075, 8)
    if s > 0:
        peca('ombreiraArma', (s*OMBRO, 1.426, 0))
        # Forro de couro em duas camadas e chapa de ferro amassada com borda de bronze e quatro espinhos.
        def concha(rx, ry, rz, x0=-.055, y0=-.01):
            def f(a, e, d=0):   # a gira da frente para trás, e sobe da barra ao topo
                q = 2.7; c, t = cos(a), sin(a); k = (abs(c)**q+abs(t)**q)**(-1/q); h = cos(e)
                return np.array([x0+(rx*k*h+d)*c, y0+(ry+d)*sin(e), (rz*k*h+d)*t])
            return f
        A0, A1 = -1.95, 1.95
        def folha_(f, e0, e1, nu, nv, cor, esp, bico=.0):
            g = lambda u, v: f(A0+(A1-A0)*u, e0-bico*(1-abs(2*u-1))+(e1-e0+bico*(1-abs(2*u-1)))*v)
            lamina(g, nu, nv, cor, esp); return g
        c0 = concha(.285, .18, .262); folha_(c0, -.52, .5, 7, 2, lambda u, v: rgb(COURO)*(.85+.2*v), .03, .2)
        c1 = concha(.31, .2, .282)
        folha_(c1, -.32, .55, 7, 2, lambda u, v: rgb(COURO2)*(.8+.2*v), .024, .16)
        # Chapa de planos retos: aba da frente, quina, lado, quina e aba de trás. De baixo para cima, a gola sobe perto do pescoço.
        lado_ = lambda L: L+[(x, y, -z) for x, y, z in reversed(L)]
        G = np.array([lado_([(-.15, -.05, .3), (.13, -.135, .375), (.37, -.06, .15)]),
                      lado_([(-.16, .1, .285), (.13, .075, .335), (.375, .09, .135)]),
                      lado_([(-.165, .2, .22), (.08, .21, .235), (.25, .22, .1)]),
                      lado_([(-.16, .275, .125), (-.07, .27, .135), (.02, .275, .06)])], float)
        def g(u, v):
            a, b = min(u*5, 4.9999), min(v*3, 2.9999); i, j = int(a), int(b); a -= i; b -= j
            return (G[j, i]*(1-a)+G[j, i+1]*a)*(1-b)+(G[j+1, i]*(1-a)+G[j+1, i+1]*a)*b
        lamina(g, 5, 3, lambda u, v: rgb(FERRO)*(1.12+.1*v+.06*(int(u*5) % 2)), .034)
        n_ = lambda u, v: np.array(g(u, v))-np.array([-.055, -.03, 0])
        aro = [(u, 0) for u in np.linspace(0, 1, 11)]+[(1, v) for v in (.33, .67)]+[(u, 1) for u in np.linspace(1, 0, 6)]+[(0, v) for v in (.67, .33)]
        peca('ombreiraArma_cor', (s*OMBRO, 1.426, 0)); friso(PINTURA, [np.array(g(u, v))+n_(u, v)/np.linalg.norm(n_(u, v))*.012 for u, v in aro], [n_(u, v) for u, v in aro], .046, .024); peca('ombreiraArma', (s*OMBRO, 1.426, 0))
        # Costura de bronze que divide a chapa.
        for (u, v, r, h) in ((.5, .36, .078, .2), (.5, .8, .07, .25), (.3, .5, .07, .2), (.7, .5, .07, .2)): q = n_(u, v); piramide(ESPINHO, np.array(g(u, v))+q/np.linalg.norm(q)*.012, q+np.array([.1, .05, 0]), r, h, 5, .3, FERRO2)
        for L in ([(.3, .14), (.34, .34), (.31, .52)], [(.66, .7), (.7, .5), (.67, .32)], [(.88, .2), (.93, .4)]):
            P = [np.array(g(*w))+n_(*w)/np.linalg.norm(n_(*w))*.0145 for w in L]; mecha(P, [.0015, .005, .001][:len(P)], [.002, .003, .001][:len(P)], n_(*L[1]), 0x20243A, 4, secao=[(-1, 0), (0, 1), (1, 0)])
        for u in (.06, .32, .68, .94): caixa(LATAO, np.array(g(u, .02))+n_(u, .02)/np.linalg.norm(n_(u, .02))*.036, (.012, .012, .012), .4)
    peca(cotovelo, (s*OMBRO, 1.088, 0))
    B = Argila().elipse((0, .0, 0), (.1, .1, .102)).capsula((s*.004, -.02, 0), (0, -.27, 0), .118, .086, .04).elipse((s*.03, -.07, .02), (.108, .105, .1), .03)
    B.malha((-.18, -.36, -.18), (.18, .14, .18), .0115, 150, PELE*1.06)
    # Braçadeira de três tiras de couro, com rebites.
    for i, (y, r, c) in enumerate(((-.232, .104, COURO), (-.16, .126, COURO2), (-.088, .139, COURO))):
        torneado(c, [(s*.008, y-.006, .004, r*.92, r*.92, .65), (s*.008, y, .004, r, r*1.02, .85), (s*.008, y+.066, .004, r*1.09, r*1.1, 1.05), (s*.008, y+.074, .004, r*1.0, r*1.02, 1.3)], 13, giro=.2*i, varia=.1)
        for a in (s*1.2-.75, s*1.2+.35, s*1.2+1.5): caixa(LATAO, (s*.008+r*1.055*sin(a), y+.034, .004+r*1.07*cos(a)), (.0105, .0105, .0105), .4, (0, a, 0))
    # Mão enorme, meio fechada em volta do cabo.
    M = Argila().elipse((s*.012, -.29, -.008), (.078, .07, .088), .03).elipse((s*.038, -.31, -.01), (.05, .066, .088), .03).capsula((0, -.2, 0), (0, -.27, 0), .076, .076, .03)
    M.malha((-.13, -.42, -.15), (.16, -.17, .15) if s > 0 else (.13, -.17, .15), .0095, 140, PELE*1.02)
    for i in range(4):
        z = .068-i*.045; r = .0305-.0015*abs(i-1.2)
        tubo(PELE*(.9+.06*(i % 2)), [(s*.062, -.285, z), (s*.092, -.345, z*1.03), (s*.052, -.396, z*1.02), (-s*.018, -.384, z*.98), (-s*.036, -.345, z*.95)], [r, r*1.16, r*1.06, r, r*.72], 6, 5)
    tubo(PELE*.95, [(-s*.03, -.262, .062), (-s*.062, -.3, .096), (-s*.026, -.346, .112), (s*.022, -.358, .104)], [.036, .038, .033, .019], 6, 5)
    caixa(UNHA, (s*.022, -.35, .124), (.014, .012, .007), .35)
braco(1, 'weaponArm', 'swordElbow'); braco(-1, 'freeArm', 'freeElbow')

# ---------------------------------------------------------------- pernas (o jogo espelha)
l = (QUADRIL-.115)/2
peca('leg', (PERNA, .115+l, 0))
torneado(PELE*1.05, [(0, -l, 0, .07, .075, .9), (0, -.3, 0, .112, .118, .95), (0, -.14, .002, .13, .142, 1), (0, .1, .004, .132, .146, 1), (0, .29, 0, .114, .122, 1), (0, l, 0, .07, .075, .95)], 11, varia=.05)
peca('boot', (PERNA, .115, 0))
P = Argila().capsula((0, .0, -.012), (0, .3, 0), .076, .112, .04).elipse((.004, .19, -.035), (.146, .135, .135), .04).elipse((0, .17, .035), (.115, .15, .09), .04)
P.elipse((0, -.03, .0), (.09, .07, .095), .04).elipse((.004, -.065, .09), (.115, .05, .115), .04).elipse((0, -.075, -.06), (.078, .045, .06), .03)
P.dois('elipse', (.088, .0, -.01), (.022, .024, .026), .02)
P.elipse((0, -.235, 0), (.4, .12, .5), .012, tira=True)
P.malha((-.2, -.14, -.2), (.2, .45, .26), .0115, 420, lambda p: PELE+(PELE2-PELE)*np.clip(.2+p[2]*3, 0, .7), alisa=1)
for i, (x, z, r) in enumerate(((-.072, .2, .037), (-.012, .213, .03), (.04, .205, .028), (.086, .182, .026))):     # quatro dedos com unha
    D = Argila().elipse((x*1.06, -.078, z-.02), (r, r*.98, .05)).elipse((x*1.08, -.082, z+.014), (r*1.02, r*.92, .034), .02); D.elipse((0, -.235, .2), (.4, .12, .5), .006, tira=True)
    D.malha((x-.07, -.13, z-.09), (x+.07, -.02, z+.07), .0085, 50, PELE*.92, alisa=1)
    caixa(UNHA, (x*1.08, -.066, z+.036), (r*.62, .012, .012), .35, (-.35, 0, 0))
peca('knee', (PERNA, .115+l, 0))
J = Argila().elipse((0, .0, .012), (.124, .115, .13)).elipse((0, .0, .1), (.07, .07, .05), .04); J.malha((-.17, -.17, -.17), (.17, .17, .2), .012, 130, PELE*.92, alisa=1)

# ---------------------------------------------------------------- pano: tira de pele presa atrás do cinto
peca('scarf', (0, .93, -.235))
def pano(u, v):
    x = -1+2*u; barra = .34+.07*max(0, 1-abs(x)*2.2)-.05*abs(x); d = .014*cos(u*15)*v; return (x*(.1+.04*v), -barra*v, -.022-.09*v+d+.03*x*x)
lamina(pano, 6, 5, lambda u, v: OURO if v > .84 else rgb(COURO)*(1.05+.12*cos(u*15)), .014)

exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'),
        dict(head=24, coat=13, weaponArm=13, freeArm=13, swordElbow=20, freeElbow=20, boot=15, leg=12, knee=20, ombreiraArma=11))
