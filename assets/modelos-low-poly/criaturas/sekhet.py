"""Sekhet, chefe do Templo no Deserto. Referência: docs/referencias/sekhet-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P sekhet.py [-- fotos PASTA]

Em pé, braços soltos. Cajado de gancho na mão direita dele (A), em pé. O disco do sol é junta própria, atrás da cabeça.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni
from conchas import Mancha, concha, manto, placa
from faixas import anel, tira, trapo, volta

JUNTAS = {'bacia': (None,0,1.0,0), 'torso': ('bacia',0,1.14,0), 'cabeca': ('torso',0,1.74,.02), 'disco': ('torso',0,1.96,-.24), 'saiaF': ('bacia',0,1.0,.19), 'saiaT': ('bacia',0,1.0,-.17), 'abaA': ('bacia',-.14,1.0,0), 'abaB': ('bacia',.14,1.0,0)}
JUNTAS.update(espelha({}, {'braco': ('torso',.35,1.545,-.01), 'ante': ('braco',.35,1.19,-.01), 'mao': ('ante',.35,.83,-.01), 'coxa': ('bacia',.13,.96,0), 'canela': ('coxa',.13,.54,0), 'pe': ('canela',.13,.11,0)}))
JUNTAS['cajado'] = ('maoA',-.35,.83,-.01)
b = Bicho(JUNTAS, {n: .17 if n in ('bacia','torso') else .11 for n in JUNTAS}, {'cabeca': (0,2.1,.05), 'disco': (0,2.3,-.24), 'cajado': (-.35,1.9,-.01), 'maoA': (-.35,.7,0), 'maoB': (.35,.6,0), 'saiaF': (0,.4,.25), 'saiaT': (0,.3,-.25), 'abaA': (-.25,.5,0), 'abaB': (.25,.5,0), 'peA': (-.13,.03,.2), 'peB': (.13,.03,.2)})
sorte = np.random.default_rng(31); mancha = Mancha(9, 8)
PELE, PELE2, PELE3 = rgb(0x6a4638), rgb(0x8d6350), rgb(0x34201f)
OURO, OURO2, OURO3 = rgb(0xc88a2f), rgb(0xf3c468), rgb(0x6d431d)
AZUL, AZUL2, AZUL3 = rgb(0x323764), rgb(0x4a5188), rgb(0x1d1f3a)
tr = ['bacia','torso']; pt = lambda V: b.pesos(V, tr)
def pele(p, n): return mistura(mistura(PELE3, PELE, suave(n[:,1]+.5*n[:,2], -.9, .5)[:,None]), PELE2, (suave(mancha(p), .3, .9)*.6)[:,None])
def gasto(p): return OURO*(1+.1*mancha.um(np.asarray(p)*1.4))
# ---------- Tronco seco e enfaixado ----------
V = Volume((-.5,.85,-.28), (.5,1.8,.3), .022); e, c = V.elipse, V.capsula
V.junta(e((0,.98,0),(.17,.13,.14)), .04).junta(e((0,1.17,0),(.14,.17,.12)), .07).junta(e((0,1.44,-.01),(.235,.19,.155)), .07).junta(c((-.3,1.58,-.01),(.3,1.58,-.01),.095,.095), .06).junta(c((0,1.58,0),(0,1.76,.03),.08,.075), .04)
for s in (-1, 1): V.junta(e((s*.095,1.48,.09),(.105,.075,.07)), .03).junta(e((s*.05,1.24,.095),(.05,.05,.04)), .02)
v, f = V.malha(900, 1); b.arvore('tronco', v, f); b.poe(v, f, b.pinta(v, f, pele, 1.), b.pesos(v, tr))
for y, inc, g, w in ((1.1,.03,30,.085),(1.18,.05,-40,.08),(1.38,.13,60,.085),(1.39,.13,-60,.085),(1.52,.1,40,.08),(1.53,.1,-40,.08)): volta(b, 'tronco', y, inc, g, w, pt, sorte, cor=1.05, esp=.024, n=18)
# ---------- Cristal roxo no peito ----------
o = A(0,1.465,.185); los = lambda r, k: [(0,r*k),(r,0),(0,-r*k),(-r,0)]
placa(b, los(.1,1.3)[::-1], o-A(0,0,.01), (1,0,0), (0,1,0), .018, OURO2, OURO3, 'torso', .1)
P = [o+A(x,y,.012) for x, y in los(.078,1.32)]; m_ = o+A(-.006,.012,.06)
b.poe(np.array(P+[m_]), [(1,0,4),(2,1,4),(3,2,4),(0,3,4)], [rgb(0x6a2fc0),rgb(0x3d1780),rgb(0x5522a8),rgb(0xa464f0)], 'torso', True)
# ---------- Gola larga, azul e ouro ----------
def gomo(t): return OURO2*.95 if int(round(np.degrees(t)/15)) % 3 == 0 else AZUL2 if int(round(np.degrees(t)/15)) % 3 == 1 else AZUL
def gola(y0, k0, y1, k1, cor, dentro=None):
    r = lambda t: .82+.18*abs(np.sin(t))**.7
    n = 24; T = np.radians(np.arange(n)*15-7.5); an = []
    for y, k in ((y0,k0),(y1,k1)): an.append([A(np.sin(t)*(.12+.4*k), y-.05*k*k*abs(np.sin(t))-.07*k*max(0,np.cos(t)), -.01+np.cos(t)*(.12+(.13 if np.cos(t) > 0 else .175)*k)) for t in T])
    V_ = np.array(an[0]+an[1]); fs = [(j,n+j,n+(j+1)%n,(j+1)%n) for j in range(n)]; b.poe(V_, fs, [np.clip((cor(t+np.radians(7.5)) if callable(cor) else cor)*sorte.uniform(.93,1.07), 0, 1) for t in T], 'torso')
    if dentro is not None: b.poe(V_-A(0,.03,0), [q[::-1] for q in fs], dentro, 'torso')
gola(1.79,.0,1.775,.2,OURO); gola(1.775,.2,1.73,.74,gomo); gola(1.745,.73,1.752,.77,OURO2); gola(1.752,.77,1.7,1.,OURO, OURO3*.7); gola(1.7,1.,1.665,.99,OURO3)
# ---------- Cinto e saia de placas ----------
manto(b, [(1.055,0,0,.165,.14,OURO3),(1.05,0,0,.185,.16,OURO2),(.975,0,0,.195,.168,OURO),(.965,0,0,.175,.15,OURO3)], 'bacia', 16)
b.tubo([(0,1.012,.15),(0,1.012,.185),(0,1.012,.2)], [.085,.085,.06], np.array([OURO3,OURO2,OURO]), 'bacia', 12, cima=(0,1,.01))
for s, l in ((-1,'A'),(1,'B')):
    for i, (y0, y1, r0, r1, c1) in enumerate(((.62,.36,.26,.36,AZUL),(.8,.52,.215,.33,OURO),(.99,.7,.175,.285,AZUL2))[::1]):
        def pl(u, v, y0=y0, y1=y1, r0=r0, r1=r1): a = np.radians(21+138*v); cai = .55+.45*np.sin(np.radians(180*v))**.8; r = r0+(r1-r0)*u**.8; return A(s*np.sin(a)*r, y0+(y1-y0)*u*cai-.03*(1-np.sin(a)), np.cos(a)*r*.88)
        cor = lambda p, n, k, c1=c1: mistura(c1*(1+.09*mancha.um(p)), OURO2*.95, float(suave(np.array(k), .35, .5)))
        concha(b, pl, np.linspace(0,1,6), np.linspace(0,1,9), 'aba'+l, cor, OURO2, OURO3, .022, (0,1,1,1), (5,4.4,8,8), (0,0,0))
def pano(junta, z0, L, w, s):
    q = lambda x, y, k: A(x, y, s*(z0+.09*np.sin((1.0-y)*1.9)+k)); T = [1.0,.8,.6,1.0-L]
    for k, m, c, f in ((.02,1.,OURO,1),(.03,.8,AZUL,1),(.0,.98,AZUL3,-1)):
        P = np.array([q(x*w*m*(1+.25*(1-y)), y, k) for y in T for x in (-1,0,1)]+[q(0,1.0-L-(.12 if m > .9 else .06),k)]); F = [(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3) for i in range(3) for j in range(2)]+[(9,10,12),(10,11,12)]; nn = np.cross(P[1]-P[0], P[3]-P[0])
        b.poe(P, F if nn[2]*s*f > 0 else [t[::-1] for t in F], [np.clip(c*sorte.uniform(.95,1.07), 0, 1) for _ in F], junta)
    b.poe(np.array([q(x*w*1.17,1.0-L+.085,.034) for x in (-1,1)]+[q(0,1.0-L-.03,.034)]+[q(x*w*1.17,1.0-L-.002,.034) for x in (-1,1)]+[q(0,1.0-L-.12,.034)]), [(0,3,5,2),(2,5,4,1)] if s > 0 else [(2,5,3,0),(1,4,5,2)], [OURO2,OURO], junta)
pano('saiaF', .175, .58, .1, 1); pano('saiaT', .16, .68, .11, -1)
# ---------- Pernas, sandálias ----------
J = lambda n: A(*JUNTAS[n][1:])
def membro(p, q, r0, r1, peso, vao=(), n=5):
    d = q-p; b.tubo([p-d*.04, p+d*.35, p+d*.7, q+d*.04], [r0*.9,r0,(r0+r1)*.5,r1*.9], np.array([PELE,PELE2,PELE,PELE3]), peso, 8); L = np.linalg.norm(d)
    for i in range(n):
        if i in vao: continue
        t = (i+.5)/n; anel(b, p+d*t, d, (r0+(r1-r0)*t)*1.02, L/n*.92, peso, sorte, .28*(-1)**i, 1.06, 8)
for s, l in ((-1,'A'),(1,'B')):
    x = s*.13; membro(J('coxa'+l), J('canela'+l), .1, .078, 'coxa'+l, (0,2)); b.esfera(J('canela'+l)+A(0,0,.015), (.082,.08,.085), rgb(0xcdb491), 'canela'+l, 7); membro(J('canela'+l)-A(0,.04,0), J('pe'+l), .078, .055, 'canela'+l, (2,))
    V = Volume((x-.13,-.01,-.13), (x+.13,.22,.3), .0135); e, c = V.elipse, V.capsula; V.junta(c((x,.15,0),(x,.09,.01),.058,.062), .02).junta(e((x,.075,.08),(.068,.05,.13)), .03)
    for i in range(5): k = i-2; V.junta(c((x+k*.029,.065,.14),(x+k*.033,.05,.235-.012*abs(k-(1 if s < 0 else -1))),.02,.017), .005)
    V.corta(V.y+0*V.x+0*V.z-.03, .004); v, f = V.malha(330, 1); b.poe(v, f, b.pinta(v, f, pele, 1., 5), 'pe'+l)
    sola = [(x+.085*np.sin(a)*(1 if np.cos(a) > 0 else .8), .065+.2*np.cos(a)) for a in np.linspace(0, 2*np.pi, 12, False)]; placa(b, [(X-x, Z-.065) for X, Z in sola], (x,.018,.065), (1,0,0), (0,0,1), .018, OURO*.9, OURO3, 'pe'+l, .06) if False else manto(b, [(.036,x,.075,.078,.178,OURO2),(.0,x,.075,.08,.18,OURO)], 'pe'+l, 14, topo=True)
    anel(b, (x,.085,.13), (0,-.25,1), .078, .045, 'pe'+l, sorte, .05, 1, 9, .72); manto(b, [(.19,x,0,.064,.064,OURO3),(.185,x,0,.074,.074,OURO2),(.14,x,0,.076,.078,OURO),(.135,x,0,.062,.062,OURO3)], 'pe'+l, 9); tira(b, [(x,.15,.07),(x,.12,.13),(x,.085,.2)], [(0,1,.5)]*3, .035, 'pe'+l, sorte, 1, .02, (OURO,OURO2,OURO3))
# ---------- Braços ----------
for s, l in ((-1,'A'),(1,'B')):
    o, c, m = J('braco'+l), J('ante'+l), J('mao'+l); b.esfera(o, (.1,.085,.095), PELE, 'braco'+l, 8); membro(o, c, .088, .068, 'braco'+l, (0,3)); b.esfera(c, (.072,.07,.072), PELE, 'ante'+l, 7); membro(c, m, .07, .05, 'ante'+l, (1,) if s < 0 else (3,4))
    B = ((.8,.07,.0),(.62,.078,1)) if s < 0 else ((.86,.068,0),(.38,.09,1)); y = lambda t: c[1]+(m[1]-c[1])*t
    manto(b, [(y(B[1][0])+.012,c[0],c[2],B[1][1]*.85,B[1][1]*.85,OURO3),(y(B[1][0]),c[0],c[2],B[1][1]*1.1,B[1][1]*1.1,OURO2),(y(B[1][0])-.025,c[0],c[2],B[1][1]*.98,B[1][1]*.98,OURO),(y(B[0][0])+.025,c[0],c[2],B[0][1]*.98,B[0][1]*.98,OURO*.92),(y(B[0][0]),c[0],c[2],B[0][1]*1.12,B[0][1]*1.12,OURO2),(y(B[0][0])-.01,c[0],c[2],B[0][1]*.8,B[0][1]*.8,OURO3)], 'ante'+l, 10)
    trapo(b, c+A(s*.02,.02,-.075), (0,0,-1), .42, .055, 'ante'+l, sorte, 1.08)
m = J('maoA'); V = Volume(m-A(.13,.13,.12), m+A(.13,.13,.13), .0105); c = V.capsula; V.junta(V.elipse(m+A(-.01,0,-.01),(.055,.072,.058)), .01)
for i in range(4): y = .05-.034*i; V.junta(c(m+A(-.048,y,.0),m+A(-.03,y-.004,.066),.021,.02), .004).junta(c(m+A(-.03,y-.004,.066),m+A(.035,y-.006,.06),.0195,.016), .004)
V.junta(c(m+A(.035,.03,.0),m+A(.042,.056,.058),.022,.018), .005); v, f = V.malha(420, 1); b.poe(v, f, b.pinta(v, f, pele, 1.1, 5), 'maoA')
m = J('maoB'); V = Volume(m-A(.14,.32,.14), m+A(.14,.08,.16), .0115); c = V.capsula; V.junta(V.elipse(m+A(0,-.055,0),(.042,.075,.066)), .012); D = []
for i, z in enumerate((-.055,-.02,.018,.054)): p = m+A(0,-.11,z); q = m+A(.03,-.185-.012*(i in (1,2)),z*1.45); V.junta(c(p,q,.02,.017), .006); D.append((q, q+A(-.03,-.075,z*.2)))
p, q = m+A(-.01,-.04,.06), m+A(-.02,-.1,.115); V.junta(c(p,q,.021,.017), .008); D.append((q, q+A(-.005,-.07,.01))); v, f = V.malha(420, 1); b.poe(v, f, b.pinta(v, f, pele, 1.1, 5), 'maoB')
for q, t in D: b.tubo([q+(q-t)*.15, q+(t-q)*.5, t+(t-q)*.35], [.021,.018,.002], np.array([OURO,OURO2,OURO2]), 'maoB', 6)
# ---------- Cajado de gancho ----------
o = J('cajado'); b.tubo([o+A(0,-.82,0), o+A(0,.5,0)], [.02,.02], np.array([OURO*.85,OURO]), 'cajado', 8)
for y in (-.79,-.35,-.12,.2,.46): manto(b, [(o[1]+y+.022,o[0],o[2],.02,.02,OURO3),(o[1]+y+.016,o[0],o[2],.032,.032,OURO2),(o[1]+y-.016,o[0],o[2],.032,.032,OURO),(o[1]+y-.022,o[0],o[2],.02,.02,OURO3)], 'cajado', 8)
C = o+A(.01,.83,0); G = [o+A(0,.48,0), o+A(-.035,.56,0), o+A(.03,.66,0)]+[C+A(np.cos(a)*.13,np.sin(a)*.13,0) for a in np.radians(np.linspace(-40,205,10))]; b.tubo(G, [.022,.024]+[.027]*(len(G)-3)+[.022], np.array([mistura(OURO,OURO2,k) for k in np.linspace(.1,.9,len(G))]), 'cajado', 8, cima=(0,0,1))
# ---------- Disco do sol, rachado e com um pedaço faltando ----------
O = J('disco'); R = .375; pts = []
for a in np.arange(0, 360, 12):
    k = 1. if not 44 < a < 72 else (.74 if a < 55 else .7); pts.append((R*k*np.sin(np.radians(a)), R*k*np.cos(np.radians(a))))
pts = pts[::-1]
placa(b, pts, O, (1,0,0), (0,1,0), .03, OURO*1.2, OURO3, 'disco', .1); placa(b, [(-x,y) for x, y in pts][::-1], O-A(0,0,.032), (-1,0,0), (0,1,0), .02, OURO*1.25, OURO3, 'disco', .1)
def risco(a, r0, r1, w):
    P = []; k = 4
    for i in range(k+1): r = r0+(r1-r0)*i/k; t = np.radians(a+(0 if i in (0,k) else sorte.uniform(-9,9))); P.append(A(np.sin(t)*r, np.cos(t)*r, 0))
    for z, s in ((.047,1),(-.0465,-1)):
        V_ = []; 
        for i, p in enumerate(P): d = uni(P[min(i+1,k)]-P[max(i-1,0)]); l_ = A(d[1],-d[0],0)*w*(1-.75*i/k); V_ += [O+p-l_+A(0,0,z), O+p+l_+A(0,0,z)]
        fs = [(2*i,2*i+1,2*i+3,2*i+2) for i in range(k)]; V_ = np.array(V_); fs = fs if np.cross(V_[1]-V_[0], V_[3]-V_[0])[2]*s > 0 else [t[::-1] for t in fs]; b.poe(V_, fs, rgb(0x8a4c12), 'disco', True)
for a, r0, r1 in ((-20,.33,.17),(-75,.34,.12),(-130,.335,.18),(115,.335,.14),(165,.33,.2),(60,.22,.06),(18,.335,.2)): risco(a, r0, r1, .009)
for r in (.2,): 
    T = np.radians(np.linspace(0,360,24,False)); an = [O+A(np.sin(t)*q,np.cos(t)*q,.045) for q in (r,r+.011) for t in T]; b.poe(np.array(an), [(j,24+j,24+(j+1)%24,(j+1)%24)[::-1] for j in range(24)], rgb(0x9a5a18), 'disco', True)
# ---------- Rosto: caveira seca e máscara de ouro quebrada ----------
def cara(V, k=0.):
    e, c = V.elipse, V.capsula; V.junta(e((0,1.92,.05),(.105+k,.135+k,.115+k)), .02).junta(e((0,1.83,.085),(.07+k,.075+k,.075+k)), .03).junta(c((0,1.945,.155),(0,1.875,.195+k),.012+k,.02+k), .015)
    for s in (-1, 1): V.junta(c((s*.02,1.965,.158),(s*.075,1.97,.125),.014+k,.013+k), .012).junta(e((s*.06,1.875,.12),(.03+k,.024+k,.03)), .015).corta(e((s*.045,1.938,.178),(.03,.014,.03)), .006)
    V.junta(c((-.022,1.822,.168),(.022,1.822,.168),.012+k,.012+k), .008).junta(e((0,1.782,.145),(.03+k,.022+k,.025+k)), .015); return V
V = cara(Volume((-.16,1.66,-.12), (.16,2.1,.26), .0088)); V.corta(V.elipse((.065,1.868,.17),(.03,.022,.03)), .008).corta(V.elipse((.02,1.905,.215),(.012,.014,.02)), .004).corta(V.elipse((.02,1.822,.19),(.045,.011,.03)), .004); v, f = V.malha(900, 1); b.arvore('cara', v, f)
b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(pele(p, n), PELE3*.7, (suave(np.sin(p[:,1]*150+p[:,0]*60+mancha(p)*2), .55, 1.)*.7)[:,None]), 1.3, 6), 'cabeca')
M = cara(Volume((-.16,1.66,-.05), (.16,2.1,.27), .0088), .012); M.corta(.014+.014*np.sin(M.y*70+0*M.z)-M.x, .003).corta(M.z-.045+0*M.x+0*M.y, .003); v, f = M.malha(1000, 2)
b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(mistura(OURO3, OURO, suave(n[:,1]*.5+n[:,2]-.2*n[:,0], -.3, .6)[:,None]), OURO2, (suave(n[:,1]+.4*n[:,2], .3, 1.1)*.8)[:,None]), 1., 5), 'cabeca')
for s in (-1, 1): b.esfera((s*.046,1.938,.156 if s > 0 else .166), (.026,.012,.014), rgb(0xffdc84), 'cabeca', 8, luz=True, frente=(s*.35,0,1))
for i in range(4): x = .012+.012*i; b.tubo([(x,1.832,.168-i*.003),(x,1.814,.17-i*.003)], [.006,.0045], rgb(0xd8c39c), 'cabeca', 4)
# ---------- Toucado listrado, com a serpente na testa ----------
Y = [(2.075,.075,.075),(2.045,.118,.13),(2.0,.143,.158),(1.955,.153,.166),(1.905,.163,.168),(1.855,.184,.166),(1.805,.208,.162),(1.755,.232,.157),(1.705,.25,.152)]
ar = lambda y: 180 if y > 1.985 else 128-10*(1.985-y)/.28
for i in range(len(Y)-1):
    (y0,a0,c0),(y1,a1,c1) = Y[i],Y[i+1]; ab = min(ar(y0), ar(y1)); co, cc = (AZUL2,AZUL) if i % 2 else (OURO2,OURO); f_ = .007; arco = None if ab == 180 else (180-ab, 180+ab)
    manto(b, [(y0+.004,0,.005,a0-.004,c0-.004,co),(y0-.004,0,.005,a0+f_+.004,c0+f_+.004,co*1.05),(y1-.002,0,.005,a1+f_,c1+f_,cc),(y1-.004,0,.005,a1-.01,c1-.01,cc*.5)], 'cabeca', 18 if arco is None else 15, arco=arco, topo=i == 0, sorte=sorte)
    if arco: manto(b, [(y0,0,.005,a0-.012,c0-.012,AZUL3),(y1,0,.005,a1-.012,c1-.012,AZUL3)][::-1], 'cabeca', 15, arco=arco)
def bloco(P0, P1, P2, larg, esp, n, peso, frente=1):
    P = [mistura(mistura(A(*P0),A(*P1),t), mistura(A(*P1),A(*P2),t), t) for t in np.linspace(0,1,n+1)]
    for i in range(n):
        p, q = P[i], P[i+1]; d = uni(q-p); l_ = uni(np.cross(d, (0,0,-frente))); m = np.cross(l_, d)*(1); m = m if m[2]*frente > 0 else -m; co, cc = (OURO2,OURO) if i % 2 or i == n-1 else (AZUL2,AZUL); w = larg*(1+.12*i/n)/2; V_ = []
        for r in (p-d*.002, q): V_ += [r-l_*w-m*esp*.5, r-l_*w+m*esp*.3, r-l_*w*.82+m*esp*.55, r+l_*w*.82+m*esp*.55, r+l_*w+m*esp*.3, r+l_*w-m*esp*.5]
        V_ = np.array(V_); fs = [(j,(j+1)%6,6+(j+1)%6,6+j) for j in range(6)]+[(5,4,3,2,1,0),(6,7,8,9,10,11)]; q_ = fs[2]; ok = np.cross(V_[q_[1]]-V_[q_[0]], V_[q_[3]]-V_[q_[0]])@m > 0; b.poe(V_, fs if ok else [t[::-1] for t in fs], [cc,cc,co,cc,cc,cc*.5,cc,cc], peso)
for s in (-1, 1): bloco((s*.17,1.82,.1),(s*.2,1.73,.26),(s*.165,1.5,.262), .105, .05, 7, 'cabeca')
bloco((0,1.86,-.17),(0,1.72,-.215),(0,1.52,-.2), .1, .07, 8, 'cabeca', -1)
manto(b, [(2.03,0,.005,.128,.142,OURO3),(2.025,0,.005,.142,.158,OURO2),(1.985,0,.005,.156,.174,OURO),(1.978,0,.005,.146,.16,OURO3)], 'cabeca', 14, arco=(-72,72))
b.tubo([(0,1.985,.175),(0,2.03,.188),(0,2.075,.17),(0,2.1,.185),(0,2.09,.225)], [.022,.034,.03,.028,.012], np.array([OURO,OURO2,OURO,OURO2,OURO2]), 'cabeca', 7, achata=.7, cima=(1,0,0)); b.poe(np.array([(0,2.065,.222),(.017,2.035,.219),(0,1.998,.212),(-.017,2.035,.219),(0,2.035,.232)]), [(1,0,4),(2,1,4),(3,2,4),(0,3,4)], AZUL2, 'cabeca')

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/sekhet', [('frente',(0,1.2,14),(0,1.15,0),2.6),('lado',(14,1.2,0),(0,1.15,0),2.6),('costas',(0,1.2,-14),(0,1.15,0),2.6),('rosto',(-1.2,1.9,5),(0,1.82,.05),.85),('jogo',(3,9,8),(0,1.1,0),2.7),('perto',(2.6,1.9,6),(0,1.35,0),1.3)])
    folha(sys.argv[-1]+'/sekhet', ['frente','lado','costas','rosto','jogo','perto'])
