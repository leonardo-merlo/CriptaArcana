"""Peças do Templo no Deserto, Blender 4.2. Referências: outras-salas-deserto-v1.png e santuario-de-sekhet-antes-v1.png e depois-v1.png.
blender -b --factory-startup -P deserto.py [-- fotos pasta]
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

sorte = np.random.default_rng(31)
TAU = 2*np.pi
ROCHA, ROCHA2, ROCHA3 = rgb(0x9a6b4c), rgb(0xc99262), rgb(0x4e3340)
LAJE, LAJE2, LAJE3 = rgb(0x94674a), rgb(0xc4905f), rgb(0x503642)
AREIA, AREIA2, AREIA3 = rgb(0xc08a50), rgb(0xd9a766), rgb(0x8a5a47)
AZUL, AZUL2 = rgb(0x33466e), rgb(0x24304f)
RUBRO, RUBRO2 = rgb(0xa23a2a), rgb(0x732627)
OURO, OURO2, OURO3 = rgb(0xc98a34), rgb(0xf0c062), rgb(0x7a4a24)
COBRE, COBRE2, COBRE3 = rgb(0x9c5633), rgb(0xc67a47), rgb(0x57302a)
MADEIRA, MADEIRA2, MADEIRA3 = rgb(0x7a5030), rgb(0x9a6a40), rgb(0x4c3024)
LONA, CORDA, BREU = rgb(0xb49a74), rgb(0xb08a55), rgb(0x21131c)
FOLHA, FOLHA2, FOLHA3 = rgb(0x4f7a34), rgb(0x7ea046), rgb(0x2c4a2c)
OSSO, OSSO2, OSSO3 = rgb(0xc4ad8e), rgb(0xe2d0b0), rgb(0x76604f)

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
def rocha(b, x, z, r, h, rx=1, rz=1, gira=None, topo=.72, base=0, areia=.5):
    """Rochedo facetado de arenito. O alto é claro e o pé some na areia."""
    g = sorte.uniform(0, TAU) if gira is None else gira; n = 7; P = []; torto = sorte.normal(0, .1, 2)*r
    for y, k in ((base, 1), (base+h*.45, 1.05), (base+h*.82, .92), (base+h, topo)):
        for i in range(n):
            a = g+TAU*(i+sorte.uniform(-.22, .22))/n; q = r*k*sorte.uniform(.84, 1.08)
            P.append(A(x+q*np.cos(a)*rx+torto[0]*(y-base)/h, y+(sorte.uniform(-.09, .09)*h if y > base else 0), z+q*np.sin(a)*rz+torto[1]*(y-base)/h))
    tom = sorte.uniform(.88, 1.1)
    def cor(m, n, p):
        k = np.clip((p[1]-base)/h, 0, 1); c = mistura(ROCHA3, ROCHA, .3+.7*k)
        return (mistura(c, ROCHA2, .85) if n[1] > .3 else c)*tom*(1+.15*n[0]+.1*n[2])
    casco(b, P, cor)
    if areia and base == 0: duna(b, x+r*.1, z+r*rz*.75, r*1.05*rx, r*.6, h*.16*areia*2)
def duna(b, x, z, rx, rz, h, crista=.35, ry=0):
    """Monte de areia com a crista puxada para um lado: a face do vento é clara e a outra, na sombra."""
    n, m = 14, 5; c, s = np.cos(ry), np.sin(ry); G = []
    for j in range(m+1):
        t = j/m
        for i in range(n):
            a = TAU*i/n; q = (1-t)*(1+.07*np.sin(3*a+x*3+z)); u, w = np.cos(a)*q+crista*t*.5, np.sin(a)*q
            G.append(A(x+(u*rx)*c+(w*rz)*s, h*np.sin(t*np.pi/2)**1.35-.03, z-(u*rx)*s+(w*rz)*c))
    G = np.array(G); F, cs = [], []
    for j in range(m):
        for i in range(n):
            q = [j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i]; v = G[q]; nn = np.cross(v[1]-v[0], v[2]-v[0])+np.cross(v[2]-v[0], v[3]-v[0]); nn = uni(nn)
            if nn[1] < 0: q = q[::-1]; nn = -nn
            F.append(q); luz = np.clip(.5+.9*(-nn[0]*.75+nn[1]*.45+nn[2]*.25)-.25, 0, 1); cs.append(mistura(AREIA3, AREIA2, luz)*(1+.03*((i+j) % 2)))
    b.poe(G, F, np.array(cs), 'r')
def pau(b, p, q, r, cor=MADEIRA, r2=None): b.tubo([p, (A(*p)+A(*q))/2+sorte.normal(0, .012, 3), q], [r, r*1.05, r2 or r*.9], np.array([cor*.8, cor, cor*1.15]), 'r', 6)
def corda(b, p, q, cai=.1, r=.03): p, q = A(*p), A(*q); t = np.linspace(0, 1, 7)[:, None]; b.tubo(p*(1-t)+q*t-A(0, 1, 0)*cai*4*t*(1-t), [r]*7, CORDA, 'r', 5)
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
def torno(b, perfil, cor, n=16, x=0, z=0, ry=0, y0=0, eixo=None, tampa=True):
    """Peça girada. perfil: (raio, y). cor(i, j, angulo, y) pinta cada quadro. eixo deita a peça: função de ponto para ponto."""
    m = len(perfil); V = [A(x+r*np.cos(TAU*i/n+ry), y0+y, z+r*np.sin(TAU*i/n+ry)) for r, y in perfil for i in range(n)]
    if eixo: V = [eixo(p) for p in V]
    F, cs = [], []
    for j in range(m-1):
        for i in range(n):
            F.append((j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n)); a = TAU*(i+.5)/n+ry; c = cor(i, j, a, (perfil[j][1]+perfil[j+1][1])/2); cs.append(np.clip(c*(1+.16*np.sin(a)-.14*np.cos(a)), 0, 1))
    b.poe(V, F, np.array(cs), 'r')
    if tampa and perfil[-1][0] > .05: T = V[(m-1)*n:]; b.poe([sum(T)/n]+T, [(0, (i+1) % n+1, i+1) for i in range(n)], np.array([cor(i, m-1, 0, perfil[-1][1])*(1+.08*((i*5) % 3-1)) for i in range(n)]), 'r')
def petalas(b, raio, y0, y1, n, cores, eixo=None, x=0, z=0, gira=0):
    """Folhas pontudas em volta de uma peça girada: uma cor dentro da outra."""
    for i in range(n):
        for k, c in enumerate(cores):
            q = 1-.36*k; L = np.pi/n*.94*q; topo = y0+(y1-y0)*(1-.2*k); V = []
            for t, e in ((0, -.72), (.45, -1), (1, 0), (.45, 1), (0, .72)): y = y0+(topo-y0)*t; a = TAU*i/n+gira+e*L; r = (raio(y)+.018+.012*k)/(np.cos(L*.5) if k == 0 else 1); V.append(A(x+r*np.cos(a), y, z+r*np.sin(a)))
            if eixo: V = [eixo(p) for p in V]
            a = TAU*i/n+gira; c = np.clip(c*(1+.16*np.sin(a)-.14*np.cos(a)), 0, 1); b.poe(V, [(4, 3, 2), (4, 2, 1), (4, 1, 0)], c, 'r')
def forma(b, pts, o, u, w, cor, luz=False):
    """Desenho chato: polígono 2D posto no plano u, w a partir de o. É a pintura das paredes."""
    o, u, w = A(*o), A(*u), A(*w); V = [o+u*p[0]+w*p[1] for p in pts]; T = tessellate_polygon([[Vector((p[0], p[1], 0)) for p in pts]]); n = np.cross(u, w)
    b.poe(V, [t if np.cross(V[t[1]]-V[t[0]], V[t[2]]-V[t[0]])@n > 0 else t[::-1] for t in T], cor, 'r', luz)
def disco(r, n=16, x=0, y=0): return [(x+r*np.cos(TAU*i/n), y+r*np.sin(TAU*i/n)) for i in range(n)]
def sol(b, o, u, w, r, cor=OURO, raios=8, alto=2.1, luz=False):
    forma(b, disco(r), o, u, w, cor*1.1, luz)
    for i in range(raios): a = TAU*i/raios+np.pi/2; e = np.pi/raios*.62; forma(b, [(1.22*r*np.cos(a-e), 1.22*r*np.sin(a-e)), (alto*r*np.cos(a), alto*r*np.sin(a)), (1.22*r*np.cos(a+e), 1.22*r*np.sin(a+e))], o, u, w, cor, luz)
def ave(b, o, u, w, k, cor=AZUL2, lado=1):
    """Falcão de perfil das paredes do templo."""
    P = [(-.05, 0), (.03, 0), (.06, .3), (.2, .42), (.3, .72), (.26, .98), (.34, 1.16), (.5, 1.2), (.33, 1.34), (.16, 1.36), (.03, 1.24), (-.02, 1.0), (-.12, .74), (-.3, .3), (-.42, -.04), (-.28, .08), (-.1, .3)]
    P = [(lado*x*k, y*k) for x, y in P]; forma(b, P if lado > 0 else P[::-1], o, u, w, cor)
    n = uni(np.cross(A(*u), A(*w)))*.012; forma(b, disco(.045*k, 7, lado*.22*k, 1.22*k), A(*o)+n, u, w, OURO2)
    forma(b, [(lado*q[0]*k, q[1]*k) for q in ((.0, .92), (.12, .86), (.14, .6), (-.16, .3))], A(*o)+n, u, w, RUBRO)
def pano(b, C, nu, nv, cor, cai=.12, rasga=(), dentes=0, esp=.03, onda=0, listra=None):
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
                q = [i*(nv+1)+j, (i+1)*(nv+1)+j, (i+1)*(nv+1)+j+1, i*(nv+1)+j+1]; F.append(q if s > 0 else q[::-1]); k = listra(i, j) if listra else cor; cs.append(k*sorte.uniform(.88, 1.1)*(1.12 if s == fora else .5))
        b.poe(V, F, np.array(cs), 'r')
    return G, n*fora
def caixote(b, x, z, w, h, d, ry):
    c, s = np.cos(ry), np.sin(ry); caixa = lambda x0, y0, z0, w, h, d, cor: casco(b, [A(x+(x0+i*w/2)*c+(z0+k*d/2)*s, y0+j*h, z-(x0+i*w/2)*s+(z0+k*d/2)*c) for i in (-1, 1) for j in (0, 1) for k in (-1, 1)], lambda m, n, p: cor*(1+.18*n[1]+.06*n[2]))
    caixa(0, .02, 0, w*.92, h*.95, d*.92, MADEIRA3)
    for i in range(3):
        for k in (-1, 1): caixa(0, h*(i+.08)/3, k*d*.47, w*.98, h*.27, d*.09, [MADEIRA, MADEIRA2, MADEIRA][i]); caixa(k*w*.47, h*(i+.08)/3, 0, w*.09, h*.27, d*.98, [MADEIRA2, MADEIRA, MADEIRA][i])
    for i in (-1, 1):
        for k in (-1, 1): caixa(i*w*.47, 0, k*d*.47, .1, h*1.03, .1, MADEIRA2*1.05)
    for i in range(3): caixa(w*(i-1)*.31, h, 0, w*.28, .05, d*.96, MADEIRA2)

# ---------- Rochas e areia do contorno ----------
b = peca('rochaA'); rocha(b, 0, -.1, 1.25, 2.3); rocha(b, 1.1, .5, .8, 1.25); rocha(b, -1.05, .5, .66, .85)
b = peca('rochaB'); rocha(b, -.35, -.1, .95, 1.9); rocha(b, .65, .05, .85, 2.6); rocha(b, .2, .85, .55, .7)
b = peca('rochaC'); rocha(b, 0, 0, 1.35, 1.5, 1.2); rocha(b, -1.0, .5, .55, .8); rocha(b, 1.05, .45, .5, .6)
b = peca('rochaD'); rocha(b, 0, 0, 1.0, 3.1, topo=.66); rocha(b, .85, .35, .75, 1.9); rocha(b, -.8, .4, .75, 1.45)
for nome, r, q in (('beiraA', 1.35, .2), ('beiraB', .95, 0)):
    b = peca(nome); rocha(b, 0, 0, r, 3.0+q, 1.2, .8, topo=.86, base=-2.6); rocha(b, -r*.7, .5, .7, 2.2, base=-2.9); rocha(b, r*.65, .55, .75, 1.7, base=-3.0)
b = peca('pedrinhas')
for x, z, r in ((0, 0, .32), (.5, .2, .2), (-.42, .25, .18), (.15, -.4, .15)): rocha(b, x, z, r, r*1.05, areia=0)
b = peca('duna'); duna(b, 0, 0, 2.2, 1.15, .75)
b = peca('duna_baixa'); duna(b, 0, 0, 1.9, .8, .3); duna(b, 1.0, .5, 1.1, .5, .2)
b = peca('duna_alta'); duna(b, 0, 0, 3.2, 1.9, 1.75, .45); duna(b, 2.1, .8, 1.8, 1.0, .8); duna(b, -2.0, .9, 1.6, .9, .6)

# ---------- Alvenaria do templo ----------
def fiada(b, w, y, h, d=.8, n=2, x0=0, z=0, cor=None, falha=0):
    e = sorte.uniform(-.15, .15) if n > 1 else 0; cortes = np.linspace(-w/2, w/2, n+1); cortes[1:-1] += e
    for i in range(n):
        if sorte.random() < falha: continue
        laje(b, x0+(cortes[i]+cortes[i+1])/2, y, z+sorte.normal(0, .025), cortes[i+1]-cortes[i]-.03, h-.03, d, cor=cor)
def muro(b, w, H, quebra=True):
    """Trecho de muro com base, fiadas e capa. A face da frente fica em z = .4."""
    laje(b, 0, -.1, .06, w, .5, 1.0); y = .4; k = 0
    while y < H-.35: fiada(b, w, y, .55, n=1+(k % 2)); y += .55; k += 1
    topo = [(-w*.25, w*.5), (w*.25, w*.5)]
    for x, l in topo:
        if quebra and sorte.random() < .35: laje(b, x, y, sorte.uniform(-.1, .1), l*.8, .3, .8, sorte.uniform(-.2, .2)); continue
        laje(b, x, y, 0, l-.03, .38, 1.0, solta=.05)
        if quebra and sorte.random() < .4: laje(b, x+sorte.uniform(-.1, .1), y+.36, 0, l*.75, .36, .8, sorte.uniform(-.2, .2), solta=.06)
b = peca('muroA'); muro(b, 1.7, 2.3)
b = peca('muroB'); muro(b, 1.7, 2.9)
b = peca('muroC'); muro(b, 1.7, 3.5)
b = peca('muro_baixo')                    # a mureta da frente desce para o abismo
for i in range(3): laje(b, -.57+.57*i, .02-.06*(i % 2), sorte.normal(0, .04), .55, sorte.uniform(.4, .55), .8, solta=.05)
for k in range(4): fiada(b, 1.75, -.62*(k+1)+.03, .62, .95, 1+(k % 2))
def painel(b, w, H, dentro):
    """Muro alto com um quadro pintado: faixa vermelha, fundo e moldura."""
    muro(b, w, H, False); z = .56; h = H-1.0; y = .55; laje(b, 0, y-.08, .46, w*.9, h+.16, .18, cor=LAJE*.75, solta=.01)
    forma(b, [(-w*.4, 0), (w*.4, 0), (w*.4, h), (-w*.4, h)], (0, y, z), (1, 0, 0), (0, 1, 0), dentro[0]); r = RUBRO
    for a, e in ((0, .2), (h-.2, .2)): forma(b, [(-w*.4, a), (w*.4, a), (w*.4, a+e), (-w*.4, a+e)], (0, y, z+.01), (1, 0, 0), (0, 1, 0), r)
    for a in (.2, h-.26): forma(b, [(-w*.4, a), (w*.4, a), (w*.4, a+.06), (-w*.4, a+.06)], (0, y, z+.02), (1, 0, 0), (0, 1, 0), OURO)
    dentro[1](b, y+.3, z+.015, h-.6)
b = peca('painel_ave'); painel(b, 1.9, 3.0, (rgb(0xa8764c), lambda b, y, z, h: ave(b, (-.08, y, z), (1, 0, 0), (0, 1, 0), h/1.42)))
b = peca('painel_ave_e'); painel(b, 1.9, 3.0, (rgb(0xa8764c), lambda b, y, z, h: ave(b, (.08, y, z), (1, 0, 0), (0, 1, 0), h/1.42, lado=-1)))
def papiro(b, y, z, h):
    for x, k in ((0, 1), (-.32, .78), (.32, .78)):
        forma(b, [(x-.03, 0), (x+.03, 0), (x+.03, h*k*.7), (x-.03, h*k*.7)], (0, y, z), (1, 0, 0), (0, 1, 0), OURO)
        forma(b, [(x, h*k*.62), (x+.2, h*k*.98), (x+.07, h*k*.86), (x, h*k), (x-.07, h*k*.86), (x-.2, h*k*.98)], (0, y, z+.005), (1, 0, 0), (0, 1, 0), OURO2)
b = peca('painel_papiro'); painel(b, 1.9, 2.8, (AZUL, papiro))
def asas(b, y, z, h):
    o = (0, y+h*.7, z); forma(b, disco(.24), o, (1, 0, 0), (0, 1, 0), OURO2)
    for s in (-1, 1):
        for k in range(3): P = [(s*.24, .1-.12*k), (s*(1.05-.16*k), .3-.17*k), (s*(.95-.16*k), .16-.17*k), (s*.24, .0-.12*k)]; forma(b, P if s < 0 else P[::-1], o, (1, 0, 0), (0, 1, 0), [OURO, OURO2*.92, OURO][k])
    for i in range(-3, 4): forma(b, [(.09*i-.015, -.32), (.24*i-.03, -h*.68), (.24*i+.03, -h*.68), (.09*i+.015, -.32)], o, (1, 0, 0), (0, 1, 0), OURO*.95)
b = peca('painel_asas'); painel(b, 2.6, 3.5, (AZUL2*1.15, asas))
b = peca('muro_porta')                    # vão do norte: dois umbrais e a verga
for s in (-1, 1):
    for k in range(4): laje(b, s*1.95, -.1+.68*k, 0, .8, .66, .95, solta=.04)
laje(b, 0, 2.62, 0, 4.9, .5, 1.05); laje(b, -.2, 3.1, 0, 4.1, .34, .85, solta=.05); forma(b, [(-1.4, 0), (1.4, 0), (1.4, .26), (-1.4, .26)], (0, 2.73, .55), (1, 0, 0), (0, 1, 0), RUBRO); sol(b, (0, 2.86, .56), (1, 0, 0), (0, 1, 0), .1, OURO2)

def coluna(b, H=4.2, R=.72, pinta=True, ate=1, eixo=None, solto=False, k=1.):
    """Coluna de papiro: base de blocos, fuste pintado em faixas e capitel aberto."""
    if not solto:
        for i in range(7): a = TAU*i/7+.2; laje(b, 1.0*R*np.cos(a), -.1, 1.0*R*np.sin(a), .92*R, .62, .8*R, -a+np.pi/2, solta=.05)
        torno(b, [(R*1.3, .3), (R*1.3, .62), (R*1.12, .7)], lambda i, j, a, y: LAJE2 if j == 2 else LAJE, 14)
    y0 = .66; h = H-y0; n = 20; faixas = [(.0, RUBRO2), (.05, OURO), (.07, RUBRO), (.16, OURO2*.95), (.19, 'p'), (.46, AZUL), (.52, OURO), (.55, RUBRO), (.64, OURO2*.95), (.67, AZUL), (.73, OURO), (.75, 'c'), (1.0, OURO2)]
    ys = [0, .05, .07, .16, .19, .25, .31, .37, .43, .46, .52, .55, .64, .67, .73, .75, .8, .87, .94, 1.0]; ys = [y for y in ys if y <= ate]
    raio = lambda t: R*(1.0-.17*t/.73 if t < .73 else .84 if t < .76 else .84+.72*((t-.75)/.25)**1.6)
    def cor(i, j, a, y):
        t = (y-y0)/h; c = [q for u, q in faixas if t >= u-1e-6][-1]
        if j == len(ys)-1: return mistura(LAJE2, LAJE, .35)
        if isinstance(c, str) and c == 'p': return AZUL
        if isinstance(c, str): return [OURO, COBRE3*1.2, OURO2*.95, AZUL][i % 4] if t < .97 else OURO2
        return c
    torno(b, [(raio(t), y0+h*t) for t in ys], cor, n, eixo=eixo); petalas(b, lambda y: raio((y-y0)/h), y0+h*.2, y0+h*.45, 10, (OURO2*.95, AZUL2, OURO), eixo)
b = peca('coluna'); coluna(b); laje(b, 1.2, -.05, .7, .5, .4, .45, .4); laje(b, -1.15, -.05, .8, .4, .3, .4, 1); duna(b, .5, 1.1, 1.3, .55, .2)
b = peca('coluna_media'); coluna(b, 3.3, .52); duna(b, -.3, .8, 1.0, .45, .16)
b = peca('coluna_toco')                   # o que fica de pé da coluna que caiu
for i in range(7): a = TAU*i/7+.2; laje(b, .8*np.cos(a), -.1, .8*np.sin(a), .72, .62, .6, -a+np.pi/2, solta=.05)
torno(b, [(.8, .3), (.76, .9), (.74, 1.1)], lambda i, j, a, y: LAJE2 if j == 2 else RUBRO if y < .75 else OURO, 14)
for i in range(4): a = TAU*i/7+1.5; laje(b, .6*np.cos(a), .95, .6*np.sin(a), .5, sorte.uniform(.25, .5), .35, -a+np.pi/2, solta=.05)
b = peca('coluna_caida')                  # o fuste deitado, com a ponta do capitel em +x
gira = lambda p: A(p[1]-.4, .82+p[0]*.98-.0*p[1], p[2])
coluna(b, 3.7, .72, eixo=gira, solto=True)
torno(b, [(.7, .5), (.72, .66)], lambda i, j, a, y: LAJE3 if j == 1 else LAJE, 20, eixo=lambda p: A(.52-p[1]+.0, .82+p[0], p[2]))
for x, z, w in ((-.2, 1.1, .6), (1.5, 1.05, .45), (2.4, -1.0, .5), (.6, -1.1, .4)): laje(b, x, -.05, z, w, w*.75, w*.8, x)

# ---------- Vale das Dunas ----------
b = peca('tenda')                         # pano vermelho com o sol, abas de lona azul e crua
cima = [(-2.1, 2.35, -.7), (1.15, 2.75, -.95)]; baixo = [(-1.5, 1.35, 1.25), (1.9, 1.55, 1.0)]
for p in cima: pau(b, (p[0], -.1, p[2]), (p[0], p[1]+.4, p[2]), .1, MADEIRA2); b.elo((p[0], p[1], p[2]), (1, 0, 0), (0, 0, 1), .13, .13, .045, CORDA, 'r', 9, 4); b.esfera((p[0], p[1]+.46, p[2]), .13, OURO, 'r', 7)
for p in baixo: pau(b, (p[0], -.1, p[2]), (p[0], p[1]+.2, p[2]), .085, MADEIRA2)
G, n = pano(b, [cima[0], cima[1], baixo[1], baixo[0]], 8, 7, RUBRO, .22, {(0, 6), (7, 6)}, .1, .03, .05, lambda i, j: OURO if j == 5 else RUBRO)
o = G[4, 3]+n*.1; u = uni(G[5, 3]-G[3, 3]); w = -uni(G[4, 4]-G[4, 2]); sol(b, o, u, w, .3, OURO2, 12, 2.2)
pano(b, [cima[0], (-2.0, 2.2, -.75), (-3.3, .25, -.9), (-3.5, .3, .9)], 4, 6, LONA, .1, {(1, 5)}, .06, .03, .05, lambda i, j: LONA if i % 2 else AZUL)
pano(b, [(-2.1, 2.3, -.7), baixo[0], (-2.6, .15, 1.6), (-3.5, .25, .9)], 4, 6, LONA, .1, (), .06, .03, .04, lambda i, j: AZUL if i % 2 else LONA)
pano(b, [cima[1], (3.0, 1.75, -.7), (2.95, .7, .1), baixo[1]], 5, 4, AZUL, .15, {(2, 3), (4, 3)}, .16, .03, .05, lambda i, j: LONA*.95 if i in (1, 3) else AZUL); pau(b, (3.0, -.1, -.7), (3.0, 2.0, -.7), .08, MADEIRA2)
pano(b, [cima[1], cima[0], (-2.4, .1, -1.6), (1.4, .1, -1.8)], 6, 4, LONA*.7, .1)
corda(b, (-3.5, .3, .9), (-3.9, 0, 1.3), .0); corda(b, baixo[1], (2.4, 0, 1.7), 0); caixote(b, .55, .75, .75, .5, .55, .2); caixote(b, 2.45, .5, .55, .42, .5, -.3)
b = peca('vaso')
perf = [(.34, 0), (.5, .2), (.68, .52), (.72, .78), (.66, 1.02), (.46, 1.22), (.4, 1.3), (.5, 1.42), (.5, 1.5), (.38, 1.5), (.34, 1.3)]
torno(b, perf, lambda i, j, a, y: [LAJE, RUBRO, AZUL, AZUL, RUBRO, OURO, RUBRO2, RUBRO, OURO, BREU, BREU][j]*1.05, 16); petalas(b, lambda y: np.interp(y, [q[1] for q in perf[:6]], [q[0] for q in perf[:6]])+.02, .5, 1.0, 8, (OURO2, RUBRO))
b = peca('vaso_azul'); torno(b, [(r*.72, y*.85) for r, y in perf], lambda i, j, a, y: [LAJE, AZUL, AZUL, AZUL2*1.2, OURO, AZUL, AZUL2, OURO, AZUL, BREU, BREU][j]*1.05, 14); petalas(b, lambda y: np.interp(y, [q[1]*.85 for q in perf[:6]], [q[0]*.72 for q in perf[:6]])+.02, .4, .85, 8, (OURO, AZUL2))
def cor_osso(p, n): return mistura(mistura(OSSO3, OSSO, np.clip(.5+.5*n[:, 1]+.3*p[:, 1], 0, 1)[:, None]), OSSO2, np.clip(n[:, 1]*1.3-.4, 0, 1)[:, None]*.85)
def sobe(b, V, faces, cor, semente=1, simetria=1): v, f = V.malha(faces, simetria); b.poe(v, f, b.pinta(v, f, cor, 1.1, semente), 'r')
b = peca('ossada')                        # costelas e crânio de boi, a cabeça em +x
for i in range(5):
    x = -1.7+.42*i; h = .95-.09*i
    for s in (-1, 1): P = [(x, .16, 0), (x-.05, h*.75, s*.42), (x-.02, h, s*.62)][:0] or [A(x+.04*k, .16+h*np.sin(np.pi*.62*k/5), s*(.12+.62*np.sin(np.pi*.5*k/5))) for k in range(6)]; b.tubo(P, [.075, .08, .075, .065, .05, .02], np.array([OSSO3, OSSO, OSSO2, OSSO2, OSSO2, OSSO]), 'r', 5)
b.tubo([(-2.0, .14, 0), (-1, .2, 0), (.15, .14, .05)], [.09, .13, .09], np.array([OSSO3, OSSO2, OSSO]), 'r', 6)
V = Volume((-.6, -.1, -.75), (1.6, 1.0, .75), .045); e, c = V.elipse, V.capsula
V.junta(e((.55, .42, 0), (.34, .28, .33)), .05).junta(c((.6, .4, 0), (1.3, .2, 0), .24, .14), .12).corta(e((.68, .46, .3), (.13, .12, .14)), .03).corta(e((.68, .46, -.3), (.13, .12, .14)), .03).corta(e((1.36, .26, .07), (.08, .06, .05)), .02).corta(e((1.36, .26, -.07), (.08, .06, .05)), .02)
sobe(b, V, 700, cor_osso, 2, 0)
for s in (-1, 1): b.tubo([(.42, .58, s*.24), (.35, .68, s*.55), (.45, .85, s*.78), (.6, 1.05, s*.82)], [.1, .085, .06, .012], np.array([OSSO3, OSSO, OSSO2, OSSO2]), 'r', 6); b.esfera((.7, .45, s*.27), (.1, .1, .1), BREU, 'r', 7)
duna(b, -1.2, -.3, 1.0, .5, .16)
b = peca('cabeca')                        # cabeça de estátua gigante, deitada na areia com o rosto para cima e para a frente
V = Volume((-1.5, -.6, -1.25), (1.5, 3.1, 1.6), .06); e, c = V.elipse, V.capsula
V.junta(e((0, 1.55, 0), (1.0, 1.2, .98)), .1).junta(e((0, .72, .32), (.72, .62, .72)), .25).junta(e((0, .28, .72), (.34, .26, .3)), .15)
V.junta(c((0, 1.72, .92), (0, 1.12, 1.24), .11, .2), .07).junta(e((0, 1.05, 1.14), (.27, .12, .18)), .06).junta(c((.18, 1.86, .93), (.72, 1.8, .7), .09, .08, 's'), .06)
V.corta(e((.42, 1.6, 1.02), (.28, .13, .16), 's'), .08).junta(e((.42, 1.58, .85), (.24, .1, .12), 's'), .03).junta(e((0, .74, 1.02), (.33, .1, .15)), .05).junta(e((0, .58, .98), (.27, .1, .15)), .04).corta(c((-.32, .66, 1.16), (.32, .66, 1.16), .025, .025), .02).junta(e((.6, 1.05, .62), (.3, .36, .32), 's'), .15).junta(e((1.0, 1.3, .0), (.14, .34, .22), 's'), .05)
v, f = V.malha(2600, 1); vira = lambda v: (lambda x, y, z: np.stack([x*.82+y*.0+z*.57, y, -x*.57+z*.82], 1))(*np.asarray(v).T)
def deita(v):
    v = np.asarray(v, float)-A(0, 1.2, 0); t = -1.0; v = np.stack([v[:, 0], v[:, 1]*np.cos(t)-v[:, 2]*np.sin(t), v[:, 1]*np.sin(t)+v[:, 2]*np.cos(t)], 1)
    g = .5; v = np.stack([v[:, 0]*np.cos(g)-v[:, 1]*np.sin(g), v[:, 0]*np.sin(g)+v[:, 1]*np.cos(g), v[:, 2]], 1); g = -.35; v = np.stack([v[:, 0]*np.cos(g)+v[:, 2]*np.sin(g), v[:, 1], -v[:, 0]*np.sin(g)+v[:, 2]*np.cos(g)], 1); return v+A(0, .95, 0)
cs = b.pinta(v, f, lambda p, n: mistura(mistura(LAJE3, LAJE, np.clip(.62+.45*n[:, 2]+.2*n[:, 1], 0, 1)[:, None]), LAJE2, np.clip(n[:, 1]*.6+n[:, 2]*.55-.15, 0, 1)[:, None]), .9, 4); b.poe(deita(v), f, cs, 'r')
P = []                                    # touca com faixa dourada na testa
for y, r, k in ((1.98, 1.08, OURO), (2.22, 1.1, OURO2), (2.24, 1.2, RUBRO), (2.6, 1.02, LAJE), (2.9, .62, LAJE2), (3.02, .1, LAJE2)): P.append((r, y, k))
n = 18; V_ = [A(r*np.cos(TAU*i/n), y, r*np.sin(TAU*i/n)*1.0) for r, y, k in P for i in range(n)]; b.poe(deita(V_), [(j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n) for j in range(5) for i in range(n)], np.array([P[j][2]*(1 if i % 2 else .84) for j in range(5) for i in range(n)]), 'r')
duna(b, 1.5, -.4, 2.1, 1.3, 1.1, -.2); duna(b, -1.1, .9, 1.5, .7, .35); duna(b, .6, 1.5, 1.5, .55, .32)

# ---------- Mar de Dunas ----------
b = peca('obelisco')
def quadro(b, y0, y1, r0, r1, cor, ry=.5):
    C = lambda y, r: [A(r*np.cos(ry+np.pi/2*i), y, r*np.sin(ry+np.pi/2*i)) for i in range(4)]; casco(b, C(y0, r0)+C(y1, r1), lambda m, n, p: cor*(1+.2*n[1]+.12*n[2]-.16*n[0]))
quadro(b, -.2, .9, 1.02, .98, RUBRO); quadro(b, .85, 1.02, 1.06, 1.06, OURO); quadro(b, 1.0, 3.7, .92, .7, AZUL); quadro(b, 3.65, 3.85, .8, .8, OURO); quadro(b, 3.8, 5.0, .76, .03, OURO2)
for i in range(4):
    a = .5+np.pi/2*i+np.pi/4; n = A(np.cos(a), 0, np.sin(a)); u = A(np.sin(a), 0, -np.cos(a)); d = lambda y: (.92-.22*(y-1)/2.7)*np.cos(np.pi/4)+.015; inc = uni(A(0, 1, 0)-n*.0575)
    sol(b, n*d(2.75)+A(0, 2.75, 0), u, inc, .19, OURO2, 10, 2.1)
    for y in (1.35, 1.6, 3.4): r = d(y)*.82; forma(b, [(-r, 0), (r, 0), (r, .07), (-r, .07)], n*d(y)+A(0, y, 0), u, inc, OURO if y != 1.6 else RUBRO)
    for s in (-1, 0, 1): forma(b, [(s*.3-.13, 0), (s*.3+.13, 0), (s*.3, .32)], n*d(1.8)+A(0, 1.78, 0), u, inc, OURO)
duna(b, .3, .9, 1.8, .8, .4)
b = peca('barco')                         # barco antigo: costado com o sol pintado e costelas à mostra
def casco_barco(t, u): k = max(0, 1-abs(t)**2.6); w = .1+.85*k; y0 = -.05+.75*abs(t)**2.4; y1 = 1.0+.7*abs(t)**2.2; q = abs(u); return A(2.5*t, y0+(y1-y0)*q**1.5, np.sign(u)*w*(1-(1-q)**1.8))
TS = np.linspace(-1, 1, 15); US = np.linspace(0, 1, 5)
for s in (-1, 1):
    for i in range(14):
        if s < 0 and i > 8 or s > 0 and i > 9: continue
        for j in range(4):
            if (i == 9 and j > 1) or (s < 0 and i == 8 and j > 2): continue
            q = [casco_barco(TS[i], s*US[j]), casco_barco(TS[i+1], s*US[j]), casco_barco(TS[i+1], s*US[j+1]), casco_barco(TS[i], s*US[j+1])]; n = np.cross(q[1]-q[0], q[2]-q[0]); fora = n[2]*s > 0; cor = [MADEIRA3, MADEIRA, AZUL*1.15, OURO*.9][j]*sorte.uniform(.88, 1.08)
            b.poe(q if fora else q[::-1], [(0, 1, 2, 3)], cor, 'r'); b.poe([p-A(0, 0, s*.07) for p in (q[::-1] if fora else q)], [(0, 1, 2, 3)], MADEIRA*.75, 'r')
    b.tubo([casco_barco(t, s) for t in TS[:10 if s > 0 else 9]], [.07]*(10 if s > 0 else 9), MADEIRA2, 'r', 5)
    for t in (-.8, -.45, -.1, .25, .5, .72): b.tubo([casco_barco(t, s*.03)+A(0, .05, 0), casco_barco(t, s*.5)-A(0, 0, s*.04), casco_barco(t, s*.95), casco_barco(t, s)+A(.02, .45, -s*.06), casco_barco(t, s)+A(.05, .85 if t < .4 else .6, -s*.3)], [.09, .09, .085, .075, .04], np.array([MADEIRA3, MADEIRA, MADEIRA2, MADEIRA2, MADEIRA2*1.1]), 'r', 5)
b.tubo([casco_barco(t, .01) for t in TS], [.1]*15, MADEIRA3*1.2, 'r', 5); b.tubo([casco_barco(-1, 1), casco_barco(-1, 1)+A(-.3, .5, 0), casco_barco(-1, 1)+A(-.2, .95, 0)], [.12, .1, .05], np.array([MADEIRA, MADEIRA2, OURO]), 'r', 6)
o = casco_barco(-.22, .62)+A(0, .06, .1); sol(b, o, (1, 0, 0), uni(A(0, 1, .3)), .2, OURO2, 10, 2.0); duna(b, 1.0, -.1, 1.9, 1.1, .42); duna(b, -1.6, .8, 1.4, .6, .3)
b = peca('escada_soterrada')              # degraus que descem para a passagem, meio cobertos de areia
for s in (-1, 1):
    for k in range(3): laje(b, s*1.35, -.1+.6*k, -.1*k, .75, .6, 1.0-.1*k, solta=.06)
    laje(b, s*1.4, -.1, 1.0, .65, .5, .9, solta=.05)
laje(b, 0, 1.7, -.25, 3.5, .5, .9, solta=.05); laje(b, -.3, 2.18, -.25, 2.4, .35, .75, solta=.06); casco(b, [A(x, y, z) for x in (-1.05, 1.05) for y in (-.1, 1.75) for z in (-.55, -.45)], lambda m, n, p: BREU)
for i in range(4): laje(b, 0, .75-.24*i-.1, -.3+.38*i, 2.0, .24+.0*i, .42, solta=.02)
b = peca('areia_monte'); duna(b, 0, 0, 1.7, 1.1, .95, .2); duna(b, .8, .5, 1.1, .7, .55)

# ---------- Pórtico do Sol ----------
b = peca('palmeira')
tr = [A(.0, -.1, 0), A(.12, .7, 0), A(.3, 1.4, .02), A(.42, 2.1, .04), A(.45, 2.8, .05)]
for i in range(9): t = i/8*3.999; k = int(t); q = lambda t: tr[int(t)]*(1-t % 1)+tr[min(4, int(t)+1)]*(t % 1); p = q(t); p2 = q(min(3.999, t+.55)); b.tubo([p, p2], [.2-.012*i, .245-.012*i], np.array([MADEIRA3, MADEIRA2])*(1+.05*(i % 2)), 'r', 7)
def palma(b, o, a, L, queda, k=1):
    d = A(np.cos(a), 0, np.sin(a)); lado = A(-np.sin(a), 0, np.cos(a)); n = 7; P = [o+d*L*(t:=i/n)*(1-.12*t)+A(0, 1, 0)*(L*.42*np.sin(np.pi*.55*t)-queda*t**2.2) for i in range(n+1)]
    for i in range(1, n+1):
        w = L*.3*np.sin(np.pi*(.16+.8*i/n))**.8; p, q = P[i-1], P[i]; f = uni(q-p)
        for s in (-1, 1): e = q+lado*s*w+f*w*.55-A(0, w*.35, 0); T = [p, q, e]; c = (FOLHA2 if s*lado[2] > 0 else FOLHA)*(1 if i % 2 else .86)*k; b.poe(T, [(0, 1, 2)] if np.cross(q-p, e-p)[1] > 0 else [(0, 2, 1)], np.array([c*.8, c, c*1.15]), 'r'); b.poe([x-A(0, .02, 0) for x in T], [(0, 2, 1)] if np.cross(q-p, e-p)[1] > 0 else [(0, 1, 2)], FOLHA3, 'r')
for i in range(9): palma(b, tr[-1]+A(0, .1, 0), TAU*i/9+sorte.uniform(-.1, .1), 1.75, 1.5+.5*(i % 2), sorte.uniform(.88, 1.1))
for i in range(5): palma(b, tr[-1]+A(0, .22, 0), TAU*i/5+.3, 1.2, .35, 1.12)
for i in range(4): a = TAU*i/4; b.esfera(tr[-1]+A(.2*np.cos(a), -.12, .2*np.sin(a)), .13, rgb(0x8a4a22), 'r', 6)
b = peca('moita')
for i in range(8): palma(b, A(0, .05, 0), TAU*i/8+sorte.uniform(-.2, .2), sorte.uniform(.65, 1.0), .15, sorte.uniform(.85, 1.1))
b = peca('borda_fonte')                   # a água é do jogo
for i in range(14): a = TAU*(i+.5)/14; laje(b, 2.05*np.cos(a), -.1, 1.65*np.sin(a), .98*sorte.uniform(.88, 1.02), .5*sorte.uniform(.9, 1.15), .52, np.arctan2(1.65*np.cos(a), 2.05*np.sin(a))*0-np.arctan2(1.65*np.cos(a), -2.05*np.sin(a)), solta=.06)
b = peca('banco')
for x in (-.8, .8): laje(b, x, -.05, 0, .5, .45, .62)
laje(b, -.58, .38, 0, 1.12, .2, .74); laje(b, .57, .38, .01, 1.1, .2, .74)
casco(b, [A(x, y, z) for x in (-.02, .78) for y, z in ((.6, -.4), (.63, 0), (.6, .42), (.18, .45), (.18, .4), (.55, .36))], lambda m, n, p: RUBRO*(1.1 if n[1] > .5 else .85))
for x in (.06, .66): casco(b, [A(x+e, y, z) for e in (0, .06) for y, z in ((.61, -.4), (.645, 0), (.61, .43), (.2, .462), (.2, .45), (.58, .42))], lambda m, n, p: OURO)
def bacia(b, y, r):
    torno(b, [(r*.45, y), (r*.55, y+.05), (r*.95, y+.22), (r*1.05, y+.34), (r*.9, y+.34), (r*.75, y+.24)], lambda i, j, a, h: [COBRE3, COBRE, OURO, OURO2, COBRE3, rgb(0x3a1c18)][j], 14)
    for i in range(7): a = TAU*i/7; q = r*sorte.uniform(.1, .6); b.esfera((q*np.cos(a), y+.27, q*np.sin(a)), (.12, .07, .12), rgb([0xff7a20, 0xffb040, 0xd8401a][i % 3]), 'r', 5, True)
b = peca('braseiro'); laje(b, 0, -.1, 0, .8, .42, .8); bacia(b, .3, .45)
b = peca('braseiro_alto')                 # pilar com o sol e a bacia em cima, na frente do santuário
laje(b, 0, -.3, 0, 1.25, .5, 1.25); laje(b, 0, .18, 0, 1.0, 1.0, 1.0, solta=.015); laje(b, 0, 1.15, 0, 1.2, .24, 1.2)
for u, z in (((1, 0, 0), (0, 0, .52)), ((0, 0, -1), (.52, 0, 0)), ((0, 0, 1), (-.52, 0, 0))): sol(b, A(*z)+A(0, .82, 0), u, (0, 1, 0), .13, OURO, 7, 3.0)
bacia(b, 1.38, .5)
b = peca('estandarte')                    # pano com o sol, preso em uma vara
pau(b, (-.72, 0, .1), (.72, 0, .1), .06, MADEIRA2); pano(b, [(-.52, -.02, .14), (.52, -.02, .14), (.5, -1.75, .2), (-.5, -1.75, .2)], 6, 7, RUBRO, 0, {(0, 6), (5, 6)}, .1, .025, .05, lambda i, j: OURO if j in (0, 5) else RUBRO)
sol(b, (0, -.8, .26), (1, 0, 0), (0, 1, 0), .16, OURO2, 8, 2.1)
for s in (-1, 1): b.esfera((s*.75, 0, .1), .1, OURO, 'r', 7)
b = peca('fachada')                       # porta dourada do sol entre duas colunas, com frontão
for s in (-1, 1):
    for k in range(6): laje(b, s*2.75, -.1+.62*k, -.35, 1.6, .6, 1.0, solta=.03)
laje(b, 0, -.15, .1, 5.0, .35, 1.9, solta=.02); laje(b, 0, -.05, .5, 3.2, .1, 1.4, solta=.02)
casco(b, [A(x, y, z) for x in (-1.25, 1.25) for y in (.1, 3.3) for z in (-.5, -.05)], lambda m, n, p: OURO*(1 if n[2] > .5 else .5))
for x in (-1.2, 1.2): casco(b, [A(x+i*.09, y, z) for i in (-1, 1) for y in (.1, 3.35) for z in (-.1, .06)], lambda m, n, p: OURO2 if n[2] > .5 else OURO3)
for y in (.2, .95, 2.75, 3.25): casco(b, [A(x, y+j*.05, z) for x in (-1.2, 1.2) for j in (-1, 1) for z in (-.1, .05)], lambda m, n, p: OURO2 if n[2] > .5 or n[1] > .5 else OURO3)
sol(b, (0, 1.85, -.03), (1, 0, 0), (0, 1, 0), .38, rgb(0xffcf6a), 12, 2.0); b.esfera((0, 1.85, 0), (.34, .34, .13), rgb(0xffd880), 'r', 14)
for s in (-1, 1): b.elo((s*.35, .57, -.02), (1, 0, 0), (0, 1, 0), .22, .15, .04, OURO2, 'r', 10, 4); b.elo((s*.75, .57, -.02), (1, 0, 0), (0, 1, 0), .15, .1, .035, OURO2, 'r', 8, 4)
laje(b, 0, 3.4, -.15, 5.6, .42, 1.3, solta=.03); laje(b, 0, 3.8, -.2, 6.0, .22, 1.45, solta=.03)
casco(b, [A(x, y, z) for x, y in ((-2.9, 4.0), (2.9, 4.0), (-.5, 5.1), (.5, 5.1)) for z in (-.75, .35)], lambda m, n, p: mistura(LAJE3, LAJE, .55+.45*max(0, n[2])) if n[1] < .5 else LAJE2)
for s in (-1, 1):
    for k in range(4): laje(b, s*(2.65-.68*k), 4.02+.29*k, -.2, .74, .3, 1.35, 0, solta=.04)
laje(b, 0, 5.05, -.2, 1.2, .3, 1.35, solta=.04); sol(b, (0, 4.48, .37), (1, 0, 0), (0, 1, 0), .17, OURO2, 10, 1.9)
def meia(b, x, z, H):
    n = 16; perf = [(.42, .1), (.42, .3), (.34, .34), (.36, .7), (.36, .78), (.35, 1.2), (.34, 1.28), (.34, 1.7), (.33, 1.78), (.32, 2.25), (.31, 2.33), (.31, 2.6), (.36, 2.85), (.5, H-.1), (.52, H)]
    torno(b, perf, lambda i, j, a, y: [LAJE, LAJE, LAJE2, RUBRO, OURO2, AZUL if i % 4 else OURO, OURO, RUBRO, OURO2, AZUL if i % 4 else OURO, OURO, [OURO, AZUL][i % 2], [OURO2, COBRE][i % 2], [OURO2, COBRE][i % 2], OURO2][j], n, x, z)
for s in (-1, 1): meia(b, s*1.85, .45, 3.4)
duna(b, -2.6, .8, 1.5, .6, .4); duna(b, 2.7, .75, 1.5, .55, .34)

# ---------- Galeria das Lanças ----------
b = peca('placa')                         # placa de cobre com nove furos
casco(b, [A(x*q, y, z*q) for x in (-1.12, 1.12) for z in (-1.12, 1.12) for y, q in ((-.05, 1), (.02, 1), (.05, .97))], lambda m, n, p: COBRE3)
for i in range(3):
    for j in range(3):
        x, z = -.7+.7*i, -.7+.7*j; t = sorte.uniform(.9, 1.08); casco(b, [A(x+u*.33*q, y, z+w*.33*q) for u in (-1, 1) for w in (-1, 1) for y, q in ((.03, 1), (.07, 1), (.095, .92))], lambda m, n, p: (COBRE2 if n[1] > .8 else COBRE)*t)
        forma(b, disco(.18, 12), (x, .102, z), (0, 0, 1), (1, 0, 0), COBRE3*.8); forma(b, disco(.145, 12), (x, .108, z), (0, 0, 1), (1, 0, 0), rgb(0x160b10))
        for u in (-1, 1):
            for w in (-1, 1): forma(b, disco(.028, 5), (x+u*.255, .104, z+w*.255), (0, 0, 1), (1, 0, 0), OURO2*.9)
b = peca('lancas')                        # as nove lanças, prontas para subir. y = 0 é a placa
for i in range(3):
    for j in range(3):
        x, z = -.7+.7*i, -.7+.7*j; b.tubo([(x, -.1, z), (x, 1.25, z)], [.045, .045], np.array([COBRE, OURO]), 'r', 6); b.tubo([(x, 1.18, z), (x, 1.25, z), (x, 1.33, z)], [.07, .085, .06], OURO, 'r', 6); b.tubo([(x, 1.3, z), (x, 1.45, z), (x, 1.95, z)], [.05, .125, .006], np.array([OURO, OURO2, rgb(0xffe8b0)]), 'r', 4)
b = peca('estatua')                       # guarda de pedra com cabeça de crocodilo e lança dourada
laje(b, 0, -.1, 0, 1.6, .5, 1.45, solta=.03); laje(b, 0, .38, 0, 1.3, .3, 1.15, solta=.03)
V = Volume((-1.0, .5, -.7), (1.0, 4.3, 1.35), .05); e, c = V.elipse, V.capsula
V.junta(c((.23, .72, .02), (.24, 1.55, 0), .15, .2, 's'), .04).junta(e((.23, .75, .17), (.16, .1, .3), 's'), .05).junta(c((0, 1.55, 0), (0, 2.1, 0), .46, .34), .08).junta(e((0, 2.75, .02), (.52, .5, .32)), .15).junta(e((.55, 2.98, 0), (.24, .22, .24), 's'), .08).junta(c((.63, 2.9, .02), (.66, 2.35, .1), .16, .13, 's'), .05).junta(c((.66, 2.35, .1), (.6, 2.2, .52), .13, .1, 's'), .05).junta(e((.6, 2.2, .56), (.13, .13, .13), 's'), .03)
V.junta(c((0, 3.1, 0), (0, 3.4, .05), .22, .24), .08).junta(e((0, 3.62, .08), (.32, .28, .34)), .08).junta(c((0, 3.58, .25), (0, 3.45, 1.02), .24, .13), .08).junta(e((.17, 3.84, .22), (.08, .09, .12), 's'), .04).corta(c((-.4, 3.46, 1.1), (-.4, 3.5, .35), .03, .03), .01).corta(c((.2, 3.46, 1.0), (.26, 3.5, .35), .035, .03, 's'), .02)
pedra = lambda p, n: mistura(mistura(LAJE3, LAJE, np.clip(.5+.4*n[:, 2]+.25*n[:, 1]-.15*n[:, 0], 0, 1)[:, None]), LAJE2, np.clip(n[:, 1]*.9+n[:, 2]*.25-.2, 0, 1)[:, None])
sobe(b, V, 2200, pedra, 6)
torno(b, [(.5, 3.18), (.62, 3.05), (.6, 2.96)], lambda i, j, a, y: [OURO, OURO2, OURO][j], 14, tampa=False); torno(b, [(.42, 2.02), (.43, 2.16)], lambda i, j, a, y: OURO, 14, tampa=False); forma(b, [(-.14, 0), (.14, 0), (.18, 1.0), (-.18, 1.0)], (0, 1.1, .47), (1, 0, 0), (0, 1, 0), OURO*.9)
for s in (-1, 1): b.esfera((s*.17, 3.88, .3), .05, OURO2, 'r', 6)
b.tubo([(.6, .65, .62), (.6, 4.1, .62)], [.055, .05], OURO, 'r', 6); b.tubo([(.6, 4.0, .62), (.6, 4.1, .62), (.6, 4.2, .62)], [.09, .12, .07], OURO3, 'r', 6); b.tubo([(.6, 4.15, .62), (.6, 4.4, .62), (.6, 5.05, .62)], [.05, .16, .006], np.array([OURO, OURO2, rgb(0xffe2a0)]), 'r', 4)

# ---------- Câmara dos Sarcófagos ----------
SARC = [(-.36, 0), (.36, 0), (.42, .25), (.5, 1.0), (.62, 1.75), (.56, 1.98), (.36, 2.12), (.4, 2.5), (.26, 2.8), (0, 2.9), (-.26, 2.8), (-.4, 2.5), (-.36, 2.12), (-.56, 1.98), (-.62, 1.75), (-.5, 1.0), (-.42, .25)]
def prisma(b, P, z0, z1, cor, frente=None, k=1):
    n = len(P); c = A(sum(p[0] for p in P)/n, 0, 0)
    for i in range(n):
        (x0, y0), (x1, y1) = P[i], P[(i+1) % n]; nn = uni(A(y1-y0, x0-x1, 0)); b.poe([(x0, y0, z0), (x1, y1, z0), (x1*k, y0+(y1-y0) if k == 1 else y1, z1), (x0*k, y0, z1)], [(0, 1, 2, 3)], np.clip(cor*(1+.25*nn[1]-.12*nn[0]), 0, 1), 'r')
    forma(b, [(x*k, y) for x, y in P], (0, 0, z1), (1, 0, 0), (0, 1, 0), cor if frente is None else frente)
def sarcofago(b):
    prisma(b, SARC, -.4, .1, OURO3*1.15); prisma(b, [(x*.93, .06+y*.965) for x, y in SARC], .1, .24, OURO)
    V = Volume((-.7, .05, -.1), (.7, 2.95, .85), .04); e, c = V.elipse, V.capsula
    V.junta(e((0, 1.35, .2), (.47, .75, .24)), .1).junta(c((0, .3, .22), (0, 1.2, .24), .26, .4), .12).junta(e((0, .18, .4), (.27, .13, .2)), .06).junta(e((0, 2.42, .3), (.24, .3, .24)), .04).junta(e((0, 2.4, .5), (.05, .09, .07)), .03).junta(c((.42, 1.7, .32), (-.12, 1.42, .48), .11, .09, 's'), .04).junta(e((.3, 2.3, .22), (.15, .42, .17), 's'), .05).junta(e((0, 2.68, .22), (.36, .18, .24)), .06)
    def cor(p, n):
        ouro = mistura(mistura(OURO3, OURO, np.clip(.45+.5*n[:, 2]+.2*n[:, 1], 0, 1)[:, None]), OURO2, np.clip(n[:, 1]*.7+n[:, 2]*.6-.35, 0, 1)[:, None])
        touca = (p[:, 1] > 1.92) & ((np.abs(p[:, 0]) > .2) | (p[:, 1] > 2.6)); lista = np.floor(p[:, 1]*9).astype(int) % 2 == 0; r = np.where((touca & lista)[:, None], AZUL*1.05, ouro); faixa = (p[:, 1] < 1.2) & (np.floor(p[:, 1]*5.2).astype(int) % 2 == 0) & (p[:, 1] > .35); return np.where(faixa[:, None], ouro*A(.8, .62, .5), r)
    sobe(b, V, 1900, cor, 8)
    for s in (-1, 1): b.esfera((s*.095, 2.45, .5), (.045, .025, .03), BREU, 'r', 6)
b = peca('sarcofago'); laje(b, 0, -.1, 0, 1.4, .25, 1.1); sarcofago(b); [None for _ in ()]
b = peca('sarcofago_aberto')              # vazio, encostado de lado: fundo escuro e a borda dourada
n = len(SARC); dentro = [(x*.76, .14+y*.9) for x, y in SARC]; prisma(b, SARC, -.4, -.3, OURO3)
for i in range(n):
    j = (i+1) % n; a0, a1, d0, d1 = SARC[i], SARC[j], dentro[i], dentro[j]; b.poe([(*a0, .25), (*a1, .25), (*d1, .25), (*d0, .25)], [(0, 1, 2, 3)], OURO2 if i % 2 else OURO, 'r'); b.poe([(*a0, -.4), (*a1, -.4), (*a1, .25), (*a0, .25)], [(0, 1, 2, 3)], OURO*(.8 if a0[0] < 0 else .62), 'r'); b.poe([(*d0, .25), (*d1, .25), (*d1, -.28), (*d0, -.28)], [(0, 1, 2, 3)], COBRE3*1.1, 'r')
forma(b, dentro, (0, 0, -.27), (1, 0, 0), (0, 1, 0), rgb(0x2a1618))
b = peca('tesouro')
def moedas(b, n, R, h):
    for i in range(n):
        a, q = sorte.uniform(0, TAU), sorte.random()**.6; y = h*(1-q)*sorte.uniform(.5, 1); r = .12; d = uni(A(sorte.normal(0, .35), 1, sorte.normal(0, .35))); u = uni(np.cross(d, (0, 0, 1))); w = np.cross(u, d); o = A(R*q*np.cos(a), y+.03, R*q*.75*np.sin(a)); forma(b, disco(r, 8), o, u, -w if np.cross(u, w)@A(0, 1, 0) < 0 else w, [OURO, OURO2, rgb(0xe0a848)][i % 3])
torno(b, [(.85, 0), (.55, .22), (.2, .36)], lambda i, j, a, y: [OURO3, OURO, OURO][j]*(1+.12*(i % 2)), 11); moedas(b, 46, 1.05, .36)
torno(b, [(.12, .3), (.05, .42), (.06, .5), (.2, .66), (.22, .8), (.16, .8)], lambda i, j, a, y: [OURO, OURO3, OURO2, OURO, OURO2, OURO3][j], 9, .15, -.1)
for x, z, c in ((-.4, .3, 0xa23a2a), (.5, .35, 0x3b63a8), (.05, .55, 0x2f8a6a)): b.esfera((x, .2, z), .085, rgb(c), 'r', 5)
b = peca('moedas'); moedas(b, 26, .9, .06)

# ---------- Santuário de Sekhet ----------
def trono(b, quebra):
    for i in range(5): laje(b, 0, -.1, .55+.42*(4-i)-.0, 3.4, .24*(i+1)+.1, .46, solta=.02)
    for s in (-1, 1): laje(b, s*1.95, -.1, 1.1, .55, 1.0, 2.6, solta=.05); laje(b, s*2.6, -.1, .4, .9, .75, 1.2, s*.2, solta=.08); laje(b, s*2.3, -.1, -.6, 1.0, 1.25, 1.4, solta=.05)
    laje(b, 0, -.1, -.9, 4.2, 1.35, 2.0, solta=.03)
    y = 1.22
    for s in (-1, 1): laje(b, s*1.05, y, -.75, .5, 1.05, 1.3, solta=.04); laje(b, s*1.05, y+1.02, -.72, .62, .2, 1.45, solta=.03); laje(b, s*1.05, y+1.0, -1.35, .55, .8, .4, solta=.05)
    laje(b, 0, y, -.8, 1.6, .55, 1.2, solta=.02); laje(b, 0, y, -1.45, 2.0, 2.0, .5, solta=.03)
    laje(b, 0, y-.1, -2.2, 4.4, 5.6, .9, cor=LAJE*.62, solta=.03)
    for s in (-1, 1):
        for k in range(2): laje(b, s*(1.75+.42*k), y-.1, -1.72+.1*k, .32, 5.5, .4, cor=[COBRE3*1.25, LAJE*.8][k], solta=.02)
    # Disco do sol atrás do encosto, em gomos de pedra.
    o = A(0, y+2.65, -1.55)
    for i in range(18):
        a0, a1 = TAU*i/18+.012, TAU*(i+1)/18-.012; am = (a0+a1)/2
        if quebra and i in (1, 2): continue
        sai = A(np.cos(am), np.sin(am), 0)*(.16 if quebra and i in (0, 3) else 0); casco(b, [o+sai+A(r*np.cos(a), r*np.sin(a), z) for r in (.92, 1.6) for a in (a0, a1) for z in (-.15, .15)], lambda m, n, p: (LAJE2 if n[2] > .5 else LAJE)*(.92 if i % 2 else 1.04)*(1-.3*max(0, -n[1])))
    torno(b, [(.95, -.12), (.95, .1), (.86, .14), (.8, .1), (.78, .14)], lambda i, j, a, y: [COBRE3, OURO3*1.2, OURO, COBRE3, COBRE2][j]*1.05, 22, eixo=lambda p: o+A(p[0], p[2], p[1]))
    racha = [(.45, 1.55), (.12, .8), (.3, .45), (-.12, -.05), (.1, -.5), (-.05, -.95), (.12, -1.6), (.2, -1.6), (.04, -.95), (.24, -.45), (-.0, -.02), (.46, .5), (.26, .82), (.68, 1.5)]
    if quebra: forma(b, racha, o+A(0, 0, .17), (1, 0, 0), (0, 1, 0), BREU); forma(b, [(x*.8, y_*.5) for x, y_ in racha], (0, y+.35, -.19), (1, 0, 0), (0, 1, 0), BREU)
    if quebra:
        for x, z, w in ((-1.6, 2.6, .6), (1.3, 2.9, .5), (2.4, 1.9, .55), (-.6, 1.5, .4)): laje(b, x, -.05 if z > 2.5 else .4, z, w, w*.6, w*.8, x)
    duna(b, -2.9, .6, 1.4, .8, .55); duna(b, 2.9, .5, 1.3, .8, .5, -.35)
b = peca('trono'); trono(b, False)
b = peca('trono_quebrado'); trono(b, True)
b = peca('fundo')                         # o deserto visto pela saída: areia clara e colunas ao longe
casco(b, [A(x, y, z) for x in (-2.6, 2.6) for y in (-.1, 3.2) for z in (-3.0, -2.9)], lambda m, n, p: mistura(rgb(0xf0a860), rgb(0xf7cf90), p[1]/3.2))
for x, h, z in ((-1.1, 1.5, -2.5), (-.5, 1.0, -2.6), (.4, 1.2, -2.6), (1.1, 1.7, -2.4)): laje(b, x, 0, z, .32, h, .3, cor=rgb(0xb87850)); laje(b, x, h, z, .44, .14, .4, cor=rgb(0xb87850))
duna(b, -.8, -2.1, 1.6, .5, .4); duna(b, 1.0, -2.0, 1.6, .5, .3)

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
exporta(AQUI/'deserto.glb')
if 'fotos' in sys.argv:
    pasta = sys.argv[-1]; esc = {}
    for nome in pecas:
        v = np.concatenate([np.concatenate(L[0]) for L in pecas[nome].camadas.values() if L[0]]); esc[nome] = (np.ptp(v, 0).max()*1.15, v.min(0)/2+v.max(0)/2)
    for nome, (e, m) in esc.items():
        for ob in bpy.data.objects: ob.hide_render = ob.type == 'MESH' and ob.name.replace('_luz', '') != nome
        fotografa(f'{pasta}/des', [(nome, (m[0]+3, m[1]+9, m[2]+12), m, e)], 300); bpy.data.objects.remove(bpy.context.scene.camera)
    folha(f'{pasta}/des', list(esc), 8)
