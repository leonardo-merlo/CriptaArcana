"""Toran, anão guerreiro da prancha docs/referencias/toran-v1.png. Blender 4.2.

Cabeça esculpida só para ele. Nomes e pontos de giro seguem docs/guia-blender-personagens.md.
"""
import sys
from math import sin, cos, pi, tau, sqrt
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *

OMBRO, CABECA, PERNA, QUADRIL = .45, 1.555, .225, .84
PELE, ROSADO, NARIZ = rgb(0xD8A37C), rgb(0xCC7C5A), rgb(0xC87054)
RUIVO, RUIVO2, RUIVO3 = 0xA64E0C, 0xC06616, 0x84390A
ELMO, AZUL, PANO, FUNDO = 0x59608C, 0x3D4A9A, 0x303C98, 0x262C5C
ACO, ACO2, OURO, LATAO = 0x727A98, 0x9CA2B8, 0xBC8038, 0xE0A42E
COURO, COURO2, LUVA, PELO, OSSO = 0x5C3A2C, 0x7A4C34, 0x4A3432, 0x8E8273, 0xD9BE94
RUNA = 0x46C8FF

# ---------------------------------------------------------------- cabeça
peca('head', (0, CABECA, 0))
rosto = Argila()
rosto.elipse((0, .19, .01), (.162, .165, .15)).elipse((0, .075, .045), (.152, .11, .135), .05)
rosto.dois('elipse', (.092, .105, .125), (.05, .042, .045), .03)                  # maçãs cheias
rosto.dois('capsula', (.022, .212, .165), (.118, .212, .13), .03, .022, k=.03)    # testa pesada
rosto.dois('elipse', (.064, .163, .182), (.036, .02, .024), .02, tira=True)       # órbitas
rosto.capsula((0, .2, .165), (.014, .15, .196), .02, .023, .02)                   # osso do nariz, torto
rosto.capsula((.014, .15, .196), (-.003, .108, .222), .024, .036, .012)
rosto.elipse((-.004, .099, .226), (.042, .034, .035), .012)
rosto.dois('elipse', (.036, .092, .2), (.02, .019, .024), .01)
rosto.elipse((0, .018, .135), (.075, .05, .062), .03)                             # queixo
rosto.elipse((.012, .02, .2), (.056, .02, .035), .012, tira=True, giro=.14)      # boca no meio sorriso
rosto.capsula((-.04, -.006, .188), (.055, .004, .184), .011, .011, .01)             # lábio de baixo
def cor_rosto(p):
    x, y, z = p; c = PELE*(1-.0)
    def mancha(cx, cy, cz, r, k):
        d = ((x-cx)/r[0])**2+((y-cy)/r[1])**2+((z-cz)/r[2])**2; return k*max(0, 1-d)
    for s in (-1, 1): c = c+(ROSADO-c)*mancha(s*.1, .1, .15, (.06, .045, .07), .9)
    c = c+(NARIZ-c)*mancha(0, .1, .235, (.055, .045, .06), .95)
    if y < .045 and abs(x) < .07 and z > .15: c = rgb(0x9A3A30)
    return c
def fino_rosto(p):
    x, y, z = p; return 1 if z > .1 and .02 < y < .25 and abs(x) < .14 else 0
rosto.malha((-.21, -.08, -.18), (.21, .39, .29), .0055, 1700, cor_rosto, fino_rosto, alisa=2)
for s in (-1, 1):
    olho((s*.062, .164, .1495), .0315, 0x5FB4F0, (.06, -.02), .5)
    # Pálpebras em volume. A de cima cai para o nariz e fecha a cara.
    mecha([(s*.024, .164, .176), (s*.06, .187, .186), (s*.102, .177, .156)], [.006, .011, .006], [.008, .012, .008], (0, .4, 1), PELE*.92, 4)
    mecha([(s*.026, .155, .176), (s*.062, .146, .183), (s*.1, .158, .158)], [.005, .009, .005], [.006, .009, .006], (0, -.3, 1), PELE*.95, 4)
    # Rugas de riso no canto do olho.
    for a, b in ((.17, .184), (.158, .156)):
        P = [(s*x, y, rosto.frente(s*x, y)-.0005) for x, y in ((.112, a), (.135, b))]
        mecha(P, [.0045, .001], [.004, .001], (s*.6, 0, 1), PELE*.62, 2, secao=[(-1, 0), (0, 1), (1, 0)])
caixa(0xF4E8D4, (.012, .022, .183), (.044, .0135, .02), giro=(0, 0, .14))
for x in (-.012, .012, .034): caixa(0x9C8878, (x, .022+x*.14, .2035), (.0012, .012, .001), 0)
# Cicatriz na bochecha esquerda dele.
for a, b, l in (((.13, .142), (.078, .09), .0075), ((.117, .103), (.091, .129), .0045)):
    P = [(x, y, rosto.frente(x, y)) for x, y in [(a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t) for t in (0, .5, 1)]]
    mecha(P, [.002, l, .002], [.002, .005, .002], (.5, 0, 1), 0x8E2A22, 3, secao=[(-1, 0), (0, 1), (1, 0)])
# Sobrancelhas enormes, em tufos que sobem para fora. A direita fica mais alta.
for s, alto in ((1, .012), (-1, 0)):
    b = [np.array([s*x, y+alto*x/.13, rosto.frente(s*x, min(y, .212))+.01]) for x, y in ((.014, .186), (.05, .205), (.09, .224), (.128, .228))]
    mecha(b, [.018, .031, .031, .014], [.014, .022, .022, .01], (0, .25, 1), RUIVO, 5)
    for i, k in ((0, .8), (1, .95)):
        q = b[i]+np.array([s*.008, .008, .012]); mecha([q, q+np.array([s*.03, .02, .008])*k, q+np.array([s*.062, .03+.006*i, -.018-.008*i])*k], [.01, .017, .002], [.008, .014, .002], (0, .3, 1), RUIVO2, 3)
# Bigode: duas mechas grandes por lado e ponta virada para cima.
for s in (-1, 1):
    mecha([(s*.004, .078, .222), (s*.07, .068, .226), (s*.138, .02, .186), (s*.19, .01, .15), (s*.225, .045, .13)], [.016, .032, .034, .02, .002], [.018, .034, .032, .018, .002], (0, .35, 1), RUIVO2, 7)
    mecha([(s*.045, .05, .214), (s*.085, .022, .212), (s*.13, -.022, .195), (s*.165, -.05, .175)], [.008, .024, .028, .003], [.014, .03, .026, .003], (0, -.1, 1), RUIVO, 5)
    # Costeletas e lado da barba.
    for i, (x, y, z, X, Y, Z, l) in enumerate([(.158, .2, .075, .15, -.02, .12, .04), (.15, .12, .1, .118, -.09, .19, .045), (.165, .14, .03, .165, -.08, .1, .045), (.12, .05, .15, .075, -.12, .22, .04)]):
        mecha([(s*x, y, z), (s*(x+.018), (y+Y)/2, (z+Z)/2+.03), (s*X, Y, Z)], [.02, l, .008], [.02, .04, .01], (s*.7, 0, .8), (RUIVO, RUIVO3, RUIVO3, RUIVO2)[i], 5)
barba = Argila().elipse((0, -.05, .145), (.135, .075, .1)).elipse((0, -.12, .2), (.12, .085, .08), .05)
barba.malha((-.18, -.25, -.01), (.18, .08, .3), .012, 200, RUIVO3)
mecha([(0, -.018, .2), (0, -.045, .24), (0, -.1, .27)], [.034, .05, .03], [.014, .03, .03], (0, 0, 1), RUIVO2, 4)
for s in (-1, 1): mecha([(s*.05, -.012, .19), (s*.07, -.05, .235), (s*.05, -.115, .265)], [.02, .036, .02], [.014, .03, .024], (s*.3, 0, 1), RUIVO, 4)

def tranca(x, y, z, x1, y1, z1, larg, nos, rabo):
    """Trança de escamas cruzadas, anel de latão e ponta em losango."""
    A, B = np.array([x, y, z]), np.array([x1, y1, z1]); h = (B-A)/nos
    for i in range(nos):
        c = A+h*i; w = larg*(1-.28*i/nos)
        for s in ((1, -1) if i % 2 else (-1, 1)):
            mecha([c+(s*w*.95, -h[1]*.25, -.012), c+(s*w*.72, h[1]*.35, .018), c+(-s*w*.12, h[1]*1.12, .012)], [w*.42, w*.66, w*.3], [w*.5, w*.85, w*.4], (s*.25, .1, 1), RUIVO2 if s > 0 else RUIVO, 4)
    r = larg*.72; m = lambda p: B+np.array([p[0], p[1], p[2]])
    cinta(LATAO, -.026, (r*.88, r*.88), .05, .011, 10, m=m)
    torneado(RUIVO, [(0, -rabo, .012, .004, .004, .8), (0, -rabo*.55, .008, r*.95, r*.85, .9), (0, -rabo*.2, .003, r*.8, r*.72, 1.1), (0, 0, 0, r*.6, r*.6, 1)], 6, m=m, varia=.16)
tranca(0, -.085, .262, 0, -.27, .35, .08, 3, .135)
for s in (-1, 1): tranca(s*.115, -.075, .225, s*.155, -.195, .325, .056, 3, .12)

# Elmo: casco facetado com abertura em ponta sobre o nariz e guardas dos lados.
def borda_elmo(a):
    a = abs((a+pi) % tau-pi)
    return float(np.interp(a, [0, .3, .62, .92, 1.15, 1.75, 2.2, pi], [.236, .272, .262, .19, .05, .045, .085, .085]))
def casco(a, y, d=0):
    t = max(0, (y-.2)/.215); r = sqrt(max(.0, 1-min(1, t)**2.3)); q = 1-.06*max(0, (.2-y)/.15)
    return np.array([(.203*r*q+d*(.3+.7*r))*sin(a), y+d*(1-r)*.9, .01+(.208*r*q+d*(.3+.7*r))*cos(a)])
n = 28; V, F, K = [], [], []; niveis = 7
for k in range(niveis):
    for i in range(n):
        a = tau*i/n; b = borda_elmo(a); y = b+(.412-b)*(k/(niveis-1))**.85; V.append(casco(a, y))
for k in range(niveis-1):
    for i in range(n):
        j = (i+1) % n; F.append((k*n+i, k*n+j, k*n+n+j, k*n+n+i)); K.append(np.clip(rgb(ELMO)*(1+.1*((i//4+k//2) % 2)+.04*sin(i*5+k*3)), 0, 1))
o = len(V)
for i in range(n): a = tau*i/n; p = casco(a, borda_elmo(a)); V.append(p*np.array([.93, 1, .93]))
for i in range(n): j = (i+1) % n; F.append((o+i, o+j, j, i)); K.append(rgb(OURO)*.6)
F += [tuple(range((niveis-1)*n, niveis*n)), tuple(range(o+n-1, o-1, -1))]; K += [rgb(ELMO), rgb(0x1A1420)]; junta(V, F, K)
A = [tau*i/n for i in range(n)]
friso(OURO, [casco(a, borda_elmo(a)+.012, .002) for a in A], [(sin(a), 0, cos(a)) for a in A], .034, .014)
# Crista dourada da ponta do nariz até a nuca.
B = [(0, y) for y in (.232, .3, .355, .395)]+[(None, None)]+[(pi, y) for y in (.395, .34, .25, .13)]
P = [np.array([0, .409, .01]) if a is None else casco(a, y, -.004) for a, y in B]
friso(OURO, P, [p-np.array([0, .18, .01]) for p in P], .056, .02, False); friso(ELMO, [p+(p-np.array([0, .18, .01]))*.05 for p in P[1:-1]], [p-np.array([0, .18, .01]) for p in P[1:-1]], .022, .014, False)
chapa([(-.034, .3), (0, .335), (.034, .3), (0, .215)], lambda u, v, d: (u, v, .222+d-max(0, v-.24)*.35), OURO, None, .012, .014, .008)
def chifres():
    tubo(OSSO, [(.17, .262, .01), (.248, .238, .015), (.322, .262, .03), (.366, .345, .05), (.35, .44, .07), (.31, .5, .08)], [.06, .07, .068, .054, .034, .004], 8, 9, lambda t: .72+.45*t)
    tubo(OURO, [(.182, .258, .01), (.232, .243, .013)], [.08, .078], 8, 3); tubo(LATAO, [(.226, .246, .013), (.244, .24, .014)], [.07, .076], 8, 3)
espelha(chifres)

# ---------------------------------------------------------------- nuca
peca('braid', (0, 1.6, -.155))
for i in range(5):
    x = (i-2)*.055; mecha([(x, .06, .01-abs(x)*.3), (x*1.15, -.02, -.035), (x*1.05, -.12-.02*(i % 2), -.045)], [.028, .038, .004], [.02, .03, .004], (0, 0, -1), (RUIVO, RUIVO3)[i % 2], 4)

# ---------------------------------------------------------------- tronco
peca('coat')
corpo = perfil((.72, .345, .265), (.95, .345, .275), (1.1, .37, .292), (1.27, .385, .282), (1.4, .36, .245), (1.5, .24, .19), (1.54, .16, .14))
torneado(FUNDO, [(0, y, 0, *corpo(y)) for y in (.74, .95, 1.1, 1.27, 1.4, 1.5, 1.54)], 16, quina=2.3)
peito = volta(lambda y: tuple(r+.004 for r in corpo(y)))
for i in range(-2, 3):      # abdome de lâminas verticais
    u = i*.31; k = .012*abs(i)
    chapa([(u-.145, 1.005), (u+.145, 1.005), (u+.15, 1.255+k), (u-.15, 1.255+k)], peito, 0x4A5068, 0x5E657E, .014, .016, .008, .3)
def peitoral():
    chapa([(.92, 1.03), (1.5, 1.03), (1.5, 1.24), (.98, 1.2)], peito, COURO, COURO2, .02, .014, .006, .2)      # couro lateral
espelha(peitoral)
chapa([(0, 1.3), (.42, 1.2), (.98, 1.29), (1.12, 1.4), (.75, 1.475), (-.75, 1.475), (-1.12, 1.4), (-.98, 1.29), (-.42, 1.2)], volta(lambda y: tuple(r+.02 for r in corpo(y))), ACO, ACO2, .026, .024, .02, .16, (0, 1.38))
R = lambda k: [(0, 1.185+.1*k), (.27*k, 1.185), (0, 1.185-.108*k), (-.27*k, 1.185)]
chapa(R(1.2), volta(lambda y: (.385, .31)), 0x3A3B4C, ACO2, .024, .026, .004, .2)
for s in (-1, 1): friso(COURO2, [peito(s*(.62+.5*t), 1.05+.4*t, .026) for t in np.linspace(0, 1, 5)], [(s*sin(.62+.5*t), 0, cos(.62+.5*t)) for t in np.linspace(0, 1, 5)], .05, .014, False)
# Cinto, fivela e bolsas.
cinta(COURO, .925, corpo(.95), .105, .026, 18); cinta(COURO2, .955, tuple(r+.024 for r in corpo(.95)), .02, .006, 18)
frente = lambda z: (lambda u, v, d: (u, v, z+d))
for r, q in (((-.092, -.076, .092, .076), OURO),):
    for x0, y0, x1, y1 in ((-.095, .052, .095, .08), (-.095, -.08, .095, -.052), (-.095, -.08, -.064, .08), (.064, -.08, .095, .08)): caixa(q, ((x0+x1)/2, .978+(y0+y1)/2, .315), ((x1-x0)/2, (y1-y0)/2, .019), .32)
caixa(COURO2, (0, .978, .303), (.066, .054, .012)); caixa(LATAO, (.042, .978, .333), (.055, .013, .012))
for s in (-1, 1):
    a = s*.78; c = np.array([.375*sin(a), .955, .305*cos(a)]); caixa(COURO2, c, (.058, .058, .034), .3, (0, a*.8, 0)); caixa(COURO, c+(.006*s, .034, .008), (.062, .03, .036), .3, (0, a*.8, 0)); caixa(LATAO, c+(.03*s, .012, .036), (.012, .014, .008))
# Saia de placas em duas camadas, aberta para baixo.
saia = lambda g: volta(lambda y: (.36+g+(.95-y)*.27, .29+g+(.95-y)*.3))
def placas():
    for u, l, b in ((.62, .33, .73), (1.42, .4, .74), (2.42, .5, .72)): chapa([(u-l, .945), (u+l, .945), (u+l*1.04, b+.03), (u+l*.2, b-.028), (u-l*1.02, b+.05)], saia(.022), AZUL, OURO, .024, .02, .012, .3)
    for u, l, b in ((.6, .36, .6), (1.36, .36, .57), (2.14, .4, .57)): chapa([(u-l, .8), (u+l, .8), (u+l*1.03, b+.05), (u+l*.1, b-.025), (u-l*1.03, b+.06)], saia(0), PANO, OURO, .022, .018, .01, .3)
espelha(placas)
# Atrás, por baixo da capa, a placa é curta e colada, para não furar o pano.
chapa([(pi-.32, .8), (pi+.32, .8), (pi+.33, .72), (pi, .68), (pi-.33, .72)], saia(-.05), PANO, OURO, .022, .018, .01, .3)
chapa([(-.2, .94), (.2, .94), (.24, .6), (0, .52), (-.24, .6)], saia(.03), AZUL, OURO, .024, .022, .014, .3)
# Gola de pelo: manto cheio por baixo e tufos em folha por cima, deitados como telha. Atrás desce em ponta.
def manto(a, v):
    """a gira em volta do pescoço, v vai do pescoço (0) à barra (1). Devolve ponto e direção para fora."""
    s, c = sin(a), cos(a); tras = max(0, -c)**2.2; lado = s*s; frente_ = max(0, c)
    r = .15+v*(.2+.05*lado); y = 1.605-.03*frente_-.04*v-(.17+.2*tras-.03*frente_-.12*lado*(1-tras))*v*v
    return np.array([r*1.14*s, y, r*(.98 if c > 0 else .92)*c-.02-.05*tras*v]), np.array([s*(.35+.65*v), 1.05-.75*v, c*(.35+.65*v)])
G = [.74+(tau-1.48)*i/18 for i in range(19)]; V, F, K = [], [], []; linhas = 5
for k in range(linhas):
    for a in G: p, d = manto(a, k/(linhas-1)*.96); V.append(p+d/np.linalg.norm(d)*(.012 if k < linhas-1 else -.01))
for k in range(linhas):
    for a in G: p, d = manto(a, k/(linhas-1)*.96); V.append(p-d/np.linalg.norm(d)*.05)
n, m = 19, 19*linhas
for k in range(linhas-1):
    for i in range(18):
        q = (k*n+i, k*n+i+1, k*n+n+i+1, k*n+n+i); F += [q, tuple(m+x for x in reversed(q))]; K += [rgb(PELO)*.85]*2
aro = [i for i in range(n)]+[k*n+18 for k in range(1, linhas)]+[(linhas-1)*n+i for i in range(17, -1, -1)]+[k*n for k in range(linhas-2, 0, -1)]
for x, y in zip(aro, aro[1:]+aro[:1]): F.append((x, y, y+m, x+m)); K.append(rgb(PELO)*.6)
junta(V, F, K)
folha = [(-1, 0), (-.45, .7), (.12, 1), (1, 0), (0, -.35)]
for fila, (v0, qt) in enumerate(((.0, 12), (.24, 14), (.47, 16), (.68, 17))):   # tufos largos que se cobrem, sem espinho solto
    for i in range(qt):
        a = .74+(tau-1.48)*(i+.5*(fila % 2)+random.uniform(-.1, .1))/(qt-.5); L = random.uniform(.36, .43); vira = random.uniform(-.1, .1)
        q = [manto(a+vira*t, v0+L*t) for t in (0, .35, .72, 1)]
        P = [p+d/np.linalg.norm(d)*h for (p, d), h in zip(q, (.006, .036, .042, .034))]
        mecha(P, [.05, .086, .06, .003], [.022, .046, .036, .004], q[1][1], rgb(PELO)*random.uniform(.98, 1.16)*(.94+.05*fila), 4, secao=folha, luz=.15)

peca('coat_luz')
chapa(R(.62), volta(lambda y: (.402, .327)), RUNA, 0x9BEBFF, .02, .02, .012, .2)

# ---------------------------------------------------------------- braços
def braco(s, nome, cotovelo):
    peca(nome, (s*OMBRO, 1.426, 0))
    def casca(r, ry):  # concha em volta do ombro: u gira da frente para trás, v sobe
        return lambda u, v, d: (s*(.015+(r+d)*cos(v)*cos(u)), .005+(ry+d)*sin(v), (r+d)*1.06*cos(v)*sin(u))
    A = Argila().capsula((s*.012, -.02, 0), (s*.012, -.34, 0), .118, .096, .03).elipse((s*.028, -.2, .015), (.112, .1, .112), .04).elipse((s*.02, -.22, -.05), (.09, .09, .075), .04)
    A.malha((-.2, -.46, -.2), (.2, .13, .2), .012, 190, PELE)
    torneado(FUNDO, [(s*.012, -.215, 0, .128, .135, .8), (s*.012, -.2, 0, .14, .146), (s*.01, -.06, 0, .145, .15), (0, .08, 0, .1, .11)], 10)
    cinta(OURO, -.222, (.13, .137), .03, .012, 12, (s*.012, 0, 0))
    chapa([(-1.5, -.08), (-1.45, -.5), (0, -.8), (1.45, -.5), (1.5, -.08), (0, -.02)], casca(.166, .172), PANO, OURO, .028, .022, .02, .5)
    peca('ombreiraArma' if s > 0 else 'ombreiraLivre', (s*OMBRO, 1.426, 0))
    # Duas placas de aço azul em degrau, com cantos retos e bico no meio, como na prancha.
    U = (-2.0, -1.5, -.8, 0, .8, 1.5, 2.0)
    def degrau(rx, rz, borda, alto, meio, tom):
        def canto(u, k=1):   # contorno quase quadrado, visto de cima
            c, q = cos(u), sin(u); e = (abs(c)**3.2+abs(q)**3.2)**(-1/3.2); return rx*k*e*c, rz*k*e*q
        def ponto(u, y, k, d=0): x, z = canto(u, k); return (s*(-.06+x+d*cos(u)), y+d*.3, z+d*sin(u))
        B = [ponto(u, y, 1.05) for u, y in zip(U, borda)]
        M = [ponto(u, meio, .9) for u in U]; A = [ponto(u, alto, .42) for u in U]
        lamina(lambda a, b: np.array((B, M, A)[round(b*2)][round(a*6)]), 6, 2, lambda a, b: rgb(AZUL)*tom*(.92+.2*(b > .5)+.1*(int(a*6) % 2)), .024)
        friso(OURO, [ponto(u, y+.012, 1.05, .012) for u, y in zip(U, borda)], [(s*cos(u), .25, sin(u)) for u in U], .046, .02, False)
        return ponto
    p = degrau(.285, .262, (.03, -.045, -.085, -.155, -.085, -.045, .03), .1, .06, .8)
    p = degrau(.255, .24, (.11, .055, .03, -.035, .03, .055, .11), .178, .125, 1.08)
    # Tampo reto que fecha a placa de cima.
    V = [p(u, .178, .42) for u in U]+[(s*-.17, .19, 0)]+[p(u, .14, .42) for u in U]+[(s*-.17, .14, 0)]
    F = [(i, i+1, 7) for i in range(6)]+[(6, 0, 7)]+[(9+i, 8+i, 15) for i in range(6)]+[(8, 14, 15)]+[(i, (i+1) % 7, 8+(i+1) % 7, 8+i) for i in range(7)]
    junta(V, F, [rgb(AZUL)*1.25]*len(F))
    for u, y in ((-.8, .03), (.8, .03)): caixa(LATAO, p(u, y+.014, 1.05, .034), (.014, .014, .014), .4)
    peca(cotovelo, (s*OMBRO, 1.088, 0))
    c = s*.012
    torneado(LUVA, [(c, -.262, 0, .078, .078, .8), (c, -.2, 0, .092, .094), (c, -.06, 0, .112, .116), (c, .035, 0, .108, .112)], 10)
    g = lambda r: volta(lambda y: (r+.12*max(0, y+.06), r+.004+.12*max(0, y+.06)), (c, 0))
    # Placa de aço com ponta sobre o cotovelo.
    q = s*1.35
    chapa([(q-1.25, .03), (q-1.15, -.075), (q, -.12), (q+1.15, -.075), (q+1.25, .03), (q, .098)], g(.114), ACO, ACO2, .024, .024, .022, .3)
    cinta(COURO2, -.142, (.1, .103), .022, .012, 10, (c, 0, 0)); cinta(ACO, -.252, (.086, .087), .058, .02, 10, (c, 0, 0)); caixa(LATAO, (c+s*.106, -.13, .035), (.012, .02, .016))
    # Punho: palma, quatro dedos dobrados e polegar por cima.
    M = Argila().elipse((c, -.31, -.012), (.066, .068, .066), .03).elipse((c+s*.02, -.29, -.03), (.06, .06, .05), .03)
    M.malha((-.13, -.42, -.13), (.13, -.2, .13), .01, 90, LUVA)
    for i in range(4):
        z = .056-i*.036; r = .021-.001*abs(i-1.2)
        tubo(rgb(LUVA)*(1.05+.12*(i % 2)), [(c+s*.055, -.285, z), (c+s*.074, -.335, z*1.03), (c+s*.034, -.374, z*1.02), (c-s*.022, -.358, z*.98), (c-s*.03, -.325, z*.95)], [r, r*1.18, r*1.08, r, r*.7], 6, 5)
        caixa(rgb(LUVA)*1.35, (c+s*.077, -.318, z), (.012, .014, .014), .35)
    tubo(rgb(LUVA)*1.2, [(c-s*.03, -.268, .05), (c-s*.05, -.305, .078), (c-s*.018, -.342, .088), (c+s*.022, -.35, .08)], [.026, .029, .025, .014], 6, 5)
def engrossa(nome, k, punho=1):
    p = PECAS[nome]['partes']
    for i, (v, f, c) in enumerate(p):
        w = v.copy(); m = 1+(k-1)*np.ones(len(w)); w[:, 0] *= m; w[:, 2] *= m
        if punho != 1:
            t = np.clip((-.24-v[:, 1])/.03, 0, 1); q = 1+(punho-1)*t; w[:, 0] *= q; w[:, 2] *= q; w[:, 1] = -.32+(w[:, 1]+.32)*(1+(punho-1)*t)
        p[i] = (w, f, c)
braco(1, 'weaponArm', 'swordElbow'); braco(-1, 'freeArm', 'freeElbow')
for q in ('swordElbow', 'freeElbow'): engrossa(q, 1.13, 1.2)

# ---------------------------------------------------------------- pernas (o jogo espelha)
l = (QUADRIL-.115)/2
peca('leg', (PERNA, .115+l, 0)); torneado(0x3B2C30, [(0, -l, 0, .115, .12, .8), (0, -.1, 0, .118, .125), (0, .12, 0, .135, .15), (0, l, 0, .14, .155)], 9, varia=.1)
peca('boot', (PERNA, .115, 0))
torneado(0x231A1E, [(0, -.115, .045, .136, .2), (0, -.078, .045, .14, .206)], 12, quina=2.8)
torneado(COURO, [(0, -.08, .04, .13, .19), (0, -.005, .035, .128, .182), (0, .05, .0, .122, .14), (0, .16, 0, .122, .13), (0, .3, 0, .142, .15), (0, .325, 0, .135, .143)], 12, quina=2.4)
bico = lambda u, v, d: ((.139+d)*sin(u)*(1-.35*max(0, v)/.07), v+d*.5, .045+(.2+d)*cos(u)*(1-max(0, v+.02)*3.2))
chapa([(-1.45, -.074), (1.45, -.074), (1.3, .012), (.5, .062), (0, .075), (-.5, .062), (-1.3, .012)], bico, ACO, ACO2, .02, .016, .012, .24)
cinta(ACO, .062, (.128, .14), .042, .016, 12); cinta(COURO2, .2, (.128, .136), .03, .014, 12); cinta(ACO2, .3, (.142, .15), .034, .012, 12); caixa(LATAO, (.1, .215, .105), (.015, .02, .014), .3, (0, .75, 0))
canela = volta(lambda y: (.127+.06*max(0, y-.1), .137+.06*max(0, y-.1)))
chapa([(-.7, .115), (0, .095), (.7, .115), (.8, .285), (0, .295), (-.8, .285)], canela, COURO2, COURO, .02, .018, .022, .3)
peca('knee', (PERNA, .115+l, 0))
chapa([(-1.05, .04), (-.75, -.07), (0, -.15), (.75, -.07), (1.05, .04), (0, .125)], volta(lambda y: (.146, .158)), ACO, ACO2, .026, .024, .06, .5)

# ---------------------------------------------------------------- capa
peca('scarf', (0, 1.47, -.285))
warp = lambda t, b: t/8*b*8 if t < .125 else 1-(1-t)*b*8 if t > .875 else b+(t-.125)/.75*(1-2*b)
def pano(u, v):
    u = 2*warp(u, .055)-1; v = v*1.12 if v < .8 else .8*1.12+(v-.8)/.2*(1-.8*1.12); a = abs(u)
    larg = .27+.27*v**.8; barra = .985+.12*max(0, 1-a*2.4)+.11*max(0, 1-abs(a-.86)*5); y = -barra*v
    dobra = .034*cos(u*11)*v**.7; return (u*larg, y, -.05-.13*v-.05*v*v+dobra+.12*a*a*(.35+v*.4))
borda_ouro = lambda u, v: v > .9 or u < .1 or u > .9
lamina(pano, 12, 11, lambda u, v: OURO if borda_ouro(u, v) else rgb(PANO)*(1.12+.12*cos((2*u-1)*11)-.22*(v < .25)), .016)

# Anão: tronco, saia e pernas mais largos do que altos.
def alarga(nome, kx, kz):
    PECAS[nome]['partes'] = [(v*np.array([kx, 1, kz]), f, c) for v, f, c in PECAS[nome]['partes']]
for q in ('coat', 'coat_luz'): alarga(q, 1.1, 1.05)
for q in ('leg', 'boot', 'knee'): alarga(q, 1.17, 1.12)
exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'))
