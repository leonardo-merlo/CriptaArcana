"""Ent Adormecido. Referência: docs/referencias/ent-adormecido-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P ent.py [-- fotos PASTA]

Três pernas de raiz, braço curto à direita dele (A) e braço enorme à esquerda (B). 'palpebra' fecha os olhos para ele dormir como árvore.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, folha, fotografa, mistura, rgb, suave, uni
from conchas import Mancha
from mechas import curva, manta
from madeira import casca, copa, cordoes, galho, musgo, pe_de_raiz, torce

JUNTAS = {'bacia': (None,0,.95,0), 'torso': ('bacia',0,1.2,0), 'barba': ('torso',0,1.52,.44), 'palpebra': ('torso',0,1.8,.36),
          'bracoA': ('torso',-.46,1.62,.04), 'anteA': ('bracoA',-.84,1.42,.2), 'maoA': ('anteA',-.98,1.3,.44),
          'bracoB': ('torso',.46,1.58,.02), 'anteB': ('bracoB',.98,1.0,.12), 'maoB': ('anteB',1.3,.52,.3),
          'copa1': ('torso',-.48,2.78,-.04), 'copa2': ('torso',.72,2.36,-.12), 'copa3': ('torso',-.86,2.12,.0),
          'q1': ('bacia',-.42,.8,.06), 'j1': ('q1',-.68,.5,.1), 'q2': ('bacia',.02,.78,.24), 'j2': ('q2',.04,.5,.5), 'q3': ('bacia',.4,.8,-.2), 'j3': ('q3',.56,.5,-.42)}
N = list(JUNTAS); b = Bicho(JUNTAS, {n: .3 if n in ('bacia','torso') else .16 for n in N}, {'torso': (0,2.5,0), 'maoA': (-1.1,1.12,.6), 'maoB': (1.75,.05,.55), 'j1': (-.86,0,.14), 'j2': (.04,0,.74), 'j3': (.68,0,-.6), 'barba': (0,.9,.5)})
sorte = np.random.default_rng(21); mancha = Mancha(6, 5)
COR = (rgb(0x3b2521), rgb(0x7a5245), rgb(0xb0846a)); MUSGO, FOLHA = rgb(0x8ea233), rgb(0x86bf3c); pinta = casca(COR, mancha)

# ---------- Tronco torcido, forquilha e testa ----------
def eixo(y): return .05*np.sin(1.9*y), .03*np.cos(1.5*y)
V = Volume((-1.0,.55,-.75), (1.0,2.95,.8), .036); e, c = V.elipse, V.capsula
V.junta(e((0,.92,.0),(.5,.36,.46)), .05).junta(c((0,.95,0),(-.02,1.7,0),.44,.39), .1).junta(c((-.02,1.7,0),(.04,2.25,-.02),.37,.24), .12)
V.junta(c((-.1,2.2,-.02),(-.4,2.68,-.04),.17,.1), .12).junta(c((.1,2.2,0),(.34,2.55,.02),.2,.17), .1).junta(c((.34,2.55,.02),(.58,2.84,.02),.13,.07), .06)
V.junta(c((-.3,1.98,0),(-.72,2.02,.0),.13,.085), .1).junta(c((.22,1.98,-.04),(.62,2.26,-.12),.12,.075), .1).junta(c((-.36,1.9,.06),(-.46,2.18,.05),.1,.035), .08)
V.junta(c((-.32,1.62,.02),(-.5,1.62,.05),.2,.17), .1).junta(c((.3,1.6,0),(.5,1.56,.02),.24,.2), .12)
torce(V, eixo, 6, 3.4, .042)
V.junta(e((0,1.72,.26),(.29,.28,.2)), .08).corta(e((.135,1.745,.47),(.085,.055,.09),'s'), .02).junta(c((.05,1.83,.42),(.27,1.79,.33),.06,.05,'s'), .025).junta(c((0,1.86,.36),(0,1.7,.44),.055,.07), .04)
v, f = V.malha(2500, 1); b.arvore('tronco', v, f)
w = np.zeros((len(v), len(N))); t_ = suave(v[:,1], .98, 1.5); w[:,N.index('torso')] = t_; w[:,N.index('bacia')] = 1-t_
def rosto(p, n): r = pinta(p, n); return mistura(r, COR[0]*.6, (suave(np.hypot(np.abs(p[:,0])-.135, (p[:,1]-1.745)*1.5), .1, .06)*(p[:,2] > .3)*.85)[:,None])
b.poe(v, f, b.pinta(v, f, rosto, 1.4), w)
# Raízes torcidas em volta do tronco, menos por cima do rosto.
WT = lambda q: (lambda t: np.stack([t if n == 'torso' else 1-t if n == 'bacia' else 0*t for n in N], 1))(suave(q[:,1], .98, 1.5))
L_ = []
for i in range(13):
    a0 = 2*np.pi*i/13+sorte.normal(0, .1); y0, y1 = sorte.uniform(.62,.85), sorte.uniform(2.1,2.5); P_ = []
    for t in np.linspace(0, 1, 7):
        y = y0+(y1-y0)*t; a = a0+1.75*t; R_ = .6-.3*t
        if y > 1.5 and y < 2.02 and abs((a+np.pi) % (2*np.pi)-np.pi) < .95: 
            if len(P_) > 2: break
            P_ = []; continue
        P_.append((np.sin(a)*R_, y, np.cos(a)*R_))
    if len(P_) > 2: L_.append((P_, sorte.uniform(.05,.085)))
L_ += [([(-.2,1.98,.36),(-.12,2.2,.26),(-.26,2.45,.12),(-.38,2.66,.05)],.06),([(.02,1.95,.38),(.06,2.2,.26),(.22,2.45,.16),(.46,2.72,.1)],.065),([(.2,1.95,.32),(.2,2.2,.2),(.32,2.42,.12)],.05),([(-.3,1.9,.26),(-.4,1.75,.22),(-.44,1.6,.2),(-.36,1.4,.32)],.055),([(.32,1.92,.24),(.36,1.74,.26),(.36,1.5,.34),(.3,1.3,.4)],.055)]
cordoes(b, 'tronco', L_, COR, WT, sorte)
# ---------- Olhos sonolentos, pálpebras e nariz de galho quebrado ----------
for s in (-1, 1):
    o = A(s*.135,1.742,.395); d = uni(A(s*.25,-.05,1)); b.esfera(o, (.078,.05,.05), COR[0]*.4, 'torso', 8, frente=d); b.esfera(o+d*.026, (.064,.034,.036), rgb(0x7fd62a), 'torso', 9, luz=True, frente=d); b.esfera(o+d*.05, (.02,.03,.014), rgb(0xe6ff9a), 'torso', 6, luz=True, frente=d)
    # A pálpebra fica recolhida sob a sobrancelha. No jogo a junta desce e tapa o olho.
    b.tubo(curva([o+A(-s*.085,.045,.03),o+A(0,.062,.068),o+A(s*.09,.03,.012)], 5), [.02,.034,.038,.034,.016], np.array([COR[1],COR[2],COR[2],COR[1],COR[1]]), 'palpebra', 6)
    b.tubo(curva([o+A(-s*.08,.075,.05),o+A(s*.01,.1,.095),o+A(s*.16,.03,-.01)], 6), [.03,.055,.06,.055,.04,.02], np.array([COR[1],COR[2],COR[2],COR[1],COR[1],COR[0]]), 'torso', 6)
    b.tubo(curva([o+A(-s*.07,-.05,.05),o+A(0,-.066,.06),o+A(s*.09,-.04,.0)], 4), [.012,.022,.02,.008], COR[1]*.95, 'torso', 5)
galho(b, [(0,1.78,.4),(.01,1.7,.58),(.05,1.62,.74),(.08,1.585,.82)], [.085,.075,.062,.055], COR, 'torso', 7, 7, .08, sorte)
for x, y, L in ((.055,1.61,.09),(.1,1.59,.06),(.075,1.555,.075)): b.tubo([(x,y,.79),(x+.01,y,.8+L*.6),(x+.012,y+.004,.8+L)], [.026,.02,.004], np.array([COR[2],COR[2]*1.15,rgb(0xd9b48c)]), 'torso', 4)
b.tubo([(.05,1.6,.73),(.02,1.52,.77)], [.022,.012], COR[1], 'torso', 5)
# ---------- Pernas de raiz ----------
H = np.array([.62])
V = Volume((-1.2,-.03,-1.05), (1.2,1.02,1.15), .034); c = V.capsula
for (q, j), pe, ded in ((('q1','j1'),(-.8,0,.12),((-1.9,.3),(-.9,.32),(.3,.3),(2.9,.24))), (('q2','j2'),(.04,0,.62),((-.9,.3),(0,.34),(.9,.32))), (('q3','j3'),(.64,0,-.5),((1.9,.32),(2.8,.3),(.7,.28),(3.7,.26)))):
    a, k = (A(*JUNTAS[x][1:]) for x in (q, j)); V.junta(c(a, k, .2, .165), .03).junta(c(k, A(*pe)+A(0,.14,0), .16, .14), .05); pe_de_raiz(b, V, pe, ded, .12)
torce(V, lambda y: (0,0), 9, 5, .024); V.corta(V.y+0*V.x+0*V.z, .004)
v, f = V.malha(1750, 1); b.arvore('pernas', v, f); b.poe(v, f, b.pinta(v, f, pinta, 1.3, 2), b.pesos(v, ['bacia','q1','j1','q2','j2','q3','j3'], 6))
WP = lambda q: b.pesos(q, ['bacia','q1','j1','q2','j2','q3','j3'], 6)
cordoes(b, 'pernas', [([(x*.45+dx,.86,z*.45+dz),(x*.8+dx,.58,z*.8+dz),(x+dx*.8,.3,z+dz*.8),(x*1.12+dx*1.6,.07,z*1.12+dz*1.6)], .045) for x, z in ((-.78,.12),(.04,.58),(.62,-.46)) for dx, dz in ((.12,.1),(-.12,.1),(.1,-.12),(-.1,-.12))], COR, WP, sorte)
# ---------- Braço curto, com garras de galho ----------
W3 = lambda *n: (lambda P: b.pesos(np.atleast_2d(P), list(n), 6))
galho(b, [(-.4,1.62,.04),(-.64,1.55,.08),(-.84,1.42,.2),(-.94,1.34,.36),(-.98,1.3,.46)], [.16,.12,.1,.085,.09], COR, W3('torso','bracoA','anteA','maoA'), 9, 7, .08, sorte)
b.tubo([(-.82,1.43,.18),(-.92,1.5,.12),(-.98,1.53,.08)], [.05,.03,.006], COR[1], 'anteA', 5)
for P in ([(-.98,1.31,.42),(-1.14,1.34,.54),(-1.2,1.22,.66),(-1.13,1.12,.7)], [(-.97,1.3,.45),(-1.03,1.2,.62),(-.99,1.07,.68),(-.92,1.02,.62)], [(-.95,1.31,.44),(-.88,1.27,.62),(-.82,1.14,.68),(-.84,1.05,.62)], [(-1.0,1.32,.4),(-1.12,1.44,.46),(-1.22,1.48,.56)]): galho(b, P, [.055,.045,.032,.006], COR, 'maoA', 6, 5)
# ---------- Braço enorme, que arrasta no chão ----------
V = Volume((.25,-.03,-.45), (2.15,1.85,1.05), .034); c = V.capsula
V.junta(c((.42,1.6,.02),(.98,1.0,.12),.21,.17), .02).junta(c((.98,1.0,.12),(1.3,.52,.3),.17,.15), .05).junta(c((1.3,.52,.3),(1.42,.34,.36),.16,.15), .04)
for P in ([(1.4,.36,.36),(1.72,.24,.26),(2.0,.03,.24)], [(1.42,.34,.38),(1.72,.2,.52),(1.94,.03,.6)], [(1.4,.32,.4),(1.52,.2,.68),(1.62,.03,.88)], [(1.36,.32,.38),(1.26,.18,.6),(1.2,.03,.76)]):
    p = [A(*x) for x in P]; V.junta(c(p[0],p[1],.085,.066), .05).junta(c(p[1],p[2],.064,.028), .02)
torce(V, lambda y: (.42+(1.6-y)*.86, .02+np.clip(1.0-y,0,1)*.4), 6, 6, .024); V.corta(V.y+0*V.x+0*V.z, .004)
v, f = V.malha(1500, 1); b.arvore('bracoB', v, f); b.poe(v, f, b.pinta(v, f, pinta, 1.3, 3), b.pesos(v, ['torso','bracoB','anteB','maoB'], 6))
cordoes(b, 'bracoB', [([(.5+dx,1.6+dy,.02+dz),(.95-dx,1.03+dy,.12+dz),(1.28+dx,.54+dy,.3-dz*.5),p] , .045) for dx, dy, dz, p in ((.06,.06,.16,(1.52,.2,.68)),(-.08,-.08,.14,(1.26,.18,.6)),(.1,.1,-.12,(1.72,.24,.26)),(-.06,-.1,-.12,(1.4,.3,.3)))], COR, lambda q: b.pesos(q, ['torso','bracoB','anteB','maoB'], 6), sorte)
# ---------- Barba e musgos ----------
for i, (y, n, L, k) in enumerate(((1.2,4,.42,.72),(1.32,5,.42,.82),(1.44,6,.4,.92),(1.56,7,.34,1.02),(1.64,6,.26,1.12))):
    for j in range(n):
        x = (j-(n-1)/2)/max(1,n-1)*(.3+.075*i)*(1 if i < 4 else .8); z = .5-.34*(x/.5)**2+.02*i; o = A(x, y-.12*abs(x), z)
        manta(b, o, uni(A(x*1.4,.1,1)), uni(A(x*.35+sorte.normal(0,.06),-1,.05)), L*(1.1-.7*abs(x))*sorte.uniform(.92,1.1), .2, np.minimum(1, MUSGO*k*sorte.uniform(.93,1.08)), b.fixo('barba',1), .06)
b.poe(*(lambda V_: (lambda m: (m[0], m[1], MUSGO*.5))(V_.malha(120, 1)))(Volume((-.36,.98,.1),(.36,1.72,.6),.03).junta(Volume((-.36,.98,.1),(.36,1.72,.6),.03).elipse((0,1.42,.36),(.25,.3,.15)), .01)), 'barba')
P = lambda a, d, n, r: [A(*mistura(A(*a), A(*d), t))+sorte.normal(0, r, 3) for t in np.linspace(0, 1, n)]
WB = lambda q: b.pesos(q, ['torso','bracoB','anteB','maoB'], 6)
musgo(b, 'bracoB', [q for h in (.0,.16,.32) for q in P((.86-h,1.32+h*.98,.3),(.92-h,1.3+h*1.0,-.22),4,.03)]+[q for h in (.0,.16,.32) for q in P((.86-h+.1,1.36+h*.98,.24),(.92-h+.08,1.36+h*1.0,-.14),3,.02)], .34, .21, MUSGO, WB, sorte, (.62,-.75,0), .12)
musgo(b, 'bracoB', [(1.24,.78,.3),(1.3,.76,.18),(1.12,.95,.3),(1.2,.94,.14),(1.02,1.08,.28),(1.1,1.08,.12)], .28, .17, MUSGO, WB, sorte, (.5,-.8,.15), .1)
musgo(b, 'tronco', [(-.6,1.62,.24),(-.62,1.7,.08),(-.5,1.76,.18),(-.52,1.8,.04)], .24, .17, MUSGO, 'torso', sorte, (-.5,-.8,.2), .1)
musgo(b, 'pernas', [(-.76,.42,.26),(-.7,.52,.26),(-.84,.4,.16),(.06,.42,.72),(-.02,.54,.66),(.1,.56,.66),(.72,.42,-.4),(.66,.54,-.32)], .2, .14, MUSGO, lambda q: b.pesos(q, ['q1','j1','q2','j2','q3','j3'], 6), sorte, (0,-1,.1), .08)
# ---------- Copas e ninho ----------
copa(b, (-.5,2.84,-.04), .42, FOLHA, 'copa1', sorte); copa(b, (.74,2.4,-.13), .37, FOLHA, 'copa2', sorte); copa(b, (-.88,2.14,.0), .32, FOLHA, 'copa3', sorte)
ninho = A(.3,2.76,.04); PALHA = rgb(0x9a6844)
for i in range(26):
    a = sorte.uniform(0, 6.3); y = sorte.uniform(-.07,.07); r = .2+.03*np.cos(y*18)+sorte.normal(0,.012); g = sorte.uniform(.7,1.3); q = [ninho+A(np.cos(a+g*k)*r*1.1, y+sorte.normal(0,.014), np.sin(a+g*k)*r) for k in (-.5,0,.5)]; b.tubo(q, [.011,.02,.01], PALHA*sorte.uniform(.65,1.25), 'torso', 4)
b.esfera(ninho-A(0,.07,0), (.17,.05,.16), PALHA*.5, 'torso', 8)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    d = sys.argv[-1]+'/ent'
    fotografa(d, [('frente',(.3,1.5,13),(.35,1.5,0),3.5),('lado',(13,1.5,0),(0,1.5,.1),3.5),('costas',(.3,1.5,-13),(.3,1.5,0),3.5),('rosto',(1.0,2.0,4),(.05,1.75,.2),1.6),('jogo',(3,9,8),(.3,1.4,0),3.6),('outro',(5,2.4,5),(.3,1.4,0),3.4)])
    folha(d, ['frente','lado','costas','rosto','jogo','outro'])
