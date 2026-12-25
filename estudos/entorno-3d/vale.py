"""O vale em volta da Floresta, Blender 4.2. Monta a mata inteira com folhas de verdade, sol e sombra, e tira uma foto dela na inclinação da câmera do jogo.

blender -b --factory-startup -P vale.py -- saida largura amostras [x0 x1 v0 v1]   só um pedaço, em fração da foto
Grava em saida: cor.npy (cor linear), fundo.npy (distância), e vale.json (lugares das peças 3D, rios e medidas da foto).
"""
import sys, json, time
from pathlib import Path
import bpy
import numpy as np
from mathutils import Matrix, Euler
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
from pecas import *
args = sys.argv[sys.argv.index('--')+1:]; saida = Path(args[0]).resolve(); saida.mkdir(parents=True, exist_ok=True); LARG, AMOSTRAS = int(args[1]), int(args[2]); corte = [float(v) for v in args[3:7]]
sorte = np.random.default_rng(77); T0 = time.time()
c = json.loads((AQUI/'campo.json').read_text()); D0, F0 = (np.array(c[k]).reshape(c['nz']+1, c['nx']+1) for k in 'DF')
def suave(x, a, b): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def le(M, x, z):
    a = np.clip((np.asarray(x, float)-c['X0'])/c['passo'], 0, c['nx']-.001); b = np.clip((np.asarray(z, float)-c['Z0'])/c['passo'], 0, c['nz']-.001); i, j = a.astype(int), b.astype(int); u, v = a-i, b-j
    return (M[j, i]*(1-u)+M[j, i+1]*u)*(1-v)+(M[j+1, i]*(1-u)+M[j+1, i+1]*u)*v
def longe(x, z): return le(D0, x, z)+np.hypot(x-np.clip(x, c['X0'], c['X0']+c['nx']*c['passo']), z-np.clip(z, c['Z0'], c['Z0']+c['nz']*c['passo']))
piso = lambda x, z: le(F0, x, z)

# ---------- Rios: pontos (x, z, altura da água). Onde a altura cai de repente há uma cachoeira. ----------
RIOS = [
  [(-38, -138, -.5), (-27, -120, -.6), (-31, -104, -.8), (-27, -92, -1), (-28, -80, -1.2), (-28, -79.3, -4.6), (-31, -70, -4.8), (-28, -57, -5), (-27, -50, -5.1), (-27, -49.3, -8.2), (-23, -40, -8.4), (-22.5, -28, -8.6), (-24, -17, -8.8), (-24, -16.3, -10.8), (-21, -6, -11), (-26, 6, -11.1), (-20, 18, -11.2), (-28, 40, -11.4)],
  [(46, -138, -.5), (34, -118, -.6), (27, -103, -.8), (22, -90, -1), (22, -89.3, -4.2), (25, -78, -4.4), (20, -66, -4.6), (21, -53, -4.8), (21, -52.3, -8), (17, -44, -8.2), (17, -33, -8.4), (20, -21, -8.6), (20, -20.3, -10.6), (24, -9, -10.8), (18, 4, -11), (26, 16, -11.1), (20, 40, -11.4)],
  [(-90, -60, -4), (-74, -52, -4.3), (-66, -47, -4.5), (-65.6, -46.4, -8.6), (-64, -34, -8.8), (-68, -20, -9), (-58, -8, -9.2), (-57.6, -7.4, -11), (-44, 0, -11), (-26, 6, -11.1)]]
def linha(P, passo=.5):
    P = np.array(P, float); L = [P[0]]
    for i in range(len(P)-1):
        a, b, u, v = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]; n = max(1, int(np.hypot(*(u-b)[:2])/passo))
        for t in np.arange(1, n+1)/n:
            q = .5*(2*b+(u-a)*t+(2*a-5*b+4*u-v)*t*t+(3*b-a-3*u+v)*t**3); q[2] = b[2]+(u[2]-b[2])*t; L.append(q)
    return np.array(L)
rios = [linha(r) for r in RIOS]; agua = np.concatenate(rios)
def rio(x, z):
    """Distância até o rio mais perto e a altura da água ali."""
    x, z = np.asarray(x, float), np.asarray(z, float); d = np.full(x.shape, 1e9); y = np.zeros(x.shape)
    for q in agua: e = np.hypot(x-q[0], z-q[1]); m = e < d; d = np.where(m, e, d); y = np.where(m, q[2], y)
    return d, y
MEIA = 1.9
# ---------- Chão do vale ----------
PASSO = .6; gx = np.arange(-104, 100, PASSO); gz = np.arange(-142, 44, PASSO); X, Z = np.meshgrid(gx, gz); D, F = longe(X, Z), piso(X, Z)
onda = 1.1*np.sin(X*.21+1)*np.cos(Z*.19+.6)+.7*np.sin(X*.47-Z*.36)+.3*np.sin(X*1.3+Z*.9)
Y = F-6.6-3.4*suave(D, 3, 14)+onda+3.5*suave(D, 20, 40)*(.5+.5*np.sin(X*.09)*np.cos(Z*.11))
dr, yr = rio(X, Z); Y = yr+.5+(Y-yr-.5)*suave(dr, MEIA+.4, 8.5); Y = np.where(dr < MEIA+.5, yr-.5*(1-suave(dr, MEIA-.5, MEIA+.5))+.35*suave(dr, MEIA-.1, MEIA+.5), Y)
chao = lambda x, z: Y[int(np.clip(round((z-gz[0])/PASSO), 0, len(gz)-1)), int(np.clip(round((x-gx[0])/PASSO), 0, len(gx)-1))]
bpy.ops.wm.read_factory_settings(use_empty=True); cena = bpy.context.scene
def poe(me, x=0, y=0, z=0, ry=0, k=1, visivel=True):
    o = bpy.data.objects.new(me.name, me); o.matrix_world = Matrix.LocRotScale((x, -z, y), Euler((0, 0, ry)), (k, k, k)); cena.collection.objects.link(o)
    if not visivel: o.visible_camera = False
    return o
def grade(nome, X, Y, Z, cor, mask=None):
    n, m = X.shape; i = np.arange(n*m).reshape(n, m); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    if mask is not None: f = f[mask[:-1, :-1].ravel()]
    me = bpy.data.meshes.new(nome); me.from_pydata(np.stack([X, -Z, Y], -1).reshape(-1, 3).tolist(), [], f.tolist()); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([cor, np.ones((*X.shape, 1))], -1).astype(np.float32).ravel()); me.materials.append(material()); return poe(me)
gy, gxx = np.gradient(Y, PASSO); inc = np.hypot(gy, gxx); ruido = .5+.25*np.sin(X*1.9+Z*.7)+.25*np.sin(Z*2.3-X*1.1)
cor = mix(rgb(0x1f3d2a), rgb(0x4a6a2c), ruido[..., None]); cor = mix(cor, ROCHA[1], suave(inc, .9, 1.7)[..., None]); beira = suave(dr, MEIA+1.4, MEIA+.2)[..., None]; cor = mix(cor, rgb(0x5a625c), beira*.8); cor = mix(cor, rgb(0x14506a), suave(dr, MEIA+.2, MEIA-.2)[..., None])
grade('chao', X, Y, Z, cor)
# O piso das salas faz sombra no vale, mas não aparece na foto.
o = grade('salas', X, F-.8, Z, cor, D < .2); o.visible_camera = o.visible_shadow = False

# ---------- Peças ----------
modelos, medida = {}, {}
def modelo(nome, faz, raio, alto):
    p = Peca(len(modelos)*13+5); faz(p); modelos[nome] = p.malha(nome); medida[nome] = (raio, alto); print(nome, p.tris(), 'triângulos')
for i in range(3): modelo(f'M{i}', lambda p: [tufo(p, (p.r.uniform(-.6, .6), .15, p.r.uniform(-.6, .6)), p.r.uniform(.55, .85), .5, VERDES[i], 1.2) for _ in range(3)], 1.1, .8)
modelo('S0', lambda p: [samambaia(p, (0, .2, 0), 1.3, 11), samambaia(p, (.9, .1, .5), .9, 9)], 1.4, .8)
for i in range(3): modelo(f'P{i}', lambda p: [bloco(p, p.r.uniform(-1, 1)*(k > 0), p.r.uniform(-.9, .9)*(k > 0), p.r.uniform(.5, 1.05), -1.2, p.r.uniform(.5, 2.4-.5*k), True) for k in range(3)], 1.5, 2)
for i in range(2): modelo(f'L{i}', lambda p: [bloco(p, .75*k, p.r.uniform(-.2, .2), p.r.uniform(.3, .5), -.6, p.r.uniform(.15, .5), i == 1) for k in (-1, 0, 1)], 1, .5)
modelo('C0', lambda p: coluna(p, 3.6), .6, 3.6); modelo('C1', lambda p: coluna(p, 2.2), .6, 2.2); modelo('C2', lambda p: coluna(p, 3.4, True), 1.6, .8)
for n, (nome, faz, raio, alto) in enumerate(PERTO): p = Peca(900+n); faz(p); modelos[nome] = p.malha(nome); medida[nome] = (raio, alto)

class arv:                                  # distância até a água, lida da grade do chão
    @staticmethod
    def distancia(x, z): return dr[np.clip(np.round((z-gz[0])/PASSO).astype(int), 0, len(gz)-1), np.clip(np.round((x-gx[0])/PASSO).astype(int), 0, len(gx)-1)]
casas = {}
def livre(x, z, r):
    i, j = int(x//4), int(z//4); return all(np.hypot(x-a, z-b) > (r+q)*.62 for u in range(-3, 4) for v in range(-3, 4) for a, b, q in casas.get((i+u, j+v), ()))
def ocupa(x, z, r): casas.setdefault((int(x//4), int(z//4)), []).append((x, z, r))
def teto(x, z, r):
    """Altura até onde uma copa pode ir sem tapar piso nenhum na câmera do jogo."""
    k = np.arange(0, 16, 1.6); d = longe(np.full(10, x), z-k); f = piso(np.full(10, x), z-k); a = np.where(d < r*.75, f-1.1+np.maximum(0, k-r)*.62, 99).min()
    return min(a, float(piso(x, z))-1.2 if longe(x, z) < r+1 else 99)
SEGREDO = [(-39, 33, -46, -38.6), (-39.5, -33, -45, -37)]   # x0, x1, z0, z1 da trilha do tronco oco
NOMES = [q[0] for q in PERTO]; lugares, conta = {'arvores': [], 'paredao': []}, {}
def planta(nomes, tenta, dmin, dmax, espaco=1., folga=1.8, regiao=None, escala=(.8, 1.2)):
    XX, ZZ = sorte.uniform(-101, 97, tenta), sorte.uniform(-139, 41, tenta); DD = longe(XX, ZZ); q = (DD > dmin) & (DD < dmax) & (arv.distancia(XX, ZZ) > MEIA+folga)
    for x, z, d in zip(XX[q], ZZ[q], DD[q]):
        x, z, d = float(x), float(z), float(d); n = nomes[sorte.integers(len(nomes))]; em3d = n in NOMES
        if regiao and not regiao(x, z) or em3d and d > 42: continue
        k = sorte.uniform(*escala); r, h = medida[n]; r *= k; h *= k
        if not livre(x, z, r*espaco): continue
        y = chao(x, z); t = teto(x, z, r)
        if y+h > t: y = t-h
        if y < chao(x, z)-h*.8: continue
        ry = sorte.uniform(-.6, .6) if em3d else sorte.uniform(0, 6)
        if em3d: lugares['arvores'].append([round(float(v), 2) for v in (x, y, z, ry, k, d)]+[NOMES.index(n)])
        poe(modelos[n], x, y, z, ry, k, not em3d); ocupa(x, z, r*espaco); conta[n] = conta.get(n, 0)+1
planta(['C0', 'C1', 'C2'], 700, 3, 13, 1.6, .8, lambda x, z: 18 < x < 64 and -52 < z < -14)
beira = lambda x, z: arv.distancia(np.array([x]), np.array([z]))[0] < 6
clara = lambda x, z: np.sin(x*.13+.7)*np.cos(z*.15-.4)+.45*np.sin(x*.29-z*.23) > -.62 or longe(x, z) > 30      # onde falso, abre uma clareira
planta(['rochedo'], 900, 3, 40, 1.5, .5, beira, (.7, 1.35))
planta(['gigante'], 5000, 9, 80, 1.12, 3.4)
planta(['roxa'], 1500, 3.6, 14, 1.1, 1.8, lambda x, z: z < -70)
planta(NOMES[:3], 14000, 2.6, 42, .98, 2.2, clara)
planta(NOMES[:3], 6000, 2.2, 42, .8, 1.2, clara, (.42, .7))
planta(['P0', 'P1', 'P2'], 4000, 2, 45, .95, .3)
planta(['M0', 'M1', 'M2', 'S0', 'S0'], 9000, .8, 9, .62, .2, None, (.8, 1.7)); planta(['M0', 'M1', 'M2', 'S0', 'S0'], 14000, 1.2, 50, .74, .25, None, (.8, 1.5))
for q in agua[::3]:                          # pedras na beira da água
    for s in (-1, 1):
        if sorte.random() < .6: a = sorte.uniform(0, TAU); poe(modelos[f'L{sorte.integers(2)}'], q[0]+s*(MEIA+sorte.uniform(-.25, .5)), q[2]-.1, q[1]+sorte.uniform(-.5, .5), a, sorte.uniform(.5, 1.15))
# Paredões: seguem a beira do piso onde a câmera vê a face.
GX, GZ = np.meshgrid(np.arange(-78, 76, .4), np.arange(-120, 27, .4)); d = longe(GX, GZ); cand = np.argwhere(np.abs(d-1.5) < .16); sorte.shuffle(cand); feitos = []
for j, i in cand:
    x, z = GX[j, i], GZ[j, i]; e = .5; n = uni([float(longe(x+e, z)-longe(x-e, z)), 0, float(longe(x, z+e)-longe(x, z-e))])
    if n[2] < -.15 or any(a < x < b and c_ < z < d_ for a, b, c_, d_ in SEGREDO) or any((x-a)**2+(z-b)**2 < 2.75**2 for a, b in feitos): continue
    feitos.append((x, z)); ry = float(np.arctan2(n[0], n[2])); y = float(piso(x-n[0], z-n[2]))-1.5; v = int(sorte.integers(3)); lugares['paredao'].append([round(float(q), 2) for q in (x, y, z, ry, 1, n[2])]+[v]); poe(modelos[f'paredao{v}'], x, y, z, ry, 1, False)
print('plantas', conta, '3D', len(lugares['arvores']), 'paredões', len(lugares['paredao']), f'{time.time()-T0:.0f} s')

# ---------- Luz e câmera ----------
luzes(cena)
CAM = A(0, 26, 17); d = -uni(CAM); cima = A(0, -d[2], d[1])*-1 if False else uni(np.cross(A(1, 0, 0), d)); X0, X1 = -100., 96.
# Faixa da foto: do chão do vale embaixo ao fundo em cima, medida no eixo "para cima" da câmera.
V0, V1 = float(A(0, -11, 40)@cima), float(A(0, 0, -138)@cima); ALT = round(LARG*(V1-V0)/(X1-X0))
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = X1-X0; cam.clip_end = 600; co = bpy.data.objects.new('c', cam); cena.collection.objects.link(co); cena.camera = co
centro = A((X0+X1)/2, 0, 0)+cima*(V0+V1)/2-d*250; co.location = (centro[0], -centro[2], centro[1]); co.rotation_euler = (np.arctan2(17, 26), 0, 0)
cena.render.engine = 'CYCLES'; cy = cena.cycles; cy.samples = AMOSTRAS; cy.use_denoising = True; cy.max_bounces = 3; cy.diffuse_bounces = 2; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
r = cena.render; r.threads_mode = 'FIXED'; r.threads = 6; r.resolution_x, r.resolution_y, r.resolution_percentage = LARG, ALT, 100; r.use_persistent_data = True
if corte: r.use_border = True; r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = corte
cena.view_layers[0].use_pass_z = True; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER' if False else 'OPEN_EXR'; r.image_settings.color_depth = '32'; r.image_settings.color_mode = 'RGB'; r.filepath = str(saida/'cor.exr')
cena.use_nodes = True; nt = cena.node_tree; rl = nt.nodes['Render Layers'] if 'Render Layers' in nt.nodes else nt.nodes.new('CompositorNodeRLayers'); fo = nt.nodes.new('CompositorNodeOutputFile'); fo.base_path = str(saida); fo.format.file_format = 'OPEN_EXR'; fo.format.color_depth = '32'; fo.file_slots[0].path = 'fundo'; nt.links.new(rl.outputs['Depth'], fo.inputs[0])
(saida/'vale.json').write_text(json.dumps({'X0': X0, 'X1': X1, 'V0': V0, 'V1': V1, 'cima': cima.tolist(), 'dir': d.tolist(), 'recuo': 250, 'rios': [[[round(float(v), 2) for v in q] for q in R] for R in rios], 'meia': MEIA, 'corte': corte or [0, 1, 0, 1], **lugares}, separators=(',', ':')))
bpy.ops.render.render(write_still=True)
for nome, arq in (('cor', 'cor.exr'), ('fundo', f'fundo{cena.frame_current:04d}.exr')):
    im = bpy.data.images.load(str(saida/arq)); im.colorspace_settings.name = 'Non-Color'; w_, h_ = im.size; a = np.empty(w_*h_*im.channels, np.float32); im.pixels.foreach_get(a); a = a.reshape(h_, w_, im.channels); np.save(saida/(nome+'.npy'), a[..., :3] if nome == 'cor' else a[..., 0]); (saida/arq).unlink()
print('foto', LARG, ALT, f'{time.time()-T0:.0f} s')
