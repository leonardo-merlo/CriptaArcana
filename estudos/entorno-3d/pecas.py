"""Peças do entorno da Floresta, Blender 4.2: copas de folhas, troncos, paredões de pedra, samambaias e ruínas.
Referência: caminho-da-floresta-v1.png. Coordenadas do jogo: x lado, y altura, z frente. 1 unidade é 1 metro.
"""
import bpy
import numpy as np
A = lambda *v: np.array(v, float)
TAU = 2*np.pi
def uni(v): v = np.asarray(v, float); return v/(np.linalg.norm(v)+1e-12)
def rgb(h): c = np.array([(h >> b & 255)/255 for b in (16, 8, 0)]); return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def mix(a, b, t): return a+(b-a)*np.clip(t, 0, 1)

class Peca:
    """Junta faces com uma cor cada. As cores já são lineares."""
    def __init__(self, semente=1): self.V, self.F, self.C, self.r = [], [], [], np.random.default_rng(semente)
    def face(self, pts, cor):
        n = len(self.V); self.V += [tuple(p) for p in pts]; self.F.append(tuple(range(n, n+len(pts)))); self.C.append(np.clip(cor, 0, 1))
    def malha(self, nome):
        me = bpy.data.meshes.new(nome); me.from_pydata([(x, -z, y) for x, y, z in self.V], [], self.F)
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); C = np.ones((len(me.loops), 4), np.float32); C[:, :3] = np.repeat(np.array(self.C), [len(f) for f in self.F], 0); a.data.foreach_set('color', C.ravel())
        me.materials.append(material()); return me
    def tris(self): return sum(len(f)-2 for f in self.F)

def material(nome='folha', fosco=.85):
    m = bpy.data.materials.get(nome)
    if m: return m
    m = bpy.data.materials.new(nome); m.use_nodes = True; n = m.node_tree.nodes; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = fosco; b.inputs['Specular IOR Level'].default_value = .15
    a = n.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color']); return m

VERDES = [(rgb(0x1a4a36), rgb(0x3a7a3a), rgb(0x86b84a)), (rgb(0x17493f), rgb(0x2f7048), rgb(0x6cae52)), (rgb(0x23502e), rgb(0x4c8638), rgb(0xa2c250))]
ROXOS = (rgb(0x2a1a34), rgb(0x54344e), rgb(0x86566a))
CASCA = (rgb(0x2e2322), rgb(0x5a4334), rgb(0x86684c)); ROCHA = (rgb(0x222b34), rgb(0x4d5860), rgb(0x838b88)); MUSGO = (rgb(0x34502a), rgb(0x5f7e30), rgb(0x7f9a3c))

def folha(p, o, d, n, L, w, cor):
    """Folha de dois lados dobrada no meio."""
    d = uni(d); n = uni(n-d*(np.asarray(n)@d)); l = np.cross(d, n); m = o+d*L*.42-n*w*.14; t = o+d*L-n*L*.16
    p.face([o, t, m-l*w*.5], cor*.86); p.face([o, m+l*w*.5, t], cor*1.1)
def tufo(p, c, R, H, tons, cheio=1., luz=1.):
    """Uma almofada de folhas: miolo escuro e fileiras de folhas que caem para fora, claras no alto."""
    c = A(*c); r = p.r; n = 7; g = r.uniform(0, 6)
    anel = lambda k, y: [c+A(R*k*np.cos(g+TAU*i/n), y, R*k*np.sin(g+TAU*i/n)) for i in range(n)]
    a, b, topo = anel(.92, -H*.12), anel(.6, H*.55), c+A(0, H*.86, 0)
    for i in range(n): j = (i+1) % n; p.face([a[i], b[i], b[j], a[j]], tons[0]*.9); p.face([b[i], topo, b[j]], mix(tons[0], tons[1], .4))
    for k, m, tam, cai in ((1., 17, .36, -.75), (.82, 15, .37, -.5), (.6, 12, .37, -.32), (.37, 8, .36, -.16), (.13, 4, .32, .1)):
        m = max(3, round(m*cheio)); tam *= cheio**-.55; g = r.uniform(0, 6)
        for i in range(m):
            t = g+TAU*(i+r.uniform(-.48, .48))/m; k2 = k*r.uniform(.84, 1.08)+r.uniform(0, .07); o = c+A(R*(k2-tam*.5)*np.cos(t), H*(1-k2**2.2)+R*.05*r.uniform(-1, 1.4), R*(k2-tam*.5)*np.sin(t))
            q = 1-k; cor = mix(mix(tons[0], tons[1], .35+q*1.3), tons[2], (q-.25)*1.1+r.uniform(-.1, .22))*luz*r.uniform(.86, 1.12)
            folha(p, o, A(np.cos(t), cai+r.uniform(-.25, .25), np.sin(t))+A(-np.sin(t), 0, np.cos(t))*r.uniform(-.38, .38), A(-np.cos(t)*cai, 1, -np.sin(t)*cai), R*tam*r.uniform(.8, 1.35), R*tam*.78, cor)
def galho(p, P, R, lados=6, tons=CASCA, musgo=.3):
    P = [A(*q) for q in P]; an = []
    for i, q in enumerate(P):
        t = uni(P[min(i+1, len(P)-1)]-P[max(i-1, 0)]); l = uni(np.cross((0, 0, 1) if abs(t[1]) > .8 else (0, 1, 0), t)); u = np.cross(t, l)
        an.append([q+R[i]*(l*np.cos(TAU*(j+i*.3)/lados)+u*np.sin(TAU*(j+i*.3)/lados)) for j in range(lados)])
    for i in range(len(P)-1):
        for j in range(lados):
            f = [an[i][j], an[i][(j+1) % lados], an[i+1][(j+1) % lados], an[i+1][j]]; n = uni(np.cross(f[1]-f[0], f[3]-f[0])); m = sum(f)/4-(P[i]+P[i+1])/2
            if n@m < 0: f = f[::-1]; n = -n
            p.face(f, MUSGO[1]*.8 if n[1] > .45 and p.r.random() < musgo*2 else mix(tons[1], tons[2], .5+.5*n[1])*p.r.uniform(.8, 1.15))
def arvore(p, h, copas, r, tons, cheio=1., tronco=CASCA, raizes=5):
    """copas: (x, y, z, raio). Tronco torto com raízes e um galho por almofada."""
    galho(p, [(0, -1.5, 0), (r*.4, h*.3, 0), (-r*.5, h*.6, r*.3), (0, h, 0)], [r*1.5, r, r*.8, r*.5], 7, tronco)
    for i in range(raizes): a = i*TAU/raizes+.4; c, s = np.cos(a), np.sin(a); galho(p, [(c*r*.5, r*1.6, s*r*.5), (c*r*1.9, r*.3, s*r*1.9), (c*r*3.6, -.4, s*r*3.6)], [r*.6, r*.45, r*.12], 5, tronco, .5)
    for x, y, z, R in copas:
        galho(p, [(0, h*.6, 0), (x*.5, y-R*.35, z*.5), (x*.9, y, z*.9)], [r*.45, r*.32, r*.16], 5, tronco, .1); tufo(p, (x, y, z), R, R*.5, tons, cheio)
def copas(p, k, n, alto):
    """Almofadas em guarda-chuva: uma no alto e as outras em volta, mais baixas."""
    r = p.r; g = r.uniform(0, 6); L = [(0, alto, 0, 1.25*k)]
    for i in range(n): a = g+TAU*i/n+r.uniform(-.2, .2); d = k*r.uniform(1.15, 1.45); L.append((d*np.cos(a), alto-k*r.uniform(.45, .95), d*np.sin(a), k*r.uniform(.8, 1.05)))
    return L
def bloco(p, x, z, r, y0, y1, musgo=True, lados=6, achata=1.):
    """Coluna de pedra lascada, com capa de musgo que escorre."""
    q = p.r; g = q.uniform(0, 6); an = []; tom = q.uniform(.85, 1.15); h = y1-y0
    for y, k in ((y0, 1.12), (y0+h*.45, 1.02), (y1-min(.35, h*.15), .97), (y1, .74)):
        an.append([A(x+r*k*q.uniform(.92, 1.08)*np.cos(g+TAU*i/lados), y+(q.uniform(-.1, .1) if y < y1 else 0), z+r*k*q.uniform(.92, 1.08)*np.sin(g+TAU*i/lados)*achata) for i in range(lados)])
    for a in range(3):
        for i in range(lados):
            j = (i+1) % lados; f = [an[a][i], an[a+1][i], an[a+1][j], an[a][j]]; p.face(f, (MUSGO[1]*q.uniform(.8, 1.1) if musgo and a == 2 else mix(ROCHA[0], ROCHA[1], .35+.4*a+q.uniform(-.15, .25)))*tom)
    p.face(an[3][::-1], MUSGO[2]*.9 if musgo else ROCHA[2]*tom)
    if musgo:
        for i in range(lados):
            if q.random() < .75:
                j = (i+1) % lados; u, v = an[2][i], an[2][j]; f = uni((u+v)/2-A(x, y1, z))*A(1, 0, 1)*r*.05; m = (u+v)/2; d = min(h*.5, q.uniform(.35, 1.3)*r)
                p.face([u+f, v+f, mix(m, v, .5)+f-A(0, d*.55, 0), m+f-A(0, d, 0), mix(m, u, .5)+f-A(0, d*.5, 0)], MUSGO[1]*q.uniform(.65, 1.))
def samambaia(p, o, R, n=8, tons=VERDES[0], abre=.5):
    o = A(*o); g = p.r.uniform(0, 6)
    for i in range(n):
        a = g+TAU*i/n+p.r.uniform(-.2, .2); d = A(np.cos(a), abre, np.sin(a)); l = A(-np.sin(a), 0, np.cos(a)); L = R*p.r.uniform(.8, 1.15)
        for t0, t1, w0, w1 in ((0, .4, .1, .3), (.4, .75, .3, .22), (.75, 1, .22, .02)):
            P = [o+d*L*t-A(0, L*.75*t*t, 0) for t in (t0, t1)]
            for s in (-1, 1): p.face([P[0], P[0]+s*l*L*w0-A(0, .03, 0), P[1]+s*l*L*w1-A(0, .03, 0), P[1]][::s], mix(tons[1], tons[2], .25+.5*t1)*(1 if s > 0 else .82))
def paredao(p, larg, alto):
    """Paredão que segura a sala: colunas de altura e grossura diferentes, com a frente em +z e o topo em y = 0."""
    q = p.r; x = -larg/2
    while x < larg/2-.2: r = q.uniform(.42, 1.); bloco(p, x+r, q.uniform(-.35, .1), r*1.1, -alto, q.uniform(-2.1, -.1), True, q.integers(5, 8)); x += r*1.6
    x = -larg/2+q.uniform(0, .6)
    while x < larg/2-.2: r = q.uniform(.4, .95); bloco(p, x+r*.8, q.uniform(.7, 1.2), r, -alto, q.uniform(-5.4, -2.2), True, q.integers(5, 8)); x += r*q.uniform(1.7, 3.2)
    for _ in range(3): samambaia(p, (q.uniform(-larg/2, larg/2), q.uniform(-4.2, -1.4), 1.0), q.uniform(.8, 1.3), 7)
def coluna(p, h, tombada=False):
    P0 = rgb(0x8d8a70); an = []
    for y, k in ((0, .62), (.3, .62), (.32, .46), (h, .42)): an.append([A(k*np.cos(TAU*i/10), y+(p.r.uniform(-.25, .1) if y == h else 0), k*np.sin(TAU*i/10)) for i in range(10)])
    if tombada: an = [[A(q[1]-h/2, q[0]+.4, q[2]) for q in a] for a in an]
    for a in range(3):
        for i in range(10): j = (i+1) % 10; f = [an[a][i], an[a+1][i], an[a+1][j], an[a][j]]; p.face(f[::-1] if tombada else f, (MUSGO[1] if p.r.random() < .16 else P0)*(1 if i % 2 else .78))
    p.face(an[3] if tombada else an[3][::-1], P0*1.2)
def rochedo(p):
    """Grupo de colunas com musgo, para a margem do rio e o meio da mata."""
    for k in range(5): R = p.r.uniform(.45, 1.35); bloco(p, p.r.uniform(-1.6, 1.6), p.r.uniform(-1.1, 1.1), R, -4, p.r.uniform(-.6, 1.6)+R*1.7, k % 5 < 3, p.r.integers(5, 8))
    for k in range(3): samambaia(p, (p.r.uniform(-1.8, 1.8), p.r.uniform(.2, 1.5), 1.5), 1.1, 7)
def moita(p, tons):
    for x, z, R in ((-.35, .1, .85), (.6, -.25, .6)): tufo(p, (x, .1, z), R, R*.7, tons, .42, 1.15)
def gigante(p): arvore(p, 11, [(0, 11.5, 0, 3.6)]+[(5.2*np.cos(a), 9.4+.8*np.sin(3*a), 5.2*np.sin(a), 2.9) for a in np.arange(6)*TAU/6]+[(2.6*np.cos(a), 10.9, 2.6*np.sin(a), 2.5) for a in np.arange(3)*TAU/3+.4], 1.15, VERDES[1], 1.05, raizes=0)
# Peças que o jogo mostra em 3D de verdade: nome, função, raio e altura. Na foto do vale elas só fazem sombra.
PERTO = [(f'arvore{i}', lambda p, i=i: arvore(p, (4.1+.4*i)*.9, copas(p, 1.5, 4, 4.1+.4*i), .3, VERDES[i], .74, raizes=0), 3.1, 4.9+.4*i) for i in range(3)]+[
  ('gigante', gigante, 8, 13.4), ('roxa', lambda p: arvore(p, 3.8, copas(p, 1.25, 4, 4.), .34, ROXOS, .74, raizes=0), 2.7, 4.7), ('rochedo', rochedo, 2.3, 4.2)]+[
  (f'paredao{i}', lambda p: paredao(p, 3.4, 8.5), 1.9, .1) for i in range(3)]+[
  (f'moita{i}', lambda p, i=i: moita(p, VERDES[i]), 1.15, .75) for i in range(3)]+[('feto', lambda p: samambaia(p, (0, .25, 0), 1.35, 9), 1.3, .5), ('ruina', lambda p: [coluna(p, 2.6), coluna(p, 3.2, True)], 1.7, 2.6)]
def luzes(cena):
    """Sol quente de cima, do lado do sol do jogo, e céu azulado."""
    from mathutils import Vector
    w = bpy.data.worlds.new('w'); cena.world = w; w.use_nodes = True; f = w.node_tree.nodes['Background']; f.inputs[0].default_value = (.16, .42, .56, 1); f.inputs[1].default_value = .75
    s = bpy.data.lights.new('sol', 'SUN'); s.energy = 5.2; s.angle = .03; s.color = (1, .87, .64); o = bpy.data.objects.new('sol', s); cena.collection.objects.link(o); o.rotation_euler = Vector((-9, 3.5, -15)).to_track_quat('-Z', 'Y').to_euler()
