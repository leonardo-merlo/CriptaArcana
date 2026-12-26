"""Blender 4.2: blender -b --factory-startup -P pedra-negra.py"""
import bpy, bmesh, math, random
from pathlib import Path
from mathutils import Matrix, Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(91)
stone, pale, dark = 0x697789, 0x82909a, 0x374254
metal, gold, red = 0x302e36, 0xb67b38, 0x882135
bm = bmesh.new()

def piece(color, x, z, h, w, d, height, sides=0, taper=1, angle=0, bevel=0):
    # O eixo vertical do Blender é Z. A exportação glTF converte para Y.
    transform = Matrix.Translation((x,-z,h)) @ Matrix.Rotation(angle,4,'Y')
    previous=set(bm.verts)
    if sides:
        vs = bmesh.ops.create_cone(bm,cap_ends=True,segments=sides,radius1=w/2,
                                   radius2=w*taper/2,depth=height)['verts']
    else:
        vs = bmesh.ops.create_cube(bm,size=1)['verts']
        bmesh.ops.scale(bm,vec=(w,d,height),verts=vs)
    if bevel:
        edges = {e for v in vs for e in v.link_edges}
        bmesh.ops.bevel(bm,geom=list(edges)+vs,offset=bevel,segments=1,affect='EDGES')
    for v in set(bm.verts)-previous:
        v.co=transform @ v.co
        for f in v.link_faces:
            f.material_index=palette.index(color)

palette=[stone,pale,dark,metal,gold,red,0x191822,0x4a2420,0x596477]

def finish(name):
    mesh=bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.clear()
    attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for f in mesh.polygons:
        rgb=palette[f.material_index]
        value=random.uniform(.88,1.05)
        for i in f.loop_indices:
            attr.data[i].color_srgb=(*(value*((rgb>>n)&255)/255 for n in (16,8,0)),1)
        f.material_index=0
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location.x=len(bpy.context.scene.objects)*6

for i in range(3):
    piece(stone,0,0,0,1,1,1,bevel=.055+i*.017)
    for v in bm.verts:
        v.co+=Vector([random.uniform(-.026,.026) for _ in range(3)])
    finish('ashlar'+str(i))

for h,w,t,col in [(.22,1.9,.44,dark),(.52,1.76,.17,pale),(.72,1.62,.25,stone),
                  (1,1.43,.3,dark),(3.96,1.47,.23,dark),(4.16,1.64,.15,gold),
                  (4.4,1.78,.35,stone),(4.7,1.96,.23,pale),(4.9,1.64,.18,dark)]:
    piece(col,0,0,h,w,w,t,8)
for i in range(4):
    piece((stone,0x596477)[i%2],0,0,1.49+i*.68,1.36,1,.66,8)
for x in (-.45,.45):
    piece(pale,x,.5,2.5,.16,.22,2.76,bevel=.04)
piece(dark,0,.64,2.54,.63,.12,2.56,bevel=.05)
piece(gold,0,.72,3,.12,.08,1.48)
finish('pier')

for h,w,t,col,taper in [(.15,.96,.3,dark,.88),(.38,.79,.17,pale,.7),
        (.82,.52,.8,metal,1),(1.2,.66,.12,gold,1),(1.42,.6,.35,metal,1.75),
        (1.61,1.1,.09,gold,1),(1.68,1,.07,metal,1)]:
    piece(col,0,0,h,w,w,t,8,taper)
for i in range(8):
    a=i*math.pi/4
    piece(metal,.48*math.cos(a),.48*math.sin(a),1.75,.12,.12,.35,4,.1)
finish('brazier')

for i in range(11):
    a=(i-5)*math.pi/11
    piece(pale if i==5 else stone,2*math.sin(a),0,2.3+2*math.cos(a),
          .58,.95 if i==5 else .73,.94 if i==5 else .7,angle=a,bevel=.055)
for s in [-1,1]:
    for i in range(4):
        piece(stone,s*2,0,.29+i*.58,.7,.77,.57,bevel=.045)
    piece(pale,s*2,0,2.3,.89,.91,.18,bevel=.03)
for i in range(-5,6):
    h=2.3+math.sqrt(3.9-(i*.32)**2)
    piece(0x191822,i*.32,-.23,h/2,.34,.12,h)
    piece(metal,i*.32,.05,h/2,.115,.13,h)
    for y in [.61,2.12]:
        piece(gold,i*.32,.19,y,.08,.06,.08)
for y in [.61,2.12]:
    piece(metal,0,.13,y,3.65,.13,.18)
finish('gate')

piece(gold,0,0,3.78,1.78,.12,.12)
for i in range(-5,6):
    z=.09*math.cos(i*1.7)
    h=2.9-abs(i)*.14-random.uniform(0,.21)
    piece(red if abs(i)<5 else gold,i*.123,z,3.75-h/2,.13,.14,h)
    if abs(i)<4:
        for s in (-1,1):
            piece(gold,i*.123,z+.085,2.65+s*(.58-abs(i)*.15),.13,.04,.14)
finish('pennant')

for h,w in [(.1,1.18),(.45,1.06),(1.38,1.06),(1.64,1.12)]:
    piece(metal,0,0,h,w,1,.12,10)
for i in range(10):
    a=i*math.pi/5
    piece(metal,.48*math.cos(a),.48*math.sin(a),.85,.075,.075,1.6)
piece(metal,0,0,1.87,1.13,1,.38,10,.26)
piece(gold,0,0,2.1,.29,1,.15,8)
finish('cage')

bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_suffix('.glb')),
    export_format='GLB',export_materials='NONE',export_active_vertex_color_when_no_material=True)
