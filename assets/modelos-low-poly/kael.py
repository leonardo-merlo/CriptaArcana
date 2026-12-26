"""Kael, elementalista da prancha docs/referencias/kael-v1.png. Blender 4.2.

Cabeça esculpida só para ele. Nomes e pontos de giro seguem docs/guia-blender-personagens.md.
Pena e sobrancelha erguida no lado direito dele (-x). Frascos no quadril esquerdo (+x).
A metade de trás do casaco é a peça scarf, para balançar. A pena é a peça braid.
"""
import sys
from math import sin, cos, pi, tau, sqrt, exp
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *

OMBRO, CABECA, PERNA, QUADRIL = .295, 1.56, .132, .925
PELE, ROSADO, LABIO = rgb(0xA66C4A), rgb(0xAE5E40), rgb(0x8C463A)
CAB, CAB2 = 0x33262A, 0x46343A
ACAF, ACAF2, ACAF3, BORDA = 0xC6841C, 0xD8982A, 0xA86A14, 0xE6B45C
VERDE, VERDE2, COLETE, CALCA, CALCA2 = 0x267C78, 0x32948C, 0x3A3036, 0x41343A, 0x4E4046
COURO, COURO2, LINHO, OURO, LATAO = 0x4C342C, 0x664638, 0xD2BEA6, 0xC48C38, 0xE4AC40
PENA, PENA2 = 0x1C9C98, 0x38BEB4

# ---------------------------------------------------------------- cabeça
peca('head', (0, CABECA, 0))
rosto = Argila()
rosto.elipse((0, .235, -.005), (.126, .148, .148)).elipse((0, .12, .035), (.1, .1, .105), .05)
rosto.dois('capsula', (.092, .115, .01), (.03, .028, .112), .026, .02, k=.03)           # queixo fino e mandíbula de canto marcado
rosto.elipse((0, .022, .122), (.03, .024, .026), .022)
rosto.dois('elipse', (.05, .098, .092), (.036, .036, .038), .04)
rosto.dois('elipse', (.072, .14, .102), (.032, .02, .026), .035)                       # maçãs altas
rosto.dois('capsula', (.02, .212, .14), (.092, .214, .102), .017, .013, k=.022)       # testa
rosto.dois('elipse', (.052, .176, .154), (.035, .019, .022), .016, tira=True)         # órbitas
rosto.capsula((0, .205, .142), (0, .136, .176), .0115, .0155, .014)                    # nariz reto de base larga
rosto.elipse((0, .122, .178), (.019, .015, .017), .01)
rosto.dois('elipse', (.02, .117, .162), (.0125, .0105, .014), .008)
rosto.elipse((0, .073, .124), (.042, .028, .028), .025)
rosto.capsula((0, .07, -.02), (0, -.15, -.03), .058, .064, .03)
def cor_rosto(p):
    x, y, z = p; c = PELE*(.84 if y < .012 else 1.04)
    def mancha(cx, cy, cz, r, k):
        d = ((x-cx)/r[0])**2+((y-cy)/r[1])**2+((z-cz)/r[2])**2; return k*max(0, 1-d)
    for s in (-1, 1): c = c+(ROSADO*1.12-c)*mancha(s*.07, .13, .12, (.04, .03, .05), .5)
    c = c+(PELE*1.25-c)*mancha(0, .15, .18, (.012, .06, .03), .6)
    return c
rosto.malha((-.17, -.2, -.18), (.17, .41, .23), .005, 1700, cor_rosto, lambda p: 1 if p[2] > .07 and .02 < p[1] < .235 and abs(p[0]) < .1 else 0, alisa=2)
def rente(x, y, d=0): return np.array([x, y, rosto.frente(x, y)+d])
for s in (-1, 1):
    alto = .004 if s < 0 else 0     # o olho direito dele abre um pouco mais
    olho((s*.052, .173, .1125), .0335, 0xE8961C, (-.1, -.03), .48)
    # Pálpebra pesada, que cobre o alto da íris: olhar de quem apronta.
    mecha([(s*.021, .167, .14), (s*.037, .184+alto, .149), (s*.059, .187+alto, .145), (s*.086, .181, .12)], [.0045, .0115, .0115, .0045], [.004, .0075, .0075, .003], (0, .7, 1), PELE*.92, 5)
    mecha([(s*.021, .1625, .1425), (s*.037, .1735+alto, .153), (s*.059, .1755+alto, .1495), (s*.082, .1735, .127), (s*.095, .18, .108)], [.0018, .0034, .004, .0036, .0006], [.003, .004, .0045, .004, .001], (0, .3, 1), 0x1C1216, 6)
    mecha([(s*.023, .16, .14), (s*.046, .155, .146), (s*.068, .158, .138), (s*.084, .171, .12)], [.0018, .0042, .0042, .0018], [.002, .0045, .0045, .002], (0, -.4, 1), PELE*.84, 5)
    # Orelha.
    tubo(PELE*.95, [(s*.118, .12, -.01), (s*.138, .15, -.012), (s*.144, .185, -.018), (s*.128, .205, -.018)], [.012, .02, .021, .01], 6, 5, achata=.6)
# Sobrancelhas grossas. A direita dele sobe e tem o corte; a esquerda pesa sobre o olho.
mecha([rente(-.018, .2, .002), rente(-.038, .2155, .004), rente(-.056, .225, .004)], [.007, .0095, .0085], [.006, .008, .007], (0, .2, 1), CAB, 4)
mecha([rente(-.064, .2275, .003), rente(-.08, .2265, .003), rente(-.1, .213, 0)], [.0078, .0062, .001], [.0065, .005, .001], (0, .2, 1), CAB, 4)
mecha([rente(.016, .192, .003), rente(.042, .2015, .005), rente(.072, .208, .003), rente(.1, .2, 0)], [.0075, .0098, .0075, .001], [.0065, .008, .006, .001], (0, .2, 1), CAB, 5)
mecha([rente(-.057, .243, 0), rente(-.06, .226, .001), rente(-.063, .206, .001)], [.0008, .0022, .0008], [.001, .002, .001], (0, 0, 1), 0xB4705A, 4, secao=[(-1, 0), (0, 1), (1, 0)])
# Sorriso torto: o canto direito dele sobe.
C1, C2 = (-.043, .092), (.034, .072)
mecha([rente(*C1, -.001), rente(-.016, .0855, .003), rente(.004, .081, .0035), rente(*C2, -.001)], [.001, .0062, .0062, .001], [.001, .006, .006, .001], (0, .5, 1), LABIO, 6)
mecha([rente(-.038, .0865, -.001), rente(-.012, .0705, .003), rente(.012, .066, .003), rente(.031, .0705, -.001)], [.001, .0078, .0078, .001], [.001, .0078, .0078, .001], (0, -.3, 1), LABIO*1.12, 6)
mecha([rente(-.049, .0965, .0005), rente(-.028, .0835, .003), rente(0, .076, .006), rente(.022, .073, .004), rente(.037, .0735, .0005)], [.0008, .0018, .002, .0018, .0008], [.001, .002, .0025, .002, .001], (0, 0, 1), 0x2C1010, 7)
mecha([rente(-.057, .108, -.0005), rente(-.055, .096, .001), rente(-.05, .086, -.0005)], [.0006, .0018, .0006], [.0006, .0014, .0006], (0, 0, 1), PELE*.6, 4)      # covinha do riso
# Bigode fino e cavanhaque em ponta.
for s, y in ((-1, .098), (1, .09)): mecha([rente(s*.003, .0995, .001), rente(s*.022, y+.0005, .002), rente(s*.045, y-.004-(.0 if s < 0 else .006), 0)], [.0032, .0046, .0008], [.003, .004, .001], (0, .2, 1), CAB, 5)
mecha([rente(0, .052, .001), rente(0, .035, .004), (0, .005, .158), (.002, -.034, .158)], [.007, .026, .023, .002], [.005, .012, .018, .003], (0, 0, 1), CAB, 6)
for s in (-1, 1): mecha([rente(s*.036, .05, 0), rente(s*.032, .034, .004), (s*.021, .006, .146), (s*.008, -.02, .15)], [.003, .012, .013, .002], [.003, .009, .012, .003], (s*.5, 0, 1), CAB2, 5)

# Cabelo: casca e dreads curtos com anéis de latão.
casca = Argila().elipse((0, .27, -.034), (.14, .125, .142)).elipse((0, .3, .03), (.112, .062, .108), .03).elipse((0, .16, -.08), (.115, .1, .075), .05)
casca.malha((-.2, .02, -.24), (.2, .42, .17), .013, 220, CAB)
def dread(a, y0, comp, abre=.03, r=.0205, anel=True):
    p = np.array([.136*sin(a), y0, -.02+.138*cos(a)]); f = np.array([sin(a), 0, cos(a)]); P = [p, p+f*abre*.7+(0, -comp*.45, 0), p+f*abre+(0, -comp, 0)]
    C = curva(P, 6)
    for i in range(5):      # gomos torcidos
        a_, b_ = C[i], C[i+1]; e = (b_-a_)*.12; k = r*(1.05-.07*i)
        tubo((CAB, CAB2)[i % 2], [a_-e, (a_+b_)/2, b_+e], [k*.78, k*1.1, k*.8], 5, 3)
    if anel: tubo(LATAO, [C[4]-(C[5]-C[4])*.25, C[5]-(C[5]-C[4])*.3], [r*1.12, r*1.18], 7, 2)
# Poucos e grossos, cada um caindo para um lado: não podem virar cortina.
for a, y0, c, o, q, n in ((.72, .29, .2, .05, .023, 1), (1.05, .27, .27, .085, .027, 1), (1.42, .27, .17, .045, .026, 0), (1.8, .25, .24, .085, .028, 1), (2.25, .24, .15, .04, .027, 0), (2.7, .23, .2, .06, .028, 1),
        (-.8, .3, .24, .075, .026, 1), (-1.16, .28, .16, .04, .024, 0), (-1.5, .27, .26, .09, .028, 1), (-1.95, .25, .18, .05, .027, 1), (-2.4, .24, .22, .075, .028, 0), (-2.95, .23, .15, .035, .027, 0)):
    dread(a, y0, c, o, q, n)

# Chapéu de aba larga, com o lado esquerdo e a frente erguidos para o rosto aparecer de cima.
CX, CZ = -.32, .17
def chapeu(p):
    x, y, z = p; y, z = y*cos(CX)-z*sin(CX), y*sin(CX)+z*cos(CX); x, y = x*cos(CZ)-y*sin(CZ), x*sin(CZ)+y*cos(CZ)
    return np.array([x-.004, y+.277, z-.03])
def aba(a, t):
    R = .425*(1+.035*sin(a*3+.6)+.02*sin(a*5)); r = .15+(R-.15)*t
    y = .012-.05*t+.05*t*t*cos(2*a+.5)+.035*t**2*max(0, sin(a))+.018*t*sin(a*4+1)
    return r*sin(a), y, r*cos(a)
n = 22; V, F, K = [], [], []; niv = [(0, .016), (.5, .013), (.9, .012), (1, .006), (1, -.008), (.93, -.013), (.5, -.013), (0, -.012)]
for t, d in niv:
    for i in range(n): x, y, z = aba(tau*i/n, t); V.append(chapeu((x, y+d, z)))
cores = [rgb(ACAF2), rgb(ACAF), rgb(BORDA)*1.05, rgb(BORDA)*.8, rgb(BORDA)*.7, rgb(VERDE), rgb(VERDE)*.8]
for k in range(len(niv)-1):
    for i in range(n):
        j = (i+1) % n; q = (k*n+i, k*n+j, k*n+n+j, k*n+n+i); c = np.clip(cores[k]*(1+.08*sin(i*2.7+k)), 0, 1)
        for t in ((0, 1, 2), (0, 2, 3)) if (i+k) % 2 else ((0, 1, 3), (1, 2, 3)): F.append(tuple(q[u] for u in t)); K.append(np.clip(c*(1+.05*(t[1]-1.5)), 0, 1))
m = (len(niv)-1)*n
for i in range(n): j = (i+1) % n; F.append((m+i, m+j, j, i)); K.append(rgb(VERDE)*.6)
junta(V, F, K)
friso(BORDA, [chapeu(np.array(aba(tau*i/n, .985))+(0, .008, 0)) for i in range(n)], [chapeu((sin(tau*i/n), .8, cos(tau*i/n)))-chapeu((0, 0, 0)) for i in range(n)], .03, .011)
# Copa amassada, com a ponta dobrada para trás.
P = [chapeu(p) for p in ((0, -.005, 0), (0, .08, -.003), (.004, .17, -.015), (0, .245, -.055), (-.02, .27, -.135), (-.045, .215, -.215), (-.055, .14, -.25), (-.03, .1, -.31))]
C = curva(P, 13); R = np.interp(np.linspace(0, 1, 13), np.linspace(0, 1, 8), [.178, .163, .134, .1, .074, .056, .036, .003]); T = np.gradient(C, axis=0); V, F, K = [], [], []; k = 10
for i, (c, r, t) in enumerate(zip(C, R, T)):
    t = t/np.linalg.norm(t); l = np.array([1., 0, 0]); l -= t*(l@t); l /= np.linalg.norm(l); q = np.cross(l, t)
    for j in range(k): a = tau*(j+.5*(i % 2))/k; V.append(c+(l*cos(a)+q*sin(a))*r*(1+(.09*sin(j*2.3+i*2.1) if i > 2 else 0)))
for i in range(12):
    for j in range(k):
        h = (j+1) % k; a, b, c, d = i*k+j, i*k+h, i*k+k+h, i*k+k+j
        for t in (((a, b, d), (b, c, d)) if i % 2 == 0 else ((a, b, c), (a, c, d))): F.append(t); K.append(np.clip(rgb((ACAF, ACAF2)[(i+j) % 2])*(1+.08*sin(i*3+j*1.7+t[1])), 0, 1))
F += [tuple(range(k-1, -1, -1)), tuple(range(12*k, 13*k))]; K += [rgb(ACAF3)]*2; junta(V, F, K)
cinta(COURO, .016, (.172, .172), .068, .013, 16, m=chapeu); cinta(COURO2, .07, (.176, .176), .012, .009, 16, m=chapeu)
fv = lambda u, v, d: chapeu(((.187+d)*sin(u), v, (.187+d)*cos(u)))
for a, b in ((((-.2, .004), (.42, .004), (.42, .024), (-.2, .024)), 0), (((-.2, .078), (.42, .078), (.42, .098), (-.2, .098)), 0), (((-.2, .006), (-.1, .006), (-.1, .096), (-.2, .096)), 0), (((.32, .006), (.42, .006), (.42, .096), (.32, .096)), 0)):
    chapa(a, fv, LATAO, None, .012, .016, .003, .2)

# ---------------------------------------------------------------- pena no chapéu, no lado direito dele
B0 = chapeu((-.15, .075, -.075)); peca('braid', tuple(B0+(0, CABECA, 0)))
E_ = curva([(0, 0, 0), (-.09, .13, -.05), (-.23, .19, -.11), (-.36, .13, -.17), (-.42, 0, -.2)], 9); V, F, K = [], [], []
T = np.gradient(E_, axis=0); L = [.012, .05, .078, .09, .094, .086, .07, .044, .003]
for i in range(9):
    t = T[i]/np.linalg.norm(T[i]); q = np.cross(t, (0, 0, 1.)); q = q/np.linalg.norm(q); f = np.cross(q, t); d = .02*(i % 2)
    V += [E_[i]+q*L[i]*.75-t*d, E_[i]+f*.014, E_[i]-q*L[i]-t*d*1.6, E_[i]-f*.006]
for i in range(8):
    for j in range(4): h = (j+1) % 4; F.append((i*4+j, i*4+h, i*4+4+h, i*4+4+j)); K.append(np.clip(rgb((PENA2, PENA, PENA, PENA2)[j])*(1.1 if i % 2 else .88), 0, 1))
F += [(3, 2, 1, 0), (32, 33, 34, 35)]; K += [rgb(PENA)]*2; junta(V, F, K)
tubo(0xBFE6DC, [p+np.array([0, 0, .012]) for p in E_[::2]], [.008, .006, .002], 4, 7)
for i, s, k in ((2, -1, .1), (4, -1, .11), (6, -1, .08), (3, 1, .07), (5, 1, .07)):    # farpas soltas
    t = T[i]/np.linalg.norm(T[i]); q = np.cross(t, (0, 0, 1.)); q /= np.linalg.norm(q); a = E_[i]+q*s*L[i]*.5
    mecha([a-t*.05, a+q*s*k*.35, a+q*s*k*.7+t*.075], [.012, .024, .001], [.005, .008, .001], (0, 0, 1), PENA2 if s < 0 else PENA, 4)

# ---------------------------------------------------------------- tronco
peca('coat')
corpo = perfil((.78, .185, .145), (.9, .17, .13), (1.0, .152, .118), (1.1, .16, .122), (1.22, .18, .134), (1.34, .2, .138), (1.42, .19, .122), (1.47, .135, .1), (1.52, .08, .08))
torneado(CALCA, [(0, y, 0, *corpo(y)) for y in (.78, .9, .98)], 16, quina=2.2)
torneado(ACAF3, [(0, y, 0, *corpo(y)) for y in (.96, 1.0, 1.1, 1.22, 1.34, 1.42, 1.47, 1.52)], 16, quina=2.2)
peito = lambda g: volta(lambda y: tuple(r+g for r in corpo(y)))
chapa([(-.62, 1.02), (.62, 1.02), (.7, 1.3), (.5, 1.43), (-.5, 1.43), (-.7, 1.3)], peito(.003), COLETE, None, .01, .012, .006, .16)          # colete
chapa([(0, 1.255), (.3, 1.4), (.42, 1.5), (-.42, 1.5), (-.3, 1.4)], peito(.013), PELE*.92, None, .008, .006, .002, .12)                          # peito à mostra
def gola():
    chapa([(.03, 1.235), (.2, 1.29), (.5, 1.43), (.62, 1.53), (.34, 1.5), (.24, 1.385)], peito(.02), LINHO, None, .01, .014, .008, .12)           # camisa
    chapa([(.62, 1.02), (1.35, 1.02), (1.5, 1.3), (1.2, 1.44), (.86, 1.44), (.74, 1.3)], peito(.008), ACAF, BORDA, .016, .018, .01, .16)          # frente do casaco
    chapa([(.5, 1.1), (.68, 1.17), (.98, 1.36), (.8, 1.395), (.86, 1.46), (.6, 1.475), (.44, 1.32)], peito(.026), COLETE, BORDA, .016, .014, .008, .14)   # lapela
espelha(gola)
for y, l in ((1.18, .05), (1.085, .046)):      # presilhas do colete
    z = peito(.018)(0, y, 0)[2]; caixa(COURO2, (0, y, z), (l+.028, .011, .007), .3)
    for x, h, a, b in ((0, .017, l*.8, .0055), (0, -.017, l*.8, .0055), (-l*.75, 0, .006, .021), (l*.75, 0, .006, .021)): caixa(LATAO, (x, y+h, z+.009), (a, b, .007), .3)
# Pala das costas com ponta e losango.
costas = lambda g: (lambda u, v, d: peito(g)(pi+u, v, d))
chapa([(-1.5, 1.44), (1.5, 1.44), (1.42, 1.3), (.95, 1.27), (.0, 1.155), (-.95, 1.27), (-1.42, 1.3)], costas(.02), ACAF2, BORDA, .02, .018, .01, .16)
chapa([(0, 1.4), (.17, 1.335), (0, 1.255), (-.17, 1.335)], costas(.034), ACAF, LATAO, .014, .012, .004, .2)
# Gola alta e aberta, verde por dentro.
def colar(k):
    def f(u, v):
        a = .5+(tau-1.0)*u; b = abs(u-.5)*2; r = .108+(.095+.05*b**3)*v-k; y = 1.455+v*(.15+.035*b**4)-.035*max(0, cos(a))
        return r*1.08*sin(a), y, -.018+r*cos(a)*(1.0+.1*b**3)
    return f
lamina(colar(0), 14, 2, lambda u, v: rgb(ACAF)*(1.05 if v > .5 else .9), .012); lamina(colar(.013), 14, 2, lambda u, v: VERDE2 if v > .5 else VERDE, .01)
U = np.linspace(0, 1, 13); Bc = [colar(.006)(0, v) for v in (.15, .55)]+[colar(.006)(u, 1) for u in U]+[colar(.006)(1, v) for v in (.55, .15)]
friso(BORDA, Bc, [np.array([p[0], .12, p[2]]) for p in Bc], .022, .013, False)
# Cinto largo, fivela e tira caída no lado direito dele.
cinta(COURO, .945, tuple(r+.012 for r in corpo(.96)), .085, .017, 18); cinta(COURO2, .972, tuple(r+.028 for r in corpo(.96)), .03, .004, 18)
z = corpo(.98)[1]+.034
for x, y, a, b in ((0, .043, .05, .01), (0, -.043, .05, .01), (-.043, 0, .01, .046), (.043, 0, .01, .046)): caixa(LATAO, (x, .988+y, z), (a, b, .012), .3)
caixa(OURO, (.016, .988, z+.004), (.03, .007, .008))
T_ = [(.12, .96), (-.5, .9), (-1.1, .8), (-1.6, .82), (-2.1, .95)]; S_ = lambda u, y: volta(lambda y: (.2+(.96-y)*.3, .16+(.96-y)*.34))(u, y, .012)
Q = curva([S_(u, y) for u, y in T_], 11); friso(COURO2, Q, [(p[0], .1, p[2]) for p in Q], .036, .014, False)
# Abas da frente: uma curta por cima, uma comprida ao lado, com forro verde.
saia = lambda g: volta(lambda y: (.172+g+(.98-y)*.36, .138+g+(.98-y)*.36))
def abas():
    chapa([(.34, .97), (1.15, .97), (1.02, .64), (.66, .575), (.46, .67)], saia(.014), ACAF2, BORDA, .02, .016, .008, .16)
    chapa([(.78, .96), (1.95, .96), (1.98, .47), (1.5, .43), (.98, .34), (.9, .6)], saia(0), ACAF, BORDA, .024, .016, .01, .16)
    lamina(lambda u, v: saia(-.014)(.82+1.1*u, .95-(.62-.06*abs(u-.3))*v*.93, 0), 6, 4, lambda u, v: VERDE2 if v > .6 else VERDE, .008)
espelha(abas)
# Frascos: gargalo no corpo do casaco e vidro na peça que brilha.
FR = [(.42, .8, 0xE8780C), (.82, .775, 0x2C8CE0), (1.2, .785, 0x8A48D0)]
def pf(u, y): p = saia(.052)(u, y, 0); return np.array(p)
for u, y, c in FR:
    p = pf(u, y); mm = lambda q, p=p: p+np.array(q)
    cinta(LATAO, .038, (.014, .014), .014, .008, 8, m=mm); torneado(COURO2, [(0, .05, 0, .013, .013), (0, .082, 0, .015, .015)], 7, m=mm); cinta(OURO, .076, (.01, .01), .01, .007, 7, m=mm)
    tubo(COURO, [p+(0, .08, 0), (p+np.array(saia(.02)(u, .95, 0)))/2+(0, .03, 0), saia(.03)(u, .955, 0)], [.006, .006], 4, 4)
peca('coat_luz')
for u, y, c in FR:
    p = pf(u, y); B = rgb(c)
    torneado(c, [(0, -.044, 0, .014, .014, .75), (0, -.03, 0, .034, .034, .85), (0, -.004, 0, .043, .043, 1), (0, .022, 0, .034, .034, 1.2), (0, .042, 0, .013, .013, 1.3)], 8, m=lambda q, p=p: p+np.array(q))
    caixa(np.clip(B*.5+.5, 0, 1), p+np.array([sin(u)*.034-.012, .016, cos(u)*.034]), (.006, .009, .005), .4)

# ---------------------------------------------------------------- costas do casaco, que balançam
O = np.array([0, .985, -.11]); peca('scarf', tuple(O))
tras = lambda g: (lambda u, v, d: np.array(saia(g)(pi+u, v, d))-O)
def cauda():
    chapa([(.03, .985), (.36, .985), (.4, .62), (.42, .42), (.27, .335), (.12, .42), (.05, .62)], tras(.018), ACAF2, BORDA, .02, .014, .008, .16)
    chapa([(.3, .985), (1.32, .985), (1.36, .5), (1.18, .37), (.86, .47), (.5, .64), (.34, .8)], tras(.004), ACAF, BORDA, .022, .014, .01, .16)
espelha(cauda)
lamina(lambda u, v: tras(-.012)(-1.28+2.56*u, .975-(.53+.05*cos(u*tau*3))*v, 0), 14, 4, lambda u, v: BORDA if v > .93 else VERDE2 if int(u*14) % 2 else VERDE, .008)

# ---------------------------------------------------------------- braços
def braco(s, nome, cotovelo):
    peca(nome, (s*OMBRO, 1.426, 0))
    A = Argila().capsula((s*-.035, .0, 0), (0, -.07, 0), .068, .068, .03).capsula((0, -.05, 0), (0, -.35, 0), .068, .062, .03).elipse((s*.006, -.26, -.012), (.072, .05, .074), .025).elipse((0, -.33, .004), (.074, .035, .076), .02)
    A.malha((-.16, -.46, -.14), (.16, .1, .14), .01, 200, ACAF)
    # Capinha do ombro em gomos retos, com barra em ponta.
    peca('ombreiraArma' if s > 0 else 'ombreiraLivre', (s*OMBRO, 1.426, 0))
    U = [-2.1, -1.55, -.95, -.4, .4, .95, 1.55, 2.1]; bar = [-.05, -.115, -.1, -.185, -.185, -.1, -.115, -.05]
    def cp(i, v):
        a = U[i]; h = (.008, .084, .122, .15)[v]; y = (.092, .074, .03, bar[i])[v]
        return np.array([s*(-.05+h*cos(a)*(1.12 if v else 1)), y, h*1.02*sin(a)])
    V, F, K = [], [], []
    for i in range(7):
        for v in range(3):
            q = [cp(i, v), cp(i+1, v), cp(i+1, v+1), cp(i, v+1)]; nn = np.cross(q[1]-q[0], q[2]-q[0]); nn /= np.linalg.norm(nn)+1e-9
            if nn@(np.mean(q, 0)-np.array([s*-.05, -.15, 0])) < 0: nn = -nn
            b = len(V); V += q+[p-nn*.014 for p in q]; c = rgb(ACAF2 if i % 2 else ACAF)*(1.06, 1.03, .97)[v]
            for t in ((0, 1, 2), (0, 2, 3)): F += [tuple(b+k for k in t), tuple(b+4+k for k in t[::-1])]; K += [np.clip(c*(1+.05*(t[1]-1.5)), 0, 1), rgb(VERDE)*.7]
    junta(V, F, K)
    Bo = [cp(0, 1), cp(0, 2)]+[cp(i, 3) for i in range(8)]+[cp(7, 2), cp(7, 1)]; friso(BORDA, Bo, [p-np.array([s*-.05, p[1]-.03, 0]) for p in Bo], .026, .012, False)
    peca(cotovelo, (s*OMBRO, 1.088, 0))
    torneado(COURO, [(0, -.255, 0, .04, .042, .9), (0, -.12, 0, .05, .052), (0, .01, 0, .055, .058)], 9)
    # Manga dobrada de linho, luva comprida e braçadeira com fivela.
    torneado(LINHO, [(0, -.062, 0, .06, .062, .8), (0, -.052, 0, .086, .088, .95), (0, .0, 0, .09, .093, 1.05), (0, .034, 0, .083, .086, 1.1), (0, .04, 0, .06, .062, .8)], 9, varia=.1)
    cinta(COURO2, -.225, (.045, .047), .062, .015, 10); cinta(COURO, -.163, (.049, .051), .016, .012, 10)
    for x, y, a, b in ((0, .02, .022, .005), (0, -.02, .022, .005), (-.02, 0, .005, .022), (.02, 0, .005, .022)): caixa(LATAO, (s*.062, -.194+y, x), (.006, b, a if y else .005), .3)
    M = Argila().elipse((0, -.312, -.006), (.036, .05, .048), .02).elipse((s*.008, -.29, -.012), (.034, .042, .038), .02)
    M.malha((-.08, -.39, -.09), (.08, -.22, .08), .0075, 90, PELE)
    for i in range(4):
        z = .038-i*.025; r = .0142-.0008*abs(i-1.2)
        tubo(PELE*(1.06 if i % 2 else .98), [(s*.026, -.314, z), (s*.044, -.346, z*1.05), (s*.024, -.378, z*1.02), (-s*.014, -.371, z), (-s*.02, -.349, z*.95)], [r, r*1.12, r*1.05, r*.95, r*.6], 6, 5)
    tubo(PELE*1.05, [(-s*.02, -.285, .034), (-s*.031, -.317, .054), (-s*.009, -.346, .061), (s*.013, -.355, .055)], [.0155, .016, .014, .009], 6, 5)
braco(1, 'weaponArm', 'swordElbow'); braco(-1, 'freeArm', 'freeElbow')

# ---------------------------------------------------------------- pernas (o jogo espelha)
l = (QUADRIL-.115)/2
peca('leg', (PERNA, .115+l, 0))
torneado(CALCA, [(0, -l, 0, .056, .06, .8), (0, -.17, 0, .062, .068, .9), (0, -.125, .002, .1, .108, .9), (0, -.07, .004, .112, .12, 1.1), (0, -.015, .002, .092, .1, .85), (0, .06, .006, .108, .118, 1.1), (0, .2, 0, .104, .116), (0, l, 0, .096, .112)], 9, varia=.14)
peca('boot', (PERNA, .115, 0))
torneado(0x2C2022, [(0, -.115, .04, .07, .138, .8), (0, -.086, .04, .073, .142)], 12, quina=2.7)
torneado(COURO2, [(0, -.088, .036, .067, .132), (0, -.045, .03, .066, .118), (0, .005, .004, .06, .078), (0, .08, -.004, .058, .064), (0, .2, -.004, .066, .071), (0, .27, -.004, .066, .071)], 12, quina=2.3)
torneado(0x785444, [(0, -.088, .078, .0695, .1), (0, -.052, .078, .0695, .094), (0, -.022, .068, .059, .075)], 12, quina=2.3, varia=.1)     # biqueira
torneado(COURO2, [(0, .105, -.002, .066, .072, .8), (0, .11, -.002, .082, .088, .9), (0, .18, -.002, .09, .096, 1.08), (0, .19, -.002, .072, .078, 1.2)], 10, varia=.08)      # dobra do cano
cinta(COURO, .045, (.061, .076), .026, .009, 10, (0, 0, .002))
for x, y, a, b in ((0, .03, .032, .007), (0, -.03, .032, .007), (-.028, 0, .007, .033), (.028, 0, .007, .033)): caixa(LATAO, (.012+x, .146+y, .092), (a, b, .008), .3)
peca('knee', (PERNA, .115+l, 0))
chapa([(-.95, .05), (-.8, -.03), (0, -.075), (.8, -.03), (.95, .05), (0, .1)], volta(lambda y: (.1, .108)), CALCA2, None, .02, .014, .016, .3)

exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'))
