"""Arqueiro da Ordem, prancha elenco-v1. Blender 4.2."""
from pathlib import Path
import sys
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from formas import pleat, loft, oval, finish, band, keyhole, panel, clasp, lower_body

pine, teal, shade = 0x245548,0x467663,0x272536
coal, brass, wood, hide = 0x100F1C,0xEAAF58,0x925438,0x50312C
steel, tip, ember = 0x687683,0xFFE6A4,0xFF741D

loft(pine,[(0,.784,0,.285,.206),(0,1.133,0,.193,.158),(0,1.449,0,.337,.203)])
for s in (-1,1):
    for col,w,z in [(brass,1,.157),(pine,.898,.176)]:
        (pleat if col==pine else panel)(col,0,0,z,[(s*x*w,1-(1-y)*w) for x,y in
              [(.006,1.037),(.207,1.037),(.341,.66),(.214,.519)]])
    loft(pine,[(s*.21,.478,-.221,.108,.052),(s*.146,.92,-.127,.151,.105)],5)
band(hide,.965,.263,.204,.097)
clasp(0,1.006,.2,.085,.059,brass,coal)
loft(hide,[(0,1.059,0,.226,.17),(0,1.398,0,.32,.216)])
for s in [-1,1]:
    panel(wood,0,0,.187,[(s*x,y) for x,y in [(-.202,1.06),(-.124,1.059),(.248,1.357),(.175,1.38)]])
clasp(.08,1.286,.225,.046,.048,brass,hide)
loft(teal,[(0,1.331,0,.421,.233),(0,1.474,0,.308,.234),(0,1.533,0,.23,.2)])
band(brass,1.326,.426,.241,.024)
for side in (-1,1):
    pleat(teal,0,0,.229,[(side*u,v) for u,v in [(.016,1.49),(.21,1.495),(.28,1.419),(.066,1.363)]],.009)
oval(pine,0,1.499,0,.307,.086,.243)
keyhole(.256,1.401,.255,.374,brass)

# Aljava sobre o ombro, penas abertas em leque.
loft(hide,[(.018,.826,-.215,.099,.091),(.344,1.59,-.293,.14,.13)])
band(brass,1.547,.152,.152,.046,.344,-.293)
for i in range(4):
    x=.236+i*.066
    y=1.899+.083*(i%2)
    end=x+.095+i*.037
    loft(wood,[(x,1.524,-.292,.016,.018),(end,y,-.292,.02,.02)],4)
    loft(ember,[(end-.067,y-.153,-.292,.016,.022),(end,y,-.292,.044,.061)],4)
finish('coat')

# Capuz com a abertura angular contornada em ouro.
loft(pine,[(0,-.04,-.019,.289,.253),(0,.176,-.029,.253,.246),
           (0,.37,-.054,.207,.219),(0,.465,-.209,.124,.133),(0,.39,-.396,.011,.016)],9)
outline=[(0,.355),(.159,.239),(.201,.052),(.091,-.023),(-.087,-.023),(-.204,.052),(-.153,.239)]
for col,k,z in [(teal,1.213,.179),(brass,1.085,.214),(coal,1,.239)]:
    panel(col,0,.164,z,[(x*k,(y-.164)*k) for x,y in outline],.035)
for s in (-1,1):
    panel(0xFFB62C,0,.16,.276,[(s*.034,.01),(s*.124,.046),(s*.098,.004),(s*.061,-.008)])
loft(pine,[(0,-.048,.146,.242,.154),(0,.043,.168,.214,.136)],8)
finish('hood',(0,1.505,0))

# Os braços são esticados pelo jogo entre os ombros, cotovelos e mãos.
loft(shade,[(0,-.5,0,.066,.081),(0,.46,0,.098,.099)])
band(brass,.047,.141,.142,.061)
loft(teal,[(0,.106,0,.152,.148),(0,.54,0,.103,.105)])
finish('sleeve')
loft(wood,[(0,-.5,0,.066,.07),(0,.45,0,.093,.098)])
band(brass,-.308,.083,.088,.071)
band(hide,.173,.1,.105,.145)
oval(hide,0,-.5,0,.081,.214,.082,6)
finish('bracer')

# O encaixe da corda permanece em y = +/-1 e z = -0,12.
for s in (-1,1):
    profile=[(0,s*y,z,r,r) for y,z,r in
             [(0,0,.04),(.23,.066,.061),(.46,.088,.057),(.702,.018,.049),
              (.922,-.124,.036),(1,-.12,.032),(1.076,-.065,.008)]]
    loft(wood,profile[::s],6)
    oval(brass,0,s*.248,.064,.076,.067,.081,6)
    oval(brass,0,s*.957,-.112,.048,.067,.049,5)
    loft(brass,[(0,s*y,z,r,.014) for y,z,r in
         [(.289,.13,.036),(.46,.139,.034),(.695,.063,.023),(.89,-.071,.01)][::s]],4)
finish('bow')
loft(wood,[(0,-.51,0,.026,.026),(0,.41,0,.026,.026)],5)
loft(tip,[(0,.38,0,.088,.088),(0,.61,0,.004,.004)],5)
loft(ember,[(0,-.51,0,.071,.07),(0,-.33,0,.028,.028)],5)
finish('shaft')

lower_body(.166,.928,shade,hide,wood,brass)
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_suffix('.glb')),
    export_format='GLB',export_materials='NONE',export_active_vertex_color_when_no_material=True)
