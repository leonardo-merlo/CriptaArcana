"""Vexa, a Mãe dos Ratos. Referência: docs/referencias/vexa-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P vexa.py [-- fotos PASTA]
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, cauda, espelha, folha, fotografa, mistura, rgb, suave, uni

CAUDA = [(0,.8,-1.5),(0,.5,-1.95),(-.04,.3,-2.4),(-.18,.23,-2.85),(-.45,.25,-3.25),(-.82,.36,-3.45),(-1.18,.56,-3.35),(-1.4,.82,-3.05)]
JUNTAS = espelha({'corpo': (None,0,1.1,-.85), 'peito': ('corpo',0,1.35,.15), 'pescoco': ('peito',0,1.5,.72), 'cabeca': ('pescoco',0,1.55,1.1),
                  'queixo': ('cabeca',0,1.34,1.3), 'chaves': ('pescoco',0,.98,1.2), **cauda('corpo', CAUDA)},
                 {'orelha': ('cabeca',.3,1.8,1.12), 'f': ('peito',.5,1.35,.42), 'g': ('f',.74,.84,.12), 'p': ('g',.74,.17,.82),
                  't': ('corpo',.46,1.08,-1.0), 'j': ('t',.72,.66,-.55), 'k': ('j',.74,.24,-1.3)})
JUNTAS_N = list(JUNTAS)
RAIOS = {n: {'corpo':.62,'peito':.6,'pescoco':.42,'cabeca':.4,'queixo':.12,'chaves':.01,'orelha':.02,'f':.28,'g':.18,'p':.16,'t':.36,'j':.2,'k':.15}
         .get(n.rstrip('AB') if n[-1] in 'AB' else n, .2) for n in JUNTAS}
PONTAS = {k+l: (s*x, .08, z) for s, l in ((-1,'A'),(1,'B')) for k, x, z in (('p',.75,1.45),('k',.78,-.2))}
b = Bicho(JUNTAS, RAIOS, PONTAS); sorte = np.random.default_rng(7)
PELO, CLARO, FUNDO = rgb(0x524a66), rgb(0x776e8c), rgb(0x342e46)
PELE, PELE2, GARRA, OSSO = rgb(0x8c666c), rgb(0x684c57), rgb(0xecd3a2), rgb(0xf3dcae)
ROSA, CICATRIZ, FERRO, FERRUGEM, LATAO = rgb(0xd97f84), rgb(0xb5636a), rgb(0x7d6138), rgb(0x9a6a35), rgb(0xb98a3a)

# ---------- Corpo e pernas em um volume só ----------
V = Volume((-1.15,-.06,-1.85), (1.15,2.3,1.65), .027)
e, c = V.elipse, V.capsula
V.junta(e((0,1.3,.2),(.56,.62,.8)), .1).junta(e((0,1.66,-.12),(.5,.47,.8)), .2)
V.junta(e((0,.98,-.4),(.47,.4,.85)), .15).junta(e((0,1.12,-1.0),(.52,.56,.6)), .2)
V.junta(c((0,1.5,.55),(0,1.52,1.15),.46,.34), .2)
# Frente: escápula, deltoide, braço, antebraço com músculo, punho.
V.junta(e((.55,1.44,.36),(.35,.5,.46),'s',.35), .1).junta(c((.6,1.3,.42),(.76,.86,.12),.36,.25,'s'), .07)
V.junta(c((.76,.86,.12),(.74,.2,.76),.25,.165,'s'), .06).junta(e((.79,.72,.3),(.2,.26,.23),'s',.6), .06)
V.junta(c((.75,.9,.02),(.76,.8,.08),.13,.13,'s'), .05)
# Trás: coxa grande, joelho, canela e pé comprido.
V.junta(e((.55,.95,-.92),(.33,.52,.5),'s',.25), .1).junta(c((.62,.8,-.75),(.74,.58,-.52),.28,.18,'s'), .08)
V.junta(c((.74,.58,-.55),(.74,.26,-1.28),.19,.115,'s'), .06).junta(c((.74,.22,-1.32),(.77,.1,-.78),.1,.12,'s',.8), .05)
def pata(x, y, z, escala, abre):
    global garras
    V.junta(e((x,y+.02,z),(.17*escala,.1*escala,.2*escala),'s',.12), .05)
    for i, (dx, dz) in enumerate(((-.13,.02),(-.045,.09),(.045,.09),(.135,.03))):
        a = (x+dx*escala, y+.03, z+.1*escala); no = (x+dx*abre*1.35, y+.075*escala, z+(.2+dz)*escala); fim = (x+dx*abre*1.75, y-.02, z+(.35+dz)*escala)
        V.junta(c(a,no,.062*escala,.068*escala,'s'), .025).junta(c(no,fim,.066*escala,.052*escala,'s'), .02)
        garras.append((fim, uni(A(dx*.55,0,1)), escala))
garras = []
pata(.75,.1,.86,1.24,1.15); pata(.78,.09,-.72,1.0,1.1)
V.corta(V.y-.0+0*V.x+0*V.z, .02)
v, f = V.malha(4300)
def cor_corpo(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]
    t = suave(y, .2, 1.9)[:,None]; r = mistura(FUNDO*1.15, PELO*1.12, t)
    # Barriga e parte de dentro das pernas mais escuras.
    r = mistura(r, FUNDO*.8, (suave(-n[:,1], .1, .8)*.7)[:,None])
    r = mistura(r, FUNDO*.75, (suave(x, .45, .2)*suave(y, 1.1, .6)*.7)[:,None])
    # Pele aparente do meio do antebraço e da canela para baixo.
    pele = np.where(z > -.3, suave(y+.12*np.sin(9*z+7*x), .56, .3), suave(y+.05*np.sin(11*z), .3, .16)*suave(z, -1.6, -1.25))
    r = mistura(r, mistura(PELE2, PELE, suave(n[:,1], -.5, .6)[:,None]), pele[:,None])
    return r
w = b.pesos(v, [n for n in JUNTAS if n not in ('cabeca','queixo','chaves','orelhaA','orelhaB') and not (n[0]=='c' and n[1:].isdigit())])
# Abaixo do cotovelo e do joelho o tronco não puxa nada, e os dedos seguem só a pata.
tronco = [JUNTAS_N.index(n) for n in ('corpo','peito','pescoco')]; w[:, tronco] *= suave(v[:,1], .62, .85)[:,None]
for l in 'AB':
    for cima, pe, z0 in (('g','p',.84),('j','k',-1.15)):
        q = suave(v[:,2], z0, z0+.2)*(v[:,1] < .36)*(v[:,2] < z0+1); a, z = JUNTAS_N.index(cima+l), JUNTAS_N.index(pe+l); w[:, z] += w[:, a]*q; w[:, a] *= 1-q
w /= w.sum(1, keepdims=True)
b.arvore('corpo', v, f); b.poe(v, f, b.pinta(v, f, cor_corpo, 1.2), w)
# Garras curvas.
for (x,y,z), d, k in garras:
    for s in (-1, 1):
        o = A(s*x,y+.015,z); q = A(s*d[0],0,d[2]); L = .27*k; junta = ('p' if z > 0 else 'k')+('A' if s < 0 else 'B')
        b.tubo([o-q*.03, o+q*L*.35+A(0,.045,0), o+q*L*.75+A(0,.0,0), o+q*L-A(0,.075,0)], [.05*k,.048*k,.028*k,.004], [GARRA*.6,GARRA*.88,GARRA,GARRA*1.1], junta, 5)

# ---------- Cabeça ----------
H = Volume((-.62,.95,.75), (.62,2.1,2.25), .0165)
e, c = H.elipse, H.capsula
H.junta(e((0,1.62,1.2),(.36,.32,.42)), .05).junta(e((.22,1.44,1.3),(.2,.23,.28),'s'), .1)
H.junta(c((0,1.52,1.45),(0,1.38,1.93),.245,.125), .1)
H.junta(e((.085,1.3,1.86),(.115,.095,.2),'s',.12), .05)       # bochechas do focinho
H.junta(c((.2,1.42,1.62),(.1,1.42,1.86),.075,.05,'s'), .05)     # ruga do rosnado
H.junta(c((.09,1.585,1.72),(.33,1.76,1.44),.05,.05,'s'), .07)  # sobrancelha brava
H.junta(c((.22,1.46,1.58),(.37,1.55,1.36),.05,.07,'s'), .05)    # maçã do rosto
H.corta(e((.215,1.565,1.62),(.095,.07,.1),'s'), .025)            # órbita
for i, z in enumerate((1.62,1.7,1.78)): H.corta(c((0,1.66-.07*i,z),(.12,1.56-.06*i,z+.03),.012,.01,'s'), .02)
H.corta(c((0,1.18,1.2),(0,1.17,2.0),.1,.12), .03)               # céu da boca
H.corta(e((.05,1.39,2.08),(.03,.03,.05),'s'), .015)
v, f = H.malha(1700, 1)
def cor_cabeca(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]
    r = mistura(PELO*1.0, CLARO*1.02, suave(y, 1.3, 1.85)[:,None])
    r = mistura(r, CLARO*1.08, (suave(z, 1.55, 1.9)*.6)[:,None])
    boca = suave(-n[:,1], .35, .75)*suave(y, 1.36, 1.27)*suave(x, .2, .12)
    r = mistura(r, rgb(0x6e2530), boca[:,None])
    r = mistura(r, rgb(0xa8636c), (suave(np.abs(x-.24)+np.abs(y-1.47), .1, .03)*suave(z,1.4,1.5)*.7)[:,None])   # pele ferida sob os olhos
    orb = suave(np.hypot(x-.215, y-1.565), .115, .07)*suave(z, 1.45, 1.55)
    return mistura(r, rgb(0x2c1f2a), orb[:,None])
b.arvore('cabeca', v, f); b.poe(v, f, b.pinta(v, f, cor_cabeca, .8, 2), 'cabeca')
# Nariz.
N = Volume((-.16,1.26,1.86), (.16,1.56,2.16), .0125)
N.junta(N.elipse((0,1.43,2.0),(.085,.07,.085)), .02).junta(N.elipse((.05,1.405,2.02),(.052,.05,.06),'s'), .03)
N.corta(N.elipse((.052,1.39,2.085),(.02,.022,.04),'s'), .01)
v, f = N.malha(200, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(ROSA*.62, ROSA*1.15, suave(n[:,1], -.6, .7)[:,None]), .5), 'cabeca')
# Olhos: vermelho à direita dela (x negativo), leitoso à esquerda.
for s, base, brilho, pup in ((-1,0x6e0a10,0xd01410,0x1a0305),(1,0x74879a,0xa9bccb,0x6b8296)):
    o = A(s*.205,1.565,1.585); d = uni(A(s*.42,.05,1))
    b.esfera(o, .084, rgb(base), 'cabeca', 8, luz=True, frente=d)
    lad = uni(np.cross((0,1,0), d)); up = np.cross(d, lad)
    for r, h, cc in ((.06,.08,brilho),(.019,.088,pup)):
        disco = [o+d*h+lad*r*np.cos(a)*(1 if r > .03 else .6)+up*r*np.sin(a)*(1 if r > .03 else 1.7) for a in np.linspace(0, 2*np.pi, 9)[:-1]]
        b.poe(disco, [tuple(range(8))], cc, 'cabeca', luz=True)
    # Pálpebra de cima, pesada, em volume.
    ang = np.linspace(-1.15, 1.15, 5); P = [o+d*.035+lad*np.sin(a)*.09*s+up*(.045*np.cos(a)+.045*np.sin(a)) for a in ang]
    b.tubo(P, [.02,.036,.04,.036,.018], CLARO*.72, 'cabeca', 5, cima=d)
    P = [o+d*.045+lad*np.sin(a)*.085*s-up*.055*np.cos(a) for a in ang]; b.tubo(P, [.008,.018,.02,.018,.008], rgb(0x9c5d66), 'cabeca', 4, cima=d)
# Queixo aberto, com gengiva e língua.
Q = Volume((-.3,.85,1.1), (.3,1.45,2.0), .015)
Q.junta(Q.capsula((.13,1.27,1.3),(.05,1.06,1.74),.085,.06,'s'), .05).junta(Q.capsula((0,1.2,1.3),(0,1.02,1.72),.1,.07), .06)
Q.junta(Q.capsula((0,1.0,1.7),(0,.9,1.74),.05,.015), .04)
Q.corta(Q.capsula((0,1.3,1.35),(0,1.14,1.72),.075,.05), .02)
v, f = Q.malha(520, 1)
def cor_queixo(p, n):
    dentro = suave(np.abs(p[:,0]), .13, .07)*suave(n[:,1]+.35*n[:,2], .15, .5)
    return mistura(mistura(PELO, CLARO*1.05, suave(p[:,2], 1.4, 1.75)[:,None]), rgb(0x7a2a35), dentro[:,None])
b.poe(v, f, b.pinta(v, f, cor_queixo, .7, 3), 'queixo')
b.tubo([(0,1.2,1.36),(0,1.16,1.52),(0,1.115,1.66),(0,1.12,1.73)], [.05,.055,.045,.014], rgb(0xc0606c), 'queixo', 6, achata=.45)
# Dentes: incisivos grandes, o direito dela quebrado.
def dente(p, d, L, w, junta, quebra=False, frente=(0,0,1)):
    p = A(*p); d = uni(A(*d)); l = uni(np.cross(d, frente)); k = np.cross(l, d); fim = p+d*L
    pt = [p-l*w-k*w*.7, p+l*w-k*w*.7, p+l*w+k*w*.7, p-l*w+k*w*.7]; q = .82 if L > .12 else .2
    pt += [fim-l*w*q-k*w*.35, fim+l*w*q-k*w*.35-(d*L*.3 if quebra else 0), fim+l*w*q+k*w*.35-(d*L*.42 if quebra else 0), fim-l*w*q+k*w*.35]
    b._voltado(pt, [(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)], [OSSO*.62]*4+[OSSO*1.08]*4, junta)
dente((.043,1.27,1.96),(.02,-1,-.08),.19,.043,'cabeca'); dente((-.043,1.27,1.96),(-.02,-1,-.08),.12,.043,'cabeca',True)
for s in (-1,1):
    dente((s*.038,1.07,1.755),(s*.05,1,.12),.15,.03,'queixo')
    dente((s*.125,1.27,1.84),(s*.1,-1,0),.11,.022,'cabeca'); dente((s*.15,1.28,1.7),(s*.1,-1,0),.08,.022,'cabeca')
    dente((s*.105,1.14,1.64),(s*.15,1,0),.09,.02,'queixo'); dente((s*.13,1.2,1.52),(s*.15,1,0),.07,.02,'queixo')
    # Bigodes grossos e poucos.
    for y, z, dy, dz, L in ((1.36,1.86,.16,-.12,.52),(1.32,1.84,-.06,-.2,.56),(1.29,1.8,-.3,-.25,.44)):
        o = A(s*.15,y,z); d = uni(A(s,dy,dz)); b.tubo([o,o+d*L*.5,o+d*L-A(0,.07,0)], [.0125,.01,.004], rgb(0xcfc6cc), 'cabeca', 3)

# Orelhas em concha. A direita dela tem o rasgo grande.
def orelha(s):
    junta = 'orelha'+('A' if s < 0 else 'B'); o = A(s*.27,1.7,1.02); ex = uni(A(s*.85,.62,-.2)); fr = uni(A(s*.22,.02,1)); fr = uni(fr-ex*(fr@ex)); la = np.cross(fr, ex); m = 16
    cortes = {4:.86,5:.58,6:.74,7:.5,8:.9,11:.72} if s < 0 else {4:.8,9:.76,12:.88}
    fora = []; meio = []; R = .275
    for i in range(m+1):
        a = np.pi*(-1.02+2.04*i/m); k = cortes.get(i, 1)*(1+.04*np.sin(5*i)); alto = abs(np.cos(a/2))**.35
        p = o+ex*(.31+np.cos(a)*R*k*.92)+la*np.sin(a)*R*k*(.92 if s > 0 else -.92)*(.55+.45*alto)
        fora.append(p+fr*(.11*k-.02)); meio.append(o+ex*(.27+np.cos(a)*R*.55*min(k+.1,1))+la*np.sin(a)*R*.5*(1 if s > 0 else -1)*(.6+.4*alto)-fr*.045)
    cen = o+ex*.2-fr*.075; n = m+1; esp = fr*.03
    v = np.array(fora+meio+[cen]+[p-esp for p in fora]+[p-esp*1.6 for p in meio]+[cen-esp*2]); k = 2*n+1
    f, cr = [], []; DEN, BOR, COS = rgb(0xc77f86), rgb(0xe0a19f), PELO*1.05
    for i in range(m):
        for q, x in (((i,i+1,n+i+1,n+i), mistura(DEN,BOR,.35+.3*(i%2))), ((n+i,n+i+1,2*n), DEN*.66), ((k+i,k+i+1,k+n+i+1,k+n+i)[::-1], COS*(1+.1*(i%2))), ((k+n+i,k+n+i+1,k+2*n)[::-1], COS*.85), ((i,k+i,k+i+1,i+1), BOR*.95)):
            f.append(q); cr.append(x)
    q = f[0]
    if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@fr < 0: f = [q[::-1] for q in f]
    b.poe(v, f, cr, junta)
orelha(-1); orelha(1)

# ---------- Coroa torta ----------
cx = A(.02,1.9,1.2); ey = uni(A(-.12,1,.22)); ex = uni(np.cross(ey,(0,0,1))); ez = np.cross(ex, ey); n = 18; v, f, cr = [], [], []
altos = {0:.27,3:.16,6:.22,9:.14,12:.22,15:.16}
for i in range(n):
    a = 2*np.pi*i/n; r = ex*np.sin(a)+ez*np.cos(a)
    for q, h in ((.225,-.085),(.25,.075),(.2,.075),(.18,-.085)): v.append(cx+r*q+ey*h)
for i in range(n):
    for j in range(4):
        f.append((i*4+j,(i+1)%n*4+j,(i+1)%n*4+(j+1)%4,i*4+(j+1)%4)); cr.append(mistura(FERRO*1.15,FERRUGEM,sorte.random()) if (i+j)%5 else rgb(0x5f7a62))
v = np.array(v); q = f[0]
if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@(v[q[0]]-cx) < 0: f = [q[::-1] for q in f]
b.poe(v, f, cr, 'cabeca')
for i, h in altos.items():
    a = 2*np.pi*i/n; r = ex*np.sin(a)+ez*np.cos(a); t = np.cross(ey, r); o = cx+r*.225+ey*.06; w = .075 if h < .2 else .088
    pt = [o-t*w-r*.018,o+t*w-r*.018,o+t*w+r*.018,o-t*w+r*.018,o+ey*h*.55-t*w*.45+r*.035,o+ey*h*.55+t*w*.45+r*.035,o+ey*h*.5+t*w*.8+r*.02,o+ey*h*.5-t*w*.8+r*.02,o+ey*h+r*.03]
    meio = [o+ey*h*.5+t*w*.75*q+r*(.03+e) for q, e in ((-1,-.012),(1,-.012),(1,.016),(-1,.016))]
    b._voltado(pt[:4]+meio+[pt[8]], [(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(5,6,8),(6,7,8),(7,4,8)], [FERRO*.85]*4+[FERRUGEM*1.1]*4+[rgb(0xe0bd78)], 'cabeca')
    b.esfera(cx+r*.245, .03, rgb(0xb08a4a), 'cabeca', 5, frente=r)

# ---------- Cauda em anéis ----------
from mathutils.geometry import interpolate_bezier
pts = [A(0,.95,-1.15)]+[A(*p) for p in CAUDA]+[A(-1.42,1.05,-2.72)]
def catmull(P, t):
    i = min(int(t), len(P)-2); u = t-i; g = lambda j: P[min(max(j,0),len(P)-1)]; p0,p1,p2,p3 = g(i-1),g(i),g(i+1),g(i+2)
    return .5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3)
P, R, C = [], [], []; aneis = 27
for i in range(aneis):
    t0 = (len(pts)-1)*(i/aneis)**.95; t1 = (len(pts)-1)*((i+.8)/aneis)**.95; r = mistura(.245,.045,(i/aneis)**.85); tom = mistura(rgb(0x965e66), rgb(0xb27a7e), i/aneis)*(1+.05*(i%2))
    for t, k, q in ((t0,.9,.6),(t0+(t1-t0)*.18,1.05,1.),(t1,1.,1.04)): P.append(catmull(pts,t)); R.append(r*k); C.append(tom*q)
P.append(pts[-1]+A(0,.1,.16)); R.append(.008); C.append(C[-1])
b.tubo(P, R, np.array(C), b.pesos(np.array(P), ['corpo']+[f'c{i}' for i in range(1,9)], 4), 8)

# ---------- Pelo em mechas ----------
corpo_so = [n for n in JUNTAS if n in ('corpo','peito','pescoco','fA','fB','gA','gB','tA','tB','jA','jB')]
def mecha(o, d, L, w, tom=1., ergue=.22, arv='corpo', peso=None, **k):
    if o is None: return
    p, n = b.perto(arv, o); w0 = b.pesos(p, corpo_so)[0] if peso is None else b.fixo(peso, 1)[0]
    b.tufo(p, n, d, L, w, mistura(PELO, CLARO, sorte.random()*.55)*tom*(1+sorte.normal(0,.05)), np.repeat(w0[None], 8, 0), ergue, **k)
# Crista: lâminas largas do pescoço até a garupa, em três colunas, as mais altas na corcunda.
for col, nn in ((0,9),(-1,8),(1,8)):
    for i, z in enumerate(np.linspace(.8,-1.3,nn)+(.12 if col else 0)):
        alto = np.exp(-((z+.15)/.8)**2); q, _ = b.raio('corpo',(col*.2,3,z),(0,-1,0))
        mecha(q+A(sorte.normal(0,.02),0,0), (col*.22,.1,-1), .5+.4*alto-.1*abs(col), .3+.1*alto, 1.16, .38+.26*alto-.12*abs(col), curva=.02)
# Manto: fileiras largas descendo pelos lados, cada uma cobrindo a raiz da anterior.
for linha, ang in reversed(list(enumerate((33,54,75,95)))):
    for i, z in enumerate(np.linspace(.78,-1.4,9-linha//2)):
        for s in (-1,1):
            a = np.radians(ang+sorte.normal(0,2)); q, _ = b.raio('corpo',(s*2.4*np.sin(a),1.15+2.4*np.cos(a),z+.12*(linha%2)),(-s*np.sin(a),-np.cos(a),0))
            if q is None or q[1] < .8: continue
            mecha(q, (s*.5*np.sin(a),-.3-.16*linha,-1), (.62-.045*linha)*(1+sorte.normal(0,.07)), .37-.02*linha, 1.1-.05*linha, .17-.03*linha, grosso=.2)
# Franjas: cotovelo, coxa, peito.
for s in (-1,1):
    for x,y,z,d,L in ((.86,1.12,.3,(.1,-1,-.35),.34),(.8,1.05,.05,(0,-1,-.6),.36),(.92,.98,.42,(.1,-1,-.1),.3),(.84,.78,.12,(.1,-1,-.3),.32),(.9,.72,.4,(.1,-1,0),.26),(.8,.92,-.05,(0,-.8,-1),.34),
                      (.62,.92,.62,(-.1,-1,.2),.26),(.78,.6,.4,(0,-1,.3),.22),
                      (.88,.95,-.75,(.1,-1,-.3),.32),(.9,.85,-1.0,(.1,-1,-.5),.34),(.78,1.05,-1.25,(0,-.8,-1),.36),(.6,.85,-1.45,(0,-1,-.6),.32),(.85,.66,-.62,(.1,-1,-.3),.24),(.8,.62,-.95,(0,-1,-.5),.26)):
        mecha((s*x,y,z), (s*d[0],d[1],d[2]), L*1.2, .23, .98, .12)
for x,y,z,L in ((0,1.2,1.05,.34),(-.2,1.18,.98,.3),(.2,1.18,.98,.3),(0,.95,.85,.32),(-.26,.95,.75,.28),(.26,.95,.75,.28),(0,.7,.5,.26)): mecha((x,y,z),(0,-1,.12),L*1.1,.25,.9,.1)
# Gola atrás da cabeça e bochechas peludas, presas à cabeça para acompanhar o rosnado.
for i in range(11):
    a = np.radians(-125+25*i); q = A(.46*np.sin(a),1.52+.42*np.cos(a),.95)
    mecha(q, (.35*np.sin(a),.3*np.cos(a)-.18,-1), .5, .32, 1.14, .28)
for s in (-1,1):
    # Bochechas em três fileiras, de trás para a frente.
    for x,y,z,d,L,w in ((.36,1.6,1.12,(.5,.1,-1),.42,.27),(.4,1.42,1.14,(.6,-.35,-1),.46,.28),(.34,1.24,1.14,(.4,-.9,-.8),.42,.26),
                        (.38,1.52,1.34,(.5,-.1,-1),.36,.22),(.38,1.38,1.36,(.6,-.5,-1),.4,.23),(.3,1.24,1.36,(.4,-1,-.7),.36,.21),
                        (.3,1.38,1.52,(.6,-.4,-1),.26,.16),(.26,1.28,1.55,(.4,-.9,-.9),.26,.15)):
        mecha((s*x,y,z),(s*d[0],d[1],d[2]),L,w,1.12,.2,'cabeca','cabeca',grosso=.22)
    # Sobrancelha: três lâminas que sobem para fora e fecham o olhar.
    for x,y,z,d,L,w,tom in ((.1,1.64,1.7,(.75,.75,-.55),.27,.1,.72),(.19,1.7,1.6,(.8,.7,-.7),.27,.12,.82),(.27,1.76,1.5,(.8,.55,-.9),.27,.13,.95)):
        mecha((s*x,y,z),(s*d[0],d[1],d[2]),L,w,tom,.3,'cabeca','cabeca',grosso=.36)
    mecha((s*.17,1.8,1.42),(s*.45,.4,-1),.26,.15,1.15,.3,'cabeca','cabeca')
for x,z in ((0,1.6),(-.07,1.47),(.08,1.48),(0,1.36)): mecha((x,1.85,z),(x*2,.5,-1),.25,.13,1.18,.26,'cabeca','cabeca')
for s in (-1,1): mecha((s*.06,1.05,1.6),(s*.1,-1,.1),.16,.09,1.05,.1,'cabeca','queixo')

# Cicatrizes em relevo baixo.
for a, z in (((-.8,1.62,.4),(-.78,1.3,.2)),((-.75,1.55,.2),(-.85,1.42,.42)),((.8,1.55,.35),(.86,1.2,.2)),((-.92,.95,-.85),(-.9,.78,-1.05)),((.92,1.0,-.9),(.9,.8,-.75)),((-.9,.72,.35),(-.88,.55,.5)),((.7,1.35,-.3),(.72,1.1,-.45))):
    p, n1 = b.perto('corpo', a); q, n2 = b.perto('corpo', z); nn = uni(n1+n2); l = uni(np.cross(q-p, nn)); m = (p+q)/2; m = b.perto('corpo', m)[0]
    b._voltado([p,q,m-l*.03+nn*.01,m+l*.03+nn*.01,m+nn*.035], [(0,2,4),(2,1,4),(1,3,4),(3,0,4)], CICATRIZ, np.repeat(b.pesos(m,corpo_so),5,0))

b.escala((0,1.5,.95), 1.13, ('cabeca','queixo','orelhaA','orelhaB'))

# ---------- Corrente e três chaves ----------
nl = 18
def volta(t):
    a = 2*np.pi*t; k = (1-np.cos(a))/2                       # 0 na nuca, 1 no peito
    return A(np.sin(a)*(.53-.04*k), mistura(1.98,1.02,k), mistura(.72,1.2,k)+.06*np.sin(a)**2)
for i in range(nl):
    o, q = volta(i/nl), volta((i+1)/nl); t = uni(q-o); fora = uni((o+q)/2-A(0,1.5,.96)); l = np.cross(t, fora)
    w = mistura(l, fora, .25+.5*(i%2)); b.elo((o+q)/2, t, w, np.linalg.norm(q-o)*.7, .084, .036, mistura(FERRO, FERRUGEM, sorte.random())*(.95+.25*(i%2)), b.pesos((o+q)/2,['peito','pescoco']).repeat(24,0), 8, 3)
def chave(o, d, L, k, vira):
    o = A(*o); d = uni(A(*d)); l = uni(np.cross(d,(vira,0,1))); cc = LATAO*(1+.12*vira)
    b.elo(o, d, l, .045, .03, .013, FERRO, 'chaves', 6, 3); a = o+d*.1
    b.elo(a, d, l, .066*k, .066*k, .02, cc*1.1, 'chaves', 8, 4); h = a+d*.07*k; z = h+d*L
    b.tubo([h,h+d*.03,h+d*.05,z], [.034,.034,.02,.02], cc, 'chaves', 5)
    nn = np.cross(d,l)
    for t, c1 in ((.72,.09),(.93,.11)):
        p = h+d*L*t; pt = [p+l*x+nn*y+d*q for x in (0,c1) for y in (-.016,.016) for q in (-.022,.022)]
        b._voltado(pt, [(0,1,3,2),(4,5,7,6),(0,1,5,4),(2,3,7,6),(0,2,6,4),(1,3,7,5)], cc*1.15, 'chaves')
chave((0,.97,1.23),(0,-1,.06),.27,1.1,.2); chave((-.11,1.0,1.21),(-.18,-1,.05),.22,1,-.5); chave((.12,1.0,1.21),(.22,-1,.05),.2,1,.6)

# Corpo mais largo e pesado que a cabeça.
b.alarga(1.16, ('cabeca','queixo','orelhaA','orelhaB','chaves'))
for q in b.camadas['corpo'][0]:
    for i in np.nonzero((np.abs(q[:,0])<.25)&(q[:,1]<.35)&(q[:,2]>-1.2)&(q[:,2]<1))[0][:4]: print('aviso solto',len(q),q[i])
b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/vexa', [('frente',(0,1.3,9),(0,1.2,0),3.0),('lado',(-9,1.3,-.4),(0,1.2,-.4),5.4),('costas',(0,1.6,-9),(0,1.2,0),3.0),('rosto',(-1.7,2.1,4.2),(0,1.5,1.5),1.6),('jogo',(-3.5,6,6),(-.1,.9,-.3),4.2)])
    folha(sys.argv[-1]+'/vexa', ['frente','lado','costas','rosto','jogo'])
