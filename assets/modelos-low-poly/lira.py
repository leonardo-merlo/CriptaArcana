"""Lira, arqueira elfa da prancha docs/referencias/lira-v1.png. Blender 4.2.

Cabeça esculpida só para ela. Nomes e pontos de giro seguem docs/guia-blender-personagens.md.
Ponta grande da lua, manto e aljava no lado direito dela (-x). Ombreira de marfim no esquerdo (+x).
"""
import sys
from math import sin, cos, pi, tau, sqrt, exp
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *

OMBRO, CABECA, PERNA, QUADRIL = .285, 1.56, .136, .925
PELE, ROSADO, LABIO = rgb(0xEFC4A8), rgb(0xE8A088), rgb(0xA8504C)
CAB, CAB2, CAB3 = 0xC6C8E0, 0xA9ABC8, 0x8486A6
MARFIM, MARFIM2, OURO, LATAO = 0xD3C7B6, 0xE6DCCB, 0xC48C38, 0xE4AC40
PANO, PANO2, FUNDO, COURO, COURO2, LUVA = 0x342F74, 0x443E8C, 0x2A2A5A, 0x4C352E, 0x6B4A3A, 0x2E2C4C

# ---------------------------------------------------------------- cabeça
peca('head', (0, CABECA, 0))
rosto = Argila()
rosto.elipse((0, .235, -.005), (.124, .148, .146)).elipse((0, .115, .04), (.096, .1, .1), .05)
rosto.dois('capsula', (.08, .11, .02), (.02, .036, .106), .026, .019, k=.035)        # queixo fino, mandíbula marcada
rosto.dois('elipse', (.05, .092, .098), (.036, .034, .036), .04)                       # bochecha cheia, sem cavar o rosto
rosto.elipse((0, .034, .116), (.026, .02, .024), .025)
rosto.dois('elipse', (.068, .134, .1), (.03, .02, .026), .045)                         # maçãs altas
rosto.dois('capsula', (.02, .211, .134), (.088, .216, .1), .014, .011, k=.025)        # arco da testa
rosto.dois('elipse', (.05, .174, .15), (.033, .02, .021), .016, tira=True)            # órbitas
rosto.capsula((0, .205, .138), (0, .128, .17), .009, .0115, .014)                     # nariz fino e reto
rosto.elipse((0, .119, .172), (.0125, .0105, .0135), .009)
rosto.dois('elipse', (.0115, .1145, .158), (.0075, .007, .011), .007)
rosto.elipse((0, .072, .122), (.036, .026, .026), .025)
rosto.capsula((0, .07, -.02), (0, -.13, -.03), .052, .056, .03)                       # pescoço longo
def cor_rosto(p):
    x, y, z = p; c = PELE*(.86 if y < .015 else 1.04)
    def mancha(cx, cy, cz, r, k):
        d = ((x-cx)/r[0])**2+((y-cy)/r[1])**2+((z-cz)/r[2])**2; return k*max(0, 1-d)
    for s in (-1, 1): c = c+(ROSADO-c)*mancha(s*.07, .125, .12, (.04, .026, .05), .3)
    c = c+(ROSADO-c)*mancha(0, .118, .18, (.025, .02, .03), .35)
    for s in (-1, 1): c = c+(rgb(0xC08C98)-c)*mancha(s*.056, .186, .135, (.042, .02, .05), .3)
    return c
fino_rosto = lambda p: 1 if p[2] > .07 and .03 < p[1] < .23 and abs(p[0]) < .1 else 0
rosto.malha((-.17, -.2, -.18), (.17, .41, .22), .005, 1700, cor_rosto, fino_rosto, alisa=2)
def rente(x, y, d=0): return np.array([x, y, rosto.frente(x, y)+d])
for s in (-1, 1):
    olho((s*.05, .172, .1105), .033, 0x9C84F4, (s*.03, -.05), .5)
    # Pálpebra de cima com cílio escuro que puxa para fora, em amêndoa.
    mecha([(s*.02, .168, .136), (s*.036, .186, .1445), (s*.057, .1895, .1405), (s*.083, .182, .117)], [.004, .009, .0095, .004], [.004, .0065, .0065, .003], (0, .8, 1), rgb(0xB4786A), 5)
    mecha([(s*.0205, .1625, .139), (s*.036, .1765, .149), (s*.057, .1795, .1455), (s*.079, .1755, .1235), (s*.097, .186, .1)], [.0018, .0042, .005, .0045, .0006], [.003, .0042, .0045, .004, .001], (0, .3, 1), 0x2A1C30, 6)
    mecha([(s*.022, .16, .137), (s*.045, .154, .142), (s*.067, .157, .133), (s*.081, .171, .117)], [.0015, .0025, .0025, .0015], [.002, .0035, .0035, .002], (0, -.6, 1), rgb(0xD8A498), 5)
    # Sobrancelha fina, arqueada, mais grossa perto do nariz.
    mecha([rente(s*.02, .1985, .001), rente(s*.045, .2075, .003), rente(s*.072, .213, .002), rente(s*.096, .204, 0)], [.0045, .0062, .005, .001], [.004, .0055, .0045, .001], (0, .2, 1), 0x4E4458, 5)
    # Sardas leves.
    for x, y in ((.034, .134), (.047, .127), (.06, .134), (.05, .142), (.071, .126), (.026, .126)):
        caixa(PELE*.72, rente(s*x, y, .0002), (.0019, .0019, .0012), 0)
    # Orelha longa e pontuda, com a concha escura por dentro.
    tubo(PELE, [(s*.112, .135, .012), (s*.15, .158, .004), (s*.205, .185, -.022), (s*.292, .222, -.066)], [.024, .037, .028, .002], 8, 7, achata=.42)
    mecha([(s*.13, .146, .02), (s*.165, .165, .013), (s*.235, .197, -.022)], [.01, .018, .002], [.003, .006, .001], (0, 0, 1), ROSADO*.72, 5)
# Lábios em volume, com a linha da boca entre eles.
for s in (-1, 1):
    mecha([rente(0, .0785, .002), rente(s*.013, .0815, .0025), rente(s*.031, .0745, -.001)], [.0052, .0062, .001], [.005, .006, .001], (0, .5, 1), LABIO, 4)
mecha([rente(-.029, .0735, -.001), rente(-.012, .0665, .003), rente(.012, .0665, .003), rente(.029, .0735, -.001)], [.001, .0072, .0072, .001], [.001, .0075, .0075, .001], (0, -.3, 1), rgb(LABIO)*.92, 6)
mecha([rente(-.031, .0745, .0005), rente(0, .0752, .005), rente(.031, .0745, .0005)], [.0008, .0016, .0008], [.001, .002, .001], (0, 0, 1), 0x4A1C22, 5)

# Cabelo: casca por baixo e mechas largas por cima, repartidas um pouco para o lado esquerdo dela.
casca = Argila().elipse((0, .25, -.035), (.143, .15, .145)).elipse((0, .32, -.012), (.125, .078, .122), .035).elipse((0, .13, -.085), (.105, .1, .075), .05)
casca.malha((-.2, -.02, -.24), (.2, .44, .2), .011, 330, CAB2)
def fora(a, y, d=0):
    """Ponto na superfície do cabelo ou do rosto, no ângulo a a partir da frente."""
    r = np.linspace(.32, .02, 700); P = np.stack([r*sin(a), np.full(700, y), -.02+r*cos(a)], 1)
    k = int(np.argmax(np.minimum(casca.campo(P), rosto.campo(P)) < 0)); return P[k]+d*np.array([sin(a), 0, cos(a)])
def penteia(a0, y0, a1, y1, a2, y2, l, cor, h=.018, n=7):
    P = [fora(a0, y0, .002), fora(a1, y1, .008), fora(a2, y2, .004)]
    mecha(P, [l*.5, l, l*.7], [h*.6, h, h*.6], P[1]-np.array([0, .16, -.02]), cor, n)
R = .16      # risca
for s in (-1, 1):
    for i, (a1, y1, a2, y2, l, c) in enumerate(((.95, .325, 1.75, .235, .036, CAB), (1.35, .35, 2.2, .225, .036, CAB2), (1.8, .365, 2.6, .235, .036, CAB), (2.4, .365, 2.9, .24, .034, CAB2))):
        P = [np.array([.03, .392-.004*i, .075-.045*i]), fora(s*a1, y1, .01), fora(s*(a1+a2)/2, (y1+y2)/2, .012), fora(s*a2, y2, .004)]
        mecha(P, [.02, l, l*1.05, l*.6], [.012, .02, .02, .012], P[1]-np.array([0, .12, -.02]), c, 7)
    # Do lado da cabeça para a nuca, por trás da orelha.
    for y0, y1, a0, l, c in ((.235, .13, 1.5, .034, CAB2), (.19, .07, 1.75, .034, CAB), (.13, .02, 1.95, .03, CAB3)):
        P = [fora(s*a0, y0, .004), fora(s*(a0+.65), (y0+y1)/2+.01, .01), np.array([s*.018, y1+.03, -.168])]
        mecha(P, [.022, l, .018], [.012, .02, .014], P[1]*np.array([1, 0, 1]), c, 6)
# Topete que sobe na risca e emoldura a testa.
mecha([(.035, .385, .07), (-.02, .388, .118), (-.08, .335, .138), (-.128, .25, .1), (-.142, .185, .045), (-.136, .15, -.015)], [.018, .036, .042, .036, .026, .004], [.014, .026, .028, .024, .016, .003], (-.35, .5, 1), CAB, 9)
mecha([(.03, .385, .06), (.075, .37, .11), (.12, .3, .106), (.142, .22, .055), (.138, .165, -.01)], [.016, .03, .034, .028, .004], [.014, .024, .024, .018, .003], (.45, .5, 1), CAB, 9)
# Mechas soltas no rosto: a da direita dela mais cheia, a da esquerda fina e comprida.
mecha([(-.085, .318, .135), (-.122, .23, .13), (-.136, .13, .112), (-.126, .05, .1), (-.1, -.015, .108), (-.122, -.05, .128)], [.016, .024, .023, .018, .011, .001], [.012, .017, .017, .014, .009, .001], (-.5, 0, 1), CAB, 10)
mecha([(.062, .345, .13), (.112, .27, .148), (.136, .17, .142), (.12, .08, .132), (.112, .01, .138), (.14, -.045, .155)], [.012, .018, .016, .012, .008, .001], [.01, .013, .012, .01, .007, .001], (.5, 0, 1), CAB2, 10)

# Tiara: aro que desce na testa e fecha em V na nuca, com losango na frente.
def y_aro(a): a = abs((a+pi) % tau-pi); return float(np.interp(a, [0, .25, .7, 1.5, 2.3, pi], [.262, .272, .285, .29, .255, .185]))
A = [tau*i/30 for i in range(30)]
friso(OURO, [fora(a, y_aro(a), .009+.008*(abs((a+pi) % tau-pi) > .5)) for a in A], [(sin(a), .1, cos(a)) for a in A], .021, .011)
chapa([(0, .312), (.021, .276), (0, .232), (-.021, .276)], lambda u, v, d: (u, v, rosto.frente(0, .262)+.011+d), OURO, LATAO, .008, .009, .003, .2)
caixa(0xE8DFF8, (0, .274, rosto.frente(0, .262)+.021), (.0055, .0085, .005), .4, (0, 0, .0))
for s in (-1, 1): friso(OURO, [rente(0, .268, .006), rente(s*.028, .254, .006), rente(s*.052, .268, .006)], [(0, 0, 1)]*3, .009, .008, False)
# Lua crescente de pé atrás da cabeça: a ponta da direita dela é a grande.
def lua(t):      # t de 0 (ponta grande) a 1 (ponta pequena)
    a = -2.62+4.5*t; r = .262-.05*t; w = .058*sin(pi*min(1, t*1.02+.0))**.7*(1-.45*t)
    return np.array([-.012+r*sin(a), .425-r*cos(a)*1.02, -.15-.03*sin(pi*t)]), np.array([sin(a), -cos(a)*1.02, 0]), max(w, .0015)
V, F, K = [], [], []; m = 22
for i in range(m+1):
    p, q, w = lua(i/m)
    for h, z in ((-w, 0), (-w*.35, .02*w/.04), (w*.55, .017*w/.04), (w*.8, 0), (w*.55, -.017*w/.04), (-w*.35, -.02*w/.04)): V.append(p+q*h+np.array([0, 0, z]))
for i in range(m):
    for k in range(6): j = (k+1) % 6; F.append((i*6+k, i*6+j, i*6+6+j, i*6+6+k)); K.append(np.clip(rgb(LATAO)*(1.12, 1, .82, .8, .9, 1.1)[k]*(1+.07*sin(i*2.3+k)), 0, 1))
F += [tuple(range(5, -1, -1)), tuple(range(m*6, m*6+6))]; K += [rgb(OURO)]*2; junta(V, F, K)

# ---------------------------------------------------------------- trança
peca('braid', (0, CABECA+.1, -.165))
def tranca(P, larg, nos):
    """Trança de escamas cruzadas que segue a curva P e olha para trás."""
    C = curva(P, nos+1)
    for i in range(nos):
        c, h = C[i], C[i+1]-C[i]; w = larg*(1-.34*i/nos)
        for s in ((1, -1) if i % 2 else (-1, 1)):
            mecha([c+(s*w*1.02, -h[1]*.45, .004), c+(s*w*.78, h[1]*.3, -.024), c+(-s*w*.1, h[1]*1.15, -.012)], [w*.4, w*.66, w*.26], [w*.5, w*.82, w*.4], (s*.25, .1, -1), CAB if s > 0 else CAB2, 5)
fim = np.array([.035, -.66, -.115])
tranca([(0, .035, -.005), (.004, -.1, -.05), (.015, -.32, -.085), fim], .069, 8)
cinta(OURO, -.035, (.037, .034), .06, .011, 10, m=lambda p: fim+p)
torneado(CAB2, [(.012, -.2, -.004, .003, .003, .8), (.006, -.13, -.004, .032, .028, .9), (0, -.07, 0, .043, .037, 1.05), (0, -.02, 0, .03, .027, 1)], 7, m=lambda p: fim+p, varia=.16)

# ---------------------------------------------------------------- tronco
peca('coat')
corpo = perfil((.76, .19, .142), (.86, .186, .14), (.98, .15, .115), (1.06, .138, .108), (1.18, .16, .122), (1.3, .186, .13), (1.4, .188, .116), (1.45, .15, .095), (1.5, .075, .07))
torneado(FUNDO, [(0, y, 0, *corpo(y)) for y in (.76, .86, .98, 1.06, 1.18, 1.3, 1.4, 1.45, 1.5)], 16, quina=2.15)
torneado(0x26222E, [(0, 1.47, -.012, .083, .08), (0, 1.55, -.02, .074, .074), (0, 1.578, -.022, .078, .079, 1.3)], 12)       # gola escura
def peito(g):
    def f(u, v, d):
        x, y, z = volta(lambda y: tuple(r+g for r in corpo(y)))(u, v, d)
        return x, y, z+.024*exp(-((abs(u)-.42)/.45)**2-((v-1.305)/.085)**2)
    return f
def tiras():
    for a in (.3, .72): friso(COURO2, [peito(.002)(a+.05*t, 1.02+.2*t, 0) for t in np.linspace(0, 1, 5)], [(sin(a), 0, cos(a))]*5, .02, .008, False)
    # Meia couraça de marfim.
    chapa([(.0, 1.285), (.12, 1.375), (.42, 1.412), (.95, 1.405), (1.3, 1.33), (1.28, 1.225), (.8, 1.175), (.34, 1.215)], peito(.008), MARFIM, OURO, .015, .018, .012, .12, (.45, 1.305))
espelha(tiras)
chapa([(0, 1.292), (.26, 1.212), (0, 1.072), (-.26, 1.212)], peito(.016), MARFIM2, OURO, .015, .02, .012, .12)
# Cinto com fivela.
cinta(COURO, .957, corpo(.98), .068, .017, 18); cinta(COURO2, .976, tuple(r+.016 for r in corpo(.98)), .012, .005, 18)
for x, y, a, b in ((0, .037, .046, .0085), (0, -.037, .046, .0085), (-.04, 0, .0085, .04), (.04, 0, .0085, .04)): caixa(OURO, (x, .991+y, .146), (a, b, .011), .3)
caixa(LATAO, (.014, .991, .15), (.028, .006, .008))
# Saia: placas de marfim em duas camadas dos lados, faixa índigo na frente e ponta longa atrás.
saia = lambda g: volta(lambda y: (.178+g+(.96-y)*.32, .14+g+(.96-y)*.42))
def placas():
    chapa([(.42, .9), (1.5, .9), (1.82, .66), (1.5, .585), (.62, .685)], saia(0), MARFIM, OURO, .016, .015, .008, .16)
    chapa([(1.45, .9), (2.5, .9), (2.62, .66), (1.95, .575), (1.62, .63)], saia(-.006), MARFIM, OURO, .016, .015, .008, .16)
    chapa([(.26, .955), (1.35, .955), (1.75, .79), (1.35, .735), (.42, .82)], saia(.016), MARFIM2, OURO, .016, .017, .01, .16)
    chapa([(1.3, .955), (2.55, .955), (2.6, .8), (2.05, .73), (1.55, .775)], saia(.012), MARFIM, OURO, .016, .017, .01, .16)
espelha(placas)
chapa([(-.33, .945), (.33, .945), (.3, .6), (0, .49), (-.3, .6)], saia(.014), PANO, OURO, .015, .014, .006, .12)
chapa([(0, .685), (.075, .64), (0, .585), (-.075, .64)], lambda u, v, d: saia(.032)(u, v, d), PANO2, LATAO, .009, .008, .002, .1)
chapa([(pi-.72, .94), (pi+.72, .94), (pi+.6, .66), (pi+.08, .45), (pi-.5, .6)], saia(.02), PANO, OURO, .02, .014, .006, .14)
# Xale em volta do pescoço, em duas dobras.
for rx, rz, y, cai, r, c in ((.112, .1, 1.505, .035, .036, PANO2), (.15, .125, 1.462, .06, .042, PANO)):
    L = [(rx*sin(a), y-cai*max(0, cos(a))**2+.012*sin(a*2+rx*30), -.012+rz*cos(a)) for a in np.linspace(pi, pi+tau, 15)]
    tubo(c, L, [r, r*1.15, r*.95, r*1.2, r], 7, 20, lambda t: 1+.14*sin(t*21), achata=.85)
# Broche em lua sobre o manto.
def crescente(c, r, w, f, cor, a0=-2.2, a1=2.2, giro=0, n=10):
    P = [(c[0]+r*sin(giro+a0+(a1-a0)*i/n), c[1]-r*cos(giro+a0+(a1-a0)*i/n)) for i in range(n+1)]
    L = [f(u, v, .002) for u, v in P]; T = [f(u, v, .1) for u, v in P]; W = [max(.12, sin(pi*i/n)) for i in range(n+1)]
    V, F, K = [], [], []
    for (u, v), k in zip(P, W):
        du, dv = (u-c[0])/r, (v-c[1])/r
        for h, d in ((-w*k, 0), (-w*k*.3, .01), (w*k*.7, .008), (w*k, 0)): V.append(f(u+du*h, v+dv*h, d))
    for i in range(n):
        for k in range(4): j = (k+1) % 4; F.append((i*4+k, i*4+j, i*4+4+j, i*4+4+k)); K.append(np.clip(rgb(cor)*(1.15, 1.05, .8, .6)[k], 0, 1))
    F += [(3, 2, 1, 0), tuple(range(n*4, n*4+4))]; K += [rgb(cor)]*2; junta(V, F, K)
B = lambda u, v, d: (-.06+u, 1.408+v, .158+d-.5*abs(u)*.5)
torneado(0x2A2238, [(0, 0, 0, .034, .034), (0, .012, 0, .03, .03)], 10, m=lambda p: np.array(B(p[0], p[2], p[1])))
crescente((0, 0), .029, .013, lambda u, v, d: B(u, v, d+.01), LATAO, giro=.7)
# Aljava nas costas, para o lado direito dela.
eixo = lambda p: np.array([-.125, 1.3, -.22])+np.array([p[0]*.9-p[1]*.42, p[1]*.9+p[0]*.42, p[2]-p[1]*.05])
torneado(COURO, [(0, -.27, 0, .042, .038, .8), (0, -.24, 0, .05, .045), (0, .0, 0, .062, .055), (0, .21, 0, .072, .064)], 9, m=eixo, varia=.12)
cinta(OURO, -.285, (.047, .043), .045, .01, 9, m=eixo); cinta(OURO, .18, (.071, .063), .05, .013, 9, m=eixo)
crescente((0, .07), .034, .013, lambda u, v, d: eixo((u, v, -.062-d)), LATAO, giro=-.5)
for i, (x, z, h) in enumerate(((-.036, .012, .0), (-.012, -.024, .03), (.014, .018, .02), (.038, -.012, .04), (.0, .03, .055))):
    tubo(COURO2, [eixo((x*.7, .18, z*.7)), eixo((x, .33+h, z))], [.006, .006], 5, 2)
    for g in (0, 1):   # duas penas cruzadas por flecha
        r = lambda t, w: eixo((x+(w if not g else 0), .24+h+t, z+(w if g else 0)))
        V = [r(*q)+e for e in (np.array([0, 0, .002]), np.array([0, 0, -.002])) for q in ((0, -.004), (.02, -.026), (.105, -.03), (.085, 0), (.105, .03), (.02, .026), (0, .004))]
        junta(V, [tuple(range(7)), tuple(range(13, 6, -1))]+[(k, (k+1) % 7, 7+(k+1) % 7, 7+k) for k in range(7)], [rgb(MARFIM2)*(1.05-.12*g)]*9)

# ---------------------------------------------------------------- braços
def braco(s, nome, cotovelo):
    peca(nome, (s*OMBRO, 1.426, 0))
    A = Argila().capsula((s*-.03, .0, 0), (0, -.06, 0), .068, .066, .03).capsula((0, -.05, 0), (0, -.35, 0), .064, .05, .03).elipse((s*.008, -.18, .012), (.054, .08, .056), .03)
    A.malha((-.15, -.44, -.13), (.15, .1, .13), .009, 170, FUNDO)
    if s > 0:
        peca('ombreiraArma', (s*OMBRO, 1.426, 0))
        def casca_(r, ry): return lambda u, v, d: (s*(-.05+(r+d)*cos(v)*cos(u)), .0+(ry+d)*sin(v), (r+d)*1.04*cos(v)*sin(u))
        chapa([(-1.7, -.02), (-1.6, -.1), (0, -.165), (1.6, -.1), (1.7, -.02), (0, -.05)], lambda u, v, d: (s*(-.012+(.088-.12*v+d)*cos(u)), v, (.094-.12*v+d)*sin(u)), MARFIM, OURO, .016, .014, .006, .4)
        chapa([(-1.75, .15), (-1.6, -.42), (0, -.62), (1.6, -.42), (1.75, .15), (1.9, .9), (0, 1.25), (-1.9, .9)], casca_(.148, .13), MARFIM2, OURO, .018, .016, .012, .4, (0, .25))
    peca(cotovelo, (s*OMBRO, 1.088, 0))
    torneado(FUNDO, [(0, -.27, 0, .038, .04, .9), (0, -.12, 0, .046, .048), (0, .03, 0, .05, .052)], 9)
    g = lambda r: volta(lambda y: (r+.1*max(0, y+.24), r+.003+.1*max(0, y+.24)))
    q = s*1.1
    # Braçal de marfim que abre em bico sobre o cotovelo.
    chapa([(q-1.5, -.225), (q-1.55, -.02), (q-.85, .012), (q, .085), (q+.85, .012), (q+1.55, -.02), (q+1.5, -.225)], g(.045), MARFIM, OURO, .015, .015, .012, .3)
    chapa([(q-1.0, -.03), (q, -.1), (q+1.0, -.03), (q+.75, .035), (q, .1), (q-.75, .035)], g(.057), MARFIM2, OURO, .014, .014, .016, .3)
    cinta(OURO, -.255, (.045, .047), .032, .012, 10); cinta(COURO, -.14, (.052, .054), .018, .006, 10)
    # Mão fina, meio fechada, com luva sem dedos.
    M = Argila().elipse((0, -.31, -.006), (.034, .046, .044), .02).elipse((s*.008, -.29, -.012), (.032, .038, .036), .02)
    M.malha((-.08, -.38, -.09), (.08, -.22, .08), .007, 90, LUVA)
    for i in range(4):
        z = .034-i*.0225; r = .0125-.0008*abs(i-1.2)
        D = [(s*.024, -.312, z), (s*.04, -.342, z*1.05), (s*.022, -.372, z*1.02), (-s*.012, -.366, z), (-s*.018, -.345, z*.95)]
        tubo(PELE, D, [r, r*1.1, r*1.04, r*.95, r*.6], 6, 5); tubo(LUVA, D[:2], [r*1.3, r*1.32], 6, 2)
    tubo(PELE, [(-s*.018, -.285, .032), (-s*.028, -.315, .05), (-s*.008, -.342, .056), (s*.012, -.35, .05)], [.014, .0145, .0125, .008], 6, 5)
    tubo(LUVA, [(-s*.016, -.28, .028), (-s*.027, -.308, .046)], [.018, .0175], 6, 2)
braco(1, 'weaponArm', 'swordElbow'); braco(-1, 'freeArm', 'freeElbow')

# Manto índigo que cobre o ombro direito dela, com barra dourada e lua bordada.
peca('ombreiraLivre', (-OMBRO, 1.426, 0))
# Pano em gomos retos: cada coluna tem quina própria. Linhas: ângulo, ombro (alcance, altura), barra (alcance, altura).
GOMOS = np.array([(-.2, .135, .05, .17, -.06), (.02, .155, .055, .235, -.15), (.26, .165, .045, .215, -.185), (.56, .2, .062, .31, -.3), (.88, .21, .06, .285, -.27),
    (1.2, .245, .062, .38, -.36), (1.57, .238, .066, .33, -.285), (1.95, .25, .06, .37, -.34), (2.3, .212, .062, .295, -.29), (2.68, .2, .06, .285, -.38), (3.1, .165, .055, .205, -.3)])
def manto(i, v):
    a, h1, y1, h2, y2 = GOMOS[i]; h1 += .012; h2 = h1+(h2-h1)*.62; y1 -= .032; y2 -= .03; s, c = sin(a), cos(a); k = min(1, v/.42); q = max(0, (v-.42)/.58)
    h = .03+(h1-.03)*k+(h2-h1)*q**.8; y = .134+(y1-.134)*k**1.6+(y2-y1)*q
    return np.array([.175-s*h, y, c*h])
VS = (0, .16, .3, .42, .62, .82, 1); V, F, K = [], [], []
for i in range(len(GOMOS)-1):
    for j in range(len(VS)-1):
        q = [manto(i, VS[j]), manto(i+1, VS[j]), manto(i+1, VS[j+1]), manto(i, VS[j+1])]; n = np.cross(q[1]-q[0], q[3]-q[0])+np.cross(q[2]-q[1], q[3]-q[1]); n /= np.linalg.norm(n)
        if n@(np.mean(q, 0)-np.array([.12, -.12, 0])) < 0: n = -n
        m = len(V); V += q+[p-n*.012 for p in q]; c = rgb(PANO)*(1.2 if i % 2 else .94)*(1.06-.03*j)
        fr = [(0, 1, 2), (0, 2, 3)] if (i+j) % 2 else [(0, 1, 3), (1, 2, 3)]
        if np.cross(q[1]-q[0], q[2]-q[0])@n < 0: fr = [t[::-1] for t in fr]
        for t in fr: F += [tuple(m+k for k in t), tuple(m+4+k for k in t[::-1])]; K += [np.clip(c, 0, 1), np.clip(c*.7, 0, 1)]
junta(V, F, K)
fim = len(GOMOS)-1
barra = [manto(0, v) for v in VS[1:]]+[manto(i, 1) for i in range(1, fim)]+[manto(fim, v) for v in VS[::-1]]
fora_m = [p-np.array([.12, p[1]+.02, 0]) for p in barra]; friso(OURO, barra, [n/np.linalg.norm(n) for n in fora_m], .034, .012, False)
def no_manto(u, v, d):
    i = min(fim-1, int(u)); t = u-i; p = manto(i, v)*(1-t)+manto(i+1, v)*t; n = p-np.array([.1, -.2, 0]); return p+n/np.linalg.norm(n)*(d+.014)
crescente((0, 0), .042, .016, lambda u, v, d: no_manto(3.7+u*13, .6-v*2.1, d), LATAO, giro=-.5)

# ---------------------------------------------------------------- pernas (o jogo espelha)
l = (QUADRIL-.115)/2
peca('leg', (PERNA, .115+l, 0)); torneado(FUNDO, [(0, -l, 0, .05, .055, .8), (0, -.2, -.012, .064, .072), (0, -.04, 0, .062, .068), (0, .1, .004, .077, .09), (0, .28, 0, .092, .108), (0, l, 0, .09, .11)], 10, varia=.12)
peca('boot', (PERNA, .115, 0))
torneado(COURO, [(0, -.115, .04, .055, .122, .7), (0, -.09, .04, .058, .125)], 12, quina=2.5); caixa(COURO, (0, -.095, -.048), (.044, .02, .034), .2)
torneado(LUVA, [(0, -.092, .034, .054, .115), (0, -.045, .025, .053, .098), (0, .01, .0, .048, .062), (0, .1, -.004, .054, .062), (0, .24, -.01, .066, .075), (0, .325, -.004, .064, .07)], 12)
bico = lambda u, v, d: ((.058+d)*sin(u)*(1-.35*max(0, v+.03)/.06), v+d*.4, .036+(.128+d)*cos(u)*(1-max(0, v+.055)*4.6))
chapa([(-1.35, -.09), (1.35, -.09), (1.2, -.05), (.5, -.018), (0, -.004), (-.5, -.018), (-1.2, -.05)], bico, MARFIM, OURO, .013, .012, .008, .2)
canela = volta(lambda y: (.054+.05*max(0, y-.05), .062+.055*max(0, y-.05)))
chapa([(0, -.03), (.75, .035), (.95, .1), (1.25, .29), (.7, .35), (0, .3), (-.7, .35), (-1.25, .29), (-.95, .1), (-.75, .035)], canela, MARFIM, OURO, .015, .015, .016, .2)
friso(MARFIM2, [canela(0, y, .028) for y in (.02, .1, .19, .27)], [(0, 0, 1)]*4, .02, .008, False)
cinta(OURO, .06, (.054, .063), .02, .009, 12)
peca('knee', (PERNA, .115+l, 0))
chapa([(-1.5, .035), (-1.3, -.045), (-.5, -.07), (0, -.125), (.5, -.07), (1.3, -.045), (1.5, .035), (.6, .06), (0, .115), (-.6, .06)], volta(lambda y: (.08, .088)), MARFIM, OURO, .015, .018, .012, .3)
chapa([(0, .075), (.36, 0), (0, -.08), (-.36, 0)], volta(lambda y: (.094, .102)), MARFIM2, None, .012, .012, .02, .3)

# ---------------------------------------------------------------- capa curta, caída para o lado direito dela
peca('scarf', (0, 1.47, -.12))
def pano(u, v):
    x = -1+2*u; larg = .15+.14*v; comp = .56-.3*u+.07*max(0, 1-abs(u-.12)*6); dobra = .02*cos(u*15)*v**.7
    return (-.075-.07*v+x*larg, -comp*v, -.025-.1*v-.05*v*v+dobra+.05*x*x*(.3+v*.5))
lamina(pano, 10, 9, lambda u, v: OURO if v > .89 or u < .1 or u > .9 else rgb(PANO)*(1.12+.14*cos(u*15)-.2*(v < .2)), .014)

exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'))
