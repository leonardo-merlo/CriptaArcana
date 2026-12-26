"""Executor, da prancha docs/referencias/executor-v2.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P executor.py

Cada peça tem o nome que o jogo já procura (exe-...) e fica na origem da própria junta: x lado, y altura, z frente.
As juntas, as poses e os golpes são os do modelo anterior. A mesma manga, perna e bota servem aos dois lados.
"""
import sys
from math import sin, cos, pi, tau
from pathlib import Path
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent.parent))
from escultura import *

PELE, PELE2, PELE3 = 0x6E6B7D, 0x464458, 0x9A95A3
PANO, PANO2, PANO3 = 0x25242F, 0x191822, 0x3A3947
COURO, COURO2, COURO3, LUVA = 0x47332C, 0x5E4438, 0x2F2224, 0x40302E
OURO, OURO2, ACO, ACO2, ACO3 = 0xA8722F, 0x74502B, 0x74777A, 0x4F5358, 0xA9ABA8
VINHO, VINHO2, TRAPO = 0x641725, 0x43101C, 0x34303A

# Posição das juntas na prévia. No jogo cada peça gira na própria origem.
Q = (0, .8, 0); T = (0, .9, 0); O = (.47, 1.37, 0)

def quadro(c, n, cima=(0, 1, 0)):
    c, n, y = np.array(c, float), np.array(n, float), np.array(cima, float); n /= np.linalg.norm(n); x = np.cross(y, n); x /= np.linalg.norm(x); y = np.cross(n, x)
    return lambda u, v, d: c+x*u+y*v+n*d
def pino(cor, c, n, r=.016, k=6):
    f = quadro(c, n, (.1, 1, .05)); V = [f(r*cos(a), r*sin(a), h) for h, r in ((-r*.5, r), (r*.3, r)) for a in tau*np.arange(k)/k]+[f(0, 0, r*.85)]
    junta(V, [(i, (i+1) % k, (i+1) % k+k, i+k) for i in range(k)]+[(i+k, (i+1) % k+k, 2*k) for i in range(k)]+[tuple(range(k-1, -1, -1))], [rgb(cor, .7)]*k+[rgb(cor, 1.25-.12*i) for i in range(k)]+[rgb(cor, .5)])
def risco(f, P, cor=0x17161F, l=.008):
    P = [np.array(f(u, v, 0)) for u, v in P]; n = np.cross(np.array(f(.01, 0, 0))-f(0, 0, 0), np.array(f(0, .01, 0))-f(0, 0, 0)); mecha(P, [l*.3, l, l*.2], [.002, .004, .003], n, cor, 3)
def rente(arg, eixo=(0, 0), longe=.75):
    """Superfície da argila vista do eixo: u gira a partir da frente, v é a altura, d sai do corpo."""
    memo = {}; r = np.linspace(longe, 0, 420)
    def f(u, v, d):
        k = (round(u, 4), round(v, 4))
        if k not in memo:
            D = arg.campo(np.stack([eixo[0]+r*sin(u), np.full(420, v), eixo[1]+r*cos(u)], 1)); memo[k] = r[np.argmax(D < 0)] if (D < 0).any() else .02
        return np.array((eixo[0]+(memo[k]+d)*sin(u), v, eixo[1]+(memo[k]+d)*cos(u)))
    return f
def musculo(p):
    return np.clip(rgb(PELE)+(rgb(PELE3)-rgb(PELE))*max(0, .35*sin(p[1]*23+p[2]*9)*.5+.1), 0, 1)
def tira(S, P, larg, cor=COURO2, esp=.026, orla=COURO3, passo=11):
    """Correia de couro rente ao corpo, com costura clara nas beiras."""
    C = curva([(u, v, 0) for u, v in P], passo); X = [S(u, v, .008) for u, v, _ in C]; N = [(sin(u), .1, cos(u)) for u, v, _ in C]
    friso(orla, X, N, larg, esp*.75, False); friso(cor, X, N, larg*.8, esp, False)

# ---------------------------------------------------------------- tronco: túnica preta sobre peito largo
peca('exe-tronco', T)
A = Argila().elipse((0, -.02, 0), (.365, .2, .295), .06).elipse((0, .2, .0), (.36, .2, .26), .08).elipse((0, .38, -.01), (.44, .19, .28), .08)
A.dois('elipse', (.17, .36, .17), (.2, .13, .13), .04).dois('elipse', (.3, .5, -.04), (.2, .13, .19), .06).dois('elipse', (.2, .3, -.17), (.2, .2, .12), .05)
A.capsula((0, .5, -.01), (0, .68, .03), .17, .14, .06).elipse((0, .36, .32), (.016, .13, .05), .04, True).elipse((0, .3, -.32), (.02, .24, .06), .05, True)
A.malha((-.56, -.2, -.38), (.56, .72, .4), .021, 900, lambda p: rgb(PANO, .85+.3*max(0, sin(p[1]*31+p[0]*8))*.6))
S = rente(A)
# Correias cruzadas no peito e nas costas.
tira(S, [(1.15, .5), (.72, .4), (.0, .235), (-.7, .09), (-1.2, .0)], .078); tira(S, [(-1.15, .5), (-.72, .4), (.0, .245), (.7, .09), (1.2, .0)], .078, COURO2, .04)
tira(S, [(pi-1.15, .5), (pi-.7, .4), (pi, .24), (pi+.7, .09), (pi+1.2, .0)], .078); tira(S, [(pi+1.15, .5), (pi+.7, .4), (pi, .25), (pi-.7, .09), (pi-1.2, .0)], .078, COURO2, .04)
f = quadro(S(0, .245, .045), (0, .1, 1)); L = [f(.105*cos(a), .105*sin(a), 0) for a in np.arange(4)*pi/2]; friso(OURO, L, [(0, .1, 1)]*4, .036, .03)
chapa([(-.06, 0), (0, .06), (.06, 0), (0, -.06)], lambda u, v, d: f(u, v, d-.01), COURO3, None, .004, .014, .004, 1); caixa(OURO2, f(.025, -.025, .022), (.045, .011, .011), .3, (0, 0, -.78))
for s in (-1, 1):
    for u, v in ((.78, .425), (.55, .115)): pino(OURO, S(s*u, v, .036), (sin(s*u), 0, cos(u)), .017)
    if s > 0: continue
    g = quadro(S(s*.36, .165, .035), (sin(s*.36), 0, 1)); chapa([(-.05, -.045), (.05, -.045), (.05, .045), (-.05, .045)], g, COURO2, None, .004, .012, .002, 1); friso(OURO2, [g(x, y, .008) for x, y in ((-.05, -.05), (.05, -.05), (.05, .05), (-.05, .05))], [(sin(s*.36), 0, 1)]*4, .02, .02)
# Gola larga do capuz, em três voltas de pano caído.
for y, rx, rz, h, c, k in ((.47, .33, .27, .1, PANO, 0), (.535, .275, .235, .1, PANO3, 1), (.6, .225, .205, .09, PANO, 2)):
    n = 18; V, F, K = [], [], []
    for j, (dr, dy) in enumerate(((-.03, .5), (.004, .46), (.03, .1), (.026, -.3), (-.03, -.5))):
        for i in range(n): a = tau*i/n; w = 1+.05*sin(3*a+k*2); V.append(((rx+dr)*w*sin(a), y+dy*h*(1+.25*sin(4*a+k))-.045*max(0, cos(a))*(2-k)*.6, (rz+dr)*w*cos(a)))
    for j in range(4):
        for i in range(n): F.append((j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i)); K.append(rgb(c, (1.3, 1.15, .85, .5)[j]*(1+.13*sin(i*2.3+k))))
    junta(V, F, K)

# ---------------------------------------------------------------- capuz pontudo, com três fendas
peca('exe-capuz', (0, 1.48, .06))
R = perfil((-.17, .235, .235), (-.08, .23, .24), (.03, .22, .235), (.15, .185, .205), (.27, .135, .155), (.38, .085, .1), (.47, .045, .055), (.55, .006, .008))
Z = lambda y: .02-.02*max(0, y)-.42*max(0, y-.12)**2; X0 = lambda y: .12*max(0, y-.3)**1.5
def H(u, v, d): rx, rz = R(v); b = .028*max(0, cos(u))**6*(v < .42); return np.array((X0(v)+(rx+d)*sin(u), v, Z(v)+(rz+d+b)*cos(u)))
n = 20; ys = (-.17, -.08, .03, .1, .18, .27, .36, .44, .5, .55); V = [H(tau*i/n, y+.012*sin(i*2.1+k), .008*sin(i*1.9+k*1.3)*(k < 8)) for k, y in enumerate(ys) for i in range(n)]
junta(V, [(k*n+i, k*n+(i+1) % n, (k+1)*n+(i+1) % n, (k+1)*n+i) for k in range(len(ys)-1) for i in range(n)], [rgb(PANO, 1.08+.24*sin(i*1.9+k*1.1)*.6) for k in range(len(ys)-1) for i in range(n)])
mecha([H(0, y, .0) for y in (.19, .29, .39, .47, .545)], [.012, .022, .02, .014, .003], [.006, .016, .014, .01, .003], (0, .4, 1), PANO3, 8)
for s in (-1, 1):   # costuras e pregas laterais
    mecha([H(s*1.0, -.14, .0), H(s*.95, .05, .006), H(s*.75, .2, .004), H(s*.4, .36, .0)], [.006, .026, .022, .006], [.004, .017, .014, .004], (s, .2, .6), PANO3, 7)
    mecha([H(s*1.75, -.14, .0), H(s*1.8, .06, .008), H(s*1.9, .24, .002)], [.008, .03, .006], [.004, .02, .004], (s, .1, -.1), PANO3, 6)
    mecha([H(s*2.7, -.14, .0), H(s*2.6, .1, .008), H(s*2.8, .32, .002)], [.008, .034, .006], [.004, .02, .004], (s*.4, .1, -1), PANO3, 6)
FENDA = [(-.075, -.055, .125), (0, -.075, .165), (.075, -.055, .125)]
def fenda(x, a, b, l, d, cor):
    P = [(x+q*l, y) for q, y in ((0, a), (.75, a+.05), (1, (a+b)/2), (.8, b-.04), (0, b), (-.8, b-.04), (-1, (a+b)/2), (-.75, a+.05))]
    G = [H(np.arcsin(np.clip(u/R(v)[0], -1, 1)), v, d) for u, v in P]; c = np.mean(G, 0)+(0, 0, .004); junta(G+[c, c-(0, 0, .03)], [(i, (i+1) % 8, 8) for i in range(8)]+[((i+1) % 8, i, 9) for i in range(8)], [rgb(cor, 1.1 if i % 2 else .95) for i in range(8)]+[rgb(cor, .5)]*8)
for x, a, b in FENDA:
    fenda(x, a-.018, b+.018, .025, .004, 0x08070C)
    for q in (-1, 1): mecha([H(np.arcsin((x+q*l)/R(y)[0]), y, .003) for l, y in ((.005, a-.022), (.026, a+.05), (.028, (a+b)/2+.02), (.006, b+.024))], [.002, .006, .006, .002], [.003, .008, .008, .002], (x*3, 0, 1), PANO3, 5)
peca('exe-fendas', (0, 1.48, .06))
for x, a, b in FENDA: fenda(x, a, b, .0125 if x else .0145, .011, 0xFF8A1C if x else 0xFFA530)

# ---------------------------------------------------------------- cinto, bolsas e saiote
peca('exe-quadril', Q)
J = perfil((-.55, .48, .43), (-.2, .4, .35), (0, .355, .3), (.17, .325, .265)); saia = lambda g: volta(lambda y: tuple(r+g for r in J(y)))
torneado(PANO2, [(0, y, 0, J(y)[0]-.05, J(y)[1]-.05) for y in (-.2, -.08, .06, .15)]+[(0, .175, 0, .2, .17), (0, .18, 0, .02, .02)], 14)
# Pano rasgado por baixo das placas.
dente = [(-.5, -.4, -.47, -.37)[i % 4]-.03*sin(i*2.9) for i in range(29)]; dente[-1] = dente[0]
lamina(lambda u, v: volta(lambda y: tuple(r-.03+.022*sin(u*tau*9)*v for r in J(y)))(u*tau, .02+(dente[min(28, round(u*28))]-.02)*v, 0), 28, 3, lambda u, v: rgb(TRAPO, .95+.22*sin(u*tau*9)-.18*(v > .7)), .018)
def abas():
    for k, (a, b, g) in enumerate(((-.17, -.335, .0), (-.07, -.225, .022), (.02, -.115, .044))):   # três lâminas de couro no lado
        chapa([(.46, a), (1.22, a), (1.27, b+.03), (.85, b-.015), (.47, b+.02)], saia(g), (COURO3, COURO, COURO2)[k], OURO if k == 0 else OURO2, .026, .024, .01, .16)
        for u in (.56, 1.12): pino(OURO, saia(g+.028)(u, b+.055, 0), (sin(u), .2, cos(u)), .012)
    chapa([(1.32, .02), (2.02, .02), (2.12, -.3), (1.95, -.37), (1.35, -.31)], saia(.012), COURO, OURO, .034, .028, .016, .16)
    chapa([(2.08, .02), (2.72, .02), (2.76, -.34), (2.5, -.4), (2.18, -.3)], saia(.004), COURO3, OURO2, .03, .026, .014, .16)
    risco(saia(.044), [(1.5, -.1), (1.62, -.17), (1.55, -.23)]); risco(saia(.034), [(2.3, -.15), (2.45, -.2), (2.38, -.27)])
espelha(abas)
cinta(COURO3, -.015, tuple(r+.012 for r in J(.05)), .15, .04, 20); cinta(COURO, .0, tuple(r+.05 for r in J(.05)), .118, .016, 20)
for y in (-.012, .112): cinta(COURO2, y, tuple(r+.05 for r in J(.05)), .02, .022, 20)
Cc = saia(.07); zc = Cc(0, .06, 0)[2]
friso(OURO, [(x, .06+y, zc+.012) for x, y in ((-.1, -.085), (.1, -.085), (.1, .085), (-.1, .085))], [(0, 0, 1)]*4, .04, .034); caixa(COURO3, (0, .06, zc), (.075, .06, .012)); caixa(OURO, (.025, .06, zc+.028), (.075, .012, .012), .3)
for a in (.42, .62, 1.75, 2.1, 2.45, 2.8): [pino(OURO, Cc(s*a, .06, 0), (sin(s*a), 0, cos(a)), .016) for s in (-1, 1)]
# Bolsas: grande no lado direito, pequena no esquerdo.
for u, w, h, y in ((-.95, .105, .12, -.045), (1.15, .075, .095, -.02), (-1.5, .065, .085, -.015)):
    g = quadro(Cc(u, y, .055), (sin(u), .05, cos(u))); m = lambda p, g=g: g(*p)
    for c, a, b in ((COURO, (0, -.01, 0), (w, h, .05)), (COURO2, (0, h*.42, .012), (w*1.08, h*.5, .052)), (OURO2, (0, -h*.12, .07), (w*.16, h*.2, .008))):
        i = len(atual_partes := PECAS['exe-quadril']['partes']); caixa(c, a, b, .3); v, F_, K_ = atual_partes[i]; atual_partes[i] = (np.array([m(p) for p in v]), F_, K_)
    pino(OURO, g(0, -h*.12, .082), (sin(u), 0, cos(u)), .015)

# Tabardo vinho com a fechadura. Pende da própria junta, na frente.
def tabardo(f, sinal):
    P = [(-.125, .03), (.125, .03), (.15, -.42), (.12, -.47), (.0, -.6), (-.05, -.55), (-.15, -.43)]
    chapa(P, f, VINHO, OURO, .034, .026, .012, .11, (0, -.25))
    for x in (-.055, .045): mecha([f(x, -.02, .02), f(x*1.15, -.2, .032), f(x*.9, -.42, .02)], [.008, .024, .006], [.004, .016, .004], (0, 0, sinal), VINHO2, 5)
    risco(lambda u, v, d: f(u, v, d+.03), [(.05, -.36), (.075, -.42), (.06, -.47)], VINHO2)
def ferrolho(f, k):
    chapa([(k*.08*cos(a), .1*k+k*.08*sin(a)) for a in tau*np.arange(10)/10], f, OURO, OURO, .014*k, .022, .004, 1); chapa([(k*.034*cos(a), .1*k+k*.034*sin(a)) for a in tau*np.arange(8)/8], lambda u, v, d: f(u, v, d+.018), 0x160B12, None, .003, .008, .001, 1)
    chapa([(-.025*k, .04*k), (.025*k, .04*k), (.045*k, -.13*k), (-.045*k, -.13*k)], f, OURO, OURO, .012*k, .022, .004, 1)
peca('exe-tabardo', (0, .78, .33))
fr = lambda u, v, d: np.array((u, v, .04+.05*(1-(u/.15)**2)+d)); tabardo(fr, 1); ferrolho(lambda u, v, d: fr(u, v-.29, d+.03), 1)
peca('exe-quadril', Q)
tr = lambda u, v, d: np.array((-u, v, -(saia(.045)(0, max(-.5, v), 0)[2]+.02*(1-(u/.15)**2)+d))); tabardo(tr, -1)

# ---------------------------------------------------------------- ombreiras: placa de couro escuro com moldura grossa
def ombreira(s, nome):
    peca(nome, (s*O[0], O[1], 0))
    F = lambda k: lambda u, v, d: np.array((s*(-.05+(.29*k+d)*cos(v)*cos(u)), -.03+(.235*k+d)*sin(v), (.31*k+d)*cos(v)*sin(u)))
    chapa([(-1.45, -.2), (-1.3, -.42), (0, -.56), (1.3, -.42), (1.45, -.2), (0, -.24)], F(.95), COURO3, OURO2, .028, .026, .008, .3)
    # Uma placa só, com moldura larga em toda a volta e cantos dobrados na frente e atrás, como na prancha.
    G = F(1.03); chapa([(-1.85, .16), (-1.6, -.2), (-.6, -.17), (0, -.2), (.6, -.17), (1.6, -.2), (1.85, .16), (2.15, .8), (1.3, 1.12), (-1.3, 1.12), (-2.15, .8)], G, 0x34333D, OURO, .25, .055, .012, .28, (0, .35))
    for q in (-1, 1):
        for u, v in ((q*1.55, .02), (q*.5, -.06), (q*1.75, .62)): pino(0xD79A45, G(u, v, .054), (s*cos(u), .15+sin(v), sin(u)), .024)
        risco(lambda u, v, d: G(u, v, .022+d), [(q*.6, .62), (q*.42, .48), (q*.6, .34)], l=.012)
ombreira(-1, 'exe-ombreira0'); ombreira(1, 'exe-ombreira1')

# ---------------------------------------------------------------- braço nu de pele cinza
peca('exe-braco', O)
B = Argila().elipse((0, -.05, 0), (.17, .17, .175), .03).capsula((0, -.05, 0), (0, -.4, 0), .125, .1, .04)
B.elipse((0, -.23, .08), (.1, .15, .085), .02).elipse((.0, -.21, -.08), (.11, .16, .085), .022).elipse((.07, -.12, .0), (.1, .12, .11), .02).elipse((-.06, -.27, .0), (.07, .1, .09), .03)
B.capsula((.1, -.2, .07), (.08, -.36, .05), .014, .01, .025, True).capsula((-.09, -.16, .06), (-.09, -.34, .05), .014, .01, .025, True)
B.malha((-.24, -.46, -.24), (.24, .16, .24), .013, 460, musculo)
peca('exe-antebraco', (O[0], O[1]-.4, 0))
B = Argila().elipse((0, -.0, 0), (.115, .115, .12), .02).capsula((0, 0, 0), (0, -.16, 0), .12, .13, .03).elipse((.04, -.08, .03), (.11, .12, .115), .025); B.malha((-.2, -.22, -.2), (.2, .14, .2), .014, 240, musculo)
M = perfil((-.4, .108, .112), (-.27, .13, .136), (-.12, .162, .168)); g = lambda k: volta(lambda y: tuple(r+k for r in M(y)))
torneado(COURO, [(0, y, 0, *(r*(1.03 if i % 2 else .98) for r in M(y))) for i, y in enumerate((-.4, -.36, -.3, -.24, -.18, -.12))], 14, varia=.13)
chapa([(-1.1, -.14), (1.1, -.14), (.95, -.34), (0, -.37), (-.95, -.34)], g(.004), COURO2, COURO3, .018, .022, .012, .22); chapa([(pi-.9, -.15), (pi+.9, -.15), (pi+.8, -.34), (pi-.8, -.34)], g(.004), COURO3, COURO2, .016, .018, .01, .22)
cinta(OURO, -.15, M(-.12), .062, .034, 16); cinta(OURO2, -.41, (.112, .116), .046, .026, 14); cinta(COURO3, -.285, (.142, .148), .036, .02, 14)
for a in np.arange(6)*tau/6+.3: pino(0xD79A45, volta(lambda y: (.198, .204))(a, -.12, 0), (sin(a), 0, cos(a)), .015)
for y in (-.2, -.245, -.29): friso(OURO2, [g(.03)(u, y+.004*sin(u*9), 0) for u in (1.42, 1.57, 1.72)], [(1, 0, 0)]*3, .013, .012, False)
friso(OURO, [g(.026)(.0+x, -.268+y, .012) for x, y in ((-.22, -.03), (.22, -.03), (.22, .032), (-.22, .032))], [(0, 0, 1)]*4, .016, .016)

# Mão enluvada, fechada em torno do cabo (eixo y). Dedos para +z, antebraço chega por -z.
peca('exe-mao', (O[0], O[1]-.82, 0))
Argila().elipse((0, 0, -.058), (.098, .108, .068), .02).capsula((0, 0, -.06), (0, 0, -.12), .075, .085, .03).malha((-.14, -.15, -.23), (.14, .15, .04), .013, 150, LUVA)
for i in range(4):
    y = -.083+i*.054; r = .031-.002*abs(i-1.4); tubo(LUVA, [(.075, y, -.045), (.108, y, .012), (.07, y, .072), (-.005, y, .088), (-.058, y, .06)], [r, r*1.1, r*1.05, r, r*.7], 6, 6); caixa(COURO2, (.1, y, .035), (.022, .021, .03), .35, (0, .5, 0))
tubo(LUVA, [(-.07, .05, -.055), (-.105, .07, .0), (-.075, .085, .062), (-.015, .09, .092)], [.034, .036, .032, .02], 6, 6)
chapa([(-.075, -.07), (.075, -.07), (.085, .05), (0, .085), (-.085, .05)], lambda u, v, d: np.array((u, v, -.105-.0*u-d)), COURO, COURO2, .014, .02, .008, .2)

# ---------------------------------------------------------------- pernas e botas
peca('exe-coxa', (.2, .8, 0))
Argila().elipse((0, -.03, 0), (.175, .13, .18), .03).capsula((0, -.05, 0), (0, -.37, .0), .165, .125, .04).elipse((.03, -.19, .07), (.12, .17, .1), .03).elipse((0, -.2, -.07), (.12, .16, .1), .03).malha((-.24, -.46, -.24), (.24, .14, .24), .017, 260, lambda p: rgb(PANO, 1+.25*max(0, sin(p[1]*38+p[0]*12))))
peca('exe-canela', (.2, .43, 0))
C_ = perfil((-.36, .135, .145), (-.2, .15, .16), (-.06, .185, .19), (.06, .2, .205)); b = lambda k: volta(lambda y: tuple(r+k for r in C_(y)))
torneado(PANO2, [(0, -.02, 0, .15, .155), (0, .08, 0, .15, .155), (0, .13, 0, .1, .1)], 10)
torneado(COURO, [(0, y, .0, *(r*(1.02 if i % 2 else .98) for r in C_(y))) for i, y in enumerate((-.36, -.31, -.25, -.19, -.13, -.07, -.02))], 14, varia=.13)
# Cano dobrado, com dentes na beira.
n = 18; Y = [(-.115, .2), (-.105, .232), (.0, .245), (.055, .222), (.05, .17)]; V = [((r+.004)*sin(tau*i/n), y-(.028*(i % 3 == 0) if k < 2 else 0), (r+.008)*cos(tau*i/n)) for k, (y, r) in enumerate(Y) for i in range(n)]
junta(V, [(k*n+i, k*n+(i+1) % n, (k+1)*n+(i+1) % n, (k+1)*n+i) for k in range(4) for i in range(n)], [rgb(COURO2, (.6, 1, 1.4, .7)[k]*(1+.12*sin(i*2.3))) for k in range(4) for i in range(n)])
chapa([(-.85, -.13), (.85, -.13), (.8, -.29), (0, -.33), (-.8, -.29)], b(.004), COURO2, COURO3, .018, .02, .012, .2)
for y in (-.2, -.345): cinta(COURO3, y, tuple(r+.012 for r in C_(y)), .045, .022, 14); friso(OURO2, [b(.036)(x, y+.022+h, .006) for x, h in ((-.2, -.032), (.2, -.032), (.2, .032), (-.2, .032))], [(0, 0, 1)]*4, .014, .014)
for y in (-.16, -.25, -.3): friso(OURO2, [b(.014)(u, y, 0) for u in (1.35, 1.57, 1.79)], [(1, 0, 0)]*3, .014, .012, False)
for a in (-1.9, -.7, .7, 1.9): pino(OURO, (.25*sin(a), -.04, .255*cos(a)), (sin(a), 0, cos(a)), .017)
peca('exe-pe', (.2, .08, 0))
torneado(0x1D171B, [(0, -.1, .07, .145, .24, .8), (0, -.062, .07, .15, .245)], 14, quina=2.9)
torneado(COURO, [(0, -.066, .065, .138, .228), (0, -.02, .06, .14, .215), (0, .03, .03, .13, .165), (0, .085, .0, .13, .14), (0, .13, -.005, .12, .13)], 14, quina=2.5, varia=.13)
torneado(COURO2, [(0, -.062, .215, .125, .098, .8), (0, -.015, .215, .125, .095), (0, .018, .195, .1, .075, 1.25), (0, .024, .19, .05, .04, 1.3)], 12, quina=2.7)
mecha([(-.147, -.06, .09), (-.137, .005, .085), (0, .05, .08), (.137, .005, .085), (.147, -.06, .09)], [.03, .034, .036, .034, .03], [.016]*5, (0, 1, .3), COURO3, 7); caixa(OURO2, (.0, .055, .088), (.034, .014, .028), .3, (.5, 0, 0))
for s in (-1, 1): pino(OURO, (s*.11, .0, .2), (s, .5, .4), .013); pino(OURO, (s*.148, -.02, .09), (s, .2, 0), .013)

# ---------------------------------------------------------------- chave de carrasco: cabo no eixo y, gume para +x
peca('exe-machado', (-1.15, .55, 0))
torneado(0x3E2B25, [(0, y, 0, .037+.0045*(i % 2), .037+.0045*(i % 2)) for i, y in enumerate(np.linspace(-.17, .98, 26))], 8, varia=.14)
for y in (.2, .245, .29, .56, .605): torneado(COURO2, [(0, y, 0, .04, .04, .7), (0, y+.012, 0, .05, .05), (0, y+.03, 0, .05, .05, 1.1), (0, y+.042, 0, .04, .04, .8)], 8, giro=.2*y)
torneado(OURO, [(0, -.25, 0, .03, .03, .8), (0, -.235, 0, .06, .06), (0, -.18, 0, .066, .066, 1.1), (0, -.155, 0, .048, .048, 1.3), (0, -.13, 0, .05, .05)], 6, varia=.14)
# Soquete quadrado que prende a chapa.
caixa(OURO, (0, 1.0, 0), (.074, .07, .086), .28); caixa(OURO2, (0, .915, 0), (.056, .03, .064), .3)
for z in (-1, 1): pino(0xD79A45, (0, 1.0, z*.086), (0, 0, z), .024)
BORDA = [(-.27, 1.07), (-.27, 1.6), (-.2, 1.655), (.56, 1.69), (.66, 1.63), (.685, 1.36), (.655, 1.335), (.68, 1.3), (.66, 1.0), (.6, .955), (.46, .965), (.45, 1.04), (.2, 1.05)]
BORDA = BORDA[::-1]
def bloco(P, z, cor, larga=.028, c=None):
    """Chapa grossa: duas faces recuadas, chanfro claro e lateral escura."""
    P = np.array(P); n = len(P); I = recuo(P, larga); c = np.mean(P, 0) if c is None else np.array(c); V = [(*p, h) for h in (z*.62, -z*.62) for p in P]+[(*p, h) for h in (z, -z) for p in I]+[(*c, z), (*c, -z)]; F, K = [], []; C = rgb(cor)
    for i in range(n):
        j = (i+1) % n; e = P[j]-P[i]; lum = 1.12+.3*(e[1]*-.3+e[0]*.5)/(np.linalg.norm(e)+1e-9)
        F += [(i, j, n+j, n+i), (i, j, 2*n+j, 2*n+i), (n+i, n+j, 3*n+j, 3*n+i), (2*n+i, 2*n+j, 4*n), (3*n+i, 3*n+j, 4*n+1)]; t = 1.; K += [C*.75, np.clip(C*1.4*lum, 0, 1), np.clip(C*1.4*lum, 0, 1), C*t, C*t]
    junta(V, F, K)
bloco(BORDA, .085, ACO, .034, (.2, 1.34))
# Fio do gume: a borda de fora afina.
for z in (-1, 1): junta([(.6, 1.0, z*.07), (.61, 1.62, z*.07), (.725, 1.6, 0), (.735, 1.38, 0), (.7, 1.335, 0), (.735, 1.29, 0), (.72, 1.03, 0), (.6, 1.3, z*.07)], [(0, 6, 5, 7), (7, 5, 4), (7, 4, 3), (7, 3, 2, 1)], [rgb(ACO3, k) for k in (1, .85, .92, 1.08)])
# Dente de bronze que volta sobre o cabo e o dente curto embaixo.
bloco([(-.3, 1.24), (-.3, .84), (-.265, .8), (-.17, .815), (-.15, .85), (-.15, 1.07), (-.12, 1.1), (-.13, 1.2)][::-1], .097, OURO, .026, (-.22, 1.02)); bloco([(.45, 1.1), (.44, .93), (.47, .9), (.63, .9), (.665, .94), (.67, 1.1)], .097, OURO, .024, (.555, 1.0))
for z in (-1, 1): pino(0xD79A45, (-.215, 1.17, z*.1), (0, 0, z), .022); pino(0xD79A45, (.56, 1.045, z*.1), (0, 0, z), .022)
# Fechadura funda nas duas faces, com o contorno gasto.
FURO = [(.075*cos(a), .075*sin(a)+.08) for a in np.linspace(-.95, pi+.95, 9)]+[(-.075, -.16), (.075, -.16)]
for z in (-1, 1):
    g = lambda u, v, d, z=z: np.array((.2-v*1.15, 1.34+u, z*(.087+d))); chapa([(u*1.24, v*1.18) for u, v in FURO], g, ACO2, ACO3, .016, .008, .001, 1); chapa(FURO, lambda u, v, d: g(u, v, d+.005), 0x0C0A10, None, .003, .006, .0005, 1)
    for P in ([(-.2, -.18), (-.13, -.12), (-.15, -.05)], [(.3, -.2), (.24, -.12), (.3, -.07)], [(.33, .22), (.26, .16), (.28, .08)], [(-.32, .02), (-.27, .1), (-.31, .17)]): risco(lambda u, v, d: g(u, v, .003+d), P, 0x33364A, .009)
exporta(Path(__file__).with_suffix('.glb'))
