"""Carcereiro, das pranchas docs/referencias/carcereiro-v2.png e carcereiro-ruptura-v2.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P carcereiro.py

Cada peça tem o nome que o jogo já procura (car-...) e fica na origem da própria junta: x lado, y altura, z frente.
As juntas, as poses e os golpes são os do modelo anterior. O final _luz avisa que a peça brilha sozinha.
Armadura nas duas primeiras fases, corpo de rocha com brasa nas juntas na ruptura.
"""
import sys
from math import sin, cos, pi, tau
from pathlib import Path
import bpy, bmesh
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent.parent))
from escultura import *

FERRO, FERRO2, FERRO3, FUNDO = 0x4B504D, 0x343936, 0x626762, 0x1B1F20
GASTO, GASTO2, CRAVO, OURO, OURO2 = 0x84603A, 0x5F4931, 0x9C8458, 0xB9802F, 0x7E5526
PELE, PELE3 = 0x74675F, 0x9A8A7E
COURO, COURO2, COURO3 = 0x4A342B, 0x62473A, 0x2F2222
VINHO, VINHO2 = 0x6B1A26, 0x43101A
PEDRA, PEDRA2, PEDRA3 = 0x5E5B56, 0x2B2A2C, 0x77736A
BRASA, BRASA2 = 0xFF7A18, 0xFFC552
T, O, C, Q = (0, .89, 0), (.6, 1.39, 0), (0, 1.55, .07), (0, .79, 0)
sorte = np.random.default_rng(5)

def quadro(c, n, cima=(0, 1, 0)):
    c, n, y = np.array(c, float), np.array(n, float), np.array(cima, float); n /= np.linalg.norm(n); x = np.cross(y, n); x /= np.linalg.norm(x); y = np.cross(n, x)
    return lambda u, v, d: c+x*u+y*v+n*d
def pino(cor, c, n, r=.02, k=6, alto=.9):
    f = quadro(c, n, (.1, 1, .05)); V = [f(q*cos(a), q*sin(a), h) for h, q in ((-r*.5, r), (r*.25, r)) for a in tau*np.arange(k)/k]+[f(0, 0, r*alto)]
    junta(V, [(i, (i+1) % k, (i+1) % k+k, i+k) for i in range(k)]+[(i+k, (i+1) % k+k, 2*k) for i in range(k)]+[tuple(range(k-1, -1, -1))], [rgb(cor, .7)]*k+[rgb(cor, 1.25-.12*i) for i in range(k)]+[rgb(cor, .5)])
def risco(f, P, cor=0x15131B, l=.009):
    P = [np.array(f(u, v, 0)) for u, v in P]; n = np.cross(np.array(f(.01, 0, 0))-f(0, 0, 0), np.array(f(0, .01, 0))-f(0, 0, 0)); mecha(P, [l*.3, l, l*.8, l*.2], [.002, .004, .004, .003], n, cor, len(P)*2)
def varre(arg, eixo=(0, 0), longe=.8):
    """Superfície da argila vista do eixo: u gira a partir da frente, v é a altura, d sai do corpo."""
    memo = {}; r = np.linspace(longe, 0, 500)
    def f(u, v, d):
        k = (round(u, 4), round(v, 4))
        if k not in memo: D = arg.campo(np.stack([eixo[0]+r*sin(u), np.full(500, v), eixo[1]+r*cos(u)], 1)); memo[k] = r[np.argmax(D < 0)] if (D < 0).any() else .02
        return np.array((eixo[0]+(memo[k]+d)*sin(u), v, eixo[1]+(memo[k]+d)*cos(u)))
    return f
def plano():
    """Troca a luz macia da última forma por facetas."""
    v, f, c = atual_partes()[-1]; atual_partes()[-1] = (v, list(f), c)
def atual_partes():
    import escultura; return escultura.atual['partes']
def elo(c, u, w, ru, rw, fio, cor, n=12, m=6):
    """Elo fechado no plano u, w."""
    c, u, w = (np.array(q, float) for q in (c, u, w)); u /= np.linalg.norm(u); w -= u*(u@w); w /= np.linalg.norm(w); k = np.cross(u, w); V, F, K = [], [], []
    for i in range(n):
        a = tau*i/n; e = 2.6; co, si = cos(a), sin(a); q = (abs(co)**e+abs(si)**e)**(-1/e); r = u*co*q*ru+w*si*q*rw; fora = u*co/ru+w*si/rw; fora /= np.linalg.norm(fora)
        for j in range(m): b = tau*(j+.5)/m; V.append(c+r+fio*(fora*cos(b)+k*sin(b)))
    for i in range(n):
        for j in range(m): F.append((i*m+j, (i+1) % n*m+j, (i+1) % n*m+(j+1) % m, i*m+(j+1) % m)); K.append(rgb(cor, (1.35, 1.1, .8, .65, .8, 1.15)[j]*(1+.08*sin(i*2.1))))
    junta(V, F, K)
def corrente(P, N, tam, cor=0x5A5D56, fio=.024):
    """Corrente elo a elo por uma linha. N é o lado de fora em cada ponto."""
    n0 = 120; Cc = curva(P, n0); Nn = np.stack([np.interp(np.linspace(0, 1, n0), np.linspace(0, 1, len(N)), np.array(N, float)[:, k]) for k in range(3)], 1)
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Cc, axis=0), axis=1))]); n = max(2, round(L[-1]/(tam*1.32)))
    for i in range(n):
        s = L[-1]*(i+.5)/n; p = np.array([np.interp(s, L, Cc[:, k]) for k in range(3)]); a = np.array([np.interp(min(s+.02, L[-1]), L, Cc[:, k])-np.interp(max(s-.02, 0), L, Cc[:, k]) for k in range(3)]); m = np.array([np.interp(s, L, Nn[:, k]) for k in range(3)])
        a /= np.linalg.norm(a); m = m-a*(m@a); m /= np.linalg.norm(m); l = np.cross(a, m); w = l+m*.25 if i % 2 else m*.85+l*.5; elo(p+m*(0 if i % 2 else .008), a, w, tam, tam*.58, fio, cor if i % 3 else GASTO2)
def rocha(c, r, giro=(0, 0, 0), cor=PEDRA, n=14, ch=.011, lado=0):
    """Pedra talhada: elipsoide cortado por planos, com as quinas gastas e claras. lado=1 repete espelhada."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.7); g = sorte.uniform(0, tau)
    for i in range(n):
        z = 1-2*(i+.5)/n; a = i*2.399963+g; q = np.array([cos(a)*(1-z*z)**.5, sin(a)*(1-z*z)**.5, z])+sorte.normal(0, .13, 3); q /= np.linalg.norm(q); geo = bm.verts[:]+bm.edges[:]+bm.faces[:]
        s = bmesh.ops.bisect_plane(bm, geom=geo, plane_co=Vector(q*sorte.uniform(.8, .97)), plane_no=Vector(q), clear_outer=True); e = [x for x in s['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
        if e: bmesh.ops.holes_fill(bm, edges=e)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=.07); R = np.eye(3)
    for e, a in enumerate(giro): i, j = ((1, 2), (2, 0), (0, 1))[e]; M = np.eye(3); M[i, i] = M[j, j] = cos(a); M[i, j] = -sin(a); M[j, i] = sin(a); R = M@R
    for v in bm.verts: v.co = Vector(R@(np.array(v.co)*np.array(r)))
    s = bmesh.ops.bevel(bm, geom=bm.edges[:], offset=ch, segments=1, affect='EDGES', clamp_overlap=True); bm.verts.index_update(); borda = set(s['faces']); V = np.array([v.co[:] for v in bm.verts])+np.array(c); F, K = [], []
    for f in bm.faces: F.append(tuple(v.index for v in f.verts)); K.append(np.clip(rgb(PEDRA3, sorte.uniform(.92, 1.15)) if f in borda else rgb(cor, sorte.uniform(.84, 1.14)), 0, 1))
    bm.free(); junta(V, F, K)
    if lado: junta(V*np.array([-1, 1, 1]), F, K)
def brasa(P, N, larg=.022, sobe=.012):
    """Veio aceso: laranja largo e um fio amarelo no meio, afinando nas pontas."""
    # Quebras curtas no caminho, para parecer rachadura e não cordão.
    P = np.array(P, float); Pn = [P[0]]
    for a, c in zip(P, P[1:]): e = np.cross(c-a, N); e /= np.linalg.norm(e)+1e-9; k = min(.022, .16*np.linalg.norm(c-a)); Pn += [a+(c-a)*.36+e*k*sorte.choice((-1, 1)), a+(c-a)*.68-e*k*sorte.uniform(-.4, 1), c]
    P = np.array(Pn); larg = larg*1.08; n = len(P)*2-1; mecha(P, [larg*.35, larg, larg*1.1, larg*.9, larg*.2], [sobe*.5, sobe, sobe, sobe, sobe*.3], N, BRASA, n, luz=.03); P = np.array(P)+np.array(N, float)/np.linalg.norm(N)*sobe*.75; mecha(P, [larg*.1, larg*.45, larg*.5, larg*.4, larg*.05], [sobe*.4, sobe*.55, sobe*.55, sobe*.5, sobe*.2], N, BRASA2, n, luz=.02)

# ================================================================ ARMADURA
R = perfil((-.12, .37, .3), (.05, .42, .345), (.2, .5, .4), (.36, .56, .43), (.5, .53, .41), (.6, .43, .355), (.68, .33, .3))
S = lambda g, b=0: (lambda u, v, d: volta(lambda y: (R(y)[0]+g, R(y)[1]+g+b*max(0, cos(u))**4*max(0, 1-((v-.38)/.24)**2)))(u, v, d))
VEIOS = [[(-.75, .52), (-.5, .44), (-.52, .35), (-.2, .3), (-.08, .2), (-.2, .1)], [(-.5, .44), (-.25, .47), (-.1, .56)], [(-.2, .3), (.12, .36), (.3, .3), (.62, .36), (.8, .28)], [(.3, .3), (.38, .18), (.3, .07)], [(.62, .36), (.7, .47), (.6, .55)]]
def couraca(rota):
    A, B, G = (0x3E4340, 0x2B302E, GASTO2) if rota else (FERRO, FERRO2, GASTO)
    torneado(FUNDO, [(0, y, 0, *R(y)) for y in (-.12, .05, .2, .36, .5, .6, .68)], 18, quina=2.25)
    def lado():
        chapa([(0, .225), (0, .585), (.42, .6), (.85, .54), (1.2, .43), (1.28, .3), (.85, .25), (.4, .17)], S(.012, .03), A, G, .034, .034, .014, .13, (.45, .4))
        chapa([(0, .1), (0, .215), (.42, .16), (.88, .23), (1.4, .24), (1.4, .11), (.8, .08), (.4, .04)], S(.004), B, G, .024, .026, .008, .14)
        chapa([(0, -.03), (0, .1), (.4, .05), (.85, .09), (1.4, .11), (1.4, -.03)], S(-.004), A, G, .022, .024, .006, .14)
        chapa([(1.62, .27), (1.55, .42), (1.95, .55), (2.55, .6), (pi-.008, .6), (pi-.008, .23), (2.3, .2)], S(.012), A, G, .034, .03, .014, .15)
        chapa([(1.5, .11), (1.5, .26), (2.3, .19), (pi-.008, .22), (pi-.008, .08), (2.3, .06)], S(.004), B, G, .024, .024, .008, .15); chapa([(1.5, -.03), (1.5, .11), (2.3, .07), (pi-.008, .09), (pi-.008, -.03)], S(-.004), A, G, .022, .022, .006, .15)
        for u, v in ((.14, .52), (.78, .48), (1.12, .33), (.42, .235)): pino(CRAVO, S(.046, .03)(u, v, 0), (sin(u), .1, cos(u)), .023)
        for u, v in ((1.75, .32), (2.05, .5), (2.95, .53), (2.95, .29)): pino(CRAVO, S(.042)(u, v, 0), (sin(u), .1, cos(u)), .021)
        for u in (.2, 1.1, 1.8, 2.8): pino(CRAVO, S(.024)(u, .03, 0), (sin(u), 0, cos(u)), .016)
    espelha(lado)
    if not rota:
        for P in ([(-.55, .5), (-.42, .43), (-.5, .36), (-.38, .31)], [(.32, .52), (.42, .45), (.36, .4)], [(-1.0, .42), (-.9, .36), (-.97, .31)], [(2.4, .5), (2.52, .42), (2.44, .34)], [(-2.7, .38), (-2.55, .33), (-2.6, .27)]): risco(S(.046, .03), P)
    # Gorjeira: aro grosso onde a lanterna encaixa.
    cinta(B, .575, (.36, .325), .09, .05, 18, (0, 0, .03)); cinta(A, .64, (.315, .29), .095, .062, 18, (0, 0, .05)); cinta(G, .715, (.318, .293), .03, .072, 18, (0, 0, .05))
    for a in tau*(np.arange(9)+.5)/9: pino(CRAVO, ((.38)*sin(a), .682, .05+.355*cos(a)), (sin(a), 0, cos(a)), .019)
peca('car-couraca', T); couraca(False)
W = [(1.15, .6), (.72, .52), (.36, .4), (.0, .27), (-.38, .15), (-.8, .03), (-1.15, -.05)]
for v in (1, -1):
    ang = [u if v > 0 else pi-u for u, _ in W]; corrente([S(.075, .03)(a, y, 0) for a, (_, y) in zip(ang, W)], [(sin(a), .15, cos(a)) for a in ang], .062, fio=.0225)
P0, P1 = (S(.075, .03)(a, y, 0) for a, y in ((1.15, .6), (pi-1.15, .6))); corrente([P0, (.44, .72, .06), (.44, .72, -.06), P1], [(.6, 1, .2), (.3, 1, 0), (.3, 1, 0), (.6, 1, -.2)], .062, fio=.0225)
peca('car-couraca-rota', T); couraca(True)
for P in VEIOS: risco(S(.044, .03), P, 0x0B070A, .034)
for u, v, k in ((-.62, .4, 1.), (.45, .42, .8), (.02, .16, .7), (-.3, .22, .6)): chapa([(-.09*k, -.05*k), (.03*k, -.08*k), (.1*k, .02*k), (.02*k, .08*k), (-.07*k, .05*k)], quadro(S(.052, .03)(u, v, 0), (sin(u)+.25, .35, cos(u))), FERRO3, GASTO, .012, .024, .004, 1)
corrente([S(.08)(1.15, .6, 0), (.55, .45, .34), (.53, .25, .4), (.5, .1, .42)], [(.6, 1, .2), (.4, 0, 1), (.4, 0, 1), (.4, 0, 1)], .062, fio=.0225)
peca('car-trincas_luz', T)
for P in VEIOS: mecha([S(.05, .03)(u, v, 0) for u, v in P], [.004, .017, .015, .003], [.006, .013, .013, .004], (0, .1, 1), BRASA, len(P)*3, luz=.03); mecha([S(.058, .03)(u, v, 0) for u, v in P], [.001, .007, .006, .001], [.003, .008, .008, .002], (0, .1, 1), BRASA2, len(P)*3, luz=.02)

# Lanterna no lugar da cabeça.
peca('car-elmo', C)
torneado(FUNDO, [(0, -.17, 0, .24, .24), (0, -.02, 0, .245, .245)], 16); cinta(FERRO2, -.075, (.245, .245), .07, .04, 16); cinta(GASTO, -.01, (.245, .245), .035, .032, 16)
for i in range(12):
    a = tau*(i+.5)/12; n = np.array((sin(a), .14, cos(a))); friso(FERRO if i % 2 else FERRO3, [np.array(((r)*sin(a), y, r*cos(a))) for y, r in ((.0, .247), (.12, .234), (.22, .222), (.345, .206))], [n]*4, .046, .034, False)
torneado(FERRO2, [(0, .315, 0, .2, .2, .7), (0, .33, 0, .25, .25, .8), (0, .345, 0, .262, .262, 1.2), (0, .385, 0, .258, .258), (0, .4, 0, .24, .24, 1.35), (0, .418, 0, .13, .13, 1.1), (0, .42, 0, .12, .12, .8), (0, .455, 0, .115, .115), (0, .468, 0, .095, .095, 1.35), (0, .47, 0, .02, .02)], 14, varia=.1)
cinta(GASTO, .338, (.255, .255), .016, .012, 14)
for a in tau*(np.arange(7)+.3)/7: pino(CRAVO, (.262*sin(a), .366, .262*cos(a)), (sin(a), .1, cos(a)), .015)
for s in (-1, 1): caixa(FERRO, (s*.062, .48, 0), (.026, .026, .034), .3)
tubo(FERRO3, [(-.062, .475, 0), (-.07, .55, 0), (-.045, .605, 0), (.045, .605, 0), (.07, .55, 0), (.062, .475, 0)], [.024]*6, 8, 14)
risco(lambda u, v, d: (.262*sin(u)+d*sin(u), v, (.262+d)*cos(u)), [(.5, .38), (.56, .36), (.52, .345)])
peca('car-elmo-fogo_luz', C)
def fogo(p):
    k = np.clip(p[1]/.3, 0, 1); m = np.array([.5, .5, .5])*0; q = .5+.5*sin(np.arctan2(p[0], p[2])*5+p[1]*9); return np.clip(rgb(0xFFD468)*(1-k)+rgb(0xF0580C)*k-m-q*np.array([.0, .16, .1]), 0, 1)
V, F = [], []; n = 20
for k, (y, r) in enumerate(((-.02, .19), (.05, .2), (.13, .19), (.21, .178), (.28, .168), (.33, .15))):
    for i in range(n): a = tau*i/n; V.append((r*sin(a), y+.02*sin(i*2.4+k), r*cos(a)))
    if k: F += [((k-1)*n+i, (k-1)*n+(i+1) % n, k*n+(i+1) % n, k*n+i) for i in range(n)]
junta(V, F+[tuple(range(n)), tuple(range(5*n, 6*n))], fogo)
for i in range(9): a = tau*i/9+.2; h = .13+.07*(i % 3); mecha([(.196*sin(a), .0, .196*cos(a)), (.2*sin(a+.06), h*.6, .2*cos(a+.06)), (.186*sin(a-.05), h+.05, .186*cos(a-.05))], [.045, .034, .002], [.012, .012, .002], (sin(a), 0, cos(a)), 0xFFE08A, 5, luz=.02)

# Cintura, saiote de placas, cinto e trapo com a fechadura.
peca('car-quadril', Q)
J = perfil((-.42, .53, .45), (-.2, .46, .385), (0, .405, .33), (.17, .38, .31)); saia = lambda g: volta(lambda y: tuple(r+g for r in J(y)))
torneado(FUNDO, [(0, y, 0, J(y)[0]-.045, J(y)[1]-.045) for y in (-.24, -.1, .06, .17)], 16)
def abas():
    for k, (a, b, g) in enumerate(((-.2, -.4, .0), (-.04, -.235, .03))):
        c = (FERRO2, FERRO)[k]
        chapa([(.42, a), (1.12, a), (1.2, b+.02), (.82, b-.035), (.42, b+.01)], saia(g), c, GASTO, .032, .032, .016, .16); chapa([(1.2, a), (1.98, a), (2.03, b+.02), (1.6, b-.035), (1.24, b+.02)], saia(g-.006), c, GASTO, .032, .032, .016, .16); chapa([(2.05, a), (2.74, a), (2.74, b+.01), (2.42, b-.035), (2.09, b+.02)], saia(g), c, GASTO, .032, .032, .016, .16)
        for u in (.5, 1.05, 1.32, 1.88, 2.15, 2.65): pino(CRAVO, saia(g+.034)(u, b+.075, 0), (sin(u), .25, cos(u)), .019)
        risco(saia(g+.034), [(.7, b+.12), (.78, b+.07), (.72, b+.02)]); risco(saia(g+.028), [(1.7, b+.13), (1.62, b+.08), (1.7, b+.03)])
espelha(abas)
cinta(COURO, -.02, tuple(r+.03 for r in J(.05)), .15, .04, 22)
for y in (-.014, .108): cinta(COURO2, y, tuple(r+.066 for r in J(.05)), .022, .012, 22)
Cc = saia(.078); zc = Cc(0, .055, 0)[2]; friso(GASTO, [(x, .055+y, zc+.012) for x, y in ((-.1, -.095), (.1, -.095), (.1, .095), (-.1, .095))], [(0, 0, 1)]*4, .042, .04); caixa(COURO3, (0, .055, zc-.004), (.075, .07, .012)); caixa(CRAVO, (.02, .055, zc+.034), (.085, .013, .013), .3)
for a in (.42, .6, .95, 1.4, 1.85, 2.3, 2.7): [pino(CRAVO, Cc(s*a, .055, 0), (sin(s*a), 0, cos(a)), .018) for s in (-1, 1)]
def trapo(fr, w, h, cor, furo=None):
    """Pano rasgado com dentes, furos e pregas."""
    nu, nv = 8, 9; de = (.0, -.11, .03, -.16, .0, -.2, -.03, -.12, .02); V = [[fr((i/nu-.5)*w*(1+.3*j/nv+(.05 if j % 2 else -.03)*(i in (0, nu))), -h*j/nv+(de[i]*.62 if j == nv else 0), .013*(-1)**i*(j/nv+.3)) for j in range(nv+1)] for i in range(nu+1)]; V = np.array(V); E = np.array(fr(0, 0, .009))-np.array(fr(0, 0, -.009)); X = np.concatenate([(V+E*.5).reshape(-1, 3), (V-E*.5).reshape(-1, 3)]); m = (nu+1)*(nv+1); I = lambda i, j: i*(nv+1)+j; F, K = [], []; cel = {(i, j) for i in range(nu) for j in range(nv)}-set(furo or ())
    for i, j in cel:
        q = (I(i, j), I(i+1, j), I(i+1, j+1), I(i, j+1)); c = rgb(cor, (1.12 if i % 2 else .8)*(1.05-.2*j/nv)*sorte.uniform(.93, 1.07)); F += [q, tuple(x+m for x in q[::-1])]; K += [c, c*.6]
        for d, a, b in (((-1, 0), 0, 3), ((1, 0), 1, 2), ((0, -1), 0, 1), ((0, 1), 3, 2)):
            if (i+d[0], j+d[1]) not in cel: F.append((q[a], q[b], q[b]+m, q[a]+m)); K.append(np.clip(c*1.35, 0, 1))
    junta(X, F, K)
trapo(lambda u, v, d: np.array((-u, v+.0, -(saia(.03)(0, max(-.42, v), 0)[2]+.03+d))), .3, .56, VINHO, ((5, 6), (2, 8), (2, 7)))
peca('car-tabardo', (0, .75, .36))
fr = lambda u, v, d: np.array((u, v+.03, .05-.02*abs(u)/.15-.06*v+d)); trapo(fr, .27, .56, VINHO, ((1, 6), (6, 4), (3, 8)))
f = quadro(fr(0, -.4, .024), (0, .06, 1)); chapa([(0, .15), (.045, .105), (.085, .085), (.07, .0), (.085, -.075), (.0, -.13), (-.085, -.075), (-.07, .0), (-.085, .085), (-.045, .105)], f, OURO, OURO, .018, .028, .008, 1)
chapa([(0, .06), (.028, .045), (.03, .018), (.014, .0), (.026, -.06), (-.026, -.06), (-.014, .0), (-.03, .018), (-.028, .045)], lambda u, v, d: f(u, v, d+.026), 0x120B10, None, .002, .01, .0005, 1)

# Ombreiras em três lâminas. A direita leva a placa em pé que protege a lanterna.
def ombreira(s, nome):
    peca(nome, (s*O[0], O[1], 0)); F = lambda k: lambda u, v, d: np.array((s*(-.02+(.27*k+d)*cos(v)*cos(u)), -.03+(.24*k+d)*sin(v), (.3*k+d)*cos(v)*sin(u)))
    chapa([(-1.4, -.55), (-1.25, -.85), (0, -1.0), (1.25, -.85), (1.4, -.55), (0, -.6)], F(.98), FERRO2, GASTO, .03, .028, .008, .3); chapa([(-1.55, -.15), (-1.45, -.52), (0, -.68), (1.45, -.52), (1.55, -.15), (0, -.2)], F(1.03), FERRO, GASTO, .034, .032, .01, .3)
    G = F(1.09); chapa([(-1.75, .15), (-1.6, -.18), (-.6, -.24), (0, -.29), (.6, -.24), (1.6, -.18), (1.75, .15), (2.1, .8), (1.3, 1.15), (-1.3, 1.15), (-2.1, .8)], G, FERRO, GASTO, .05, .042, .016, .28, (0, .35))
    for u in (-1.35, -.55, .55, 1.35): pino(CRAVO, G(u, -.08, .046), (s*cos(u), .1, sin(u)), .029); pino(CRAVO, F(1.03)(u, -.45, .034), (s*cos(u), -.2, sin(u)), .021)
    risco(lambda u, v, d: G(u, v, .044+d), [(.2, .6), (.35, .42), (.22, .28), (.36, .12)], l=.014); risco(lambda u, v, d: G(u, v, .044+d), [(-.7, .5), (-.6, .32), (-.75, .18)], l=.014)
    if s < 0:   # placa em pé, inclinada para o pescoço
        P = quadro((s*-.035, .2, 0), (s*.82, .57, 0), (-s*.57, .82, 0)); K = lambda u, v, d: P(u*-s, v, d)+np.array((s*-.0, -.35*u*u, 0)); chapa([(-.27, -.13), (.27, -.13), (.29, .1), (.22, .2), (-.22, .2), (-.29, .1)], K, FERRO, GASTO, .046, .05, .012, .13); chapa([(-.27, -.13), (-.29, .1), (-.22, .2), (.22, .2), (.29, .1), (.27, -.13)], lambda u, v, d: K(u, v, -d), FERRO2, GASTO2, .03, .02, .006, .13)
        for u, v in ((-.2, .11), (.2, .11), (-.2, -.06), (.2, -.06)): pino(CRAVO, K(u, v, .052), (s*.82, .57, 0), .027)
        risco(lambda u, v, d: K(u, v, .054+d), [(.05, .1), (.0, .03), (.04, -.04), (-.02, -.09)], l=.013)
ombreira(-1, 'car-ombreira0'); ombreira(1, 'car-ombreira1')

# Braço nu e braçadeira de ferro.
pele = lambda p: np.clip(rgb(PELE)+(rgb(PELE3)-rgb(PELE))*max(0, .5*sin(p[1]*21+p[2]*8)*.5+.12), 0, 1)
peca('car-braco', O)
B = Argila().elipse((0, -.03, 0), (.175, .18, .18), .03).capsula((0, -.05, 0), (0, -.44, 0), .14, .12, .04).elipse((0, -.25, .085), (.12, .165, .1), .022).elipse((0, -.23, -.085), (.125, .175, .1), .024).elipse((.085, -.13, 0), (.105, .13, .12), .02).elipse((-.075, -.28, 0), (.08, .12, .1), .03)
B.capsula((.115, -.2, .08), (.09, -.4, .06), .015, .01, .025, True).capsula((-.1, -.17, .07), (-.1, -.38, .06), .015, .01, .025, True).malha((-.28, -.54, -.28), (.28, .2, .28), .015, 560, pele); plano()
peca('car-antebraco', (O[0], O[1]-.44, 0))
Argila().elipse((0, 0, 0), (.135, .13, .14), .02).capsula((0, 0, 0), (0, -.44, 0), .135, .1, .03).elipse((.03, -.09, .03), (.125, .12, .13), .02).malha((-.22, -.54, -.22), (.22, .16, .22), .016, 240, pele); plano()
M = perfil((-.44, .14, .145), (-.26, .165, .17), (-.08, .19, .195)); g = lambda k: volta(lambda y: tuple(r+k for r in M(y)))
torneado(COURO, [(0, y, 0, *(r*(1.03 if i % 2 else .98) for r in M(y))) for i, y in enumerate((-.42, -.37, -.32, -.27, -.22, -.17, -.12))], 14, varia=.13)
for y, h, e in ((-.17, .125, .05), (-.445, .12, .046)):
    cinta(FERRO, y, M(y+.05), h, e, 16, chanfro=.2); cinta(GASTO, y-.004, tuple(r+e-.012 for r in M(y+.05)), .02, .02, 16); cinta(GASTO, y+h-.016, tuple(r+e-.012 for r in M(y+.05)), .02, .02, 16)
    for a in tau*(np.arange(7)+.5)/7: pino(CRAVO, volta(lambda q: tuple(r+e for r in M(y+.05)))(a, y+h*.5, 0), (sin(a), 0, cos(a)), .026)
    risco(volta(lambda q: tuple(r+e+.001 for r in M(y+.05))), [(.05, y+.1), (.12, y+.06), (.04, y+.03)], l=.011)
chapa([(-.5, -.18), (.5, -.18), (.45, -.32), (-.45, -.32)], g(.006), FERRO2, GASTO2, .02, .026, .008, .2)
friso(GASTO2, [g(.02)(u, -.255, 0) for u in np.linspace(1.0, pi*2-1.0, 12)], [(sin(u), 0, cos(u)) for u in np.linspace(1.0, pi*2-1.0, 12)], .034, .014, False)

def dedo(A, P, r): [A.capsula(a, b, r, r*.92, .008) for a, b in zip(P, P[1:])]; [A.elipse(q, (r*1.1,)*3, .008) for q in P[1:-1]]
peca('car-punho', (O[0], O[1]-.9, 0))
A = Argila().capsula((0, .06, 0), (0, -.03, 0), .1, .095, .03).elipse((0, -.115, -.012), (.135, .115, .098), .03).elipse((.1, -.09, .03), (.05, .07, .06), .02)
for i in range(4): x = -.105+.07*i; r = .038-.002*abs(i-1.5); dedo(A, [(x, -.1, -.085), (x, -.215+.006*abs(i-1.5), -.055), (x, -.235, .06), (x*.96, -.165, .105), (x*.94, -.12, .08)], r)
dedo(A, [(.125, -.06, .03), (.14, -.11, .095), (.075, -.13, .15), (.01, -.135, .152)], .038); A.malha((-.24, -.32, -.2), (.24, .14, .24), .0125, 1000, pele); plano()
peca('car-palma', (O[0], O[1]-.9, 0))
A = Argila().capsula((0, .06, 0), (0, -.04, 0), .105, .1, .03).elipse((0, -.13, .0), (.155, .125, .082), .03).elipse((-.1, -.09, .03), (.07, .085, .07), .02)
for i in range(4): x = -.125+.083*i; q = (i-1.5)*.05; l = (.9, 1.05, 1, .82)[i]; dedo(A, [(x, -.2, .0), (x+q*.7, -.2-.12*l, .012), (x+q, -.2-.19*l, .085), (x+q*1.0, -.2-.2*l, .155)], .047-.003*(i == 3))
dedo(A, [(-.12, -.08, .04), (-.195, -.15, .085), (-.2, -.225, .145), (-.165, -.265, .195)], .047); A.malha((-.32, -.54, -.16), (.3, .16, .26), .0135, 1100, pele); plano()

# Pernas em placas, joelheira em pirâmide e bota de ferro.
peca('car-coxa', (.22, .79, 0))
torneado(FUNDO, [(0, -.42, 0, .13, .14), (0, -.3, .01, .165, .175), (0, -.12, .01, .185, .2), (0, .04, 0, .18, .195), (0, .12, 0, .1, .12)], 12, varia=.14)
N = volta(lambda y: (.185, .2)); chapa([(-1.5, -.08), (1.5, -.08), (1.45, -.23), (0, -.27), (-1.45, -.23)], N, FERRO, GASTO, .03, .03, .012, .25); chapa([(-1.45, -.22), (0, -.25), (1.45, -.22), (1.35, -.35), (0, -.39), (-1.35, -.35)], volta(lambda y: (.168, .182)), FERRO2, GASTO, .028, .026, .01, .25)
for y in (-.12, -.28): friso(COURO2, [N(u, y, -.004) for u in np.linspace(1.4, tau-1.4, 12)], [(sin(u), 0, cos(u)) for u in np.linspace(1.4, tau-1.4, 12)], .06, .02, False)
for u in (-1.2, 1.2): pino(CRAVO, N(u, -.17, .032), (sin(u), 0, cos(u)), .021)
peca('car-canela', (.22, .39, 0))
torneado(FUNDO, [(0, -.37, 0, .14, .15), (0, -.14, 0, .165, .175), (0, .04, 0, .15, .16), (0, .1, 0, .09, .1)], 12, varia=.14)
f = quadro((0, .02, .165), (0, .1, 1)); Bj = lambda u, v, d: f(u, v, d-.95*u*u-.25*v*v); chapa([(0, .17), (.115, .085), (.165, -.0), (.105, -.1), (0, -.17), (-.105, -.1), (-.165, .0), (-.115, .085)], Bj, FERRO3, GASTO, .026, .034, .085, 1)
N = volta(lambda y: (.165+.06*max(0, y+.3), .175+.06*max(0, y+.3))); chapa([(-1.35, -.09), (-.5, -.14), (0, -.17), (.5, -.14), (1.35, -.09), (1.3, -.32), (-1.3, -.32)], N, FERRO, GASTO, .032, .032, .022, .22); chapa([(1.5, -.08), (pi, -.07), (tau-1.5, -.08), (tau-1.55, -.32), (1.55, -.32)], N, FERRO2, GASTO, .026, .024, .01, .25)
cinta(FERRO, -.35, (.158, .168), .06, .042, 14); cinta(GASTO, -.3, (.16, .17), .018, .052, 14)
for a in (-1.1, 1.1, 2.4, -2.4): pino(CRAVO, N(a, -.15, .034), (sin(a), 0, cos(a)), .021); pino(CRAVO, (.202*sin(a), -.325, .212*cos(a)), (sin(a), 0, cos(a)), .017)
risco(lambda u, v, d: N(u, v, .034+d), [(-.5, -.18), (-.4, -.23), (-.5, -.28)], l=.011)
peca('car-pe', (.22, .03+.0, 0))
torneado(FUNDO, [(0, -.1, .08, .175, .27, .8), (0, -.055, .08, .182, .275)], 14, quina=2.9)
torneado(FERRO2, [(0, -.06, .06, .165, .24), (0, .0, .045, .16, .2), (0, .07, .0, .15, .16), (0, .12, 0, .13, .14)], 14, quina=2.5, varia=.12)
f = lambda u, v, d: np.array((u*(1-.2*v/.2), -.075+v*.62+.05*(1-(u/.16)**2)*(v/.2), .345-v*.82))+np.array((u*.6, .75, .5))*d; chapa([(-.165, .0), (.165, .0), (.15, .13), (.12, .2), (-.12, .2), (-.15, .13)], f, FERRO, GASTO, .03, .04, .02, .1)
mecha([(-.172, -.06, .12), (-.155, .03, .11), (0, .085, .1), (.155, .03, .11), (.172, -.06, .12)], [.04, .044, .046, .044, .04], [.02]*5, (0, 1, .4), FERRO3, 7); mecha([(-.176, -.06, .155), (-.158, .02, .147), (0, .073, .138), (.158, .02, .147), (.176, -.06, .155)], [.01]*5, [.024]*5, (0, 1, .4), GASTO, 7)
for s in (-1, 1): pino(CRAVO, (s*.168, -.02, .1), (s, .2, 0), .02)

# Bola do mangual: ferro martelado e espinhos em pirâmide.
peca('car-bola', (-1.35, 1.0, 0)); r0 = .232
rocha((0, 0, 0), (r0*1.07,)*3, (0, 0, 0), 0x3D4240, 34, .007)
g_ = (1+5**.5)/2; D = [np.array(q)/np.hypot(1, g_) for a, b in ((1, g_), (1, -g_), (-1, g_), (-1, -g_)) for q in ((0, a, b), (a, b, 0), (b, 0, a))]
for q in D:
    f = quadro(q*r0*.9, q, (.31, .9, .2)); k = 6; A = [(f(rr*cos(a), rr*sin(a), h)) for rr, h in ((.088, 0), (.084, .04), (.066, .052), (.0, .19)) for a in tau*np.arange(k)/k]
    junta(A[:3*k]+[A[-1]], [(i, (i+1) % k, k+(i+1) % k, k+i) for i in range(k)]+[(k+i, k+(i+1) % k, 2*k+(i+1) % k, 2*k+i) for i in range(k)]+[(2*k+i, 2*k+(i+1) % k, 3*k) for i in range(k)]+[tuple(range(k))], [rgb(GASTO2)]*k+[rgb(GASTO, 1.2)]*k+[rgb(0x868B84, .8+.12*i) for i in range(k)]+[rgb(FUNDO)])

# ================================================================ RUPTURA
base = lambda p: rgb(PEDRA2, .9+.2*sin(p[1]*17))
peca('car-tronco-rocha', T)
A = Argila().elipse((0, -.02, 0), (.3, .2, .22), .05).elipse((0, .16, .0), (.35, .22, .25), .06).elipse((0, .4, -.01), (.5, .2, .27), .06).capsula((-.4, .5, -.02), (.4, .5, -.02), .16, .16, .05).capsula((0, .5, -.03), (0, .68, .0), .19, .16, .05); A.malha((-.68, -.26, -.36), (.68, .86, .36), .026, 420, base); plano(); TR = A
for c, r, g in (((.235, .43, .19), (.255, .165, .165), (.1, .25, -.08)), ((.33, .56, .07), (.21, .11, .19), (0, 0, -.25)), ((.19, .66, -.07), (.2, .12, .17), (0, 0, -.55)), ((.47, .3, .03), (.12, .2, .18), (0, 0, .1)),
                ((.34, .17, .13), (.1, .11, .15), (0, .4, .2)), ((.29, .02, .11), (.1, .11, .15), (0, .3, .1)), ((.25, .45, -.2), (.25, .19, .14), (.1, -.15, .1)), ((.35, .24, -.15), (.15, .17, .13), (0, -.4, .2)), ((.14, .23, -.22), (.135, .13, .1), (0, 0, 0)), ((.13, .03, -.18), (.13, .12, .1), (0, 0, 0)), ((.1, .6, -.2), (.11, .15, .1), (.2, 0, -.2))): rocha(c, r, g, lado=1)
for j in range(4): rocha((.098, .235-.108*j, .258-.012*j), (.1, .062, .078), (0, .12, .05*(-1)**j), n=12, lado=1)
def frente(x, y, s=1, d=0):
    x = max(-.31+.05*(y < .2), min(.31-.05*(y < .2), x)) if y < .24 else x; z = np.linspace(.6, 0, 600); D = TR.campo(np.stack([np.full(600, x), np.full(600, y), s*z], 1)); return np.array((x, y, s*(z[np.argmax(D < 0)]+d)))
peca('car-tronco-fissuras_luz', T)
def veia(P, s=1, d=.05, l=.026): brasa([frente(x, y, s, d*.84) for x, y in P], (0, 0, s), l, .016)
veia([(0, .62), (.012, .5), (-.01, .4), (.01, .3), (0, .22)], 1, .085, .03); veia([(0, .27), (-.012, .18), (.01, .08), (-.008, -.02), (0, -.12)], 1, .065, .024)
for s in (-1, 1):
    veia([(0, .29), (s*.12, .27), (s*.26, .27), (s*.38, .3), (s*.46, .4)], 1, .085, .03); veia([(s*.02, .55), (s*.14, .53), (s*.28, .52), (s*.42, .49)], 1, .1, .02)
    for y in (.182, .074): veia([(s*.01, y), (s*.1, y+.004), (s*.2, y-.01)], 1, .06, .02)
    veia([(s*.21, .25), (s*.215, .14), (s*.2, .03), (s*.21, -.08)], 1, .075, .022); veia([(s*.215, .1), (s*.3, .09), (s*.36, .1)], 1, .07, .018)
    veia([(0, .56), (s*.012, .42), (-s*.01, .3), (s*.008, .16), (0, 0)], -1, .075, .026); veia([(s*.01, .3), (s*.13, .32), (s*.28, .27), (s*.42, .33)], -1, .085, .026); veia([(s*.02, .5), (s*.16, .6), (s*.32, .59)], -1, .1, .02); veia([(s*.01, .13), (s*.12, .125), (s*.24, .11)], -1, .06, .018)

peca('car-quadril-rocha', Q)
Argila().elipse((0, -.04, 0), (.31, .2, .25), .05).capsula((0, .0, 0), (0, .16, 0), .3, .28, .05).malha((-.4, -.3, -.34), (.4, .5, .34), .026, 240, base); plano()
J2 = perfil((-.45, .47, .4), (-.2, .4, .34), (.0, .355, .295), (.15, .33, .27))
for y, h, c, k in ((-.045, .085, VINHO2, 0), (.02, .09, VINHO, 1), (.09, .07, VINHO2, 2)):
    n = 22; V, F, K = [], [], []
    for j, (dr, dy) in enumerate(((0, 0), (.035, .15), (.04, .75), (0, 1))):
        for i in range(n): a = tau*i/n; w = 1+.03*sin(4*a+k*2); V.append((((J2(y)[0]+dr)*w)*sin(a), y+dy*h+.014*sin(2*a+k*1.9), (J2(y)[1]+dr)*w*cos(a)))
    for j in range(3):
        for i in range(n): F.append((j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i)); K.append(rgb(c, (.7, 1.05, 1.35)[j]*(1+.13*sin(i*2.3+k))))
    junta(V, F, K)
for cam, (g0, comp, k) in enumerate(((.0, .3, .72), (.025, .23, 1.))):   # trapos em volta
    n = 30; de = [(-.16 if i % 2 else .05)*sorte.uniform(.5, 1.1) for i in range(n)]; de.append(de[0]); fz = lambda u, v, de=de, comp=comp, g0=g0: volta(lambda y: tuple(r+g0+.016+.02*sin(u*tau*n/2)*v for r in J2(y)))(u*tau, .0+(-comp+de[min(n, round(u*n))]*(v > .9))*v, 0); lamina(fz, n, 4, lambda u, v, k=k: rgb(VINHO, k*(1+.25*sin(u*tau*n/2+1)-.2*v)), .016)
for s in (1, -1):
    fr = lambda u, v, d, s=s: np.array((u*s, v, s*(volta(J2)(0, max(-.45, v), 0)[2]+.055+d))); trapo(fr, .27, .56 if s > 0 else .62, 0x7A1F2C, ((1, 6), (5, 7), (3, 8)))
f = quadro((0, -.1, volta(J2)(0, -.1, 0)[2]+.085), (0, .1, 1)); chapa([(-.085, .12), (.085, .12), (.075, .0), (.09, -.11), (0, -.15), (-.09, -.11), (-.075, .0)], f, OURO, OURO, .018, .028, .006, 1); chapa([(0, .075), (.032, .055), (.034, .024), (.016, .004), (.03, -.07), (-.03, -.07), (-.016, .004), (-.034, .024), (-.032, .055)], lambda u, v, d: f(u, v, d+.026), 0x120B10, None, .002, .01, .0005, 1)

# Cabeça de pedra que ruge.
peca('car-cabeca', C)
tom = lambda p: np.clip(rgb(PEDRA)*(1+.12*sin(p[1]*31+p[0]*23)), 0, 1)
A = Argila().capsula((0, -.22, -.07), (0, .08, -.02), .165, .135, .04).elipse((0, .24, -.025), (.158, .165, .178), .03).elipse((0, .13, .08), (.128, .13, .11), .04)
A.dois('capsula', (.02, .262, .148), (.115, .29, .095), .03, .028, .018).dois('elipse', (.108, .165, .095), (.045, .042, .06), .02).capsula((0, .265, .155), (0, .185, .195), .021, .034, .015).dois('elipse', (.028, .18, .175), (.022, .018, .024), .012)
A.dois('capsula', (.115, .14, .03), (.072, -.03, .115), .045, .04, .03).elipse((0, -.055, .14), (.085, .045, .055), .03).dois('elipse', (.165, .19, -.02), (.024, .055, .036), .015).dois('capsula', (.075, -.2, .07), (.12, .1, -.02), .035, .03, .02)
A.elipse((0, .05, .19), (.072, .068, .09), .015, True).dois('elipse', (.063, .222, .168), (.036, .021, .045), .01, tira=True).dois('elipse', (.125, .06, .11), (.03, .05, .05), .025, tira=True).elipse((0, -.12, .16), (.03, .03, .05), .03, True)
A.malha((-.26, -.36, -.28), (.26, .46, .3), .0115, 1050, lambda p: rgb(0x2A1014) if abs(p[0]) < .068 and -.012 < p[1] < .115 and .08 < p[2] < .2 and ((p[0]/.07)**2+((p[1]-.05)/.066)**2) < .95 else tom(p), lambda p: 1. if p[2] > .06 and p[1] > -.1 else .1); plano()
for s in (-1, 1):
    mecha([(s*.012, .246, .188), (s*.06, .264, .176), (s*.112, .29, .128)], [.012, .018, .006], [.01, .014, .005], (0, .1, 1), PEDRA, 5); mecha([(s*.035, .165, .2), (s*.085, .11, .178), (s*.098, .03, .15)], [.006, .013, .004], [.006, .012, .004], (s*.4, 0, 1), PEDRA2, 5)
    rocha((s*.12, -.13, -.06), (.095, .13, .12), (.2, 0, s*.3))
for x, L, y in ((-.052, .046, 1), (-.031, .034, 1), (-.01, .028, 1), (.011, .029, 1), (.032, .035, 1), (.053, .044, 1), (-.05, .05, -1), (-.028, .034, -1), (-.007, .03, -1), (.014, .031, -1), (.033, .036, -1), (.053, .048, -1)):
    z = .188-6*x*x-(.012 if y < 0 else 0); y0 = .114 if y > 0 else -.014; mecha([(x, y0, z-.008), (x, y0-y*L*.5, z), (x*.97, y0-y*L, z-.004)], [.0115, .0105, .002], [.01, .009, .002], (0, 0, 1), 0xC9A45C, 4)
peca('car-cabeca-fogo_luz', C)
for s in (-1, 1): junta([(s*.032, .213, .196), (s*.07, .237, .187), (s*.1, .24, .16), (s*.092, .218, .17), (s*.058, .206, .19), (s*.066, .222, .165)], [(0, 1, 4), (1, 3, 4), (1, 2, 3), (0, 5, 1), (1, 5, 2), (2, 5, 3), (3, 5, 4), (4, 5, 0)], rgb(BRASA2))
junta([(-.04, .02, .115), (.04, .02, .115), (.048, .06, .112), (.0, .092, .11), (-.048, .06, .112), (0, .045, .1)], [(0, 1, 2, 3, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (4, 3, 5), (0, 4, 5)], rgb(0xD84A10))
brasa([(.13, -.2, .1), (.135, -.1, .085), (.12, -.02, .075)], (.6, 0, 1), .014, .012); brasa([(-.12, -.21, .11), (-.13, -.12, .09)], (-.6, 0, 1), .014, .012)

def membro(nome, origem, arg, lo, hi, pedras, veios, s=1, faces=200):
    """Pedaço de braço ou perna: miolo escuro, pedras por cima e veios acesos nas juntas. s=-1 espelha."""
    peca(nome, origem); arg.malha(lo, hi, .022, faces, base); plano(); k = len(atual_partes())
    for c, r, g in pedras: rocha(c, r, g)
    if s < 0:
        P = atual_partes()
        for i, (v, f, c) in enumerate(P): P[i] = (v*np.array([-1, 1, 1]), f, c)
    if veios:
        a, L = veios; peca(a, origem); X = varre(arg)
        for V, d, l in L: q = [X(u, v, d*.86) for u, v in V]; m = V[len(V)//2][0]; brasa([p*np.array([s, 1, 1]) for p in q], (s*sin(m), 0, cos(m)), l, .014)
for i, s in enumerate((-1, 1)):
    membro(f'car-braco-rocha{i}', (s*O[0], O[1], 0), Argila().elipse((.02, 0, 0), (.18, .16, .18), .03).capsula((0, 0, 0), (0, -.44, 0), .15, .115, .04), (-.3, -.58, -.3), (.32, .26, .3),
        [((.04, .05, .1), (.2, .19, .15), (.1, .2, -.2)), ((.05, .03, -.1), (.2, .19, .15), (-.1, 0, -.2)), ((.13, -.03, .0), (.13, .18, .15), (0, 0, .1)), ((-.02, -.27, .085), (.13, .165, .115), (0, 0, .05)), ((.02, -.25, -.085), (.14, .18, .12), (0, 0, 0)), ((.11, -.25, .01), (.085, .15, .12), (0, 0, .1)), ((-.1, -.27, .0), (.07, .14, .11), (0, 0, 0))],
        (f'car-braco-fissuras{i}_luz', [([(-.7, -.09), (-.3, -.13), (.1, -.12), (.6, -.15), (1.2, -.13), (1.7, -.15)], .075, .026), ([(.45, -.14), (.62, -.24), (.55, -.36), (.6, -.42)], .06, .022), ([(.0, .15), (.08, .08), (-.02, .0), (.05, -.1)], .1, .018), ([(2.0, -.12), (2.7, -.13), (3.4, -.11)], .075, .024), ([(3.0, .12), (2.9, .02), (3.05, -.12)], .1, .016)]), s, 160)
membro('car-antebraco-rocha', (O[0], O[1]-.44, 0), Argila().elipse((0, 0, 0), (.125, .12, .13), .02).capsula((0, 0, 0), (0, -.46, 0), .13, .11, .03), (-.24, -.6, -.24), (.24, .16, .24),
    [((0, .0, -.055), (.13, .115, .1), (0, 0, 0)), ((.05, -.16, .06), (.13, .185, .125), (0, .2, .1)), ((-.07, -.17, .035), (.1, .17, .13), (0, 0, -.1)), ((.01, -.19, -.075), (.14, .18, .11), (0, 0, 0)), ((.0, .01, .075), (.11, .08, .07), (0, 0, 0))],
    ('car-antebraco-fissuras_luz', [([(-1.2, -.02), (-.5, -.055), (.1, -.06), (.7, -.04), (1.4, -.03)], .055, .022), ([(-.1, -.06), (-.18, -.15), (-.08, -.24), (-.14, -.31)], .07, .024), ([(1.5, -.05), (1.62, -.16), (1.55, -.28)], .06, .02), ([(-2.2, -.06), (-1.9, -.17), (-2.1, -.28)], .055, .018)]), 1, 140)
peca('car-antebraco-rocha', (O[0], O[1]-.44, 0))   # algema dourada partida
cinta(OURO, -.45, (.18, .185), .13, .05, 16, chanfro=.18); cinta(0xD9A24C, -.462, (.19, .195), .032, .056, 16); cinta(0xD9A24C, -.338, (.19, .195), .032, .056, 16)
for a in tau*(np.arange(7)+.5)/7: pino(0xD9A24C, (.23*sin(a), -.385, .235*cos(a)), (sin(a), 0, cos(a)), .03, 6, 1.3)
corrente([(.235, -.4, .04), (.27, -.5, .04), (.27, -.68, .05)], [(1, 0, 0), (1, 0, 0), (1, 0, 0)], .06, OURO, .022); mecha([(.27, -.68, .05), (.3, -.72, .05), (.29, -.76, .06)], [.022, .022, .018], [.022, .022, .016], (1, 0, 0), OURO2, 5)
peca('car-punho-rocha', (O[0], O[1]-.9, 0))
Argila().capsula((0, .04, 0), (0, -.06, 0), .125, .13, .03).elipse((0, -.16, -.01), (.17, .145, .125), .03).malha((-.3, -.4, -.26), (.3, .22, .26), .022, 140, base); plano(); rocha((0, -.12, -.09), (.17, .15, .09), (0, 0, 0)); rocha((.13, -.13, .03), (.08, .12, .12), (0, 0, 0)); rocha((0, -.05, .06), (.14, .1, .1), (0, 0, 0))
for i in range(4):   # dedos grossos, em três blocos cada
    x = -.138+.092*i; q = .006*abs(i-1.5); t = (1, 1.08, .97, 1.05)[i]; C1 = tuple(int(((PEDRA >> k) & 255)*t) for k in (16, 8, 0)); C1 = C1[0]*65536+C1[1]*256+C1[2]
    caixa(C1, (x, -.262+q, -.02), (.044, .056, .1), .32, (.12, 0, 0)); caixa(C1, (x, -.222+q, .098), (.0445, .078, .05), .34); caixa(C1, (x*.98, -.125+q, .118), (.041, .04, .045), .34)
caixa(PEDRA, (.13, -.12, .13), (.052, .085, .055), .32, (.3, 0, .25)); caixa(PEDRA, (.055, -.15, .185), (.085, .046, .045), .32, (0, .15, .1))

membro('car-coxa-rocha', (.22, .79, 0), Argila().capsula((0, .02, 0), (0, -.4, 0), .165, .125, .03), (-.3, -.58, -.3), (.3, .26, .3), [((-.055, -.17, .085), (.12, .21, .12), (0, 0, .1)), ((.09, -.15, .06), (.11, .21, .14), (0, 0, -.05)), ((.0, -.18, -.09), (.16, .2, .12), (0, 0, 0)), ((-.1, -.16, -.03), (.09, .18, .13), (0, 0, 0)), ((.0, -.34, .08), (.12, .075, .09), (0, 0, 0))], None, 1, 150)
membro('car-canela-rocha', (.22, .39, 0), Argila().elipse((0, .0, 0), (.13, .11, .14), .02).capsula((0, 0, 0), (0, -.38, 0), .135, .115, .03), (-.26, -.56, -.26), (.26, .16, .28), [((0, .015, .085), (.115, .1, .09), (0, 0, 0)), ((-.05, -.17, .06), (.105, .16, .11), (0, 0, .05)), ((.075, -.17, .035), (.1, .16, .13), (0, 0, -.05)), ((.0, -.16, -.08), (.15, .17, .12), (0, 0, 0)), ((0, -.33, .02), (.135, .075, .14), (0, 0, 0))],
    ('car-canela-fissuras_luz', [([(-1.3, -.03), (-.6, -.075), (.1, -.09), (.7, -.07), (1.4, -.04)], .055, .022), ([(.2, -.09), (.12, -.17), (.24, -.25), (.16, -.31)], .058, .022), ([(1.5, -.06), (1.7, -.17), (1.55, -.28)], .055, .018), ([(2.4, -.02), (3.1, -.04), (3.9, -.02)], .06, .02)]), 1, 140)
peca('car-pe-rocha', (.22, .03, 0))
rocha((0, .02, .0), (.15, .12, .16), (0, 0, 0)); rocha((0, -.02, .12), (.165, .1, .16), (.25, 0, 0)); rocha((0, -.045, -.08), (.13, .08, .1), (0, 0, 0))
for j in range(4): rocha((-.128+j*.085, -.055, .275-.012*abs(j-1)), (.05, .058, .085), (.1, 0, 0), n=11, ch=.009)
def exporta_talhado(destino, quina=15):
    """Igual a exporta, com quina viva já a partir de 15 graus: ferro batido e pedra ficam em planos."""
    total = 0
    for nome, (bm, *_) in pinta().items():
        me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=quina*pi/180); ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
        x, y, z = PECAS[nome]['origem']; ob.location = (x, -z, y); me.color_attributes.active_color = me.color_attributes['Color']; total += len(me.polygons); print('  ', nome, len(me.polygons))
    print('triângulos', total)
    bpy.ops.export_scene.gltf(filepath=str(destino), export_format='GLB', export_materials='NONE', export_active_vertex_color_when_no_material=True)
exporta_talhado(Path(__file__).with_suffix('.glb'))
