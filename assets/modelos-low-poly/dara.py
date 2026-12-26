"""Dara, a aventureira da prancha docs/referencias/aventureira-v2.png. Blender 4.2.

Cabeça esculpida só para ela. Nomes e pontos de giro seguem docs/guia-blender-personagens.md.
Broche e franja maior no lado direito dela (-x). A espada da mochila continua a mesma, feita por formas.py.
"""
import sys
from math import sin, cos, pi, tau, sqrt, exp
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
import formas
from escultura import *

OMBRO, CABECA, PERNA, QUADRIL = .284, 1.55, .142, .925
PELE, ROSADO, LABIO = rgb(0xCB8A62), rgb(0xBE6448), rgb(0x962E1E)
CAB, CAB2, CAB3 = 0x2B2B48, 0x21213A, 0x18182A
ACO, ACO2, FIO, LATAO, OURO = 0x626F8E, 0x7482A2, 0x9AA2B4, 0x8E6440, 0xDC9E34
PANO, PANO2, COURO, COURO2, LUVA = 0x292D50, 0x333960, 0x573A2C, 0x764F38, 0x33262A
VERM, VERM2, BARRA = 0xA41016, 0xBA1A1A, 0x9C1820

def pino(cor, c, n, r=.0075):
    """Rebite de poucas faces, virado para n."""
    c, n = np.array(c, float), np.array(n, float); n /= np.linalg.norm(n); a = np.cross(n, (0, 1, .01)); a /= np.linalg.norm(a); b = np.cross(n, a)
    junta([c+a*r-n*r*.6, c+b*r-n*r*.6, c-a*r-n*r*.6, c-b*r-n*r*.6, c+n*r*.8], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], [rgb(cor, k) for k in (1.25, 1.1, .8, .9, .6)])
# ---------------------------------------------------------------- cabeça
peca('head', (0, CABECA, 0))
rosto = Argila()
rosto.elipse((0, .235, -.005), (.126, .148, .146)).elipse((0, .115, .038), (.1, .1, .1), .05)
rosto.dois('capsula', (.09, .112, .015), (.027, .036, .104), .027, .022, k=.03)        # mandíbula firme
rosto.dois('elipse', (.052, .09, .096), (.036, .036, .036), .04)
rosto.elipse((0, .032, .114), (.032, .021, .025), .022)
rosto.dois('elipse', (.071, .137, .099), (.03, .02, .026), .04)
rosto.dois('capsula', (.02, .209, .137), (.09, .218, .1), .015, .012, k=.025)
rosto.dois('elipse', (.051, .174, .15), (.034, .02, .021), .016, tira=True)
rosto.capsula((0, .205, .138), (0, .13, .171), .0095, .0125, .014)
rosto.elipse((0, .12, .172), (.0145, .0115, .0135), .009)
rosto.dois('elipse', (.0135, .115, .158), (.0085, .0075, .011), .007)
rosto.elipse((0, .072, .121), (.038, .026, .026), .025)
rosto.capsula((0, .07, -.02), (0, -.13, -.03), .056, .062, .03)
def cor_rosto(p):
    x, y, z = p; c = PELE*(.84 if y < .015 else 1.04)
    def mancha(cx, cy, cz, r, k):
        d = ((x-cx)/r[0])**2+((y-cy)/r[1])**2+((z-cz)/r[2])**2; return k*max(0, 1-d)
    for s in (-1, 1): c = c+(ROSADO-c)*mancha(s*.072, .125, .12, (.04, .026, .05), .28)
    c = c+(ROSADO-c)*mancha(0, .118, .18, (.025, .02, .03), .3)
    for s in (-1, 1): c = c+(rgb(0x8A5046)-c)*mancha(s*.056, .186, .135, (.042, .02, .05), .35)
    return c
rosto.malha((-.17, -.2, -.18), (.17, .41, .22), .005, 1700, cor_rosto, lambda p: 1 if p[2] > .07 and .03 < p[1] < .23 and abs(p[0]) < .1 else 0, alisa=2)
def rente(x, y, d=0): return np.array([x, y, rosto.frente(x, y)+d])
for s in (-1, 1):
    olho((s*.0505, .1715, .1105), .033, 0x8A5426, (-s*.01, -.01), .52)
    mecha([(s*.021, .167, .137), (s*.037, .185, .1455), (s*.058, .19, .1405), (s*.084, .185, .117)], [.004, .0095, .0095, .004], [.004, .0065, .0065, .003], (0, .8, 1), rgb(0x9A5E48), 5)
    mecha([(s*.0215, .162, .1395), (s*.037, .1765, .1495), (s*.058, .1815, .146), (s*.08, .1785, .124), (s*.095, .186, .103)], [.0018, .0042, .0052, .0045, .0006], [.003, .0042, .0045, .004, .001], (0, .3, 1), 0x17101A, 6)
    mecha([(s*.023, .1595, .137), (s*.045, .1525, .142), (s*.067, .1555, .133), (s*.081, .17, .117)], [.0015, .0025, .0025, .0015], [.002, .0035, .0035, .002], (0, -.6, 1), rgb(0xA8674C), 5)
    # Sobrancelha grossa e reta, baixa perto do nariz: a cara fechada da imagem.
    mecha([rente(s*.0185, .197, .002), rente(s*.043, .2065, .004), rente(s*.074, .216, .003), rente(s*.1, .209, 0)], [.005, .0072, .0055, .001], [.005, .007, .0055, .001], (0, .2, 1), 0x1D1620, 5)
    # Orelha.
    tubo(PELE, [(s*.112, .12, .002), (s*.137, .135, -.004), (s*.144, .17, -.014), (s*.13, .195, -.018)], [.014, .022, .024, .012], 7, 6, achata=.5)
    mecha([(s*.132, .132, .012), (s*.146, .155, .006), (s*.142, .18, -.002)], [.004, .009, .003], [.002, .004, .001], (s*.6, 0, 1), rgb(ROSADO)*.7, 4)
for s in (-1, 1):
    mecha([rente(0, .0785, .002), rente(s*.013, .0815, .0025), rente(s*.032, .0735, -.001)], [.0052, .0064, .001], [.005, .006, .001], (0, .5, 1), LABIO, 4)
mecha([rente(-.029, .073, -.001), rente(-.012, .066, .003), rente(.012, .066, .003), rente(.029, .073, -.001)], [.001, .0082, .0082, .001], [.001, .008, .008, .001], (0, -.3, 1), rgb(LABIO)*1.0, 6)
mecha([rente(-.033, .0725, .0005), rente(0, .0752, .005), rente(.033, .0725, .0005)], [.0008, .0017, .0008], [.001, .002, .001], (0, 0, 1), 0x35120F, 5)

# Cabelo puxado para o rabo alto. Casca por baixo e mechas largas da testa e da nuca até o anel.
NO = np.array([0, .372, -.135]); EIXO = np.array([0, .62, -.78]); EIXO /= np.linalg.norm(EIXO)
casca = Argila().elipse((0, .25, -.035), (.14, .15, .145)).elipse((0, .31, -.03), (.12, .08, .125), .035).elipse((0, .14, -.085), (.1, .1, .07), .05).elipse(tuple(NO), (.06, .055, .06), .05)
casca.malha((-.2, -.02, -.24), (.2, .48, .2), .011, 330, CAB2)
def fora(a, y, d=0):
    r = np.linspace(.32, .02, 700); Q = np.stack([r*sin(a), np.full(700, y), -.02+r*cos(a)], 1)
    k = int(np.argmax(np.minimum(casca.campo(Q), rosto.campo(Q)) < 0)); return Q[k]+d*np.array([sin(a), 0, cos(a)])
def puxa(a, y, am, ym, l, c, n=5):
    A, M = fora(a, y, .003), fora(am, ym, .012); F = NO+np.array([.035*sin(a), .02*cos(a), 0])
    mecha([A, M, F], [l*.55, l, l*.5], [.01, .02, .012], M-np.array([0, .2, -.02]), c, n)
for s in (-1, 1):
    for a, y, am, ym, l, c in ((.3, .305, .8, .368, .03, CAB), (.72, .28, 1.25, .35, .034, CAB2), (1.15, .255, 1.7, .325, .036, CAB), (1.5, .2, 2.1, .29, .036, CAB2), (1.95, .13, 2.45, .24, .036, CAB), (2.5, .08, 2.85, .2, .036, CAB2)):
        puxa(s*a, y, s*am, ym, l, c)
    # Pontas soltas na nuca.
    mecha([fora(s*2.1, .08, .004), fora(s*2.2, .03, .014), fora(s*2.2, .03, .02)+np.array([s*.012, -.055, -.02])], [.014, .013, .001], [.01, .01, .001], (s, 0, -1), CAB3, 5)
# Franja: a maior varre para a direita dela, a outra desce até o queixo do lado esquerdo.
mecha([(.03, .35, .08), (-.008, .345, .15), (-.062, .285, .168), (-.12, .215, .122), (-.156, .18, .045), (-.176, .155, -.02)], [.016, .04, .052, .042, .024, .001], [.014, .026, .028, .022, .014, .001], (-.35, .5, 1), CAB, 10)
mecha([(.012, .345, .11), (-.022, .3, .152), (-.07, .245, .142), (-.115, .18, .098)], [.014, .03, .026, .004], [.01, .018, .018, .003], (-.3, .2, 1), CAB2, 7)
mecha([(.028, .35, .08), (.055, .345, .147), (.103, .285, .146), (.14, .195, .114), (.147, .11, .108), (.13, .035, .128)], [.014, .036, .042, .031, .019, .001], [.013, .024, .025, .019, .013, .001], (.45, .4, 1), CAB, 10)
mecha([(.025, .345, .11), (.042, .3, .152), (.083, .24, .14), (.12, .175, .1)], [.012, .026, .024, .003], [.009, .015, .015, .003], (.3, .2, 1), CAB2, 7)
# Mecha fina na frente da orelha direita dela.
mecha([(-.12, .235, .085), (-.142, .16, .07), (-.138, .08, .066), (-.115, .015, .085)], [.018, .019, .013, .001], [.012, .013, .01, .001], (-1, 0, .6), CAB2, 7)
# Anel vermelho com beiras douradas, inclinado, e o começo do rabo.
def no_rabo(p):
    q = np.array([1, 0, 0]); w = np.cross(q, EIXO); return NO+EIXO*(p[1]+.035)+q*p[0]+w*p[2]
torneado(CAB2, [(0, -.03, 0, .075, .07), (0, .0, 0, .054, .054), (0, .06, 0, .056, .056), (0, .085, 0, .068, .064), (0, .115, 0, .05, .048), (0, .13, 0, .02, .02)], 10, m=no_rabo, varia=.14)
cinta(VERM2, .004, (.056, .056), .044, .012, 14, m=no_rabo)
for y in (-.008, .04): cinta(OURO, y, (.057, .057), .015, .019, 14, m=no_rabo)
# Cabeça da trança: gomos que saem do anel, sobem e viram para baixo.
BASE = np.array([0, .455, -.262])
def gomo(P, l, h, frente, c): mecha(P, [l*.6, l, l*.35], [h*.6, h, h*.5], frente, c, 6)
for s, c in ((1, CAB), (-1, CAB2), (0, CAB)):
    gomo([NO+EIXO*.1+np.array([s*.03, .015, 0]), NO+EIXO*.15+np.array([s*.05, .045, 0]), BASE+np.array([s*.035, -.015, -.045])], .046, .04, (s*.8, 1, -.3), c)
gomo([NO+EIXO*.09+np.array([0, -.03, 0]), NO+EIXO*.12+np.array([0, -.035, .01]), BASE+np.array([0, -.07, .015])], .05, .035, (0, -1, .3), CAB3)

# ---------------------------------------------------------------- trança
peca('braid', (0, CABECA+BASE[1], BASE[2]))
def tranca(L, larg, nos):
    C = curva(L, nos+1)
    for i in range(nos):
        c, h = C[i], C[i+1]-C[i]; w = larg*(1-.4*i/nos)*(.82 if i == 0 else 1)
        for s in ((1, -1) if i % 2 else (-1, 1)):
            for z in (-1, 1):   # frente e costas, para a trança ser cheia de qualquer lado
                mecha([c+(s*w*.6, -h[1]*.4, z*w*.1), c+(s*w*.62, h[1]*.4, z*w*.42), c+(-s*w*.12, h[1]*1.15, z*w*.16)], [w*.35, w*.72, w*.2], [w*.4, w*.8, w*.3], (s*.75, .1, z), CAB if s > 0 else CAB2, 4)
fim = np.array([0, -.6, -.065])
tranca([(0, .03, -.01), (0, -.1, -.05), (0, -.34, -.075), fim], .08, 7)
cinta(BARRA, -.022, (.036, .034), .034, .009, 10, m=lambda p: fim+p)
torneado(CAB2, [(0, -.17, .008, .003, .003, .8), (0, -.11, .004, .028, .026, .9), (0, -.055, 0, .038, .034, 1.05), (0, -.01, 0, .029, .027, 1)], 7, m=lambda p: fim+p, varia=.16)

# ---------------------------------------------------------------- tronco
peca('coat')
corpo = perfil((.76, .19, .145), (.86, .188, .144), (.98, .158, .12), (1.06, .148, .114), (1.18, .166, .125), (1.3, .192, .134), (1.4, .195, .12), (1.45, .155, .098), (1.5, .078, .072))
torneado(PANO, [(0, y, 0, *corpo(y)) for y in (.76, .86, .98, 1.06, 1.18, 1.3, 1.4, 1.45, 1.5)], 16, quina=2.15)
def peito(g):
    def f(u, v, d):
        x, y, z = volta(lambda y: tuple(r+g for r in corpo(y)))(u, v, d)
        return x, y, z+.024*exp(-((abs(u)-.42)/.45)**2-((v-1.305)/.085)**2)
    return f
frente = lambda u, v, d: peito(.004)(u, v, d)
def lados():
    # Couraça de aço em metades, com o arco de latão por baixo do busto.
    chapa([(0, 1.245), (0, 1.42), (.42, 1.43), (.95, 1.41), (1.32, 1.34), (1.36, 1.235), (.95, 1.185), (.45, 1.2)], peito(.008), ACO, FIO, .01, .02, .014, .11, (.46, 1.315))
    friso(LATAO, [peito(.012)(u, v, .004) for u, v in ((0, 1.232), (.25, 1.205), (.5, 1.185), (.95, 1.17), (1.38, 1.22))], [(sin(u), 0, cos(u)) for u in (0, .25, .5, .95, 1.38)], .026, .016, False)
    # Corpete com costuras.
    for a in (.32, .82, 1.4): friso(0x1C1F38, [frente(a+.05*t, 1.03+.16*t, 0) for t in np.linspace(0, 1, 4)], [(sin(a), 0, cos(a))]*4, .012, .005, False)
    chapa([(1.62, 1.2), (1.62, 1.4), (2.3, 1.42), (2.95, 1.4), (2.9, 1.2)], peito(.004), PANO2, COURO, .012, .014, .006, .16)
espelha(lados)
friso(0x1C1F38, [frente(0, y, 0) for y in (1.02, 1.08, 1.14, 1.2)], [(0, 0, 1)]*4, .014, .006, False)
# Correia do broche à axila direita dela.
C = [peito(.03)(u, v, 0) for u, v in ((-.28, 1.42), (-.62, 1.34), (-.98, 1.26), (-1.4, 1.18))]
friso(COURO2, C, [(-.4, 0, 1), (-.6, 0, .9), (-.8, 0, .6), (-1, 0, .2)], .034, .012, False)
for u, v in ((-.5, 1.37), (-.8, 1.3), (-1.12, 1.23)): pino(OURO, peito(.044)(u, v, 0), (sin(u), 0, cos(u)))
# Cintos: o largo com fivela quadrada e dois caídos que se cruzam atrás.
cinta(COURO, .955, corpo(.98), .076, .02, 18)
for y in (.962, 1.018): cinta(COURO2, y, tuple(r+.018 for r in corpo(.98)), .01, .005, 18)
for x, y, a, b in ((0, .045, .054, .0105), (0, -.045, .054, .0105), (-.047, 0, .0105, .048), (.047, 0, .0105, .048)): caixa(OURO, (x, .993+y, .153), (a, b, .013), .3)
caixa(OURO, (.014, .993, .158), (.034, .0075, .009))
saia = lambda g: volta(lambda y: (.176+g+(.97-y)*.3, .138+g+(.97-y)*.36))
for s in (-1, 1):
    A = np.linspace(.0, pi+.5, 10); y = lambda a: .957-.075*(.5-.5*cos(min(a, 2.2)/2.2*pi))+.03*max(0, a-2.2)
    friso(COURO2 if s > 0 else COURO, [saia(.034+.006*(s > 0))(s*a, y(a), 0) for a in A], [(s*sin(a), .15, cos(a)) for a in A], .04, .014, False)
    for a in (.75, 1.25, 1.75, 2.3): pino(OURO, saia(.05+.006*(s > 0))(s*a, y(a), 0), (s*sin(a), 0, cos(a)))
    # Bolsa de couro no quadril.
    caixa(COURO2, (s*.187, .985, .055), (.024, .036, .032), .25, (0, s*.35, 0)); caixa(COURO, (s*.197, 1.004, .058), (.022, .016, .035), .3, (0, s*.35, 0))
# Saia em painéis escuros com barra vermelha.
def paineis():
    chapa([(.36, .95), (1.4, .95), (1.62, .7), (1.2, .6), (.5, .735)], saia(.002), PANO2, BARRA, .022, .015, .006, .2)
    chapa([(1.3, .95), (2.35, .95), (2.3, .66), (1.72, .585), (1.45, .67)], saia(-.006), PANO, BARRA, .022, .015, .006, .2)
    chapa([(2.1, .95), (pi-.04, .95), (pi-.1, .6), (2.55, .55), (2.2, .66)], saia(.006), PANO2, BARRA, .022, .015, .006, .2)
espelha(paineis)
chapa([(-.34, .95), (.34, .95), (.32, .625), (-.05, .5), (-.32, .6)], saia(.016), PANO, BARRA, .022, .015, .006, .12)
# Lenço alto no pescoço, em três dobras largas que descem na frente.
for rx, rz, y, cai, r, c, g in ((.1, .092, 1.548, .03, .031, VERM2, 0), (.128, .112, 1.505, .05, .04, VERM, 1.7), (.155, .13, 1.458, .07, .04, VERM2, 3.1)):
    L = [(rx*sin(a), y-cai*max(0, cos(a))**2+.012*sin(a*2+g), -.012+rz*cos(a)) for a in np.linspace(pi, pi+tau, 15)]
    tubo(c, L, [r, r*1.15, r*.95, r*1.2, r], 7, 16, lambda t: 1+.14*sin(t*21+g), achata=.8)
# Broche azul.
Q = np.array([-.082, 1.402, .168]); E = np.array([-.28, .12, .95]); E /= np.linalg.norm(E)
def broche(p):
    q = np.cross((0, 1, 0), E); q /= np.linalg.norm(q); return Q+E*p[1]+q*p[0]+np.cross(E, q)*p[2]
torneado(OURO, [(0, -.01, 0, .042, .042, .7), (0, .01, 0, .044, .044, 1), (0, .02, 0, .037, .037, 1.3), (0, .016, 0, .029, .029, .7)], 12, m=broche)
torneado(0x1690F4, [(0, .012, 0, .029, .029, .8), (0, .026, 0, .022, .022, 1.05), (0, .033, 0, .009, .009, 1.45)], 8, m=broche, varia=.14)

# ---------------------------------------------------------------- braços
def braco(s, nome, cotovelo, ombreira):
    peca(nome, (s*OMBRO, 1.426, 0))
    A = Argila().capsula((s*-.03, .0, 0), (0, -.06, 0), .07, .068, .03).capsula((0, -.05, 0), (0, -.35, 0), .062, .052, .03).elipse((s*.008, -.18, .014), (.057, .08, .06), .03)
    A.malha((-.15, -.44, -.13), (.15, .1, .13), .009, 190, lambda p: rgb(PANO) if p[1] > -.165 else PELE*1.02)
    torneado(PANO, [(0, -.2, 0, .074, .077, .75), (0, -.185, 0, .078, .081), (0, -.08, 0, .078, .08)], 11, varia=.12); cinta(COURO, -.205, (.071, .074), .022, .01, 11)
    # Duas lâminas de aço que acompanham o braço, por baixo da ombreira solta.
    def aba(r, k): return lambda u, v, d: (s*(-.014+(r-k*v+d)*cos(u)), v, (r+.006-k*v+d)*sin(u))
    chapa([(-1.55, -.075), (-1.35, -.155), (0, -.2), (1.35, -.155), (1.55, -.075), (0, -.1)], aba(.085, .06), ACO, FIO, .017, .014, .006, .6)
    chapa([(-1.6, -.05), (-1.45, -.1), (0, -.142), (1.45, -.1), (1.6, -.05), (0, -.06)], aba(.09, .08), ACO, FIO, .017, .015, .006, .6)
    peca(ombreira, (s*OMBRO, 1.426, 0))
    cupula = lambda u, v, d: (s*(-.075+(.186-.03*min(0, v)+d)*cos(max(0, v))*cos(u)), -.012+(.122+d)*sin(v), (.13-.03*min(0, v)+d)*cos(max(0, v))*sin(u))
    chapa([(-1.6, .05), (-1.45, -.34), (-.5, -.42), (0, -.6), (.5, -.42), (1.45, -.34), (1.6, .05), (1.75, .75), (0, 1.02), (-1.75, .75)], cupula, ACO2, FIO, .022, .018, .008, .42, (0, .2))
    for a in (-1.25, 1.25): pino(LATAO, cupula(a, -.14, .022), (s*cos(a), 0, sin(a)), .009)
    peca(cotovelo, (s*OMBRO, 1.088, 0))
    torneado(PELE, [(0, -.27, 0, .038, .04, .9), (0, -.12, 0, .046, .048), (0, .03, 0, .052, .054)], 9)
    g = lambda r: volta(lambda y: (r+.12*max(0, y+.24), r+.003+.12*max(0, y+.24))); q = s*1.1
    torneado(COURO, [(0, -.25, 0, .049, .051), (0, -.05, 0, .067, .069)], 11, varia=.14)
    chapa([(q-1.25, -.225), (q-1.4, -.06), (q, -.045), (q+1.4, -.06), (q+1.25, -.225), (q, -.235)], g(.05), ACO, FIO, .013, .015, .014, .3)
    cinta(COURO2, -.075, (.066, .068), .05, .016, 11); cinta(COURO2, -.262, (.047, .049), .036, .013, 11)
    for a in (-.9, 0, .9): pino(OURO, g(.0615)(q+a, -.05, 0), (sin(q+a), 0, cos(q+a)))
    M = Argila().elipse((0, -.31, -.006), (.036, .046, .046), .02).elipse((s*.008, -.29, -.012), (.034, .038, .038), .02)
    M.malha((-.08, -.38, -.09), (.08, -.22, .08), .007, 90, LUVA)
    for i in range(4):
        z = .035-i*.0232; r = .0132-.0008*abs(i-1.2)
        D = [(s*.024, -.312, z), (s*.04, -.342, z*1.05), (s*.022, -.372, z*1.02), (-s*.012, -.366, z), (-s*.018, -.345, z*.95)]
        tubo(PELE, D, [r, r*1.1, r*1.04, r*.95, r*.6], 6, 5); tubo(LUVA, D[:2], [r*1.3, r*1.32], 6, 2)
    tubo(PELE, [(-s*.018, -.285, .032), (-s*.028, -.315, .05), (-s*.008, -.342, .056), (s*.012, -.35, .05)], [.014, .0145, .0125, .008], 6, 5)
    tubo(LUVA, [(-s*.016, -.28, .028), (-s*.027, -.308, .046)], [.018, .0175], 6, 2)
braco(1, 'weaponArm', 'swordElbow', 'ombreiraArma'); braco(-1, 'freeArm', 'freeElbow', 'ombreiraLivre')

# ---------------------------------------------------------------- pernas (o jogo espelha)
l = (QUADRIL-.115)/2
peca('leg', (PERNA, .115+l, 0)); torneado(PANO, [(0, -l, 0, .05, .055, .8), (0, -.12, -.008, .07, .078), (0, -.02, 0, .078, .088, .85), (0, .03, .004, .088, .1, 1.1), (0, .07, .004, .08, .094, .85), (0, .12, .004, .09, .104, 1.08), (0, .28, 0, .098, .115), (0, l, 0, .094, .115)], 11, varia=.13)
peca('boot', (PERNA, .115, 0))
torneado(0x2E211D, [(0, -.115, .04, .062, .128, .7), (0, -.088, .04, .064, .13)], 12, quina=2.5); caixa(0x2E211D, (0, -.096, -.052), (.05, .019, .036), .2)
torneado(COURO, [(0, -.09, .036, .062, .124), (0, -.056, .036, .063, .118), (0, -.022, .024, .06, .1), (0, .016, .006, .055, .075), (0, .05, 0, .053, .066), (0, .1, -.004, .058, .066), (0, .22, -.01, .072, .08), (0, .29, -.004, .072, .078), (0, .325, 0, .071, .078), (0, .335, 0, .055, .062)], 12, varia=.1)
torneado(COURO2, [(0, -.09, .074, .0655, .094), (0, -.056, .074, .066, .088), (0, -.03, .064, .056, .07)], 12, varia=.1)     # biqueira
chapa([(-pi+.05, .085), (-1, .07), (0, .03), (1, .07), (pi-.05, .085), (1, .115), (0, .095), (-1, .115)], volta(lambda y: (.057, .066)), COURO2, LATAO, .009, .013, .003, .35)
friso(0x3C271E, [volta(lambda y: (.06+.05*max(0, y-.1), .068+.05*max(0, y-.1)))(0, y, 0) for y in (.13, .2, .27)], [(0, 0, 1)]*3, .013, .007, False)
cano = volta(lambda y: (.069+.03*max(0, y-.24), .076+.03*max(0, y-.24)))
chapa([(-pi+.05, .25), (-1.2, .225), (0, .17), (1.2, .225), (pi-.05, .25), (pi-.05, .318), (0, .318), (-pi+.05, .318)], cano, COURO2, COURO, .013, .016, .004, .35)
peca('knee', (PERNA, .115+l, 0))
# Pirâmide de aço sobre a tira de couro.
cinta(COURO, -.055, (.076, .084), .05, .012, 12)
J = volta(lambda y: (.1, .108))
chapa([(0, .1), (.62, .005), (0, -.115), (-.62, .005)], J, ACO2, FIO, .015, .016, .042, .3)
chapa([(0, -.075), (.5, -.03), (.62, -.085), (0, -.165), (-.62, -.085), (-.5, -.03)], volta(lambda y: (.09, .098)), ACO, LATAO, .012, .012, .006, .3)

# ---------------------------------------------------------------- pontas do lenço
peca('scarf', (0, 1.51, -.172))
def ponta(lado, comp, larg, fase):
    def f(u, v):
        w = larg*(.75+.45*sin(pi*min(1, v*1.15)))*(1-.93*(max(0, v-.5)/.5)**1.4)
        x = lado*(.06+.26*v)-.08*v+.17*sin(6*v+fase)*v+(u-.5)*w
        return x, -v*comp*.6+.085*sin(7*v+fase)*v**.5+.028*cos(u*9+v*2)+.03*(u-.5)*sin(5*v+fase), -v*comp-.03*(u-.5)
    return lambda *_: lamina(f, 5, 12, lambda u, v: rgb((0xD02436, 0xA81830, 0xDA2C38, 0xB81C30, 0xE03A3E)[int(u*5) % 5])*(1.04-.16*(v < .15)), .014)
ponta(-1, 1.5, .23, .2)(); ponta(1, 1.12, .19, 1.3)()

# Espada da mochila, sem mudança.
formas.sword(.123, 1.385); formas.finish('travelBlade')
exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'))
