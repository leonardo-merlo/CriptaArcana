"""Peças da Floresta Antiga, Blender 4.2. Referências: outras-salas-floresta-v1.png, coracao-de-sylvara-antes-v1.png e depois-v1.png.
blender -b --factory-startup -P floresta.py [-- fotos pasta]
Coordenadas do jogo: x lado, y altura, z frente. Cada peça nasce na origem, com a base em y = 0 e a frente em +z.
"""
import sys
from pathlib import Path
import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent/'criaturas'))
from escultura import A, Bicho, Volume, fotografa, folha, rgb, uni, mistura
from mechas import curva

sorte = np.random.default_rng(47)
TAU = 2*np.pi
CASCA = (rgb(0x45302a), rgb(0x80604a), rgb(0xae8a68)); ROXA = (rgb(0x2a1722), rgb(0x573443), rgb(0x7b5160))
MUSGO, MUSGO2, MUSGO3 = rgb(0x688a30), rgb(0x92ad44), rgb(0x3f5f2a)
VERDE, VERDE2, VERDE3 = rgb(0x4a8440), rgb(0x86b354), rgb(0x1f4a3c)
ROCHA, ROCHA2, ROCHA3 = rgb(0x5c6266), rgb(0x868b86), rgb(0x2b333c)
LAJE, LAJE2, LAJE3 = rgb(0x8f8b74), rgb(0xbdb692), rgb(0x47493f)
TABUA, TABUA2 = rgb(0x9a6f45), rgb(0xc99a62)
BREU, VEIA, VEIA2 = rgb(0x120c14), rgb(0xff2d8c), rgb(0xff9ccc)
OURO, OURO2 = rgb(0xb08a4a), rgb(0xe0b768)
BRANCO, MIOLO = rgb(0xfdf6e6), rgb(0xf0ae2c)

pecas = {}
def peca(nome): pecas['flr_'+nome] = b = Bicho({'r': (None, 0, 0, 0)}, {'r': 1}); return b
def casca(pts):
    """Envoltória convexa com faces planas unidas."""
    bm = bmesh.new()
    for p in pts: bm.verts.new(p)
    r = bmesh.ops.convex_hull(bm, input=bm.verts[:]); fora = {g for g in r['geom_interior']+r['geom_unused'] if isinstance(g, bmesh.types.BMVert)}
    bmesh.ops.delete(bm, geom=list(fora), context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=.16, verts=bm.verts[:], edges=bm.edges[:]); bm.verts.index_update()
    v = np.array([tuple(q.co) for q in bm.verts]); f = [[q.index for q in g.verts] for g in bm.faces]; bm.free(); return v, f
def normal(v, f): a = v[f]; return uni(sum(np.cross(a[i]-a[0], a[(i+1) % len(f)]-a[0]) for i in range(1, len(f))))
def casco(b, pts, cor, luz=False):
    """cor(centro, normal, ponto) devolve a cor de cada canto."""
    v, f = casca(pts); c = v.mean(0)
    for q in f:
        n = normal(v, q); m = v[q].mean(0)
        if n@(m-c) < 0: q = q[::-1]; n = -n
        b.poe(v[q], [tuple(range(len(q)))], np.array([np.clip(cor(m, n, p), 0, 1) for p in v[q]]), 'r', luz)
    return v, f
def laje(b, x, y, z, w, h, d, ry=0, cor=None, solta=.03, tomba=0, claro=None):
    """Bloco de pedra talhada, com quinas gastas. y é a base."""
    cor = LAJE if cor is None else cor; claro = (LAJE2 if cor is LAJE else np.minimum(1, cor*1.3)) if claro is None else claro
    c, s = np.cos(ry), np.sin(ry); ct, st = np.cos(tomba), np.sin(tomba); P = []; ch = min(w, h, d)*.13; tom = sorte.uniform(.9, 1.1)
    for i in (-1, 1):
        for j in (-1, 1):
            for k in (-1, 1):
                q = A(i*w/2, j*h/2, k*d/2)+sorte.normal(0, solta*.5, 3)
                for e in ((ch, 0, 0), (0, ch, 0), (0, 0, ch)):
                    o = q-A(i*e[0], j*e[1], k*e[2]); o = A(o[0]*ct-o[1]*st, o[0]*st+o[1]*ct, o[2]); P.append(A(x+o[0]*c+o[2]*s, y+h/2+o[1], z-o[0]*s+o[2]*c))
    escuro = LAJE3 if cor is LAJE else cor*.45
    casco(b, P, lambda m, n, p: mistura(mistura(escuro, cor, .5+.5*np.clip(n[2]*.8+.35-.3*n[0], 0, 1)), claro, .85*max(0, n[1]))*tom)
def torno(b, perfil, cor, n=16, x=0, z=0, ry=0, y0=0, eixo=None, tampa=True, vira=False):
    """Peça girada. vira troca o lado visível, para eixos que espelham a peça. perfil: (raio, y). cor(i, j, angulo, y) pinta cada quadro. eixo deita a peça: função de ponto para ponto."""
    m = len(perfil); V = [A(x+r*np.cos(TAU*i/n+ry), y0+y, z+r*np.sin(TAU*i/n+ry)) for r, y in perfil for i in range(n)]
    if eixo: V = [eixo(p) for p in V]
    F, cs = [], []
    for j in range(m-1):
        for i in range(n):
            F.append((j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n)); a = TAU*(i+.5)/n+ry; c = cor(i, j, a, (perfil[j][1]+perfil[j+1][1])/2); cs.append(np.clip(c*(1+.16*np.sin(a)-.14*np.cos(a)), 0, 1))
    if vira: F = [f[::-1] for f in F]
    b.poe(V, F, np.array(cs), 'r')
    if tampa and perfil[-1][0] > .05: T = V[(m-1)*n:]; b.poe([sum(T)/n]+T, [(0, (i+1) % n+1, i+1) for i in range(n)], np.array([cor(i, m-1, 0, perfil[-1][1])*(1+.08*((i*5) % 3-1)) for i in range(n)]), 'r')
def forma(b, pts, o, u, w, cor, luz=False):
    """Desenho chato: polígono 2D posto no plano u, w a partir de o. É a pintura das paredes."""
    o, u, w = A(*o), A(*u), A(*w); V = [o+u*p[0]+w*p[1] for p in pts]; T = tessellate_polygon([[Vector((p[0], p[1], 0)) for p in pts]]); n = np.cross(u, w)
    b.poe(V, [t if np.cross(V[t[1]]-V[t[0]], V[t[2]]-V[t[0]])@n > 0 else t[::-1] for t in T], cor, 'r', luz)
def disco(r, n=16, x=0, y=0): return [(x+r*np.cos(TAU*i/n), y+r*np.sin(TAU*i/n)) for i in range(n)]
def sol(b, o, u, w, r, cor=OURO, raios=8, alto=2.1, luz=False):
    forma(b, disco(r), o, u, w, cor*1.1, luz)
    for i in range(raios): a = TAU*i/raios+np.pi/2; e = np.pi/raios*.62; forma(b, [(1.22*r*np.cos(a-e), 1.22*r*np.sin(a-e)), (alto*r*np.cos(a), alto*r*np.sin(a)), (1.22*r*np.cos(a+e), 1.22*r*np.sin(a+e))], o, u, w, cor, luz)

# ---------- Raízes, folhas e pedras com musgo ----------
def raiz(b, P, R, n=9, lados=6, musgo=.45, cor=CASCA, veia=False, tampa=True, cv=True):
    """Raiz grossa por pontos. Uma cor por face: escura embaixo, clara no alto e musgo onde a face olha para cima."""
    Q = curva(P, n) if cv else np.asarray(P, float); n = len(Q); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(R)), R)*sorte.uniform(.93, 1.07, n); V = []; l = None
    for i, q in enumerate(Q):
        t = uni(Q[min(i+1, n-1)]-Q[max(i-1, 0)])
        if l is None: l = np.cross((0, 1, 0) if abs(t[1]) < .9 else (0, 0, 1), t)
        l = uni(l-t*(l@t)); u = np.cross(t, l); g = i*.22
        for j in range(lados): a = TAU*(j+.5)/lados+g; V.append(q+r[i]*(l*np.cos(a)+u*np.sin(a))*sorte.uniform(.93, 1.07))
    V = np.array(V); F, C = [], []
    for i in range(n-1):
        m = musgo > sorte.uniform(0, 1)
        for j in range(lados):
            f = [i*lados+j, i*lados+(j+1) % lados, (i+1)*lados+(j+1) % lados, (i+1)*lados+j]; v = V[f]; nn = uni(np.cross(v[1]-v[0], v[3]-v[0])); c = v.mean(0)-(Q[i]+Q[i+1])/2
            if nn@c < 0: f = f[::-1]; nn = -nn
            k = np.clip(.5+.5*nn[1]+.18*nn[2]-.12*nn[0], 0, 1); q = mistura(cor[0], cor[1], min(1, k*1.6)); q = mistura(q, cor[2], max(0, k-.5)*1.3)
            if m and nn[1] > .3: q = mistura(MUSGO, MUSGO2, np.clip(nn[1]*1.4-.5, 0, 1))
            F.append(f); C.append(np.clip(q*sorte.uniform(.92, 1.08), 0, 1))
    if tampa:
        for s in (0, n-1): f = list(range(s*lados, (s+1)*lados)); nn = np.cross(V[f[1]]-V[f[0]], V[f[2]]-V[f[0]]); fora = Q[s]-Q[1 if s == 0 else n-2]; F.append(f if nn@fora > 0 else f[::-1]); C.append(cor[1])
    b.poe(V, F, np.array(C), 'r')
    if veia: T = Q+np.array([A(.12*sorte.uniform(-1, 1), .55, .75)*r[i]*1.02 for i in range(n)]); b.tubo(T, [.003]+[r.max()*.13*(1+.5*(i % 2)) for i in range(n-2)]+[.003], np.array([VEIA if i % 3 else VEIA2 for i in range(n)]), 'r', 4, luz=True)
    return Q
def tranca(b, P, amp, r, voltas, fios=2, n=14, lados=6, musgo=.45, cor=CASCA, veia=(), fase=0):
    """Fios de raiz enrolados em volta de uma linha."""
    Q = curva(P, n)
    for k in range(fios):
        T = []
        for i, q in enumerate(Q):
            t = uni(Q[min(i+1, n-1)]-Q[max(i-1, 0)]); l = uni(np.cross((0, 1, 0), t)); u = np.cross(t, l); a = fase+TAU*k/fios+TAU*voltas*i/(n-1); T.append(q+amp*(l*np.cos(a)+u*np.sin(a)))
        raiz(b, T, [r*.7, r, r*1.05, r, r*.7], n, lados, musgo, cor, k in veia, cv=False)
def folhag(b, o, d, n, L, w, cor, dobra=.25):
    """Folha larga e simples, dos dois lados."""
    o = A(*o); d = uni(d); n = uni(np.asarray(n, float)-d*(np.asarray(n, float)@d)); l = np.cross(d, n); V = []
    for t, g in ((0, .1), (.3, .9), (.62, .8), (1, 0)): c = o+d*L*t-n*L*dobra*t*t; V += [c-l*w*.5*g+n*w*.12*g, c-n*w*.06, c+l*w*.5*g+n*w*.12*g]
    F = [(0, 3, 4, 1), (1, 4, 5, 2), (3, 6, 7, 4), (4, 7, 8, 5), (6, 9, 7), (7, 9, 8)]; q = F[0]; V = np.array(V)
    if np.cross(V[q[1]]-V[q[0]], V[q[2]]-V[q[0]])@n < 0: F = [f[::-1] for f in F]
    C = np.array([np.clip(cor*k, 0, 1) for k in (.8, .95, .95, 1.15, 1.1, 1.3)]); b.poe(V, F, C, 'r'); b.poe(V-n*.012, [f[::-1] for f in F], C*.6, 'r')
def roseta(b, o, R, n=7, cor=VERDE, alto=.35, g=0):
    o = A(*o)
    for i in range(n): a = g+TAU*i/n+sorte.normal(0, .12); d = A(np.cos(a), alto*sorte.uniform(.6, 1.5), np.sin(a)); folhag(b, o, d, (0, 1, 0), R*sorte.uniform(.85, 1.15), R*.55, cor*sorte.uniform(.85, 1.15), .3)
def florb(b, o, n, R):
    o = A(*o); n = uni(n); u = uni(np.cross(n, (.2, 1, .3))); w = np.cross(n, u); g = sorte.uniform(0, 6)
    for i in range(5): a = g+TAU*i/5; folhag(b, o, u*np.cos(a)+w*np.sin(a)+n*.35, n, R, R*.95, BRANCO*(1.0 if i % 2 else .94), .1)
    b.esfera(o+n*R*.14, (R*.24, R*.24, R*.2), MIOLO, 'r', 6, frente=n)
def pedra(b, x, z, r, h, base=0, musgo=True, rx=1, rz=1, topo=.7):
    """Rochedo cinza-azulado com capa de musgo no alto."""
    g = sorte.uniform(0, TAU); n = 7; P = []; torto = sorte.normal(0, .08, 2)*r
    for y, k in ((base, 1), (base+h*.5, 1.05), (base+h*.85, .92), (base+h, topo)):
        for i in range(n): a = g+TAU*(i+sorte.uniform(-.22, .22))/n; q = r*k*sorte.uniform(.85, 1.08); P.append(A(x+q*np.cos(a)*rx+torto[0]*(y-base)/h, y+(sorte.uniform(-.08, .08)*h if y > base else 0), z+q*np.sin(a)*rz+torto[1]*(y-base)/h))
    tom = sorte.uniform(.88, 1.1)
    def cor(m, n, p):
        k = np.clip((p[1]-base)/h, 0, 1); c = mistura(ROCHA3, ROCHA, .15+.85*k)
        if n[1] > .45: return (mistura(MUSGO, MUSGO2, .3+.5*n[2]) if musgo else ROCHA2)*tom
        return mistura(c, ROCHA2, .5*max(0, n[2]))*tom*(1+.12*n[0])
    casco(b, P, cor)
    if musgo:
        for i in range(5): a = sorte.uniform(0, TAU); q = r*topo*1.02; casco(b, [A(x+q*np.cos(a)*rx+s*.17*r*np.sin(a), base+h*.93-t, z+q*np.sin(a)*rz-s*.17*r*np.cos(a))+e*A(np.cos(a), 0, np.sin(a))*r*.16 for s, t in ((-1, 0), (1, 0), (0, h*sorte.uniform(.2, .4))) for e in (.1, 1.)], lambda m, n, p: MUSGO*(.75+.35*n[1]+.15*n[2]))
def nuvem(b, o, rx, ry, rz, cor=(VERDE3, VERDE, VERDE2), n=11, luzdir=(-.5, .8, .3)):
    """Copa em guarda-chuva: cúpula baixa com a barra recortada."""
    o = A(*o); g = sorte.uniform(0, 6); V = [o+A(0, ry, 0)]; L = uni(luzdir)
    for t, y, z_ in ((.55, .74, 0), (1., .1, .075), (.8, -.16, 0)):
        for i in range(n): a = g+TAU*(i+(.5 if t == .55 else 0))/n; k = t*(1+z_*(-1)**i)*sorte.uniform(.95, 1.05); V.append(o+A(np.cos(a)*rx*k, ry*(y-(.16*(i % 2) if t == 1. else 0)), np.sin(a)*rz*k))
    V = np.array(V); F = [(0, 1+(i+1) % n, 1+i) for i in range(n)]
    for i in range(n): j = (i+1) % n; F += [(1+i, 1+j, 1+n+j), (1+i, 1+n+j, 1+n+i), (1+n+i, 1+n+j, 1+2*n+j, 1+2*n+i)]
    F.append(tuple(1+2*n+i for i in range(n))); S, C = [], []
    for f in F:
        v = V[list(f)]; nn = uni(np.cross(v[1]-v[0], v[2]-v[0])); c = v.mean(0)-o+A(0, ry*.25, 0)
        if nn@c < 0: f = f[::-1]; nn = -nn
        k = np.clip(.42+.6*(nn@L), 0, 1); S.append(f); C.append(np.clip((mistura(cor[0], cor[1], k*1.7) if k < .6 else mistura(cor[1], cor[2], (k-.6)*2.5))*sorte.uniform(.93, 1.07), 0, 1))
    b.poe(V, S, np.array(C), 'r')

# ---------- Beira da clareira ----------
for nome, veia, cor in (('beiraA', (), CASCA), ('beiraB', (), CASCA), ('beira_veia', (0,), ROXA)):
    b = peca(nome); f = 0 if nome == 'beiraA' else 1.7
    tranca(b, [(-1.55, .12, .05), (-.8, .5+.12*f/1.7, 0), (0, .62, -.05), (.8, .5, .02), (1.55, .12, 0)], .3, .27, .95, 2, 12, 6, .5, cor, veia, f)
    raiz(b, [(-1.1, .05, .45), (-.5, .22, .42), (.2, .16, .5), (.7, .02, .72)], [.1, .15, .13, .04], 7, 5, .3, cor)
for nome in ('rochaA', 'rochaB', 'rochaC'):
    b = peca(nome)
    if nome == 'rochaA': pedra(b, 0, -.1, 1.2, 1.9); pedra(b, 1.1, .45, .72, 1.0); pedra(b, -1.0, .5, .55, .7)
    if nome == 'rochaB': pedra(b, -.3, 0, .9, 1.4); pedra(b, .75, .1, .8, 2.0)
    if nome == 'rochaC': pedra(b, 0, 0, .6, .5); pedra(b, .75, .3, .4, .32)
b = peca('penhasco'); pedra(b, 0, 0, 1.25, 2.6, -2.5, True, 1, .85, .92); pedra(b, 1.35, .1, .95, 2.2, -2.5, True, 1, .9, .9)
b = peca('penhascoB'); pedra(b, 0, 0, 1.0, 2.2, -2.4, True, 1, .9, .92); pedra(b, -1.2, .2, .8, 1.9, -2.4, True, 1, 1, .9)
b = peca('planta'); roseta(b, (0, .05, 0), .95, 8, VERDE, .5); roseta(b, (0, .16, 0), .6, 5, VERDE2*.95, 1.1, .4)
b = peca('planta_flor'); roseta(b, (0, .05, 0), .85, 8, VERDE, .4); florb(b, (.05, .5, .25), (.1, .8, .7), .32); florb(b, (-.5, .32, .3), (-.4, .8, .5), .2)
b = peca('moita_musgo')
for i in range(5): a = i*1.26; casco(b, [A(.42*np.cos(a)+.34*np.cos(t)*k, y, .3*np.sin(a)+.3*np.sin(t)*k) for y, k in ((-.02, 1), (.1, .8), (.17, .3)) for t in np.arange(6)*TAU/6+i], lambda m, n, p: mistura(MUSGO3, MUSGO2, .3+.6*max(0, n[1]))*sorte.uniform(.96, 1.04))

# ---------- Árvores da paisagem ----------
def arvore(b, h, copas, r=.3):
    raiz(b, [(0, -.6, 0), (.1, h*.4, 0), (-.12, h*.75, .05), (0, h, 0)], [r*1.5, r, r*.85, r*.5], 6, 6, .2)
    for i in range(4): a = i*TAU/4+.5; raiz(b, [(np.cos(a)*r*.6, .3, np.sin(a)*r*.6), (np.cos(a)*r*2, -.1, np.sin(a)*r*2), (np.cos(a)*r*3.6, -.4, np.sin(a)*r*3.6)], [r*.6, r*.45, r*.15], 4, 5, .4)
    for x, y, z, R in copas: raiz(b, [(0, h*.62, 0), (x*.5, y-.4, z*.5), (x*.85, y-.05, z*.85)], [r*.45, r*.35, r*.2], 4, 5, .1); nuvem(b, (x, y, z), R, R*.42, R*.85)
b = peca('arvoreA'); arvore(b, 3.4, [(0, 3.7, 0, 1.9), (-1.5, 2.9, .4, 1.35), (1.55, 2.7, .3, 1.4), (.2, 2.6, 1.3, 1.2)])
b = peca('arvoreB'); arvore(b, 2.6, [(.2, 2.9, 0, 1.7), (-1.3, 2.1, .3, 1.2), (1.3, 2.2, .5, 1.1)])
b = peca('copas')                         # só as copas, para a mata de baixo
for x, y, z, R in ((0, .5, 0, 1.7), (-1.7, .1, .5, 1.3), (1.6, .2, .3, 1.4), (.3, -.1, 1.3, 1.3)): nuvem(b, (x, y, z), R, R*.5, R*.9)
b = peca('tronco_fundo')                  # árvore enorme atrás da beira, com as raízes para dentro
for i in range(9): a = TAU*i/9; raiz(b, [(np.cos(a)*.75, 7.5, np.sin(a)*.6-.3), (np.cos(a+.3)*.95, 3.5, np.sin(a+.3)*.8-.2), (np.cos(a+.6)*1.2, 1.3, np.sin(a+.6)*1.05), (np.cos(a+.75)*2.1, .35, np.sin(a+.75)*1.7), (np.cos(a+.8)*3.4, .02, np.sin(a+.8)*2.5)], [.5, .55, .6, .4, .1], 10, 6, .35)
nuvem(b, (-2.6, 5.6, .4), 2.0, .8, 1.5); nuvem(b, (2.7, 6.1, .2), 2.1, .85, 1.6); raiz(b, [(0, 4.2, 0), (-1.4, 5.0, .2), (-2.6, 5.6, .4)], [.35, .25, .12], 5, 6, .3); raiz(b, [(0, 4.6, 0), (1.4, 5.5, .1), (2.7, 6.1, .2)], [.35, .25, .12], 5, 6, .3)

# ---------- Escadas ----------
def degraus(b, sobe, pedra_=False):
    """Oito degraus que se afastam para -z, com raízes de corrimão."""
    for i in range(8):
        y = (i+1)*.3 if sobe else -(i+1)*.3; z = -.45-i*.6; h = .5; w = 3.5
        if pedra_:
            x = -w/2
            while x < w/2-.1: l = min(sorte.uniform(.8, 1.4), w/2-x); laje(b, x+l/2, y-h, z, l-.03, h, .66, 0, solta=.015); x += l
        else:
            for x, l in ((-w/4, w/2), (w/4, w/2)): laje(b, x, y-h, z, l-.02, h, .66, 0, TABUA, .012, 0, TABUA2)
        if i % 2 == 0: s = 1 if i % 4 else -1; casco(b, [A(s*1.4+u, y+t, z+v) for u in (-.35, .3) for v in (-.25, .28) for t in (-.02, .035)], lambda m, n, p: MUSGO)
    k = .3 if sobe else -.3
    for s in (-1, 1): tranca(b, [(s*2.25, .05, .75), (s*2.05, .55, .1), (s*2.0, .55+k*2.6, -1.6), (s*2.0, .5+k*5.4, -3.2), (s*2.05, .45+k*8, -4.9)], .24, .24, 1.6, 2, 14, 6, .55, CASCA, (), s)
b = peca('escada_sobe'); degraus(b, True)
b = peca('escada_desce'); degraus(b, False)
b = peca('escada_pedra_sobe'); degraus(b, True, True)
b = peca('escada_pedra_desce'); degraus(b, False, True)

# ---------- Boca da Gruta ----------
b = peca('gruta')
for a, r, h in ((-.15, .9, 1.5), (.35, .8, 1.3), (.9, .95, 1.35), (1.4, .85, 1.3), (1.95, .95, 1.35), (2.5, .85, 1.35), (3.0, .9, 1.5), (3.35, .9, 1.4)):
    x, y = 2.3*np.cos(a), 2.5*np.sin(a); P = [A(x+dx*r*np.cos(a)-dy*.62*np.sin(a), y+dx*r*np.sin(a)+dy*.62*np.cos(a), z) for dx in (-.35, .75) for dy in (-1, 1) for z in (-1.4, sorte.uniform(.3, .75))]; P = [p+sorte.normal(0, .08, 3) for p in P]
    casco(b, P, lambda m, n, p: (mistura(MUSGO, MUSGO2, .5) if n[1] > .62 and m[1] > 1.4 else mistura(ROCHA3, ROCHA, np.clip(.45+.5*n[1]+.4*n[2], 0, 1)))*(1+.08*n[0]))
for i in range(3): z = -.2-.75*i; k = 1-.12*i; torno(b, [(2.25*k, 0), (1.9*k, -.7)], lambda i_, j, a, y: BREU*(2.4-.7*i)*(1.1+.3*np.cos(a)), 16, eixo=lambda p: A(p[0], max(0, p[2]), z+p[1]), tampa=False, vira=True)
casco(b, [A(x, y, z) for x in (-2.4, 2.4) for y in (0, 2.6) for z in (-2.3, -2.2)], lambda m, n, p: BREU)
for P, R in (([(3.3, .05, 1.5), (3.6, 1.3, .3), (2.6, 2.9, -.3), (.6, 3.5, -.6), (-1.6, 3.4, -.5), (-3.3, 2.0, -.2), (-3.9, .3, .9)], [.2, .42, .5, .52, .46, .36, .12]), ([(4.4, .02, 1.9), (4.5, 1.2, .2), (3.9, 3.0, -.8), (3.2, 5.2, -1.3), (2.6, 7, -1.6)], [.12, .4, .55, .7, .8]), ([(1.2, 3.3, -.5), (1.6, 4.4, -1), (1.7, 5.8, -1.5), (1.6, 7, -1.8)], [.35, .5, .62, .8]), ([(-.6, 3.5, -.6), (.3, 4.8, -1.2), (.8, 7, -1.9)], [.3, .5, .8]), ([(5.2, .05, .9), (5.0, .9, -.6), (4.4, 2.4, -1.4), (3.4, 5, -1.9)], [.12, .4, .5, .6])): raiz(b, P, R, 12, 7, .6)
nuvem(b, (4.6, 5.4, -.6), 1.9, .8, 1.4); nuvem(b, (-.6, 6.0, -1.4), 2.0, .8, 1.4)
b = peca('fogueira')
for i in range(9): a = TAU*i/9; pedra(b, .82*np.cos(a), .82*np.sin(a), .25, .26, 0, False)
casco(b, [A(.62*np.cos(t), y, .62*np.sin(t)) for t in np.arange(9)*TAU/9 for y in (0, .03)], lambda m, n, p: BREU*1.8)
for i in range(5): a = i*TAU/5+.3; raiz(b, [(.6*np.cos(a), .08, .6*np.sin(a)), (.05*np.cos(a), .42, .05*np.sin(a))], [.085, .075], 3, 6, 0, (rgb(0x2a1a14), rgb(0x5a3a26), rgb(0x8a5c38)))
b = peca('mochila'); COURO, COURO2 = rgb(0x8a5230), rgb(0xb87a48)
casco(b, [A(x*w, y, z*d) for x in (-1, 1) for z in (-1, 1) for y, w, d in ((0, .5, .3), (.35, .58, .36), (.72, .5, .3), (.86, .34, .2))], lambda m, n, p: COURO*(1+.2*n[1]+.1*n[2])); casco(b, [A(x*w, y, z) for x in (-1, 1) for y, w, z in ((.9, .4, -.2), (.94, .42, .2), (.55, .53, .42), (.42, .48, .43), (.8, .5, .36))], lambda m, n, p: COURO2*(1+.2*n[1]))
for x in (-.28, .28): casco(b, [A(x+e, y, z) for e in (-.055, .055) for y, z in ((.97, 0), (.97, .2), (.5, .46), (.2, .44), (.2, .4))], lambda m, n, p: COURO*.55); casco(b, [A(x+e, .42+u, .46+v) for e in (-.09, .09) for u in (-.07, .07) for v in (0, .04)], lambda m, n, p: OURO2)
b.tubo([(-.6, 1.0, 0), (0, 1.09, 0), (.6, 1.0, 0)], [.14, .15, .14], np.array([rgb(0x9c8a5a), rgb(0xb8a670), rgb(0x9c8a5a)]), 'r', 8)
b = peca('menir'); casco(b, [A(x*w, y, z) for x in (-1, 1) for y, w in ((0, .82), (1.5, .74), (2.2, .5), (2.4, .2)) for z in (-.28, .28)], lambda m, n, p: (mistura(MUSGO, MUSGO2, .5) if n[1] > .5 else mistura(LAJE3, LAJE, np.clip(.55+.5*n[2]+.1*p[1], 0, 1)))); sol(b, (0, 1.42, .3), (1, 0, 0), (0, 1, 0), .2, OURO, 8, 2.3); pedra(b, -.95, .35, .5, .6); pedra(b, .9, .4, .6, .5); pedra(b, .2, .75, .42, .3); casco(b, [A(x, y, .3+z) for x, y in ((-.7, .02), (-.2, .02), (-.66, .6), (-.4, .35)) for z in (0, .07)], lambda m, n, p: MUSGO)

# ---------- Bosque dos Javalis ----------
b = peca('toco_raiz')                     # cepo arrancado, com as raízes para cima e capa de musgo
for i in range(9): a = np.pi*(i/8)-.15; raiz(b, [(0, .9, -.5), (.75*np.cos(a), .55+.7*np.sin(a), .1), (1.45*np.cos(a), .15+1.0*np.sin(a), .55), (2.0*np.cos(a), .02+.9*np.sin(a)**2, 1.05+.3*np.sin(i*2))], [.4, .32, .2, .04], 7, 6, .25)
casco(b, [A(x*np.cos(t), .05+1.3*k*np.sin(t), z) for z, x, k in ((-1.5, .7, .6), (-.6, 1.15, 1), (.15, 1.0, .95)) for t in np.linspace(0, np.pi, 7)], lambda m, n, p: (mistura(MUSGO, MUSGO2, max(0, n[1])) if n[1] > .1 else CASCA[0])); casco(b, [A(.62*np.cos(t), .55+.42*np.sin(t), z) for z in (.15, .24) for t in np.arange(8)*TAU/8], lambda m, n, p: BREU)
b = peca('raizes_chao')                   # raízes rasas que entram pela clareira
for z, L in ((-1.3, 3.6), (-.4, 4.4), (.5, 3.8), (1.4, 3.1)): raiz(b, [(-2.2, .15, z*1.3), (-.9, .24, z+.2), (.6, .12, z-.15), (L-2.2, -.03, z+.35)], [.3, .26, .17, .03], 9, 5, .4)

# ---------- Charco ----------
CHAPEU, CHAPEU2, CHAPEU3 = rgb(0xc95a36), rgb(0xe8895a), rgb(0x7c3428); PE, PE2 = rgb(0xc8ab84), rgb(0xe6d0a8)
def cogu(b, x, z, h, R, tomba=0):
    e = lambda p: A(x+p[0]+tomba*(p[1]/h)**1.6, p[1], z+p[2]); r = R*.19
    torno(b, [(r*1.7, 0), (r*1.15, h*.14), (r*.9, h*.5), (r*1.05, h*.86)], lambda i, j, a, y: mistura(PE, PE2, .5*(i % 2)+.2*j)*.95, 9, eixo=e, tampa=False)
    torno(b, [(r*1.0, h*.62), (r*2.1, h*.56), (r*2.0, h*.6), (r*.95, h*.68)], lambda i, j, a, y: PE2, 9, eixo=e, tampa=False)
    torno(b, [(r*.9, h*.84), (R*.92, h*.78), (R, h*.8), (R*.93, h*.8+R*.2), (R*.62, h*.8+R*.44), (R*.25, h*.8+R*.55)], lambda i, j, a, y: [PE*(.6 if i % 2 else .8), CHAPEU3, CHAPEU, CHAPEU*1.06, CHAPEU2][min(j, 4)]*(1.04 if i % 2 else .96), 16, eixo=e); T = e(A(0, h, 0))-A(0, 0, 0)
    for i in range(8): a = i*2.4; k = (.35, .6, .82)[i % 3]; q = (.09, .075, .055)[i % 3]*R*1.3; y = h*.8+R*(.53, .43, .28)[i % 3]; o = e(A(R*k*np.cos(a), y, R*k*np.sin(a))); n = uni(A(np.cos(a)*k*.9, 1-.5*k, np.sin(a)*k*.9)); b.esfera(o, (q, q, q*.45), PE2, 'r', 6, frente=n)
b = peca('cogumeloA'); cogu(b, 0, 0, 3.3, 1.9, .15); cogu(b, 1.5, .8, 1.7, .85, .15); cogu(b, -1.35, 1.0, 1.0, .5, -.1)
b = peca('cogumeloB'); cogu(b, 0, 0, 2.3, 1.25, -.12); cogu(b, -1.05, .6, 1.4, .68, -.1); cogu(b, .8, .8, .8, .4)
b = peca('tronco_oco')                    # passagem secreta: a boca olha para a sala
torno(b, [(1.32, -3.4), (1.38, -1.6), (1.5, 0), (1.18, .02), (1.1, -.6), (1.05, -3.3)], lambda i, j, a, y: ([mistura(MUSGO, MUSGO2, .4) if np.sin(a) > .35+.25*np.sin(i*2.3) else CASCA[1]*(1.08 if i % 2 else .86)]*2+[TABUA2*(1.05 if i % 2 else .92), CASCA[0]*1.0, BREU*1.4])[j], 14, eixo=lambda p: A(p[0], max(-.02, p[2]+1.02), p[1]), tampa=False, vira=True); casco(b, [A(1.1*np.cos(t), max(0, 1.02+1.1*np.sin(t)), z) for z in (-2.4, -2.3) for t in np.arange(10)*TAU/10], lambda m, n, p: BREU)
for a, L in ((.5, .8), (1.2, .6), (2.0, .7), (2.7, .8)): raiz(b, [(1.35*np.cos(a), 1.02+1.35*np.sin(a), -.6), (1.55*np.cos(a), 1.02+1.55*np.sin(a), .1), ((1.5+L*.3)*np.cos(a), 1.02+(1.4+L*.2)*np.sin(a), .35)], [.16, .13, .03], 5, 5, .4)
raiz(b, [(-2.2, .05, .9), (-1.6, .35, .2), (-1.45, .3, -1.2), (-1.7, .1, -2.6)], [.08, .26, .28, .12], 8, 6, .6); raiz(b, [(2.2, .05, .8), (1.6, .35, .1), (1.5, .3, -1.4), (1.7, .1, -2.8)], [.08, .26, .28, .12], 8, 6, .6)
for a in (.9, 1.5, 2.2): roseta(b, (1.45*np.cos(a), 1.0+1.42*np.sin(a), -1.1), .42, 5, VERDE2, .5)

# ---------- Santuário Musgoso ----------
def capa(b, x, y, z, r): casco(b, [A(x+r*np.cos(t)*k, y+e, z+r*np.sin(t)*k) for t in np.arange(8)*TAU/8 for e, k in ((-.05, 1.05), (.05, .8))], lambda m, n, p: mistura(MUSGO, MUSGO2, max(0, n[1])))
def coluna(b, h, quebra):
    laje(b, 0, 0, 0, 1.25, .3, 1.25); torno(b, [(.58, .28), (.52, .4)], lambda i, j, a, y: LAJE, 12, tampa=False); torno(b, [(.44, .36), (.41, h)], lambda i, j, a, y: LAJE2*.95 if i % 2 else LAJE*.72, 18)
    if quebra: casco(b, [A(.41*np.cos(t), h-.05+.5*max(0, np.cos(t-1)), .41*np.sin(t)) for t in np.arange(9)*TAU/9]+[A(.4*np.cos(t), h-.1, .4*np.sin(t)) for t in np.arange(9)*TAU/9], lambda m, n, p: LAJE*(1+.2*n[1])); capa(b, .1, h+.12, 0, .26)
    else: torno(b, [(.44, h), (.62, h+.16), (.62, h+.24)], lambda i, j, a, y: LAJE2, 12); laje(b, 0, h+.22, 0, 1.3, .24, 1.3); capa(b, -.2, h+.48, .1, .5)
    capa(b, .45, .32, .42, .3)
b = peca('coluna'); coluna(b, 2.7, False)
b = peca('coluna_toco'); coluna(b, 1.5, True)
b = peca('muro')                          # muro baixo em ruína, 1,7 de comprimento
for x, y, w, h in ((-.56, 0, .56, .46), (.0, 0, .54, .46), (.56, 0, .56, .46), (-.3, .46, .62, .4), (.36, .46, .6, .4)): laje(b, x, y, 0, w, h, .52, solta=.03)
capa(b, -.3, .88, 0, .26); capa(b, .6, .5, .22, .2)
b = peca('muro_baixo')
for x, w in ((-.56, .56), (.0, .54), (.56, .56)): laje(b, x, 0, 0, w, .46, .52, solta=.03)
capa(b, .1, .48, 0, .32); casco(b, [A(.1+x, y, .27+z) for x, y in ((-.25, .46), (.25, .46), (0, .1)) for z in (0, .05)], lambda m, n, p: MUSGO)
b = peca('altar')
for r0, r1, y0, y1 in ((2.0, 1.95, 0, .34), (1.7, 1.66, .34, .82), (1.95, 1.9, .82, 1.02)):
    for i in range(8): a0, a1 = TAU*i/8+.01+.39, TAU*(i+1)/8-.01+.39; casco(b, [A(r*np.cos(a), y, r*np.sin(a)) for a in (a0, a1) for r, y in ((r0, y0), (r1, y1), (.2, y0), (.2, y1))], lambda m, n, p: mistura(mistura(LAJE3, LAJE, np.clip(.55+.5*n[2], 0, 1)), LAJE2, max(0, n[1]))*(1.0 if i % 2 else .94))
torno(b, [(1.12, 1.03), (1.0, 1.05), (.98, 1.04)], lambda i, j, a, y: OURO, 20, tampa=False); sol(b, (0, 1.045, 0), (1, 0, 0), (0, 0, -1), .34, OURO, 8, 2.2)
for a in (.7, 2.2, 3.9, 5.5): capa(b, 1.75*np.cos(a), 1.04, 1.75*np.sin(a), .34); capa(b, 1.95*np.cos(a+.4), .36, 1.95*np.sin(a+.4), .3)
b = peca('cervo'); PED = (rgb(0x9a8c6e), rgb(0xd0bf98), rgb(0xe9dcb8))
V = Volume((-.5, .9, -1.2), (.5, 3.4, 1.5), .035); e, c = V.elipse, V.capsula; V.junta(e((0, 2.05, .3), (.3, .4, .42)), .02).junta(e((0, 2.05, -.35), (.29, .36, .5)), .12).junta(c((0, 2.25, .5), (0, 2.95, .85), .24, .14), .08).junta(c((0, 3.0, .85), (0, 2.88, 1.2), .15, .08), .04).junta(c((.12, 3.05, .78), (.32, 3.12, .68), .06, .03, 's'), .02).junta(c((0, 2.25, -.8), (0, 2.1, -1.0), .08, .04), .04)
for z, s, f in ((.45, -1, 0), (.55, 1, .32), (-.6, -1, 0), (-.68, 1, -.12)): x = s*.17; V.junta(c((x, 1.9, z), (x, 1.5, z+f*.7-(.12 if z < 0 else 0)), .15, .09), .05).junta(c((x, 1.5, z+f*.7-(.12 if z < 0 else 0)), (x, .98, z+f*(.3 if z > 0 else 1)), .085, .06), .03)
v, f = V.malha(1100, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: np.array([mistura(mistura(PED[0], PED[1], np.clip(.5+.5*q[1]+.3*q[2], 0, 1)), PED[2], .6*max(0, q[1])) for q in n])), 'r')
for s in (-1, 1):
    for P, R in (([(s*.08, 3.1, .78), (s*.25, 3.45, .6), (s*.55, 3.75, .6), (s*.6, 4.1, .72)], [.07, .06, .05, .012]), ([(s*.3, 3.5, .6), (s*.32, 3.75, .85), (s*.28, 3.95, .95)], [.045, .035, .01]), ([(s*.52, 3.7, .6), (s*.82, 3.8, .55), (s*.9, 4.02, .6)], [.045, .035, .01]), ([(s*.56, 3.85, .65), (s*.42, 4.1, .55), (s*.4, 4.28, .6)], [.035, .03, .01])): raiz(b, P, R, 6, 5, 0, PED)
pedra(b, 0, 0, .95, .95, 0, True, .9, 1.25, .86); pedra(b, -.7, .75, .5, .5); pedra(b, .75, .6, .45, .45); pedra(b, .1, 1.15, .4, .35)

# ---------- Clareira do Druida ----------
b = peca('fonte')
for i in range(14): a = TAU*i/14; laje(b, 2.15*np.cos(a), 0, 2.15*np.sin(a), .92, .62+.05*(i % 2), .55, np.pi/2-a, solta=.03)
for i in (1, 4, 6, 9, 12): a = TAU*i/14; capa(b, 2.15*np.cos(a), .68, 2.15*np.sin(a), .3)
laje(b, 0, 0, -1.25, 1.5, 1.5, .85); laje(b, -.55, 1.5, -1.3, .5, .55, .7); laje(b, .55, 1.5, -1.3, .5, .55, .7); laje(b, 0, 2.0, -1.3, 1.5, .4, .85); capa(b, 0, 2.42, -1.3, .55); laje(b, 0, 1.42, -.98, .66, .12, .6)
b = peca('banco')
for i in range(9):
    a = np.radians(-52+13*i); r = 2.3; laje(b, r*np.sin(a), .5, r*(np.cos(a)-1), .56, .13, .7, a, TABUA, .01, 0, TABUA2); q = r+.36; y = .62+.42*np.sin(np.pi*(i+.5)/9); laje(b, q*np.sin(a), .6, r*(-1)+q*np.cos(a), .56, y, .13, a, TABUA*1.05, .012, 0, TABUA2)
for i in (0, 4, 8): a = np.radians(-52+13*i); laje(b, 2.3*np.sin(a), 0, 2.3*(np.cos(a)-1), .4, .52, .55, a, TABUA*.7)
for s in (-1, 1): a = np.radians(56*s); raiz(b, [(2.6*np.sin(a), .7, 2.6*np.cos(a)-2.3), (2.75*np.sin(a), 1.15, 2.7*np.cos(a)-2.3), (2.5*np.sin(a*1.08), 1.35, 2.4*np.cos(a)-2.3), (2.25*np.sin(a), 1.1, 2.25*np.cos(a)-2.3)], [.12, .14, .12, .06], 7, 6, 0, (TABUA*.6, TABUA, TABUA2))
b = peca('lampiao'); casco(b, [A(r*np.cos(t), y, r*np.sin(t)) for r, y in ((.55, 0), (.52, .4), (.4, .55)) for t in np.arange(7)*TAU/7], lambda m, n, p: mistura(LAJE3, LAJE2, np.clip(.45+.5*n[1]+.3*n[2], 0, 1))); torno(b, [(.36, .5), (.42, .66), (.3, .68), (.24, .6)], lambda i, j, a, y: LAJE*(1 if i % 2 else .85), 9); capa(b, .42, .2, .3, .2)

# ---------- Coração de Sylvara ----------
def aneis(b, r, y, corte=None):
    for k, c in ((1., TABUA), (.9, TABUA2), (.72, TABUA2*.86), (.66, TABUA2*1.04), (.44, TABUA2*.86), (.38, TABUA2*1.05), (.16, TABUA*.95)): D = [p for p in disco(r*k, 16) if corte is None or p[0]*corte[0]+p[1]*corte[1] < corte[2]]; len(D) > 2 and forma(b, D, (0, y+.012*(1.2-k), 0), (1, 0, 0), (0, 0, -1), c)
def toco(b, quebra=False):
    r = 1.35; h = 1.05; corte = (1, -.5, .15) if quebra else None
    P = [(r*np.cos(t)*k, y, r*np.sin(t)*k) for t in np.arange(16)*TAU/16 for y, k in ((0, 1.12), (h, 1.))]; P = [p for p in P if corte is None or p[0]*corte[0]-p[2]*corte[1] < corte[2]*1.2]
    casco(b, P, lambda m, n, p: mistura(CASCA[0], CASCA[1], np.clip(.55+.5*n[2]-.2*n[0]+.2*p[1], 0, 1))*(1.05 if int(np.degrees(np.arctan2(m[2], m[0]))/22) % 2 else .92) if not quebra or n[0] < .6 else TABUA2*.95); aneis(b, r*.96, h, corte)
    for i in range(9):
        a = TAU*i/9+.2
        if quebra and np.cos(a)-.5*-np.sin(a)*-1 > .55: continue
        raiz(b, [(r*np.cos(a), .8, r*np.sin(a)), (r*1.18*np.cos(a), .38, r*1.18*np.sin(a)), (r*1.55*np.cos(a+.1), .1, r*1.55*np.sin(a+.1)), (r*1.95*np.cos(a+.15), -.03, r*1.95*np.sin(a+.15))], [.2, .3, .2, .04], 6, 6, .5)
    if quebra:
        for x, z, w, g in ((1.3, .5, .8, .4), (2.0, .9, .5, 1.2), (1.1, 1.4, .55, 2.0), (2.2, .1, .35, .8), (1.8, 1.7, .3, .2)): laje(b, x, 0, z, w, w*.75, w*.8, g, TABUA, .05, .2, TABUA2)
b = peca('toco'); toco(b)
b = peca('toco_quebrado'); toco(b, True)
def arvore_oca(b, luz):
    """Tronco gigante com o oco no meio. O lado direito (x positivo) adoeceu."""
    if not luz:
        for i in range(4): k = 1-.13*i; z = -.2-.9*i; torno(b, [(3.0*k, 0), (2.7*k, -.9)], lambda i_, j, a, y: mistura(BREU*1.2, CASCA[0], .5-.14*i)*(1.05 if i_ % 2 else .85), 18, eixo=lambda p: A(p[0], max(0, p[2]*1.35), z+p[1]), tampa=False, vira=True)
        casco(b, [A(x, y, z) for x in (-3, 3) for y in (0, 4.2) for z in (-3.7, -3.6)], lambda m, n, p: BREU)
    fios = [([(s*6.4, .05, 1.9), (s*4.9, .5, 1.0), (s*3.9, 1.6, .3), (s*3.3, 3.4, 0), (s*2.2, 5.2, -.1), (s*.6, 6.6, -.3), (-s*.8, 8, -.5)], [.12, .4, .62, .7, .75, .8, .9]) for s in (-1, 1)]
    for s in (-1, 1): fios += [([(s*4.6, .03, 2.6), (s*3.8, .4, 1.6), (s*3.25, 1.5, .6), (s*3.0, 3.0, .3), (s*2.1, 4.4, .3), (s*.3, 5.2, .3), (-s*1.6, 5.9, 0)], [.1, .32, .42, .45, .48, .46, .42]), ([(s*7.6, .03, 1.0), (s*6.0, .7, .2), (s*4.9, 2.2, -.5), (s*4.2, 4.6, -.9), (s*3.2, 7.6, -1.2)], [.12, .42, .7, .85, 1.0]), ([(s*8.8, .02, .2), (s*7.2, .7, -.6), (s*6.0, 1.9, -1.2), (s*5.2, 4.2, -1.6), (s*4.6, 7.4, -1.9)], [.12, .4, .6, .75, .9]), ([(s*3.2, .03, 2.2), (s*3.1, .5, 1.2), (s*2.8, 1.6, .45), (s*2.7, 3.0, .15), (s*1.9, 4.0, .25)], [.08, .24, .28, .28, .2])]
    for k, (P, R) in enumerate(fios):
        lado = P[0][0] > 0; Q = curva(P, 13); r = np.interp(np.linspace(0, 1, 13), np.linspace(0, 1, len(R)), R)
        if not luz: raiz(b, P, R, 13, 7, .35 if lado else .65, ROXA if lado else CASCA, False); continue
        if (luz == 'antes') == lado and (lado or k % 2 == 0): z = (k*5) % 4; T = np.array([Q[i]+A((.25 if i % 2 else -.2)*r[i], .25*r[i], 1.02*r[i]) for i in range(1+z//2, 12-z)]); m = len(T); b.tubo(T, [.004]+[.05+.035*(i % 2) for i in range(m-2)]+[.004], np.array([VEIA if i % 3 else VEIA2 for i in range(m)]), 'r', 4, luz=True)
    if not luz:
        for x, y, z, R in ((-5.6, 6.6, .2, 2.3), (-3.4, 7.8, -.4, 2.4), (5.8, 6.9, -.1, 2.2), (3.0, 8.0, -.6, 2.4)): nuvem(b, (x, y, z), R, R*.42, R*.75)
        for x, y, z in ((-3.5, 3.2, .95), (-5.0, 1.2, 1.5)): florb(b, (x, y, z), (0, .2, 1), .42); roseta(b, (x, y-.1, z-.12), .6, 6, VERDE, .1)
b = peca('arvore_oca'); arvore_oca(b, None)
b = peca('veias_antes'); arvore_oca(b, 'antes')
b = peca('veias_depois'); arvore_oca(b, 'depois')
b = peca('raiz_viva')                     # a raiz que sobe e vira parede
tranca(b, [(-2.2, .05, .1), (-1.35, .75, 0), (-.5, .7, 0), (.4, .95, 0), (1.35, .75, 0), (2.2, .05, -.05)], .32, .3, 1.5, 2, 15, 7, .5, ROXA, (0, 1)); raiz(b, [(-1.9, .02, .5), (-1, .45, .42), (0, .3, .45), (1.1, .5, .4), (2.0, .02, .55)], [.08, .2, .22, .2, .05], 9, 6, .5, CASCA)
for x in (-1.9, -.7, .8, 1.95): roseta(b, (x, .03, .55), .5, 5, VERDE, .5)
b = peca('raiz_onda')                     # pedaço da linha de raízes de Sylvara
tranca(b, [(-.75, -.1, .1), (-.3, .5, 0), (.25, .55, 0), (.75, -.1, -.1)], .17, .17, .8, 2, 8, 6, .5, CASCA)
for x, z, r in ((-.6, .6, .2), (.1, .7, .16), (.65, -.6, .22), (-.3, -.65, .17)): casco(b, [A(x, .1, z)+sorte.normal(0, r*.7, 3) for _ in range(9)], lambda m, n, p: rgb(0x7a5238)*(1+.3*n[1]))
b = peca('flor_haste'); raiz(b, [(0, 0, 0), (-.25, .7, 0), (-.1, 1.35, .02), (.32, 1.5, .05), (.5, 1.28, .06)], [.09, .08, .075, .06, .04], 9, 6, 0, (VERDE3, VERDE, VERDE2)); roseta(b, (0, .03, 0), .75, 7, VERDE, .35)
b = peca('flor_sino')                     # nasce pendurada: a origem é o ponto preso na haste
SB = (rgb(0xb6c0e6), rgb(0xe8ecff), rgb(0xffffff)); torno(b, [(.07, .02), (.26, -.08), (.36, -.32), (.4, -.52)], lambda i, j, a, y: SB[2]*(1 if i % 2 else .92) if j < 2 else SB[1]*(1 if i % 2 else .9), 12, tampa=False); torno(b, [(.35, -.5), (.3, -.3), (.1, -.12)], lambda i, j, a, y: SB[0]*.8, 12, tampa=False)
for i in range(6): a = TAU*i/6; b.poe([A(.4*np.cos(a-.45), -.5, .4*np.sin(a-.45)), A(.4*np.cos(a+.45), -.5, .4*np.sin(a+.45)), A(.56*np.cos(a), -.72, .56*np.sin(a)), A(.33*np.cos(a), -.5, .33*np.sin(a))], [(0, 1, 2), (1, 0, 2), (0, 2, 3), (2, 0, 3), (1, 2, 3), (2, 1, 3)], np.array([SB[2], SB[0], SB[1], SB[1], SB[1], SB[1]]), 'r')
b.esfera((0, -.42, 0), (.1, .1, .1), rgb(0xffe08a), 'r', 6, luz=True)

def exporta(destino):
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob)
    total = 0
    for nome, b in pecas.items():
        for camada, (V, F, C, W) in b.camadas.items():
            if not V: continue
            v = np.concatenate(V); me = bpy.data.meshes.new(nome); me.from_pydata([(a, -c, q) for a, q, c in v], [], F)
            at = me.color_attributes.new(name='Color', type='BYTE_COLOR', domain='CORNER')
            for p, cs in zip(me.polygons, C):
                t = 1 if camada == 'luz' else 1+.1*p.normal[2]
                for i, c in zip(p.loop_indices, cs): at.data[i].color_srgb = (*np.clip(np.asarray(c)*t, 0, 1), 1)
            bpy.context.collection.objects.link(bpy.data.objects.new(nome+('_luz' if camada == 'luz' else ''), me)); t = sum(len(f)-2 for f in F); total += t; print('  ', nome, camada, t)
    bpy.ops.export_scene.gltf(filepath=str(destino), export_format='GLB', export_materials='NONE', export_animations=False, export_active_vertex_color_when_no_material=True)
    print('exportou', Path(destino).name, total, 'triângulos')
exporta(AQUI/'floresta.glb')
if 'fotos' in sys.argv:
    pasta = sys.argv[-1]; esc = {}
    for nome in pecas:
        v = np.concatenate([np.concatenate(L[0]) for L in pecas[nome].camadas.values() if L[0]]); esc[nome] = (np.ptp(v, 0).max()*1.15, v.min(0)/2+v.max(0)/2)
    for nome, (e, m) in esc.items():
        for ob in bpy.data.objects: ob.hide_render = ob.type == 'MESH' and ob.name.replace('_luz', '') != nome
        fotografa(f'{pasta}/flo', [(nome, (m[0]+3, m[1]+9, m[2]+12), m, e)], 300); bpy.data.objects.remove(bpy.context.scene.camera)
    folha(f'{pasta}/flo', list(esc), 8)
