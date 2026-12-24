"""O Escafandrista. Referência: docs/referencias/o-escafandrista-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P escafandrista.py [-- fotos PASTA]

Em pé, braços soltos. A lança-arpão aponta para a frente (z) a partir da mão direita dele (A, x negativo). O arpão é peça do jogo.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni

BX, PX = .4464, .185
JUNTAS = espelha({'bacia': (None,0,.86,0), 'torso': ('bacia',0,.98,0), 'cabeca': ('torso',0,1.55,.02)},
                 {'braco': ('torso',BX,1.42,0), 'ante': ('braco',BX,1.08,0), 'mao': ('ante',BX,.76,0),
                  'coxa': ('bacia',PX,.84,0), 'canela': ('coxa',PX,.46,0), 'pe': ('canela',PX,.09,0)})
N = list(JUNTAS); LADOS = ((-1,'A'),(1,'B'))
R0 = {'bacia':.26,'torso':.32,'cabeca':.3,'braco':.13,'ante':.12,'mao':.08,'coxa':.17,'canela':.14,'pe':.1}
RAIOS = {n: R0[n.rstrip('AB') if n[-1] in 'AB' else n] for n in N}
PONTAS = {'cabeca': (0,2.1,.02), **{'mao'+l: (s*BX,.58,0) for s, l in LADOS}, **{'pe'+l: (s*PX,.05,.2) for s, l in LADOS}}
b = Bicho(JUNTAS, RAIOS, PONTAS); sorte = np.random.default_rng(9)
LONA, LONA2, LONA3 = rgb(0x64523d), rgb(0x382d24), rgb(0x7d6850)
COURO, COBRE, COBRE2, AZIN = rgb(0x5a3230), rgb(0x73493a), rgb(0x4a2e2a), rgb(0x3f8574)
LATAO, FERRO, FERRO2, LUVA = rgb(0xb07a3a), rgb(0x5f5a5e), rgb(0x3a363b), rgb(0x4c474c)
VINHO, BEGE, CORDA = rgb(0x6d2632), rgb(0xa08b69), rgb(0xb59c72)

def lona(p, n):
    r = mistura(LONA2, LONA, suave(n[:,1]+.4*n[:,2], -.8, .4)[:,None])
    return mistura(r, LONA3, (suave(n[:,1], .4, .9)*.7)[:,None])
def rebite(o, d, r, cor, peso):
    o = np.asarray(o, float); d = uni(d); l = uni(np.cross(d, (.13,1,.21))); k = np.cross(d, l)
    b._voltado([o+l*r, o+k*r, o-l*r, o-k*r, o+d*r*.75], [(0,1,4),(1,2,4),(2,3,4),(3,0,4)], [cor*.8,cor*1.1,cor*1.25,cor*.95], peso)
def aro(c, eixo, r, fio, cor, peso, n=14, m=5, ry=None):
    e = uni(eixo); l = uni(np.cross((0,1,0) if abs(e[1]) < .9 else (0,0,1), e)); b.elo(c, l, np.cross(e, l), r, ry or r, fio, cor, peso, n, m)

# ---------- Roupa de lona ----------
V = Volume((-.56,.66,-.42), (.56,1.66,.44), .017); e, c = V.elipse, V.capsula
V.junta(e((0,1.25,-.01),(.37,.29,.275)), .05).junta(e((0,1.02,.03),(.355,.23,.3)), .07).junta(e((0,.86,0),(.33,.15,.26)), .06).junta(c((.1,1.47,0),(.34,1.41,0),.13,.13,'s'), .07)
for y, x0, x1, z in ((1.16,.02,.3,.27),(1.09,-.26,.05,.31),(1.3,.1,.34,.23),(1.33,-.34,-.12,.23)): V.corta(c((x0,y,z),(x1,y-.05,z*.86),.012,.01), .035)
v, f = V.malha(820, 1); b.arvore('torso', v, f); b.poe(v, f, b.pinta(v, f, lona, 1.3), b.pesos(v, ['bacia','torso']))
# Mangas bufantes, com dobras.
V = Volume((-.68,.84,-.24), (.68,1.62,.24), .0155); c, e = V.capsula, V.elipse
V.junta(e((BX-.03,1.41,0),(.16,.155,.17),'s'), .04).junta(e((BX+.01,1.25,.0),(.155,.13,.16),'s'), .045).junta(e((BX+.015,1.1,0),(.145,.1,.15),'s'), .035).junta(e((BX,.985,.0),(.135,.085,.14),'s'), .03)
V.corta(c((BX+.13,1.33,.1),(BX+.02,1.3,.17),.014,.01,'s'), .03).corta(c((BX+.15,1.17,-.05),(BX+.1,1.19,.13),.014,.01,'s'), .03)
v, f = V.malha(720, 1); mangas = ['bracoA','bracoB','anteA','anteB']; b.arvore('mangas', v, f); b.poe(v, f, b.pinta(v, f, lona, 1.3, 2), b.pesos(v, mangas))
# Calça bufante sobre o cano da bota.
V = Volume((-.44,.33,-.27), (.44,.96,.27), .0155); c, e = V.capsula, V.elipse
V.junta(c((.14,.84,0),(PX+.005,.62,.01),.17,.175,'s'), .04).junta(e((PX+.01,.49,.01),(.185,.115,.19),'s'), .05)
V.corta(c((PX-.1,.6,.18),(PX+.1,.57,.17),.014,.01,'s'), .035).corta(c((PX+.17,.66,-.05),(PX+.15,.7,.1),.014,.01,'s'), .03)
v, f = V.malha(620, 1); pernas = ['bacia','coxaA','coxaB','canelaA','canelaB']; b.arvore('calca', v, f); b.poe(v, f, b.pinta(v, f, lona, 1.3, 3), b.pesos(v, pernas))

# Punhos de ferro, luvas grossas.
def anel(c, eixo, r, h, cor, peso, n=10, aba=1.08, rz=1.):
    c = np.asarray(c, float); e0 = uni(eixo); b.tubo([c-e0*h, c-e0*h*.55, c+e0*h*.55, c+e0*h], [r,r*aba,r*aba,r], np.array([cor*.7,cor*1.1,cor,cor*.75]), peso, n, achata=rz, cima=(0,1,0) if abs(e0[1]) < .9 else (0,0,1))
for s, l in LADOS:
    anel((s*BX,.89,0), (0,1,0), .122, .062, FERRO, 'ante'+l, 11)
    for a in np.radians((20,90,160,250)): d = A(np.sin(a)*s,0,np.cos(a)); rebite(A(s*BX,.9,0)+d*.131, d, .014, LATAO, 'ante'+l)
PY = .66
V = Volume((-.62,.5,-.18), (-.28,.86,.18), .0105); c, e = V.capsula, V.elipse
V.junta(c((-BX,.85,0),(-BX,.77,0),.08,.075), .02).junta(e((-BX-.045,.715,0),(.075,.085,.105)), .03)
for i in range(4):
    z = -.084+.056*i; P = [(-BX+.095*np.cos(a),PY+.09*np.sin(a),z) for a in np.radians((160,215,270,325))]
    for p, q in zip(P, P[1:]): V.junta(c(p,q,.032,.031), .007)
V.junta(c((-BX-.01,.75,.09),(-BX+.08,.73,.095),.034,.031), .012)
luva = lambda p, n: mistura(FERRO2, LUVA*1.2, suave(n[:,1]+.4*n[:,2], -.7, .8)[:,None])
v, f = V.malha(360, 1); b.poe(v, f, b.pinta(v, f, luva, 1.2, 4), 'maoA')
V = Volume((.26,.42,-.18), (.64,.86,.22), .0105); c, e = V.capsula, V.elipse
V.junta(c((BX,.85,0),(BX,.77,0),.08,.075), .02).junta(e((BX,.69,.01),(.062,.095,.1)), .03)
for i in range(4):
    z = -.075+.052*i; V.junta(c((BX,.63,z),(BX-.01,.545,z*1.05+.012),.032,.031), .007).junta(c((BX-.01,.545,z*1.05+.012),(BX-.07,.505,z*1.05+.02),.031,.026), .006)
V.junta(c((BX-.02,.71,.09),(BX-.07,.62,.125),.036,.029), .012)
v, f = V.malha(360, 1); b.poe(v, f, b.pinta(v, f, luva, 1.2, 5), 'maoB')

# ---------- Botas de ferro ----------
V = Volume((-.42,-.02,-.24), (.42,.42,.38), .013); c, e = V.capsula, V.elipse
V.junta(c((PX,.34,0),(PX,.12,0),.118,.122,'s'), .02).junta(e((PX+.005,.09,.13),(.125,.12,.17),'s'), .05).corta(V.y+0*V.x+0*V.z-.045, .008).corta(c((PX-.13,.19,.09),(PX+.13,.19,.09),.012,.012,'s'), .02)
v, f = V.malha(560, 1); ferro = lambda p, n: mistura(FERRO2, FERRO*1.12, suave(n[:,1]+.5*n[:,2], -.6, .9)[:,None])
b.poe(v, f, b.pinta(v, f, ferro, 1.3, 6), b.pesos(v, ['canelaA','canelaB','peA','peB']))
for s, l in LADOS:
    anel((s*PX,.355,0), (0,1,0), .148, .042, FERRO*1.05, 'canela'+l, 11)
    for a in np.radians((0,70,140,220,290)): d = A(np.sin(a),0,np.cos(a)); rebite(A(s*PX,.355,0)+d*.16, d, .014, LATAO*.8, 'canela'+l)
    v = []; m = 12
    for y, k in ((0,1.),(.055,1.03)):
        for j in range(m): a = 2*np.pi*j/m; v.append((s*(PX+.005)+.135*k*np.sin(a),y,(.2 if np.cos(a) > 0 else .15)*k*np.cos(a)+.1*(np.cos(a) > 0)))
    b._voltado(v, [tuple(range(m)),tuple(range(m,2*m))]+[(j,(j+1)%m,m+(j+1)%m,m+j) for j in range(m)], FERRO2*1.1, 'pe'+l)
    for x in (-.06,0,.06): rebite((s*PX+x,.035,.303-abs(x)*.35), (x*3,0,1), .013, LATAO*.75, 'pe'+l)

# ---------- Capacete ----------
CY, CZ = 1.86, .02
H = Volume((-.36,1.5,-.36), (.36,2.26,.4), .0145); e, c = H.elipse, H.capsula
H.junta(e((0,CY,CZ),(.305,.32,.305)), .02).junta(c((0,1.6,CZ),(0,1.56,CZ),.235,.25), .06)
H.corta(c((0,CY,.27),(0,CY,.45),.168,.168), .012)
v, f = H.malha(620, 1)
def cobre(p, n):
    r = mistura(COBRE2, COBRE*1.1, suave(n[:,1]+.3*n[:,2], -.8, .7)[:,None]); q = np.sin(11*p[:,0]+2)*np.sin(9*p[:,1]+7*p[:,2])+.5*np.sin(23*p[:,0]+17*p[:,1])
    r = mistura(r, rgb(0x6c3527), suave(-q, .5, .9)[:,None]*.6); return mistura(r, AZIN, (suave(q, .62, .85)*.85)[:,None])
b.arvore('capacete', v, f); b.poe(v, f, b.pinta(v, f, cobre, 1.4, 7), 'cabeca')
# Janela da frente: aro, rebites, fundo aceso, rosto e grade.
W = A(0,CY,.31); aro(W, (0,0,1), .188, .036, LATAO*.95, 'cabeca', 16, 5)
for a in np.linspace(0, 2*np.pi, 9)[:-1]: rebite(W+A(.192*np.sin(a),.192*np.cos(a),.034), (0,0,1), .017, LATAO*1.35, 'cabeca')
def disco(c0, eixo, r, cor, n=12):
    e0 = uni(eixo); l = uni(np.cross((0,1,0), e0)); k = np.cross(e0, l); b.poe([c0+l*r*np.cos(a)+k*r*np.sin(a) for a in np.linspace(0,2*np.pi,n+1)[:-1]], [tuple(range(n))], cor, 'cabeca', luz=True)
disco(W-A(0,0,.03), (0,0,1), .186, rgb(0x06281f), 16)
F = Volume((-.15,1.68,.16), (.15,2.04,.36), .0085); e, c = F.elipse, F.capsula
F.junta(e((0,CY+.01,.22),(.115,.158,.088)), .02).junta(c((0,CY+.03,.3),(0,CY-.03,.318),.014,.021), .015).junta(c((.015,CY+.052,.295),(.082,CY+.068,.272),.016,.013,'s'), .012).junta(e((0,CY-.085,.285),(.035,.012,.02)), .01)
F.corta(e((.042,CY+.025,.302),(.031,.02,.024),'s'), .01).corta(c((.06,CY-.02,.29),(.05,CY-.08,.28),.012,.01,'s'), .02)
v, f = F.malha(260, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(rgb(0x06382b), rgb(0x2a8f6e), (suave(n[:,1]*.6+n[:,2], .2, 1.2)*suave(p[:,2], .22, .29))[:,None]), .8, 8), 'cabeca', luz=True)
for s in (-1, 1): b.esfera((s*.042,CY+.025,.296), (.025,.0135,.012), rgb(0xe8fff4), 'cabeca', 5, luz=True)
for t in (-.065,.065):
    L = np.sqrt(.18**2-t*t)
    for P in ([(t,CY-L,.315),(t*1.05,CY,.362),(t,CY+L,.315)], [(-L,CY+t,.315),(0,CY+t*1.05,.362),(L,CY+t,.315)]): b.tubo(P, [.0115,.0115,.0115], LATAO*1.15, 'cabeca', 4, cima=(.3,.4,1))
# Janelas dos lados.
for s in (-1, 1):
    d = uni(A(s,0,.12)); o = A(0,CY,CZ)+d*.305; aro(o, d, .108, .028, LATAO*.9, 'cabeca', 12, 5); disco(o+d*.004, d, .1, rgb(0x145c47), 10); k = uni(np.cross((0,1,0), d))
    for t in (-.036,.036):
        L = np.sqrt(.1**2-t*t); b.tubo([o+d*.014+k*t-A(0,L,0),o+d*.03+k*t,o+d*.014+k*t+A(0,L,0)], [.009]*3, LATAO*1.1, 'cabeca', 4, cima=d); b.tubo([o+d*.014+A(0,t,0)-k*L,o+d*.03+A(0,t,0),o+d*.014+A(0,t,0)+k*L], [.009]*3, LATAO*1.1, 'cabeca', 4, cima=d)
    for a in np.radians((45,135,225,315)): rebite(o+d*.026+k*.11*np.cos(a)+A(0,.11*np.sin(a),0), d, .013, LATAO*1.3, 'cabeca')
b.tubo([(0,2.15,CZ),(0,2.185,CZ),(0,2.2,CZ),(0,2.215,CZ),(0,2.235,CZ)], [.15,.145,.09,.085,.06], np.array([COBRE*.8,LATAO*.95,COBRE*.8,LATAO*1.05,LATAO*1.2]), 'cabeca', 11)
# Gola de cobre, rebites e argolas, presas ao tronco.
v, m = [], 18
for y, rx, rz, z0 in ((1.6,.27,.27,CZ),(1.585,.315,.31,CZ),(1.5,.4,.34,.01),(1.455,.405,.345,.01),(1.46,.3,.25,0)):
    for j in range(m): a = 2*np.pi*j/m; v.append((rx*np.sin(a),y-.035*max(0,np.cos(a))*(y < 1.55),rz*np.cos(a)+z0))
v = np.array(v); f, cr = [], []
for i in range(4):
    for j in range(m):
        q = (i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j); n = np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]]); fora = v[list(q)].mean(0)-A(0,1.5 if i < 3 else 1.7,0); f.append(q if n@fora > 0 else q[::-1])
        cr.append((LATAO*.9 if i in (0,2) else AZIN*.85 if (j*7) % 9 == 0 else mistura(COBRE, COBRE2, .5*sorte.random()))*(1+.05*(j % 2)))
b.poe(v, f, cr, 'torso')
for j in range(10): a = 2*np.pi*(j+.5)/10; d = A(np.sin(a),0,np.cos(a)); rebite(A(.37*d[0],1.545-.017*max(0,d[2]),.332*d[2]+.012), d+A(0,.75,0), .019, LATAO*1.3, 'torso')
for s in (-1, 1): aro((s*.17,1.4,.345), (s*.3,0,1), .042, .0125, LATAO*1.1, 'torso', 9, 4)
# Mangueira cortada atrás.
aro((0,1.83,-.29), (0,0,1), .068, .024, LATAO*.9, 'cabeca', 10, 4)
P = np.array([(0,1.83,-.27),(0,1.85,-.36),(0,1.82,-.45),(.01,1.73,-.5),(.015,1.6,-.51),(.01,1.47,-.49),(0,1.34,-.47),(-.01,1.22,-.47)]); k = len(P)
w = b.fixo('cabeca', k); t = np.clip((np.arange(k)-1)/4, 0, 1); w[:, N.index('cabeca')] = 1-t; w[:, N.index('torso')] = t
Pf = np.concatenate([[P[i], P[i]+(P[i+1]-P[i])*.5] for i in range(k-1)]+[[P[-1]]]); wf = np.concatenate([[w[i], (w[i]+w[i+1])/2] for i in range(k-1)]+[[w[-1]]])
b.tubo(Pf, [.05 if i % 2 else .06 for i in range(len(Pf))], np.array([FERRO2*(.85 if i % 2 else 1.25) for i in range(len(Pf))]), wf, 8)
for i in (3, 5): aro(P[i], P[i+1]-P[i-1], .06, .015, COBRE, np.repeat(w[i:i+1], 40, 0), 10, 4)
for j in range(6): a = 2*np.pi*j/6; d = A(np.cos(a),0,np.sin(a)); o = P[-1]+d*.045; b._voltado([o-d*.012,o+np.cross(d,(0,1,0))*.024,o-np.cross(d,(0,1,0))*.024,o+d*.02-A(0,.06+.05*(j % 2),0)], [(0,1,2),(0,1,3),(1,2,3),(2,0,3)], VINHO*1.3, 'torso')

# ---------- Correias, cinto, pesos de chumbo ----------
def correia(pts, larg, cor, arv='torso', peso=None, solto=.03):
    """Fita sobre a roupa: cada ponto é projetado na malha."""
    q = [b.perto(arv, p) for p in pts]; v = []
    for i, (p, n) in enumerate(q):
        t = uni(q[min(i+1,len(q)-1)][0]-q[max(i-1,0)][0]); l = uni(np.cross(t, n)); v += [p-l*larg-n*.01, p-l*larg+n*solto, p+l*larg+n*solto, p+l*larg-n*.01]
    v = np.array(v); f, cr = [], []
    for i in range(len(q)-1):
        for j in range(3):
            a = (i*4+j,i*4+j+1,i*4+j+5,i*4+j+4); n = np.cross(v[a[1]]-v[a[0]], v[a[2]]-v[a[0]]); ref = q[i][1] if j == 1 else (v[a[0]]+v[a[1]])/2-q[i][0]; f.append(a if n@ref > 0 else a[::-1]); cr.append(cor*(1.1 if j == 1 else .7)*(1+.06*(i % 2)))
    b.poe(v, f, cr, peso if peso else b.pesos(v, ['bacia','torso']))
for s in (-1, 1):
    correia([(s*mistura(.27,-.16,t),mistura(1.47,.95,t),.42) for t in np.linspace(0,1,8)], .034, COURO)
    correia([(s*mistura(.27,-.16,t),mistura(1.47,.95,t),-.42) for t in np.linspace(0,1,8)], .034, COURO)
def fivela(alvo, k, cor=LATAO):
    p, n = b.perto('torso', alvo); u = uni(np.cross(n, (.45,1,0))); b.elo(p+n*.024, uni(u+np.cross(n,u)), uni(u-np.cross(n,u)), k, k*.86, .0145, cor*1.15, 'torso', 4, 4)
fivela((-.2,1.37,.4), .075); fivela((-.12,1.28,-.4), .075)
v, m = [], 20
for y, k in ((.955,1.),(.955,1.045),(.865,1.045),(.865,1.)):
    for j in range(m): a = 2*np.pi*j/m; v.append((.355*k*np.sin(a),y,.02+.305*k*np.cos(a)))
b.poe(v, [(i*m+j,(i+1)*m+j,(i+1)*m+(j+1)%m,i*m+(j+1)%m) for i in range(3) for j in range(m)], [COURO*(.8 if i != 1 else 1.05+.08*(j % 2)) for i in range(3) for j in range(m)], 'bacia')
b.elo((0,.91,.345), (1,0,0), (0,1,0), .06, .05, .015, LATAO*1.1, 'bacia', 4, 4)
for a in np.radians((38,68,112,146,-38,-68,-112,-146)):
    d = A(np.sin(a),0,np.cos(a)); o = A(.385*d[0],.855,.02+.335*d[2]); l = uni(np.cross((0,1,0), d)); aro(o+A(0,-.005,0), l, .024, .008, LATAO*1.2, 'bacia', 7, 3); v = []
    for y, k in ((-.03,.6),(-.055,1.),(-.17,1.08),(-.185,.9)): v += [o+A(0,y,0)+l*x*.046*k+d*(z*.03*k+.006) for x, z in ((-1,-1),(1,-1),(1,1),(-1,1))]
    b._voltado(v, [(0,1,2,3),(12,13,14,15)]+[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(3) for j in range(4)], [FERRO*1.2,FERRO2]+[FERRO*(.85+.12*((i+j) % 3)) for i in range(3) for j in range(4)], 'bacia')

# ---------- Remendos costurados ----------
def remendo(arv, o, d, k, cor, juntas):
    p, n = b.raio(arv, o, d)
    if p is None: return print('remendo sem alvo', o)
    l = uni(np.cross((0,1,0), n)); u = np.cross(n, l); C = [b.perto(arv, p+l*x*k+u*y*k) for x, y in ((-1,-.85),(.9,-1),(1,.9),(-.85,1))]; q = [c0 for c0, _ in C]; w0 = b.pesos(p, juntas)
    v = [c0+n*.002 for c0 in q]+[c0+m0*.016-(c0-p)*.08 for c0, m0 in C]+[p+n*.02]
    b._voltado(v, [(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(5,6,8),(6,7,8),(7,4,8)], [cor*.7]*4+[cor,cor*1.12,cor*1.05,cor*.92], np.repeat(w0, 9, 0))
    for i in range(4):
        a, z = q[i], q[(i+1) % 4]; fora = uni((a+z)/2-p)
        for t in (.28,.72): m0 = a+(z-a)*t+n*.016; b.tubo([m0-fora*.024,m0+fora*.022-n*.006], [.0065,.0065], CORDA*1.05, np.repeat(w0, 2, 0), 3)
for s, l in LADOS: remendo('mangas', (s*1.2,1.33,.1), (-s,0,-.06), .068, VINHO, ['braco'+l])
remendo('calca', (-PX-.02,.6,1), (0,0,-1), .07, BEGE, pernas); remendo('calca', (1,.56,.08), (-1,0,0), .068, VINHO, pernas); remendo('calca', (-1,.55,-.02), (1,0,0), .06, VINHO, pernas)

# ---------- Lança-arpão ----------
g = lambda x, y, z: (-BX+x, PY+y, z)
b.tubo([g(0,-.035,-.5),g(0,-.03,-.46),g(0,-.01,-.28),g(0,0,-.16)], [.07,.082,.06,.055], np.array([FERRO2,COBRE2*1.1,COBRE2,FERRO2]), 'maoA', 7)
b.tubo([g(0,0,-.18),g(0,0,-.1),g(0,0,.62),g(0,0,.64),g(0,0,.76),g(0,0,.78)], [.056,.066,.066,.084,.084,.07], np.array([FERRO2,FERRO,FERRO,FERRO*1.1,FERRO*1.2,FERRO2]), 'maoA', 9)
for z in (.16,.52): b.tubo([g(0,0,z-.036),g(0,0,z-.028),g(0,0,z+.028),g(0,0,z+.036)], [.09,.112,.112,.09], np.array([LATAO*.7,LATAO*1.1,LATAO,LATAO*.7]), 'maoA', 9); rebite(g(.112,0,z), (1,0,0), .017, LATAO*1.4, 'maoA'); rebite(g(-.112,0,z), (-1,0,0), .017, LATAO*1.4, 'maoA')
zs = np.linspace(.2, .48, 15); b.tubo([g(0,0,z) for z in zs], [.1 if i % 2 else .084 for i in range(15)], np.array([CORDA*(1.12 if i % 2 else .62) for i in range(15)]), 'maoA', 8)
b.tubo([g(0,.075,-.12),g(0,.115,-.02),g(0,.135,.12),g(0,.13,.54),g(0,.085,.6)], [.024,.03,.028,.024,.018], LATAO*.75, 'maoA', 5)
b.tubo([g(.03,-.08,.18),g(.03,-.19,.22),g(.02,-.25,.33),g(.01,-.21,.45),g(0,-.09,.52)], [.015]*5, np.array([CORDA*k for k in (.8,1.05,.85,1.1,.8)]), 'maoA', 5)

# Capacete encaixado na gola.
for V_, _, _, W_ in b.camadas.values():
    for q, w0 in zip(V_, W_): q[:,1] -= .07*w0[:, N.index('cabeca')]
b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/escafandrista', [('frente',(0,1.2,9),(0,1.1,0),2.6),('lado',(-9,1.2,.1),(0,1.1,.1),2.6),('costas',(0,1.4,-9),(0,1.1,0),2.6),('rosto',(-1.6,2.2,4),(0,1.75,.1),1.15),('jogo',(3.5,5,6),(0,1.05,.1),2.8),('outro',(9,1.3,2),(0,1.1,.1),2.6)])
    folha(sys.argv[-1]+'/escafandrista', ['frente','lado','costas','rosto','jogo','outro'])
