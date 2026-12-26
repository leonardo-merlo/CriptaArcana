"""Sylvara, chefe da Floresta Antiga. Referência: docs/referencias/sylvara-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P sylvara.py [-- fotos PASTA]

O lado direito dela (A, x negativo) está vivo. O esquerdo (B) está morto, quase preto, com veias magenta. Sem pernas: a saia de raízes
tem juntas r0 a r7, que ondulam quando ela anda. 'palpebra' fecha os olhos para ela dormir.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni
from conchas import Mancha
from mechas import curva, folha_seca, manta
from madeira import cordoes, galho

GR = [np.radians(22.5+45*i) for i in range(8)]
JUNTAS = {'bacia': (None,0,1.5,0), 'torso': ('bacia',0,1.68,0), 'cabeca': ('torso',0,2.36,.0), 'palpebra': ('cabeca',0,2.66,.12), 'cabelo': ('cabeca',-.04,2.62,-.14), 'saia': (None,0,.6,0)}
JUNTAS.update(espelha({}, {'braco': ('torso',.33,2.07,-.01), 'ante': ('braco',.33,1.61,-.01), 'mao': ('ante',.33,1.07,-.01), 'galhada': ('cabeca',.13,2.8,-.02)}))
JUNTAS.update({f'r{i}': ('saia',.78*np.sin(a),.4,.72*np.cos(a)) for i, a in enumerate(GR)})
N = list(JUNTAS)
b = Bicho(JUNTAS, {n: .2 if n in ('bacia','torso') else .4 if n == 'saia' or n[0] == 'r' else .11 for n in N}, {'cabeca': (0,2.8,.02), 'cabelo': (-.1,2.0,-.3), 'maoA': (-.33,.7,.02), 'maoB': (.33,.7,.02), **{f'r{i}': (1.5*np.sin(a),.02,1.4*np.cos(a)) for i, a in enumerate(GR)}})
sorte = np.random.default_rng(17); mancha = Mancha(12, 6); fina = Mancha(5, 14)
VIVA = (rgb(0x80604c), rgb(0xc4a88b), rgb(0xe9d6b8)); MORTA = (rgb(0x150f16), rgb(0x352832), rgb(0x5a4754)); VEIA, VEIA2 = rgb(0xff1f86), rgb(0xff8fc8)
FOLHA, OURO_, MUSGO = rgb(0x8f9c33), rgb(0xc3ab45), rgb(0x87922f)
def lado(p): p = np.atleast_2d(p); return (p[:,0]+.035*fina(p*A(.4,1,.4)) > .0).astype(float)
def tinta(p, m):
    f = lambda c: mistura(mistura(c[0], c[1], suave(m[:,1]*.5+m[:,2]*.3+.4*mancha(p), -.8, .3)[:,None]), c[2], (suave(m[:,1]*.6+m[:,2]*.35+.3*mancha(p*1.6), .25, .95)*.75)[:,None]); return mistura(f(VIVA), f(MORTA), lado(p)[:,None])
cor_de = lambda x: MORTA if x > 0 else VIVA
Js = lambda *n: (lambda q: b.pesos(np.atleast_2d(q), list(n), 6))

# ---------- Saia de raízes ----------
S = Volume((-1.85,-.04,-1.75), (1.85,1.72,1.75), .046); c, e = S.capsula, S.elipse
for (y0, r0), (y1, r1) in zip(((1.62,.15),(1.3,.23),(.95,.37),(.6,.55)), ((1.3,.23),(.95,.37),(.6,.55),(.2,.7))): S.junta(c((0,y0,0),(0,y1,-.02),r0,r1), .1)
RAIZ = []
for i in range(17):
    a0 = 2*np.pi*(i+.3)/17+sorte.normal(0, .06); L = sorte.uniform(1.36,1.68); g = sorte.uniform(-.5,.5); w = sorte.uniform(.88,1.1)
    P = [A(np.sin(a0+g*q)*r*(L/1.5), y, np.cos(a0+g*q)*r*.94*(L/1.5)) for r, y, q in ((.17,1.52,-1.),(.27,1.2,-.7),(.44,.86,-.35),(.68,.5,0),(.98,.2,.3),(1.28,.11,.15),(1.52,.03,.5))]; RAIZ.append(P)
    for (p, q), (r0, r1) in zip(zip(P, P[1:]), ((.055,.075),(.075,.1),(.1,.125),(.125,.12),(.12,.085),(.085,.03))): S.junta(c(p, q, r0*w, r1*w), .022)
S.corta(S.y+0*S.x+0*S.z, .004)
v, f = S.malha(4300, 1); b.arvore('saia', v, f)
rs = [f'r{i}' for i in range(8)]
def psaia(q):
    q = np.atleast_2d(q); w = np.zeros((len(q), len(N))); y = q[:,1]; r = np.hypot(q[:,0], q[:,2]); t = suave(y, 1.05, 1.5); fora = suave(r, .72, 1.15)*(1-t)*.92; w[:,N.index('bacia')] = t; w[:,N.index('saia')] = (1-t)-fora
    a = np.arctan2(q[:,0], q[:,2]); d = np.stack([np.maximum(0, 1-np.abs((a-g+np.pi) % (2*np.pi)-np.pi)/(np.pi/4)) for g in GR], 1); d /= d.sum(1, keepdims=True)+1e-9
    for i in range(8): w[:,N.index(f'r{i}')] = fora*d[:,i]
    return w/w.sum(1, keepdims=True)
def tsaia(p, m): r = tinta(p, m); return r*(.62+.38*suave(np.hypot(p[:,0],p[:,2])-(1.62-p[:,1])*.42, -.02, .16))[:,None]
b.poe(v, f, b.pinta(v, f, tsaia, 1.3), psaia(v))
def veia(arv, P, r, peso, n=9):
    T = []
    for q in curva(P, n): h, m = b.perto(arv, q); T.append(h+m*r*.35+sorte.normal(0, .008, 3))
    b.tubo(T, [r*.4]+[r*(.8+.4*(i % 2)) for i in range(n-2)]+[.003], np.array([VEIA if i % 3 else VEIA2 for i in range(n)]), peso(np.array(T)) if callable(peso) else peso, 4, luz=True)
for i, P in enumerate(RAIZ):
    if P[3][0] > .16: z = i % 2; veia('saia', [q+A(sorte.normal(0,.035),.1,sorte.normal(0,.035)) for q in P[z:6-(1-z)]], (.017,.013)[z], psaia, 13)
# Raízes soltas por cima, que se enrolam ao chegar no chão.
for i in range(13):
    a0 = 2*np.pi*(i+.8)/13+sorte.normal(0,.08); g = sorte.choice((-1,1)); K = cor_de(np.sin(a0)); R_ = sorte.uniform(1.25,1.6); T_ = [(.36,1.02,0),(.55,.8,.05),(.76,.52,-.08*g),(.98,.25,.1*g),(R_-.12,.13,.26*g),(R_,.1,.44*g),(R_-.2,.07,.6*g)]
    Q = curva([(np.sin(a0+t)*x,y,np.cos(a0+t)*x*.94) for x, y, t in T_], 11); b.tubo(Q, np.interp(range(11), (0,2,5,8,10), (.03,.075,.1,.07,.008)), np.array([mistura(K[1], K[2 if j % 2 else 0], .4) for j in range(11)]), psaia(Q), 6)
# Musgo e folhas sobre as raízes vivas.
for i, P in enumerate(RAIZ):
    if P[3][0] > -.12: continue
    for k, t in enumerate(np.linspace(1.2, 3.7, 7)):
        if sorte.random() < .22: continue
        j = int(t); q = mistura(P[j], P[j+1], t-j)+A(sorte.normal(0,.05),.12,sorte.normal(0,.05)); h, m = b.perto('saia', q); d = uni(P[j+1]-P[j]); manta(b, h, m, d+sorte.normal(0,.12,3), sorte.uniform(.24,.34), .19, np.minimum(1, mistura(MUSGO, OURO_, sorte.uniform(0,.45))*sorte.uniform(.85,1.1)), psaia(h), .1, 'saia')

# ---------- Tronco: corpete de casca, com gola em V ----------
V = Volume((-.55,1.4,-.35), (.55,2.5,.4), .0185); c, e = V.capsula, V.elipse
V.junta(e((0,1.56,0),(.165,.16,.14)), .04).junta(e((0,1.72,.0),(.135,.16,.115)), .08).junta(e((0,1.95,-.005),(.215,.2,.145)), .08).junta(c((-.27,2.08,-.015),(.27,2.08,-.015),.085,.085), .07).junta(e((.095,1.95,.085),(.1,.1,.075),'s'), .05)
V.junta(c((0,2.08,-.01),(0,2.42,.015),.075,.066), .06)
v, f = V.malha(1250, 1); b.arvore('tronco', v, f); wt = lambda q: b.pesos(np.atleast_2d(q), ['bacia','torso'], 5); b.poe(v, f, b.pinta(v, f, tinta, 1.1, 3), wt(v))
for s in (-1, 1):
    K = cor_de(s)
    b.tubo(curva([(s*.02,1.86,.2),(s*.1,2.02,.2),(s*.19,2.16,.1),(s*.17,2.24,-.05),(s*.06,2.27,-.13)], 9), [.012,.035,.045,.05,.052,.05,.045,.038,.03], np.array([K[2],K[1],K[2],K[2],K[1],K[2],K[1],K[1],K[0]]), 'torso', 5, achata=1.5, cima=(0,1,.4))
    cordoes(b, 'tronco', [([(s*.2,2.08,.1),(s*.17,1.86,.14),(s*.1,1.68,.13),(s*.14,1.5,.12)],.028),([(s*.24,2.04,-.02),(s*.21,1.84,.0),(s*.14,1.68,.0),(s*.19,1.48,.0)],.03),([(s*.05,2.0,.17),(s*.03,1.8,.14),(s*.05,1.6,.14)],.02),([(s*.12,2.12,-.12),(s*.11,1.85,-.14),(s*.07,1.66,-.12),(s*.12,1.48,-.13)],.034)], K, wt, sorte)
    # Lascas de casca que abrem na cintura e cobrem o começo da saia.
    for a, L in ((.35,.34),(1.0,.4),(1.7,.42),(2.4,.44),(2.95,.4)):
        o = A(s*np.sin(a)*.15, 1.6, np.cos(a)*.13); d = uni(A(s*np.sin(a)*.42,-1,np.cos(a)*.42)); manta(b, o, uni(A(s*np.sin(a),.2,np.cos(a))), d, L, .19, np.minimum(1, K[2]*.92), b.pesos(o+d*.1, ['bacia','saia'], 5), .05)
veia('tronco', [(.03,2.36,.09),(.07,2.18,.1),(.05,1.98,.18),(.1,1.8,.13),(.07,1.62,.15)], .017, wt); veia('tronco', [(.24,2.1,.05),(.17,1.95,.16),(.13,1.75,.13)], .012, wt, 7); veia('tronco', [(.05,2.2,-.1),(.12,1.95,-.15),(.06,1.6,-.14)], .016, wt)

# ---------- Rosto ----------
H = Volume((-.24,2.34,-.22), (.24,2.94,.28), .0108); c, e = H.capsula, H.elipse
H.junta(e((0,2.69,-.0),(.14,.165,.155)), .02).junta(e((0,2.57,.05),(.095,.125,.105)), .05).junta(e((0,2.475,.095),(.042,.034,.04)), .04)
H.junta(c((0,2.665,.152),(0,2.59,.192),.014,.022), .022).junta(c((.028,2.7,.148),(.105,2.705,.112),.016,.014,'s'), .02).junta(e((.075,2.59,.105),(.04,.035,.035),'s'), .03)
H.corta(e((.054,2.662,.17),(.036,.022,.028),'s'), .012).junta(c((-.025,2.535,.158),(.025,2.535,.158),.011,.011), .008).junta(c((-.02,2.515,.153),(.02,2.515,.153),.013,.013), .008)
v, f = H.malha(1150, 1); b.arvore('cara', v, f)
def cara(p, m):
    d = lado(p*A(1,1,1)-A(.012,0,0)); r = tinta(p, m); r = mistura(r, mistura(mistura(VIVA[1], VIVA[2], .55+.45*np.clip(m[:,2:3], 0, 1)), r, d[:,None]), 1.); labio = suave(np.hypot(p[:,0]*.6, (p[:,1]-2.525)*1.5), .03, .018)*(p[:,2] > .13); r = mistura(r, mistura(rgb(0xa8705c), rgb(0x2a1622), d[:,None]), (labio*.8)[:,None])
    return mistura(r, r*.5, (suave(np.hypot(np.abs(p[:,0])-.054, (p[:,1]-2.662)*1.4), .046, .028)*.8)[:,None])
b.poe(v, f, b.pinta(v, f, cara, .9, 5), 'cabeca')
for s in (-1, 1):
    K = cor_de(s); o = A(s*.054,2.661,.131); d = uni(A(s*.22,0,1)); b.esfera(o, (.034,.021,.02), rgb(0xf4e7c8) if s < 0 else rgb(0x3a0a22), 'cabeca', 9, frente=d); b.esfera(o+d*.012, (.019,.02,.012), rgb(0xffb21c) if s < 0 else VEIA, 'cabeca', 8, luz=True, frente=d); b.esfera(o+d*.021, (.008,.009,.006), rgb(0x2a1406) if s < 0 else rgb(0xffd6ea), 'cabeca', 6, luz=s > 0, frente=d)
    b.tubo(curva([o+A(-s*.034,.016,.016),o+A(0,.031,.03),o+A(s*.038,.012,.008)], 5), [.008,.014,.016,.014,.006], np.array([K[1]*.9]*5), 'palpebra', 5)
    b.tubo(curva([o+A(-s*.03,.047,.034),o+A(s*.01,.064,.036),o+A(s*.055,.05,.0)], 5), [.005,.009,.01,.008,.003], K[0], 'cabeca', 4)
for P in ([(.01,2.83,.12),(.05,2.74,.15),(.09,2.7,.12)], [(.06,2.63,.15),(.08,2.56,.13),(.05,2.48,.12)], [(.0,2.88,.06),(.04,2.8,.13)]): veia('cara', P, .0075, 'cabeca', 5)

# ---------- Cabelo: mechas de madeira dourada e juba de folhas do lado vivo, raízes pretas do outro ----------
CAB = (rgb(0x7a5a2e), rgb(0xb08a47), rgb(0xd9b56a))
for s in (-1, 1):
    K = CAB if s < 0 else MORTA
    for i, (P, r) in enumerate((([(s*.01,2.87,.09),(s*.1,2.84,.115),(s*.155,2.7,.085),(s*.165,2.5,.07),(s*.2,2.3,.09),(s*.19,2.14,.13)],.036), ([(s*.01,2.88,.04),(s*.12,2.85,.05),(s*.18,2.68,.02),(s*.19,2.46,.0),(s*.24,2.26,.02),(s*.25,2.12,.07)],.042),
                                ([(s*.01,2.89,-.02),(s*.12,2.84,-.05),(s*.18,2.66,-.07),(s*.18,2.42,-.1),(s*.2,2.2,-.13)],.048), ([(s*.0,2.88,-.08),(s*.08,2.8,-.15),(s*.12,2.6,-.17),(s*.12,2.38,-.17),(s*.13,2.1,-.2)],.055), ([(s*.02,2.86,-.1),(s*.03,2.7,-.19),(s*.04,2.45,-.2),(s*.05,2.15,-.2)],.055))):
        Q = curva(P, 9); b.tubo(Q, [r*.5,r*.9,r,r*1.05,r,r*.95,r*.8,r*.55,.004], np.array([mistura(K[1], K[2 if (j+i) % 2 else 0], .4) for j in range(9)]), b.pesos(Q, ['cabeca','cabelo','torso'], 5), 5, achata=.8)
JB = Volume((-.6,1.6,-.62), (.25,2.95,.12), .03); JB.junta(JB.elipse((-.1,2.62,-.12),(.2,.24,.16)), .02).junta(JB.elipse((-.16,2.25,-.2),(.21,.3,.14)), .1).junta(JB.elipse((-.13,1.92,-.24),(.13,.22,.1)), .1); v, f = JB.malha(240, 1); b.arvore('juba', v, f); b.poe(v, f, FOLHA*.42, b.pesos(v, ['cabeca','cabelo','torso'], 5))
def folhas(arv, pts, L, junta, d0=(0,-1,0), w=.5, ab=.35):
    for p in pts:
        h, m = b.perto(arv, p) if arv else (A(*p), uni(sorte.normal(0,1,3)+A(0,.6,0))); d = uni(A(*d0)+sorte.normal(0,.28,3)); d = uni(d-m*(d@m)*.7+m*ab); l = L*sorte.uniform(.8,1.2)
        folha_seca(b, h, d, m, l, l*w, np.minimum(1, mistura(FOLHA, OURO_, sorte.uniform(0,.75))*sorte.uniform(.86,1.14)), b.pesos(h, junta, 5) if isinstance(junta, list) else b.fixo(junta, 1), .15)
pj = [(x,y,z) for y in np.arange(1.8,2.93,.125) for x, z in ((-.34,-.12),(-.28,-.3),(-.14,-.38),(.0,-.36),(.06,-.25)) if not (x > -.05 and y > 2.75)]; folhas('juba', [A(*p)+sorte.normal(0,.02,3) for p in pj], .25, ['cabeca','cabelo','torso'], (-.12,-1,-.12), .5, .32)

# ---------- Galhadas ----------
G1 = [([(-.1,2.82,.0),(-.32,2.86,.0),(-.58,2.87,-.02),(-.84,2.99,-.03),(-.9,3.14,-.04)],[.075,.07,.06,.048,.012]), ([(-.66,2.89,-.02),(-.7,3.08,.0),(-.58,3.25,.0),(-.36,3.3,.0)],[.055,.048,.036,.01]), ([(-.4,2.86,.0),(-.38,3.0,.03),(-.28,3.12,.03)],[.04,.03,.008])]
G2 = [([(.1,2.82,.0),(.3,2.88,-.03),(.48,2.97,-.06),(.62,3.14,-.08),(.6,3.32,-.08),(.48,3.42,-.07)],[.075,.066,.056,.044,.03,.006]), ([(.48,2.96,-.06),(.72,2.98,-.08),(.92,3.06,-.09),(1.0,3.2,-.1)],[.046,.04,.028,.006]), ([(.2,2.8,-.02),(.45,2.73,-.05),(.7,2.63,-.06),(.88,2.68,-.07),(1.0,2.78,-.08)],[.056,.05,.04,.028,.006]),
      ([(.22,2.86,-.02),(.24,3.02,-.03),(.16,3.16,-.03),(.18,3.28,-.03)],[.045,.036,.024,.005]), ([(.62,3.12,-.08),(.76,3.2,-.09),(.8,3.32,-.09)],[.03,.022,.005]), ([(.6,2.67,-.06),(.7,2.52,-.06),(.82,2.48,-.07)],[.03,.022,.005]), ([(.82,3.02,-.09),(.95,2.98,-.1),(1.06,3.02,-.1)],[.024,.018,.004])]
for G, K, l in ((G1,VIVA,'A'),(G2,MORTA,'B')):
    for P, R in G: galho(b, P, R, K, 'galhada'+l, 8, 6, .1, sorte)
for P in (G2[0][0][:5], G2[1][0][:3], G2[2][0][:4]): b.tubo(curva([A(*q)+A(0,.012,.052-.006*i) for i, q in enumerate(P)], 8), [.008,.014,.016,.013,.015,.012,.009,.003], np.array([VEIA,VEIA2,VEIA,VEIA,VEIA2,VEIA,VEIA,VEIA]), 'galhadaB', 4, luz=True)
for P in G1:
    Q = curva(P[0], 7)
    for i in range(1, 7):
        for k in range(2): d = uni(A(sorte.normal(-.2,.7), sorte.uniform(-.7,.9), sorte.normal(0,.7))); L = sorte.uniform(.17,.25); folha_seca(b, Q[i], d, uni(np.cross(d, A(.3,.2,1))+A(0,.5,.4)), L, L*.5, np.minimum(1, mistura(FOLHA, OURO_, sorte.uniform(.1,.9))*sorte.uniform(.9,1.15)), b.fixo('galhadaA',1), .3)

# ---------- Braços longos e mãos de galho ----------
for s, l in ((-1,'A'),(1,'B')):
    K = cor_de(s); X = s*.33; w = lambda q, l=l: b.pesos(np.atleast_2d(q), ['torso','braco'+l,'ante'+l,'mao'+l], 7)
    V = Volume((X-.2,.92,-.2), (X+.2,2.22,.2), .0185); c = V.capsula; V.junta(c((X-s*.03,2.09,-.01),(X,1.95,-.01),.105,.085), .02).junta(c((X,1.95,-.01),(X,1.62,-.01),.078,.06), .04).junta(c((X,1.6,-.01),(X,1.4,-.005),.062,.068), .03).junta(c((X,1.4,-.005),(X,1.06,.0),.066,.042), .04).junta(c((X,1.06,0),(X,.97,.005),.045,.058), .02)
    v, f = V.malha(560, 1); b.arvore('braco'+l, v, f); b.poe(v, f, b.pinta(v, f, tinta, 1.2, 6), w(v))
    cordoes(b, 'braco'+l, [([(X+s*.1,2.1,.04),(X+.06,1.85,.05),(X-.04,1.6,.06),(X-.06,1.35,.03),(X,1.1,.05)],.026),([(X+s*.1,2.08,-.07),(X-.05,1.85,-.07),(X+.05,1.6,-.06),(X+.06,1.35,-.03),(X+.03,1.1,-.04)],.026)], K, w, sorte)
    for i, (dx, dz, L) in enumerate(((0,.062,.92),(0,.022,1.05),(0,-.022,1.),(0,-.06,.82))): galho(b, [(X,1.0,dz*.7),(X+s*.012,.88,dz*1.1),(X+s*.02,.88-.13*L,dz*1.25),(X-s*.005,.88-.25*L,dz*1.2)], [.032,.028,.022,.004], K, 'mao'+l, 6, 5)
    galho(b, [(X-s*.02,1.0,.04),(X-s*.06,.92,.09),(X-s*.07,.8,.11)], [.03,.025,.004], K, 'mao'+l, 5, 5)
    if s > 0: veia('bracoB', [(X+.02,2.12,.08),(X+.06,1.88,.06),(X-.02,1.62,.07),(X+.03,1.35,.07),(X,1.05,.05)], .014, w, 10); veia('bracoB', [(X+.08,1.98,-.02),(X+.07,1.65,-.01),(X+.05,1.35,-.02)], .011, w, 7)
folhas('bracoA', [(-.42,2.14,.06),(-.36,2.17,.1),(-.45,2.1,-.04),(-.4,2.14,-.1),(-.3,2.18,.02),(-.44,2.02,.08),(-.46,1.98,-.02),(-.42,2.0,-.1),(-.34,2.05,.12),(-.44,1.92,.04)], .23, ['torso','bracoA'], (-.4,-.9,.1), .5, .45)
folhas('bracoA', [(-.42,1.62,.03),(-.4,1.6,-.05),(-.38,1.56,.06),(-.42,1.52,0)], .17, ['bracoA','anteA'], (-.3,-1,.1), .5, .45)
# ---------- Flores brancas ----------
def flor(o, n, R, junta):
    o = A(*o); n = uni(n); u = uni(np.cross(n, (.2,1,.3))); w = np.cross(n, u); g = sorte.uniform(0, 6); W = junta if isinstance(junta, np.ndarray) else b.fixo(junta, 1)
    for i in range(5):
        a = g+2*np.pi*i/5; d = u*np.cos(a)+w*np.sin(a); l = np.cross(d, n); V_ = np.array([o+n*.01, o+d*R*.5+l*R*.36+n*R*.12, o+d*R*.92+l*R*.24+n*R*.3, o+d*R*1.02+n*R*.24, o+d*R*.92-l*R*.24+n*R*.3, o+d*R*.5-l*R*.36+n*R*.12, o+d*R*.55+n*R*.03])
        F = [(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)]; q = F[0]; F = F if np.cross(V_[q[1]]-V_[q[0]], V_[q[2]]-V_[q[0]])@n > 0 else [t[::-1] for t in F]; C1 = np.array([rgb(0xfff8ea)*k for k in (.95,1.,1.,.97,.92,.88)]); b.poe(V_, F, C1, np.repeat(W, 7, 0)); b.poe(V_-n*.006, [t[::-1] for t in F], C1*.8, np.repeat(W, 7, 0))
    b.esfera(o+n*R*.12, (R*.2,R*.2,R*.16), rgb(0xf2b02c), W if False else junta if isinstance(junta, str) else 'torso', 6, frente=n)
flor((-.16,2.9,.1), (-.3,.35,1), .12, 'cabeca'); flor((-.5,2.94,.06), (-.1,.4,1), .085, 'galhadaA'); flor((-.42,2.17,.13), (-.4,.45,1), .13, 'bracoA'); flor((-.42,1.62,.07), (-.7,.3,.8), .1, 'anteA'); flor((-.2,2.62,-.34), (-.3,.4,-1), .12, 'cabelo'); flor((-.46,2.1,-.12), (-.6,.4,-.8), .11, 'bracoA'); flor((-.62,3.3,.04), (0,.5,1), .07, 'galhadaA')

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    d = sys.argv[-1]+'/sylvara'
    fotografa(d, [('frente',(0,1.7,14),(0,1.7,0),3.7),('lado',(14,1.7,0),(0,1.7,0),3.7),('costas',(0,1.7,-14),(0,1.7,0),3.7),('rosto',(-.9,2.5,4),(0,2.6,0),1.0),('jogo',(3,9,8),(0,1.6,0),3.8),('outro',(-4,2.6,6),(0,2.35,0),2.1)])
    folha(d, ['frente','lado','costas','rosto','jogo','outro'])
