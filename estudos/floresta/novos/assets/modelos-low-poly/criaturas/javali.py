"""Javali de Espinhos. Referência: docs/referencias/javali-de-espinhos-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P javali.py [-- fotos PASTA]
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, cauda, espelha, folha, fotografa, mistura, rgb, suave, uni
from mechas import curva, espinho, folha_seca, manta

CAUDA = [(0,.84,-.95),(0,.68,-1.03),(0,.5,-1.06)]
JUNTAS = espelha({'corpo': (None,0,.72,-.45), 'peito': ('corpo',0,.8,.08), 'pescoco': ('peito',0,.76,.42), 'cabeca': ('pescoco',0,.68,.6),
                  'queixo': ('cabeca',0,.42,.66), **cauda('corpo', CAUDA)},
                 {'orelha': ('cabeca',.2,.82,.68), 'f': ('peito',.32,.62,.3), 'g': ('f',.38,.36,.2), 'p': ('g',.39,.12,.3),
                  't': ('corpo',.27,.62,-.62), 'j': ('t',.33,.42,-.5), 'k': ('j',.34,.2,-.76)})
N = list(JUNTAS)
RAIOS = {n: {'corpo':.36,'peito':.42,'pescoco':.3,'cabeca':.25,'queixo':.08,'orelha':.04,'f':.19,'g':.13,'p':.12,'t':.2,'j':.13,'k':.1}
         .get(n.rstrip('AB') if n[-1] in 'AB' else n, .07) for n in JUNTAS}
PONTAS = {**{k+l: (s*.4, .04, z) for s, l in ((-1,'A'),(1,'B')) for k, z in (('p',.4),('k',-.68))}, 'c3': (0,.2,-1.05)}
b = Bicho(JUNTAS, RAIOS, PONTAS); sorte = np.random.default_rng(11)
PELO, PELO2, PELO3 = rgb(0x6b3f35), rgb(0x96604a), rgb(0x40272a)
FOCINHO, FOCINHO2 = rgb(0x7d4d56), rgb(0x3a2029)
CIPO, CIPO2 = rgb(0x5f5a34), rgb(0x3f3a24)
ROSA, OCRE, MARFIM = rgb(0xc24a5c), rgb(0xd09a45), rgb(0xe6d3a4)
CASCO, VEIA, MAGENTA = rgb(0x6e6462), rgb(0x1e1822), rgb(0xff2fae)

# ---------- Corpo: ombros enormes, garupa menor, pernas curtas e grossas ----------
V = Volume((-.72,-.04,-1.2), (.72,1.5,.9), .017)
e, c = V.elipse, V.capsula
V.junta(e((0,.77,.1),(.41,.44,.47)), .05).junta(e((0,.68,-.35),(.36,.39,.46)), .14).junta(e((0,.7,-.64),(.31,.34,.33)), .12)
V.junta(e((0,.98,.02),(.27,.25,.42)), .12).junta(c((0,.8,.3),(0,.72,.6),.36,.25), .1)                            # cernelha e pescoço
V.junta(e((.28,.66,.26),(.19,.32,.25),'s',.1), .07).junta(c((.34,.6,.26),(.38,.34,.2),.18,.13,'s'), .06)
V.junta(c((.38,.36,.2),(.39,.12,.29),.125,.11,'s'), .04)
V.junta(e((.24,.64,-.66),(.17,.29,.25),'s'), .07).junta(c((.28,.6,-.6),(.33,.4,-.52),.2,.135,'s'), .06)
V.junta(c((.33,.4,-.52),(.34,.2,-.76),.15,.11,'s'), .05).junta(c((.34,.2,-.76),(.35,.09,-.7),.11,.115,'s'), .04)
v, f = V.malha(2300, 1)
def cor_corpo(p, n):
    y, z = p[:,1], p[:,2]
    r = mistura(PELO3, PELO, suave(y, .12, .62)[:,None]); r = mistura(r, PELO2, (suave(n[:,1], .1, .9)*.5)[:,None])
    return mistura(r, PELO3*.8, (suave(-n[:,1], .2, .9)*.8)[:,None])
w = b.pesos(v, [n for n in N if n not in ('cabeca','queixo','orelhaA','orelhaB','c1','c2','c3')])
w[:, [N.index(n) for n in ('corpo','peito','pescoco')]] *= suave(v[:,1], .3, .5)[:,None]
w[:, [N.index(n+l) for n in 'fgp' for l in 'AB']] *= (v[:,2] > -.18)[:,None]; w[:, [N.index(n+l) for n in 'tjk' for l in 'AB']] *= (v[:,2] < -.12)[:,None]
s0 = w.sum(1) < 1e-6; w[s0, N.index('corpo')] = 1; w /= w.sum(1, keepdims=True)
b.arvore('corpo', v, f); b.poe(v, f, b.pinta(v, f, cor_corpo, 1.1), w)

# ---------- Cascos fendidos, cinza, com a unha de trás ----------
for s, l in ((-1,'A'),(1,'B')):
    for j, x0, z0, k in (('p',.39,.3,1.),('k',.35,-.7,.92)):
        for u in (-1, 1):
            a = A(s*x0+u*.062*k, 0, z0); T = [a+A(0,.15*k,-.01), a+A(u*.008,.085*k,.03*k), a+A(u*.016,.0,.05*k)]
            b.tubo(T, [.062*k,.078*k,.09*k], np.array([CASCO*.62, CASCO, CASCO*1.2]), j+l, 6, cima=(0,0,1), achata=1.35)
        b.tubo([(s*x0,.16*k,z0-.09*k),(s*x0,.1*k,z0-.15*k)], [.04,.012], CASCO*.7, j+l, 5)

# ---------- Cabeça larga e baixa, focinho em disco ----------
H = Volume((-.42,.2,.3), (.42,1.02,1.16), .012)
e, c = H.elipse, H.capsula
H.junta(e((0,.68,.62),(.25,.22,.25)), .04).junta(c((0,.6,.72),(0,.47,1.0),.185,.135), .07).junta(e((.15,.53,.72),(.12,.14,.17),'s'), .07)
H.junta(c((.05,.73,.86),(.2,.79,.74),.045,.05,'s'), .03).junta(e((.1,.43,.88),(.075,.06,.12),'s'), .04)       # testa pesada e beiços
H.corta(e((.165,.655,.875),(.055,.04,.05),'s'), .02).junta(c((-.06,.655,.95),(.06,.655,.95),.02,.02), .03)
v, f = H.malha(1100, 1)
def cor_cabeca(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]
    r = mistura(PELO3, PELO, suave(y, .35, .55)[:,None]); r = mistura(r, PELO2, (suave(n[:,1], .05, .8)*.75)[:,None])
    r = mistura(r, FOCINHO*.9, (suave(z-.25*(y-.5), .9, 1.0)*.8)[:,None])
    return mistura(r, PELO3*.55, (suave(np.hypot(x-.165, y-.655), .075, .045)*suave(z, .78, .84))[:,None])
b.arvore('cabeca', v, f); b.poe(v, f, b.pinta(v, f, cor_cabeca, .9, 2), 'cabeca')
b.tubo([(0,.475,.97),(0,.46,1.05),(0,.452,1.085),(0,.45,1.09)], [.15,.172,.16,.13], np.array([FOCINHO*.8, FOCINHO, FOCINHO*1.15, FOCINHO*1.05]), 'cabeca', 10, achata=.78)
for s in (-1, 1):
    b.esfera((s*.07,.458,1.1), (.034,.056,.016), FOCINHO2*.6, 'cabeca', 7, frente=uni((s*.25,0,1)))
    o = A(s*.158,.645,.868); d = uni(A(s*.5,.05,1)); b.esfera(o, (.042,.03,.036), rgb(0x5a1218), 'cabeca', 7, frente=d)
    b.esfera(o+d*.02, (.024,.024,.022), rgb(0xe02a30), 'cabeca', 6, luz=True, frente=d); b.esfera(o+d*.036, (.01,.012,.01), rgb(0x1a0508), 'cabeca', 5, frente=d)
    b.tubo([o+A(-s*.1,-.015,.085), o+A(-s*.03,.022,.062), o+A(s*.05,.062,.015), o+A(s*.11,.105,-.05)], [.022,.036,.036,.008], mistura(PELO, PELO2, .7), 'cabeca', 5)
    for k in range(2): b.tubo([o+A(-s*(.08-.02*k),-.055-.05*k,.1+.04*k), o+A(-s*.0,-.06-.045*k,.06+.035*k), o+A(s*.06,-.075-.04*k,.0)], [.006,.013,.004], PELO3*1.1, 'cabeca', 4)
Q = Volume((-.24,.18,.5), (.24,.5,1.05), .012)
Q.junta(Q.capsula((0,.4,.6),(0,.345,.94),.135,.085,None,.62), .03)
v, f = Q.malha(260, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(PELO3, FOCINHO*.8, suave(p[:,2], .8, .95)[:,None]), .8, 3), 'queixo')
for x, L in ((0,.17),(-.07,.13),(.07,.13)): manta(b, (x,.31,.78), (0,-1,.2), (x,-.75,-.75), L, .1, PELO, b.fixo('queixo',1), .1)

# ---------- Presas: a direita dele é bem maior ----------
def presa(P, r0):
    P = curva(P, 9); T = np.linspace(0,1,9); C = np.array([mistura(MARFIM*.62, MARFIM, suave(t, 0, .45)) for t in T]); C[-1] = np.minimum(1, MARFIM*1.12)
    b.tubo(P, r0*np.array([.95,1.05,1.05,1,.9,.75,.55,.32,.04]), C, 'cabeca', 7)
    for i, a in ((2,.5),(4,2.2)):                       # trincas do marfim
        t = uni(P[i+1]-P[i]); l = uni(np.cross(t,(0,1,.3))); u = np.cross(l,t); R = r0*(1.03 if i < 4 else .92)
        b.tubo([P[i]+(l*np.cos(q)+u*np.sin(q))*R+t*.02*((-1)**j) for j, q in enumerate(np.linspace(a,a+1.7,5))], [.002,.005,.005,.004,.001], MARFIM*.45, 'cabeca', 4)
presa([(-.1,.4,.86),(-.24,.36,.99),(-.36,.42,1.1),(-.38,.58,1.16),(-.29,.76,1.17)], .074)
presa([(.1,.4,.88),(.21,.375,.99),(.29,.41,1.07),(.31,.5,1.11),(.26,.6,1.12)], .05)

# ---------- Orelhas pontudas, avermelhadas por dentro ----------
for s, l in ((-1,'A'),(1,'B')):
    o = A(s*.19,.78,.7); ex = uni(A(s*.85,.8,-.12)); fr = uni(A(s*.1,-.25,1)); fr = uni(fr-ex*(fr@ex)); la = uni(np.cross(ex, fr)); L, R = .37, .12; T = [0,.22,.45,.7,.88,1]; P = []
    for t in T: g = R*(.75+1.1*t)*(1-t)**.8 if t < 1 else .002; q = o+ex*L*t-fr*.02*np.sin(3*t); P.append([q-la*g, q-fr*.055*(1-t), q+la*g])
    P = np.array(P).reshape(-1,3); m = len(P); v = np.concatenate([P, P-fr*.03]); F, C = [], []
    for i in range(len(T)-1):
        for q in range(2):
            a = (i*3+q,i*3+q+1,i*3+q+4,i*3+q+3); F += [a, tuple(m+x for x in a[::-1])]; C += [rgb(0x7a3034)*(.75+.45*T[i]), PELO*(.9+.35*T[i])]
        for q, d in ((0,-1),(2,1)): a = (i*3+q,(i+1)*3+q,m+(i+1)*3+q,m+i*3+q); F.append(a[::d]); C.append(PELO2)
    q = F[0]; vira = np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@fr < 0
    b.poe(v, [x[::-1] for x in F] if vira else F, C, 'orelha'+l)

# ---------- Pelagem em folhas grandes, de trás para a frente ----------
so = [n for n in N if n not in ('cabeca','queixo','orelhaA','orelhaB','c1','c2','c3','pA','pB','kA','kB')]
def mecha(o, d, L, w0, cor, ergue=.12, arv='corpo', peso=None):
    p, n = b.perto(arv, o); q = b.pesos(p, so)[0] if peso is None else b.fixo(peso, 1)[0]
    manta(b, p, n, d, L*(1+sorte.normal(0,.06)), w0*(1+sorte.normal(0,.05)), cor*sorte.uniform(.9,1.1), q, ergue, arv)
def anel(z, ang, r=1.4): return A(np.sin(ang)*r, .7+np.cos(ang)*r, z)
for i, (z, L, w0, ate) in enumerate(((-.86,.26,.2,1.5),(-.68,.28,.22,1.3),(-.5,.28,.22,1.0),(-.3,.32,.24,1.15),(-.12,.38,.27,1.75),(.06,.38,.28,1.7),(.24,.36,.28,1.7),(.4,.36,.27,1.8),(.54,.3,.24,2.0))):
    for s in (-1, 1):
        for k, a in enumerate(np.arange(.16+.17*(i % 2), ate, .36)):
            p, n = b.raio('corpo', anel(z, s*a), A(0,.7,z)-anel(z, s*a))
            if p is None: continue
            mecha(p, (s*.12, -.25-.75*np.sin(a), -1+.45*np.sin(a)), L, w0, mistura(PELO, PELO2, max(0, .75-.34*a)), .2 if i > 3 else .1)
for s in (-1, 1):                                        # peito, coxas e punhos
    for x, y, z, L in ((.06,.42,.6,.24),(.18,.5,.6,.26),(.28,.6,.55,.26),(.1,.56,.66,.26)): mecha((s*x,y,z), (s*.25,-1,-.1), L, .2, PELO, .2)
    for z0, y, k in ((.24,.5,1.),(.22,.38,.85),(.26,.27,.75)):
        for a in (-1.0,-.2,.6,1.4): mecha((s*(.36+.24*np.cos(a)),y,z0+.24*np.sin(a)), (s*.12,-1,-.25), .2*k, .16*k, mistura(PELO, PELO2, .25), .16)
    for y, z0, k in ((.56,-.6,1.),(.42,-.52,.8),(.28,-.68,.65)):
        for a in (-1.1,-.3,.5,1.3): mecha((s*(.3+.24*np.cos(a)),y,z0+.22*np.sin(a)), (s*.08,-1,-.35), .19*k, .16*k, PELO*.95, .12)
    # Bochechas em três folhas e topete.
    for x,y,z,d,L,w1 in ((.24,.5,.62,(.75,-.7,-.75),.3,.2),(.26,.6,.6,(.95,-.25,-.8),.3,.2),(.2,.42,.66,(.5,-1,-.5),.26,.18),(.24,.54,.74,(.6,-.4,-1),.22,.15),(.22,.46,.78,(.5,-.7,-1),.2,.14)):
        p, n = b.perto('cabeca', (s*x,y,z)); manta(b, p-n*.02, n, (s*d[0],d[1],d[2]), L, w1, mistura(PELO, PELO2, .45)*sorte.uniform(.93,1.07), b.fixo('cabeca',1), .1)
    for x, y, z, L, lad in ((.07,.88,.66,.27,.22),(.13,.86,.6,.23,.5),(.05,.86,.76,.2,.15)):
        manta(b, (s*x,y-.03,z), (s*.1,.45,1), (s*lad,1,-.42), L, .13, mistura(PELO, PELO2, .7)*sorte.uniform(.95,1.08), b.fixo('cabeca',1), .0)
for y, z, L in ((.88,.72,.34),(.82,.84,.22),(.9,.6,.32)): manta(b, (0,y-.03,z), (0,.4,1), (0,1,-.45), L, .16, mistura(PELO, PELO2, .85), b.fixo('cabeca',1), 0)

# ---------- Cauda em pincel ----------
nos = ['corpo','c1','c2','c3']; P = curva([(0,.86,-.88)]+CAUDA+[(0,.36,-1.05)], 7); b.tubo(P, [.05,.045,.04,.038,.036,.03,.01], PELO, b.pesos(P, nos, 4), 6)
for y, L in ((.6,.26),(.5,.28),(.42,.27)):
    for a in np.arange(0, 6.2, 1.57)+y*5: n = A(np.cos(a),0,np.sin(a)); o = A(0,y,-1.05)+n*.03; manta(b, o, n, A(0,-1,0)+n*.25, L, .1, mistura(PELO, PELO2, .3), b.pesos(o, nos, 4)[0], .05)

# ---------- Cipó trançado na espinha, com espinhos curvos e folhas secas ----------
def topo(z, x=0, alto=.05):
    p, n = b.raio('corpo', (x*2.2,2.2,z), A(x,.7,z)-A(x*2.2,2.2,z)); return p+n*alto, n
tronco = ['corpo','peito','pescoco']; Z = np.linspace(.56,-.88,19)
for fase, amp, r0, cor in ((0,.055,.068,CIPO),(2.1,.055,.06,CIPO*1.2),(4.2,.05,.055,CIPO2*1.3)):
    P = np.array([topo(z, amp*np.sin(5.2*z+fase), .075+.045*np.cos(5.2*z+fase))[0] for z in Z]); r = r0*np.interp(Z, [-.88,-.6,.1,.45,.56], [.3,.8,1.15,.85,.3])
    b.tubo(P, r, np.array([cor*(.85+.3*(i % 2)) for i in range(len(Z))]), b.pesos(P, tronco), 6)
for s, z0, z1, x1 in ((1,.38,-.28,.3),(-1,.44,-.1,.32),(1,-.02,-.66,.24),(-1,-.12,-.72,.26)):         # ramos que descem pelos ombros
    T = np.linspace(0,1,8); P = np.array([topo(z0+(z1-z0)*t, s*x1*np.sin(np.pi*t)**.8, .06)[0] for t in T]); b.tubo(P, .036*np.array([1,1,1,.95,.9,.85,.8,.5]), CIPO*1.05, b.pesos(P, tronco), 5)
for z, x, L, r in ((.44,0,.2,.045),(.26,.09,.19,.042),(.1,-.12,.24,.05),(-.02,.02,.31,.062),(-.22,.13,.22,.048),(-.34,-.12,.22,.046),(-.52,.05,.22,.045),(-.72,-.03,.17,.036),(.2,-.27,.19,.04),(-.1,.29,.2,.04)):
    o, n = topo(z, x, .07); espinho(b, o, n+A(x*1.6,.3,.45), A(-x*.8,.1,-1.7), L*1.05, r*1.12, ROSA, CIPO, b.pesos(o, tronco))
for x, z, d in ((.31,.1,(.35,-1,.1)),(.29,-.2,(.35,-1,.05)),(-.33,.04,(-.6,-.9,-.1))):
    o, n = topo(z, x, .1); folha_seca(b, o+n*.05, d, n+A(0,.1,0), .31, .22, OCRE*1.08, b.pesos(o, tronco))

# ---------- Veia escura com brilho magenta, dos dois lados ----------
def veia(pts, r, cor, alto, luz=False):
    P = curva(pts, 2*len(pts)+1); Q = []
    for q in P:
        p, n = b.raio('corpo', (np.sign(q[0])*1.5,q[1],q[2]), (-np.sign(q[0]),0,0)); Q.append(p+n*alto)
    T = np.linspace(0,1,len(Q)); b.tubo(np.array(Q), r*(1-.85*T), cor, b.pesos(np.array(Q), tronco), 5, luz)
for s in (-1, 1):
    for pts in (((-.4,.64),(-.3,.7),(-.26,.8),(-.14,.84)),((-.4,.64),(-.5,.66),(-.58,.74),(-.72,.74)),((-.4,.64),(-.36,.55),(-.42,.47),(-.38,.38)),((-.56,.72),(-.62,.63),(-.7,.6))):
        q = [(s,y,z) for z,y in pts]; veia(q, .034, VEIA, .022); 
        if pts[0] == (-.4,.64): m = lambda i, t: tuple(np.array(q[i])+(np.array(q[i+1])-np.array(q[i]))*t); veia([q[0], m(0,.6), q[1]], .028, MAGENTA, .046, True)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    d = sys.argv[-1]+'/javali'
    fotografa(d, [('frente',(0,.8,9),(0,.68,0),1.75),('lado',(9,.8,0),(0,.66,.05),2.6),('costas',(0,.8,-9),(0,.68,0),1.75),('rosto',(3.2,1.5,4),(0,.65,.65),1.35),('jogo',(-4,6,6),(0,.55,0),2.5),('outro',(-9,.8,0),(0,.66,.05),2.6)])
    folha(d, ['frente','lado','costas','rosto','jogo','outro'])
