"""Escultura orgânica para criaturas, Blender 4.2. Coordenadas do jogo: x lado, y altura, z frente.

Volume(...) funde cápsulas e elipsoides como argila, com cortes, e vira malha facetada.
Bicho junta as peças com cor por canto e peso por junta, e exporta pele e pele_luz.
"""
from pathlib import Path
import bpy
import numpy as np
import pyopenvdb as vdb
from mathutils import Vector
from mathutils.bvhtree import BVHTree

A = lambda *v: np.array(v, float)
def uni(v): v = np.asarray(v, float); return v/(np.linalg.norm(v)+1e-12)
def rgb(h): return np.array([(h >> b & 255)/255 for b in (16, 8, 0)])
def mistura(a, b, t): return a+(b-a)*t
def suave(x, a, b): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)

def espelha(meio, lados):
    """Juntas do meio mais as dos dois lados. A é a direita da criatura, x negativo."""
    r = dict(meio)
    for nome, (pai, x, y, z) in lados.items():
        for s, l in ((-1, 'A'), (1, 'B')): r[nome+l] = (pai+l if pai in lados else pai, s*x, y, z)
    return r
def cauda(pai, pontos):
    r = {}
    for i, p in enumerate(pontos, 1): r[f'c{i}'] = (pai, *p); pai = f'c{i}'
    return r

class Volume:
    """Campo de distância avaliado em uma grade. junta e corta usam mistura suave de raio k."""
    def __init__(self, lo, hi, h):
        self.lo, self.h = A(*lo), h
        n = np.ceil((A(*hi)-self.lo)/h).astype(int)+1
        ax = [self.lo[i]+h*np.arange(n[i]) for i in range(3)]
        self.x, self.y, self.z = np.meshgrid(*ax, indexing='ij', sparse=True)
        self.d = np.full(n, 9., np.float32)
    def capsula(self, a, b, ra, rb, lado=None, achata=1):
        """lado: 's' repete dos dois lados. achata < 1 deixa a seção mais fina na vertical."""
        x = np.abs(self.x) if lado == 's' else self.x
        a, b = A(*a), A(*b); ab = b-a; L = ab@ab or 1
        px, py, pz = x-a[0], self.y-a[1], self.z-a[2]
        t = np.clip((px*ab[0]+py*ab[1]+pz*ab[2])/L, 0, 1)
        return np.sqrt((px-ab[0]*t)**2+((py-ab[1]*t)/achata)**2+(pz-ab[2]*t)**2)-(ra+(rb-ra)*t)
    def elipse(self, c, r, lado=None, gira=0):
        """gira: inclinação no plano y z, positiva abaixa a frente."""
        x = (np.abs(self.x) if lado == 's' else self.x)-c[0]
        y, z = self.y-c[1], self.z-c[2]
        cs, sn = np.cos(gira), np.sin(gira)
        y, z = y*cs+z*sn, z*cs-y*sn
        k0 = np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2)
        k1 = np.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2)+1e-6
        return k0*(k0-1)/k1
    def junta(self, d, k=.08):
        h = np.clip(.5+.5*(self.d-d)/k, 0, 1); self.d = (self.d*(1-h)+d*h-k*h*(1-h)).astype(np.float32); return self
    def corta(self, d, k=.04):
        h = np.clip(.5-.5*(self.d+d)/k, 0, 1); self.d = (self.d*(1-h)-d*h+k*h*(1-h)).astype(np.float32); return self
    def malha(self, faces, alisa=2):
        g = vdb.FloatGrid(9.); g.copyFromArray(np.minimum(self.d, 9).astype(np.float32), tolerance=0)
        p, t, q = g.convertToPolygons(0., 0.)
        p = p*self.h+self.lo
        lista = [tuple(map(int, f)) for f in t]+[tuple(map(int, f)) for f in q]
        me = bpy.data.meshes.new('v'); me.from_pydata([(a, -c, b) for a, b, c in p], [], lista)
        ob = bpy.data.objects.new('v', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
        if alisa: m = ob.modifiers.new('s', 'SMOOTH'); m.iterations = alisa; m.factor = .5
        total = sum(len(f)-2 for f in lista)
        m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, faces/total); m.use_collapse_triangulate = True
        dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg).to_mesh()
        v = np.array([(a.co.x, a.co.z, -a.co.y) for a in ev.vertices]); f = np.array([tuple(p.vertices) for p in ev.polygons])
        bpy.data.objects.remove(ob)
        # Sentido das faces: a área com sinal precisa ficar positiva.
        if np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() < 0: f = f[:, ::-1]
        return v, f

class Bicho:
    def __init__(self, juntas, raios, pontas={}):
        """pontas: até onde vai o comando de uma junta sem filhas, como a pata até os dedos."""
        self.juntas, self.raios = juntas, raios
        self.nomes = list(juntas)
        self.camadas = {'corpo': ([], [], [], []), 'luz': ([], [], [], [])}
        self.seg = []
        for n, (pai, *p) in juntas.items():
            f = [A(*q[1:]) for q in juntas.values() if q[0] == n]
            for b in f or [A(*pontas.get(n, (p[0], p[1]-.02, p[2])))]: self.seg.append((self.nomes.index(n), A(*p), b, raios[n]))
        self.arv = {}

    def pesos(self, v, so=None, duro=5):
        """Peso pela distância a cada trecho, medida no raio dele. Quatro juntas por ponto."""
        v = np.atleast_2d(v); w = np.zeros((len(v), len(self.nomes)))
        for i, a, b, r in self.seg:
            if so and self.nomes[i] not in so: continue
            ab = b-a; t = np.clip((v-a)@ab/(ab@ab), 0, 1); d = np.linalg.norm(v-(a+t[:, None]*ab), axis=1)/r
            w[:, i] = np.maximum(w[:, i], 1/(d+.15)**duro)
        corte = np.sort(w, axis=1)[:, -4][:, None]; w[w < corte] = 0
        return w/w.sum(1, keepdims=True)
    def fixo(self, nome, n):
        w = np.zeros((n, len(self.nomes))); w[:, self.nomes.index(nome)] = 1; return w

    def poe(self, v, faces, cor, peso, luz=False):
        """cor: uma cor, uma por face ou uma por vértice (lista do tamanho de v). peso: nome da junta ou matriz."""
        V, F, C, W = self.camadas['luz' if luz else 'corpo']; v = np.asarray(v, float); base = sum(map(len, V))
        assert np.isfinite(v).all(), ('ponto inválido', len(v))
        if isinstance(peso, str): peso = self.fixo(peso, len(v))
        cor = np.asarray(rgb(cor) if isinstance(cor, int) else cor, float)
        por_vertice = cor.ndim == 2 and len(cor) == len(v)
        V.append(v); W.append(peso)
        for i, f in enumerate(faces):
            f = [int(q) for q in f]
            F.append([base+q for q in f]); C.append([cor[q] if por_vertice else cor if cor.ndim == 1 else cor[i] for q in f])
    def escala(self, centro, k, nomes):
        """Aumenta as peças presas só a essas juntas, e as próprias juntas, em volta de um ponto."""
        o = A(*centro); ids = [self.nomes.index(n) for n in nomes]
        for V, _, _, W in self.camadas.values():
            for i, w in enumerate(W):
                if (w[:, ids].sum(1) > .999).all(): V[i] = o+(V[i]-o)*k
        for n in nomes: self.juntas[n] = (self.juntas[n][0], *(o+(A(*self.juntas[n][1:])-o)*k))
    def alarga(self, k, menos):
        """Alarga tudo, menos as peças presas só às juntas citadas."""
        ids = [self.nomes.index(n) for n in menos]
        for V, _, _, W in self.camadas.values():
            for i, w in enumerate(W):
                if not (w[:, ids].sum(1) > .999).all(): V[i] = V[i]*A(k, 1, 1)
        for n, (pai, x, y, z) in self.juntas.items():
            if n not in menos: self.juntas[n] = (pai, x*k, y, z)
    def arvore(self, nome, v, f): self.arv[nome] = BVHTree.FromPolygons([tuple(q) for q in v], [tuple(map(int, q)) for q in f])
    def perto(self, nome, p):
        c, n, _, _ = self.arv[nome].find_nearest(Vector(p)); return np.array(c), np.array(n)
    def raio(self, nome, o, d):
        c, n, _, _ = self.arv[nome].ray_cast(Vector(o), Vector(uni(d))); return (None, None) if c is None else (np.array(c), np.array(n))

    def tufo(self, p, n, d, L, w, cor, peso, ergue=.25, grosso=.28, curva=.12, ponta=None):
        """Mecha facetada em forma de folha: nasce em p, segue d rente à superfície e solta a ponta."""
        n = uni(n); d = np.asarray(d, float); d = uni(d-n*(d@n)); lado = uni(np.cross(d, n)); e = uni(d+n*ergue); cima = uni(np.cross(lado, e))
        o = np.asarray(p)-n*w*.22
        v = [o-lado*w*.36, o+cima*w*grosso*.8, o+lado*w*.36]
        m = o+e*L*.42; v += [m-lado*w*.5, m+cima*w*grosso, m+lado*w*.5, m-cima*w*grosso*.35]
        v.append(o+e*L-n*L*curva)
        c0, c1, c2 = cor*.62, cor, (ponta if ponta is not None else np.minimum(1, cor*1.32))
        f = [(0, 1, 4, 3), (1, 2, 5, 4), (3, 4, 7), (4, 5, 7), (0, 3, 6), (2, 6, 5), (0, 6, 2), (3, 7, 6), (5, 6, 7)]
        self._voltado(v, f, [c0*.9, c0*1.1, c0*.9, c1*.9, c1*1.1, c1*.82, c0, c2], peso)
    def _voltado(self, v, f, cor, peso, luz=False):
        """Põe uma peça convexa, virando cada face para fora."""
        v = np.array(v); c = v.mean(0); r = []
        for q in f:
            a, b, d = v[q[0]], v[q[1]], v[q[2]]
            r.append(q if np.cross(b-a, d-a)@(v[list(q)].mean(0)-c) > 0 else q[::-1])
        self.poe(v, r, cor, peso, luz)
    def tubo(self, pts, raios, cor, peso, n=8, luz=False, achata=1., cima=(0, 1, 0), fecha=True):
        """Tubo por pontos. cor: uma, ou uma por anel. peso: junta, ou matriz com uma linha por anel."""
        pts = np.asarray(pts, float); v = []; m = len(pts); cor = np.asarray(rgb(cor) if isinstance(cor, int) else cor)
        lado = None
        for i, p in enumerate(pts):
            t = uni(pts[min(i+1, m-1)]-pts[max(i-1, 0)])
            lado = uni(np.cross(cima if lado is None else np.cross(t, lado) if False else np.cross(lado, t) if False else cima, t)) if abs(uni(cima)@t) < .95 else (lado if lado is not None else uni(np.cross((0, 0, 1), t)))
            lado = uni(lado-t*(lado@t)); up = np.cross(t, lado)
            for j in range(n):
                a = 2*np.pi*(j+.5)/n; v.append(p+raios[i]*(lado*np.cos(a)+up*np.sin(a)*achata))
        f = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(m-1) for j in range(n)]
        if fecha: f += [tuple(range(n-1, -1, -1)), tuple(range((m-1)*n, m*n))]
        c = np.repeat(cor, n, 0) if cor.ndim == 2 else cor
        w = peso if isinstance(peso, str) else np.repeat(peso, n, 0)
        v = np.array(v); 
        if np.cross(v[1]-v[0], v[n]-v[0])@(v[0]-pts[0]) < 0: f = [q[::-1] for q in f]
        self.poe(v, f, c, w, luz)
    def elo(self, c, u, w, ru, rw, fio, cor, peso, n=8, m=4):
        """Elo de corrente no plano u, w."""
        c = np.asarray(c, float); u, w = uni(u), uni(w); k = np.cross(u, w); v = []
        for i in range(n):
            a = 2*np.pi*i/n; r = u*np.cos(a)*ru+w*np.sin(a)*rw; fora = uni(u*np.cos(a)/ru+w*np.sin(a)/rw)
            for j in range(m): b = 2*np.pi*(j+.5)/m; v.append(c+r+fio*(fora*np.cos(b)+k*np.sin(b)))
        f = [(i*m+j, (i+1) % n*m+j, (i+1) % n*m+(j+1) % m, i*m+(j+1) % m) for i in range(n) for j in range(m)]
        v = np.array(v); q = f[0]
        if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@(v[list(q)].mean(0)-(c+u*ru)) < 0: f = [q[::-1] for q in f]
        self.poe(v, f, cor, peso)
    def esfera(self, c, r, cor, peso, n=8, luz=False, frente=(0, 0, 1)):
        c = np.asarray(c, float); e = uni(frente); r = np.broadcast_to(r, 3); v = []
        l = uni(np.cross((0, 1, 0), e)); k = np.cross(e, l)
        an = [(-.92, .39), (-.38, .92), (.38, .92), (.92, .39)]
        for h, q in an:
            for j in range(n): a = 2*np.pi*(j+.5)/n; v.append(c+l*np.cos(a)*q*r[0]+k*np.sin(a)*q*r[1]+e*h*r[2])
        f = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(3) for j in range(n)]+[tuple(range(n)), tuple(range(3*n, 4*n))]
        self._voltado(v, f, cor, peso, luz)

    def pinta(self, v, f, base, forca=1., semente=1):
        """Cor por face: base(centro, normal) mais variação de pincel, luz no alto e sombra embaixo."""
        c = v[f].mean(1); n = np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-9
        cor = base(c, n); r = np.random.default_rng(semente).normal(0, .045*forca, len(f))
        return np.clip(cor*(1+r[:, None]), 0, 1)

    def exporta(self, destino):
        for ob in list(bpy.data.objects): bpy.data.objects.remove(ob)
        arm = bpy.data.objects.new('Esqueleto', bpy.data.armatures.new('Esqueleto'))
        bpy.context.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode='EDIT')
        for n, (pai, x, y, z) in self.juntas.items():
            b = arm.data.edit_bones.new(n); b.head = (x, -z, y); b.tail = (x, -z, y+.1)
            if pai: b.parent = arm.data.edit_bones[pai]
        bpy.ops.object.mode_set(mode='OBJECT'); total = 0
        for nome, (V, F, C, W) in self.camadas.items():
            if not V: continue
            nome = 'pele' if nome == 'corpo' else 'pele_luz'; v = np.concatenate(V); w = np.concatenate(W)
            me = bpy.data.meshes.new(nome); me.from_pydata([(a, -c, b) for a, b, c in v], [], F)
            at = me.color_attributes.new(name='Color', type='BYTE_COLOR', domain='CORNER')
            for p, cs in zip(me.polygons, C):
                x, y, up = p.normal; luz = 1 if 'luz' in nome else None
                tint = luz or 1.0+.2*up-.08*x-.05*y+.0
                for i, c in zip(p.loop_indices, cs): at.data[i].color_srgb = (*np.clip(np.asarray(c)*tint, 0, 1), 1)
            ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
            for i, n in enumerate(self.nomes):
                g = ob.vertex_groups.new(name=n)
                for k in np.nonzero(w[:, i] > .004)[0]: g.add([int(k)], float(w[k, i]), 'REPLACE')
            ob.parent = arm; ob.modifiers.new('Armadura', 'ARMATURE').object = arm
            total += sum(len(f)-2 for f in F)
        bpy.ops.export_scene.gltf(filepath=str(destino), export_format='GLB', export_materials='NONE', export_animations=False, export_active_vertex_color_when_no_material=True)
        print('exportou', Path(destino).name, total, 'triângulos')
        return total

def fotografa(destino, vistas, lado=700):
    """Vistas rápidas no Workbench: (nome, posição, alvo, escala ortográfica), em coordenadas do jogo."""
    s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.studio_light = 'paint.sl'; s.display.shading.color_type = 'VERTEX'
    s.display.shading.show_shadows = True; s.display.shading.show_cavity = False; s.render.resolution_x = s.render.resolution_y = lado
    s.world = bpy.data.worlds.new('m'); s.world.color = (.02, .03, .06); s.view_settings.view_transform = 'Standard'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'
    bl = lambda p: Vector((p[0], -p[2], p[1]))
    for nome, de, alvo, esc in vistas:
        cam.location = bl(de); cam.rotation_euler = (bl(alvo)-bl(de)).to_track_quat('-Z', 'Y').to_euler(); cam.data.ortho_scale = esc
        s.render.filepath = f'{destino}-{nome}.png'; bpy.ops.render.render(write_still=True)

def folha(destino, nomes, colunas=3):
    """Junta as vistas em uma imagem só."""
    q = []
    for n in nomes:
        im = bpy.data.images.load(f'{destino}-{n}.png'); w, h = im.size; q.append(np.array(im.pixels[:], np.float32).reshape(h, w, 4))
    while len(q) % colunas: q.append(np.zeros_like(q[0]))
    T = np.concatenate([np.concatenate(q[i:i+colunas], 1) for i in range(0, len(q), colunas)][::-1], 0)
    im = bpy.data.images.new('folha', T.shape[1], T.shape[0]); im.pixels = T.ravel(); im.filepath_raw = f'{destino}-folha.png'; im.file_format = 'PNG'; im.save()
