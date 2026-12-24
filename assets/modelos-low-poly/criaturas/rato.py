"""Rato da Peste. Referência: docs/referencias/rato-da-peste-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P rato.py [-- fotos PASTA]

Esculpido em escala de trabalho. O jogo reduz pela escala do ator.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, cauda, espelha, folha, fotografa, mistura, rgb, suave, uni

CAUDA = [(0,.8,-1.2),(0,.5,-1.6),(.02,.29,-2.0),(.08,.27,-2.4),(.16,.5,-2.68),(.2,.8,-2.6)]
JUNTAS = espelha({'corpo': (None,0,.88,-.7), 'peito': ('corpo',0,.88,.08), 'pescoco': ('peito',0,.92,.48), 'cabeca': ('pescoco',0,.94,.78),
                  'queixo': ('cabeca',0,.82,.92), **cauda('corpo', CAUDA)},
                 {'orelha': ('cabeca',.17,1.08,.78), 'f': ('peito',.24,.88,.24), 'g': ('f',.42,.5,.06), 'p': ('g',.46,.1,.52),
                  't': ('corpo',.2,.9,-.86), 'j': ('t',.36,.58,-.58), 'k': ('j',.4,.2,-1.04)})
N = list(JUNTAS)
RAIOS = {n: {'corpo':.26,'peito':.3,'pescoco':.2,'cabeca':.22,'queixo':.07,'orelha':.02,'f':.13,'g':.08,'p':.09,'t':.17,'j':.09,'k':.08}
         .get(n.rstrip('AB') if n[-1] in 'AB' else n, .09) for n in JUNTAS}
PONTAS = {k+l: (s*x, .05, z) for s, l in ((-1,'A'),(1,'B')) for k, x, z in (('p',.47,.86),('k',.43,-.55))}
b = Bicho(JUNTAS, RAIOS, PONTAS); sorte = np.random.default_rng(11)
PELO, CLARO, FUNDO = rgb(0x75655a), rgb(0x988474), rgb(0x443836)
PELE, PELE2, ROSA, GARRA = rgb(0xb98078), rgb(0x8a5c58), rgb(0xe08a84), rgb(0xeed29a)
OSSO, PUS, PUS2, FERIDA, PANO = rgb(0xf0d592), rgb(0xa9b544), rgb(0x6f7d2c), rgb(0x8e2a2c), rgb(0xc2913c)

# ---------- Corpo magro e pernas compridas ----------
V = Volume((-.72,-.05,-1.3), (.72,1.42,1.05), .0165)
e, c = V.elipse, V.capsula
V.junta(e((0,.86,.12),(.27,.31,.42)), .05).junta(e((0,.82,-.18),(.235,.26,.36)), .1)      # caixa das costelas
V.junta(c((0,.98,-.3),(0,1.0,-.85),.13,.16), .1).junta(e((0,.96,-.9),(.2,.23,.3)), .1)     # lombo fino e garupa
V.junta(c((0,1.05,.1),(0,1.0,.6),.15,.14), .1).junta(c((0,.86,.35),(0,.9,.8),.19,.14), .1)  # cernelha e pescoço
V.junta(e((.22,.88,.24),(.12,.21,.17),'s',.3), .06).junta(c((.27,.84,.24),(.42,.5,.06),.12,.074,'s'), .05)
V.junta(c((.42,.5,.06),(.46,.13,.5),.066,.042,'s'), .03).junta(e((.43,.42,.17),(.055,.06,.1),'s',.6), .04)
V.junta(e((.19,.86,-.86),(.13,.27,.22),'s',.3), .06).junta(c((.24,.78,-.78),(.36,.58,-.57),.145,.082,'s'), .05)
V.junta(c((.36,.58,-.57),(.4,.24,-1.03),.07,.04,'s'), .035).junta(c((.4,.21,-1.05),(.42,.07,-.8),.042,.045,'s'), .03)
garras = []
def pata(x, y, z, k):
    V.junta(e((x,y,z),(.08*k,.045*k,.1*k),'s',.12), .03)
    for dx, dz in ((-.075,.0),(-.026,.05),(.026,.05),(.078,.0)):
        a = (x+dx*k,y+.01,z+.04*k); no = (x+dx*1.45*k,y+.035*k,z+(.13+dz)*k); fim = (x+dx*1.9*k,y-.025*k,z+(.21+dz)*k)
        V.junta(c(a,no,.026*k,.029*k,'s'), .014).junta(c(no,fim,.029*k,.022*k,'s'), .01); garras.append((fim, uni(A(dx*2.2,0,1)), k))
pata(.465,.06,.56,1.2); pata(.425,.055,-.78,1.12)
v, f = V.malha(2200, 1)
def cor_corpo(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]
    r = mistura(FUNDO*1.1, PELO, suave(y, .25, .85)[:,None]); r = mistura(r, CLARO*.98, (suave(y, .9, 1.15)*suave(n[:,1], 0, .7)*.6)[:,None])
    r = mistura(r, FUNDO*.8, (suave(-n[:,1], .15, .8)*.7)[:,None])
    # Fundo escuro entre as costelas.
    lado = suave(x, .1, .17)*suave(y, .58, .68)*suave(y, 1.04, .96)*suave(z, -.56, -.46)*suave(z, .2, .1)
    r = mistura(r, FUNDO*.72, (.8*lado)[:,None])
    pele = np.where(z > -.3, suave(y+.05*np.sin(11*z), .4, .2), suave(y, .3, .15))*(y < .5)
    return mistura(r, mistura(PELE2, PELE, suave(n[:,1], -.5, .6)[:,None]), pele[:,None])
w = b.pesos(v, [n for n in N if n not in ('cabeca','queixo','orelhaA','orelhaB') and not (n[0]=='c' and n[1:].isdigit())])
w[:, [N.index(n) for n in ('corpo','peito','pescoco')]] *= suave(v[:,1], .42, .56)[:,None]
for l in 'AB':
    for cima, pe, z0 in (('g','p',.45),('j','k',-.98)):
        q = suave(v[:,2], z0, z0+.08)*(v[:,1] < .17)*(v[:,2] < z0+.6); a, z = N.index(cima+l), N.index(pe+l); w[:, z] += w[:, a]*q; w[:, a] *= 1-q
w /= w.sum(1, keepdims=True)
b.arvore('corpo', v, f); b.poe(v, f, b.pinta(v, f, cor_corpo, 1.2), w)
for (x,y,z), d, k in garras:
    for s in (-1, 1):
        o = A(s*x,y+.004,z); q = A(s*d[0],0,d[2]); L = .12*k
        b.tubo([o-q*.012, o+q*L*.45+A(0,.018,0), o+q*L-A(0,.02,0)], [.02*k,.017*k,.002], [GARRA*.65,GARRA,GARRA*1.05], ('p' if z > 0 else 'k')+('A' if s < 0 else 'B'), 4)

# ---------- Cabeça comprida ----------
H = Volume((-.36,.55,.5), (.36,1.32,1.72), .0125)
e, c = H.elipse, H.capsula
H.junta(e((0,.99,.86),(.2,.185,.26)), .03).junta(c((0,.96,1.0),(0,.875,1.5),.155,.062), .07)
H.junta(e((.05,.84,1.42),(.06,.05,.11),'s',.12), .03).junta(c((.13,.88,1.06),(.06,.865,1.38),.055,.03,'s'), .03)
H.junta(c((.04,1.02,1.22),(.18,1.1,.98),.028,.034,'s'), .035).junta(e((.13,.88,.9),(.1,.12,.16),'s'), .05)
H.corta(e((.135,1.0,1.1),(.055,.05,.065),'s'), .015).corta(c((0,.765,.95),(0,.79,1.55),.055,.05), .02)
v, f = H.malha(900, 1)
def cor_cabeca(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]
    r = mistura(PELO*.85, CLARO, suave(y, .82, 1.1)[:,None]); r = mistura(r, CLARO*1.08, (suave(z, 1.15, 1.4)*.6)[:,None])
    r = mistura(r, rgb(0x7a2730), (suave(-n[:,1], .35, .75)*suave(y, .87, .81)*suave(x, .12, .07))[:,None])
    return mistura(r, rgb(0x2a1a1e), (suave(np.hypot(x-.135, y-1.0), .075, .045)*suave(z, 1.0, 1.06))[:,None])
b.arvore('cabeca', v, f); b.poe(v, f, b.pinta(v, f, cor_cabeca, .8, 2), 'cabeca')
b.esfera((0,.895,1.565), (.055,.045,.045), ROSA, 'cabeca', 7, frente=(0,.1,1))
for s in (-1, 1):
    o = A(s*.132,1.0,1.085); d = uni(A(s*.62,.08,1)); b.esfera(o, .054, rgb(0xa80f14), 'cabeca', 7, luz=True, frente=d)
    lad = uni(np.cross((0,1,0), d)); up = np.cross(d, lad)
    for r, h, cc in ((.037,.0515,0xff3a2a),(.013,.0555,0x240406)):
        b.poe([o+d*h+lad*r*np.cos(a)+up*r*np.sin(a)*(1 if r > .02 else 1.6) for a in np.linspace(0,2*np.pi,8)[:-1]], [tuple(range(7))], cc, 'cabeca', luz=True)
    b.tubo([o+d*.02+lad*np.sin(a)*.062*s+up*(.03*np.cos(a)+.03*np.sin(a)) for a in np.linspace(-1.15,1.15,4)], [.012,.024,.026,.01], PELO*.6, 'cabeca', 4, cima=d)
# Queixo aberto, língua e dentes amarelos.
Q = Volume((-.17,.46,.8), (.17,.9,1.42), .011)
Q.junta(Q.capsula((.075,.77,.92),(.03,.6,1.28),.045,.03,'s'), .03).junta(Q.capsula((0,.73,.92),(0,.585,1.26),.055,.036), .03).corta(Q.capsula((0,.8,.98),(0,.665,1.24),.04,.028), .012)
v, f = Q.malha(280, 1)
b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(PELO*.9, rgb(0x7a2730), (suave(np.abs(p[:,0]), .075, .035)*suave(n[:,1]+.35*n[:,2], .15, .5))[:,None]), .7, 3), 'queixo')
b.tubo([(0,.735,.98),(0,.7,1.1),(0,.655,1.2),(0,.665,1.25)], [.028,.032,.026,.008], rgb(0xc0545c), 'queixo', 5, achata=.45)
def dente(p, d, L, w0, junta):
    p = A(*p); d = uni(A(*d)); b.tubo([p-d*.01, p+d*L*.55, p+d*L-A(0,0,L*.12)], [w0,w0*.8,w0*.12], [OSSO*.6,OSSO,OSSO*1.08], junta, 4)
for s in (-1, 1):
    dente((s*.024,.835,1.5),(s*.03,-1,.05),.105,.027,'cabeca'); dente((s*.07,.825,1.4),(s*.1,-1,0),.075,.014,'cabeca'); dente((s*.085,.82,1.3),(s*.1,-1,0),.055,.013,'cabeca')
    dente((s*.022,.605,1.275),(s*.05,1,.15),.085,.02,'queixo'); dente((s*.055,.66,1.2),(s*.15,1,0),.055,.012,'queixo')
    for y, z, dy, dz, L in ((.905,1.45,.28,.12,.34),(.88,1.43,-.02,.0,.38),(.86,1.4,-.35,-.05,.32)):
        o = A(s*.055,y,z); d = uni(A(s,dy,dz)); b.tubo([o,o+d*L*.55,o+d*L-A(0,.05,0)], [.007,.006,.002], rgb(0xd8cdc6), 'cabeca', 3)

# ---------- Orelhas finas como folha, deitadas para trás, com a borda de trás rasgada ----------
def orelha(s):
    """Folha em faixas: t sobe da raiz à ponta, u vai da borda da frente (-1) à de trás (+1)."""
    junta = 'orelha'+('A' if s < 0 else 'B'); o = A(s*.135,1.05,.83); ex = uni(A(s*.5,.66,-.66)); fr = uni(A(s*.95,.05,.62)); fr = uni(fr-ex*(fr@ex)); la = np.cross(fr, ex); la = la if la[2] < 0 else -la
    T = np.array([0,.1,.22,.34,.44,.5,.57,.66,.74,.81,.88,.95,1.]); U = np.array([-1,-.62,-.12,.4,1.]); L, R = .47, .175
    rasgo = {5:.34,6:.8,8:.62,10:.74} if s > 0 else {4:.8,7:.5,8:.86}; ponta = {11:.9} if s > 0 else {}
    frente = []
    for i, t in enumerate(T):
        w = R*(.3+.7*np.sin(np.pi*min(1,.12+t*.88)**.85)**.75) if t < 1 else .03
        for u in U:
            q = u*(rasgo.get(i,1)*(1+.05*np.sin(4*i)) if u > .9 else 1)*ponta.get(i,1); q = max(q,.42) if u > .9 and q < .42 else q
            fundo = .085*(1-t)**.6*(1-q*q)+.02*np.sin(3*t+q)                  # concha funda na raiz, quase plana na ponta
            frente.append(o+ex*(L*t-.03*q*q*t)+la*(q*w+.05*t*t)-fr*(fundo-.05*(q < -.8)*(1-t)))
    frente = np.array(frente); n, c = len(frente), len(U); v = np.concatenate([frente, frente-fr*.015]); f, cr = [], []
    DEN, FUN, BOR, COS = rgb(0xc4716a), rgb(0x7c3f42), rgb(0xd98f86), PELO*1.05
    for i in range(len(T)-1):
        for j in range(c-1):
            a = (i*c+j,i*c+j+1,(i+1)*c+j+1,(i+1)*c+j); k = (1-T[i])*(1-abs((U[j]+U[j+1])/2)); x = mistura(DEN, FUN, min(1,1.25*k)); x = mistura(x, BOR, .55*(j in (0,3))); x = x*(1+.07*((i*3+j*5) % 3-1))
            f.append(a); cr.append(x); f.append(tuple(n+q for q in a[::-1])); cr.append(COS*(.9+.08*((i+2*j) % 3)))
        for j, d in ((0,1),(c-1,-1)): a = (i*c+j,(i+1)*c+j,n+(i+1)*c+j,n+i*c+j); f.append(a[::d]); cr.append(BOR*.85)
    q = f[0]; vira = np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@fr < 0
    b.poe(v, [q[::-1] for q in f] if vira else f, cr, junta)
orelha(-1); orelha(1)

# ---------- Cauda em anéis ----------
pts = [A(0,.98,-1.0)]+[A(*p) for p in CAUDA]+[A(.17,.92,-2.35)]
def catmull(P, t):
    i = min(int(t), len(P)-2); u = t-i; g = lambda j: P[min(max(j,0),len(P)-1)]; p0,p1,p2,p3 = g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3)
P, R, C = [], [], []; aneis = 17
for i in range(aneis):
    t0 = (len(pts)-1)*i/aneis; t1 = (len(pts)-1)*(i+.82)/aneis; r = mistura(.098,.022,(i/aneis)**.8); tom = mistura(rgb(0xb06f68), rgb(0xcf8f86), i/aneis)*(1+.05*(i%2))
    for t, k, q in ((t0,.86,.62),(t1,1.04,1.04)): P.append(catmull(pts,t)); R.append(r*k); C.append(tom*q)
P.append(pts[-1]+A(0,.02,.1)); R.append(.004); C.append(C[-1])
b.tubo(P, R, np.array(C), b.pesos(np.array(P), ['corpo']+[f'c{i}' for i in range(1,7)], 4), 6)

# ---------- Pelo ralo e arrepiado ----------
so = [n for n in N if n in ('corpo','peito','pescoco','fA','fB','gA','gB','tA','tB','jA','jB')]
def mecha(o, d, L, w0, tom=1., ergue=.3, arv='corpo', peso=None):
    p, n = b.perto(arv, o); q = b.pesos(p, so)[0] if peso is None else b.fixo(peso, 1)[0]
    b.tufo(p, n, d, L*(1+sorte.normal(0,.12)), w0, mistura(PELO, CLARO, sorte.random()*.6)*tom, np.repeat(q[None], 8, 0), ergue)
for i, z in enumerate(np.linspace(.62,-1.02,12)):
    mecha((sorte.normal(0,.03),1.3,z), (sorte.normal(0,.15),.1,-1), .3, .1, 1.12, .5)
    for s in (-1, 1): mecha((s*.13,1.2,z-.05), (s*.25,-.05,-1), .26, .1, 1.05, .3)
for s in (-1, 1):
    for x,y,z,d,L in ((.3,1.0,.3,(.3,-.2,-1),.27),(.33,.84,.14,(.3,-.6,-1),.25),(.25,.98,.5,(.3,-.3,-1),.25),(.22,.78,.5,(.2,-.8,-.7),.22),(.4,.56,.03,(.2,-.5,-1),.18),
                      (.28,1.02,-.85,(.2,-.3,-1),.25),(.3,.82,-.98,(.2,-.6,-1),.24),(.33,.7,-.78,(.2,-.8,-.8),.2),(.15,1.05,-1.12,(.1,-.4,-1),.24)): mecha((s*x,y,z),(s*d[0],d[1],d[2]),L,.12)
    for x,y,z,d,L in ((.2,.98,.84,(.4,-.1,-1),.24),(.2,.86,.86,(.7,-.45,-1),.34),(.15,.77,.9,(.5,-.9,-.8),.28),(.17,.86,1.02,(.7,-.45,-1),.27),(.13,.8,1.08,(.6,-.8,-.9),.22)): mecha((s*x,y,z),(s*d[0],d[1],d[2]),L,.13,1.08,.28,'cabeca','cabeca')
    mecha((s*.07,1.07,1.12),(s*.7,.7,-.7),.15,.05,.7,.3,'cabeca','cabeca')
for z in (1.0,.86): mecha((0,1.25,z),(0,.4,-1),.18,.09,1.1,.4,'cabeca','cabeca')

# Costelas: arcos finos assentados na pele.
for s in (-1, 1):
    for i in range(6):
        z = .15-.115*i; P, R = [], []
        for k, a in enumerate(np.linspace(1.0-.01*i, .66+.022*i, 5)):
            q, n = b.raio('corpo', (s*.7,a,z-.035*k+.012*k*k*.5), (-s,0,0))
            if q is not None: P.append(q+n*.006); R.append((.014,.027,.031,.026,.008)[k])
        if len(P) == 5: b.tubo(P, R, CLARO*(1.0-.03*i), b.pesos(np.array(P), so), 5)

# ---------- Bolhas da peste, feridas e atadura ----------
def bolhas(o, lista):
    for dx, dy, dz, r in lista:
        p, n = b.perto('corpo', A(*o)+A(dx,dy,dz)); q = b.pesos(p, so)[0]
        b.esfera(p+n*r*.45, r, PUS*(.9+.25*sorte.random()), np.repeat(q[None], 28, 0), 7, frente=n)
bolhas((.3,1.1,.18), ((0,0,0,.085),(0,.02,-.13,.07),(.02,-.1,-.06,.07),(0,-.05,.11,.05)))
bolhas((.32,.92,-.95), ((0,0,0,.055),(0,-.08,.02,.042)))
bolhas((-.3,1.1,-.75), ((0,0,0,.07),(0,.02,.12,.055),(0,-.09,.05,.045)))
bolhas((-.3,1.0,.3), ((0,0,0,.06),(0,.06,-.09,.045)))
for a, z in (((.3,.98,.02),(.34,.86,.1)),((.24,1.12,-.6),(.26,1.04,-.75)),((-.3,1.0,-.02),(-.32,.86,.08)),((-.3,.98,-.98),(-.32,.84,-.9))):
    p, n1 = b.perto('corpo', a); q, n2 = b.perto('corpo', z); nn = uni(n1+n2); l = uni(np.cross(q-p, nn)); m = b.perto('corpo', (p+q)/2)[0]
    b._voltado([p,q,m-l*.03+nn*.008,m+l*.03+nn*.008,m+nn*.02], [(0,2,4),(2,1,4),(1,3,4),(3,0,4)], FERIDA, np.repeat(b.pesos(m,so),5,0))
# Atadura no pulso da frente esquerdo dele, com a ponta solta.
g0, p0 = A(.42,.5,.06), A(.46,.13,.5); eixo = uni(p0-g0)
for t, r, inc, tom in ((.42,.098,.5,.86),(.54,.105,-.35,1.05),(.66,.1,.3,.92),(.78,.093,-.25,1.1)):
    lx = uni(np.cross(eixo, uni(A(1,inc,0)))); lz = np.cross(lx, eixo); o = mistura(g0, p0, t); q = uni(eixo+lx*inc*.35); lx = uni(lx-q*(lx@q)); lz = np.cross(q, lx); v = []
    for h, k in ((-.042,.94),(.0,1.06),(.042,.94)):
        for i in range(9): a = 2*np.pi*i/9; v.append(o+q*h+(lx*np.cos(a)+lz*np.sin(a))*r*k*(1+.04*np.sin(3*i)))
    v = np.array(v); f = [(j*9+i, j*9+(i+1)%9, j*9+9+(i+1)%9, j*9+9+i) for j in range(2) for i in range(9)]; z = f[0]
    if np.cross(v[z[1]]-v[z[0]], v[z[2]]-v[z[0]])@(v[z[0]]-o) < 0: f = [z[::-1] for z in f]
    b.poe(v, f, [PANO*tom*(.8 if j < 9 else 1.08) for j in range(18)], 'gB')
for o, d, L in (((.52,.36,.2),(.25,-1,-.35),.24),((.5,.3,.22),(.1,-1,-.7),.17)):
    o = A(*o); d = uni(A(*d)); l = uni(np.cross(d,(1,0,0))); n = np.cross(l, d); m = o+d*L*.5+n*.02; q = o+d*L
    b._voltado([o-l*.035,o+l*.035,m-l*.04+n*.012,m+l*.04+n*.012,q-l*.03,q+l*.012+d*.03,m-n*.01], [(0,1,3,2),(2,3,5,4),(0,2,6),(1,6,3),(0,6,1),(2,4,6),(4,5,6),(3,6,5)], PANO*.95, 'gB')

# Focinho mais curto e alto, como na imagem.
ids = [N.index(n) for n in ('cabeca','queixo')]
for V_, _, _, W_ in b.camadas.values():
    for q, w0 in zip(V_, W_):
        if (w0[:, ids].sum(1) > .999).all():
            k = suave(q[:,2], .98, 1.45); q[:,2] = np.where(q[:,2] > .98, .98+(q[:,2]-.98)*.76, q[:,2]); q[:,1] += (q[:,1]-.86)*.28*k; q[:,0] *= 1+.16*k
b.escala((0,.94,.72), 1.24, ('cabeca','queixo','orelhaA','orelhaB'))
b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/rato', [('frente',(0,.9,9),(0,.7,0),2.0),('lado',(9,.9,-.5),(0,.7,-.5),4.5),('costas',(0,1.1,-9),(0,.7,0),2.0),('rosto',(2.6,1.6,4),(0,.95,1.0),1.3),('jogo',(4,6,6),(0,.6,-.3),3.4),('outro',(-9,.9,-.5),(0,.7,-.5),4.5)])
    folha(sys.argv[-1]+'/rato', ['frente','lado','costas','rosto','jogo','outro'])
