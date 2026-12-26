"""Vagalume Lanterna. Referência: docs/referencias/vagalume-lanterna-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P vagalume.py [-- fotos PASTA]

Voa: não encosta no chão. A lanterna é a barriga dele, com nervuras da própria casca, sem metal nem rebite.
Junta 'ventre' vira a lanterna para a frente na hora do disparo.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni
from conchas import Mancha, concha
from mechas import curva

PERNAS = ((1,.09,1.36,(.16,1.2,.2),(.2,1.03,.13),(.17,.96,.2)), (2,-.04,1.31,(.24,1.2,.05),(.3,.99,-.02),(.27,.9,.05)), (3,-.16,1.23,(.22,1.1,-.12),(.27,.88,-.16),(.24,.8,-.09)))
JUNTAS = espelha({'corpo': (None,0,1.4,-.05), 'cabeca': ('corpo',0,1.48,.14), 'ventre': ('corpo',0,1.24,-.27), 'lanterna': ('ventre',0,1.15,-.37)},
                 {'antena': ('cabeca',.05,1.58,.24), 'asa': ('corpo',.09,1.5,-.06), 'fina': ('corpo',.09,1.42,-.14)} | {f'p{i}': ('corpo',.08,y,z) for i, z, y, *_ in PERNAS})
b = Bicho(JUNTAS, {n: .1 for n in JUNTAS}, {'cabeca': (0,1.45,.35), 'lanterna': (0,.95,-.57)})
TEAL, TEAL2, TEAL3 = rgb(0x2b4f5e), rgb(0x55828f), rgb(0x142733)
BRONZE, BRONZE2, BRONZE3 = rgb(0xa86f42), rgb(0xe6b27a), rgb(0x57341f)
BREU, BREU2 = rgb(0x4a2f26), rgb(0x744b38)
mancha = Mancha(3, 9); sorte = np.random.default_rng(8)

# ---------- Eixo do corpo, da nuca à lanterna ----------
EIXO = np.array([(1.47,.12),(1.47,.0),(1.4,-.13),(1.28,-.25),(1.17,-.36),(1.06,-.47)])
def eixo(t): t = np.clip(t, 0, 1)*5; return A(0, np.interp(t, range(6), EIXO[:,0]), np.interp(t, range(6), EIXO[:,1]))
def norte(t): d = uni(eixo(t+.08)-eixo(t-.08)); return uni(np.cross(A(1,0,0), d))*1.
sinal = 1 if norte(.5)[1] > 0 else -1
V = Volume((-.3,.95,-.6), (.3,1.68,.3), .0165)
for t, r in ((.0,.075),(.18,.125),(.36,.125),(.54,.11),(.72,.12)): V.junta(V.elipse(eixo(t)-norte(t)*sinal*.03, (r,)*3), .03)
for t in (.27,.45,.63): p = eixo(t)-norte(t)*sinal*.14; V.corta(V.capsula(p-A(.1,0,0), p+A(.1,0,0), .012, .012), .02)
v, f = V.malha(520, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(BREU*.7, BREU2, np.clip(.4+.5*n[:,2]+.3*n[:,1], 0, 1)[:,None]), 1.), b.pesos(v, ['corpo','ventre']))
def casca(p, n, k): r = mistura(mistura(TEAL3, TEAL, float(np.clip(.45+.6*n[1],0,1))), TEAL2, float(np.clip(n[1]*.8-.25+.3*mancha.um(p*1.5),0,.8))); return mistura(r, mistura(BRONZE, BRONZE2, float(np.clip(n[1],0,1))), float(k > .6))
def chapa(t0, t1, r0, r1, aba, larg, junta, bico=.07):
    def f(u, v):
        a = (v-.5)*2*larg; t = t0+(t1-t0)*u; q = eixo(t); d = uni(eixo(t+.06)-eixo(t-.06)); n = norte(t)*sinal; r = r0+(r1-r0)*u; return q+(A(1,0,0)*np.sin(a)*1.08+n*np.cos(a))*r+d*bico*u*(1-abs(2*v-1)**1.3*1.9)+n*.012*(1-abs(2*v-1))
    concha(b, f, np.array([0,.4,.76,.88,1.]), np.array([0,.06,.13,.3,.5,.7,.87,.94,1.]), junta, casca, BRONZE2, BRONZE3, .02, (0,1,1,1), (9,4.,8.5,8.5))
chapa(.68,.84,.125,.17,0,1.5,'ventre',.05); chapa(.5,.74,.13,.18,0,1.45,'ventre'); chapa(.3,.58,.14,.2,0,1.5,'corpo'); chapa(.06,.36,.115,.235,0,1.65,'corpo',.09)

# ---------- Cabeça ----------
H = Volume((-.22,1.26,.02), (.22,1.68,.46), .0125); e, c = H.elipse, H.capsula
H.junta(e((0,1.5,.2),(.125,.115,.135)), .02).junta(c((0,1.58,.15),(0,1.46,.33),.05,.035), .04).junta(c((0,1.42,.3),(0,1.37,.33),.05,.03), .03).corta(e((.115,1.49,.27),(.05,.07,.06),'s'), .01)
v, f = H.malha(420, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(mistura(TEAL3, TEAL, np.clip(.5+.6*n[:,1], 0, 1)[:,None]), TEAL2, np.clip(n[:,1]*.9-.2, 0, .8)[:,None]), 1., 4), 'cabeca')
concha(b, lambda u, v: A(.145*np.sin((v-.5)*3.3)*(1+.25*u), 1.485+.125*np.cos((v-.5)*3.3)*(1+.18*u), .14-.1*u-.02*abs(2*v-1)), np.array([0,.7,.85,1.]), np.linspace(0,1,9), 'cabeca', casca, BRONZE2, BRONZE3, .018, (0,1,1,1), (9,2.2,8,8))
for s, l in ((-1,'A'),(1,'B')):
    d = uni(A(s,.08,.75)); o = A(s*.098,1.49,.262); b.esfera(o, (.062,.078,.05), BREU*.6, 'cabeca', 9, frente=d); b.esfera(o+d*.012, (.052,.068,.052), rgb(0xf08a12), 'cabeca', 9, luz=True, frente=d); b.esfera(o+d*.034+A(0,.02,0), (.028,.036,.034), rgb(0xffd45c), 'cabeca', 7, luz=True, frente=d)
    b.tubo(curva([(s*.045,1.415,.32),(s*.05,1.35,.365),(s*.018,1.285,.36)], 5), [.03,.034,.026,.015,.002], np.array([BRONZE3,BRONZE,BRONZE,BRONZE2,BRONZE2]), 'cabeca', 5)
    # Antena de pluma, com farpas dos dois lados.
    P = np.array(curva([(s*.05,1.58,.24),(s*.09,1.76,.31),(s*.2,1.86,.36),(s*.36,1.87,.38)], 9)); b.tubo(P, [.014,.014,.013,.013,.012,.011,.009,.006,.002], BRONZE2*.95, 'antena'+l, 4)
    for i in range(2, 9):
        q = P[min(i,8)]; t = uni(P[min(i+1,8)]-P[i-1]); n = uni(np.cross(t, A(0,0,1))); g = .085*np.sin(np.pi*(i-1)/8.5)+.03
        for k in (-1, 1): b.tubo([q-t*.02, q+(n*k*.5+t*.75)*g, q+(n*k*.8+t*1.75)*g], [.014,.032,.003], np.array([BRONZE,BRONZE2*.95,BRONZE2]), 'antena'+l, 4, achata=.45, cima=(0,0,1))
# ---------- Pernas ----------
    for i, z, y, j, k, p in PERNAS:
        q0 = A(s*.08,y,z); j, k, p = (A(s*w[0],w[1],w[2]) for w in (j, k, p)); n = f'p{i}{l}'
        b.tubo([q0, mistura(q0,j,.5), j], [.036,.04,.03], np.array([BREU,BREU2,BREU2]), n, 5); b.esfera(j, (.036,)*3, BRONZE, n, 6)
        b.tubo([j, mistura(j,k,.4), mistura(j,k,.88), k], [.028,.04,.034,.036], np.array([BRONZE,TEAL2*.8,TEAL,BRONZE2]), n, 5); f_ = A(0,-.02,.05)
        b.tubo([k, mistura(k,p,.6)+f_*.4, p+f_], [.026,.028,.003], np.array([BREU2,BREU2,BRONZE]), n, 5); b.tubo([k, mistura(k,p,.5)-f_*.3, p-f_*.5+A(s*.02,0,0)], [.02,.02,.003], np.array([BREU2,BREU2,BRONZE]), n, 4)
# ---------- Asas com nervuras ----------
VEU, VEU2 = rgb(0x8f8aa3), rgb(0xd3b193)
def asa(junta, s, raiz, ponta, W, cai):
    r, p = A(s*raiz[0],*raiz[1:]), A(s*ponta[0],*ponta[1:]); L = p-r; w = A(s*cai[0],*cai[1:]); w = uni(w-uni(L)*(w@uni(L))); n = uni(np.cross(L, w)); n = n if n[1] > 0 else -n; T = np.array([0,.12,.28,.45,.62,.78,.9,.97,1.])
    fr = lambda t: r+L*t-w*W*.22*np.sin(np.pi*t**.8)+n*.03*np.sin(np.pi*t); tr = lambda t: r+L*t+w*W*(np.sin(np.pi*min(1,t**1.25))**.72)*.9+n*.0
    m = lambda t, k: mistura(fr(t), tr(t), k)
    for lado in (1, -1):
        V_ = np.array([m(t, k)+n*.004*lado for t in T for k in (0,.33,.66,1)]); F = [(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(8) for j in range(3)]; q = F[9]
        if np.cross(V_[q[1]]-V_[q[0]], V_[q[3]]-V_[q[0]])@(n*lado) < 0: F = [x[::-1] for x in F]
        b.poe(V_, F, [np.clip(mistura(VEU, VEU2, float(np.clip(.95-(i//3)/6+(.25 if i % 3 == 0 else 0), 0, 1)))*sorte.uniform(.93,1.06), 0, 1) for i in range(len(F))], junta)
    b.tubo([fr(t) for t in T]+[tr(t) for t in T[-2::-1]], [.02,.019,.017,.015,.013,.012,.011,.011,.011]+[.01]*8, np.array([BRONZE]*2+[BRONZE2]*15), junta, 4)
    for t0, k0, t1, k1 in ((.06,.4,.86,.34),(.1,.5,.7,.98),(.34,.38,.95,.75),(.12,.6,.42,.98),(.5,.36,.72,.02)): b.tubo([m(t0,k0), m((t0+t1)/2,(k0+k1)/2+.05), m(t1,k1)], [.011,.009,.006], BRONZE2*.96, junta, 4)
for s, l in ((-1,'A'),(1,'B')): asa('asa'+l, s, (.09,1.5,-.06), (.86,1.84,-.34), .27, (.1,-.35,-1)); asa('fina'+l, s, (.09,1.42,-.14), (.76,1.36,-.52), .2, (-.2,-.25,-1))

# ---------- Lanterna: luz facetada presa por nervuras de casca ----------
O, D = A(0,.985,-.545), uni(A(0,-1,-1)); U = A(1,0,0); W = np.cross(D, U); R = .205
ang = lambda a: U*np.cos(a)+W*np.sin(a)
gema = lambda r, tons: [b.poe(np.array([O+(ang(2*np.pi*(j+.5*(i % 2))/12)*np.sin(np.pi*i/7)+D*-np.cos(np.pi*i/7))*r for i in range(8) for j in range(12)]), [(i*12+j,i*12+(j+1)%12,(i+1)*12+(j+1)%12,(i+1)*12+j) for i in range(7) for j in range(12)], [tons[sorte.integers(len(tons))] for _ in range(84)], 'lanterna', luz=True)]
gema(R*.95, [rgb(0xffb01c), rgb(0xff9a10), rgb(0xffd04a), rgb(0xffe88a), rgb(0xffbe2c)])
perfil = [(-.19,.155),(-.1,.205),(.0,.224),(.1,.2),(.165,.14)]
for k in range(8): a = 2*np.pi*(k+.5)/8; b.tubo([O+D*z+ang(a)*r for z, r in perfil], [.024,.02,.018,.02,.024], np.array([BRONZE3,BRONZE,BRONZE2*.9,BRONZE,BRONZE3]), 'lanterna', 5, achata=.8)
def anel(z, r, e, cor, n=14): b.tubo([O+D*z+ang(2*np.pi*k/n)*r for k in range(n+1)], [e]*(n+1), cor, 'lanterna', 5)
anel(-.125,.2,.026,BRONZE); anel(.125,.178,.022,BRONZE)
b.tubo([O+D*z for z in (-.3,-.24,-.16,-.13)], [.1,.15,.2,.196], np.array([BREU2,BRONZE3*1.2,BRONZE*.95,BRONZE2]), 'lanterna', 12); b.tubo([O+D*z for z in (.165,.2,.225,.29)], [.13,.11,.05,.004], np.array([BRONZE,BRONZE3*1.2,BRONZE,BRONZE2]), 'lanterna', 9)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    d = sys.argv[-1]+'/vagalume'
    fotografa(d, [('frente',(0,1.4,7),(0,1.35,0),1.9),('lado',(7,1.4,0),(0,1.35,-.2),1.7),('costas',(0,1.5,-7),(0,1.35,0),1.9),('rosto',(1.6,1.9,2.4),(.05,1.5,.05),1.0),('jogo',(3,6,6),(0,1.3,0),2.0),('outro',(3,2.4,-4),(0,1.3,-.2),1.8)])
    folha(d, ['frente','lado','costas','rosto','jogo','outro'])
