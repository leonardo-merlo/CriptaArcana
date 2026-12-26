"""Peças da Geleira, Blender 4.2. Referências: outras-salas-geleira-v3.png e coroa-de-gelo-antes-v3.png.
blender -b --factory-startup -P geleira.py [-- fotos pasta]
Coordenadas do jogo: x lado, y altura, z frente. Cada peça nasce na origem, com a base em y = 0 e a frente em +z.
"""
import sys
from pathlib import Path
import bmesh
import bpy
import numpy as np
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent/'criaturas'))
from escultura import A, Bicho, Volume, fotografa, folha, rgb, uni, mistura

sorte = np.random.default_rng(23)
TAU = 2*np.pi
ROCHA, ROCHA2, ROCHA3 = rgb(0x465372), rgb(0x5a6888), rgb(0x1f2a47)
NEVE, NEVE2, NEVE3 = rgb(0xbfd3f8), rgb(0x92aee4), rgb(0x5d7fc0)
GELO, GELO2, GELO3 = rgb(0x5cb8ea), rgb(0xb8ecff), rgb(0x2470b8)
MADEIRA, MADEIRA2, MADEIRA3 = rgb(0x6f4c35), rgb(0x8d6644), rgb(0x46301f)
LONA, LONA2, LONA3 = rgb(0xa39178), rgb(0xc2b095), rgb(0x5f5145)
PINHO, PINHO2, PINHO3 = rgb(0x2f5748), rgb(0x44705a), rgb(0x1c382f)
RUBRO, RUBRO2, SOL, CORDA = rgb(0xa3323a), rgb(0x7c2430), rgb(0xe4d2bd), rgb(0xa98858)

pecas = {}
def peca(nome): pecas[nome] = b = Bicho({'r': (None, 0, 0, 0)}, {'r': 1}); return b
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
def rocha(b, x, z, r, h, neve=.24, rx=1, rz=1, gira=None, topo=.72, base=0):
    """Rochedo facetado com neve em cima. A cor escurece perto do chão."""
    g = sorte.uniform(0, TAU) if gira is None else gira; n = 7; P = []; torto = sorte.normal(0, .1, 2)*r
    for y, k in ((base, 1), (base+h*.45, 1.04), (base+h*.82, .9), (base+h, topo)):
        for i in range(n):
            a = g+TAU*(i+sorte.uniform(-.22, .22))/n; q = r*k*sorte.uniform(.86, 1.08)
            P.append(A(x+q*np.cos(a)*rx+torto[0]*(y-base)/h, y+(sorte.uniform(-.09, .09)*h if y > base else 0), z+q*np.sin(a)*rz+torto[1]*(y-base)/h))
    tom = sorte.uniform(.86, 1.12)
    def cor(m, n, p):
        k = np.clip((p[1]-base)/h, 0, 1); c = mistura(ROCHA3, ROCHA, .3+.7*k)
        return (mistura(c, ROCHA2, .75) if n[1] > .25 else c)*tom*(1+.13*n[0]+.1*n[2])
    v, f = casco(b, P, cor)
    if not neve: return
    # A neve assenta nas faces de cima, passa um pouco da quina e escorre em dois ou três pontos.
    c = v.mean(0); idx = {i for q in f if abs(normal(v, q)[1]) > .5 and v[q].mean(0)[1] > c[1] for i in q}; T = v[list(idx)]
    if len(T) < 3: return
    m = T.mean(0); an = np.arctan2(T[:, 2]-m[2], T[:, 0]-m[0]); o = np.argsort(an); T, an = T[o], an[o]; k = 14; aneis = [[], [], [], [], []]
    planos = []
    for q in f:
        nn = normal(v, q); nn = nn if nn@(v[q].mean(0)-c) > 0 else -nn
        if nn[1] > .12: planos.append((nn, v[q].mean(0)))
    alto = lambda x_, z_: min(o_[1]-(nn[0]*(x_-o_[0])+nn[2]*(z_-o_[2]))/nn[1] for nn, o_ in planos)
    for i in range(k):
        a = -np.pi+TAU*i/k; j = np.searchsorted(an, a) % len(T); u, w = T[j-1], T[j]; d = A(np.cos(a), 0, np.sin(a)); e = w-u
        det = d[0]*-e[2]+e[0]*d[2]; q = ((u[0]-m[0])*-e[2]+e[0]*(u[2]-m[2]))/det if abs(det) > 1e-6 else r*.7; q = np.clip(q, r*.35, r*1.4); y = mistura(u[1], w[1], .5)
        lingua = r*(sorte.uniform(.3, .55) if sorte.random() < .4 else sorte.uniform(.08, .2))
        for n_, (f_, dy) in enumerate(((.45, neve*1.1), (.78, neve*1.05), (1.0, neve*.8), (1.13, neve*.15), (1.1, -lingua))):
            px, pz = m[0]+d[0]*q*f_, m[2]+d[2]*q*f_; aneis[n_].append(A(px, (alto(px, pz) if n_ < 3 else y)+dy, pz))
    topo_ = A(m[0], alto(m[0], m[2])+neve*1.15, m[2]); tm = sorte.uniform(.95, 1.04)
    for i in range(k):
        j = (i+1) % k
        b.poe([topo_, aneis[0][j], aneis[0][i]], [(0, 1, 2)], NEVE*tm, 'r')
        for n_, c_ in ((0, NEVE), (1, mistura(NEVE, NEVE2, .15)), (2, mistura(NEVE, NEVE2, .6)), (3, mistura(NEVE2, NEVE3, .45))):
            b.poe([aneis[n_][i], aneis[n_][j], aneis[n_+1][j], aneis[n_+1][i]], [(0, 1, 2, 3)], c_*tm*(1+.03*(i % 3-1)), 'r')
def lasca(b, c, d, r, L, n=6, fundo=.35):
    """Cristal de gelo: prisma facetado, base funda e ponta clara."""
    d = uni(d); l = uni(np.cross(d, (.3, .1, 1))); u = np.cross(d, l); g = sorte.uniform(0, TAU); c = A(*c); P = []
    for t, k in ((0, .82), (.62, 1)):
        for i in range(n): a = g+TAU*i/n; P.append(c+d*L*(t+sorte.uniform(-.05, .05)*(t > 0))+(l*np.cos(a)+u*np.sin(a))*r*k*sorte.uniform(.88, 1.1))
    P.append(c+d*L+l*r*sorte.uniform(-.25, .25)); tom = {}
    def cor(m, nn, p):
        k = np.clip((p-c)@d/L, 0, 1); q = tom.setdefault(tuple(np.round(nn, 2)), sorte.uniform(.82, 1.2))
        return mistura(mistura(GELO3, GELO, min(1, fundo+k)), GELO2, max(0, k-.35)*1.1+(.3 if nn[1] > .3 else 0))*q
    casco(b, P, cor)
def monte_neve(b, x, z, rx, rz, h):
    P = []
    for y, k in ((0, 1), (h*.55, .8), (h, .42)):
        for i in range(9): a = TAU*(i+sorte.uniform(-.2, .2))/9; q = k*sorte.uniform(.9, 1.08); P.append(A(x+rx*q*np.cos(a), y, z+rz*q*np.sin(a)))
    casco(b, P, lambda m, n, p: NEVE if n[1] > .8 else mistura(NEVE2, NEVE3, np.clip(.8-n[1], 0, 1)))
def pau(b, p, q, r, cor=MADEIRA, r2=None, neve=False):
    b.tubo([p, (A(*p)+A(*q))/2+sorte.normal(0, .012, 3), q], [r, r*1.05, r2 or r*.9], np.array([cor*.8, cor, cor*1.15]), 'r', 6)
    if neve: casco(b, [A(*o)+A(dx*r*1.2, dy, dz*r*1.2) for o in (p, q) for dx in (-1, 1) for dz in (-1, 1) for dy in (r*.7, r*1.7)], lambda m, n, p: NEVE if n[1] > .5 else NEVE2)
def pano(b, C, nu, nv, cor, cai=.12, rasga=(), dentes=0, esp=.035, onda=0):
    """Pano entre quatro cantos (u: C0 C1, v: C0 C3), com barriga, furos em células e barra rasgada."""
    C = [A(*q) for q in C]; n = uni(np.cross(C[1]-C[0], C[3]-C[0])); G = np.zeros((nu+1, nv+1, 3))
    for i in range(nu+1):
        for j in range(nv+1):
            u, t = i/nu, j/nv; k = t*(1+(dentes*(-1)**i*sorte.uniform(.4, 1) if j == nv else 0))
            G[i, j] = (C[0]*(1-u)+C[1]*u)*(1-k)+(C[3]*(1-u)+C[2]*u)*k-A(0, cai*np.sin(np.pi*u)*np.sin(np.pi*min(1, t)), 0)+n*onda*np.sin(u*7+t*2.4)*t
    fora = 1 if n@A(.1, 1, 1) > 0 else -1
    for s in (1, -1):
        V = (G+n*esp*s).reshape(-1, 3); F, cs = [], []
        for i in range(nu):
            for j in range(nv):
                if (i, j) in rasga: continue
                q = [i*(nv+1)+j, (i+1)*(nv+1)+j, (i+1)*(nv+1)+j+1, i*(nv+1)+j+1]; F.append(q if s > 0 else q[::-1]); cs.append(cor*sorte.uniform(.86, 1.12)*(1.25 if s == fora else .55))
        b.poe(V, F, np.array(cs), 'r')
    return G
def corda(b, p, q, cai=.1, r=.03):
    p, q = A(*p), A(*q); t = np.linspace(0, 1, 7)[:, None]; b.tubo(p*(1-t)+q*t-A(0, 1, 0)*cai*4*t*(1-t), [r]*7, CORDA, 'r', 5)
def rolo(b, x, y, z, r, voltas=3):
    for k in range(voltas): b.elo((x+sorte.normal(0, .02), y+.05*k, z), (1, 0, 0), (0, 0, 1), r-.02*k, r*.85-.02*k, .04, CORDA*(1-.08*k), 'r', 12, 5)

# ---------- Rochas e gelo do contorno ----------
b = peca('rochaA'); rocha(b, 0, -.1, 1.25, 2.6, .3); rocha(b, 1.1, .5, .8, 1.35, .24); rocha(b, -1.05, .5, .66, .9, .2)
b = peca('rochaB'); rocha(b, -.35, -.1, .95, 2.2); rocha(b, .65, .05, .8, 2.9, .26); rocha(b, .2, .85, .55, .8, .16)
b = peca('rochaC'); rocha(b, 0, 0, 1.35, 1.6, .34, 1.2); rocha(b, -1.0, .5, .55, .9, .17); rocha(b, 1.05, .45, .5, .7, .15)
b = peca('rochaD'); rocha(b, 0, 0, .95, 3.6, .3, topo=.6); rocha(b, .85, .35, .7, 2.0, .2); rocha(b, -.8, .4, .75, 1.6, .2)
# Beira baixa: o topo fica na altura do joelho e a pedra desce para o abismo.
for nome, r, q in (('beiraA', 1.35, .25), ('beiraB', .95, 0)):
    b = peca(nome); rocha(b, 0, 0, r, 3.0+q, .3, 1.2, .8, topo=.88, base=-2.6); rocha(b, -r*.7, .5, .7, 2.2, 0, base=-2.9); rocha(b, r*.65, .55, .75, 1.7, 0, base=-3.0)
b = peca('pedrinhas')
for x, z, r in ((0, 0, .34), (.5, .2, .22), (-.42, .25, .2), (.15, -.4, .17)): rocha(b, x, z, r, r*1.05, .09)
b = peca('cristalA')
for x, z, dx, dz, r, L in ((0, 0, .05, -.05, .5, 3.1), (.55, .12, .3, .1, .36, 2.0), (-.55, .1, -.32, .1, .38, 2.2), (.12, .5, .1, .4, .28, 1.2), (-.3, .55, -.2, .5, .2, .8), (.75, .5, .5, .35, .18, .7)): lasca(b, (x, -.15, z), (dx, 1, dz), r, L)
b = peca('cristalB')
for x, z, dx, dz, r, L in ((0, 0, -.12, .05, .4, 1.7), (.45, .1, .35, .1, .3, 1.15), (-.42, .2, -.45, .2, .26, .95), (.1, .42, .15, .5, .2, .65)): lasca(b, (x, -.12, z), (dx, 1, dz), r, L)
b = peca('neve'); monte_neve(b, 0, 0, 1.3, .8, .42); monte_neve(b, .9, .35, .7, .5, .26)

# ---------- Plantas ----------
def ramo(b, p, d, L, w, k):
    """Galho de pinheiro: mechas verdes caídas com neve por cima."""
    p, d = A(*p), uni(d); lado = uni(np.cross(d, (0, 1, 0)))
    for i, s in enumerate((-1, 1, 0)): b.tufo(p, A(0, 1, 0), d+lado*s*.55-A(0, .12, 0), L*(1 if s == 0 else .82), w, [PINHO3, PINHO, PINHO2][i]*k, 'r', -.18, .3, .1, PINHO2*1.15)
    b.tufo(p+A(0, w*.17, 0), A(0, 1, 0), d+sorte.normal(0, .1, 3), L*.74, w*.7, NEVE2, 'r', -.16, .3, .1, NEVE)
b = peca('pinheiro')
pau(b, (0, 0, 0), (0, 3.9, 0), .2, MADEIRA3, .05)
for k, y in enumerate((.75, 1.3, 1.85, 2.4, 2.9, 3.35)):
    R = 1.5*(1-k/7.2); n = 7 if k < 3 else 6
    for i in range(n): a = TAU*(i+.5*(k % 2)+sorte.uniform(-.1, .1))/n; ramo(b, (.1*np.cos(a), y+.2, .1*np.sin(a)), (np.cos(a), -.42, np.sin(a)), R, .62*(1-k/11), sorte.uniform(.85, 1.15))
casco(b, [A(.13*np.cos(a), 3.55, .13*np.sin(a)) for a in np.linspace(0, TAU, 6)]+[A(0, 4.25, 0)], lambda m, n, p: NEVE if p[1] > 3.7 else PINHO2)
b = peca('pinheiro_vento')                # o vento sopra da esquerda para a direita
tr = np.array([(-.55, 0, .1), (-.75, .75, .12), (-.5, 1.6, .1), (.1, 2.5, 0), (.95, 3.2, -.02), (1.8, 3.6, 0)]); b.tubo(tr, [.34, .26, .21, .17, .12, .05], np.array([MADEIRA3, MADEIRA, MADEIRA3*1.2, MADEIRA, MADEIRA3, MADEIRA]), 'r', 7)
for g in ((-.45, .05, .2), (.4, .02, .25), (.1, .02, -.4)): b.tubo([(-.58, .28, .1), A(*g)+A(-.55, 0, .1)], [.15, .05], MADEIRA3, 'r', 5)
# Copa em almofadas achatadas, todas puxadas para o lado do vento, com o tronco à mostra.
for x, y, z, R in ((.35, 2.35, .3, .8), (.25, 2.95, -.25, .95), (1.25, 2.95, .2, .95), (1.1, 3.55, -.15, .95), (2.0, 3.6, .05, .8)):
    b.tubo([(-.1+.5*x, y-.5, .3*z), (x, y-.05, z)], [.09, .04], MADEIRA3, 'r', 5)
    for i in range(7): a = TAU*(i+sorte.uniform(-.15, .15))/7; ramo(b, (x+.08*np.cos(a), y+.05*sorte.random(), z+.08*np.sin(a)), (np.cos(a)+.3, -.16, np.sin(a)*.85), R*(1+.22*np.cos(a)), .5, sorte.uniform(.85, 1.2))
b = peca('arbusto')
for i in range(11):
    a = TAU*i/11+sorte.normal(0, .15); d = A(np.cos(a)*.62, sorte.uniform(.7, 1.3), np.sin(a)*.62); L = sorte.uniform(.5, .85); p = d*L; b.tubo([(0, 0, 0), p*.5+A(0, .05, 0), p], [.05, .042, .022], np.array([MADEIRA, rgb(0xa57f55), rgb(0xc9a878)]), 'r', 4)
    for s in (-1, 1): q = p*.55; b.tubo([q, q+uni(d+A(-s*np.sin(a), .1, s*np.cos(a))*.8)*.27], [.034, .016], rgb(0xc9a878), 'r', 4)
monte_neve(b, 0, .02, .42, .34, .13)

# ---------- Acampamento ----------
def tabuas(b, x, z, w, h, d, ry, neve=True):
    c, s = np.cos(ry), np.sin(ry); M = lambda p: A(x+p[0]*c+p[2]*s, p[1], z-p[0]*s+p[2]*c); caixa = lambda x0, y0, z0, w, h, d, cor: casco(b, [M((x0+i*w/2, y0+j*h, z0+k*d/2)) for i in (-1, 1) for j in (0, 1) for k in (-1, 1)], lambda m, n, p: cor*(1+.15*n[1]))
    caixa(0, .03, 0, w*.92, h*.94, d*.92, MADEIRA3)
    for i in range(3):
        y = h*(i+.08)/3
        for k in (-1, 1): caixa(0, y, k*d*.47, w*.98, h*.27, d*.09, [MADEIRA, MADEIRA2, MADEIRA][i]*sorte.uniform(.9, 1.1)); caixa(k*w*.47, y, 0, w*.09, h*.27, d*.98, [MADEIRA2, MADEIRA, MADEIRA][i]*sorte.uniform(.85, 1.05))
    for i in (-1, 1):
        for k in (-1, 1): caixa(i*w*.47, 0, k*d*.47, .13, h*1.02, .13, MADEIRA2*1.05)
    if neve: casco(b, [M((i*w*q/2, h+y, k*d*q/2)) for i in (-1, 1) for k in (-1, 1) for y, q in ((-.03, 1.06), (.08, 1.05), (.17, .7))], lambda m, n, p: NEVE if n[1] > .6 else NEVE2)
def tenda(b, w, h, L, furos, boca=.8):
    """Lona presa no alto do mastro, com barriga entre as cordas, barra rasgada e a boca em +z."""
    n, m = 14, 6; ap = A(0, h, 0); G = np.zeros((n+1, m+1, 3)); ini = np.pi/2+boca*.55; fim = np.pi/2+TAU-boca*.55
    for i in range(n+1):
        a = mistura(ini, fim, i/n); ponta = i % 2 == 0
        for j in range(m+1):
            t = j/m; k = t**1.14*(1 if ponta else 1-.09*t); y = h*(1-t)+(0 if ponta else .2*t**5)+.06
            if j == m: y += 0 if ponta else sorte.uniform(-.12, .14)
            G[i, j] = A(np.cos(a)*w/2*(.05+.95*k), y, np.sin(a)*L/2*(.05+.95*k))
    for lado in (0, 1):
        V = G.reshape(-1, 3)*(A(.965, .985, .965) if lado else 1); F, cs = [], []
        for i in range(n):
            for j in range(m):
                if (i, j) in furos: continue
                q = [i*(m+1)+j, (i+1)*(m+1)+j, (i+1)*(m+1)+j+1, i*(m+1)+j+1]
                for tri in ((q[0], q[1], q[2]), (q[0], q[2], q[3])) if i % 2 else ((q[0], q[1], q[3]), (q[1], q[2], q[3])):
                    nn = np.cross(V[tri[1]]-V[tri[0]], V[tri[2]]-V[tri[0]]); c = V[list(tri)].mean(0)
                    if nn@A(1, 1, 1) == 0 and not nn.any(): continue
                    sai = nn@(c*A(1, 0, 1)+A(0, .3, 0)) > 0; F.append(tri if sai != bool(lado) else tri[::-1])
                    cs.append((mistura(LONA3, LONA3*.6, j/m) if lado else mistura(LONA2, LONA, (.75 if i % 2 else .1)+.25*(j == m-1)))*sorte.uniform(.95, 1.06))
        b.poe(V, F, np.array(cs), 'r')
    # Mastro, duas estacas que se cruzam em cima e as cordas nas pontas da lona.
    pau(b, (0, 0, .05), (.02, h+.42, 0), .085, MADEIRA2); pau(b, (-w*.3, 0, L*.36), (.14, h+.3, -.04), .06, MADEIRA); pau(b, (w*.33, 0, L*.36), (-.15, h+.26, -.05), .06, MADEIRA)
    b.elo((0, h+.02, 0), (1, 0, 0), (0, 0, 1), .13, .13, .045, CORDA, 'r', 9, 4)
    for i in range(0, n+1, 2):
        o = G[i, m]; d = uni(o*A(1, 0, 1)); q = o*A(1, 0, 1)+d*.42; corda(b, o, q+A(0, .1, 0), .01, .022); pau(b, q+A(0, -.05, 0), q+d*.07+A(0, .24, 0), .04, MADEIRA2)
    for i in (3, 8, 11): o = G[i, m]*A(.93, 0, .93); monte_neve(b, o[0], o[2], .5, .32, .16)
b = peca('tenda'); tenda(b, 3.7, 2.45, 3.3, {(1, 3), (2, 3), (10, 2), (11, 3), (11, 4), (5, 4)}); tabuas(b, .75, .75, .75, .5, .55, -.4, False)
b = peca('tenda_baixa'); tenda(b, 2.9, 1.75, 2.6, {(1, 3), (2, 4), (10, 3), (11, 3), (6, 2)}, .85); tabuas(b, .5, .5, .6, .42, .45, .3, False)
b = peca('treno')                         # trenó tombado: lâminas para cima, encostado em um lado
def gira(p, t=.62): x, y, z = p; return A(x, y*np.cos(t)-z*np.sin(t)+.5, y*np.sin(t)+z*np.cos(t))
for s in (-1, 1):
    pts = [(-1.35, 0, s*.62), (.7, 0, s*.62), (1.2, .08, s*.62), (1.62, .42, s*.62), (1.66, .86, s*.62), (1.34, 1.12, s*.62), (1.04, .94, s*.62)]; b.tubo([gira(p) for p in pts], [.085]*7, MADEIRA2, 'r', 6)
    for x in (-1.0, -.1, .75): pau(b, gira((x, 0, s*.62)), gira((x, .36, s*.55)), .05, MADEIRA3)
    pau(b, gira((-1.3, .38, s*.56)), gira((1.0, .38, s*.56)), .055, MADEIRA)
for i in range(5): x = -1.15+i*.46; pau(b, gira((x, .42, -.68)), gira((x, .42, .68)), .075, [MADEIRA, MADEIRA2][i % 2])
corda(b, gira((1.05, .4, .5)), (1.6, .05, 1.15), .05); rolo(b, 1.35, .05, 1.25, .36); monte_neve(b, -.6, .75, .95, .4, .2)
b = peca('fogueira')                      # a chama e a luz são do jogo
for i in range(11): a = TAU*i/11; rocha(b, .95*np.cos(a), .95*np.sin(a), .25, .32, .07 if i % 3 else 0)
for i in range(6): a = TAU*i/6+.3; b.tubo([(.68*np.cos(a), .07, .68*np.sin(a)), (.05*np.cos(a), .52, .05*np.sin(a))], [.1, .075], np.array([MADEIRA2, rgb(0x2a1a14)]), 'r', 6)
for i in range(9): a = TAU*i/9; r = sorte.uniform(.1, .5); b.esfera((r*np.cos(a), .1, r*np.sin(a)), (.13, .08, .13), rgb([0xff7a20, 0xffb040, 0xd8401a][i % 3]), 'r', 5, True)
b = peca('bandeira')                      # poste com travessa, pano rasgado e o sol da Ordem
pau(b, (0, 0, 0), (0, 4.3, 0), .12, MADEIRA, .09); pau(b, (-.5, 3.75, .02), (1.55, 3.95, .02), .075, MADEIRA2); corda(b, (0, 3.2, .05), (0, 4.0, .1), 0, .05)
G = pano(b, [(.18, 3.82, .1), (1.38, 3.94, .1), (1.3, 1.75, .16), (.3, 1.7, .16)], 6, 7, RUBRO, 0, {(1, 6), (4, 6), (4, 5)}, .16, .03, .07)
c = A(.8, 2.95, .22); b.elo(c, (1, 0, 0), (0, 1, 0), .2, .2, .035, SOL, 'r', 12, 4)
for i in range(8): a = TAU*i/8; d = A(np.cos(a), np.sin(a), 0); b.tubo([c+d*.27, c+d*.42], [.04, .012], SOL, 'r', 4)
casco(b, [A(dx*.14, y, dz*.14) for dx in (-1, 1) for dz in (-1, 1) for y in (4.24, 4.36)]+[A(0, 4.5, 0)], lambda m, n, p: NEVE); monte_neve(b, 0, 0, .42, .36, .24)
b = peca('caixotes'); tabuas(b, 0, 0, .95, .85, .95, .3); tabuas(b, .95, .35, .7, .55, .7, -.2)
b = peca('caixote'); tabuas(b, 0, 0, .9, .8, .9, .2)
b = peca('barril')
for i in range(10):
    a = TAU*i/10; t = A(-np.sin(a), 0, np.cos(a)); o = A(np.cos(a), 0, np.sin(a)); casco(b, [o*(r+e)+t*w+A(0, y, 0) for y, r, w in ((0, .4, .125), (.5, .48, .15), (1, .4, .125)) for w in (-w, w) for e in (0, -.09)], lambda m, n, p, k=[MADEIRA, MADEIRA2][i % 2]*sorte.uniform(.9, 1.1): k)
for y in (.16, .8): b.elo((0, y, 0), (1, 0, 0), (0, 0, 1), .46, .46, .045, rgb(0x4c5260), 'r', 14, 4)
casco(b, [A(r*np.cos(a), y, r*np.sin(a)) for a in np.linspace(0, TAU, 9)[:-1] for y, r in ((.86, .4), (1.0, .38), (1.09, .2))], lambda m, n, p: NEVE if n[1] > .6 else NEVE2)
b = peca('estaca')                        # estaca de escalada; a corda entre elas é do jogo
pau(b, (0, -.2, 0), (0, 1.15, 0), .13, MADEIRA, .12); b.elo((0, .86, 0), (1, 0, 0), (0, 0, 1), .16, .16, .04, CORDA, 'r', 9, 4); casco(b, [A(dx*.15, y, dz*.15) for dx in (-1, 1) for dz in (-1, 1) for y in (1.1, 1.2)]+[A(0, 1.3, 0)], lambda m, n, p: NEVE)

# ---------- Encosta dos Lobos ----------
for nome, g in (('degrauA', .2), ('degrauB', .9)):      # fileira que separa os dois patamares
    b = peca(nome); rocha(b, 0, 0, .95, 1.15, .24, 1.2, .78, g); rocha(b, -.7+g*.3, .62, .42, .5, .1 if g < .5 else 0); rocha(b, .75, .5, .5, .72, .13 if g > .5 else 0)
b = peca('toca')                          # arco de pedras quentes, fundo preto e o morro em volta
frias = ROCHA, ROCHA2, ROCHA3
for x, z, r, h in ((-2.1, -.3, 1.1, 2.0), (2.15, -.35, 1.15, 2.5), (-.75, -1.0, 1.35, 3.1), (1.1, -1.15, 1.4, 3.7), (-2.9, .45, .7, 1.0), (3.0, .3, .75, 1.3)): rocha(b, x, z, r, h, .26, 1.1, .9)
ROCHA, ROCHA2, ROCHA3 = rgb(0x5e4c4c), rgb(0x84695d), rgb(0x2f262e)
for i in range(9):
    a = np.pi*i/8; o = A(1.62*np.cos(a), 1.85*np.sin(a), .75); P = []; e = A(np.cos(a), np.sin(a), 0); l = A(-np.sin(a), np.cos(a), 0)
    for u in (-.27, .32):
        for w in (-.27, .27):
            for d in (-.42, .34): P.append(o+e*u*sorte.uniform(.85, 1.15)+l*w*sorte.uniform(.85, 1.1)+A(0, 0, d*sorte.uniform(.85, 1.1)))
    P = [o+(q-o)*1.18 for q in P]; t = sorte.uniform(.85, 1.15); casco(b, P, lambda m, n, p: mistura(ROCHA3, mistura(ROCHA, ROCHA2, max(0, n[1])), .55+.45*max(0, n[2]+n[1]))*t)
ROCHA, ROCHA2, ROCHA3 = frias
arco = [A(1.5*np.cos(a), 1.72*np.sin(a), .5) for a in np.linspace(0, np.pi, 9)]; b.poe([A(0, 0, .5)]+arco, [(0, i, i+1) for i in range(1, 9)], rgb(0x090914), 'r')
casco(b, [A(x*q, y, z) for x in (-1.5, 1.5) for z in (-.5, .3) for y, q in ((1.95, 1), (2.25, .75), (2.4, .4))], lambda m, n, p: NEVE if n[1] > .6 else mistura(NEVE2, NEVE3, .3))
for x, z, r in ((-2.2, 1.3, .3), (2.25, 1.2, .34), (-1.75, 1.6, .17)): rocha(b, x, z, r, r*1.2, .06)
b = peca('gelo_parede')                   # cortina de gelo que desce pela borda, topo em y = 0
for x, r, L in ((-1.05, .42, 2.3), (-.45, .52, 3.2), (.2, .46, 2.6), (.75, .5, 3.4), (1.25, .36, 2.0)): lasca(b, (x, .12, sorte.uniform(-.12, .12)), (sorte.uniform(-.05, .05), -1, .06), r, L, 6, .55)
monte_neve(b, 0, 0, 1.5, .55, .2)

# ---------- Refúgio dos Peregrinos ----------
LAJE, LAJE2, LAJE3 = rgb(0x6c6468), rgb(0x8f8480), rgb(0x3c3844)
def laje(b, x, y, z, w, h, d, ry=0, cor=LAJE, solta=.03):
    """Bloco de pedra talhada, com quinas gastas."""
    c, s = np.cos(ry), np.sin(ry); P = []; ch = min(w, h, d)*.14; tom = sorte.uniform(.9, 1.1)
    for i in (-1, 1):
        for j in (-1, 1):
            for k in (-1, 1):
                q = A(i*w/2, j*h/2, k*d/2)+sorte.normal(0, solta*.5, 3)
                for e in ((ch, 0, 0), (0, ch, 0), (0, 0, ch)): o = q-A(i*e[0], j*e[1], k*e[2]); P.append(A(x+o[0]*c+o[2]*s, y+h/2+o[1], z-o[0]*s+o[2]*c))
    casco(b, P, lambda m, n, p: mistura(mistura(LAJE3, cor, .55+.45*np.clip(n[2]+.4, 0, 1)), LAJE2, .8*max(0, n[1]))*tom)
def velas(b, x, y, z, k=1):
    for dx, dz, h, r in ((0, 0, .46, .1), (-.26, .08, .26, .085), (.25, .1, .3, .085)):
        b.tubo([(x+dx*k, y, z+dz*k), (x+dx*k, y+h*.5*k, z+dz*k), (x+dx*k, y+h*k, z+dz*k)], [r*1.25*k, r*k, r*.95*k], np.array([rgb(0xd98c3a), rgb(0xf2c070), rgb(0xffe2a0)]), 'r', 7)
        b.esfera((x+dx*k, y+(h+.02)*k, z+dz*k), (r*.8*k, .03*k, r*.8*k), rgb(0xffd98a), 'r', 6, True)
b = peca('gruta')                         # parede curva, capa de neve que avança e pingentes de gelo no meio
frias = ROCHA, ROCHA2, ROCHA3; quentes = rgb(0x4a4a62), rgb(0x5f5c74), rgb(0x1b1c30); N_ = 15
for i in range(N_):
    a = np.pi*(i+.5)/N_; H = 1.5+3.2*np.sin(a)**.8; x, z = 8.7*np.cos(a), -4.7*np.sin(a)
    ROCHA, ROCHA2, ROCHA3 = quentes; rocha(b, x, z, 1.05, H, 0, 1.05, .85)
    ROCHA, ROCHA2, ROCHA3 = frias; g_ = sorte.uniform(.95, 1.2); rocha(b, x*.96, z*.94+.15, 1.3*g_, 1.15*g_, .3, 1.1, .95, base=H-.35)
    rocha(b, x*1.13, z*1.2-.3, 1.35, H*.9, .3); rocha(b, x*1.28, z*1.5-.5, 1.4, H*.55, .28, base=-1)
for x, r, L in ((-1.5, .16, .9), (-1.1, .2, 1.4), (-.65, .15, .8), (-.25, .24, 1.9), (.15, .17, 1.2), (.55, .2, 1.5), (1.0, .15, .9), (1.4, .12, .6)): lasca(b, (x, 4.5, -3.35+.08*abs(x)), (sorte.uniform(-.03, .03), -1, .04), r, L, 5, .7)
b = peca('fonte')                         # borda da piscina; a água é do jogo
for i in range(15):
    a = TAU*(i+.5)/15; x, z = 2.5*np.cos(a), 2.05*np.sin(a); laje(b, x, -.1, z, 1.08*sorte.uniform(.88, 1), .55*sorte.uniform(.9, 1.15), .58, np.arctan2(2.05*np.cos(a), 2.5*np.sin(a))*-1+np.pi/2 if 0 else -np.arctan2(2.05*np.cos(a), -2.5*np.sin(a)), solta=.06)
b = peca('bica'); laje(b, 0, -.1, 0, 1.35, .95, 1.2, .3); laje(b, .05, .82, -.05, 1.15, .75, 1.0, .22); laje(b, -.5, 1.5, .1, .28, .3, .85, .25); laje(b, .1, 1.5, -.42, .9, .34, .26, .25); laje(b, -1.15, -.1, .25, .8, .5, .8, -.2)
b = peca('altar')
for x in (-.55, .55): laje(b, x, -.05, 0, .5, .85, .7)
laje(b, 0, .1, -.05, .8, .6, .5, cor=LAJE3*1.3); laje(b, -.42, .78, 0, .86, .26, .95); laje(b, .43, .78, 0, .84, .25, .95); velas(b, 0, 1.03, 0, 1.1)
b = peca('altar_baixo'); laje(b, -.36, -.05, 0, .74, .5, .85); laje(b, .38, -.05, .02, .74, .46, .82); velas(b, 0, .43, 0, 1.05)
for nome in ('banco', 'banco_manto'):
    b = peca(nome)
    for x in (-.75, .75): laje(b, x, -.05, 0, .38, .55, .56)
    laje(b, -.55, .46, 0, 1.08, .22, .72); laje(b, .54, .46, .02, 1.08, .21, .7)
P_ = [(-.42, .72, -.4), (-.42, .72, .4), (-.44, .18, .47)]
for k, cor in ((0, RUBRO), (1, RUBRO*1.12)):
    p, q = [A(*o) for o in P_[k:k+2]]; L_ = A(.82, 0, 0); b.poe([p, q, q+L_, p+L_, p-A(0, .04, .02), q-A(0, .04, .03), q+L_-A(0, .04, .03), p+L_-A(0, .04, .02)], [(0, 1, 2, 3), (7, 6, 5, 4), (1, 5, 6, 2), (0, 4, 5, 1), (3, 2, 6, 7)], cor, 'r')
    for u in (.0, .74): b.poe([p+A(u, .006, .006), q+A(u, .006, .012), q+A(u+.08, .006, .012), p+A(u+.08, .006, .006)], [(0, 1, 2, 3)], rgb(0xd8c0a0), 'r')
b = peca('coluna'); laje(b, 0, -.1, 0, 1.15, .4, 1.15); laje(b, 0, .28, 0, .92, .25, .92)
for y, h in ((.5, .95), (1.43, .95), (2.36, .5)): laje(b, 0, y, 0, .68, h, .68)
laje(b, 0, 2.84, 0, .92, .24, .92); laje(b, 0, 3.06, 0, 1.1, .3, 1.1); monte_neve(b, 0, 0, 0, 0, 0) if 0 else casco(b, [A(dx*q, y, dz*q) for dx in (-1, 1) for dz in (-1, 1) for y, q in ((3.32, .56), (3.44, .55), (3.54, .36))], lambda m, n, p: NEVE if n[1] > .6 else NEVE2)
b.elo((0, 1.95, .36), (1, 0, 0), (0, 1, 0), .15, .19, .03, LAJE3, 'r', 8, 4); b.tubo([(0, 1.72, .36), (0, 1.3, .36), (.12, 1.05, .36)], [.03]*3, LAJE3, 'r', 4)
b = peca('estandarte')                    # pano preso na parede da gruta, com o sol da Ordem
pau(b, (-.75, 0, .1), (.75, 0, .1), .07, MADEIRA2)
pano(b, [(-.55, -.02, .14), (.55, -.02, .14), (.45, -1.85, .2), (-.45, -1.85, .2)], 6, 7, RUBRO, 0, {(0, 6), (3, 6), (5, 5)}, .16, .03, .06)
c = A(0, -.8, .26); b.elo(c, (1, 0, 0), (0, 1, 0), .18, .18, .032, SOL, 'r', 12, 4)
for i in range(8): a = TAU*i/8; d = A(np.cos(a), np.sin(a), 0); b.tubo([c+d*.24, c+d*.37], [.036, .012], SOL, 'r', 4)

# ---------- Cemitério dos Mamutes ----------
OSSO, OSSO2, OSSO3 = rgb(0xbfae98), rgb(0xe0d3bd), rgb(0x6d5f57)
def cor_osso(p, n): return mistura(mistura(OSSO3, OSSO, np.clip(.45+.55*n[:,1]+.25*p[:,1], 0, 1)[:,None]), OSSO2, np.clip(n[:,1]*1.3-.45, 0, 1)[:,None]*.8)
def sobe_osso(b, V, faces, semente=1):
    v, f = V.malha(faces, 1); b.poe(v, f, b.pinta(v, f, cor_osso, 1.2, semente), 'r')
b = peca('cranio')                        # crânio de mamute meio enterrado, olhando para a frente e para a direita
V = Volume((-1.6,-.4,-1.9), (1.6,2.7,2.5), .06); e, c = V.elipse, V.capsula
# Testa alta atrás, focinho comprido que desce para a frente e termina nos dois alvéolos das presas.
V.junta(e((0,1.5,-.75),(1.05,.98,.95)), .1).junta(e((0,2.0,-.55),(.62,.48,.62)), .25).junta(c((0,1.35,-.1),(0,.72,1.35),.74,.46), .25)
V.junta(c((.34,.95,.7),(.5,.42,1.95),.3,.33,'s'), .12).junta(c((.72,1.5,.2),(.98,1.02,-.3),.2,.24,'s'), .12).junta(c((.45,1.72,.25),(.92,1.5,.12),.2,.16,'s'), .1)
V.corta(e((.86,1.22,.3),(.3,.3,.38),'s'), .06).corta(e((0,1.5,.52),(.4,.2,.34)), .08).corta(c((0,.95,1.5),(0,.4,2.3),.13,.2), .08).corta(e((1.02,.75,-.7),(.25,.32,.4),'s'), .1)
sobe_osso(b, V, 1500)
for s_ in (-1, 1): b.esfera((s_*.74,1.22,.3), (.2,.25,.31), rgb(0x1b1c30), 'r', 8)
b.esfera((0,1.42,.5), (.34,.15,.26), rgb(0x1b1c30), 'r', 8)
def presa(P, r):
    k = len(P); b.tubo(P, [r*(1-.93*(i/(k-1))**1.6)+.01 for i in range(k)], np.array([mistura(OSSO3, OSSO2, min(1, .35+.8*i/(k-1)))*(1 if i % 2 else .93) for i in range(k)]), 'r', 7)
presa([(.5,.45,1.8),(.72,.12,2.45),(1.25,.0,2.95),(2.0,.12,3.05),(2.6,.6,2.8),(2.8,1.25,2.45),(2.55,1.75,2.2),(2.15,1.9,2.1)], .29)
presa([(-.5,.45,1.8),(-.66,.1,2.5),(-.5,-.04,3.15),(-.05,-.1,3.6)], .29)
monte_neve(b, -.9, -.6, 1.2, .9, .5); monte_neve(b, 1.1, -.9, 1.1, .8, .45)
monte_neve(b, -.75, -1.35, .8, .6, 1.5)
def costela(b, x, z, h, larg, r, ry=0, tomba=0):
    c, s = np.cos(ry), np.sin(ry); P = []
    for t in np.linspace(0, 1, 9): a = np.pi*.93*t; u = larg*(1-np.cos(a))/2-.12*np.sin(a)*larg; y = -.3+(h+.3)*np.sin(a*.62+.02)**.85*(1 if t < .75 else 1-.5*(t-.75)); P.append(A(x+u*c+tomba*y*s, y, z-u*s+tomba*y*c))
    k = 9; b.tubo(P, [r*(.8+.5*np.sin(np.pi*min(1,i/6)))*(1-(i/8)**4*.88) for i in range(k)], np.array([mistura(OSSO3, OSSO2, np.clip(.45+.13*i, 0, 1))*(1 if i % 2 else .94) for i in range(k)]), 'r', 6, achata=.72); b.esfera(P[0]+A(0,.32,0), (r*1.7,r*1.5,r*1.6), OSSO3*1.1, 'r', 6)
b = peca('costela'); costela(b, 0, 0, 2.5, 2.3, .22); monte_neve(b, .02, .1, .6, .45, .3)
b = peca('costela_curta'); costela(b, 0, 0, 1.6, 1.25, .17); monte_neve(b, 0, .05, .4, .35, .2)
def vertebra(b, o, r, d=(1,0,0), sobe=(0,1,0)):
    o = A(*o); d = uni(d); u = uni(A(*sobe)-d*(A(*sobe)@d)); l = np.cross(d, u); t = sorte.uniform(.9, 1.08); b.tubo([o-d*r*.55,o-d*r*.4,o+d*r*.4,o+d*r*.55], [r*.72,r*.86,r*.86,r*.72], np.array([OSSO3,OSSO,OSSO2,OSSO])*t, 'r', 7)
    for q, k in ((u,1.75),(uni(l*1+u*.35),1.5),(uni(-l+u*.35),1.5)): b.tubo([o+q*r*.5,o+q*r*k*.8,o+q*r*k*1.05], [r*.34,r*.27,r*.16], np.array([OSSO,OSSO2,OSSO])*t, 'r', 5)
b = peca('espinha')                       # pedaço de coluna saindo da neve
for i in range(6): t = i/5; vertebra(b, (-1.45+2.9*t,.18+.28*np.sin(np.pi*t),.22*np.sin(3*t)), .3-.03*abs(i-2), (1,.35-.7*t,.1))
for i in (1, 2, 3, 4): costela(b, -1.3+.66*i, -.18, .85+.1*(i % 2), .8, .075, 1.35, 0)
monte_neve(b, -1.5, .1, .7, .5, .28); monte_neve(b, 1.5, .2, .7, .5, .25)
b = peca('vertebras')
for o, r, d, s_ in (((0,.3,0),.36,(1,.1,.3),(0,1,.2)),((.85,.27,.3),.33,(.5,0,1),(.2,1,0)),((-.8,.27,.25),.32,(1,0,-.7),(0,1,-.3)),((.3,.25,.8),.29,(1,.2,.1),(0,.6,1)),((.25,.78,.15),.31,(.7,.1,-1),(.1,1,0)),((-.5,.24,-.6),.28,(.2,0,1),(1,.6,0)),((1.3,.2,-.4),.25,(1,0,.2),(0,1,.4))): vertebra(b, o, r, d, s_)
monte_neve(b, 0, .1, 1.3, .8, .2)

# ---------- Lago Congelado ----------
b = peca('ilha'); rocha(b, 0, -.15, 1.15, 1.25, .3, 1.35, .9); rocha(b, 1.25, .25, .75, .75, .22, 1.1, .9); rocha(b, -1.25, .3, .75, .65, .2, 1.1, .9); rocha(b, .2, .85, .6, .45, .16, 1.3, .8); monte_neve(b, 0, .3, 2.5, 1.55, .3)
b = peca('placa_neve'); monte_neve(b, 0, 0, 1.7, .95, .24); monte_neve(b, 1.3, .35, .9, .6, .18); monte_neve(b, -1.2, .3, .8, .5, .16)
b = peca('barco')                         # preso no gelo, um pouco tombado
def secao(t):
    k = max(.0, 1-abs(t)**2.4); w = .06+.62*k; y0 = .08+.42*abs(t)**2.6; y1 = .62+.42*abs(t)**2.2; return w, y0, y1
def ponto(t, u, dentro=0):
    w, y0, y1 = secao(t); q = abs(u); x = 1.95*t; y = y0+(y1-y0)*q**1.7; z = np.sign(u)*w*(1-(1-q)**1.9)-np.sign(u)*dentro*.06; y += dentro*.07*(1-q); return A(x, y+.16*z/.68, z)
TS = np.linspace(-1, 1, 13); US = np.linspace(-1, 1, 9)
for d in (0, 1):
    for i in range(12):
        for j in range(8):
            q = [ponto(TS[i],US[j],d), ponto(TS[i+1],US[j],d), ponto(TS[i+1],US[j+1],d), ponto(TS[i],US[j+1],d)]; n = np.cross(q[1]-q[0], q[2]-q[0])
            if (n[1] < 0) == bool(d): q = q[::-1]
            b.poe(q, [(0,1,2,3)], mistura(MADEIRA3, MADEIRA2 if j % 2 else MADEIRA, .55+.35*sorte.random())*(.72 if d else 1), 'r')
for s in (-1, 1): b.tubo([ponto(t,s)+A(0,.02,0) for t in TS], [.055]*13, np.array([MADEIRA2*(1.1 if i % 2 else .95) for i in range(13)]), 'r', 4)
for s in (-1, 1): pau(b, ponto(s,0)-A(s*.05,.1,0), ponto(s,0)+A(s*.12,.75,0), .07, MADEIRA2)
for x in (-.85, .05, .9): w = secao(x/1.95)[0]; casco(b, [A(x+dx,.52+dy+.16*dz/.68*1,dz*w*.95) for dx in (-.14,.14) for dy in (0,.06) for dz in (-1,1)], lambda m, n, p: MADEIRA2*(1.05 if n[1] > .5 else .75))
monte_neve(b, -1.6, -.75, 1., .45, .22); monte_neve(b, 1.5, .8, .8, .4, .2)
for x, L in ((-.4,.35),(.45,.3)): b.tubo([(x,.34,.05),(x+.5,.4,.12),(x+1.0,.62,.3)], [.03,.03,.02], MADEIRA2, 'r', 4)
b = peca('rolo_corda'); rolo(b, 0, .06, 0, .38, 3)

# ---------- Coroa de Gelo ----------
def gemas(b, L):
    for x, z, h, r, dx, dz in L: lasca(b, (x,-.3,z), (dx,1,dz), r, h+.3)
b = peca('cristal_grande'); gemas(b, [(0,0,4.2,.95,.05,-.05),(-1.0,.25,2.9,.7,-.22,.05),(1.0,.2,2.6,.66,.25,.05),(.35,.85,1.6,.48,.12,.25),(-.55,.95,1.2,.4,-.1,.3)])
PEDRA_E, PEDRA_E2, PEDRA_E3 = rgb(0x8f97b8), rgb(0xc2c9e2), rgb(0x4d5478)
b = peca('guardiao')                      # antigo guardião preso no gelo, com a chama nas mãos. A chama é do jogo
V = Volume((-1.15,-.1,-.75), (1.15,4.0,.95), .045); e, c = V.elipse, V.capsula
V.junta(c((0,.1,0),(0,1.5,0),.74,.46), .1).junta(e((0,2.05,0),(.56,.55,.38)), .15).junta(e((.62,2.45,0),(.36,.26,.34),'s'), .08).junta(c((.68,2.35,.02),(.74,1.85,.28),.19,.17,'s'), .06).junta(c((.74,1.85,.28),(.2,1.95,.68),.16,.13,'s'), .05).junta(e((0,1.95,.72),(.24,.13,.17)), .06)
V.junta(c((0,2.6,0),(0,2.8,.03),.17,.17), .06).junta(e((0,3.02,.05),(.32,.38,.34)), .05).corta(e((.12,3.02,.38),(.1,.045,.09),'s'), .02).junta(e((0,1.42,.05),(.54,.12,.42)), .04)
for i in range(-3, 4): V.corta(c((.2*i,.0,.72-.03*i*i),(.12*i,1.25,.46-.02*i*i),.05,.03), .05)
v, f = V.malha(1500, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(mistura(PEDRA_E3, PEDRA_E, np.clip(.45+.4*n[:,1]+.12*p[:,1]+.2*n[:,2], 0, 1)[:,None]), PEDRA_E2, np.clip(n[:,1]*1.2-.5, 0, 1)[:,None]), 1., 3), 'r')
for i in range(-2, 3): b.tubo([(.14*i,3.2,.2-.07*abs(i)),(.165*i,3.5,.2-.08*abs(i)),(.175*i,3.85-.12*abs(i),.18-.08*abs(i))], [.08,.07,.008], np.array([PEDRA_E,PEDRA_E2,PEDRA_E2]), 'r', 4)
for s in (-1, 1):
    for k in (0, 1, 2): b.tubo([(s*(.5+.13*k),2.62-.12*k,.02),(s*(.85+.12*k),2.78-.16*k,-.02),(s*(1.02+.1*k),2.86-.2*k,-.06)], [.13,.09,.01], np.array([PEDRA_E3,PEDRA_E,PEDRA_E2]), 'r', 5, achata=.5)
for lado in (-1, 1):                      # capa aberta dos dois lados da saia
    for k in range(4):
        x0, x1 = lado*(.45+.2*k), lado*(.68+.2*k); casco(b, [A(x0*.8,2.45-.05*k,-.2),A(x1*.75,2.4-.08*k,-.24),A(x0*1.05,.0,-.12+.05*k),A(x1*1.12,.0,-.18+.05*k),A((x0+x1)*.55,.0,.1),A((x0+x1)*.42,2.3-.06*k,-.05)], lambda m, n, p: mistura(PEDRA_E3, PEDRA_E, .45+.4*max(0, n[2])))
gemas(b, [(0,-1.35,5.3,1.25,0,0),(-1.35,-.75,4.3,.8,-.05,.02),(1.35,-.75,4.1,.8,.06,.02),(-2.2,-.2,2.9,.68,-.18,.05),(2.2,-.2,2.7,.66,.2,.05),(-2.8,.5,1.5,.5,-.2,.2),(2.8,.5,1.4,.5,.25,.2),(-1.7,1.0,.9,.36,-.1,.3),(1.75,1.0,.8,.36,.15,.3)])
b = peca('arco')                          # arco quebrado da antiga fortaleza
for s in (-1, 1):
    laje(b, s*1.15, -.1, 0, .95, .5, .95); laje(b, s*1.15, .4, 0, .74, 1.9, .74, 0, LAJE2 if 'LAJE2' in globals() else LAJE); laje(b, s*1.15, 2.3, 0, .95, .26, .95); b.elo((s*1.15,1.5,.4), (1,0,0), (0,1,0), .14, .18, .028, LAJE3, 'r', 8, 4)
for i in range(8):
    a0, a1 = np.pi*i/8+.02, np.pi*(i+1)/8-.02
    if i == 6: continue
    casco(b, [A(r*np.cos(a), 2.55+r*np.sin(a), z) for r in (.82,1.42) for a in (a0,a1) for z in (-.34,.34)], lambda m, n, p: (NEVE if n[1] > .65 else LAJE)*(1+.12*n[1]+.08*n[0]))
b = peca('porta_ruina')
for s in (-1, 1): laje(b, s*.95, -.1, 0, .62, 1.5, .7)
for i in range(6): a0, a1 = np.pi*i/6+.02, np.pi*(i+1)/6-.02; casco(b, [A(r*np.cos(a), 1.35+r*np.sin(a), z) for r in (.68,1.2) for a in (a0,a1) for z in (-.32,.34)], lambda m, n, p: (NEVE if n[1] > .6 else LAJE)*(1+.12*n[1]))
casco(b, [A(.7*np.cos(a), 1.35+.7*np.sin(a), z) for a in np.linspace(0,np.pi,8) for z in (-.1,.12)]+[A(x,-.1,z) for x in (-.7,.7) for z in (-.1,.12)], lambda m, n, p: LAJE3*(1.1 if n[2] > .5 else .8))
b.elo((0,1.2,.16), (1,0,0), (0,1,0), .3, .3, .04, LAJE, 'r', 12, 4)
for i in range(4): a = np.pi/4+np.pi/2*i; b.elo((.15*np.cos(a),1.2+.15*np.sin(a),.16), (1,0,0), (0,1,0), .14, .14, .025, LAJE, 'r', 8, 4)
b = peca('picareta'); pau(b, (0,-.1,0), (.35,1.15,-.1), .05, MADEIRA2); b.tubo([(-.2,1.0,-.02),(.05,1.18,-.07),(.35,1.2,-.1),(.65,1.1,-.13),(.9,.88,-.16)], [.012,.05,.075,.05,.01], np.array([rgb(0x9aa3b5),rgb(0x757d90),rgb(0x5d6478),rgb(0x757d90),rgb(0x9aa3b5)]), 'r', 5)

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
exporta(AQUI/'geleira.glb')
if 'fotos' in sys.argv:
    pasta = sys.argv[-1]; esc = {'rochaA': 4.4, 'rochaB': 4.4, 'rochaC': 4, 'rochaD': 5, 'beiraA': 4.4, 'cristalA': 4.4, 'cristalB': 3, 'pinheiro': 5.4, 'pinheiro_vento': 5.4, 'arbusto': 2, 'tenda': 5, 'tenda_baixa': 5, 'beiraB': 4.4, 'treno': 4, 'fogueira': 3, 'bandeira': 5.4, 'caixotes': 2.6, 'barril': 2, 'pedrinhas': 1.8, 'degrauA': 3.4, 'degrauB': 3.4, 'toca': 8, 'gruta': 24, 'fonte': 6.5, 'bica': 3.4, 'altar': 2.6, 'altar_baixo': 2.4, 'banco': 3, 'banco_manto': 3, 'coluna': 4.8, 'estandarte': 3, 'gelo_parede': 5}
    if 'novas' in sys.argv: esc = {'cranio': 6.4, 'costela': 4, 'costela_curta': 3, 'espinha': 4.6, 'vertebras': 3.6, 'ilha': 5, 'placa_neve': 4.4, 'barco': 4.8, 'cristal_grande': 6, 'guardiao': 7.4, 'arco': 5.6, 'porta_ruina': 4, 'picareta': 2.4, 'rolo_corda': 1.6}
    for nome, e in esc.items():
        for ob in bpy.data.objects: ob.hide_render = ob.type == 'MESH' and ob.name.replace('_luz', '') != nome
        y = {'beiraA': -.8, 'bandeira': 2.2, 'pinheiro': 2, 'pinheiro_vento': 1.8, 'rochaD': 1.7, 'gelo_parede': -1.2, 'estandarte': -.8, 'coluna': 1.7, 'gruta': 2}.get(nome, e*.27)
        fotografa(f'{pasta}/gel', [(nome, (3, y+9, 12), (.5 if nome == 'pinheiro_vento' else 0, y, 0), e)], 360); bpy.data.objects.remove(bpy.context.scene.camera)
    folha(f'{pasta}/gel', list(esc), 6)
