"""Brasa, demônio brincalhão da prancha docs/referencias/brasa-v1.png. Blender 4.2.

Cabeça esculpida só para ele. Nomes e pontos de giro seguem docs/guia-blender-personagens.md.
Argola na orelha direita dele (-x) e rabo caído para o mesmo lado. O que arde sai em peças com final _luz.
Peças a mais que o jogo anima: asaArma e asaLivre nas costas, rabo0 a rabo4 em cadeia.
"""
import sys
from math import sin, cos, pi, tau, sqrt
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *
from pele import sup, faixa, piramide, mao, sobre, exporta

OMBRO, CABECA, PERNA, QUADRIL = .37, 1.56, .152, .91
PELE, PELE2, SOMBRA = rgb(0x4C4750), rgb(0x6C6570), rgb(0x33282F)
CARVAO, CARVAO2, VINHO, VINHO2 = 0x35304A, 0x4A4460, 0x5C1630, 0x7A2038
OURO, LATAO, CHIFRE, CHIFRE2 = 0xB47A32, 0xDCA040, 0x54444C, 0x6E5A5C
FOGO, FOGO2, FOGO3, LAVA, RUBI = 0xFF7408, 0xFFA01C, 0xEE480A, 0xFF7E14, 0xD82818
V3 = lambda *a: np.array(a, float)

# ---------------------------------------------------------------- cabeça
peca('head', (0, CABECA, 0))
rosto = Argila()
rosto.elipse((0, .228, -.012), (.12, .14, .148)).elipse((0, .11, .04), (.1, .1, .1), .05)      # rosto comprido
rosto.dois('capsula', (.094, .088, .0), (.034, .012, .1), .026, .025, k=.03)                    # mandíbula seca
rosto.elipse((0, .002, .118), (.046, .032, .034), .028)                                            # queixo pontudo, para a frente
rosto.dois('elipse', (.074, .143, .094), (.034, .022, .034), .026)                                # maçãs altas e marcadas
rosto.dois('elipse', (.092, .088, .1), (.016, .022, .022), .03, tira=True)                           # bochecha cavada
rosto.dois('capsula', (.016, .206, .143), (.096, .235, .094), .021, .017, k=.022)                  # testa em V
rosto.dois('elipse', (.05, .178, .152), (.036, .017, .024), .014, tira=True)
rosto.capsula((0, .212, .138), (0, .17, .172), .013, .0175, .014).capsula((0, .17, .172), (0, .12, .186), .0165, .0135, .008)      # nariz adunco
rosto.dois('elipse', (.0165, .124, .164), (.011, .01, .015), .008)
for a, b, ra, rb in (((-.066, .09, .118), (-.03, .056, .15), .007, .014), ((-.03, .056, .15), (.03, .056, .15), .014, .014), ((.03, .056, .15), (.074, .102, .11), .014, .007)): rosto.capsula(a, b, ra, rb, .008, tira=True)     # sorriso torto, mais alto de um lado
rosto.capsula((0, .06, -.015), (0, -.16, -.03), .066, .08, .03).dois('capsula', (.055, .06, -.02), (.02, -.13, .035), .018, .018, k=.02)
def cor_rosto(p):
    x, y, z = p; c = PELE+(PELE2-PELE)*np.clip((y-.0)*2.6, 0, .8)
    if .04 < y-8*x*x < .074 and abs(x) < .07 and z < .131-.3*abs(x) and z > .08: c = rgb(0x2A0C10)
    return c
fino_rosto = lambda p: 1 if p[2] > .07 and .01 < p[1] < .24 and abs(p[0]) < .105 else 0
rosto.malha((-.17, -.24, -.19), (.17, .41, .22), .005, 1270, cor_rosto, fino_rosto, alisa=2)
rente = lambda x, y, d=0: V3(x, y, rosto.frente(x, y)+d)
for s in (-1, 1):
    # Pálpebra pesada: olhar de quem está aprontando.
    mecha([(s*.017, .168, .15), (s*.045, .1905, .153), (s*.09, .1985, .118)], [.004, .008, .003], [.008, .012, .006], (0, .3, 1), SOMBRA*1.1, 4)
    mecha([(s*.02, .163, .148), (s*.05, .1605, .151), (s*.084, .178, .124)], [.003, .006, .003], [.005, .008, .005], (0, -.4, 1), PELE2, 4)
    mecha([rente(s*.022, .118, .0), rente(s*.062, .122, .002), rente(s*.09, .104, 0)], [.002, .0045, .001], [.002, .005, .001], (0, 0, 1), SOMBRA, 4, secao=[(-1, 0), (0, 1), (1, 0)])
    # Orelha pontuda, por baixo do chifre.
    tubo(PELE2, [(s*.108, .13, .0), (s*.14, .15, -.012), (s*.178, .185, -.045), (s*.215, .235, -.085)], [.022, .033, .023, .001], 7, 6, achata=.4)
    mecha([(s*.124, .138, .012), (s*.152, .16, .0), (s*.19, .198, -.04)], [.007, .014, .001], [.003, .005, .001], (0, 0, 1), rgb(0x6A2C34), 4)
    # Presa que escapa do sorriso.
    mecha([(s*.034, .078, .137), (s*.036, .057, .147), (s*.0345, .034, .146)], [.0095, .0085, .0008], [.008, .008, .001], (s*.3, 0, 1), 0xF4E6C4, 4)
from math import atan
for i, x in enumerate(np.linspace(-.05, .054, 8)): caixa(rgb(0xF4E6C4)*(1-.04*(i % 2)), (x, .058+x*x*9+.05*x, .135-abs(x)**1.5*1.6), (.0074, .0125-abs(x)*.09, .007), .2, (0, x*7, atan(18*x)*.8))
# Argola na orelha direita dele.
C = V3(-.133, .115, .004); A = [tau*i/12 for i in range(12)]
friso(LATAO, [C+V3(.004*sin(a), .023*cos(a)-.021, .023*sin(a)) for a in A], [(0, cos(a), sin(a)) for a in A], .009, .008)
# Chifres de carneiro: sobem na testa, dão a volta por trás da orelha e apontam para a frente.
def chifre(s, t):
    a = 1.0+5.7*t; r = .118*(1-t)**.7+.036; f = r*cos(a); return V3(s*(.122+.1*t**.9-.52*f), .235+r*sin(a), -.012+.86*f)
for s in (-1, 1):
    n = 22; Q = [chifre(s, i/(n-1)) for i in range(n)]
    R = [.064*(1-.78*(i/(n-1))**1.3)*(1.09 if i % 3 == 1 else .94 if i % 3 == 0 else 1.03) for i in range(n)]; R[-1] = .004
    tubo(CHIFRE, Q, R, 7, n, lambda t: (1.25, .78, 1.06)[round(t*(n-1)) % 3]*(1+.3*t), frente=(1, 0, 0))
    for t, k in ((.2, 1.2),):
        c, e = chifre(s, t), chifre(s, t+.02)-chifre(s, t-.02); e /= np.linalg.norm(e); a = np.cross(e, (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(e, a)
        cinta(LATAO, -.013, (.05*k, .05*k), .026, .009, 10, m=lambda p: c+a*p[0]+e*p[1]+b*p[2])

peca('head_luz', (0, CABECA, 0))
for s in (-1, 1):
    z = lambda u, v: .1575-.45*max(0, u-.045)-.12*max(0, .045-u)
    chapa([(.0215, .1655), (.04, .183), (.068, .1885), (.088, .188), (.07, .1685), (.044, .1625)], lambda u, v, d: (s*u, v, z(u, v)-.008+d), 0xFFE88A, 0xFFB01C, .005, .004, .002, .03, (.055, .176))
    # Sobrancelha de fogo, em duas línguas.
    mecha([rente(s*.012, .195, .004), rente(s*.05, .217, .007), rente(s*.092, .244, .008), V3(s*.128, .29, .085)], [.0085, .0135, .0125, .001], [.009, .013, .012, .001], (0, .4, 1), FOGO, 5, luz=.12)
    mecha([rente(s*.05, .222, .008), rente(s*.078, .247, .012), V3(s*.095, .285, .118)], [.007, .01, .001], [.007, .01, .001], (0, .4, 1), FOGO2, 4, luz=.12)
    mecha([V3(s*.022, .022, .134), V3(s*.026, -.008, .148), V3(s*.012, -.05, .155)], [.009, .014, .001], [.008, .012, .001], (s*.4, 0, 1), FOGO3, 4, luz=.12)
# Cavanhaque de fogo, curvado para a frente.
mecha([(0, .022, .143), (0, -.012, .158), (.003, -.055, .164), (-.004, -.1, .19)], [.018, .032, .022, .001], [.01, .018, .015, .001], (0, 0, 1), FOGO2, 6, luz=.12)
# Cabelo de fogo: nasce na testa em V e corre para trás. As pontas soltas ficam em braid_luz.
for x, y0, z0, sobe, tras, l, c in ((0, .268, .136, .17, -.05, .042, FOGO2), (.042, .288, .122, .15, -.08, .042, FOGO), (-.042, .288, .122, .17, -.06, .042, FOGO), (.078, .31, .085, .09, -.12, .036, FOGO3), (-.078, .31, .085, .1, -.12, .036, FOGO3),
        (.02, .345, .07, .16, -.14, .046, FOGO), (-.028, .35, .06, .2, -.13, .05, FOGO2), (.065, .345, .03, .1, -.17, .042, FOGO3), (-.065, .345, .03, .12, -.17, .042, FOGO), (0, .36, -.02, .17, -.2, .055, FOGO)):
    b = V3(x, y0, z0); mecha([b, b+V3(x*.3, sobe*.5, .008+tras*.25), b+V3(x*.5+.012, sobe*.85, tras*.8), b+V3(x*.7-.014, sobe*1.02, tras*1.4), b+V3(x*.9+.01, sobe*1.5, tras*1.75)], [l*.75, l*1.1, l*.95, l*.55, .001], [l*.5, l*.85, l*.75, l*.45, .001], (x*4, .8, .6), c, 6, luz=.13)

peca('braid', (0, CABECA+.26, -.12))
torneado(rgb(FOGO3)*.8, [(0, -.1, 0, .06, .02), (0, .0, -.012, .085, .03), (0, .08, 0, .05, .02)], 8)
peca('braid_luz', (0, CABECA+.26, -.12))
for x, y0, dy, dz, l, c in ((0, .09, .07, -.3, .052, FOGO2), (.045, .06, .0, -.26, .05, FOGO), (-.045, .06, .03, -.28, .05, FOGO), (0, .02, -.05, -.25, .055, FOGO3), (.05, -.02, -.12, -.18, .046, FOGO), (-.05, -.02, -.14, -.19, .046, FOGO2), (0, -.05, -.21, -.15, .05, FOGO), (.04, -.09, -.24, -.09, .038, FOGO3), (-.04, -.09, -.23, -.1, .038, FOGO3)):
    b = V3(x, y0, .0); mecha([b, b+V3(x*.5, dy*.25-.01, dz*.32), b+V3(x*.9, dy*.6-.02, dz*.66), b+V3(x*.7, dy, dz)+V3(0, .045, 0)], [.02, l, l*.7, .001], [.02, l*.8, l*.6, .001], (x*3, .5+y0*3, -.7), c, 6, luz=.13)

# ---------------------------------------------------------------- tronco
peca('coat')
T = Argila()
T.elipse((0, .9, 0), (.18, .12, .132)).elipse((0, 1.04, 0), (.155, .16, .118), .05).elipse((0, 1.27, -.015), (.255, .185, .155), .06)
T.dois('elipse', (.1, 1.335, .083), (.128, .076, .072), .016).dois('elipse', (.178, 1.25, -.05), (.09, .14, .095), .03)
T.dois('capsula', (.04, 1.51, -.03), (.285, 1.43, -.015), .056, .068, k=.035).elipse((0, 1.42, -.01), (.2, .07, .1), .04)
T.capsula((0, 1.29, .158), (0, 1.41, .135), .008, .008, .018, tira=True)
for y in (1.2, 1.125, 1.05): T.dois('elipse', (.042, y, .1), (.043, .032, .027), .009)
T.malha((-.36, .74, -.26), (.36, 1.62, .24), .009, 640, lambda p: PELE+(PELE2-PELE)*np.clip((p[2]-.02)*4, 0, .8), alisa=2)
vest = sobre(T)
# Colete de couro escuro, aberto no peito.
abre = lambda v: .3+.42*np.clip((v-1.0)/.42, 0, 1)**.8
def colete(u, v):
    y = 1.0+.43*v; a = abre(y); return vest(a+(tau-2*a)*u, y, .014)
lamina(colete, 20, 5, lambda u, v: rgb(VINHO)*(1.05+.12*cos(v*9)) if min(u, 1-u) < .2 else rgb(CARVAO)*(1.05+.14*(int(u*20+v*5) % 2)), .018)
for s in (-1, 1):
    L = np.linspace(1.0, 1.425, 8); friso(OURO, [vest(s*abre(y), y, .02) for y in L], [vest.normal(s*abre(y), y) for y in L], .03, .014, False)
    p, q = vest(s*.62, 1.405, .045), vest.normal(s*.62, 1.405); q = q+V3(0, .15, .5); q /= np.linalg.norm(q); a = np.cross((0, 1, 0), q); a /= np.linalg.norm(a); b = np.cross(q, a)
    g = lambda u, v, d: p+a*u+b*v+q*d
    chapa([(0, .046), (.03, 0), (0, -.052), (-.03, 0)], g, LATAO, LATAO, .01, .014, .002, .3); chapa([(0, .029), (.018, 0), (0, -.033), (-.018, 0)], lambda u, v, d: g(u, v, d+.012), RUBI, None, .009, .012, .004, .3)
# V dourado nas costas.
for s in (-1, 1): friso(OURO, [vest(pi+s*a, y, .026) for a, y in ((0, 1.25), (.35, 1.32), (.8, 1.4))], [vest.normal(pi+s*a, y) for a, y in ((0, 1.25), (.35, 1.32), (.8, 1.4))], .034, .014, False)
# Gola alta, com ponta de cada lado e forro vinho.
def gola(k):
    def f(u, v):
        a = .72+(tau-1.44)*u; e = abs(2*u-1); h = .115+.05*e**3-.0*v; c = cos(a)
        r = .118+k+.075*v+.02*e**4*v; return (r*1.08*sin(a), 1.455+.03*(1-e)+h*v, r*c-.022+.02*e*v)
    return f
g1, g2 = gola(.01), gola(-.004)
lamina(g1, 10, 1, lambda u, v: rgb(CARVAO2)*(1+.12*(int(u*14) % 2)), .012); lamina(g2, 10, 1, lambda u, v: rgb(VINHO2)*(1+.1*(int(u*14) % 2)), .012)
U = np.linspace(0, 1, 17); aro = [(0, 0), (0, .5)]+[(u, 1) for u in U]+[(1, .5), (1, 0)]
friso(OURO, [np.array(g1(*w))+V3(0, .004, 0) for w in aro], [V3(g1(*w)[0], .02, g1(*w)[2]+.02) for w in aro], .024, .013, False)
# Cinto entre dois aros dourados e fivela em losango com rubi.
R0 = (.178, .134); torneado(CARVAO, [(0, .945, 0, .182, .138, .8), (0, .95, 0, .192, .148), (0, 1.035, 0, .188, .144, 1.1)], 18, quina=2.1)
cinta(OURO, .94, (.19, .146), .024, .012, 14); cinta(OURO, 1.022, (.184, .14), .024, .012, 14)
for a in (.6, 1.0, 1.4, 2.2, 2.7): 
    for s in (-1, 1): caixa(LATAO, (.198*sin(s*a), .993, .154*cos(a)), (.009, .009, .008), .4, (0, s*a, 0))
f = lambda u, v, d: (u, .99+v, .155+d)
chapa([(0, .098), (.076, 0), (0, -.104), (-.076, 0)], f, 0x7A4A1C, LATAO, .022, .026, .004, .3); piramide(RUBI, (0, .99, .172), (0, 0, 1), .046, .034, 4, 0)
# Saiote vinho em camadas, com barra dourada.
saia = lambda g: volta(lambda y: (.186+g+(.95-y)*.38, .144+g+(.95-y)*.32))
def panos():
    chapa([(.36, .93), (1.25, .93), (1.5, .7), (1.1, .6), (.5, .68)], saia(0), VINHO, OURO, .017, .015, .008, .24)
    chapa([(1.1, .93), (2.2, .93), (2.3, .66), (1.9, .56), (1.35, .66)], saia(-.008), VINHO, OURO, .017, .015, .008, .24)
    chapa([(.2, .945), (1.2, .945), (1.5, .815), (1.0, .77), (.38, .82)], saia(.018), VINHO2, OURO, .017, .016, .01, .24)
    chapa([(1.15, .945), (2.45, .945), (2.5, .83), (1.95, .765), (1.45, .8)], saia(.014), VINHO2, OURO, .017, .016, .01, .24)
    chapa([(.16, .94), (.36, .94), (.42, .64), (.24, .6)], saia(.03), VINHO, OURO, .015, .014, .004, .14)
espelha(panos)
chapa([(-.25, .925), (.25, .925), (.29, .6), (0, .46), (-.29, .6)], saia(.044), VINHO2, OURO, .02, .016, .008, .12)
chapa([(0, .67), (.06, .615), (0, .555), (-.06, .615)], saia(.062), LATAO, None, .009, .01, .003, .1)

peca('coat_luz')
def racha(arg, pts, w=.0085, cor=LAVA, n=6, dy=0, r_=.4):
    P = [sup(arg, (x*.4, y, -.02), (x*.6, 0, .17), r_) for x, y in curva([(x, y, 0) for x, y in pts], n)[:, :2]]; q = P[len(P)//2][1]
    mecha([a+b*.001+V3(0, dy, 0) for a, b in P], [w*.4, w, w*1.1, w*.3], [.004, .006, .006, .003], q, cor, n, secao=[(-1, 0), (0, 1), (1, 0)], luz=.1)
racha(T, [(.0, 1.44), (.014, 1.41), (-.008, 1.385), (.004, 1.345)], .011, FOGO2); racha(T, [(.004, 1.35), (.045, 1.315), (.07, 1.27), (.115, 1.255)], .0105)
racha(T, [(.002, 1.352), (-.03, 1.32), (-.07, 1.31), (-.12, 1.335)], .01); racha(T, [(.0, 1.33), (.012, 1.26), (-.008, 1.2), (.008, 1.13)], .0105); racha(T, [(-.005, 1.21), (-.04, 1.175), (-.05, 1.12)], .008); racha(T, [(.045, 1.315), (.075, 1.35), (.12, 1.36)], .007)
racha(rosto, [(.05, -.05), (.036, -.08), (.05, -.11), (.03, -.145)], .008, LAVA, 6, CABECA, .1)

# ---------------------------------------------------------------- braços
def braco(s, nome, cotovelo):
    peca(nome, (s*OMBRO, 1.426, 0))
    A = Argila().elipse((s*-.004, -.005, 0), (.104, .1, .104)).capsula((0, -.05, 0), (0, -.35, 0), .074, .06, .03).elipse((s*.014, -.18, .03), (.068, .085, .066), .02).elipse((s*.018, -.165, -.032), (.068, .092, .062), .02)
    A.malha((-.15, -.44, -.15), (.15, .13, .15), .009, 260, lambda p: PELE+(PELE2-PELE)*np.clip(.4+p[2]*4, 0, .8))
    peca(nome+'_luz', (s*OMBRO, 1.426, 0))
    for P in ([(.6, -.12), (.2, -.17), (.5, -.22), (.1, -.29)], [(.2, -.17), (-.35, -.2), (-.3, -.26)], [(1.2, -.2), (.9, -.25), (1.1, -.32)]):
        faixa(A, [((0, y, 0), (s*cos(a-.2), 0, sin(a+.5))) for a, y in P], [.003, .0085, .007, .002], LAVA, .006, 6)
    # Ombreira em duas placas com bico, barra dourada e voluta na frente.
    peca('ombreiraArma' if s > 0 else 'ombreiraLivre', (s*OMBRO, 1.426, 0))
    def placa(frente, cor, larg, topo):
        G = np.array([L+[(x, y, -z) for x, y, z in reversed(L)] for L in frente], float); G[:, :, 0] *= s; m = len(G)-1
        def g(u, v):
            a, b = min(max(u, 0)*5, 4.9999), min(max(v, 0)*m, m-.0001); i, j = int(a), int(b); a -= i; b -= j
            return (G[j, i]*(1-a)+G[j, i+1]*a)*(1-b)+(G[j+1, i]*(1-a)+G[j+1, i+1]*a)*b
        def n_(u, v): q = g(u, v)-V3(-s*.02, -.03, 0); return q/np.linalg.norm(q)
        lamina(g, 5, m, lambda u, v: rgb(cor)*(1+.12*v+.07*(int(u*5) % 2)), .022)
        P = [(0, 1), (0, .5)]*topo+[(u, 0) for u in np.linspace(0, 1, 11)]+[(1, .5), (1, 1)]*topo; friso(OURO, [g(*w)+n_(*w)*.009 for w in P], [n_(*w) for w in P], larg, .018, False)
        if topo: P = [(u, 1) for u in np.linspace(0, 1, 6)]; friso(OURO, [g(*w)+n_(*w)*.009 for w in P], [n_(*w) for w in P], .024, .016, False)
        return g, n_
    placa([[(-.07, -.11, .145), (.07, -.2, .165), (.185, -.165, .07)], [(-.07, .0, .14), (.055, -.03, .15), (.165, -.04, .065)]], CARVAO, .028, 0)
    g, n_ = placa([[(-.09, -.04, .165), (.05, -.125, .186), (.205, -.105, .08)], [(-.1, .06, .145), (.05, .03, .16), (.185, -.005, .07)], [(-.115, .125, .075), (-.02, .118, .085), (.09, .085, .04)], [(-.12, .135, .006), (-.02, .128, .006), (.1, .09, .004)]], CARVAO2, .036, 1)
    # Voluta dourada na aba da frente.
    K = [(.105+.062*(1-.8*t)*cos(5.4*t+.6), .28+.18*(1-.8*t)*sin(5.4*t+.6)) for t in np.linspace(0, 1, 12)]
    friso(LATAO, [g(*w)+n_(*w)*.013 for w in K], [n_(*w) for w in K], .022, .013, False)
    peca(cotovelo, (s*OMBRO, 1.088, 0))
    torneado(CARVAO, [(0, -.225, 0, .047, .049, .85), (0, -.12, 0, .061, .064), (0, -.02, 0, .071, .073, 1.1), (0, .03, 0, .062, .064)], 10, varia=.12)
    h = volta(lambda y: (.076+.12*max(0, y+.05), .079+.12*max(0, y+.05))); q = s*1.2
    chapa([(q-1.5, -.075), (q-1.5, -.005), (q-.7, .012), (q, .07), (q+.7, .012), (q+1.5, -.005), (q+1.5, -.075), (q, -.1)], h, CARVAO2, OURO, .018, .016, .008, .3)
    cinta(OURO, -.075, (.066, .069), .034, .015, 9); cinta(OURO, -.232, (.048, .05), .044, .014, 9); cinta(LATAO, -.217, (.061, .063), .014, .005, 9)
    mao(s, PELE, PELE2*.92, 1.28, 1.0, .5)
braco(1, 'weaponArm', 'swordElbow'); braco(-1, 'freeArm', 'freeElbow')

# ---------------------------------------------------------------- pernas (o jogo espelha)
l = (QUADRIL-.115)/2
peca('leg', (PERNA, .115+l, 0)); torneado(PELE*.95, [(0, -l, 0, .068, .074, .8), (0, -.2, -.006, .084, .094), (0, -.02, 0, .092, .1, 1.05), (0, .14, .006, .11, .126, 1.1), (0, .3, 0, .118, .134), (0, l, 0, .108, .126)], 10, varia=.13)
peca('boot', (PERNA, .115, 0))
torneado(0x201A28, [(0, -.115, .042, .066, .138, .7), (0, -.088, .042, .069, .142)], 12, quina=2.5)
torneado(CARVAO, [(0, -.09, .036, .064, .13), (0, -.035, .024, .062, .108), (0, .02, 0, .056, .07), (0, .1, -.004, .062, .072), (0, .24, -.008, .08, .09), (0, .33, -.004, .076, .084)], 12, varia=.1)
bico = lambda u, v, d: ((.068+d)*sin(u)*(1-.35*max(0, v+.03)/.06), v+d*.4, .04+(.146+d)*cos(u)*(1-max(0, v+.055)*4.2))
chapa([(-1.4, -.09), (1.4, -.09), (1.2, -.045), (.5, -.012), (0, .0), (-.5, -.012), (-1.2, -.045)], bico, CARVAO2, None, .016, .014, .012, .2)
cinta(OURO, .03, (.058, .07), .034, .014, 8); can = volta(lambda y: (.062+.075*max(0, y-.08), .07+.08*max(0, y-.08)))
chapa([(0, .02), (.5, .05), (0, .11), (-.5, .05)], can, OURO, LATAO, .012, .016, .008, .3)
chapa([(-.8, .09), (0, .12), (.8, .09), (1.0, .27), (0, .3), (-1.0, .27)], can, CARVAO2, None, .016, .014, .01, .2)
cinta(OURO, .29, (.082, .09), .036, .016, 9)
peca('knee', (PERNA, .115+l, 0))
jo = volta(lambda y: (.088, .096))
chapa([(-1.4, .03), (-1.2, -.045), (0, -.075), (1.2, -.045), (1.4, .03), (0, .06)], jo, OURO, LATAO, .016, .018, .01, .3)
P = [(0, .105), (.075, .0), (0, -.115), (-.075, 0)]; chapa(P, lambda u, v, d: (u, v, .098-abs(u)*.45+d), OURO, LATAO, .016, .022, .03, .3)

# ---------------------------------------------------------------- cauda do casaco, aberta no meio para o rabo passar
peca('scarf', (0, .93, -.15))
def pano(u, v):
    x = -1+2*u; a = abs(x); barra = .16+.3*a**.8-.1*max(0, a-.75)*4; return (x*(.13+.09*v), -barra*v, -.03-.17*v-.03*cos(x*7)*v+.07*a*a*(.4+v*.6))
lamina(pano, 10, 5, lambda u, v: OURO if v > .84 or u < .07 or u > .93 else rgb(VINHO2)*(1.05+.16*cos((2*u-1)*7)), .014)

# ---------------------------------------------------------------- asas
MEMB, MEMB2, NERVO = 0xF2F2F2, 0xCFCFCF, 0x4A1220
for s, nome in ((1, 'asaArma'), (-1, 'asaLivre')):
    peca(nome, (s*.1, 1.33, -.165)); q = lambda x, y, z: V3(s*x, y, z)
    P0, W = q(0, 0, 0), q(.24, .4, -.17); D = [q(.62, .17, -.25), q(.52, -.13, -.27), q(.33, -.2, -.24), q(.12, -.17, -.12), q(.0, -.09, -.02)]
    def linha(i, v):   # dedo i, do punho da asa até a ponta, com leve arco para fora
        a, b = (W, D[i]) if i < 4 else (P0, D[4]); return a+(b-a)*v+V3(s*.05, .05, -.05)*sin(pi*v)*(1 if i < 3 else .3)
    peca(nome+'_cor', (s*.1, 1.33, -.165))
    for i in range(4):
        def f(u, v, i=i):
            A, B = linha(i, v), linha(i+1, v); m = 4*u*(1-u); p = A*(1-u)+B*u; topo = W if i < 3 else W*(1-u)+P0*u
            return topo+(p-topo)*(1-.24*m*v*v)+V3(0, 0, .035*m*v)
        lamina(f, 4, 5, lambda u, v: rgb(MEMB if v > .3 else MEMB2)*(1.12-.2*abs(u-.5)*2+.08*(v > .75)), .009)
    peca(nome, (s*.1, 1.33, -.165))
    tubo(NERVO, [P0-V3(0, .03, 0), q(.09, .17, -.07), W], [.034, .026, .024], 7, 5)
    for i in range(4): tubo(rgb(NERVO)*1.15, [linha(i, v) for v in (0, .35, .7, 1.0)], [.019, .014, .011, .003], 6, 6)
    mecha([W-q(.012, .02, 0), W+q(.02, .055, .0), W+q(-.012, .125, .03)], [.017, .019, .001], [.017, .019, .001], (s, 0, .3), LATAO, 4)

# ---------------------------------------------------------------- rabo em cinco gomos
Q = curva([(0, .87, -.15), (-.015, .66, -.27), (-.05, .45, -.37), (-.14, .3, -.45), (-.26, .27, -.5), (-.35, .38, -.52), (-.36, .52, -.51)], 26); r = lambda i: .043-.024*i/25
for k in range(5):
    i0 = k*5; o = Q[i0]; peca(f'rabo{k}', o)
    P = Q[i0:i0+6]-o; tubo(PELE2*.9, P, [r(i0+j)*(1.07 if j % 2 else .96) for j in range(6)], 8, 6, lambda t: 1.1 if int(t*5.01) % 2 else .86)
    caixa(PELE2*.9, (0, 0, 0), (r(i0)*.72,)*3, .55)
    for j in (1, 3):   # brasas nos gomos
        a = j*2.1+k; t = P[j+1]-P[j]; t /= np.linalg.norm(t); n_ = np.cross(t, (cos(a), sin(a), .3)); n_ /= np.linalg.norm(n_); e = r(i0+j)
        mecha([P[j]+n_*e*.93-t*.02, P[j]+n_*e*1.07+t*.008, P[j]+n_*e*.93+t*.036], [.002, .008, .001], [.003, .006, .001], n_, LAVA, 3)
    if k == 4:      # ponta de flecha dourada
        t = P[5]-P[4]; t /= np.linalg.norm(t); a = V3(1, 0, .0); a = a-t*(a@t); a /= np.linalg.norm(a); b = np.cross(t, a); F = lambda u, v, d: P[5]+a*u+t*v+b*d
        for z in (1, -1): chapa([(0, .19), (.082, -.02), (.024, .012), (0, -.012), (-.024, .012), (-.082, -.02)], lambda u, v, d: F(u, v, z*d), OURO, LATAO, .012, .013, .008, .3, (0, .06))

exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'),
        dict(head=28, coat=24, weaponArm=18, freeArm=18, leg=16, ombreiraArma=12, ombreiraLivre=12))
