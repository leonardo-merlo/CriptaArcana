"""Martelo Rúnico, Arco Lunar, Lança da Alvorada e Foice de Corrente. Blender 4.2.

Formas de docs/referencias/*-v2.png. A mão fica sempre em y = 0 e a arma aponta para +y.
Os pontos de encaixe usados pelos golpes estão em docs/guia-blender-personagens.md.
"""
import sys
from math import sin, cos, pi, tau
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *

PEDRA, PEDRA2, ACO, ACO2 = 0x8D92AC, 0x6A7296, 0xB9BED2, 0x7D86A6
OURO, LATAO, COURO, COURO2, MADEIRA = 0xC98A34, 0xE8AC40, 0x5E3426, 0x3E2320, 0x8C3524
GELO, LUA, SOL, RUBI, MARFIM = 0x45C8FF, 0xC9D8FF, 0xFFD75E, 0xFF2B4E, 0xE9DCC4
LOSANGO = [(-1, 0), (-.45, 1), (.45, 1), (1, 0), (.45, -1), (-.45, -1)]
GUME = [(-1, 0), (0, 1), (1, 0), (0, -1)]

def folha(P, larg, alto, cor, n=9, frente=(0, 0, 1), secao=GUME, luz=.2):
    """Lâmina ou haste chata que segue a curva P. larg no plano da arma, alto é a grossura."""
    C = curva(P, n); t = np.linspace(0, 1, n); W = np.interp(t, np.linspace(0, 1, len(larg)), larg); H = np.interp(t, np.linspace(0, 1, len(alto)), alto)
    V, F, K = [], [], []; s = len(secao); B = rgb(cor); T = np.gradient(C, axis=0); g = np.array(frente, float)
    for i in range(n):
        a = T[i]/(np.linalg.norm(T[i])+1e-9); l = np.cross(a, g); l /= np.linalg.norm(l)+1e-9
        for x, y in secao: V.append(C[i]+l*x*W[i]+g*y*H[i])
        if i:
            for k in range(s):
                j = (k+1) % s; o = i*s; lado = (secao[k][0]+secao[j][0])/2
                F.append((o-s+k, o-s+j, o+j, o+k)); K.append(np.clip(B*(1+luz*lado+.05*sin(i*2.3+k)), 0, 1))
    F += [tuple(range(s-1, -1, -1)), tuple(range((n-1)*s, n*s))]; K += [B*.8, B]; junta(V, F, K)

def dos_dois(faz):
    """Repete na face de trás (z negativo)."""
    n = len(escultura.atual['partes']); faz()
    for v, f, c in list(escultura.atual['partes'][n:]):
        w = v.copy(); w[:, 2] *= -1; escultura.atual['partes'].append((w, f, c))
import escultura

def risco(cor, P, z, larg, esp=.012):
    """Traço chato sobre a face da arma."""
    friso(cor, [(x, y, z) for x, y in P], [(0, 0, 1)]*len(P), larg, esp, False)

def trancado(cor, y0, y1, r, voltas, larg=.034, esp=.014):
    """Tiras de couro cruzadas em volta do cabo."""
    for s in (-1, 1):
        n = int(voltas*8)+1; A = [s*tau*voltas*i/(n-1) for i in range(n)]; Y = np.linspace(y0, y1, n)
        friso(rgb(cor)*(1 if s > 0 else 1.18), [(r*cos(a), y, r*sin(a)) for a, y in zip(A, Y)], [(cos(a), 0, sin(a)) for a in A], larg, esp*(1 if s > 0 else 1.25), False)

def aro(cor, y, r, alt, esp=.014, n=8): cinta(cor, y-alt/2, (r, r), alt, esp, n)

def bloco(cor, linhas, m):
    """Seção retangular de cantos cortados ao longo de um eixo: (posição, meia altura, meia largura, corte, tom)."""
    V, F, K = [], [], []; C = rgb(cor)
    for k, (p, h, w, c, tom) in enumerate(linhas):
        V += [m(p, a, b) for a, b in ((h, w-c), (h-c, w), (-h+c, w), (-h, w-c), (-h, -w+c), (-h+c, -w), (h-c, -w), (h, -w+c))]
        if k:
            o = k*8
            for i in range(8): j = (i+1) % 8; F.append((o-8+i, o-8+j, o+j, o+i)); K.append(np.clip(C*tom*(1.12 if i % 2 == 0 else 1), 0, 1))
    F += [tuple(range(7, -1, -1)), tuple(range(len(V)-8, len(V)))]; K += [C*linhas[0][4], C*linhas[-1][4]]; junta(V, F, K)

# ================================================================ martelo
Y = .93
peca('martelo')
torneado(COURO2, [(0, -.6, 0, .064, .064), (0, 0, 0, .066, .066), (0, .7, 0, .066, .066)], 8)
trancado(COURO, -.47, .55, .063, 2.6, .1, .016)
aro(OURO, -.5, .072, .06); aro(LATAO, .58, .073, .05)
torneado(OURO, [(0, -.76, 0, .07, .07, .8), (0, -.72, 0, .108, .108, .9), (0, -.63, 0, .124, .124, 1), (0, -.57, 0, .086, .086, 1.25), (0, -.52, 0, .076, .076, .8)], 8)
torneado(OURO, [(0, .6, 0, .082, .082, .8), (0, .625, 0, .116, .116, 1.2), (0, .68, 0, .124, .124, 1), (0, .72, 0, .09, .09, .8)], 8)
meio = lambda p, a, b: (p, Y+a, b)
bloco(PEDRA2, [(-.33, .215, .17, .05, .9), (.33, .215, .17, .05, .9)], meio)
for s in (-1, 1):
    lado = lambda p, a, b: (s*p, Y+a, b)
    bloco(PEDRA, [(.3, .235, .185, .06, .8), (.36, .27, .215, .07, .95), (.47, .27, .215, .07, 1), (.53, .215, .16, .06, 1.22)], lado)
    bloco(OURO, [(.27, .25, .2, .06, .6), (.275, .27, .22, .065, 1.25), (.29, .28, .23, .068, 1), (.35, .28, .23, .068, 1), (.365, .27, .22, .065, 1.25), (.37, .25, .2, .06, .6)], lado)
    for z in (-1, 1):
        for y in (-.15, .15): caixa(LATAO, (s*.32, Y+y, z*.234), (.02, .02, .014), .5)
        # Trincas na pedra das pontas.
        friso(0x3B4058, [(s*.405, Y+.17, z*.212), (s*.425, Y+.09, z*.214), (s*.41, Y+.04, z*.214), (s*.44, Y-.03, z*.214)], [(0, 0, z)]*4, .012, .004, False)
    for y in (-1, 1): bloco(OURO, [(-.275, .02, .182, .012, 1), (.275, .02, .182, .012, 1)], lambda p, a, b, y=y: (p, Y+y*.212+a, b))
torneado(OURO, [(0, Y+.21, 0, .1, .1, .8), (0, Y+.25, 0, .1, .1, 1.2), (0, Y+.275, 0, .07, .07, 1)], 8)
torneado(ACO, [(0, Y+.27, 0, .056, .056, .9), (0, Y+.315, 0, .068, .068, 1.1), (0, Y+.47, 0, .003, .003, 1.1)], 6)
peca('martelo-runa_luz')
def runas():
    z, l = .172, .034
    friso(GELO, [(-.165, Y+.085, z), (-.11, Y, z), (-.165, Y-.085, z), (-.22, Y, z)], [(0, 0, 1)]*4, l, .014); caixa(GELO, (-.165, Y, z+.004), (.016, .016, .01), .3)
    risco(GELO, [(0, Y+.1), (0, Y), (0, Y-.1)], z, l)
    for s in (-1, 1): risco(GELO, [(s*.055, Y+.09), (s*.045, Y+.045), (0, Y-.01)], z, l*.9)
    risco(GELO, [(.165, Y+.1), (.165, Y), (.165, Y-.1)], z, l)
    for s in (-1, 1): risco(GELO, [(.165-s*.055, Y+.075), (.165, Y), (.165+s*.055, Y-.075)], z, l*.9)
dos_dois(runas)

# ================================================================ arco: plano yz, corda em z = -0,3
peca('arco')
torneado(0x2E2A55, [(0, -.17, 0, .042, .046), (0, 0, 0, .047, .052), (0, .17, 0, .042, .046)], 8)
trancado(0x4A4488, -.14, .14, .046, 1, .055, .01)
X = (1, 0, 0)
for s in (-1, 1):
    aro(OURO, s*.175, .05, .05)
    q = lambda *P: [(0, s*y, z) for y, z in P]
    torneado(OURO, [(0, s*.2, 0, .04, .05, .8), (0, s*.25, .012, .05, .07, 1), (0, s*.36, .02, .034, .06, .9)][::s], 8)
    # Aro da pedra, deitado de lado.
    for x in (-1, 1): friso(LATAO, [(x*.04, s*.28+.074*cos(a), .02+.074*sin(a)) for a in np.arange(12)*tau/12], [(x, 0, 0)]*12, .03, .03)
    folha(q((.33, .03), (.46, .02), (.62, -.035), (.78, -.14), (.9, -.28), (1.02, -.36)), [.045, .078, .066, .04, .02, .002], [.03, .034, .03, .024, .018, .003], MARFIM, 11, X, LOSANGO, .12)
    folha(q((.34, .035), (.44, .026), (.55, 0), (.64, -.04)), [.026, .045, .035, .002], [.036, .042, .038, .02], 0x4B5170, 6, X, LOSANGO)
    # Filete dourado na barriga e ganchos que nascem perto da pedra.
    folha(q((.34, .085), (.48, .105), (.64, .035), (.79, -.092), (.9, -.248)), [.016, .016, .014, .011, .003], [.036, .034, .03, .024, .012], OURO, 9, X, LOSANGO)
    folha(q((.34, -.02), (.42, -.07), (.47, -.13), (.45, -.18)), [.022, .026, .017, .002], [.034, .032, .024, .004], OURO, 6, X, LOSANGO)
    folha(q((.52, .1), (.6, .11), (.68, .085)), [.014, .02, .002], [.026, .022, .004], LATAO, 5, X, LOSANGO)
    folha(q((.84, -.17), (.885, -.23), (.92, -.29)), [.034, .029, .021], [.028, .027, .022], OURO, 4, X, LOSANGO)
peca('arco-luar_luz')
for s in (-1, 1): Argila().elipse((0, s*.28, .02), (.066, .062, .062)).malha((-.1, s*.28-.1, -.08), (.1, s*.28+.1, .12), .016, 110, lambda p: rgb(LUA)*(.82+.5*max(0, p[1]-s*.28+.03)/.09))

peca('flecha')
torneado(MARFIM, [(0, -.05, 0, .014, .014), (0, .84, 0, .014, .014)], 6)
for y in (.13, .82): aro(OURO, y, .016, .035, .01, 6)
torneado(ACO, [(0, .84, 0, .02, .012, .8), (0, .875, 0, .052, .022, 1), (0, 1.05, 0, .002, .002, 1.2)], 4, 0)
for i in range(3):
    a = tau*i/3; c, q = cos(a), sin(a)
    folha([(c*.012, -.06, q*.012), (c*.035, 0, q*.035), (c*.03, .07, q*.03), (c*.012, .13, q*.012)], [.012, .03, .024, .003], [.004]*4, 0xF4F0FF, 5, (-q, 0, c))

# ================================================================ lança
peca('lanca-cabo')
torneado(MADEIRA, [(0, -1.02, 0, .044, .044, .85), (0, -.5, 0, .05, .05), (0, .5, 0, .05, .05), (0, 1, 0, .046, .046, .9)], 8)
torneado(COURO2, [(0, -.3, 0, .054, .054), (0, .3, 0, .054, .054)], 8); trancado(COURO, -.27, .27, .054, 1.5, .075, .012)
for y, a in ((-.96, .09), (-.32, .06), (.32, .06), (.66, .05), (.95, .09)): aro(OURO, y, .054, a, .018)
aro(LATAO, .885, .052, .03, .014)
torneado(OURO, [(0, -1.25, 0, .003, .003, 1.2), (0, -1.09, 0, .066, .066, 1), (0, -1.03, 0, .05, .05, .8)], 6)
peca('lanca-ponta')
torneado(OURO, [(0, .97, 0, .056, .056, .8), (0, 1.0, 0, .074, .074, 1.2), (0, 1.05, 0, .066, .06, 1), (0, 1.1, 0, .05, .045, .8)], 8)
folha([(0, 1.08, 0), (0, 1.26, 0), (0, 1.42, 0), (0, 1.66, 0), (0, 1.94, 0)], [.05, .165, .155, .09, .002], [.03, .042, .038, .026, .002], ACO, 11)
folha([(0, 1.1, 0), (0, 1.3, 0), (0, 1.56, 0), (0, 1.8, 0)], [.02, .036, .022, .002], [.05, .053, .04, .014], ACO2, 6)
for s in (-1, 1):
    folha([(s*.04, 1.1, 0), (s*.15, 1.14, 0), (s*.25, 1.1, 0), (s*.31, .96, 0)], [.036, .06, .045, .002], [.028, .026, .018, .002], ACO, 7)
    folha([(s*.15, 1.13, 0), (s*.24, 1.17, 0), (s*.3, 1.27, 0)], [.04, .032, .002], [.022, .018, .002], ACO, 5)
def sol():
    for i in range(12):
        a = tau*i/12; r = .2 if i % 2 == 0 else .145; c, q = cos(a), sin(a)
        folha([(.05*q, 1.14+.05*c, .044), (r*q*.7, 1.14+r*c*.7, .046), (r*q, 1.14+r*c, .04)], [.024, .016, .001], [.02, .016, .003], LATAO, 3)
    folha([(0, 1.2, .044), (0, 1.32, .046), (0, 1.5, .034)], [.018, .012, .001], [.016, .014, .004], LATAO, 4)
    friso(OURO, [(.06*cos(a), 1.14+.06*sin(a), .046) for a in np.arange(12)*tau/12], [(0, 0, 1)]*12, .026, .024)
dos_dois(sol)
peca('lanca-ponta-luz_luz')
Argila().elipse((0, 1.14, 0), (.05, .05, .078)).malha((-.08, 1.06, -.11), (.08, 1.22, .11), .014, 110, SOL)
peca('lanca-tubo')
for i in range(3):
    r = .05-.006*i; torneado([OURO, LATAO, OURO][i], [(0, i/3, 0, r, r, .9), (0, (i+1)/3, 0, r, r, 1.05)], 8); aro(LATAO if i % 2 == 0 else OURO, (i+.97)/3, r, .02, .016)
peca('lanca-tubo-luz_luz')
for i in range(3):
    for s in (-1, 1): folha([(0, (i+.05)/3, s*(.05-.006*i)), (0, (i+.5)/3, s*(.052-.006*i)), (0, (i+.92)/3, s*(.05-.006*i))], [.002, .013, .002], [.004]*3, SOL, 3)

# ================================================================ foice: lâmina para +x
peca('foice')
torneado(COURO2, [(0, -.3, 0, .042, .042), (0, .5, 0, .047, .047)], 8)
torneado(0x7E2430, [(0, -.16, 0, .05, .05), (0, 0, 0, .055, .055), (0, .22, 0, .053, .053)], 8)
for y in (-.13, -.02, .09, .19): aro(0x5E1A26, y, .053, .016, .008)
def pontos():
    for y in (-.075, .035, .14):
        for s in (-1, 1): friso(0xD8B090, [(-s*.024, y-.028, .054), (0, y, .06), (s*.024, y+.028, .054)], [(0, 0, 1)]*3, .009, .006, False)
dos_dois(pontos)
aro(OURO, -.28, .05, .07, .018); aro(OURO, .3, .054, .07, .018)
friso(OURO, [(.074*cos(a), -.375+.074*sin(a), 0) for a in np.arange(12)*tau/12], [(cos(a), sin(a), 0) for a in np.arange(12)*tau/12], .034, .026)
# Cabeça dourada com bico para trás.
folha([(0, .36, 0), (0, .5, 0), (-.015, .62, 0), (-.06, .72, 0)], [.055, .075, .085, .05], [.06, .066, .06, .03], OURO, 6, secao=LOSANGO)
folha([(-.03, .56, 0), (-.13, .62, 0), (-.2, .6, 0), (-.24, .5, 0)], [.06, .055, .036, .003], [.05, .042, .028, .003], LATAO, 6, secao=LOSANGO)
folha([(.0, .52, 0), (.09, .585, 0), (.15, .62, 0)], [.05, .06, .035], [.052, .046, .03], OURO, 4, secao=LOSANGO)
folha([(-.02, .6, 0), (.12, .745, 0), (.34, .8, 0), (.56, .71, 0), (.72, .5, 0), (.8, .22, 0)], [.08, .125, .125, .1, .062, .002], [.034, .034, .03, .024, .016, .002], ACO, 15)
folha([(.03, .67, 0), (.14, .8, 0), (.34, .865, 0), (.58, .775, 0), (.72, .62, 0)], [.02, .034, .036, .028, .002], [.04, .042, .038, .03, .01], ACO2, 9, secao=LOSANGO)
for x, y, a in ((.0, .8, 2.1), (.19, .915, 1.75)): folha([(x, y-.04, 0), (x+.05*cos(a), y+.05*sin(a), 0)], [.036, .002], [.02, .002], ACO, 2)
peca('foice-luz_luz')
folha([(.09, .7, 0), (.2, .775, 0), (.36, .785, 0), (.52, .715, 0), (.63, .59, 0)], [.004, .022, .026, .018, .002], [.036, .037, .035, .03, .02], RUBI, 9, secao=LOSANGO)
peca('foice-gancho')
friso(0x8C90A8, [(.04*cos(a), -.17+.04*sin(a), 0) for a in np.arange(8)*tau/8], [(cos(a), sin(a), 0) for a in np.arange(8)*tau/8], .026, .02)
aro(OURO, -.09, .046, .08, .018); torneado(ACO2, [(0, -.06, 0, .04, .04), (0, .06, 0, .036, .036)], 6)
folha([(0, -.05, 0), (0, .06, 0), (0, .18, 0), (0, .4, 0)], [.03, .085, .07, .002], [.03, .045, .036, .002], ACO, 7)
for s in (-1, 1):
    folha([(s*.02, .03, 0), (s*.12, .07, 0), (s*.2, .02, 0), (s*.235, -.13, 0)], [.045, .062, .052, .002], [.034, .03, .022, .002], ACO, 8)
    folha([(s*.13, .07, 0), (s*.2, .12, 0), (s*.225, .2, 0)], [.046, .034, .002], [.024, .018, .002], ACO, 4)
peca('foice-gomo')
V = [(.05*sin(a), .62*(abs(cos(a))**.6)*(1 if cos(a) > 0 else -1), 0) for a in np.arange(10)*tau/10]
friso(0x9297AE, V, [(sin(a), 0, .001) if abs(sin(a)) > .1 else (0, cos(a), 0) for a in np.arange(10)*tau/10], .036, .02)

# --so-aprovadas deixa de fora o martelo, que ainda espera o ok.
if '--so-aprovadas' in sys.argv:
    for nome in [n for n in escultura.PECAS if n.startswith('martelo')]: del escultura.PECAS[nome]
exporta(Path(__file__).with_name('armas.glb'))
