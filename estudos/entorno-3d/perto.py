"""Grava sol, céu e sombra na cor das peças 3D de perto e exporta entorno.glb.   blender -b --factory-startup -P perto.py -- saida"""
import sys
from pathlib import Path
import bpy
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
from pecas import *
from mathutils import Vector
saida = Path(sys.argv[sys.argv.index('--')+1]).resolve(); saida.mkdir(parents=True, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); cena = bpy.context.scene; luzes(cena)
cena.render.engine = 'CYCLES'; cena.cycles.samples = 48; cena.cycles.max_bounces = 3; cena.render.threads_mode = 'FIXED'; cena.render.threads = 6; obs = []; total = 0
for n, (nome, faz, _, _) in enumerate(PERTO):
    p = Peca(900+n); faz(p); me = p.malha(nome); a = me.color_attributes.new('Luz', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = a; o = bpy.data.objects.new(nome, me); cena.collection.objects.link(o); obs.append(o); total += p.tris(); print(nome, p.tris(), 'triângulos')
for i, o in enumerate(obs):
    for q in obs: q.hide_render = q is not o; q.select_set(q is o)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
for o in obs:
    me = o.data; me.color_attributes.remove(me.color_attributes['Col']); a = me.color_attributes['Luz']; me.color_attributes.active_color = a; me.color_attributes.render_color_index = 0; C = np.empty(len(a.data)*4, np.float32); a.data.foreach_get('color', C); C = C.reshape(-1, 4)
    q = C[:, :3]; l = (q@np.array([.2126, .7152, .0722]))[:, None]; q = np.clip(l+(q-l)*1.12, 0, None); C[:, :3] = np.clip(q/(1+q*.18), 0, 1); C[:, 3] = 1; a.data.foreach_set('color', C.ravel()); print(o.name, 'cor média', C.mean(0).round(3)); me.materials.clear(); o.hide_render = False
bpy.ops.export_scene.gltf(filepath=str(saida/'entorno.glb'), export_format='GLB', export_materials='NONE', export_animations=False, export_active_vertex_color_when_no_material=True); print('total', total)
