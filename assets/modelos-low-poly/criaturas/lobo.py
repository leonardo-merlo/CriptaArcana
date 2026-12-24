"""Lobo do Gelo. Referência: docs/referencias/lobo-do-gelo-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P lobo.py [-- fotos PASTA]

Esculpido em escala de trabalho. O jogo ajusta pela escala do ator.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, cauda, espelha, folha, fotografa, mistura, rgb, suave, uni

CAUDA = [(0,1.0,-.88),(0,.82,-1.0),(0,.65,-1.14),(0,.54,-1.32),(0,.54,-1.5)]
JUNTAS = espelha({'corpo': (None,0,1.0,-.5), 'peito': ('corpo',0,1.02,.1), 'pescoco': ('peito',0,1.12,.42), 'cabeca': ('pescoco',0,1.27,.7),
                  'queixo': ('cabeca',0,1.15,.82), **cauda('corpo', CAUDA)},
                 {'orelha': ('cabeca',.11,1.42,.68), 'f': ('peito',.17,.94,.28), 'g': ('f',.2,.56,.14), 'p': ('g',.2,.1,.25),
                  't': ('corpo',.15,.94,-.62), 'j': ('t',.2,.64,-.44), 'k': ('j',.21,.32,-.92)})
N = list(JUNTAS)
RAIOS = {n: {'corpo':.24,'peito':.28,'pescoco':.2,'cabeca':.18,'queixo':.06,'orelha':.02,'f':.12,'g':.07,'p':.08,'t':.16,'j':.09,'k':.07}
         .get(n.rstrip('AB') if n[-1] in 'AB' else n, .1) for n in JUNTAS}
PONTAS = {k+l: (s*.21, .04, z) for s, l in ((-1,'A'),(1,'B')) for k, z in (('p',.46),('k',-.7))}
b = Bicho(JUNTAS, RAIOS, PONTAS); sorte = np.random.default_rng(7)
AZUL, AZUL2, AZUL3 = rgb(0x26357a), rgb(0x3b4f9c), rgb(0x18224e)
CLARO, CLARO2, CLARO3 = rgb(0xb9b9c8), rgb(0xdcdce6), rgb(0x7c7e98)
GELO, GELO2, GELO3 = rgb(0x38b4f6), rgb(0xaeeaff), rgb(0x1470cc)
GEADA, PRETO, ROSA = rgb(0xb9dcf6), rgb(0x23222e), rgb(0x8c6b78)

# ---------- Corpo: peito fundo, barriga alta e pernas compridas ----------
V = Volume((-.5,-.04,-1.2), (.5,1.45,.85), .0145)
e, c = V.elipse, V.capsula
V.junta(e((0,.96,.14),(.215,.3,.36)), .05).junta(e((0,1.0,-.24),(.18,.21,.36)), .1)            # costelas e cintura fina
V.junta(e((0,1.02,-.62),(.185,.21,.26)), .1).junta(c((0,1.1,.2),(0,1.26,.62),.245,.165), .09)     # garupa e pescoço
V.junta(e((.13,.96,.26),(.1,.22,.17),'s',.2), .06).junta(c((.18,.84,.24),(.2,.56,.14),.095,.062,'s'), .05)
V.junta(c((.2,.56,.14),(.2,.13,.24),.057,.047,'s'), .03).junta(e((.13,.95,-.62),(.12,.24,.21),'s',.2), .06)
V.junta(c((.17,.86,-.56),(.2,.63,-.45),.13,.08,'s'), .05).junta(c((.2,.63,-.45),(.21,.33,-.91),.07,.042,'s'), .04)
V.junta(c((.21,.33,-.91),(.21,.1,-.83),.044,.043,'s'), .03)
garras = []
def pata(z, k):
    V.junta(e((.205,.06,z),(.085*k,.055*k,.11*k),'s',.1), .03)
    for dx, dz in ((-.066,.0),(-.023,.04),(.023,.04),(.066,.0)):
        a = (.205+dx*k,.055,z+(.07+dz)*k); V.junta(e(a,(.03*k,.036*k,.055*k),'s'), .012); garras.append((A(a[0],.035,a[2]+.045*k), uni(A(dx*1.6,0,1)), k))
pata(.29, 1.12); pata(-.79, 1.0)
v, f = V.malha(2100, 1)
def cor_corpo(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]
    r = mistura(CLARO3, CLARO, suave(y, .3, .9)[:,None]); r = mistura(r, CLARO2, (suave(n[:,2]*.5+n[:,0]*0+.5*np.abs(n[:,0]), .2, .8)*.45)[:,None])
    r = mistura(r, CLARO3*.8, (suave(-n[:,1], .3, .9)*.7)[:,None])
    costas = suave(y+.05*np.sin(17*z)-.16*suave(z, -.4, -.8), 1.0, 1.08)
    r = mistura(r, mistura(AZUL, AZUL2, suave(n[:,1], .2, .9)[:,None]), costas[:,None])
    return mistura(r, GEADA*(1-.1*(np.sin(40*y+23*z) > .3))[:,None], suave(y+.04*np.sin(30*x+19*z), .36, .2)[:,None])
w = b.pesos(v, [n for n in N if n not in ('cabeca','queixo','orelhaA','orelhaB') and not (n[0]=='c' and n[1:].isdigit())])
w[:, [N.index(n) for n in ('corpo','peito','pescoco')]] *= suave(v[:,1], .56, .7)[:,None]
w[:, [N.index(n) for n in ('fA','fB')]] *= (v[:,2] > -.2)[:,None]; w[:, [N.index(n) for n in ('tA','tB')]] *= (v[:,2] < -.15)[:,None]
w /= w.sum(1, keepdims=True)
b.arvore('corpo', v, f); b.poe(v, f, b.pinta(v, f, cor_corpo, 1.1), w)
for (x,y,z), d, k in garras:
    for s in (-1, 1):
        o = A(s*x,y,z); q = A(s*d[0],0,d[2]); b.tubo([o-q*.02, o+q*.035+A(0,.012,0), o+q*.075-A(0,.022,0)], [.017*k,.014*k,.002], PRETO*1.1, ('p' if z > 0 else 'k')+('A' if s < 0 else 'B'), 4)

# ---------- Cabeça: focinho comprido e reto, testa baixa ----------
H = Volume((-.32,.95,.48), (.32,1.62,1.42), .0105)
e, c = H.elipse, H.capsula
H.junta(e((0,1.3,.74),(.16,.145,.19)), .03).junta(c((0,1.265,.88),(0,1.2,1.25),.088,.047), .055).junta(e((.07,1.25,.79),(.088,.085,.12),'s'), .05)
H.junta(c((.045,1.35,.9),(.12,1.4,.78),.022,.03,'s'), .03).junta(e((.018,1.18,1.18),(.027,.024,.085),'s'), .03)
H.corta(e((.105,1.315,.92),(.035,.034,.045),'s'), .014)
v, f = H.malha(950, 1)
def cor_cabeca(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]
    r = mistura(CLARO3, CLARO2, suave(y, 1.1, 1.24)[:,None]); alto = suave(y-1.36+.32*suave(z, .85, 1.3), -.015, .02)*suave(n[:,1], .1, .45)*suave(x-.105+.075*suave(z, .85, 1.2), .012, -.012)
    r = mistura(r, mistura(AZUL, AZUL2, suave(n[:,1], .4, 1)[:,None]), alto[:,None]); r = mistura(r, AZUL, (suave(z, .72, .62)*suave(y, 1.24, 1.32))[:,None])
    return mistura(r, rgb(0x20233f), (suave(np.hypot(x-.105, y-1.315), .05, .03)*suave(z, .84, .88))[:,None])
b.arvore('cabeca', v, f); b.poe(v, f, b.pinta(v, f, cor_cabeca, .8, 2), 'cabeca')
b.esfera((0,1.215,1.285), (.034,.028,.034), PRETO, 'cabeca', 7, frente=(0,.15,1))
for s in (-1, 1):
    o = A(s*.098,1.312,.915); d = uni(A(s*.6,.1,1)); b.esfera(o, .032, rgb(0x1e8fe0), 'cabeca', 7, luz=True, frente=d)
    b.esfera(o+d*.018, (.018,.018,.018), rgb(0xc8f6ff), 'cabeca', 6, luz=True, frente=d)
    # Sobrancelha escura e pesada, com a mancha clara por cima, dá o olhar bravo.
    b.tubo([o+A(-s*.05,.012,.045), o+A(0,.036,.02), o+A(s*.06,.066,-.045)], [.014,.02,.008], AZUL3, 'cabeca', 4)
    b.tubo([o+A(-s*.05,.05,.02), o+A(s*.0,.076,-.005), o+A(s*.055,.112,-.065)], [.01,.019,.004], CLARO2, 'cabeca', 4)
Q = Volume((-.14,.98,.72), (.14,1.22,1.28), .0095)
Q.junta(Q.capsula((0,1.18,.8),(0,1.157,1.235),.052,.026), .03).corta(Q.capsula((0,1.215,.88),(0,1.182,1.2),.03,.016), .012)
v, f = Q.malha(240, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(CLARO, ROSA*.8, (suave(n[:,1], .3, .8)*suave(np.abs(p[:,0]), .05, .03))[:,None]), .7, 3), 'queixo')
b.tubo([(0,1.17,.88),(0,1.163,1.0),(0,1.157,1.12)], [.02,.022,.01], rgb(0xb0505c), 'queixo', 5, achata=.45)
for s in (-1, 1):
    for p, d, L, w0, j in (((.012,1.188,1.16),(0,-1,0),.02,.008,'cabeca'),((.014,1.192,1.04),(0,-1,0),.016,.007,'cabeca'),((.017,1.165,1.15),(0,1,0),.05,.012,'queixo'),((.02,1.168,1.08),(0,1,0),.034,.01,'queixo'),((.022,1.17,1.02),(0,1,0),.03,.01,'queixo')):
        p = A(s*p[0],*p[1:]); d = uni(A(s*d[0],*d[1:])); b.tubo([p-d*.012,p+d*L*.5,p+d*L], [w0,w0*.8,.001], rgb(0xe9e4da), j, 4)

# ---------- Orelhas em pé; a esquerda dele tem o corte ----------
for s in (-1, 1):
    j = 'orelha'+('A' if s < 0 else 'B'); o = A(s*.105,1.4,.68); ex = uni(A(s*.2,1,-.16)); fr = uni(A(s*.45,.1,1)); fr = uni(fr-ex*(fr@ex)); la = uni(np.cross(ex, fr)); L, R = .19, .07
    T = [0,.2,.4,.55,.62,.72,.86,1]; borda = {4:.35,5:.3,6:.75} if s > 0 else {}; P = []
    for i, t in enumerate(T):
        w_ = R*(1-t)**.75*(1+.35*t) if t < 1 else .002; fora = borda.get(i,1)
        P.append([o+ex*L*t-la*w_*(1 if s > 0 else fora), o+ex*L*t-fr*.034*(1-t), o+ex*L*t+la*w_*(fora if s > 0 else 1)])
    P = np.array(P); n_ = len(T); v = np.concatenate([P.reshape(-1,3), P.reshape(-1,3)-fr*.022]); m = 3*n_; F, C = [], []
    for i in range(n_-1):
        for q in range(2):
            a = (i*3+q,i*3+q+1,i*3+q+4,i*3+q+3); F += [a, tuple(m+x for x in a[::-1])]; C += [mistura(ROSA*1.15, CLARO, .25+T[i]*.6), mistura(AZUL2, CLARO3, .35+.2*T[i])]
        for q, d in ((0,-1),(2,1)): a = (i*3+q,(i+1)*3+q,m+(i+1)*3+q,m+i*3+q); F.append(a[::d]); C.append(AZUL2)
    q = F[0]; vira = np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@fr < 0
    b.poe(v, [x[::-1] for x in F] if vira else F, C, j)
    for dx, dy, L_ in ((-.032,.0,.1),(.03,.01,.12)): b.tufo(o+la*dx+fr*.015+A(0,-.02,0), fr, ex, L_, .055, CLARO2, b.fixo(j, 8), .15)

# ---------- Mecha larga: acompanha o corpo e cobre a de trás, só a ponta se solta ----------
def manta(o, n, d, L, w0, cor, peso, ergue=.12, arv=None):
    n = uni(n); d = uni(d)
    if arv: d = uni(d-n*(d@n))
    else: n = uni(n-d*(n@d))
    o = np.asarray(o, float); V = []; C = []; T = (0, .3, .62, .85); G = (.7, 1, .82, .42)
    lado = uni(np.cross(d, n)); m = n; q = o
    for t_, g in zip(T, G):
        q = o+d*L*t_; m = n
        if arv: q0, m0 = b.perto(arv, q); m = uni(n+m0); q = q0
        q = q+m*(.012+ergue*L*t_**1.4); l = uni(lado-m*(lado@m))
        V += [q-l*w0*.5*g-m*w0*.07, q+m*w0*.1*g, q+l*w0*.5*g-m*w0*.07]; k = .6+.52*t_; C += [cor*k*.93, cor*k*1.05, cor*k*.86]
    V.append(q+uni(d-m*.1)*L*.24); C.append(np.minimum(1, cor*1.16)); F = []
    for i in range(3):
        a = 3*i; F += [(a,a+1,a+4,a+3), (a+1,a+2,a+5,a+4), (a+3,a+5,a+2,a)]
    F += [(9,10,12), (10,11,12), (12,11,9)]; V = np.array(V)
    q_ = F[0]; vira = np.cross(V[q_[1]]-V[q_[0]], V[q_[2]]-V[q_[0]])@n < 0
    b.poe(V, [f_[::-1] for f_ in F] if vira else F, C, np.repeat(np.atleast_2d(peso)[:1], 13, 0))

# ---------- Cauda cheia, azul em cima e clara na ponta ----------
def catmull(P, t):
    i = min(int(t), len(P)-2); u = t-i; g = lambda j: P[min(max(j,0),len(P)-1)]; p0,p1,p2,p3 = g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3)
pts = [A(0,1.08,-.76)]+[A(*p) for p in CAUDA]+[A(0,.62,-1.64)]; nos_c = ['corpo']+[f'c{i}' for i in range(1,6)]
P = np.array([catmull(pts, (len(pts)-1)*t) for t in np.linspace(0,1,9)])
b.tubo(P, [.07,.09,.115,.135,.145,.14,.115,.07,.01], np.array([mistura(AZUL, CLARO, suave(np.array(t), .5, .75)) for t in np.linspace(0,1,9)]), b.pesos(P, nos_c, 4), 8)
for i, t in enumerate(np.linspace(.02,.86,7)):
    o = catmull(pts, (len(pts)-1)*t); d = uni(catmull(pts, (len(pts)-1)*min(1,t+.05))-catmull(pts, (len(pts)-1)*max(0,t-.05))); q = b.pesos(o, nos_c, 4)[0]; r = .06+.085*np.sin(np.pi*min(1,t*1.05))
    lad = A(1,0,0); up = uni(np.cross(d, lad)); up = up if up[1] > 0 else -up
    for a in np.linspace(0, 2*np.pi, 7)[:-1]+.52*(i % 2):
        n = lad*np.cos(a)+up*np.sin(a); clara = t > .62+.12*np.sin(a) or np.sin(a) < -.55
        manta(o+n*r*.92, n, d-n*(.0+.42*suave(np.array(t),.35,.86)), .42*(1+sorte.normal(0,.06)), .21, (CLARO2 if clara else mistura(AZUL, AZUL2, .55+.45*np.sin(a)))*sorte.uniform(.93,1.06), q, .02)

# ---------- Pelo em camadas: azul nas costas, juba clara no peito ----------
so = [n for n in N if n in ('corpo','peito','pescoco','fA','fB','gA','gB','tA','tB','jA','jB')]
def mecha(o, d, L, w0, cor, ergue=.12, arv='corpo', peso=None):
    p, n = b.perto(arv, o); q = b.pesos(p, so)[0] if peso is None else b.fixo(peso, 1)[0]
    manta(p, n, d, L*(1+sorte.normal(0,.05)), w0, cor*sorte.uniform(.93,1.06), q, ergue, arv)
for i, z in enumerate(np.linspace(-.84,.5,8)):              # de trás para a frente, uma fileira cobre a outra
    alto = 1.2+.2*suave(np.array(z), -.1, .5); g = 1+.25*suave(np.array(z), -.3, .2)
    for s in (-1, 1):
        for k, (x, dy, desce) in enumerate(((.05,.04,-.03),(.15,-.02,-.2),(.22,-.14,-.42))):
            if k == 2 and z < -.05: continue
            mecha((s*x,alto+dy,z+.09*(k % 2)), (s*(.08+.12*k),desce,-1), .36*g, .21*g, mistura(AZUL3, AZUL2, .85-.16*k), .1)
for i, (y, z) in enumerate(((.8,.42),(.95,.52),(1.1,.6))):  # peito, de baixo para cima
    for s in (-1, 1):
        for x in (.09,.19): mecha((s*x,y-.3*x,z-.6*x), (s*(.05+.9*x),-1,.1-.5*x), .36, .23, CLARO2 if x < .12 else CLARO, .24)
    mecha((0,y+.02,z+.02), (0,-1,.12), .4, .25, CLARO2, .3)
for s in (-1, 1):
    for z in (.12,.34,.54):
        for y in (.97,1.12): mecha((s*.26,y+.18*(z-.1),z), (s*.15,-.75,-.75), .38, .26, CLARO2 if y < 1.05 else mistura(CLARO, AZUL2, .3), .2)
    for x,y,z,d,L in ((.24,.84,.18,(.1,-1,-.35),.26),(.24,.96,-.62,(.1,-.8,-.6),.28),(.22,.76,-.62,(.05,-.9,-.5),.22)):
        mecha((s*x,y,z),(s*d[0],d[1],d[2]),L,.17,mistura(CLARO3, CLARO, .8),.06)
    for y, z, L in ((1.05,.5,.42),(1.19,.53,.44),(1.32,.52,.4)):      # gola larga, abre para trás
        mecha((s*.2,y,z),(s*.55,-.35,-1),L,.25,CLARO2 if y < 1.25 else mistura(CLARO2, AZUL2, .55),.26)
    # Juba das bochechas: três folhas grandes, uma sobre a outra
    for x,y,z,d,L,w1 in ((.1,1.12,.7,(.5,-1,-.55),.25,.16),(.135,1.2,.68,(.72,-.6,-.8),.3,.18),(.14,1.29,.66,(.7,-.12,-1),.27,.16),(.125,1.17,.8,(.6,-.62,-.8),.2,.13),(.14,1.25,.78,(.6,-.25,-1),.22,.13)):
        p, n = b.perto('cabeca', (s*x,y,z)); manta(p-n*.02, n, A(s*d[0],d[1],d[2]), L, w1, (CLARO2 if y < 1.27 else mistura(CLARO2, AZUL2, .2))*sorte.uniform(.95,1.05), b.fixo('cabeca',1)[0], .1)
    mecha((s*.06,1.44,.7),(s*.12,.05,-1),.24,.14,AZUL2,.14,'cabeca','cabeca')

# ---------- Crina de gelo: poucas lascas grandes, do alto da cabeça ao meio das costas ----------
def lasca(o, d, L, w0, peso, lado=0):
    o = A(*o); d = uni(A(*d)); l = uni(np.cross(d, (0,1,.2))); u = np.cross(l, d); u = u if u[1] > 0 else -u
    m = o+d*L*.36; v = [o-d*.06, m+u*w0*.62, m-l*w0*.5, m-u*w0*.45, m+l*w0*.5, o+d*L]
    F = [(0,2,1),(0,1,4),(0,3,2),(0,4,3),(5,1,2),(5,4,1),(5,2,3),(5,3,4)]
    b._voltado(v, F, np.array([GELO,GELO*1.1,GELO3,GELO3,GELO2*.95,mistura(GELO,GELO2,.6),GELO3*1.2,GELO])*.55, np.repeat(peso[:1], 6, 0), True)
for y, z, L, w0, inc, j in ((1.5,.68,.2,.09,.35,'cabeca'),(1.47,.54,.34,.14,.42,'pescoco'),(1.4,.4,.46,.18,.45,None),(1.32,.22,.44,.18,.4,None),(1.26,.04,.38,.15,.34,None),(1.22,-.13,.28,.11,.28,None)):
    q = b.fixo(j, 1) if j else b.pesos(A(0,y-.2,z), ['corpo','peito','pescoco'])
    lasca((0,y-.04,z),(0,inc,-1),L,w0,q)
    if j != 'cabeca':
        for s in (-1, 1): lasca((s*.075,y-.09,z-.03),(s*.32,inc*.8,-1),L*.66,w0*.72,q)

# Focinho um pouco mais curto que o esculpido, para ler de cima.
ids = [N.index(n) for n in ('cabeca','queixo')]
for V_, _, _, W_ in b.camadas.values():
    for q, w0 in zip(V_, W_):
        if (w0[:, ids].sum(1) > .999).all():
            q[:,2] = np.where(q[:,2] > .88, .88+(q[:,2]-.88)*.62, q[:,2])
b.alarga(1.14, ('cabeca','queixo','orelhaA','orelhaB'))
b.escala((0,1.24,.62), 1.42, ('cabeca','queixo','orelhaA','orelhaB'))
b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/lobo', [('frente',(0,1.0,9),(0,.8,0),1.9),('lado',(9,1.0,-.4),(0,.8,-.4),3.5),('costas',(0,1.1,-9),(0,.8,0),1.9),('rosto',(2.6,1.9,4),(0,1.2,.75),1.15),('jogo',(4,6,6),(0,.7,-.3),3.0),('outro',(-9,1.0,-.4),(0,.8,-.4),3.5)])
    folha(sys.argv[-1]+'/lobo', ['frente','lado','costas','rosto','jogo','outro'])
