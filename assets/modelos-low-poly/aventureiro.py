"""Aventureiro da prancha elenco-v1. Blender 4.2."""
from math import sin, cos
import sys
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from formas import pleat, loft, oval, finish, face, verts, panel, band, clasp, lower_body, sword

navy, leather, boots = 0x322C42, 0x935034, 0x492837
steel, edge, gold = 0x8992A6, 0xE1DAD1, 0xFFB452
red, silk, shadow = 0xDB1436, 0xFF4935, 0x86132F
skin, hair, locks = 0xF2A276, 0x211824, 0x443245

# Cintura estreita e abas laterais sobrepostas.
loft(navy,[(0,.83,0,.276,.188),(0,1.13,0,.178,.143),(0,1.44,0,.293,.177)])
for s in [-1,1]:
    loft(boots,[(s*.208,.708,-.01,.118,.213),(s*.13,1,0,.1,.172)],6)
    pleat(shadow,0,0,.19,[(s*x,y) for x,y in [(.11,.95),(.232,.96),(.307,.719),(.103,.811)]])
panel(red,.031,.838,.21,[(-.095,.143),(.072,.143),(.099,-.17),(-.02,-.239),(-.076,-.187)])
pleat(navy,.031,.838,.229,[(-.068,.13),(.059,.13),(.084,-.16),(-.02,-.213),(-.061,-.17)])
band(leather,.956,.253,.202,.095)
clasp(0,1.005,.198,.085,.062,gold,boots)
for s in [-1,1]:
    oval(gold,.148*s,1.01,.154,.015,.017,.016,4)
for y in [1.1,1.187]:
    loft(0x514458,[(0,y,0,.208,.154),(0,y+.066,0,.223,.17)])
loft(steel,[(0,1.233,0,.233,.178),(0,1.352,.013,.302,.231),(0,1.46,0,.283,.18)])
band(gold,1.225,.242,.187,.026)
band(skin,1.423,.112,.113,.189)
oval(shadow,0,1.472,0,.296,.092,.228,10)
oval(red,0,1.518,.012,.267,.083,.214,10)
oval(silk,0,1.557,-.012,.233,.04,.206)
oval(gold,-.038,1.465,.215,.073,.083,.029)
oval(0x40F1DC,-.038,1.465,.241,.05,.063,.021)
finish('coat')

# A origem no pescoço permite virar a cabeça sem deslocar o rosto.
loft(skin,[(0,.018,.097,.066,.061),(0,.077,.04,.142,.135),(0,.166,.027,.171,.16),
           (0,.257,.02,.16,.154),(0,.327,0,.099,.094)],10)
oval(skin,0,.128,.178,.026,.033,.024,5)
panel(0x91392F,0,.075,.172,[(-.039,.01),(.037,.008),(0,-.003)],.003)
oval(hair,0,.199,-.073,.193,.193,.161,10)
loft(hair,[(0,.241,0,.191,.188),(0,.33,-.012,.17,.158),(0,.394,-.056,.083,.099)],10)
for s in [-1,1]:
    panel(hair,0,.159,.18,[(s*.026,0),(s*.12,.021),(s*.088,-.021),(s*.051,-.018)],.006)
    panel(locks,0,.19,.184,[(s*.027,0),(s*.125,.022),(s*.112,.04),(s*.036,.011)],.006)
    oval(0xFFEBBC,s*.067,.155,.187,.009,.007,.004,4)
    oval(gold,s*.159,.068,.029,.017,.037,.019,5)
    loft(locks,[(s*.151,.025,.121,.008,.008),(s*.168,.212,.092,.046,.074),
                (s*.122,.319,.106,.088,.073),(s*.023,.373,.047,.049,.065)],6)
oval(red,0,.342,-.191,.096,.083,.072)
finish('head',(0,1.533,0))

for i in range(9):
    r=.094-i*.006
    oval(locks if i%2 else hair,.031*(-1)**i,-.074*i,-.086*i,r,r*1.12,r*1.29,6)
band(gold,-.646,.059,.061,.043,z=-.713,n=6)
loft(hair,[(0,-.808,-.799,.032,.031),(0,-.638,-.718,.057,.062)],6)
finish('braid',(0,1.891,-.209))

for s in [-1,1]:
    loft(skin,[(0,-.367,0,.071,.074),(0,-.213,0,.082,.088),(0,-.078,0,.103,.103)])
    band(boots,-.172,.106,.113,.041)
    w=.166 if s<0 else .143
    band(gold,-.11,w+.008,.17,.032)
    loft(steel,[(0,-.079,0,w+.014,.181),(0,.025,0,w,.155),(0,.099,0,.085,.094)])
    oval(edge,0,.094,0,.081,.023,.092,6)
    finish('weaponArm' if s>0 else 'freeArm',(s*.302,1.426,0))
    loft(boots,[(0,-.275,0,.068,.065),(0,.019,0,.105,.101)])
    band(gold,-.041,.108,.109,.04)
    band(leather,-.223,.086,.084,.05)
    oval(boots,0,-.317,0,.081,.102,.083)
    oval(leather,-s*.063,-.29,.041,.036,.053,.036,5)
    finish('swordElbow' if s>0 else 'freeElbow',(s*.302,1.088,0))

lower_body(.167,.925,navy,boots,steel,gold)
sword(.123,1.385)
finish('travelBlade')

for side,length,width in [(-1,1.64,.39),(1,1.24,.295)]:
    for j in range(10):
        t=j/9
        for i in range(5):
            u=i/4
            x=side*(.085+.29*t)+.122*sin(7*t)+(u-.5)*width*(.6+.65*t)
            y=-t*length*.42+.105*sin(8*t)+.069*cos(8*u+t*2)+.027*sin(15*u-4*t)
            z=t*length-(.18*abs(u-.5)+.083*(i%2) if j==9 else 0)
            v=len(verts)
            verts.append((x,z,y))
            if j and i:
                face((v-6,v-5,v,v-1),[red,shadow,red,silk][i-1])
finish('scarf',(0,1.51,-.172))

bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_suffix('.glb')),
    export_format='GLB',export_materials='NONE',export_active_vertex_color_when_no_material=True)

