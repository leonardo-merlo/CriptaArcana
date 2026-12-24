"""O Afogado. Referência: docs/referencias/o-afogado-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P afogado.py [-- fotos PASTA]

Em pé, braços soltos ao lado do corpo. O croque aponta para a frente (z) a partir da mão direita dele (A, x negativo).
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni

BX = .39
JUNTAS = espelha({'bacia': (None,0,.86,0), 'torso': ('bacia',0,.98,0), 'cabeca': ('torso',0,1.55,.06), 'queixo': ('cabeca',0,1.64,.1)},
                 {'braco': ('torso',BX,1.42,0), 'ante': ('braco',BX,1.04,0), 'mao': ('ante',BX,.67,0),
                  'coxa': ('bacia',.16,.84,0), 'canela': ('coxa',.16,.46,0), 'pe': ('canela',.16,.09,0)})
N = list(JUNTAS); LADOS = ((-1,'A'),(1,'B'))
R0 = {'bacia':.2,'torso':.24,'cabeca':.15,'queixo':.05,'braco':.08,'ante':.065,'mao':.06,'coxa':.12,'canela':.07,'pe':.06}
RAIOS = {n: R0[n.rstrip('AB') if n[-1] in 'AB' else n] for n in N}
PONTAS = {'cabeca': (0,1.9,.05), **{'mao'+l: (s*BX,.45,0) for s, l in LADOS}, **{'pe'+l: (s*.17,.04,.2) for s, l in LADOS}}
b = Bicho(JUNTAS, RAIOS, PONTAS); sorte = np.random.default_rng(5)
PELE, PELE2, PELE3 = rgb(0x92957f), rgb(0x5c5f51), rgb(0xb3b59d)
COLETE, COLETE2, CALCA, CALCA2 = rgb(0x84352f), rgb(0x532224), rgb(0x5c4f5b), rgb(0x3b333d)
CORDA, ALGA, ALGA2 = rgb(0x927248), rgb(0x676d30), rgb(0x3f4a26)
CRACA, CONCHA, MADEIRA, FERRUGEM = rgb(0xb18c68), rgb(0xcf9a8b), rgb(0x674231), rgb(0x8b4a30)

def pele(p, n):
    r = mistura(PELE2, PELE, suave(n[:,1]+.5*n[:,2], -.8, .6)[:,None])
    return mistura(r, PELE3, (suave(n[:,1], .5, .95)*.6)[:,None])

# ---------- Tronco inchado ----------
V = Volume((-.5,.7,-.36), (.5,1.72,.46), .0145); e, c = V.elipse, V.capsula
V.junta(e((0,1.27,-.01),(.285,.24,.185)), .05).junta(e((0,1.04,.1),(.235,.185,.215)), .06).junta(e((0,.9,0),(.22,.14,.16)), .08)
V.junta(c((.08,1.45,-.02),(.32,1.41,-.01),.085,.085,'s'), .06).junta(c((0,1.4,0),(0,1.6,.06),.1,.078), .05)
V.junta(e((.12,1.32,.13),(.12,.08,.07),'s'), .04).corta(c((0,1.44,.15),(0,1.24,.2),.018,.012), .03).corta(e((0,1.0,.325),(.014,.02,.03)), .012)
v, f = V.malha(700, 1); tronco = ['bacia','torso','cabeca']
b.arvore('torso', v, f)
def cor_torso(p, n):
    r = pele(p, n); ferida = suave(np.hypot(p[:,0]-.05, p[:,1]-.965), .075, .03)*(p[:,2] > .2)
    return mistura(r, rgb(0x8c4a44), (.75*ferida)[:,None])
b.poe(v, f, b.pinta(v, f, cor_torso, 1.), b.pesos(v, tronco))

# ---------- Braços compridos ----------
V = Volume((-.56,.58,-.16), (.56,1.56,.16), .0125); c, e = V.capsula, V.elipse
V.junta(e((BX-.045,1.4,0),(.098,.085,.088),'s'), .03).junta(c((BX-.012,1.375,0),(BX,1.06,0),.06,.041,'s'), .05).junta(e((BX,1.25,.022),(.048,.11,.052),'s'), .03)
V.junta(c((BX,1.05,-.005),(BX,.69,0),.052,.036,'s'), .03).junta(e((BX+.006,.94,.008),(.054,.11,.052),'s'), .035).junta(e((BX,1.05,-.035),(.03,.035,.03),'s'), .02)
v, f = V.malha(760, 1); b.poe(v, f, b.pinta(v, f, pele, 1.1, 2), b.pesos(v, [n for n in N if n[:-1] in ('braco','ante','mao')]))
# Mão esquerda aberta, em garra.
V = Volume((.24,.34,-.2), (.54,.74,.24), .0085); c, e = V.capsula, V.elipse
V.junta(c((BX,.7,0),(BX,.64,.005),.038,.042), .02).junta(e((BX-.005,.58,.01),(.036,.075,.07)), .025)
for i, L in enumerate((.9,1.05,1.,.8)):
    z = .062-.042*i; a = (BX-.004,.53,z+.008); m = (BX+.012,.53-.075*L,z*1.35+.02); q = (BX-.028,.53-.145*L,z*1.45+.032); u = (BX-.052,.53-.175*L,z*1.45+.03)
    V.junta(c(a,m,.019,.0175), .008).junta(c(m,q,.0185,.015), .005).junta(c(q,u,.015,.007), .004)
V.junta(c((BX-.01,.6,.06),(BX-.03,.53,.115),.022,.019), .012).junta(c((BX-.03,.53,.115),(BX-.055,.475,.125),.018,.009), .005)
v, f = V.malha(480, 1); b.poe(v, f, b.pinta(v, f, pele, 1., 3), 'maoB')
# Mão direita fechada no croque. O cabo passa por (-BX, PY, z).
PY = .6
V = Volume((-.54,.46,-.16), (-.26,.76,.16), .0085); c, e = V.capsula, V.elipse
V.junta(c((-BX,.72,0),(-BX,.67,0),.037,.043), .02).junta(e((-BX-.03,.615,0),(.04,.062,.085)), .02)
for i in range(4):
    z = -.063+.042*i; P = [(-BX+.062*np.cos(a),PY+.058*np.sin(a),z) for a in np.radians((165,225,290,350,395))]
    for p, q in zip(P, P[1:]): V.junta(c(p,q,.021,.02), .005)
V.junta(c((-BX-.01,.655,.075),(-BX+.05,.64,.075),.022,.019), .01).junta(c((-BX+.05,.64,.075),(-BX+.062,.59,.05),.019,.015), .006)
v, f = V.malha(420, 1); b.poe(v, f, b.pinta(v, f, pele, 1., 4), 'maoA')

# ---------- Calça, canelas e pés ----------
V = Volume((-.36,.34,-.27), (.36,1.03,.27), .0145); c, e = V.capsula, V.elipse
V.junta(e((0,.9,0),(.235,.12,.18)), .04).junta(c((.12,.84,0),(.165,.58,.01),.142,.118,'s'), .045).junta(c((.165,.6,.01),(.165,.4,0),.12,.112,'s'), .03)
V.junta(c((.03,.7,.13),(.25,.62,.1),.02,.016,'s'), .03).junta(c((.07,.53,.11),(.25,.49,.08),.018,.014,'s'), .03)
v, f = V.malha(720, 1); pernas = ['bacia','coxaA','coxaB','canelaA','canelaB']
b.arvore('calca', v, f)
def cor_calca(p, n): return mistura(mistura(CALCA2, CALCA, suave(p[:,1]+.1*n[:,1], .4, .85)[:,None]), rgb(0x6a4c38), (.45*suave(np.sin(9*p[:,1]+7*p[:,0]), .4, .9))[:,None])
b.poe(v, f, b.pinta(v, f, cor_calca, 1.4, 5), b.pesos(v, pernas))
V = Volume((-.32,-.02,-.14), (.32,.56,.34), .0115); c, e = V.capsula, V.elipse
V.junta(c((.16,.5,0),(.16,.1,-.005),.066,.045,'s'), .03).junta(e((.165,.31,-.03),(.06,.12,.06),'s'), .04)
V.junta(e((.16,.055,-.045),(.05,.05,.055),'s'), .03).junta(c((.16,.085,.0),(.18,.045,.15),.056,.045,'s'), .03)
for i in range(5): V.junta(c((.13+.026*i,.036,.16-.012*abs(i-1)),(.127+.031*i,.022,.25-.018*i-.01*(i==0)),.021 if i else .027,.016 if i else .022,'s'), .008)
V.corta(V.y+0*V.x+0*V.z-.0, .008)
v, f = V.malha(700, 1); b.poe(v, f, b.pinta(v, f, pele, 1., 6), b.pesos(v, ['canelaA','canelaB','peA','peB']))

# ---------- Panos com espessura ----------
def pano(P, Nn, cor, peso, esp=.016, tem=None, fecha=False):
    """Folha em grade com frente, verso e borda. tem(i, j) diz se a célula existe."""
    nv, nu = P.shape[:2]; k = nv*nu; fora = P+Nn*esp/2; dentro = P-Nn*esp/2
    v = np.concatenate([fora.reshape(-1,3), dentro.reshape(-1,3)]); ix = lambda i, j: i*nu+j % nu; cel = [(i,j) for i in range(nv-1) for j in range(nu if fecha else nu-1) if tem is None or tem(i,j)]
    S = set(cel); f, cr = [], []
    for i, j in cel:
        q = [ix(i,j), ix(i,j+1), ix(i+1,j+1), ix(i+1,j)]
        if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@Nn.reshape(-1,3)[q[0]] < 0: q = q[::-1]
        t = cor(i, j); f += [tuple(q), tuple(x+k for x in q[::-1])]; cr += [t, t*.5]
        for (di, dj), par in {(-1,0): (ix(i,j),ix(i,j+1)), (1,0): (ix(i+1,j),ix(i+1,j+1)), (0,-1): (ix(i,j),ix(i+1,j)), (0,1): (ix(i,j+1),ix(i+1,j+1))}.items():
            viz = (i+di, (j+dj) % nu if fecha else j+dj)
            if viz in S: continue
            a, d = par; o = q.index(a); r = (a, d) if q[(o+1) % 4] == d else (d, a); f.append((r[1], r[0], r[0]+k, r[1]+k)); cr.append(t*1.25)
    usados = sorted({x for q in f for x in q}); m = {x: i for i, x in enumerate(usados)}
    w = np.concatenate([peso, peso]) if not isinstance(peso, str) else peso
    b.poe(v[usados], [tuple(m[x] for x in q) for q in f], cr, w if isinstance(w, str) else w[usados])
# Colete aberto na frente, rasgado na barra, com furos nas costas.
nu, alt = 27, (1.53,1.45,1.33,1.18,1.03,.9,.79); angs = np.radians(np.linspace(27, 333, nu)); P = np.zeros((len(alt),nu,3)); Q = np.zeros_like(P)
barra = np.array([(-.1,.03,-.05,.05)[j % 4]+sorte.normal(0,.02) for j in range(nu)])
for i, y in enumerate(alt):
    for j, a in enumerate(angs):
        a2 = a+(.16 if a < np.pi else -.16)*(1-abs(a-np.pi)/np.pi*1.0)*0+(np.radians((8,0,2,6,3,-3,-6)[i])*(1 if a < np.pi else -1)*suave(abs(a-np.pi), 1.8, 2.7)); yy = y+(barra[j] if i == 6 else barra[j]*.3 if i == 5 else 0)
        d = A(np.sin(a2),0,np.cos(a2)); q, n = b.raio('torso', (d[0]*2,max(yy,.86),d[2]*2), -d)
        if q is None: q, n = d*A(.1,0,.1)+A(0,yy,.03), d
        solto = .022+.05*suave(y, 1.15, .8)+.012*np.sin(3*j)*suave(y, 1.3, .9); q = A(*q); q[1] = yy; n = uni(A(n[0],n[1]*.4,n[2])); P[i,j] = q+uni(A(d[0],.0,d[2]))*solto; Q[i,j] = n
furos = {(3,15),(4,11),(4,12),(5,17),(5,3),(5,22),(2,10)}
b_w = b.pesos(P.reshape(-1,3), ['bacia','torso'])
pano(P, Q, lambda i, j: mistura(COLETE, COLETE2, .3*sorte.random()+(.35 if i > 3 else 0)+.12*(j % 2)), b_w, .018, lambda i, j: (i,j) not in furos)
# Barra rasgada da calça, uma perna mais curta.
for s, l in LADOS:
    m = 11; P = np.zeros((3,m,3)); Q = np.zeros_like(P); dente = [(-.075,.045)[j % 2]+sorte.normal(0,.018) for j in range(m)]
    for i, (y, r) in enumerate(((.47,.122),(.38,.137),(.31,.15))):
        for j in range(m): a = 2*np.pi*j/m; d = A(np.sin(a),0,np.cos(a)); P[i,j] = A(s*.165,y+(dente[j] if i == 2 else 0)+(.03 if s < 0 else 0),0)+d*r; Q[i,j] = d
    pano(P, Q, lambda i, j: mistura(CALCA, CALCA2, .25+.5*sorte.random()), b.pesos(P.reshape(-1,3), ['coxa'+l,'canela'+l]), .014, None, True)
# Remendos costurados na calça.
for x, y in ((.17,.6),(-.1,.72)):
    q, n = b.raio('calca', (x,y,1), (0,0,-1)); w0 = b.pesos(q, pernas)
    for t in (-.03,0,.03): b.tubo([q+n*.008+A(t-.012,.02,0),q+n*.008+A(t+.012,-.02,0)], [.006,.006], CORDA, np.repeat(w0,2,0), 3)
    b.tubo([q+n*.006+A(-.05,-.004,0),q+n*.006+A(.05,.004,0)], [.006,.006], CORDA*.8, np.repeat(w0,2,0), 3)

# ---------- Corda na cintura, nó e argola ----------
def corda(P, r, peso, n=5, cor=CORDA):
    P = np.asarray(P, float); k = len(P); b.tubo(P, [r*(1.14 if i % 2 else .86) for i in range(k)], np.array([cor*(1.12 if i % 2 else .7) for i in range(k)]), peso, n)
for y0, inc, r in ((.925,.02,.0),(.885,-.018,.008)):
    P = []
    for a in np.linspace(0, 2*np.pi, 27):
        d = A(np.sin(a),0,np.cos(a)); q = A(0,y0+inc*np.sin(a+.6),0)+d*A(.285+r,0,.262+r if np.cos(a) > 0 else .235+r); P.append(q)
    corda(P, .024, 'bacia')
corda([A(-.05,.93,.27),A(.0,.9,.305),A(.05,.93,.3),A(.02,.965,.3),A(-.03,.93,.31),A(-.02,.88,.3),A(.04,.87,.295)], .027, 'bacia')
corda([A(.03,.9,.29),A(.1,.86,.29),A(.13,.78,.27),A(.12,.71,.25)], .02, 'bacia')
b.elo((-.01,.79,.305), (0,1,.0), (1,0,.15), .062, .055, .0125, rgb(0x8a7f86), 'bacia', 9, 4)
for x, L in ((.06,.24),(-.13,.16)):                       # tiras de alga no cinto
    b.tubo([(x,.9,.255),(x+.01,.9-L*.5,.235),(x-.01,.9-L,.21)], [.03,.034,.008], ALGA2, 'bacia', 4, achata=.35, cima=(0,0,1))
b.tubo([(.04,.9,-.235),(.05,.77,-.225),(.02,.62,-.2)], [.032,.036,.008], ALGA2, 'bacia', 4, achata=.35, cima=(0,0,1))

# ---------- Cabeça ----------
# Lamento: testa franzida para cima no meio, pálpebra caída, bochecha funda, boca comprida aberta.
H = Volume((-.22,1.44,-.2), (.22,1.99,.36), .0085); e, c = H.elipse, H.capsula
H.junta(e((0,1.8,.035),(.126,.145,.155)), .02).junta(e((0,1.71,.11),(.094,.13,.105)), .05).junta(c((.09,1.71,.08),(.07,1.585,.075),.042,.036,'s'), .04)
H.junta(c((0,1.785,.195),(0,1.7,.25),.017,.024), .018).junta(e((.019,1.69,.232),(.016,.015,.02),'s'), .01)        # nariz comprido
H.junta(c((.018,1.83,.185),(.105,1.782,.145),.017,.02,'s'), .02).junta(c((.045,1.722,.195),(.098,1.735,.12),.02,.026,'s'), .03)  # sobrancelha caída para fora e maçã
H.corta(e((.052,1.768,.208),(.034,.026,.034),'s'), .014).corta(e((.088,1.655,.15),(.024,.05,.035),'s'), .035)      # órbita e bochecha funda
H.corta(e((0,1.595,.205),(.043,.062,.07)), .012)                                                                    # boca
H.junta(e((.13,1.73,.02),(.016,.045,.03),'s'), .012)
v, f = H.malha(1350, 1)
def cor_cabeca(p, n):
    x, y, z = p[:,0], p[:,1], p[:,2]; r = pele(p, n)
    r = mistura(r, rgb(0x66586a), (.6*suave(np.hypot(np.abs(x)-.052, (y-1.758)*1.1), .055, .025)*(z > .12))[:,None])
    r = mistura(r, PELE2*.85, (.6*suave(np.hypot(np.abs(x)-.085, (y-1.655)*.7), .05, .02)*(z > .06))[:,None])
    couro = suave(y-.55*z, 1.755, 1.8)*suave(y, 1.72, 1.78); r = mistura(r, ALGA2*1.15, (.85*couro)[:,None])   # couro cabeludo coberto de limo
    return mistura(r, rgb(0x2c1216), (suave(np.hypot(x/.047, (y-1.595)/.068), 1.05, .85)*(z > .1))[:,None])
b.arvore('cabeca', v, f); b.poe(v, f, b.pinta(v, f, cor_cabeca, .7, 7), 'cabeca')
b.esfera((-.052,1.764,.188), .028, rgb(0xdfeee6), 'cabeca', 8, luz=True, frente=(-.15,.1,1))
# Pálpebra pesada, que desce para fora, e olheira.
b.tubo([(-.02,1.79,.214),(-.045,1.788,.224),(-.073,1.77,.206),(-.092,1.748,.175)], [.007,.0165,.0165,.006], PELE*.85, 'cabeca', 5, cima=(0,0,1))
b.tubo([(-.022,1.75,.212),(-.047,1.738,.217),(-.075,1.74,.195),(-.092,1.748,.175)], [.004,.0085,.0085,.004], rgb(0x7a6670), 'cabeca', 4, cima=(0,0,1))
LABIO = rgb(0x7c675a)
b.tubo([(-.05,1.592,.2),(-.041,1.635,.226),(-.018,1.66,.241),(.018,1.66,.241),(.041,1.635,.226),(.05,1.592,.2)], [.005,.008,.0095,.0095,.008,.005], LABIO, 'cabeca', 5, cima=(0,0,1))
for s in (-1, 1): b.tubo([(s*.034,1.7,.222),(s*.056,1.66,.212),(s*.066,1.61,.188)], [.004,.0075,.004], PELE2*.95, 'cabeca', 4, cima=(0,0,1))   # sulco da bochecha
# Queixo caído, preso às bochechas.
Q0 = Volume((-.14,1.42,-.02), (.14,1.72,.32), .0085); e, c = Q0.elipse, Q0.capsula
Q0.junta(c((.074,1.66,.07),(.036,1.525,.185),.034,.032,'s'), .025).junta(e((0,1.51,.19),(.05,.042,.047)), .03).corta(e((0,1.595,.2),(.039,.06,.085)), .012)
v, f = Q0.malha(380, 1)
b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(pele(p, n), rgb(0x4a2226), (suave(np.hypot(p[:,0]/.042, (p[:,1]-1.595)/.066), 1.08, .9)*(p[:,2] > .09))[:,None]), .7, 8), 'queixo')
b.tubo([(-.048,1.588,.2),(-.036,1.553,.222),(-.014,1.537,.234),(.014,1.537,.234),(.036,1.553,.222),(.048,1.588,.2)], [.005,.008,.0115,.0115,.008,.005], LABIO*1.05, 'queixo', 5, cima=(0,0,1))
b.tubo([(0,1.56,.11),(0,1.565,.16),(0,1.558,.195)], [.022,.025,.01], rgb(0x7c3f47), 'queixo', 5, achata=.45)
for x, L, j, y, k in ((-.022,.016,'cabeca',1.652,-1),(.006,.019,'cabeca',1.656,-1),(-.014,.015,'queixo',1.545,1),(.02,.017,'queixo',1.547,1)):
    b.tubo([(x,y,.222),(x,y+k*L,.222)], [.0085,.007], rgb(0xb8a56c), j, 4)
b.tubo([(-.014,1.53,.24),(-.017,1.47,.244),(-.015,1.43,.244)], [.004,.003,.008], rgb(0xbfe0da), 'queixo', 4)

# Cracas sobre o olho esquerdo e a têmpora.
for x, y, r in ((.052,1.77,.033),(.085,1.75,.028),(.08,1.805,.031),(.038,1.823,.025),(.108,1.785,.026),(.102,1.715,.022),(.065,1.85,.023),(.112,1.825,.021),(.02,1.795,.018),(.088,1.685,.016)):
    q, n = b.raio('cabeca', (x,y,.6), (0,0,-1))
    if q is None or q[2] < 0: q, n = b.perto('cabeca', (x*1.2,y,.12))
    n = uni(n+A(.25,.05,.6)); L = r*1.15; tom = CRACA*(.88+.25*sorte.random())
    b.tubo([q-n*.012,q+n*L*.5,q+n*L,q+n*L*.98], [r,r*.92,r*.68,r*.4], np.array([tom*.62,tom,tom*1.12,tom*.9]), 'cabeca', 7)
    b.tubo([q+n*L*.9,q+n*(L+.002)], [r*.42,r*.42], rgb(0x4a2c26), 'cabeca', 6)

# Algas no lugar do cabelo: mechas finas, onduladas, cada uma com seu tamanho.
def alga(P, w, cor):
    P = np.asarray(P, float); k = len(P); b.tubo(P, [w*(.8,1.05,.9,1.,.75,.6,.18)[round(i*6/(k-1))] for i in range(k)], np.array([cor*(.75+.5*i/(k-1)) for i in range(k)]), 'cabeca', 3, achata=.42, cima=(.2,0,1))
for i in range(30):
    g = np.radians(-64-232*i/29+sorte.normal(0,3.5)); d = A(np.sin(g),0,np.cos(g)); nasce = sorte.uniform(.25,.95); fr = abs(np.cos(g/2+np.pi/2))
    topo, n0 = b.perto('cabeca', A(0,1.93,.03)+d*.13*nasce); lado, n1 = b.perto('cabeca', A(0,1.8,.03)+d*.2)
    L = sorte.choice((.12,.2,.28,.36,.46))+sorte.normal(0,.02); fase = sorte.uniform(0,6.28); t1 = A(-d[2],0,d[0]); P = [topo+n0*.004, (topo+lado)/2+(n0+n1)*.022, lado+n1*.014]
    for j in range(1, 5): P.append(lado+n1*.014+A(0,-L*j/4,0)+d*(.012*j+.014*np.sin(fase+j*1.5))+t1*(.026*np.sin(fase+j*1.9)))
    alga(P, sorte.uniform(.013,.021), mistura(ALGA, ALGA2, sorte.random()*.9))
for x, L, w0 in ((-.112,.24,.013),(-.02,.07,.011),(.03,.05,.011),(-.095,.3,.014)):
    q0, n0 = b.perto('cabeca', (x*.5,1.94,.1)); q1, n1 = b.perto('cabeca', (x,1.86,.25)); alga([q0+n0*.004,(q0+q1)/2+(n0+n1)*.012,q1+n1*.012]+[q1+n1*.02+A(x*.12*j+.012*np.sin(2*j),-L*j/4,.008*j-.02*(j > 2)) for j in range(1,5)], w0, ALGA)

# ---------- Rede com conchas no ombro esquerdo ----------
def rede(u, v):
    a = np.radians(12+190*u); t = v*4; I = lambda q: np.interp(t, range(5), q)
    return A(.12+I((.07,.37,.42,.41,.38))*np.sin(a), I((1.56,1.485,1.3,1.09,.86))+(.13 if u < .3 else 0)*v*(1-u/.3)+.0*u, I((.09,.2,.26,.285,.27))*np.cos(a)-.015)
def peso_rede(P): w = b.fixo('torso', len(P)); s = .4*suave(P[:,0], .3, .46)*suave(P[:,1], 1.52, 1.4); w[:, N.index('torso')] -= s; w[:, N.index('bracoB')] += s; return w
cu, cv = 5, 5; no = {(i,j): rede((i+.5*(j % 2))/cu, j/cv)+sorte.normal(0,.008,3) for j in range(cv+1) for i in range(cu+1-(j % 2))}
for (i,j), p in no.items():
    for q in ((i,j+1),(i-1 if j % 2 == 0 else i+1,j+1)):
        if q in no and not (j == cv-1 and sorte.random() < .3):
            o = no[q]; m = (p+o)/2-A(0,.008,0); X = np.array([p,p+(o-p)*.16,m,o+(p-o)*.16,o]); b.tubo(X, [.017]*5, np.array([CORDA*.8,CORDA*1.08,CORDA*.86,CORDA*1.08,CORDA*.8]), peso_rede(X), 4)
for p in no.values(): b.esfera(p, (.031,.027,.031), CORDA*sorte.uniform(1.,1.25), np.repeat(peso_rede(p[None]), 16, 0), 4, frente=uni(p-A(.12,p[1],-.02)))
corda([rede(u, 0)+A(0,.005,0) for u in np.linspace(-.06,1.06,11)], .027, 'torso')
def concha(o, d, r, cor):
    o = A(*o); d = uni(A(*d)); ba = uni(A(0,-1,0)-d*(-d[1])); la = np.cross(ba, d); k = 9; borda = []; meio = []
    for i in range(k):
        a = np.radians(-72+144*i/(k-1)); q = r*(1+.07*(i % 2)); borda.append(o+ba*np.cos(a)*q+la*np.sin(a)*q); meio.append(o+ba*np.cos(a)*q*.55+la*np.sin(a)*q*.55+d*r*(.36 if i % 2 else .28))
    v = np.array([o+d*r*.1]+meio+borda+[o-d*r*.1]); f, cr = [], []; n = 1+2*k
    for i in range(k-1): f += [(0,1+i,2+i),(1+i,1+k+i,2+k+i,2+i),(n,2+k+i,1+k+i)]; cr += [cor*.8,cor*(1.14 if i % 2 else .92),cor*.55]
    f += [(0,1+k,1),(0,k,2*k),(0,n,1+k),(0,2*k,n)]; cr += [cor*.7]*4
    if np.cross(v[f[0][1]]-v[0], v[f[0][2]]-v[0])@d < 0: f = [q[::-1] for q in f]
    b.poe(v, f, cr, peso_rede(v))
for u, t, r, tom in ((.1,.62,.088,1.),(.42,.74,.095,.95),(.72,.66,.09,1.05),(.95,.45,.078,.9)):
    o = rede(u, t); d = uni(o-A(.12,o[1],-.02)); concha(o+d*.014, d+A(0,.1,0), r, CONCHA*tom)

# ---------- Croque de barco ----------
P = [(-BX+.006*np.sin(4*z),PY+.006*np.cos(5*z),z) for z in (-.78,-.4,0,.35,.72,1.02)]
b.tubo(P, [.031,.034,.031,.034,.033,.034], np.array([MADEIRA*k for k in (.75,1.05,.85,1.1,.9,1.05)]), 'maoA', 6)
for z, k in ((-.6,.95),(.86,1.)): b.tubo([(-BX,PY,z-.05),(-BX,PY,z-.035),(-BX,PY,z+.035),(-BX,PY,z+.05)], [.042,.05*k,.05*k,.042], rgb(0x7b5a4c), 'maoA', 7); b.esfera((-BX+.046,PY+.01,z), .013, rgb(0xa98668), 'maoA', 5, frente=(1,0,0))
G = [(0,1.0,.036),(.01,1.12,.04),(.055,1.26,.05),(.05,1.41,.052),(-.045,1.52,.05),(-.175,1.53,.045),(-.27,1.44,.034),(-.29,1.33,.02),(-.265,1.26,.004)]
b.tubo([(-BX,PY+y,z) for y, z, _ in G], [r for *_, r in G], np.array([FERRUGEM*(.7+.16*(i % 3)+.03*i) for i in range(len(G))]), 'maoA', 6, achata=.62, cima=(1,0,0))

# Corpo mais alto e magro: estica pernas, tronco, pescoço e braços, sem deformar a cabeça.
DE, PARA = (-1,.09,.46,.84,.98,1.42,1.55,3), (-1,.09,.54,.98,1.12,1.6,1.745,3.195)
alto = lambda y: np.interp(y, DE, PARA)
so_cabeca = [N.index('cabeca'), N.index('queixo')]
for V_, _, _, W_ in b.camadas.values():
    for q, w0 in zip(V_, W_):
        if (w0[:, so_cabeca].sum(1) > .999).all(): q[:,1] += .195
        else: q[:,1] = alto(q[:,1]); q[:,0] *= .87
for n, (pai, x, y, z) in list(b.juntas.items()): b.juntas[n] = (pai, x, y+.195, z) if n == 'queixo' else (pai, x*.87, float(alto(y)), z)
b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/afogado', [('frente',(0,1.2,9),(0,1.12,0),2.5),('lado',(-9,1.2,.3),(0,1.12,.3),2.7),('costas',(0,1.4,-9),(0,1.12,0),2.5),('rosto',(-1.3,1.7,4),(0,1.86,.1),.75),('jogo',(3.5,5,6),(0,.95,.2),2.5),('outro',(9,1.3,2),(0,1.0,.3),2.6)])
    folha(sys.argv[-1]+'/afogado', ['frente','lado','costas','rosto','jogo','outro'])
