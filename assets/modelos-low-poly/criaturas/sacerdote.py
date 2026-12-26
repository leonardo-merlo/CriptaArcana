"""Sacerdote-Chacal. Referência: docs/referencias/sacerdote-chacal-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P sacerdote.py [-- fotos PASTA]

Em pé, braços soltos. O cajado fica na mão direita dele (A), em pé. A túnica fecha as pernas: só os pés aparecem.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni
from conchas import manto, placa
from faixas import tira

JUNTAS = {'bacia': (None,0,1.0,0), 'torso': ('bacia',0,1.16,0), 'cabeca': ('torso',0,1.84,.0), 'barra': ('bacia',0,.7,0), 'saiaF': ('bacia',0,1.12,.19), 'saiaT': ('bacia',0,1.12,-.17)}
JUNTAS.update(espelha({}, {'braco': ('torso',.27,1.63,-.01), 'ante': ('braco',.27,1.28,-.01), 'mao': ('ante',.27,.95,-.01), 'orelha': ('cabeca',.07,2.12,-.02), 'pe': ('bacia',.12,.1,0)}))
JUNTAS['cajado'] = ('maoA',-.27,.95,-.01)
b = Bicho(JUNTAS, {n: .16 for n in JUNTAS}, {'cabeca': (0,2.1,.3), 'barra': (0,.1,0), 'cajado': (-.27,2.0,-.01), 'maoA': (-.27,.85,0), 'maoB': (.27,.85,0), 'saiaF': (0,.5,.3), 'saiaT': (0,.5,-.3), 'peA': (-.12,.02,.2), 'peB': (.12,.02,.2), 'orelhaA': (-.09,2.5,0), 'orelhaB': (.09,2.5,0)})
sorte = np.random.default_rng(5)
PELO, PELO2, PELO3 = rgb(0x37333f), rgb(0x575263), rgb(0x1d1a24)
PANO, PANO2, PANO3 = rgb(0xc9ac86), rgb(0xe4cba6), rgb(0x8a6d58)
OURO, OURO2, OURO3 = rgb(0xc98d34), rgb(0xf2c672), rgb(0x6f4720)
AZUL, AZUL2, AZUL3 = rgb(0x34386e), rgb(0x4c5292), rgb(0x20223f)
tr = ['bacia','torso']; pt = lambda V: b.pesos(V, tr)
def saia(V):
    W = np.zeros((len(V), len(b.nomes))) if hasattr(b, 'nomes') else None
    k = suave(V[:,1], .95, .35)
    for n, x in (('bacia', 1-k), ('barra', k)): W[:, list(b.nomes).index(n)] = x
    return W
# ---------- Túnica até o chão, pregas e barra dourada ----------
f_ = lambda t: mistura(PANO, PANO2, .5+.5*np.cos(t))
manto(b, [(1.2,0,0,.215,.165,PANO),(1.0,0,0,.245,.2,f_),(.72,0,0,.27,.235,f_),(.42,0,0,.3,.265,f_),(.25,0,0,.32,.285,PANO)], saia, 24, .013, dentro=PANO3*.6)
for y0, y1, c in ((.25,.215,OURO2),(.215,.175,PANO),(.175,.1,OURO)): manto(b, [(y0,0,0,.322+(.25-y0)*.12,.287+(.25-y0)*.12,c),(y1,0,0,.33+(.25-y1)*.14,.295+(.25-y1)*.14,c*.92)], saia, 24, (.013,.013), dentro=PANO3*.6)
# ---------- Tronco ----------
manto(b, [(1.74,0,-.02,.12,.11,PANO),(1.66,0,-.02,.24,.155,f_),(1.52,0,-.01,.265,.18,f_),(1.34,0,0,.23,.175,f_),(1.16,0,0,.21,.165,PANO)], pt, 18, .006)
for y0, y1, r, c in ((1.3,1.235,.225,AZUL2),(1.24,1.17,.232,AZUL),(1.18,1.1,.238,AZUL2)): manto(b, [(y0,0,0,r-.012,r*.78,c),((y0+y1)/2,0,0,r+.012,r*.86,c*1.08),(y1,0,0,r-.006,r*.8,c*.8)], 'bacia', 16)
for s in (-1, 1):
    P = [(s*.2,1.68,.09),(s*.165,1.56,.165),(s*.11,1.42,.185),(s*.05,1.27,.195)]; N = [(s*.2,.4,1),(s*.2,.1,1),(s*.1,0,1),(0,0,1)]
    tira(b, P, N, .125, pt, sorte, 1, .03, (AZUL,AZUL2,AZUL3)); tira(b, [A(*p)+A(-s*.062,-.01,.006) for p in P], N, .02, pt, sorte, 1, .034, (OURO,OURO2,OURO3))
# Faixa que cai do quadril esquerdo e dá a volta por trás
C_ = [(.02,1.14,.2),(.17,1.06,.18),(.27,.96,.06),(.25,.92,-.13),(.1,1.0,-.23),(-.08,1.12,-.2)]; tira(b, C_, [(x,.1,z) for x, y, z in C_], .17, 'bacia', sorte, 1, .04, (AZUL,AZUL2,AZUL3))
tira(b, [A(x*1.0,y-.09,z)+uni((x,0,z))*.012 for x, y, z in C_], [(x,.1,z) for x, y, z in C_], .025, 'bacia', sorte, 1, .035, (OURO,OURO2,OURO3))
def pano(junta, z0, L, w, s, x0=0):
    q = lambda x, y, k: A(x0+x, y, s*(z0+.06*(1.12-y)/.7+k)); T = [1.12,.9,.68,1.12-L]
    for k, m, c, f in ((.02,1.,OURO,1),(.032,.8,AZUL,1),(.0,.98,AZUL3,-1)):
        P = np.array([q(x*w*m, y, k) for y in T for x in (-1,0,1)]+[q(0,1.12-L-(.11 if m > .9 else .075),k)]); F = [(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3) for i in range(3) for j in range(2)]+[(9,10,12),(10,11,12)]; nn = np.cross(P[1]-P[0], P[3]-P[0])
        b.poe(P, F if nn[2]*s*f > 0 else [t[::-1] for t in F], [np.clip(c*sorte.uniform(.95,1.07), 0, 1) for _ in F], junta)
    return q
q = pano('saiaF', .205, .72, .125, 1); pano('saiaT', .2, .66, .1, -1, .02)
c = q(0,.56,.036); b.esfera(c, (.05,.05,.02), OURO2, 'saiaF', 9)
for i in range(8): a = i*np.pi/4; d = A(np.sin(a),np.cos(a),0); b.tubo([c+d*.055, c+d*.1], [.014,.003], np.array([OURO,OURO2]), 'saiaF', 4)
# ---------- Gola larga de ouro, em gomos ----------
g = lambda k: (lambda t: OURO*k*(1.13 if int(np.degrees(t)/15) % 2 else .97))
manto(b, [(1.8,0,-.01,.125,.12,OURO3),(1.815,0,-.01,.145,.14,OURO2),(1.785,0,-.01,.165,.155,OURO3)], 'torso', 24); manto(b, [(1.79,0,-.01,.16,.15,g(1)),(1.735,0,0,.29,.225,g(1.05)),(1.7,0,0,.375,.27,g(.96))], 'torso', 24); manto(b, [(1.703,0,0,.37,.265,OURO3),(1.712,0,0,.385,.28,OURO2),(1.665,0,0,.41,.3,OURO),(1.64,0,0,.395,.285,OURO3)], 'torso', 24, dentro=OURO3*.7)
manto(b, [(1.65,0,0,.36,.25,PANO),(1.62,0,0,.4,.262,PANO2),(1.59,0,0,.41,.265,PANO)], 'torso', 20, dentro=PANO3*.6); manto(b, [(1.59,0,0,.414,.269,OURO2),(1.562,0,0,.42,.272,OURO)], 'torso', 20, dentro=OURO3)
# ---------- Braços: manga larga, punho dourado e mão escura ----------
for s, l in ((-1,'A'),(1,'B')):
    o, c, m = (A(*JUNTAS[n+l][1:]) for n in ('braco','ante','mao'))
    b.tubo([o+A(-s*.04,.0,0), o+A(0,-.06,0), c+A(0,.06,0), c-A(0,.02,0)], [.1,.115,.112,.105], np.array([PANO,PANO2,PANO,PANO]), 'braco'+l, 10)
    manto(b, [(c[1]+.05,c[0],c[2],.1,.1,PANO),(c[1]-.06,c[0],c[2]-.02,.125,.14,PANO2),(c[1]-.2,c[0],c[2]-.05,.135,.19,PANO)], 'ante'+l, 12, .008, dentro=PANO3*.55); manto(b, [(c[1]-.2,c[0],c[2]-.05,.138,.193,OURO2),(c[1]-.235,c[0],c[2]-.058,.142,.2,OURO)], 'ante'+l, 12, (.008,.008), dentro=OURO3)
    b.tubo([c-A(0,.02,0), c+A(0,-.2,0), m+A(0,.02,0)], [.05,.046,.036], np.array([PELO,PELO2,PELO]), 'ante'+l, 8); manto(b, [(m[1]+.1,m[0],m[2],.05,.05,OURO3),(m[1]+.095,m[0],m[2],.058,.058,OURO2),(m[1]+.05,m[0],m[2],.056,.056,OURO),(m[1]+.045,m[0],m[2],.044,.044,OURO3)], 'ante'+l, 9)
    V = Volume(m-A(.1,.12,.1), m+A(.1,.09,.12), .0085); V.junta(V.elipse(m+A(0,-.01,-.005),(.042,.055,.045)), .01)
    for i in range(4): y = .036-.026*i; V.junta(V.capsula(m+A(s*.036,y,.0),m+A(s*.02,y-.004,.052),.0165,.016), .004).junta(V.capsula(m+A(s*.02,y-.004,.052),m+A(-s*.03,y-.006,.045),.0155,.0125), .004)
    V.junta(V.capsula(m+A(-s*.03,.02,.0),m+A(-s*.035,.042,.045),.017,.014), .005); v, f = V.malha(360, 1); v = m+(v-m)*1.3; b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(PELO3, PELO2, np.clip(.45+.4*n[:,1]+.35*n[:,2], 0, 1)[:,None]), 1., 5), 'mao'+l)
# ---------- Pés de chacal ----------
    x = s*.12; V = Volume((x-.12,-.01,-.13), (x+.12,.2,.3), .014); V.junta(V.capsula((x,.14,-.03),(x,.07,.06),.055,.055), .02).junta(V.elipse((x,.05,.1),(.07,.05,.12)), .02)
    for i in range(4): V.junta(V.capsula((x+(i-1.5)*.036,.045,.15),(x+(i-1.5)*.042,.028,.225),.026,.022), .006)
    V.corta(V.y+0*V.x+0*V.z, .004); v, f = V.malha(300, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(PELO3, PELO2, np.clip(.2+.7*n[:,1], 0, 1)[:,None]), 1., 5), 'pe'+l)
    for i in range(4): b.tubo([(x+(i-1.5)*.042,.028,.235),(x+(i-1.5)*.044,.012,.27)], [.011,.002], np.array([rgb(0xb09a80),rgb(0xe8dcc0)]), 'pe'+l, 4)
# ---------- Cabeça de chacal ----------
V = Volume((-.17,1.7,-.2), (.17,2.26,.5), .0105); e, c = V.elipse, V.capsula
V.junta(c((0,1.72,-.02),(0,1.93,-.01),.105,.078), .02).junta(e((0,2.06,.02),(.092,.095,.125)), .05).junta(c((0,2.045,.1),(0,2.0,.245),.068,.045), .035).junta(c((0,2.0,.245),(0,1.99,.335),.045,.034), .015).junta(c((0,1.985,.08),(0,1.962,.285),.045,.023), .012)
for s in (-1, 1): V.junta(c((s*.022,2.118,.125),(s*.082,2.142,.08),.017,.014), .012).junta(e((s*.062,2.02,.06),(.035,.045,.06)), .02).corta(c((s*.042,2.088,.145),(s*.077,2.106,.105),.016,.013), .006)
V.corta(c((-.06,1.98,.25),(.06,1.98,.25),.0045,.0045)*1., .003); v, f = V.malha(1300, 1); b.arvore('cab', v, f)
b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(mistura(PELO3, PELO, suave(n[:,1]+.3*n[:,2], -.9, .3)[:,None]), PELO2, (suave(n[:,1], .2, 1.)*.8)[:,None]), 1., 5), 'cabeca')
b.esfera((0,2.004,.356), (.025,.018,.018), PELO3*.6, 'cabeca', 8)
for s in (-1, 1):
    q_, n = b.perto('cab', (s*.075,2.094,.14)); fr = uni(n+A(0,0,.5)); b.esfera(q_+n*.003, (.024,.0125,.011), rgb(0xffb21c), 'cabeca', 8, luz=True, frente=fr); b.esfera(q_+n*.011, (.008,.011,.005), PELO3*.4, 'cabeca', 6, frente=fr)
    o = A(s*.056,2.095,-.02); T_ = [(0,.042,.055),(.12,.058,.065),(.26,.042,.05),(.42,.004,.006)]; V_ = []; 
    for h, w, g_ in T_:
        p = o+A(s*(.02+.1*h),h,-.03*h); V_ += [p+A(-w,0,.012), p+A(-w*.62,0,.026), p+A(0,0,-.008), p+A(w*.62,0,.026), p+A(w,0,.012), p+A(0,0,-g_)]
    cs = [PELO,PELO3,rgb(0x8a5a50),PELO3,PELO2,PELO]; fs = [(i*6+j,i*6+(j+1)%6,i*6+6+(j+1)%6,i*6+6+j) for i in range(3) for j in range(6)]; V_ = np.array(V_); q_ = fs[5]; k = np.cross(V_[q_[1]]-V_[q_[0]], V_[q_[3]]-V_[q_[0]])@(V_[q_[0]]-o-A(0,0,.02)) > 0
    b.poe(V_, fs if k else [t[::-1] for t in fs], [[PELO2,rgb(0x7d5049),rgb(0x935f55),PELO2,PELO,PELO][j] for i in range(3) for j in range(6)], 'orelha'+('A' if s < 0 else 'B'))
# ---------- Cajado do sol ----------
o = A(*JUNTAS['cajado'][1:]); b.tubo([o+A(0,-.9,0), o+A(0,.75,0)], [.017,.017], np.array([OURO*.9,OURO]), 'cajado', 7)
for y, r in ((-.93,.03),(-.88,.026),(.55,.026),(.6,.034),(.66,.026),(.72,.03)): b.tubo([o+A(0,y-.016,0), o+A(0,y+.016,0)], [r,r], np.array([OURO3,OURO2]), 'cajado', 8)
t = o+A(0,.86,0); b.esfera(t, .092, rgb(0xe0982c), 'cajado', 10, luz=True)
for i in range(8):
    a = i*np.pi/4; d = A(np.sin(a),np.cos(a),0)
    if i != 4: b.tubo([t+d*.07, t+d*.12, t+d*.19], [.026,.02,.002], np.array([OURO,OURO2,OURO2]), 'cajado', 5)

for V_, F_, C_, W_ in b.camadas.values():      # cabeça um pouco maior, para ler de longe
    k = [b.nomes.index(n) for n in ('cabeca','orelhaA','orelhaB')]; c = A(0,1.84,0)
    for i in range(len(V_)): V_[i] = c+(V_[i]-c)*(1+.17*np.asarray(W_[i])[:, k].sum(1, keepdims=True))
b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/sacerdote', [('frente',(0,1.2,14),(0,1.25,0),2.7),('lado',(14,1.2,0),(0,1.25,0),2.7),('costas',(0,1.2,-14),(0,1.25,0),2.7),('rosto',(3,2.3,5),(0,2.0,.1),1.0),('jogo',(3,9,8),(0,1.2,0),2.9),('perto',(-2.6,2.0,6),(-.05,1.5,0),1.4)])
    folha(sys.argv[-1]+'/sacerdote', ['frente','lado','costas','rosto','jogo','perto'])
