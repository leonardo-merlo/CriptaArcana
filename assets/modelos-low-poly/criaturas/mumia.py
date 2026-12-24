"""Múmia. Referência: docs/referencias/mumia-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P mumia.py [-- fotos PASTA]

Em pé, braços soltos ao lado do corpo. O braço enorme é o esquerdo dela (B, x positivo). A corcunda vem da pose no jogo.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni
from conchas import Mancha, concha
from faixas import LINHO, LINHO2, LINHO3, anel, tira, trapo, volta

JUNTAS = {'bacia': (None,0,.98,0), 'torso': ('bacia',0,1.12,0), 'cabeca': ('torso',0,1.72,.16), 'queixo': ('cabeca',0,1.79,.24), 'saiaF': ('bacia',0,1.0,.24), 'saiaT': ('bacia',0,1.0,-.2),
          'bracoA': ('torso',-.47,1.6,0), 'anteA': ('bracoA',-.47,1.16,0), 'maoA': ('anteA',-.47,.78,0), 'bracoB': ('torso',.52,1.58,0), 'anteB': ('bracoB',.52,1.0,0), 'maoB': ('anteB',.52,.46,0)}
JUNTAS.update(espelha({}, {'coxa': ('bacia',.17,.94,0), 'canela': ('coxa',.17,.53,0), 'pe': ('canela',.17,.13,0)}))
b = Bicho(JUNTAS, {n: .2 if n in ('bacia','torso','cabeca') else .13 for n in JUNTAS}, {'cabeca': (0,2.15,.2), 'queixo': (0,1.68,.4), 'maoA': (-.47,.6,0), 'maoB': (.52,.1,0), 'peA': (-.17,.04,.2), 'peB': (.17,.04,.2), 'saiaF': (0,.5,.3), 'saiaT': (0,.4,-.25)})
sorte = np.random.default_rng(12); mancha = Mancha(4, 7)
CARNE, CARNE2, CARNE3 = rgb(0x6d5247), rgb(0x8a6a58), rgb(0x36262a)
OURO, OURO2, OURO3 = rgb(0xb98338), rgb(0xe9bd6c), rgb(0x68431f)
BRONZE, BRONZE2, COBRE = rgb(0x3f6660), rgb(0x5f8f82), rgb(0x8f5535)
AZUL, AZUL2, AZUL3 = rgb(0x363a72), rgb(0x4d5394), rgb(0x20213f)
COURO, COURO2, COURO3 = rgb(0x5d3d31), rgb(0x7d5642), rgb(0x33211f)
def carne(p, n): return mistura(mistura(CARNE3, CARNE, suave(n[:,1]+.4*n[:,2], -.9, .6)[:,None]), CARNE2, (suave(mancha(p), .2, .9)*.6)[:,None])
tr = ['bacia','torso']; pt = lambda V: b.pesos(V, tr)

# ---------- Tronco curvo, ombros largos e cintura fina ----------
V = Volume((-.75,.8,-.5), (.8,1.98,.5), .03); e, c = V.elipse, V.capsula
V.junta(e((0,.98,0),(.25,.17,.19)), .05).junta(e((0,1.2,0),(.22,.2,.18)), .1).junta(e((0,1.48,-.02),(.36,.26,.25)), .12).junta(c((-.4,1.62,-.02),(.44,1.6,-.02),.17,.22), .1).junta(c((0,1.66,.02),(0,1.8,.12),.18,.16), .08)
v, f = V.malha(620, 1); b.arvore('tronco', v, f); b.poe(v, f, b.pinta(v, f, carne, 1.), b.pesos(v, tr))
for y, inc, g, w in ((1.06,.05,40,.11),(1.2,.13,-50,.1),(1.32,.17,55,.11),(1.42,.2,-60,.115),(1.55,.16,60,.12),(1.66,.1,-30,.12),(1.76,.07,150,.12),(1.62,.24,95,.13),(1.68,.2,-140,.13),(1.5,.3,150,.12)): volta(b, 'tronco', y, inc, g, w, pt, sorte, cor=sorte.uniform(.94,1.05))
# ---------- Correias cruzadas com medalhão, cinto e disco ----------
def reta(p, q, n, larg, tinta):
    P = []; N = []
    for t in np.linspace(0, 1, n):
        o = mistura(A(*p), A(*q), t); d = uni(A(o[0]*.6,0,o[2])); h, m = b.raio('tronco', A(0,o[1],0)+d*2, -d)
        if h is not None: P.append(h+m*.03); N.append(m)
    tira(b, P, N, larg, pt, sorte, 1., .035, tinta)
TC = (COURO, COURO2, COURO3)
for x in (-1, 1): reta((x*.34,1.66,.2), (-x*.2,1.1,.25), 9, .075, TC); reta((x*.34,1.64,-.2), (-x*.2,1.1,-.25), 8, .075, TC)
def disco(p, d, r, peso, miolo=OURO):
    p, d = A(*p), uni(d); b.tubo([p, p+d*.035, p+d*.05, p+d*.035, p+d*.06], [r,r,r*.84,r*.78,r*.5], np.array([OURO3,OURO2,OURO,OURO3,miolo]), peso, 10, cima=(0,1,.01))
disco((0,1.37,.27), (0,.05,1), .085, 'torso', COBRE)
volta(b, 'tronco', 1.0, 0, 0, .13, 'bacia', sorte, n=16, esp=.055, tinta=TC); disco((0,1.0,.24), (0,0,1), .125, 'bacia', OURO2)
# ---------- Saiote rasgado e pano azul com escaravelho ----------
def pano(junta, z, L, w, ponta, s=1):
    d = A(0,0,s); q = lambda x, y, k=0: A(x, y, z+s*(.03+.09*np.sin((1.0-y)*2)+k)); T = [(1.02,.86),(.8,.96),(.58,1.),(1.0-L*.86,1.02)]; V_ = []; C_ = []
    def folha_(m, k, cor, inverte=False):
        P_ = [q(x*w*m*r, y, k) for y, r in T for x in (-1,-.4,.4,1)]+[q(0,1.0-L-ponta*(m > .9)*.0+(.05 if m < .9 else 0),k)]; F_ = [(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(3) for j in range(3)]+[(12,13,16),(13,14,16),(14,15,16)]; P_ = np.array(P_); n_ = np.cross(P_[1]-P_[0], P_[4]-P_[0]); F_ = F_ if n_@(d*(-1 if inverte else 1)) > 0 else [t[::-1] for t in F_]
        b.poe(P_, F_, [np.clip(cor*sorte.uniform(.93,1.07)*(1.05-.22*(i//3 == 2)), 0, 1) for i in range(len(F_))], junta)
    folha_(1.13, 0, OURO); folha_(.93, .014, AZUL); folha_(1.12, -.012, AZUL3, True)
pano('saiaF', .23, .66, .13, .1); pano('saiaT', -.21, .74, .15, .1, -1)
E_ = lambda x, y: A(x, y, .23+.03+.09*np.sin((1.0-y)*2)+.03)
b.esfera(E_(0,.72), (.03,.045,.014), OURO, 'saiaF', 6); b.esfera(E_(0,.79), (.02,.02,.012), OURO2, 'saiaF', 6)
for s in (-1, 1):
    for i in range(3): b.tubo([E_(s*.025,.735-.012*i), E_(s*.07,.755-.028*i), E_(s*.09,.8-.05*i)], [.007,.009,.003], OURO2*.95, 'saiaF', 4)
for i in range(11):
    a = np.radians(28+i*31); d = A(np.sin(a),0,np.cos(a)); q_, m = b.raio('tronco', A(0,.99,0)+d*2, -d)
    if q_ is None: continue
    trapo(b, q_+d*.02+A(0,.02,0), uni(d+A(0,.25,0)), sorte.uniform(.36,.5), .24, 'bacia', sorte, sorte.uniform(.8,.95), (AZUL,AZUL2,AZUL3) if i % 3 == 0 else None)
# ---------- Pernas, pés e braço fino ----------
def membro(p, q, r0, r1, peso, n=5, h=1.25, sulco=1):
    p, q = A(*p), A(*q); d = q-p; b.tubo([p-d*.05, p+d*.5, q+d*.05], [r0*.92,(r0+r1)*.47,r1*.92], np.array([CARNE,CARNE2,CARNE]), peso, 8)
    for i in range(n): t = (i+.5)/n; anel(b, p+d*t, d, r0+(r1-r0)*t, np.linalg.norm(d)/n*h, peso, sorte, .2*(-1)**i, 1.)
J = lambda n: A(*JUNTAS[n][1:])
for s, l in ((-1,'A'),(1,'B')):
    membro(J('coxa'+l), J('canela'+l), .135, .1, 'coxa'+l, 4); b.esfera(J('canela'+l)+A(0,.01,.02), (.115,.1,.115), LINHO, 'canela'+l, 7); membro(J('canela'+l)-A(0,.05,0), J('pe'+l), .095, .08, 'canela'+l, 4)
    V = Volume((s*.17-.16,-.02,-.16), (s*.17+.16,.26,.34), .017); e, c = V.elipse, V.capsula; V.junta(c((s*.17,.17,0),(s*.17,.08,.03),.085,.09), .02).junta(e((s*.17,.075,.1),(.105,.07,.16)), .04); X = [s*.17+(-.075+.05*i) for i in range(4)]
    for i, x in enumerate(X): V.junta(c((x,.05,.18),(x,.042,.265-.012*abs(i-(1 if s < 0 else 2))),.034,.03), .006)
    V.corta(V.y+0*V.x+0*V.z, .004); v, f = V.malha(330, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(LINHO3, mistura(LINHO, LINHO2, np.clip(n[:,1], 0, 1)[:,None]), suave(p[:,1], .0, .09)[:,None]), 1., 4), 'pe'+l); anel(b, (s*.17,.1,.09), (0,-.5,1), .115, .09, 'pe'+l, sorte, .1, 1., 8, .62); anel(b, (s*.17,.16,.02), (0,-1,.2), .1, .1, 'pe'+l, sorte, .2)
membro(J('bracoA')-A(0,.04,0), J('anteA'), .1, .085, 'bracoA', 4); b.esfera(J('anteA'), (.1,.09,.1), LINHO, 'anteA', 7); membro(J('anteA')-A(0,.02,0), J('maoA'), .088, .066, 'anteA', 4)
m = J('maoA'); K = 1.35; V = Volume(m-A(.2,.46,.22), m+A(.2,.12,.28), .018); c, e = V.capsula, V.elipse; V.junta(e(m+K*A(0,-.07,.01),tuple(K*A(.05,.085,.075))), .01)
for z, L in ((-.05,.85),(0,1.),(.05,.9)): V.junta(c(m+K*A(0,-.12,z),m+K*A(.035,-.2*L,z*1.3),.032,.028), .008).junta(c(m+K*A(.035,-.2*L,z*1.3),m+K*A(.0,-.285*L,z*1.4+.01),.028,.017), .004)
V.junta(c(m+K*A(.01,-.05,.07),m+K*A(.05,-.13,.13),.032,.028), .01).junta(c(m+K*A(.05,-.13,.13),m+K*A(.04,-.2,.13),.028,.016), .004); v, f = V.malha(420, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(LINHO*.8, LINHO2*.92, np.clip(.4+.5*n[:,1]+.3*n[:,2], 0, 1)[:,None]), 1., 5), 'maoA'); anel(b, m+A(0,-.04,0), (0,-1,0), .072, .07, 'maoA', sorte, .2)
# ---------- Braço enorme, com voltas largas, buracos e punho de pedra ----------
o, k_, h_ = J('bracoB'), J('anteB'), J('maoB')
b.tubo([o+A(0,.06,0), o+A(0,-.2,0), k_+A(0,.05,0)], [.2,.2,.22], np.array([CARNE,CARNE2,CARNE]), 'bracoB', 9); b.tubo([k_+A(0,.08,0), k_+A(0,-.2,0), h_+A(0,-.02,0)], [.22,.27,.27], np.array([CARNE,CARNE2,CARNE]), 'anteB', 9)
b.esfera(o+A(0,.02,0), (.24,.23,.235), LINHO, 'bracoB', 9)
for i, (t, r) in enumerate(((.0,.235),(.22,.232),(.44,.235),(.68,.25),(.92,.27))): anel(b, mistura(o, k_, t), k_-o, r, .16, 'bracoB', sorte, .3*(-1)**i, 1., 11, 1., .03*(i % 2))
for i, (t, r) in enumerate(((.12,.285),(.32,.31),(.53,.325),(.74,.325),(.95,.31))): anel(b, mistura(k_, h_, t), h_-k_, r, .155, 'anteB', sorte, .22*(-1)**i, 1., 12, 1., .04*((i+1) % 2))
for p, a, r in ((mistura(k_,h_,.42),.9,.33),(mistura(o,k_,.8),2.6,.275)): d = A(np.sin(a),0,np.cos(a)); b.esfera(p+d*r*1.08, (.055,.045,.02), CARNE3, 'anteB' if r > .3 else 'bracoB', 7, frente=d)
F0 = h_-A(0,.17,-.02); V = Volume(F0-A(.42,.34,.42), F0+A(.42,.32,.42), .019); c, e = V.capsula, V.elipse; V.junta(e(F0,(.27,.25,.24)), .02)
for i, x in enumerate((-.215,-.072,.072,.215)): V.junta(c(F0+A(x,.02,.19),F0+A(x*1.05,-.15,.25),.074,.078), .004).junta(c(F0+A(x*1.05,-.15,.24),F0+A(x,-.23,.06),.074,.066), .004)
V.junta(c(F0+A(-.24,.03,.1),F0+A(-.22,-.08,.27),.08,.075), .01).junta(c(F0+A(-.22,-.08,.27),F0+A(-.06,-.1,.33),.072,.062), .008)
v, f = V.malha(1150, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(LINHO3, mistura(LINHO, LINHO2, np.clip(n[:,1]+.2, 0, 1)[:,None]), suave(n[:,1]+.8*n[:,2], -.9, .3)[:,None]), 1.2, 7), 'maoB'); anel(b, F0+A(0,.17,-.01), (0,-1,0), .3, .13, 'maoB', sorte, .15, 1., 12)

# ---------- Cabeça: capuz de faixas, um olho aceso e a boca aberta torta ----------
hc = 'cabeca'; H = Volume((-.3,1.56,-.14), (.3,2.26,.56), .0135); e, c = H.elipse, H.capsula
H.junta(e((0,1.97,.17),(.19,.21,.22)), .03).junta(e((0,1.84,.3),(.13,.13,.13)), .05).junta(c((.05,1.985,.355),(.15,2.0,.3),.03,.028), .02).junta(c((0,1.93,.42),(0,1.98,.37),.026,.02), .03).corta(e((.085,1.945,.385),(.05,.032,.05)), .01).corta(e((.01,1.815,.42),(.085,.075,.12)), .012)
v, f = H.malha(900, 1); b.arvore('cab', v, f)
def rosto(p, n): r = mistura(LINHO3, mistura(LINHO, LINHO2, np.clip(n[:,1]+.4*n[:,2], 0, 1)[:,None]), suave(n[:,1]+n[:,2], -1., .3)[:,None]); r = mistura(r, CARNE3*.8, suave(np.hypot((p[:,0]-.085)*.8, (p[:,1]-1.945)*1.4), .055, .03)[:,None]); return mistura(r, rgb(0x3a161a), (suave(np.hypot((p[:,0]-.01), (p[:,1]-1.815)*1.1), .085, .07)*(p[:,2] < .4))[:,None])
b.poe(v, f, b.pinta(v, f, rosto, 1., 8), hc)
b.esfera((.09,1.945,.375), (.038,.034,.024), rgb(0xff9d14), hc, 9, luz=True, frente=(.25,0,1)); b.esfera((.094,1.945,.393), (.02,.022,.012), rgb(0xffe27a), hc, 7, luz=True, frente=(.25,0,1))
Q = Volume((-.2,1.6,.1), (.2,1.86,.5), .0125); e, c = Q.elipse, Q.capsula; Q.junta(c((.02,1.705,.4),(.115,1.76,.28),.034,.034,None), .02).junta(c((.0,1.705,.4),(-.1,1.76,.28),.034,.034), .02).junta(e((.01,1.69,.385),(.07,.045,.045)), .02)
v, f = Q.malha(260, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(LINHO*.72, LINHO2*.95, np.clip(.4+.6*n[:,1], 0, 1)[:,None]), 1., 9), 'queixo')
for x, y, L, q_ in ((-.06,1.885,-.055,hc),(-.022,1.89,-.035,hc),(.022,1.89,-.036,hc),(.066,1.88,-.06,hc),(-.055,1.735,.05,'queixo'),(-.018,1.732,.032,'queixo'),(.02,1.732,.034,'queixo'),(.06,1.738,.056,'queixo')): b.tubo([(x,y,.405-abs(x)*.5),(x,y+L*.55,.417-abs(x)*.5),(x*.95,y+L,.415-abs(x)*.5)], [.0155,.0135,.002], np.array([rgb(0xa98a5c),rgb(0xe0c890),rgb(0xf5e6bc)]), q_, 5)
face = lambda q: q[2] > .27 and -.13 < q[0] < .16 and q[1] < 1.985
eixo = (0,.16)
for y, inc, g, w in ((1.76,.05,160,.1),(1.86,.07,180,.1),(1.96,.07,150,.1),(2.04,.08,200,.1),(2.1,.05,170,.1)): volta(b, 'cab', y, inc, g, w, hc, sorte, eixo, pula=face, n=20, esp=.028)
for P in ([(-.17,1.8,.27),(-.12,1.92,.37),(-.02,2.03,.38),(.1,2.1,.3),(.17,2.13,.14)], [(-.19,1.92,.2),(-.1,2.04,.33),(.04,2.12,.28),(.13,2.15,.12)], [(.2,1.84,.2),(.185,1.97,.27),(.13,2.045,.35),(.0,2.09,.36),(-.13,2.08,.26)], [(-.2,2.02,.12),(-.08,2.17,.17),(.08,2.18,.15),(.2,2.03,.12)]):
    R_ = [b.perto('cab', q) for q in P]; tira(b, [q+n*.022 for q, n in R_], [n for _, n in R_], .095, hc, sorte, sorte.uniform(.96,1.08), .03)
trapo(b, (.165,1.86,.33), (.5,0,1), .27, .07, hc, sorte, 1.05); trapo(b, (-.13,1.84,.36), (-.3,0,1), .2, .05, hc, sorte, 1.)
for y, r in ((1.72,.21),(1.65,.27)): anel(b, (0,y,.1), (0,-1,-.35), r, .11, 'torso', sorte, .12, 1., 12, .95)
for x, L in ((.24,.42),(.36,.3)): trapo(b, (x,1.74,.24), (.25,.1,1), L, .11, 'torso', sorte)
# ---------- Ombreira de bronze no ombro direito dela ----------
O = J('bracoA')+A(.0,.04,0)
def chapa(p, n, k): r = mistura(mistura(BRONZE*.6, BRONZE, float(np.clip(.4+.6*n[1],0,1))), BRONZE2, float(np.clip(n[1]*.7,0,1))); r = mistura(r, COBRE, float(suave(np.array(mancha.um(p*1.3)), .1, .6))*.8); return mistura(r, mistura(OURO, OURO2, float(np.clip(.3+.6*n[1],0,1))), float(suave(np.array(k), .45, .6)))
def domo(u, v): t = 2.9*(v-.5); r = .31*np.sqrt(1-(u*.8)**2); return O+A(.13-.36*u, r*np.cos(t)*(1-.12*u)+.0-.05*u, r*np.sin(t))
def aba_(u, v): t = 3.0*(v-.5); r = .2+.05*u; return O+A(-.05-r*np.cos(t), .07-.27*u, r*np.sin(t)*1.05)
concha(b, aba_, np.linspace(0,1,4), np.linspace(0,1,9), 'bracoA', chapa, OURO2, OURO3, .035, (0,1,1,1), (5,3.4,7,7))
concha(b, domo, np.linspace(0,1,6), np.linspace(0,1,10), 'bracoA', chapa, OURO2, OURO3, .04, (0,1,1,1), (5,4.2,7,7))
arco = [O+A(.13, .02+.33*np.cos(t), .33*np.sin(t)) for t in np.linspace(-1.9,1.9,11)]; b.tubo(arco, [.045]*11, np.array([mistura(OURO,OURO2,.5+.5*np.cos(t)) for t in np.linspace(-1.9,1.9,11)]), 'torso', 6, achata=1.4, cima=(1,0,0))
disco(O+A(.07,-.1,.32), (.1,0,1), .075, 'torso', OURO2)
for x, z, L in ((-.05,.22,.4),(.06,.24,.34),(-.0,-.24,.42)): trapo(b, O+A(x,-.1,z*1.12), (0,0,1 if z > 0 else -1), L, .085, 'torso', sorte)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/mumia', [('frente',(0,1.2,14),(0,1.1,0),2.5),('lado',(14,1.2,0),(0,1.1,0),2.5),('costas',(0,1.2,-14),(0,1.1,0),2.5),('rosto',(.8,2.1,5),(0,1.75,.2),1.1),('jogo',(3,9,8),(0,1.1,0),2.7),('perto',(-2.6,2.0,6),(-.05,1.45,0),1.5)])
    folha(sys.argv[-1]+'/mumia', ['frente','lado','costas','rosto','jogo','perto'])
