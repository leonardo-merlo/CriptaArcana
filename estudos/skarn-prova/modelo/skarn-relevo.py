"""Acabamento do Skarn aprovado: o mesmo modelo, com sombra dos cantos calculada uma vez e coordenadas para o relevo.

    blender -b --factory-startup --python-exit-code 1 -P skarn-relevo.py              o modelo
    blender -b --factory-startup --python-exit-code 1 -P skarn-relevo.py -- texturas  as duas texturas

Roda assets/modelos-low-poly/criaturas/skarn.py sem mudar nada nele. Grava ao lado deste arquivo:
skarn.glb (mesma malha, com três pares de números por canto) e as texturas repetíveis escama.png e gelo.png.
Pares: 1 posição na textura. 2 quanto é gelo e força do relevo. 3 sombra do canto (1 = livre).
"""
from pathlib import Path
import sys, tempfile
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
AQUI = Path(__file__).resolve().parent
FONTE = AQUI.parents[2]/'assets/modelos-low-poly/criaturas'
sys.path.insert(0, str(FONTE)); sys.dont_write_bytecode = True
RAIOS, ALCANCE = 40, 1.0

def amostras():
    z = (np.arange(RAIOS)+.5)/RAIOS; a = np.arange(RAIOS)*2.399963; r = np.sqrt(1-z*z)
    return np.stack([r*np.cos(a), r*np.sin(a), z], 1)

def acabamento(destino):
    obs = [o for o in bpy.data.objects if o.type == 'MESH']; V, F = [], []
    for o in obs:
        n = len(V); V += [v.co[:] for v in o.data.vertices]; F += [[n+i for i in p.vertices] for p in o.data.polygons]
    arv = BVHTree.FromPolygons(V, F); dirs = amostras()
    for o in obs:
        me = o.data; [me.uv_layers.new(name=n) for n in ('relevo', 'tipo', 'canto')]; uv = [me.uv_layers[n] for n in ('relevo', 'tipo', 'canto')]; cor = me.color_attributes['Color']
        for p in me.polygons:
            n = np.array(p.normal); c0 = np.array(p.center); q = p.normal.to_track_quat('Z', 'Y').to_matrix(); D = dirs@np.array(q).T
            c = np.mean([cor.data[i].color_srgb[:3] for i in p.loop_indices], 0); r, g, b = c
            gelo = 1. if b-r > .24 and b > .55 else 0.; neve = min(c) > .5 and b > r and not gelo
            # O desenho escorre como as escamas: para baixo no tronco, para trás na cauda.
            fluxo = np.array((0, 1., 0)) if c0[1] > .9 else np.array((0, .25, -1.)); t = fluxo-n*(fluxo@n)
            if np.linalg.norm(t) < .2: t = np.array((1., 0, 0))-n*n[0]
            t /= np.linalg.norm(t); s = np.cross(t, n); forca = 0. if 'luz' in o.name else .3 if neve else 1.
            for i, k in zip(p.loop_indices, p.vertices):
                v = np.array(me.vertices[k].co); x = v+(c0-v)*.16+n*.006; livre = 0
                if 'luz' not in o.name:
                    for d in D:
                        h = arv.ray_cast(Vector(x), Vector(d), ALCANCE); livre += 1 if h[0] is None else .75*(h[3]/ALCANCE)
                    livre /= RAIOS
                else: livre = 1
                uv[0].data[i].uv = (v@s*.62, v@t*.62); uv[1].data[i].uv = (gelo, forca); uv[2].data[i].uv = (livre, 0)
        print(o.name, len(me.polygons), 'faces; sombra média', round(float(np.mean([d.uv[0] for d in uv[2].data])), 2))
    bpy.ops.export_scene.gltf(filepath=str(destino), export_format='GLB', export_materials='NONE', export_animations=False, export_active_vertex_color_when_no_material=True)

# ---------- texturas que se repetem sem emenda ----------
N = 512
def ruido(sem, n):
    """Ruído suave e repetível: n ondas por lado."""
    g = np.random.default_rng(sem).random((n, n)); u = np.arange(N)/N*n; i = u.astype(int); f = u-i; f = f*f*(3-2*f); j = (i+1) % n
    a = g[np.ix_(i, i)]*(1-f)+g[np.ix_(i, j)]*f; b = g[np.ix_(j, i)]*(1-f)+g[np.ix_(j, j)]*f; return a*(1-f[:, None])+b*f[:, None]
def celulas(sem, nx, ny, torto=.0):
    """Distância à borda de placas irregulares e um número por placa."""
    r = np.random.default_rng(sem); y, x = np.mgrid[0:N, 0:N]/N; x = x+torto*(ruido(sem+1, 8)-.5); y = y+torto*(ruido(sem+2, 8)-.5)
    d1 = np.full((N, N), 9.); d2 = d1.copy(); dono = np.zeros((N, N))
    for j in range(ny):
        for i in range(nx):
            px, py = (i+.5*(j % 2)+r.uniform(.2, .8))/nx, (j+r.uniform(.2, .8))/ny; val = r.random()
            dx = (x-px+.5) % 1-.5; dy = (y-py+.5) % 1-.5; d = np.hypot(dx*nx, dy*ny)
            m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); dono = np.where(m, val, dono); d1 = np.where(m, d, d1)
    return d2-d1, dono
def sv(x, a, b): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def grava(nome, h, tom, forca):
    dx = (np.roll(h, -1, 1)-np.roll(h, 1, 1))*N/2*forca; dy = (np.roll(h, -1, 0)-np.roll(h, 1, 0))*N/2*forca
    l = np.sqrt(dx*dx+dy*dy+1); im = np.ones((N, N, 4), np.float32); im[..., 0] = .5-.5*dx/l; im[..., 1] = .5-.5*dy/l; im[..., 2] = np.clip(tom, 0, 1)
    b = bpy.data.images.new(nome, N, N); b.colorspace_settings.name = 'Non-Color'; b.pixels = im.ravel(); b.filepath_raw = str(AQUI/f'{nome}.png'); b.file_format = 'PNG'; b.save(); print(nome, 'ok')
def texturas():
    # Escama: placas largas com rachaduras fundas, estrias no sentido do corpo e lascas na borda.
    b, k = celulas(4, 3, 4, .16); b2, k2 = celulas(9, 7, 9, .1); y, x = np.mgrid[0:N, 0:N]/N
    racha = 1-sv(b, .0, .13); fina = (1-sv(b2, 0, .1))*sv(ruido(31, 5), .45, .7)
    estria = np.abs(np.sin(np.pi*(9*x+1.6*ruido(5, 4)+.5*ruido(6, 16))))**.6*sv(ruido(7, 6), .3, .7)
    h = .030*sv(b, 0, .3)+.010*k+.007*estria-.010*fina+.006*ruido(8, 24)
    grava('escama', h, .62+.14*(k-.5)+.16*sv(b, .1, .35)*(1-sv(b, .35, .8))-.52*racha-.2*fina+.1*(estria-.5)+.12*(ruido(12, 10)-.5), 1.5)
    # Gelo: planos quebrados, riscos claros por dentro.
    b, k = celulas(17, 3, 3, .05); b2, k2 = celulas(23, 6, 5, .04); inc = (k-.5)*x*0
    veio = 1-sv(b, 0, .06); veio2 = (1-sv(b2, 0, .05))*sv(ruido(41, 4), .4, .65)
    h = .022*k+.009*k2+.010*ruido(19, 6); h = sum(np.roll(np.roll(h, i, 0), j, 1) for i in (-2, 0, 2) for j in (-2, 0, 2))/9
    grava('gelo', h, .5+.22*(k-.5)+.12*(k2-.5)+.42*veio+.24*veio2, 1.3)

import escultura
original = escultura.Bicho.exporta
def exporta(self, destino):
    with tempfile.TemporaryDirectory() as t: original(self, Path(t)/'antes.glb')
    acabamento(AQUI/'skarn.glb')
escultura.Bicho.exporta = exporta
if 'texturas' in sys.argv: texturas(); raise SystemExit
f = FONTE/'skarn.py'
exec(compile(f.read_text(encoding='utf8'), str(f), 'exec'), {'__name__': 'skarn', '__file__': str(f)})
