"""Guarda da Ordem. Elenco v1, Blender 4.2."""
from pathlib import Path
import sys
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from formas import pleat, loft, oval, finish, panel, band, keyhole, clasp, lower_body, sword

iron, steel, rim = 0x38374A, 0x68728D, 0xD8D4CC
brass, coal, wine, ember = 0xECA451, 0x171321, 0x902534, 0xFF951F
leather=0x674137

# Placas dos quadris e tabardo da Ordem.
loft(iron,[(0,.826,0,.403,.297),(0,1.13,0,.302,.242),(0,1.49,0,.437,.288)])
for s in [-1,1]:
    for j in range(2):
        x=s*(.306-.036*j)
        band(brass,.786+.12*j,.148,.258,.023,x)
        loft(steel,[(x,.806+.12*j,0,.149,.26),(x-.035*s,.943+.12*j,0,.114,.224)])
for col,k,z in [(brass,1,.269),(wine,.902,.293)]:
    (pleat if col==wine else panel)(col,0,.849,z,[(-.122*k,.23),(.122*k,.23),(.154*k,-.201*k),(0,-.292*k),(-.154*k,-.201*k)])
keyhole(0,.75,.343,.314,brass)
band(leather,1.013,.367,.297,.132)
clasp(0,1.077,.28,.122,.082,brass,coal)
loft(steel,[(0,1.161,0,.329,.268),(0,1.423,0,.454,.337),(0,1.601,0,.382,.256)])
band(brass,1.171,.35,.28,.03)
for s in [-1,1]:
    panel(brass,0,0,.285,[(s*.09,1.39),(s*.323,1.548),(s*.29,1.59),(s*.08,1.437)])
keyhole(0,1.418,.328,.75,brass)
band(iron,1.516,.379,.288,.099)
band(brass,1.608,.38,.294,.032)
finish('cuirass')

# Elmo facetado, recorte em T e penacho que curva para trás.
loft(iron,[(0,-.101,0,.206,.207),(0,.098,0,.266,.254),(0,.286,0,.224,.219)])
band(brass,-.098,.219,.224,.029)
band(coal,.061,.26,.275,.119,z=.019)
for s in (-1,1):
    panel(ember,0,0,.291,[(s*.018,.094),(s*.17,.142),(s*.059,.139)],.009)
    panel(brass,0,0,.296,[(s*.02,.142),(s*.223,.184),(s*.217,.213),(s*.025,.179)])
    oval(brass,s*.233,.054,.04,.037,.052,.054,6)
panel(coal,0,.01,.246,[(-.033,-.101),(.033,-.101),(.053,.11),(-.053,.11)])
loft(steel,[(0,.176,.014,.276,.291),(0,.305,0,.237,.226),(0,.398,0,.132,.155)])
loft(brass,[(0,.135,.312,.031,.023),(0,.237,.286,.038,.026),(0,.391,.144,.035,.029)],5)
band(brass,.382,.105,.116,.058)
for s in [-1,0,1]:
    x=s*.044
    loft(wine if s else 0xC32B3D,[(x,.416,.02,.036,.06),(x,.576,.038,.056,.116),
                               (x,.663,-.102,.049,.189),(x,.694,-.203,.027,.119)],6)
    loft(wine if s else 0xC32B3D,[(x,.301,-.497,.009,.025),(x,.461,-.36,.047,.098),
                               (x,.605,-.257,.056,.114),(x,.676,-.196,.049,.114)],6)
finish('helm',(0,1.72,0))

for s in (-1,1):
    loft(coal,[(0,-.437,0,.115,.13),(0,0,0,.153,.147)])
    for y,r in [(-.188,.212),(-.092,.251)]:
        band(brass,y,r,.232,.038)
        loft(steel,[(0,y+.037,0,r,.23),(0,y+.136,0,r*.84,.185)])
    loft(steel,[(0,.029,0,.22,.204),(0,.159,0,.127,.148)])
    oval(brass,0,.151,0,.126,.034,.113,6)
    finish('swordArm' if s>0 else 'shieldArm',(s*.438,1.524,0))
    loft(steel,[(0,-.292,0,.109,.105),(0,0,0,.149,.157)])
    band(brass,-.265,.122,.122,.037)
    band(iron,-.136,.154,.152,.057)
    oval(iron,0,-.364,0,.124,.132,.114)
    finish('swordHand' if s>0 else 'shieldHand',(s*.438,1.121,0))

sword(.176,1.46)
finish('cleaver',(.438,.757,0))

# Orla dourada e fechadura sobre o escudo pontudo.
outline=[(0,.704),(.489,.474),(.427,-.186),(.26,-.504),(0,-.767),(-.26,-.504),(-.427,-.186),(-.489,.474)]
for col,k,z in [(iron,1,-.062),(brass,.985,.022),(leather,.881,.065),(wine,.838,.109)]:
    (pleat if col==wine else panel)(col,0,0,z,[(x*k,y*k) for x,y in outline],.087 if z<0 else .045)
for x,y in outline:
    oval(0xFFC877,x*.924,y*.924,.073,.024,.024,.017,4)
keyhole(0,.036,.191,1.36,brass)
finish('shield',(-.438,.757,.142))

lower_body(.22,.996,iron,coal,steel,brass)
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_suffix('.glb')),
    export_format='GLB',export_materials='NONE',export_active_vertex_color_when_no_material=True)
