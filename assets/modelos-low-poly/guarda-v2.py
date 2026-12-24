"""Guarda da Ordem, versão 2, da prancha docs/referencias/guarda-v2.png. Blender 4.2.

Mesmas peças, nomes e pontos de giro da versão 1, para o jogo mover sem mudar golpe nem tempo.
Escudo no lado -x, espada no lado +x.
"""
import sys
from math import sin, cos, pi, tau, sqrt
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *

ACO, ACO2, ACO3, FUNDO = 0x515C76, 0x64718F, 0x3B435A, 0x22253A
BRONZE, BRONZE2, OURO = 0x8F5F3C, 0x744B32, 0xDF9A30
VERM, VERM2, VERM3, COURO, COURO2, LUVA = 0x8E1C2A, 0xA62534, 0x6E1524, 0x553829, 0x74503A, 0x3E2A28

def quadro(c, n, cima=(0, 1, 0)):
    """Plano solto: u para o lado, v para cima, d para fora."""
    c, n, y = np.array(c, float), np.array(n, float), np.array(cima, float); n /= np.linalg.norm(n); x = np.cross(y, n); x /= np.linalg.norm(x); y = np.cross(n, x)
    return lambda u, v, d: c+x*u+y*v+n*d
def pino(cor, c, n, r=.011):
    f = quadro(c, n, (.1, 1, .05)); junta([f(r, 0, -r*.6), f(0, r, -r*.6), f(-r, 0, -r*.6), f(0, -r, -r*.6), f(0, 0, r*.8)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], [rgb(cor, k) for k in (1.25, 1.1, .8, .9, .6)])
def fechadura(f, k, esp=.02):
    chapa([(k*u, k*v) for u, v in ((-.06, .27), (.06, .27), (.17, .17), (.15, -.0), (.1, -.07), (.13, -.23), (0, -.28), (-.13, -.23), (-.1, -.07), (-.15, -.0), (-.17, .17))], f, OURO, OURO, .035*k, esp, .005, 1)
    chapa([(k*u, k*v) for u, v in ((0, .16), (.055, .125), (.062, .06), (.026, .015), (.048, -.14), (-.048, -.14), (-.026, .015), (-.062, .06), (-.055, .125))], lambda u, v, d: f(u, v, esp*.75+d), 0x140C14, None, .004, .01, .001, 1)
def risco(f, P, cor=0x23283A, l=.006):
    """Amassado ou rachadura: traço escuro rente à placa."""
    P = [np.array(f(u, v, 0)) for u, v in P]; n = np.cross(np.array(f(.01, 0, 0))-f(0, 0, 0), np.array(f(0, .01, 0))-f(0, 0, 0)); mecha(P, [l*.3, l, l*.2], [.0015, .003, .001], n, cor, 3)

# ---------------------------------------------------------------- tronco
peca('cuirass')
corpo = perfil((.86, .27, .2), (.98, .262, .195), (1.08, .25, .19), (1.2, .29, .22), (1.34, .345, .25), (1.45, .34, .225), (1.53, .25, .18), (1.6, .16, .15))
torneado(FUNDO, [(0, y, 0, *corpo(y)) for y in (.86, .98, 1.08, 1.2, 1.34, 1.45, 1.53, 1.6)], 16, quina=2.3)
P = lambda g, b=0: (lambda u, v, d: volta(lambda y: (corpo(y)[0]+g, corpo(y)[1]+g+b*max(0, cos(u))**3*max(0, 1-((v-1.34)/.16)**2)))(u, v, d))
def placas():
    chapa([(0, 1.25), (0, 1.5), (.42, 1.53), (.95, 1.47), (1.2, 1.33), (1.05, 1.2), (.5, 1.19)], P(.012, .03), ACO, BRONZE, .034, .024, .014, .11)
    # Abdômen em duas lâminas que passam uma sob a outra.
    chapa([(0, 1.13), (0, 1.235), (.6, 1.195), (1.35, 1.2), (1.35, 1.12), (.6, 1.1)], P(.014), ACO3, BRONZE, .02, .02, .007, .14)
    chapa([(0, 1.04), (0, 1.15), (.6, 1.12), (1.35, 1.13), (1.35, 1.04)], P(.006), ACO3, BRONZE2, .018, .018, .006, .14)
    chapa([(1.6, 1.24), (1.5, 1.4), (2.0, 1.49), (2.6, 1.52), (pi-.01, 1.53), (pi-.01, 1.27), (2.4, 1.25)], P(.012), ACO, BRONZE, .03, .022, .012, .13)
    chapa([(1.45, 1.05), (1.5, 1.21), (2.4, 1.23), (pi-.01, 1.25), (pi-.01, 1.05)], P(.006), ACO3, BRONZE, .022, .02, .008, .16)
    for u, v in ((.22, 1.49), (.9, 1.435), (1.02, 1.24), (.5, 1.215)): pino(OURO, P(.04, .03)(u, v, 0), (sin(u), 0, cos(u)))
    for u, v in ((1.75, 1.28), (2.55, 1.485), (3.0, 1.29)): pino(OURO, P(.036)(u, v, 0), (sin(u), 0, cos(u)))
espelha(placas)
risco(P(.041, .03), [(.62, 1.42), (.68, 1.36), (.63, 1.31)]); risco(P(.041, .03), [(-.75, 1.33), (-.68, 1.38), (-.74, 1.42)]); risco(P(.037), [(2.5, 1.42), (2.62, 1.36), (2.56, 1.31)]); risco(P(.037), [(-2.4, 1.34), (-2.5, 1.4), (-2.44, 1.45)])
fechadura(quadro((0, 1.375, P(.012, .03)(0, 1.375, 0)[2]+.016), (0, .12, 1)), .5, .026)
# Gorjal em dois aros.
cinta(ACO3, 1.5, (.2, .175), .07, .024, 14); cinta(BRONZE, 1.545, (.196, .172), .032, .036, 14); cinta(ACO, 1.565, (.165, .155), .06, .02, 14); cinta(BRONZE, 1.61, (.163, .153), .024, .028, 14)
# Cinto e fivela.
cinta(COURO, .965, corpo(1.0), .1, .034, 18)
for y in (.97, 1.05): cinta(COURO2, y, tuple(r+.031 for r in corpo(1.0)), .012, .007, 18)
z = corpo(1.0)[1]+.044
for x, y, a, b in ((0, .056, .074, .014), (0, -.056, .074, .014), (-.064, 0, .014, .062), (.064, 0, .014, .062)): caixa(OURO, (x, 1.015+y, z), (a, b, .017), .3)
caixa(OURO, (.018, 1.015, z+.006), (.05, .01, .012))
for a in (.55, .95, 1.4, 1.85, 2.4, 2.85): [pino(OURO, volta(lambda y: tuple(r+.037 for r in corpo(1.0)))(s*a, 1.015, 0), (s*sin(a), 0, cos(a))) for s in (-1, 1)]
# Saiote de placas: três lâminas de cada lado, a de cima por fora.
saia = lambda g: volta(lambda y: (.27+g+(1.0-y)*.34, .2+g+(1.0-y)*.36))
def abas():
    for k, (a, b, g) in enumerate(((.74, .585, .0), (.86, .69, .016), (.985, .81, .032))):
        c = (ACO3, ACO, ACO2)[k]
        chapa([(.44, a), (1.5, a), (1.55, b+.02), (1.0, b-.03), (.5, b+.015)], saia(g), c, BRONZE, .022, .018, .008, .18)
        chapa([(1.56, a), (2.62, a), (2.6, b+.015), (2.1, b-.03), (1.6, b+.02)], saia(g), c, BRONZE, .022, .018, .008, .18)
        for u in (.62, 1.38, 1.75, 2.45): pino(OURO, saia(g+.02)(u, b+.035, 0), (sin(u), 0, cos(u)), .009)
espelha(abas)
# Tabardo na frente e atrás, bainha rasgada.
for s in (1, -1):
    T = lambda u, v, d, s=s: (u*s, v, s*(saia(.02)(0, v, 0)[2]+.012+.02*(1-abs(u)/.14)+d))
    chapa([(-.125, .99), (.125, .99), (.14, .56), (.098, .5), (.08, .53), (.045, .455), (.03, .485), (0, .42), (-.05, .465), (-.06, .5), (-.14, .56)], T, VERM, BRONZE, .024, .016, .006, .11, (0, .76))
    for x in (-.05, .05): mecha([T(x, .96, .012), T(x*1.2, .78, .02), T(x*.9, .57, .01)], [.012, .028, .006], [.005, .012, .003], (0, 0, s), VERM2, 4)
    fechadura(lambda u, v, d: T(u, v+.665, d+.018), .3, .012)
# ---------------------------------------------------------------- elmo
peca('helm', (0, 1.72, 0))
E = perfil((-.12, .15, .155), (-.03, .165, .175), (.1, .178, .19), (.2, .17, .185), (.28, .135, .15), (.335, .08, .09), (.36, .03, .03))
elmo = lambda g: (lambda u, v, d: volta(lambda y: (E(y)[0]+g, E(y)[1]+g+.035*max(0, 1-abs(u)/.7)*(v < .3)*min(1, max(0, (.3-v)/.15))))(u, v, d))
A = np.linspace(-pi, pi, 21)[:-1]
V = [elmo(0)(a, y, 0) for y in (-.12, -.03, .05, .12, .2, .28, .335, .36) for a in A]; n = len(A)
junta(V, [(k*n+i, k*n+(i+1) % n, (k+1)*n+(i+1) % n, (k+1)*n+i) for k in range(7) for i in range(n)]+[tuple(range(n-1, -1, -1)), tuple(range(7*n, 8*n))], [rgb(ACO if k > 2 else ACO2, 1+.09*sin(i*2.7+k*1.9)) for k in range(7) for i in range(n)]+[rgb(FUNDO)]*2)
torneado(FUNDO, [(0, -.17, 0, .13, .13), (0, -.1, 0, .14, .145)], 12)
def visor():
    # Fenda em T: fundo escuro, brasa lá dentro e moldura de ouro por cima.
    chapa([(0, -.09), (.13, -.09), (.13, .05), (.78, .105), (.78, .15), (.2, .115), (0, .1)], elmo(-.004), 0x0B0910, None, .004, .008, .001, .12, (.07, .06))
    friso(OURO, [elmo(.003)(u, v, 0) for u, v in ((.15, -.11), (.16, -.02), (.17, .045), (.45, .062), (.82, .085), (.9, .135), (.84, .185), (.45, .162), (.17, .135), (0, .115))], [(sin(u), .1, cos(u)) for u in (.15, .16, .17, .45, .82, .9, .84, .45, .17, 0)], .03, .026, False)
    mecha([elmo(.006)(u, v, 0) for u, v in ((.24, .088), (.42, .105), (.62, .124))], [.003, .009, .002], [.003, .005, .002], (.4, 0, 1), 0xFF8A14, 4)
    chapa([(.95, -.09), (1.5, -.1), (1.55, .02), (1.02, .04)], elmo(.0), ACO, BRONZE, .014, .014, .006, .2)
    for v in (-.06, .0): pino(OURO, elmo(.018)(1.12, v, 0), (sin(1.12), 0, cos(1.12)), .008)
    # Dobradiça lateral, sextavada.
    M = quadro((.178, .09, .005), (1, .05, .08)); torneado(ACO2, [(0, 0, 0, .062, .062, .7), (0, .026, 0, .064, .064), (0, .042, 0, .046, .046, 1.3)], 6, m=lambda p: M(p[0], p[2], p[1])); torneado(OURO, [(0, .04, 0, .022, .022), (0, .056, 0, .012, .012, 1.3)], 6, m=lambda p: M(p[0], p[2], p[1]))
espelha(visor)
cinta(BRONZE, -.13, (.152, .158), .034, .02, 18)
C = [(0, y, elmo(.004)(0, y, 0)[2]) for y in (.13, .2, .26, .315)]+[(0, .362, .03), (0, .362, -.03)]+[(0, y, -E(y)[1]-.004) for y in (.315, .24, .14, .03, -.08)]
friso(OURO, C, [(0, p[1]-.1, p[2]*1.5) for p in C], .038, .024, False)
risco(elmo(.004), [(.95, .27), (1.05, .235), (.98, .2)]); risco(elmo(.004), [(-1.2, .25), (-1.05, .215), (-1.12, .18)]); risco(elmo(.004), [(2.3, .22), (2.45, .16), (2.35, .1)])
torneado(ACO3, [(0, .35, -.02, .05, .05, .8), (0, .4, -.02, .046, .046), (0, .425, -.02, .054, .054, 1.3), (0, .43, -.02, .03, .03)], 8); cinta(OURO, .375, (.046, .046), .018, .012, 8, eixo=(0, 0, -.02))
# Penacho: mechas grossas que sobem do encaixe e caem para trás e para a direita dele.
for i, (x, alto, fundo, cai, l, c) in enumerate(((0, .67, -.2, .4, .075, VERM2), (.06, .64, -.18, .42, .062, 0xBC2A3A), (-.06, .66, -.2, .36, .07, 0xC23040), (-.11, .6, -.16, .3, .056, VERM2), (.1, .57, -.17, .34, .052, VERM), (-.03, .6, -.25, .24, .066, VERM), (.04, .56, -.25, .2, .06, 0xBC2A3A), (-.1, .54, -.2, .2, .05, VERM), (.0, .51, -.22, .12, .058, VERM3))):
    mecha([(x*.3, .415, -.02), (x*.8, (.42+alto)/2+.05, .02-.03*(i % 3)), (x*1.25-.02, alto, -.1), (x*1.4-.07, (alto+cai)/2+.07, fundo-.1), (x*1.5-.12, cai, fundo-.24), (x*1.5-.13, cai-.03, fundo-.35)], [.024, l*.9, l*1.25, l*1.15, l*.55, .002], [.022, l*.75, l*.9, l*.8, l*.35, .002], (x*3-.05, 1, -.4), c, 8, luz=.12)

# ---------------------------------------------------------------- braços
def braco(s, nome, mao):
    peca(nome, (s*.438, 1.524, 0))
    torneado(FUNDO, [(0, -.43, 0, .07, .075), (0, -.3, 0, .092, .095), (0, -.1, 0, .1, .1), (0, .03, 0, .085, .09), (s*-.05, .07, 0, .05, .06)], 11, varia=.14)
    for y in (-.3, -.24): torneado(ACO3, [(0, y-.028, 0, .092, .096, .7), (0, y-.02, 0, .108, .112), (0, y+.03, 0, .102, .106, 1.15), (0, y+.034, 0, .08, .08)], 11, varia=.12)
    cup = lambda k: lambda u, v, d: (s*(-.1+(.262*k-.045*min(0, v)+d)*cos(max(0, v))*cos(u)), -.03+(.19*k+d)*sin(v), (.196*k-.045*min(0, v)+d)*cos(max(0, v))*sin(u))
    # Três lâminas, da mais funda para a de cima.
    chapa([(-1.4, -.5), (-1.3, -.92), (0, -1.12), (1.3, -.92), (1.4, -.5), (0, -.55)], cup(.9), ACO3, BRONZE2, .022, .02, .006, .4)
    chapa([(-1.55, -.2), (-1.45, -.62), (0, -.82), (1.45, -.62), (1.55, -.2), (0, -.25)], cup(.97), ACO, BRONZE, .026, .022, .008, .4)
    F = cup(1.04); chapa([(-1.62, .1), (-1.5, -.3), (-.55, -.36), (0, -.5), (.55, -.36), (1.5, -.3), (1.62, .1), (1.85, .62), (1.2, 1.05), (-1.2, 1.05), (-1.85, .62)], F, ACO2, BRONZE, .046, .03, .012, .36, (0, .28))
    for a in (-1.3, -.7, .7, 1.3): pino(OURO, F(a, -.24, .03), (s*cos(a), -.1, sin(a)))
    chapa([(-.62, .62), (-.5, .42), (-.2, .46), (0, .3), (.2, .46), (.5, .42), (.62, .62), (.45, .92), (-.45, .92)], lambda u, v, d: F(u, v, .03+d), OURO, OURO, .02, .026, .01, .3); pino(BRONZE, F(0, .62, .066), (s*.7, .7, 0), .017)
    # Gola em pé da ombreira, do lado do pescoço.
    chapa([(-.13, .06), (.13, .06), (.11, .17), (0, .2), (-.11, .17)], lambda u, v, d: (s*(-.125-d+.12*(v-.06)), v, u), ACO, BRONZE, .022, .02, .006, .1)
    risco(lambda u, v, d: F(u, v, .038+d), [(-.75, .22), (-.6, .06), (-.68, -.1)], l=.008); risco(lambda u, v, d: F(u, v, .038+d), [(.6, .3), (.72, .14), (.64, .0)], l=.008)
    peca(mao, (s*.438, 1.121, 0))
    # Cotoveleira em ponta e braçal de placas.
    torneado(FUNDO, [(0, -.32, 0, .055, .057), (0, -.14, 0, .072, .075), (0, .0, 0, .083, .087), (0, .06, 0, .07, .074)], 10)
    q = s*1.2; g = lambda r: volta(lambda y: (r+.13*max(0, y+.27), r+.004+.13*max(0, y+.27)))
    torneado(ACO3, [(0, -.285, 0, .064, .067, .8), (0, -.27, 0, .068, .071), (0, -.1, 0, .094, .097), (0, -.06, 0, .098, .101)], 12, varia=.14)
    chapa([(q-1.3, -.265), (q-1.4, -.08), (q, -.05), (q+1.4, -.08), (q+1.3, -.265), (q, -.275)], g(.07), ACO, BRONZE, .018, .018, .014, .3)
    cinta(BRONZE, -.3, (.062, .065), .05, .024, 12); cinta(BRONZE, -.09, (.092, .095), .042, .022, 12)
    chapa([(0, .1), (.75, .035), (1.1, -.03), (.6, -.075), (0, -.13), (-.6, -.075), (-1.1, -.03), (-.75, .035)], lambda u, v, d: volta(lambda y: (.098, .102))(q+u, v, d), ACO2, BRONZE, .018, .022, .04, .35)
    for a in (-1.1, 0, 1.1): pino(OURO, g(.095)(q+a, -.07, .01), (sin(q+a), 0, cos(q+a)))
    # Punho fechado em y = -.364, onde a espada e o escudo prendem.
    k = 1.22; Y = -.364; f = lambda x, y, z: (s*x*k, Y+(y+.345)*k, z*k)
    Argila().elipse((0, Y+.045, -.007), (.045, .056, .056), .02).elipse((s*.01, Y+.068, -.014), (.043, .046, .046), .02).malha((-.1, Y-.06, -.11), (.1, Y+.15, .1), .009, 80, LUVA)
    for i in range(4):
        z = .035-i*.0232; r = .0138*k; tubo(LUVA, [f(.024, -.312, z), f(.04, -.342, z*1.05), f(.022, -.372, z*1.02), f(-.012, -.366, z), f(-.018, -.345, z*.95)], [r, r*1.12, r*1.05, r*.95, r*.6], 6, 5)
        caixa(ACO2, f(.045, -.33, z), (.014, .02, .0125), .3)
    tubo(LUVA, [f(-.018, -.285, .032), f(-.028, -.315, .05), f(-.008, -.342, .056), f(.012, -.35, .05)], [.0175, .018, .016, .01], 6, 5)
braco(1, 'swordArm', 'swordHand'); braco(-1, 'shieldArm', 'shieldHand')

# ---------------------------------------------------------------- espada: punho na origem, lâmina para +y
peca('cleaver', (.438, .757, 0))
torneado(COURO, [(0, y, 0, .026+.005*(i % 2), .028+.005*(i % 2)) for i, y in enumerate(np.linspace(-.13, .12, 9))], 8, varia=.14)
torneado(OURO, [(0, -.2, 0, .018, .018, .8), (0, -.185, 0, .044, .04), (0, -.155, 0, .05, .045, 1.15), (0, -.128, 0, .03, .03)], 8)
chapa([(-.2, .13), (-.215, .185), (-.12, .2), (0, .225), (.12, .2), (.215, .185), (.2, .13), (.1, .12), (0, .105), (-.1, .12)], lambda u, v, d: (u, v, d), OURO, OURO, .012, .045, .008, .2)
chapa([(-.2, .13), (-.215, .185), (-.12, .2), (0, .225), (.12, .2), (.215, .185), (.2, .13), (.1, .12), (0, .105), (-.1, .12)], lambda u, v, d: (u, v, -d), OURO, OURO, .012, .045, .008, .2)
caixa(BRONZE, (0, .165, 0), (.034, .034, .058), .4)
# Lâmina com sulco, ombro e fio claro. Dentes no fio contam o uso.
def fio(x0, x1, z0, z1, cor0, pontos):
    """Faixa entre duas linhas paralelas ao comprimento, nas duas faces e nos dois lados."""
    for a in (-1, 1):
        for b in (-1, 1):
            V = [(a*x0*k, y, b*z0*k) for y, k, _ in pontos]+[(a*(x1*k-e), y, b*z1) for y, k, e in pontos]; m = len(pontos)
            junta(V+[(a*.0, y, 0) for y, *_ in pontos], [(i, i+1, m+i+1, m+i) for i in range(m-1)], [rgb(cor0, 1+.05*sin(i*2.1)+.05*a*b) for i in range(m-1)])
L = [(.2, .92, 0), (.36, 1, 0), (.47, 1, 0), (.5, 1, 0), (.53, 1, 0), (.75, .99, 0), (.78, .99, 0), (.8, .985, 0), (1.0, .97, 0), (1.12, .95, 0)]
fio(0, .034, .017, .026, 0x6C7893, L); fio(.034, .092, .026, .022, 0x98A2B8, L); fio(.092, .128, .022, .0, 0xD5DAE6, L)
for a in (-1, 1):
    for b in (-1, 1): junta([(0, 1.12, b*.016), (a*.0323, 1.12, b*.026), (a*.0874, 1.12, b*.022), (a*.1216, 1.12, 0), (0, 1.36, 0), (a*.03, 1.27, b*.012)], [(0, 1, 5), (0, 5, 4), (1, 2, 5), (2, 3, 4), (2, 4, 5)], [rgb(c) for c in (0x7D89A4, 0xA8B1C6, 0xA2ACC2, 0xDDE1EB, 0xC6CDDB)])

# ---------------------------------------------------------------- escudo pontudo, abaulado, orla de ouro
peca('shield', (-.438, .757, .142))
O = [(0, .7), (.24, .62), (.46, .5), (.475, .2), (.43, -.1), (.33, -.4), (.18, -.64), (0, -.84), (-.18, -.64), (-.33, -.4), (-.43, -.1), (-.475, .2), (-.46, .5), (-.24, .62)]
B = lambda u, v, d: (u, v, .1-.42*u*u-.05*(v*v)+d)
chapa(O, lambda u, v, d: B(u, v, -.02-d), COURO, BRONZE2, .05, .03, .004, .2)
chapa([(x*.97, y*.97) for x, y in O], B, VERM, OURO, .085, .05, .012, .13)
R = recuo(O, .1)
friso(BRONZE2, [B(u, v, .012) for u, v in R], [(u, v*.3, 1) for u, v in R], .02, .022)
for u, v in recuo(O, .042): pino(0xF0B850, B(u*1.0, v, .044), (u, v*.3, 1), .02)
fechadura(lambda u, v, d: B(u, v+.06, d+.026), .98, .036)
for Q in ([(-.25, .4), (-.19, .28), (-.23, .17)], [(.26, .02), (.2, -.12), (.25, -.24)], [(.05, -.45), (.0, -.54), (.04, -.63)]): risco(lambda u, v, d: B(u, v, .036+d), Q, 0x3C0C16, .012)
for y in (-.16, .16): friso(COURO2, [(x, y, .0-.42*x*x-.05+(-.07 if abs(x) < .1 else 0)) for x in (-.24, -.12, -.05, .05, .12, .24)], [(0, 0, -1)]*6, .06, .014, False)

# ---------------------------------------------------------------- pernas (o jogo espelha; a mesma malha serve de coxa e canela)
X0, l = .205, (.996-.115)/2
peca('leg', (X0, .115+l, 0)); torneado(FUNDO, [(0, -l, 0, .08, .085, .8), (0, -.3, 0, .104, .112), (0, -.1, .003, .118, .128, .9), (0, .08, .003, .128, .14, 1.1), (0, .28, 0, .132, .146), (0, l-.07, 0, .11, .12), (0, l, 0, .05, .055)], 11, varia=.14)
J = volta(lambda y: (.12, .128)); chapa([(-1.15, .1), (-1.2, .3), (0, .33), (1.2, .3), (1.15, .1), (0, .04)], J, ACO3, BRONZE, .03, .02, .01, .32)
peca('knee', (X0, .115+l, 0))
J = volta(lambda y: (.125, .135)); cinta(BRONZE2, -.075, (.112, .12), .055, .016, 12)
chapa([(-1.0, .02), (-.75, .1), (.75, .1), (1.0, .02), (.7, -.09), (-.7, -.09)], J, ACO3, BRONZE, .02, .018, .008, .3)
chapa([(0, .13), (.62, .01), (0, -.14), (-.62, .01)], lambda u, v, d: J(u, v, d+.014), ACO2, BRONZE, .02, .02, .055, .35)
peca('boot', (X0, .115, 0))
torneado(0x241C22, [(0, -.115, .045, .092, .172, .7), (0, -.082, .045, .095, .175)], 12, quina=2.6); caixa(0x241C22, (0, -.093, -.09), (.075, .022, .045), .2)
torneado(ACO3, [(0, -.085, .042, .09, .168), (0, -.045, .04, .09, .158), (0, -.005, .026, .084, .13), (0, .04, .006, .078, .1), (0, .08, 0, .076, .09), (0, .16, -.006, .09, .1), (0, .26, -.006, .104, .112), (0, .33, 0, .104, .112)], 12, varia=.13)
for z, y, w, h, c in ((.115, -.012, .088, .05, ACO), (.06, .012, .088, .05, ACO)):   # escarpe em lâminas, com a beira de bronze
    for q, k, e in ((c, 1, 0), (BRONZE, .22, .036)): mecha([(-w-.002, -.075, z+e), (-w*.86, y-.004, z+e), (0, y+.018, z+e), (w*.86, y-.004, z+e), (w+.002, -.075, z+e)], [h*k*.8, h*k, h*k, h*k, h*k*.8], [.012]*5, (0, 1, .25), q, 7, luz=.1)
torneado(ACO, [(0, -.088, .165, .077, .062, .8), (0, -.055, .165, .076, .058), (0, -.028, .15, .056, .05, 1.2)], 9)
G = volta(lambda y: (.08+.13*max(0, y-.08), .094+.1*max(0, y-.08)))
chapa([(-1.5, .1), (-1.6, .27), (0, .31), (1.6, .27), (1.5, .1), (0, .07)], G, ACO, BRONZE, .02, .022, .022, .3)
chapa([(1.72, .1), (1.66, .28), (pi, .3), (tau-1.66, .28), (tau-1.72, .1), (pi, .09)], G, ACO3, BRONZE2, .018, .016, .008, .3)
cinta(BRONZE, .055, (.076, .09), .04, .02, 12, eixo=(0, 0, .002)); cinta(BRONZE, .3, (.104, .112), .042, .022, 12)
for a in (-1.2, 1.2): pino(OURO, volta(lambda y: (.128, .136))(a, .32, 0), (sin(a), 0, cos(a)))
exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'))
