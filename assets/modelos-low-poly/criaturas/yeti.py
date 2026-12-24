"""Yeti Ancião. Referência: docs/referencias/yeti-anciao-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P yeti.py [-- fotos PASTA]

Em pé, braços soltos ao lado do corpo. Mosquetão e pano vermelho do lado esquerdo dele (B, x positivo).
A pedra de gelo é uma peça com junta própria. O jogo a esconde e a leva até as mãos.
"""
from pathlib import Path
import sys
import bmesh
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni

BX, OY, CY, MY = .72, 1.74, 1.14, .6
JUNTAS = espelha({'bacia': (None,0,.86,0), 'torso': ('bacia',0,1.0,0), 'cabeca': ('torso',0,1.82,.3), 'queixo': ('cabeca',0,1.83,.42), 'pedra': (None,0,3.0,0)},
                 {'braco': ('torso',BX,OY,.02), 'ante': ('braco',BX,CY,.02), 'mao': ('ante',BX,MY,.02), 'coxa': ('bacia',.3,.8,0), 'canela': ('coxa',.3,.46,0), 'pe': ('canela',.3,.13,0)})
N = list(JUNTAS); LADOS = ((-1,'A'),(1,'B'))
R0 = {'bacia':.36,'torso':.44,'cabeca':.24,'queixo':.09,'braco':.2,'ante':.2,'mao':.15,'coxa':.2,'canela':.17,'pe':.14,'pedra':.5}
b = Bicho(JUNTAS, {n: R0[n[:-1] if n[-1] in 'AB' else n] for n in N}, {'cabeca': (0,2.3,.3), 'queixo': (0,1.66,.6), 'pedra': (0,3.4,0), **{'mao'+l: (s*BX,.12,.05) for s, l in LADOS}, **{'pe'+l: (s*.3,.04,.3) for s, l in LADOS}})
sorte = np.random.default_rng(8)
PELO, PELO2, PELO3 = rgb(0xe9dccb), rgb(0xbcab9c), rgb(0x6f6160)
PELE, PELE2, PELE3 = rgb(0x6f738f), rgb(0x474a63), rgb(0x8a8fab)
CHIFRE, CHIFRE2, UNHA = rgb(0xb8925c), rgb(0x6f4f31), rgb(0xb7965f)
CORDA, PANO, FERRO, GELO, GELO2 = rgb(0x91602f), rgb(0xa53d30), rgb(0x7f828c), rgb(0x6cc6f5), rgb(0xc4efff)
def pele(p, n): return mistura(mistura(PELE2, PELE, suave(n[:,1]+.5*n[:,2], -.8, .6)[:,None]), PELE3, (suave(n[:,1], .55, .95)*.5)[:,None])
def tom(y, frente=0): return mistura(PELO3, mistura(PELO2, PELO, float(suave(np.array(y), 1.05, 1.75))), float(suave(np.array(y), .3, .95)))

def manta(o, n, d, L, w0, cor, peso, ergue=.12, arv=None):
    """Mecha larga em camadas, rente ao corpo, com a ponta clara."""
    n = uni(n); d = uni(d); d = uni(d-n*(d@n)) if arv else d; n = n if arv else uni(n-d*(n@d))
    o = np.asarray(o, float); V = []; C = []; T = (0, .3, .62, .85); G = (.7, 1, .82, .42); lado = uni(np.cross(d, n)); m = n; q = o
    for t_, g in zip(T, G):
        q = o+d*L*t_; m = n
        if arv: q0, m0 = b.perto(arv, q); m = uni(n+m0); q = q0
        q = q+m*(.012+ergue*L*t_**1.4); l = uni(lado-m*(lado@m)); V += [q-l*w0*.5*g-m*w0*.07, q+m*w0*.12*g, q+l*w0*.5*g-m*w0*.07]; k = .5+.66*t_; C += [cor*k*.93, cor*k*1.05, cor*k*.84]
    V.append(q+uni(d-m*.1)*L*.24); C.append(np.minimum(1, cor*1.22)); F = []
    for i in range(3): a = 3*i; F += [(a,a+1,a+4,a+3), (a+1,a+2,a+5,a+4), (a+3,a+5,a+2,a)]
    F += [(9,10,12), (10,11,12), (12,11,9)]; V = np.array(V); q_ = F[0]; vira = np.cross(V[q_[1]]-V[q_[0]], V[q_[2]]-V[q_[0]])@n < 0
    b.poe(V, [f_[::-1] for f_ in F] if vira else F, C, np.repeat(np.atleast_2d(peso)[:1], 13, 0))

# ---------- Tronco em triângulo, corcunda alta ----------
V = Volume((-.95,.42,-.8), (.95,2.45,.8), .034); e, c = V.elipse, V.capsula
V.junta(e((0,.9,0),(.44,.36,.38)), .1).junta(e((0,1.3,.02),(.52,.42,.42)), .14).junta(e((0,1.72,-.06),(.6,.38,.42)), .14).junta(e((.42,1.82,-.02),(.32,.28,.3),'s'), .14).junta(e((0,2.0,-.12),(.4,.24,.32)), .12)
v, f = V.malha(620, 1); b.arvore('tronco', v, f); tr = ['bacia','torso']
b.poe(v, f, b.pinta(v, f, lambda p, n: np.array([tom(y)*.62 for y in p[:,1]]), 1.), b.pesos(v, tr))
# ---------- Braços até o chão ----------
V = Volume((-1.12,.44,-.42), (1.12,2.12,.42), .03); c, e = V.capsula, V.elipse
V.junta(e((BX,1.72,.0),(.29,.3,.29),'s'), .05).junta(c((BX,1.7,.0),(BX,1.16,.0),.25,.21,'s'), .06).junta(e((BX+.01,.92,.02),(.26,.3,.27),'s'), .06).junta(c((BX,1.1,.02),(BX,.66,.02),.22,.2,'s'), .05)
v, f = V.malha(720, 1); b.arvore('braco', v, f); br = ['bracoA','bracoB','anteA','anteB']
b.poe(v, f, b.pinta(v, f, lambda p, n: np.array([tom(y)*.62 for y in p[:,1]]), 1., 2), b.pesos(v, br))
# ---------- Pernas curtas ----------
V = Volume((-.62,.06,-.36), (.62,.98,.4), .026); c, e = V.capsula, V.elipse
V.junta(c((.29,.8,0),(.3,.46,.02),.25,.22,'s'), .05).junta(c((.3,.48,.02),(.3,.16,.02),.2,.19,'s'), .05)
v, f = V.malha(420, 1); b.arvore('perna', v, f); pr = ['coxaA','coxaB','canelaA','canelaB']
b.poe(v, f, b.pinta(v, f, lambda p, n: np.array([tom(y)*.62 for y in p[:,1]]), 1., 3), b.pesos(v, pr))

# ---------- Mãos enormes de quatro dedos, pés com unhas ----------
for s, l in LADOS:
    V = Volume(A(s*BX,.38,.05)-A(.36,.4,.4), A(s*BX,.38,.05)+A(.36,.32,.4), .019); c, e = V.capsula, V.elipse; X = s*BX
    V.junta(c((X,.62,.02),(X,.5,.03),.16,.185), .03).junta(e((X+s*.01,.4,.04),(.15,.16,.24)), .04); unhas = []
    for i, z in enumerate((-.165,-.03,.105,.235)):
        z = z*1.02+.02; r = .072+.005*(i in (1,2)); p0 = (X+s*.06,.38,z); p1 = (X+s*.085,.215,z*1.05); p2 = (X-s*.01,.095,z*1.05); V.junta(c(p0,p1,r*1.08,r*1.1), .014).junta(c(p1,p2,r*1.1,r*.88), .006); unhas.append((A(*p2)+A(-s*.03,-.012,0), A(-s*.75,-.55,0), r))
    p0, p1, p2 = (X-s*.06,.46,.17), (X-s*.15,.34,.27), (X-s*.17,.2,.29); V.junta(c(p0,p1,.08,.076), .03).junta(c(p1,p2,.076,.06), .008); unhas.append((A(*p2)+A(0,-.03,.01), A(0,-1,.3), .055))
    v, f = V.malha(760, 1); b.poe(v, f, b.pinta(v, f, pele, 1., 4), 'mao'+l)
    for o, d, r in unhas: b.tubo([o-uni(d)*r*.7, o+uni(d)*r*.35, o+uni(d)*r*1.05], [r*.62,r*.62,r*.2], np.array([UNHA*.75,UNHA,UNHA*1.15]), 'mao'+l, 5)
    V = Volume(A(s*.3,.13,.1)-A(.28,.16,.32), A(s*.3,.13,.1)+A(.28,.2,.36), .018); c, e = V.capsula, V.elipse
    V.junta(e((s*.3,.12,.06),(.18,.13,.24)), .03).junta(c((s*.3,.3,.0),(s*.3,.14,.0),.15,.16), .04); U = []
    for i in range(4):
        x = s*.3+(-.135+.09*i); z = .3+.035*(1-abs(i-1.5)); r = .058; V.junta(c((x,.085,.2),(x*1.02,.065,z),r,r), .008); U.append((x*1.02,z+.035))
    V.corta(V.y+0*V.x+0*V.z-.0, .008); v, f = V.malha(420, 1); b.poe(v, f, b.pinta(v, f, pele, 1., 5), b.pesos(v, ['canela'+l,'pe'+l]))
    for x, z in U: b.tubo([(x,.085,z-.02),(x,.085,z+.03),(x,.045,z+.085)], [.036,.036,.01], np.array([UNHA*.75,UNHA,UNHA*1.15]), 'pe'+l, 5)

# ---------- Rosto largo, testa pesada, nariz chato e dois dentes de baixo ----------
H = Volume((-.34,1.52,.0), (.34,2.36,.84), .0145); e, c = H.elipse, H.capsula
H.junta(e((0,2.03,.36),(.26,.25,.25)), .03).junta(e((0,1.88,.5),(.215,.14,.17)), .06)
H.junta(c((.025,2.055,.625),(.19,2.11,.53),.058,.055,'s'), .025).junta(e((0,2.0,.63),(.045,.06,.05)), .03).junta(e((.05,1.965,.655),(.042,.034,.036),'s'), .016).junta(e((0,1.985,.675),(.042,.036,.032)), .014)
H.junta(e((.15,1.965,.545),(.07,.05,.06),'s'), .03).junta(c((.03,1.905,.655),(.15,1.885,.59),.03,.026,'s'), .02)
H.corta(e((.105,2.035,.625),(.048,.026,.05),'s'), .014).corta(e((.045,1.95,.69),(.014,.011,.02),'s'), .006)
for y0, y1, x in ((2.02,1.93,.075),(2.0,1.9,.195)): H.corta(c((x,y0,.64),(x+.05,y1,.62),.008,.006,'s'), .014)
v, f = H.malha(1150, 1)
def cor_rosto(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]; r = pele(p, n); r = mistura(r, PELE2*.55, (.8*suave(np.hypot((x-.105)*.8, (y-2.035)*1.5), .06, .03)*(z > .5))[:,None])
    r = mistura(r, PELE2*.62, (.7*(np.hypot(p[:,0]*.7, y-1.965) < .058)*(z > .62))[:,None]); return mistura(r, PELO3*.7, (suave(z, .42, .34))[:,None])
b.poe(v, f, b.pinta(v, f, cor_rosto, .8, 6), 'cabeca')
Q = Volume((-.3,1.6,.2), (.3,1.94,.84), .0145); c, e = Q.capsula, Q.elipse
Q.junta(e((0,1.795,.5),(.205,.075,.17)), .02).junta(c((.0,1.82,.665),(.165,1.835,.56),.034,.034,'s'), .02).corta(e((0,1.875,.55),(.13,.045,.1)), .015)
v, f = Q.malha(360, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(pele(p, n), rgb(0x5a2029), (1.*(n[:,1] > .3)*(np.abs(p[:,0]) < .12)*(p[:,2] < .64)*(p[:,1] < 1.85))[:,None]), .8, 7), 'queixo')
b.esfera((0,1.86,.52), (.13,.035,.1), rgb(0x3a141b), 'cabeca', 8, frente=(0,1,0))
for s in (-1, 1):
    q = A(s*.105,2.03,.603); d = uni(A(s*.25,-.05,1)); b.esfera(q, (.026,.02,.018), rgb(0x8a5a26), 'cabeca', 8, frente=d); b.esfera(q+d*.011, (.013,.014,.01), rgb(0x120c0a), 'cabeca', 6, frente=d); b.esfera(q+d*.019+A(.006,.007,0), (.005,.005,.004), rgb(0xffe9c0), 'cabeca', 5, luz=True, frente=d)
    b.tubo([(s*.135,1.83,.645),(s*.142,1.9,.678),(s*.13,1.975,.668),(s*.12,2.0,.655)], [.034,.034,.02,.004], np.array([UNHA*.7,rgb(0xcfb27c),rgb(0xe6cf9f),rgb(0xf0ddb4)]), 'queixo', 6)
    P = [A(s*.185,2.17,.36), A(s*.3,2.2,.37), A(s*.38,2.27,.4), A(s*.385,2.37,.44), A(s*.325,2.44,.47)]; b.tubo(P, [.095,.09,.074,.046,.006], np.array([CHIFRE2,CHIFRE,CHIFRE*.92,CHIFRE*1.12,rgb(0xe2c48e)]), 'cabeca', 7)
    for i, r in ((1,.098),(2,.082)): d = uni(P[i+1]-P[i-1]); u = uni(np.cross(d, (0,0,1))); b.elo(P[i], u, np.cross(d, u), r*.93, r*.93, .009, CHIFRE2*1.1, 'cabeca', 8, 4)

# ---------- Pelo em camadas, de baixo para cima ----------
def fileiras(arv, ossos, linhas, eixo=lambda y: A(0,y,0), so=None, abre=(0, 360)):
    for i, (y, n, L, w, erg) in enumerate(linhas):
        for j in range(n):
            a = np.radians(abre[0]+(abre[1]-abre[0])*(j+.5*(i % 2))/n)+sorte.normal(0,.05); d = A(np.sin(a),0,np.cos(a)); y1 = y+sorte.normal(0,.03); q, m = b.raio(arv, eixo(y1)+d*1.6, -d)
            if q is None or (so and not so(q, a)): continue
            manta(q, m, A(sorte.normal(0,.12),-1,0)+d*.12, L*sorte.uniform(.88,1.14), w*sorte.uniform(.9,1.1), tom(y1-.05)*sorte.uniform(.9,1.07), b.pesos(q, ossos), erg, arv)
tras = lambda q, a: not (q[1] > 1.62 and np.cos(a) > .62)
fileiras('tronco', tr, [(.74,12,.42,.32,.3),(1.0,13,.46,.34,.26),(1.27,13,.48,.36,.25),(1.54,14,.48,.37,.24),(1.8,14,.48,.37,.24),(2.03,11,.46,.36,.22),(2.2,7,.4,.34,.2)], so=tras)
for s, l in LADOS:
    fora = lambda q, a, s=s: q[0]*s > 0
    fileiras('braco', ['braco'+l,'ante'+l], [(.8,8,.38,.28,.4),(1.02,8,.42,.3,.32),(1.25,8,.44,.31,.27),(1.48,8,.44,.32,.25),(1.7,8,.44,.33,.25),(1.9,7,.42,.33,.22)], lambda y, s=s: A(s*BX,y,0), fora)
    fileiras('perna', ['coxa'+l,'canela'+l], [(.36,8,.26,.22,.36),(.58,8,.32,.25,.26)], lambda y, s=s: A(s*.3,y,0), fora)
# Topete, sobrancelha de pelo, bochecha e barba comprida.
hb = b.fixo('cabeca',1); hq = b.fixo('queixo',1)
for i in range(9): a = np.radians(-72+18*i); manta(A(.2*np.sin(a),2.235+.03*np.cos(a),.36), A(.35*np.sin(a),.75,.6), A(.35*np.sin(a),-.5,1), .27*(1-.2*abs(np.sin(a))), .15, PELO*sorte.uniform(.88,.97), hb, .12)
for i in range(9): a = np.radians(-80+20*i); manta(A(.17*np.sin(a),2.2+.06*np.cos(a),.44), A(.35*np.sin(a),1,.1), A(.6*np.sin(a),.05,-1), .46, .24, PELO*sorte.uniform(.94,1.05), hb, .22)
for i in range(8): a = np.radians(-88+25*i); manta(A(.22*np.sin(a),2.14+.05*np.cos(a),.3), A(.5*np.sin(a),1,-.2), A(.7*np.sin(a),-.35,-1), .5, .3, PELO*sorte.uniform(.88,1.02), hb, .1)
for s in (-1, 1):
    for x, y, L in ((.02,2.09,.2),(.1,2.125,.2)): manta((s*x,y,.68-.3*x), (0,.35,1), (s*1,.42,-.25), L, .1, PELO*1.02, hb, .1)
    for y, z, L in ((2.1,.42,.36),(1.98,.44,.42),(1.88,.46,.44),(2.02,.3,.44)): manta((s*.225,y,z), (s*1,.1,.3), (s*.42,-1,.05), L, .24, mistura(PELO2, PELO, .75)*sorte.uniform(.93,1.06), hb, .12)
for fila, (y, z, L, n, ab) in enumerate(((1.76,.56,.44,7,.17),(1.79,.62,.36,6,.15),(1.8,.665,.27,5,.115))):
    for i in range(n): t = (i/(n-1)-.5)*2; manta((t*ab,y+.012*abs(t),z-.12*t*t), (t*.7,.1,1), (t*.35,-1,.12-.1*fila), L*(1-.25*abs(t)), .14, PELO*(.88+.07*fila)*sorte.uniform(.95,1.05), hq, .1)

# ---------- Cordas de alpinista, cristais, pano e mosquetão ----------
def sobre(arv, eixo, a, y, sai=.15): a = np.radians(a); d = A(np.sin(a),0,np.cos(a)); q, _ = b.raio(arv, A(*eixo)+A(0,y,0)+d*1.6, -d); return q+d*sai
def corda(P, ossos, r=.03):
    P = [np.asarray(p, float) for p in P]; Q = [P[0]]
    for p, q in zip(P, P[1:]): k = max(1, int(np.linalg.norm(q-p)/.075)); Q += [p+(q-p)*t/k for t in range(1, k+1)]
    b.tubo(Q, [r*(1.16 if i % 2 else .82) for i in range(len(Q))], np.array([CORDA*(1.12 if i % 2 else .66) for i in range(len(Q))]), b.pesos(np.array(Q), ossos), 6)
def no(p, ossos, r=.062): b.esfera(p, (r,r*.95,r*.9), CORDA*1.05, b.pesos(p, ossos)[0:1].repeat(32,0), 8); b.tubo([p-A(r*.9,-.01,0), p+A(0,.0,r*.62), p+A(r*.9,-.02,0)], [.02,.024,.02], CORDA*.7, b.pesos(p, ossos).repeat(3,0), 5)
def cristal(p, ossos, L=.24):
    w = b.pesos(p, ossos).repeat(4,0); p = np.asarray(p); b.tubo([p,p-A(0,L*.28,0),p-A(0,L*.42,0),p-A(0,L,0)], [.022,.062,.058,.003], np.array([GELO2,GELO,GELO2*.95,GELO]), w, 6, luz=False); b.tubo([p-A(0,L*.2,0),p-A(0,L*.36,0),p-A(0,L*.8,0)], [.02,.045,.004], np.array([GELO*.7,GELO*.8,GELO*.6]), w[:3], 5, luz=True)
Z = (0,0,0); peito = [sobre('tronco', Z, a, y) for a, y in ((-58,1.98),(-44,1.8),(-32,1.62),(-20,1.47),(-8,1.36),(4,1.24),(10,1.12))]
corda(peito, tr); no(peito[4]+A(0,0,.02), tr); cristal(peito[4]+A(0,-.06,.04), tr)
costas = [sobre('tronco', Z, a, y, .17) for a, y in ((-62,1.96),(-85,1.86),(-110,1.7),(-140,1.56),(180,1.5),(160,1.52),(140,1.66),(118,1.84),(90,1.95),(62,1.98))]; corda(costas, tr); no(costas[7], tr); no(costas[3], tr); cristal(costas[3]+A(0,-.05,-.03), tr)
costas2 = [sobre('tronco', Z, a, y, .17) for a, y in ((118,1.84),(135,1.5),(155,1.32),(180,1.26),(-155,1.32),(-128,1.52))]; corda(costas2, tr, .027)
frente = [sobre('tronco', Z, a, y) for a, y in ((62,1.98),(52,1.9),(44,1.78),(40,1.66))]; corda(frente, tr); no(frente[2], tr)
m = frente[3]+A(.0,-.13,.03); b.elo(m, (1,0,0), (0,1,0), .062, .135, .0165, FERRO*1.15, b.pesos(m, tr).repeat(40,0), 10, 4); b.tubo([m+A(.062,-.04,.0),m+A(.062,.05,0)], [.024,.024], FERRO*.75, b.pesos(m, tr).repeat(2,0), 6)
def trapo(p, d, ossos, L=.42):
    p = np.asarray(p); d = uni(d); u = uni(np.cross((0,1,0), d)); w = b.pesos(p, ossos)
    for x, l_, k in ((-.05,.8,1.),(.035,1.,.86)): b.tubo([p+u*x*.4, p+u*x-A(0,L*l_*.35,0)+d*.03, p+u*x*1.4-A(0,L*l_*.75,0)+d*.02, p+u*x*1.9-A(0,L*l_,0)+d*.035], [.04,.062,.05,.004], PANO*k, w.repeat(4,0), 4, achata=.28, cima=d)
trapo(frente[1]+A(.07,-.02,.03), (.6,.1,1), tr); trapo(costas[4]+A(-.18,.02,-.02), (-.1,0,-1), tr); trapo(costas[7]+A(.02,-.03,0), (1,.1,-.5), tr, .36)
for s, l, y0, inc in ((-1,'A',1.48,.1),(-1,'A',1.02,-.08),(1,'B',1.0,.09)):
    os_ = ['braco'+l,'ante'+l]; P = [sobre('braco', (s*BX,0,0), a, y0+inc*np.cos(np.radians(a-60*s)), .13) for a in range(0, 361, 30)]; corda(P, os_, .028)
    if y0 > 1.2 or s > 0: q = P[1 if s < 0 else 11]; no(q, os_, .055); cristal(q+A(0,-.05,.03), os_, .22)

# ---------- Pedra de gelo que ele ergue ----------
r = np.random.default_rng(3); bm = bmesh.new(); C0 = A(*JUNTAS['pedra'][1:])
for i in range(26): d = uni(r.normal(0,1,3)); q = d*A(.62,.42,.5)*r.uniform(.93,1.05); bm.verts.new((q[0],-q[2],q[1]))
bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.dissolve_limit(bm, angle_limit=.16, verts=bm.verts, edges=bm.edges); bm.verts.ensure_lookup_table(); bm.verts.index_update()
v = np.array([(a.co.x,a.co.z,-a.co.y) for a in bm.verts]); fs = [tuple(x.index for x in q.verts) for q in bm.faces]; fs = [q if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@v[list(q)].mean(0) > 0 else q[::-1] for q in fs]
b.poe(v+C0, fs, [mistura(rgb(0x3f9fdc), GELO2, float(suave(np.array(v[list(q)].mean(0)[1]), -.35, .45))*.8+.2*r.random()) for q in fs], 'pedra'); b.poe(v*.93+C0, fs, [rgb(0x1a6fae)*.5]*len(fs), 'pedra', luz=True); bm.free()

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/yeti', [('frente',(0,1.4,14),(0,1.45,0),3.9),('lado',(14,1.4,0),(0,1.45,0),3.9),('costas',(0,1.4,-14),(0,1.45,0),3.9),('rosto',(-1.6,2.2,5),(0,1.95,.4),1.3),('jogo',(4,10,9),(0,1.4,0),4.0),('perto',(2.6,2.4,6),(0,1.6,0),2.3)])
    folha(sys.argv[-1]+'/yeti', ['frente','lado','costas','rosto','jogo','perto'])
