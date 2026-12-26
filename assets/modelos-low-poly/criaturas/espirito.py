"""Espírito da Nevasca. Referência: docs/referencias/espirito-da-nevasca-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P espirito.py [-- fotos PASTA]

Flutua de braços abertos. A mão direita dela (A, x negativo) lança a neve. O lampião fica no pulso esquerdo (B).
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni

JUNTAS = espelha({'corpo': (None,0,1.08,0), 'torso': ('corpo',0,1.24,0), 'cabeca': ('torso',0,1.62,.03), 'saia': ('corpo',0,.86,-.02), 'barra': ('saia',0,.62,-.04),
                  'vento': ('corpo',0,.55,0), 'lampiao': (None,.62,1.0,.12)},
                 {'braco': ('torso',.2,1.47,0), 'ante': ('braco',.42,1.23,.03), 'mao': ('ante',.61,1.04,.12)})
JUNTAS.pop('lampiao'); JUNTAS['lampiao'] = ('maoB', .6, 1.03, .11)
N = list(JUNTAS); LADOS = ((-1,'A'),(1,'B'))
R0 = {'corpo':.2,'torso':.22,'cabeca':.16,'saia':.2,'barra':.2,'vento':.15,'lampiao':.05,'braco':.09,'ante':.08,'mao':.06}
b = Bicho(JUNTAS, {n: R0[n.rstrip('AB') if n[-1] in 'AB' else n] for n in N}, {'cabeca': (0,1.95,0), 'barra': (0,.4,-.05), 'vento': (0,0,0), 'lampiao': (.6,.6,.11), 'maoA': (-.72,.92,.16), 'maoB': (.72,.92,.16)})
sorte = np.random.default_rng(11)
MANTO, MANTO2, MANTO3 = rgb(0x5a5d8e), rgb(0x3d3f69), rgb(0x262848)
NEVE, NEVE2, NEVE3 = rgb(0xdfeafb), rgb(0xaec6ee), rgb(0x7f9fd6)
PELE, PELE2 = rgb(0xa9b2d2), rgb(0x6c749f); CABELO, CABELO2 = rgb(0xb7bbd8), rgb(0x7e83ac)
COURO, BRONZE, FERRO, FERRO2 = rgb(0x5d463c), rgb(0x9a7450), rgb(0x4c4650), rgb(0x79707a)

def pano(P, Nn, cor, peso, esp=.016, tem=None, fecha=False):
    """Folha em grade com frente, verso e borda. tem(i, j) diz se a célula existe."""
    nv, nu = P.shape[:2]; k = nv*nu; v = np.concatenate([(P+Nn*esp/2).reshape(-1,3), (P-Nn*esp/2).reshape(-1,3)]); ix = lambda i, j: i*nu+j % nu
    cel = [(i,j) for i in range(nv-1) for j in range(nu if fecha else nu-1) if tem is None or tem(i,j)]; S = set(cel); f, cr = [], []
    for i, j in cel:
        q = [ix(i,j), ix(i,j+1), ix(i+1,j+1), ix(i+1,j)]
        if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@Nn.reshape(-1,3)[q[0]] < 0: q = q[::-1]
        t = cor(i, j); f += [tuple(q), tuple(x+k for x in q[::-1])]; cr += [t, t*.42]
        for (di, dj), par in {(-1,0): (ix(i,j),ix(i,j+1)), (1,0): (ix(i+1,j),ix(i+1,j+1)), (0,-1): (ix(i,j),ix(i+1,j)), (0,1): (ix(i,j+1),ix(i+1,j+1))}.items():
            if (i+di, (j+dj) % nu if fecha else j+dj) in S: continue
            a, d = par; o = q.index(a); r = (a, d) if q[(o+1) % 4] == d else (d, a); f.append((r[1], r[0], r[0]+k, r[1]+k)); cr.append(t*1.2)
    usados = sorted({x for q in f for x in q}); m = {x: i for i, x in enumerate(usados)}
    w = np.concatenate([peso, peso])[usados] if not isinstance(peso, str) else peso
    b.poe(v[usados], [tuple(m[x] for x in q) for q in f], cr, w)
def normais(P, fecha):
    """Normal por ponto da grade, para fora do eixo do corpo."""
    du = np.roll(P,-1,1)-np.roll(P,1,1) if fecha else np.gradient(P, axis=1); dv = np.gradient(P, axis=0); n = np.cross(du, dv); n /= np.linalg.norm(n, axis=2, keepdims=True)+1e-9
    return n
def saia(alturas, raios, abre, dobra, ondas, dentes, cor, ossos, nu=30, fase=0., esp=.016, gira=0., furos=()):
    """Pano em volta do corpo. abre: ângulo livre na frente, em graus. A barra termina em tiras pontudas."""
    fecha = abre == 0; ang = np.linspace(0, 2*np.pi, nu, False) if fecha else np.radians(np.linspace(abre, 360-abre, nu)); nv = len(alturas); P = np.zeros((nv,nu,3)); D = np.zeros_like(P)
    ponta = np.array([dentes*((.9,-.25,.35,-.6,.7,-.15)[j % 6]+sorte.normal(0,.16)) for j in range(nu)])
    for i, (y, (rx, rz)) in enumerate(zip(alturas, raios)):
        k = i/(nv-1)
        for j, a in enumerate(ang):
            a2 = a+gira*k; r = 1+dobra*(.25+.75*k)*np.cos(ondas*a+fase); d = A(np.sin(a2),0,np.cos(a2)); D[i,j] = d
            P[i,j] = A(d[0]*rx*r, y+(ponta[j] if i == nv-1 else ponta[j]*.35 if i == nv-2 else 0), d[2]*rz*r-.05*k*k*(d[2] < 0))
    Q = normais(P, fecha); Q *= np.sign((Q*D).sum(2, keepdims=True)+1e-9)
    pano(P, Q, lambda i, j: cor(i/(nv-1), np.cos(ondas*ang[j]+fase))*sorte.uniform(.93,1.07), b.pesos(P.reshape(-1,3), ossos), esp, lambda i, j: (i,j) not in furos, fecha)
    return P, D
def geada(P, D, i0, peso, q=18, r=.03):
    """Flocos presos no pano, mais juntos perto da barra."""
    for _ in range(q):
        i = min(len(P)-1, int(i0+(len(P)-i0)*sorte.random()**.6)); j = sorte.integers(0, P.shape[1]); k = r*sorte.uniform(.4,1.3); o = P[i,j]
        b.esfera(o+D[i,j]*.01, (k,k*1.3,k*.3), mistura(NEVE, NEVE2, .6*sorte.random()), b.pesos(o, peso)[0:1].repeat(1,0) if 0 else peso[0], 5, frente=D[i,j])
def gelo(o, L, r, peso, d=(0,-1,0)):
    o = A(*o); d = uni(A(*d)); w = np.repeat(peso, 3, 0) if not isinstance(peso, str) else peso; b.tubo([o-d*r*.6, o+d*L*.4, o+d*L], [r, r*.62, .002], np.array([NEVE, NEVE2, rgb(0xbfe6ff)]), w, 5)
def borda_neve(P, D, r, ossos, cada=3, L=(.05,.13), fecha=False):
    """Rolo de neve irregular ao longo de uma barra, com pingentes."""
    P = np.asarray(P); n = len(P); w = b.pesos(P, ossos); Q = P+np.asarray(D)*r*.35+A(0,r*.25,0)
    raios = [r*sorte.uniform(.55,1.55) for i in range(n)]; Q = Q+sorte.normal(0,r*.22,(n,3))
    if fecha: Q = np.vstack([Q, Q[:1]]); w = np.vstack([w, w[:1]]); raios.append(raios[0])
    b.tubo(Q, raios, np.array([mistura(NEVE, NEVE2, .5*sorte.random()) for _ in Q]), w, 6, achata=.75)
    for i in range(1, n-1 if not fecha else n, cada): gelo(P[i]+D[i]*r*.3-A(0,r*.4,0), sorte.uniform(*L), r*.62, w[i:i+1])

# ---------- Vestido por dentro, manto rasgado por fora ----------
tom = lambda k, o: mistura(mistura(MANTO3, MANTO2, .5+.5*o), NEVE3, .3*suave(k, .55, 1.))
saia((1.5,1.36,1.2,1.08,.94,.78,.62), ((.15,.1),(.19,.135),(.165,.125),(.165,.13),(.19,.16),(.21,.18),(.2,.17)), 0, .1, 7, .1, tom, ['corpo','torso','saia','barra'], 28)
def cor_manto(k, o): r = mistura(MANTO2, MANTO, .5+.5*o); return mistura(r, NEVE2, .55*suave(k, .72, 1.)*(sorte.random() < .6))
ombro = lambda: ['corpo','torso','saia','barra']
saia((1.52,1.4,1.22,1.05,.88,.7,.52), ((.2,.125),(.26,.165),(.255,.18),(.265,.2),(.3,.235),(.335,.27),(.36,.3)), 24, .12, 9, .17, cor_manto, ombro(), 37, .5, .018, .1, {(4,8),(5,8),(4,27),(3,19)})
P, D = saia((1.5,1.36,1.18,1.0,.83), ((.21,.14),(.275,.19),(.285,.215),(.31,.245),(.35,.28)), 62, .1, 8, .13, cor_manto, ombro(), 28, 1.7, .018, -.08, {(3,13)})
geada(P, D, 2, ['saia'], 22, .03)
# ---------- Capelina com beira de neve ----------
P, D = saia((1.575,1.53,1.46,1.36), ((.12,.1),(.215,.155),(.285,.2),(.325,.235)), 0, .055, 8, .035, lambda k, o: mistura(MANTO, NEVE2, .35*(k < .5)*(sorte.random() < .4)), ['torso'], 30)
borda_neve(P[-1], D[-1], .034, ['torso'], 2, (.05,.15), True)
for i in range(13):                                         # placas de neve nos ombros
    s = (-1,1)[i % 2]; a = sorte.uniform(.5,2.3)*s; r = sorte.uniform(.72,1.); b.esfera((.29*r*np.sin(a),1.5-.09*r+.03,.19*r*np.cos(a)), (.06,.026,.05), mistura(NEVE, NEVE2, .3*sorte.random()), 'torso', 6, frente=(0,1,.2))
# Lenço cruzado no pescoço, broche e tiras de couro.
for y, r, t, inc in ((1.545,.125,.043,.02),(1.585,.105,.04,-.025),(1.51,.14,.036,.03)):
    b.tubo([(r*np.sin(a),y+inc*np.sin(a+.4),.02+r*.88*np.cos(a)) for a in np.linspace(0,2*np.pi,15)], [t*(1+.12*np.cos(5*i)) for i in range(15)], np.array([mistura(MANTO2, MANTO, .35+.6*(i % 2)) for i in range(15)]), 'torso', 6)
B_ = A(-.075,1.475,.215); b.tubo([B_-A(0,0,.02), B_+A(0,0,.012), B_+A(0,0,.02)], [.05,.05,.03], BRONZE*.8, 'torso', 10); b.elo(B_+A(0,0,.012), (1,0,0), (0,1,0), .044, .044, .012, BRONZE*1.25, 'torso', 12, 4)
for i in range(4): a = np.pi*i/2; b.tubo([B_+A(0,0,.022), B_+A(.032*np.cos(a),.032*np.sin(a),.024)], [.011,.002], BRONZE*1.5, 'torso', 4)
for x, L, dx in ((-.09,.2,-.02),(-.06,.26,.015),(.09,.3,.02)): b.tubo([(x,1.45,.215),(x+dx*.4,1.45-L*.5,.235),(x+dx,1.45-L,.225)], [.015,.016,.012], COURO, 'torso', 4, achata=.4, cima=(0,0,1))
for y, t in ((1.15,.022),(1.105,.016)): b.tubo([(.18*np.sin(a),y+.02*np.sin(a),.152*np.cos(a)) for a in np.linspace(0,2*np.pi,17)], [t]*17, COURO, 'corpo', 5)
for x, L in ((.03,.24),(.07,.17)): b.tubo([(x,1.13,.165),(x+.015,1.13-L*.5,.19),(x,1.13-L,.2)], [.013,.014,.01], COURO*1.2, 'corpo', 4, achata=.4, cima=(0,0,1))

# ---------- Mangas largas, braços finos e mãos de dedos compridos ----------
for s, l in LADOS:
    j = [A(*JUNTAS[n+l][1:]) for n in ('braco','ante','mao')]; pts = [j[0]+A(-s*.04,.02,0), mistura(j[0],j[1],.5), j[1], mistura(j[1],j[2],.42), mistura(j[1],j[2],.74)]
    raio = (.085,.1,.115,.145,.175); nu = 14; P = np.zeros((5,nu,3)); D = np.zeros_like(P); eixo = uni(j[2]-j[0]); u = uni(np.cross(eixo, (0,1,0))); w = np.cross(u, eixo); w = w if w[1] > 0 else -w
    for i in range(5):
        for q in range(nu):
            a = 2*np.pi*q/nu; d = u*np.sin(a)+w*np.cos(a); baixo = max(0,-np.cos(a)); D[i,q] = d
            P[i,q] = pts[i]+d*raio[i]*(1+.09*np.cos(4*a))*(.8 if np.cos(a) > 0 else 1)-A(0,.12*baixo*(i/4)**2,0)-eixo*.05*baixo*(i/4)+(eixo*.02*(-1)**q if i == 4 else 0)
    ossos = ['braco'+l,'ante'+l]; pano(P, D, lambda i, q: mistura(MANTO2, MANTO, .25+.7*sorte.random())*(1 if i < 3 else 1.05), b.pesos(P.reshape(-1,3), ossos), .016, None, True)
    borda_neve(P[-1], D[-1], .024, ossos, 2, (.03,.08), True)
    V = Volume(np.minimum(j[1],j[2])-.13, np.maximum(j[1],j[2])+.26 if s > 0 else np.maximum(j[1],j[2])+.13, .0085) if s > 0 else Volume(j[2]-A(.26,.26,.16), j[1]+A(.1,.1,.18), .0085)
    c = V.capsula; V.junta(c(j[1],j[2],.036,.024), .02); e_ = uni(j[2]-j[1]); la = uni(np.cross(e_, (0,1,0)))*s; pal = j[2]+e_*.055; V.junta(c(j[2],pal,.025,.036), .02)
    for i, (L, ab) in enumerate(((.95,-.75),(1.1,-.25),(1.05,.25),(.85,.75))):
        d1 = uni(e_+la*ab*.42+A(0,.1,0)); p0 = pal+la*ab*.036; p1 = p0+d1*.062*L; p2 = p1+uni(d1-A(0,.45,0))*.052*L; p3 = p2+uni(d1-A(0,1.,0))*.042*L
        V.junta(c(p0,p1,.0145,.013), .008).junta(c(p1,p2,.0135,.0115), .004).junta(c(p2,p3,.0115,.005), .004)
    t0 = pal-e_*.02; f_ = uni(A(0,-.25,1)); V.junta(c(t0,t0+f_*.055,.016,.013), .012).junta(c(t0+f_*.055,t0+uni(f_+e_)*.105,.013,.006), .004)
    v, f = V.malha(520, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(PELE2, PELE, suave(n[:,1]+.4*n[:,2], -.6, .7)[:,None]), 1., 3), b.pesos(v, ['ante'+l,'mao'+l]))
# ---------- Lampião apagado, preso por corrente no pulso esquerdo ----------
o = A(*JUNTAS['lampiao'][1:]); b.elo(o+A(0,.01,0), (1,0,0), (0,.5,.8), .042, .042, .011, FERRO2, 'maoB', 10, 4)
for i in range(4): b.elo(o-A(0,.055+.05*i,0), (1,0,0) if i % 2 else (0,0,1), (0,1,0), .017, .031, .008, FERRO2, 'lampiao', 7, 4)
H6 = lambda y, r: [o+A(r*np.cos(np.pi*i/3),y,r*np.sin(np.pi*i/3)) for i in range(6)]
b.elo(o-A(0,.245,0), (1,0,0), (0,1,0), .022, .022, .008, FERRO2, 'lampiao', 8, 4)
b.tubo([o-A(0,y,0) for y in (.265,.285,.325,.34)], [.02,.045,.09,.085], np.array([FERRO2,FERRO,FERRO2,FERRO]), 'lampiao', 6)
b.tubo([o-A(0,y,0) for y in (.345,.51)], [.058,.058], np.array([rgb(0x2b3350),rgb(0x232a45)]), 'lampiao', 6)
b.tubo([o-A(0,y,0) for y in (.51,.53,.56,.58)], [.082,.09,.075,.03], np.array([FERRO2,FERRO,FERRO,FERRO2]), 'lampiao', 6)
T_, U_ = H6(-.34,.076), H6(-.515,.076)
for i in range(6):
    b.tubo([T_[i],U_[i]], [.0095]*2, FERRO2, 'lampiao', 4); k = (i+1) % 6
    b.tubo([T_[i],U_[k]], [.0065]*2, FERRO, 'lampiao', 4); b.tubo([T_[k],U_[i]], [.0065]*2, FERRO, 'lampiao', 4)

# ---------- Rosto triste e cabelo ----------
H = Volume((-.16,1.52,-.16), (.16,1.95,.26), .0075); e, c = H.elipse, H.capsula
H.junta(e((0,1.795,.035),(.092,.108,.112)), .02).junta(e((0,1.725,.078),(.066,.09,.07)), .04).junta(c((0,1.62,.02),(0,1.7,.03),.042,.045), .03)
H.junta(c((0,1.785,.142),(0,1.735,.168),.0105,.0145), .014).junta(e((.0115,1.728,.156),(.01,.009,.012),'s'), .008)
H.junta(c((.012,1.822,.135),(.07,1.797,.112),.011,.011,'s'), .016).junta(e((.048,1.738,.112),(.024,.02,.022),'s'), .02)
H.corta(e((.037,1.782,.15),(.024,.016,.024),'s'), .01).corta(e((.05,1.7,.115),(.016,.03,.018),'s'), .02).junta(e((0,1.688,.142),(.022,.009,.014)), .008).junta(e((0,1.65,.118),(.022,.018,.022)), .015)
H.corta(e((0,1.6885,.158),(.017,.0025,.01)), .003)
v, f = H.malha(900, 1)
def cor_rosto(p, n):
    x, y, z = np.abs(p[:,0]), p[:,1], p[:,2]; r = mistura(PELE2, PELE, suave(n[:,2]+.4*n[:,1], -.3, .7)[:,None])
    r = mistura(r, rgb(0x474a78), (.85*suave(np.hypot((x-.037)*.9, y-1.78), .036, .016)*(z > .08))[:,None])
    r = mistura(r, rgb(0x3b4672), (.95*(np.hypot(x*.55, (y-1.688)*1.4) < .013)*(z > .12))[:,None]); return mistura(r, CABELO2*.7, (suave(y, 1.85, 1.88)*.9)[:,None])
b.poe(v, f, b.pinta(v, f, cor_rosto, .7, 4), 'cabeca')
for s in (-1, 1):
    q = A(s*.037,1.779,.129); d = uni(A(s*.3,.05,1)); b.esfera(q, (.0185,.0125,.012), rgb(0x59c4ff), 'cabeca', 8, luz=True, frente=d); b.esfera(q+d*.006, (.0085,.0085,.008), rgb(0xf0fcff), 'cabeca', 6, luz=True, frente=d)
    b.tubo([(s*.012,1.829,.146),(s*.04,1.82,.143),(s*.072,1.797,.12)], [.005,.007,.003], CABELO2*.65, 'cabeca', 4)    # sobrancelha caída para fora
    for x0, z0, L, r, on in ((.052,.118,.36,.021,.03),(.078,.085,.44,.025,-.03),(.03,.13,.2,.014,.05)):
        P = [A(s*(x0*.5),1.885,z0-.01), A(s*(x0+.03),1.83,z0+.02), A(s*(x0+.035),1.74,z0+.03), A(s*(x0+.03+on),1.83-L*.62,z0+.06), A(s*(x0+.055),1.83-L*.85,z0+.085), A(s*(x0+.02+on),1.83-L,z0+.075)]
        w = b.fixo('cabeca',6)*np.array([1,1,1,.6,.3,.1])[:,None]+b.fixo('torso',6)*np.array([0,0,0,.4,.7,.9])[:,None]; b.tubo(P, [r*.7,r,r*1.05,r*.9,r*.6,.002], np.array([mistura(CABELO2, CABELO, t) for t in (.1,.6,.9,.7,.9,1)]), w, 5, achata=.6)

# ---------- Capuz fundo com neve no alto e pingentes na beira ----------
nu, nv = 21, 8; TH = np.radians(np.linspace(-150,150,nu)); P = np.zeros((nv,nu,3)); D = np.zeros_like(P)
FORMA = ((.19,1.0,0,0),(.125,1.05,.012,-.0),(.05,1.06,.012,-.01),(-.04,1.04,.004,-.03),(-.12,.93,-.012,-.05),(-.185,.72,-.03,-.06),(-.235,.42,-.05,-.05),(-.275,.12,-.075,-.02))
for i, (z0, esc, sobe, desce) in enumerate(FORMA):
    k = i/(nv-1)
    for j, t in enumerate(TH):
        ab = abs(t)/TH[-1]; larg = .152+.085*ab**2.2*(1-.6*k)
        x = larg*np.sin(t)*esc if ab < .72 else np.sign(t)*(.1+.075*ab)*esc*(1-.1*k)+np.sign(t)*.05*(1-k)
        y = 1.775+.188*np.cos(t)*esc+sobe+(desce-.03)*suave(ab,.5,1)+.05*np.exp(-(t/.5)**2)*(1-k); z = z0-.075*ab*(1-k)+.016*np.cos(5*t)*(1-k)
        P[i,j] = (x, y, z); D[i,j] = uni(A(np.sin(t),np.cos(t)+.15,-1.1*k**1.5))
pano(P, D, lambda i, j: mistura(MANTO2, MANTO, .25+.55*sorte.random()+.2*(i < 3)), 'cabeca', .02)
geada(P[:, 5:-5], D[:, 5:-5], 0, ['cabeca'], 20, .036)
borda_neve(P[0], D[0], .03, ['cabeca'], 2, (.05,.12))
for j in (0, 2, nu-3, nu-1): gelo(P[0,j]-A(0,.0,0), .1+.05*sorte.random(), .022, b.fixo('cabeca',1))

# ---------- Redemoinho de neve no lugar das pernas ----------
T_ = np.linspace(0,1,15); eixo = lambda t: A(.035*np.sin(5*t), .8-.79*t, .035*np.cos(5*t))
b.tubo([eixo(t) for t in T_], [.1*(1-t)**.8+.004 for t in T_], np.array([mistura(NEVE3, NEVE2, .3+.4*t) for t in T_]), 'vento', 7)
for fase, r0, esp in ((0,.085,.085),(2.1,.08,.075),(4.2,.085,.08)):
    P = [eixo(t)+A(np.cos(fase+t*6.2),0,np.sin(fase+t*6.2))*(r0*(1-t)**.8+.03*np.sin(np.pi*t)) for t in T_]
    b.tubo(P, [esp*(1-t)**.7*(1+.18*np.sin(7*t+fase))+.003 for t in T_], np.array([mistura(NEVE3, NEVE, .3+.7*abs(np.sin(4*t+fase))) for t in T_]), 'vento', 6, achata=.7)
for i in range(16): a = sorte.uniform(0,6.28); y = sorte.uniform(.08,.62); r = .1+.16*sorte.random()+.1*y; b.esfera((r*np.cos(a),y,r*np.sin(a)), sorte.uniform(.008,.02), NEVE, 'vento', 5)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/espirito', [('frente',(0,1.1,9),(0,1.0,0),2.25),('lado',(9,1.1,0),(0,1.0,0),2.25),('costas',(0,1.1,-9),(0,1.0,0),2.25),('rosto',(2.4,1.5,4),(0,1.68,.05),.85),('jogo',(3,7,6),(0,1.0,0),2.3),('perto',(-1.5,1.6,4),(0,1.45,0),1.2)])
    folha(sys.argv[-1]+'/espirito', ['frente','lado','costas','rosto','jogo','perto'])
