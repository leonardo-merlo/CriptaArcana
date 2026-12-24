"""Escultura dos heróis no Blender 4.2: argila (volumes fundidos), placas chanfradas, mechas e sombra pintada.

Tudo em metros no espaço do jogo: x para o lado, y para cima, z para a frente. A conversão fica em exporta().
Cada forma é fechada, então a direção das faces é acertada pelo próprio Blender.
"""
import math, random, sys
from pathlib import Path
import bpy, bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

random.seed(11)
PECAS = {}      # nome -> dict(origem, partes)
atual = None

def peca(nome, origem=(0, 0, 0)):
    """As formas seguintes entram nesta peça. A origem é o ponto de giro."""
    global atual
    atual = PECAS.setdefault(nome, dict(origem=np.array(origem, float), partes=[]))

def rgb(c, k=1.0):
    if isinstance(c, (tuple, list, np.ndarray)): return np.clip(np.array(c, float)*k, 0, 1)
    return np.clip(np.array([c >> 16 & 255, c >> 8 & 255, c & 255])/255*k, 0, 1)

class Lista(list): pass   # marca as partes com luz macia

def junta(v, f, c, m=None, macio=False):
    """v pontos, f faces, c cor única, por face (lista) ou função do ponto. m move os pontos antes de guardar."""
    v = np.asarray(v, float)
    if m: v = np.array([m(p) for p in v])
    g = Lista if macio else list; atual['partes'].append((v, g(tuple(int(i) for i in q) for q in f), c))

def espelha(faz):
    """Repete as formas criadas por faz() no outro lado."""
    n = len(atual['partes']); faz()
    for v, f, c in atual['partes'][n:]:
        w = v.copy(); w[:, 0] *= -1; atual['partes'].append((w, f, c))

# ---------- argila ----------
class Argila:
    """Soma e subtrai volumes com emenda suave, extrai a superfície e simplifica em planos."""
    def __init__(s): s.ops = []
    def elipse(s, c, r, k=.03, tira=False, giro=0):
        s.ops.append(('e', np.array(c, float), np.array(r, float), k, tira, giro)); return s
    def capsula(s, a, b, ra, rb=None, k=.02, tira=False):
        s.ops.append(('c', np.array(a, float), np.array(b, float), k, tira, (ra, ra if rb is None else rb))); return s
    def dois(s, tipo, a, b, *r, **o):
        for q in (1, -1): getattr(s, tipo)((a[0]*q, *a[1:]), (b[0]*q, *b[1:]) if tipo == 'capsula' else b, *r, **o)
        return s
    def campo(s, P):
        D = np.full(len(P), 9.0)
        for t, a, b, k, tira, x in s.ops:
            if t == 'e':
                q = P-a
                if x:
                    co, si = math.cos(x), math.sin(x); q = np.stack([q[:, 0]*co+q[:, 1]*si, -q[:, 0]*si+q[:, 1]*co, q[:, 2]], 1)
                k0 = np.linalg.norm(q/b, axis=1); k1 = np.linalg.norm(q/(b*b), axis=1)+1e-9
                d = np.where(k0 < 1e-6, -b.min(), k0*(k0-1)/k1)
            else:
                ab = b-a; h = np.clip(((P-a)@ab)/(ab@ab+1e-12), 0, 1)
                d = np.linalg.norm(P-a-h[:, None]*ab, axis=1)-(x[0]+(x[1]-x[0])*h)
            if tira:
                h = np.clip(.5-.5*(D+d)/k, 0, 1); D = D*(1-h)-d*h+k*h*(1-h)
            else:
                h = np.clip(.5+.5*(d-D)/k, 0, 1); D = d*(1-h)+D*h-k*h*(1-h)
        return D
    def malha(s, lo, hi, h=.006, faces=1200, cor=0xFFFFFF, detalhe=None, alisa=2):
        lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi-lo)/h).astype(int)+1
        ax = [lo[i]+h*np.arange(n[i]) for i in range(3)]
        X = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
        D = np.concatenate([s.campo(q) for q in np.array_split(X, max(1, len(X)//200000))]).reshape(n)
        soma = np.zeros((*(n-1), 3)); conta = np.zeros(n-1)
        cantos = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
        def bloco(o): return D[o[0]:n[0]-1+o[0], o[1]:n[1]-1+o[1], o[2]:n[2]-1+o[2]]
        for a in cantos:
            for e in range(3):
                if a[e]: continue
                b = list(a); b[e] = 1; da, db = bloco(a), bloco(b); m = (da < 0) != (db < 0)
                t = np.where(m, da/np.where(m, da-db, 1), 0)
                for q in range(3): soma[..., q] += m*(a[q]+(t if q == e else 0))
                conta += m
        vivo = conta > 0; ident = np.full(n-1, -1); ident[vivo] = np.arange(vivo.sum())
        V = lo+h*(np.argwhere(vivo)+soma[vivo]/conta[vivo][:, None]); F = []
        for e in range(3):
            u, w = (e+1) % 3, (e+2) % 3; s0 = [slice(None)]*3; s1 = [slice(None)]*3; s0[e] = slice(0, -1); s1[e] = slice(1, None)
            m = (D[tuple(s0)] < 0) != (D[tuple(s1)] < 0); I = np.argwhere(m); I = I[(I[:, u] > 0) & (I[:, w] > 0) & (I[:, u] < n[u]-1) & (I[:, w] < n[w]-1)]
            q = []
            for du, dw in ((1, 1), (0, 1), (0, 0), (1, 0)):
                J = I.copy(); J[:, u] -= du; J[:, w] -= dw; q.append(ident[J[:, 0], J[:, 1], J[:, 2]])
            F.append(np.stack(q, 1))
        F = np.concatenate(F); F = F[(F >= 0).all(1)]
        me = bpy.data.meshes.new('t'); me.from_pydata(V.tolist(), [], F.tolist()); ob = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(ob)
        if alisa:
            q = ob.modifiers.new('s', 'SMOOTH'); q.iterations = alisa; q.factor = .5
        q = ob.modifiers.new('t', 'TRIANGULATE')
        if detalhe:
            g = ob.vertex_groups.new(name='d')
            for i, p in enumerate(V): g.add([i], float(detalhe(p))*.8, 'REPLACE')
        q = ob.modifiers.new('d', 'DECIMATE'); q.ratio = min(1, faces/(2*len(F)))
        if detalhe: q.vertex_group = 'd'; q.invert_vertex_group = True; q.vertex_group_factor = 1
        for _ in range(8):   # o peso do detalhe segura faces: aperta até caber no limite
            r = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m = len(r.polygons)
            if m <= faces*1.06: break
            q.ratio *= max(.3, faces/m); bpy.context.view_layer.update()
        r = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        v = np.array([p.co[:] for p in r.vertices]); f = [tuple(p.vertices) for p in r.polygons]
        bpy.data.objects.remove(ob); junta(v, f, cor, macio=True)
        return s
    def frente(s, x, y, z0=.4):
        """Profundidade da superfície vista de frente em (x, y)."""
        z = np.linspace(z0, -z0, 1600); d = s.campo(np.stack([np.full(1600, x), np.full(1600, y), z], 1)); return float(z[np.argmax(d < 0)])

# ---------- placas ----------
def recuo(P, d):
    """Contorno recuado para dentro em d metros."""
    P = np.asarray(P, float); n = len(P); area = sum(P[i][0]*P[(i+1) % n][1]-P[(i+1) % n][0]*P[i][1] for i in range(n))
    s = 1 if area > 0 else -1; R = []
    for i in range(n):
        a, b, c = P[i-1], P[i], P[(i+1) % n]; e = (b-a)/(np.linalg.norm(b-a)+1e-9); g = (c-b)/(np.linalg.norm(c-b)+1e-9)
        m = np.array([-e[1]-g[1], e[0]+g[0]])*s; m /= np.linalg.norm(m)+1e-9; k = max(.5, abs(m@(np.array([-e[1], e[0]])*s)))
        R.append(b+m*d/k)
    return np.array(R)

def fino(P, passo):
    """Divide os lados longos para a placa acompanhar a curva do corpo."""
    R = []
    for a, b in zip(P, list(P[1:])+[P[0]]):
        a, b = np.array(a, float), np.array(b, float); k = max(1, round(np.linalg.norm(b-a)/passo)); R += [a+(b-a)*i/k for i in range(k)]
    return np.array(R)

def chapa(cont, f, cor, borda=None, larg=.022, esp=.022, bojo=.01, passo=.09, centro=None):
    """Placa grossa com friso chanfrado. f(u,v,d) leva o contorno plano para o corpo, d metros para fora."""
    B = rgb(cor if borda is None else borda); C = rgb(cor); P = fino(cont, passo); n = len(P); V, F, K = [], [], []
    c = np.mean(P, 0) if centro is None else np.array(centro, float)
    def anel(Q, d): V.extend(f(u, v, d) for u, v in Q); return len(V)-n
    def liga(a, b, k):
        for i in range(n): j = (i+1) % n; F.append((a+i, a+j, b+j, b+i)); K.append(k(i) if callable(k) else k)
    if borda is None: niveis = [(0, 0, None), (0, esp*.6, B*.72), (larg*.45, esp, np.clip(B*1.3+.05, 0, 1))]
    else: niveis = [(0, 0, None), (0, esp*.65, B*.6), (larg*.28, esp, np.clip(B*1.25+.06, 0, 1)), (larg*.78, esp, B), (larg, esp*.45, B*.5)]
    r = [anel(recuo(P, a) if a else P, d) for a, d, _ in niveis]
    for a, b, (_, _, k) in zip(r, r[1:], niveis[1:]): liga(a, b, k)
    d0 = niveis[-1][1]; Q = recuo(P, niveis[-1][0]); m = anel(c+(Q-c)*.5, d0+bojo*.8)
    tom = [1+.1*math.sin(i*2.4)+.12*np.sign(Q[i][1]-c[1]) for i in range(n)]
    liga(r[-1], m, lambda i: np.clip(C*tom[i], 0, 1)); V.append(f(*c, d0+bojo)); q = len(V)-1
    for i in range(n): F.append((m+i, m+(i+1) % n, q)); K.append(np.clip(C*(tom[i]*.5+.58), 0, 1))
    V.append(f(*c, 0)); q = len(V)-1
    for i in range(n): F.append((r[0]+(i+1) % n, r[0]+i, q)); K.append(C*.45)
    junta(V, F, K)

def volta(raio, eixo=(0, 0)):
    """Superfície em torno do corpo. u = arco em radianos a partir da frente, v = altura, raio(v) = (rx, rz)."""
    def f(u, v, d):
        rx, rz = raio(v); return (eixo[0]+(rx+d)*math.sin(u), v, eixo[1]+(rz+d)*math.cos(u))
    return f

def perfil(*linhas):
    """Raios por altura, interpolados. linhas = (y, rx, rz)."""
    L = np.array(sorted(linhas), float)
    return lambda y: (float(np.interp(y, L[:, 0], L[:, 1])), float(np.interp(y, L[:, 0], L[:, 2])))

def torneado(cor, linhas, n=12, giro=.5, m=None, quina=2.0, varia=.05):
    """Anéis empilhados: (x, y, z, rx, rz[, tom]). quina>2 deixa a seção mais quadrada."""
    V, F, K = [], [], []; C = rgb(cor)
    for k, L in enumerate(linhas):
        x, y, z, rx, rz = L[:5]; tom = L[5] if len(L) > 5 else 1
        for i in range(n):
            a = math.tau*(i+giro)/n; co, si = math.cos(a), math.sin(a); e = (abs(co)**quina+abs(si)**quina)**(-1/quina)
            V.append((x+rx*co*e, y, z+rz*si*e))
        if k:
            b = k*n
            for i in range(n):
                j = (i+1) % n; F.append((b-n+i, b-n+j, b+j, b+i)); K.append(np.clip(C*tom*(1+varia*math.sin(i*2.7+k*1.9)), 0, 1))
    F += [tuple(range(n-1, -1, -1)), tuple(range(len(V)-n, len(V)))]; K += [C*.7, np.clip(C*1.05, 0, 1)]; junta(V, F, K, m)

def cinta(cor, y, r, alt, esp=.012, n=16, eixo=(0, 0, 0), chanfro=.3, m=None):
    """Aro chanfrado em volta de um eixo vertical. r=(rx, rz)."""
    c = alt*chanfro; x, _, z = eixo; q = lambda h, d, t: (x, y+h, z, r[0]+d, r[1]+d, t)
    torneado(cor, [q(0, 0, .7), q(0, esp*.6, .7), q(c, esp, .8), q(alt-c, esp, 1), q(alt, esp*.6, 1.3), q(alt, 0, 1)], n, m=m)

# ---------- mechas, tubos e pelo ----------
def curva(P, n):
    """Pontos igualmente divididos em uma curva suave que passa por P."""
    P = np.array(P, float); Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); R = []
    for i in range(n):
        t = i/(n-1)*(len(P)-1); k = min(int(t), len(P)-2); t -= k; a, b, c, d = Q[k:k+4]
        R.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(R)

SECAO = [(-1, 0), (-.55, .75), (.05, 1), (.62, .68), (1, 0), (.1, -.7)]
def mecha(P, larg, alto, frente, cor, n=6, ponta=(0, 1), secao=SECAO, luz=.16, m=None):
    """Mecha facetada com quina no meio. larg e alto são listas ao longo da curva, frente é para onde a quina aponta."""
    C = curva(P, n); W = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(larg)), larg); H = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(alto)), alto)
    V, F, K = [], [], []; s = len(secao); B = rgb(cor); T = np.gradient(C, axis=0); g = np.array(frente, float)
    for i in range(n):
        t = T[i]/(np.linalg.norm(T[i])+1e-9); q = g-t*(g@t); q /= np.linalg.norm(q)+1e-9; l = np.cross(t, q)
        for a, b in secao: V.append(C[i]+l*a*W[i]+q*b*H[i])
        if i:
            for k in range(s):
                j = (k+1) % s; o = i*s; F.append((o-s+k, o-s+j, o+j, o+k))
                K.append(np.clip(B*(1+luz*(1, .9, .1, -.7, -1.7, -1.7)[k % 6]+random.uniform(-.05, .05)), 0, 1))
    F += [tuple(range(s-1, -1, -1)), tuple(range((n-1)*s, n*s))]; K += [B*.8, B]; junta(V, F, K, m)

def tubo(cor, P, raios, n=8, passos=9, tons=None, achata=1, frente=(0, 0, 1)):
    a = [(math.cos(math.tau*i/n), math.sin(math.tau*i/n)*achata) for i in range(n)]
    C = curva(P, passos); R = np.interp(np.linspace(0, 1, passos), np.linspace(0, 1, len(raios)), raios); T = np.gradient(C, axis=0); g = np.array(frente, float); V, F, K = [], [], []; B = rgb(cor)
    for i in range(passos):
        t = T[i]/np.linalg.norm(T[i]); q = g-t*(g@t); q /= np.linalg.norm(q)+1e-9; l = np.cross(t, q)
        for x, y in a: V.append(C[i]+(l*x+q*y)*R[i])
        if i:
            for k in range(n):
                j = (k+1) % n; o = i*n; F.append((o-n+k, o-n+j, o+j, o+k)); K.append(np.clip(B*((tons(i/(passos-1)) if tons else 1)+random.uniform(-.07, .07)), 0, 1))
    F += [tuple(range(n-1, -1, -1)), tuple(range((passos-1)*n, passos*n))]; K += [B, B]; junta(V, F, K)

def caixa(cor, c, r, chanfro=.25, giro=None, luz=1.3):
    """Bloco com todas as quinas chanfradas."""
    c, r = np.array(c, float), np.array(r, float); k = min(r)*chanfro; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2)
    for v in bm.verts: v.co = Vector((v.co.x*r[0], v.co.y*r[1], v.co.z*r[2]))
    n0 = {f for f in bm.faces}
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=k, segments=1, affect='EDGES'); bm.verts.index_update(); B = rgb(cor)
    V = np.array([v.co[:] for v in bm.verts]); F, K = [], []
    for f in bm.faces: F.append(tuple(v.index for v in f.verts)); a = sorted(map(abs, f.normal)); K.append(B if a[-1] > .99 else np.clip(B*luz, 0, 1))
    bm.free()
    if giro:
        for e, a in enumerate(giro):
            if a:
                i, j = (1, 2) if e == 0 else (2, 0) if e == 1 else (0, 1); co, si = math.cos(a), math.sin(a); p, q = V[:, i].copy(), V[:, j].copy(); V[:, i], V[:, j] = p*co-q*si, p*si+q*co
    junta(V+c, F, K)

def lamina(f, nu, nv, cor, esp=.012, fora=1):
    """Folha fechada de pano. f(u,v) com u e v de 0 a 1, cor(u,v) por célula."""
    G = np.array([[f(i/nu, j/nv) for j in range(nv+1)] for i in range(nu+1)], float); N = np.zeros_like(G)
    du = np.gradient(G, axis=0); dv = np.gradient(G, axis=1); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=2, keepdims=True)+1e-9
    V = np.concatenate([(G+N*esp*.5).reshape(-1, 3), (G-N*esp*.5).reshape(-1, 3)]); m = (nu+1)*(nv+1); F, K = [], []; I = lambda i, j: i*(nv+1)+j
    for i in range(nu):
        for j in range(nv):
            q = (I(i, j), I(i+1, j), I(i+1, j+1), I(i, j+1)); c = rgb(cor((i+.5)/nu, (j+.5)/nv))
            # Cada célula vira dois planos, como tecido dobrado.
            for t in ((0, 1, 2), (0, 2, 3)) if (i+j) % 2 else ((0, 1, 3), (1, 2, 3)):
                F.append(tuple(q[k] for k in t)); K.append(np.clip(c*(1+.06*math.sin(i*3.1+j*1.7+t[1])), 0, 1)); F.append(tuple(q[k]+m for k in reversed(t))); K.append(c*.85)
    borda = [I(i, 0) for i in range(nu)]+[I(nu, j) for j in range(nv)]+[I(i, nv) for i in range(nu, 0, -1)]+[I(0, j) for j in range(nv, 0, -1)]
    for a, b in zip(borda, borda[1:]+borda[:1]): F.append((a, b, b+m, a+m)); K.append(rgb(cor(0, 0)))
    junta(V, F, K)

# ---------- saída ----------
def pinta(raios=22, alcance=.16):
    """Sombra de contato, luz de cima e bordas claras gravadas na cor dos vértices."""
    objs = {}
    for nome, p in PECAS.items():
        bm = bmesh.new(); cor = bm.loops.layers.color.new('Color'); base = bm.faces.layers.int.new('q'); lista = []
        for v, f, c in p['partes']:
            vs = [bm.verts.new((x, -z, y)) for x, y, z in v]
            for i, q in enumerate(f):
                try: r = bm.faces.new([vs[k] for k in q])
                except ValueError: continue
                r.smooth = isinstance(f, Lista); r[base] = len(lista); lista.append(c if callable(c) else c[i] if isinstance(c, list) else rgb(c))
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); objs[nome] = (bm, cor, base, lista)
    V, F = [], []
    mundo = {}
    for nome, (bm, *_) in objs.items():
        # Braços e capa se movem: só o corpo fixo sombreia os outros.
        ox, oy, oz = PECAS[nome]['origem']; bm.verts.index_update(); mundo[nome] = Vector((ox, -oz, oy)); o = len(V)
        if nome in ('coat', 'head'):
            V += [v.co+mundo[nome] for v in bm.verts]; F += [[v.index+o for v in f.verts] for f in bm.faces]
    fixo = BVHTree.FromPolygons(V, F) if F else None
    amostras = []
    for i in range(raios):
        z = (i+.5)/raios; a = i*2.399963; r = math.sqrt(1-z*z); amostras.append(Vector((r*math.cos(a), r*math.sin(a), z)))
    for nome, (bm, cor, base, lista) in objs.items():
        proprio = None if nome in ('coat', 'head') else BVHTree.FromBMesh(bm); O = mundo[nome]
        for f in bm.faces:
            n = f.normal.copy(); q = n.to_track_quat('Z', 'Y'); c0 = f.calc_center_median(); C = lista[f[base]]
            for l in f.loops:
                p = l.vert.co.lerp(c0, .12)+n*.002; livre = 0
                for a in amostras:
                    d = q@a; h = proprio.ray_cast(p, d, alcance) if proprio else fixo.ray_cast(p+O, d, alcance)
                    livre += 1 if h[0] is None else (h[3]/alcance)*.7
                ao = livre/raios; x = np.array(C((l.vert.co.x, l.vert.co.z, -l.vert.co.y)) if callable(C) else C, float)
                if nome.endswith('_luz'): ao = 1   # peça que emite luz não recebe sombra
                k = (.34+.66*ao**1.25)*(1+.16*n.z-.05*n.y*-1)
                # A sombra puxa para o azul-arroxeado, a luz para o quente, como nas pranchas.
                y = x*k*(np.array([.93, .95, 1.08])*(1-ao)+np.array([1.02, 1, .97])*ao)
                l[cor] = (*np.clip(y, 0, 1), 1)
    return objs

def exporta(destino):
    objs = pinta(); total = 0
    for nome, (bm, *_) in objs.items():
        me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=math.radians(38)); ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
        x, y, z = PECAS[nome]['origem']; ob.location = (x, -z, y); me.color_attributes.active_color = me.color_attributes['Color']; total += len(me.polygons); print('  ', nome, len(me.polygons))
    print('triângulos', total)
    bpy.ops.export_scene.gltf(filepath=str(destino), export_format='GLB', export_materials='NONE', export_active_vertex_color_when_no_material=True)

def friso(cor, P, N, larg=.03, esp=.014, fecha=True, lado=None):
    """Filete chanfrado que corre por uma linha P. N aponta para fora do corpo em cada ponto."""
    P, N = np.array(P, float), np.array(N, float); n = len(P); V, F, K = [], [], []; B = rgb(cor)
    T = (np.roll(P, -1, 0)-np.roll(P, 1, 0)) if fecha else np.gradient(P, axis=0)
    for p, q, t in zip(P, N, T):
        t /= np.linalg.norm(t)+1e-9; q = q-t*(q@t); q /= np.linalg.norm(q)+1e-9; l = np.cross(t, q)
        for a, b in ((-.5, -.3), (-.5, .55), (-.28, 1), (.28, 1), (.5, .55), (.5, -.3)): V.append(p+l*a*larg+q*b*esp)
    tons = (.7, 1.3, 1, .85, .65, .5)
    for i in range(n if fecha else n-1):
        j = (i+1) % n
        for k in range(6): h = (k+1) % 6; F.append((i*6+k, i*6+h, j*6+h, j*6+k)); K.append(np.clip(B*tons[k]*(1+.06*math.sin(i*2.3)), 0, 1))
    if not fecha: F += [(5, 4, 3, 2, 1, 0), tuple(range((n-1)*6, n*6))]; K += [B, B]
    junta(V, F, K)

def olho(c, r, iris, alvo=(0, 0), raio_iris=.5):
    """Globo com pupila, íris e branco em volume. alvo desloca o olhar."""
    A = [(0, 0x0B0D14), (.2, 0x0B0D14), (raio_iris, iris), (raio_iris+.1, 0x1B2A44), (1.0, 0xF3E9DC), (1.5, 0xD9C6B8)]; n = 10; V, F, K = [], [], []
    for a, _ in A[1:]:
        for i in range(n):
            t = math.tau*i/n; d = np.array([math.sin(a)*math.cos(t)+alvo[0], math.sin(a)*math.sin(t)+alvo[1], math.cos(a)]); V.append(np.array(c)+d/np.linalg.norm(d)*r)
    F.append(tuple(range(n))); K.append(rgb(A[1][1]))
    for k in range(1, len(A)-1):
        for i in range(n): j = (i+1) % n; F.append(((k-1)*n+i, (k-1)*n+j, k*n+j, k*n+i)); K.append(rgb(A[k+1][1]))
    b = (len(A)-2)*n; F.append(tuple(range(b+n-1, b-1, -1))); K.append(rgb(0xD9C6B8)); junta(V, F, K)
    # Ponto de luz que dá vida ao olhar.
    caixa(0xFFFFFF, np.array(c)+np.array([r*(alvo[0]+.2), r*(alvo[1]+.24), r*.95]), (r*.1, r*.1, r*.06))
    if '--partes' in sys.argv:
        for nome, p in PECAS.items():
            print(nome, sorted((sum(len(q)-2 for q in f) for _, f, _ in p['partes']), reverse=True)[:14])
