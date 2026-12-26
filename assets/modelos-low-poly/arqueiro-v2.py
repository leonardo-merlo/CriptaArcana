"""Arqueiro da Ordem, versão 2, da prancha docs/referencias/arqueiro-v2.png. Blender 4.2.

Lados do jogo: arco na mão -x, aljava e broche no ombro +x, o espelho da prancha, como na versão 1.
Mangas e braçadeiras medem .40 e .42 m, com a mão que segura no fim (y = -.21).
"""
import sys
from math import sin, cos, pi, tau
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *

VERDE, VERDE2, VERDE3, BORDA = 0x346352, 0x447A64, 0x23463D, 0xD0923A
COURO, COURO2, COURO3, OURO = 0x523628, 0x74503A, 0x35241F, 0xE2A23C
PANO, PANO2, SOMBRA, LUVA = 0x24233C, 0x302E4C, 0x07070E, 0x46302A

def quadro(c, n, cima=(0, 1, 0)):
    """Plano solto: u para o lado, v para cima, d para fora."""
    c, n, y = np.array(c, float), np.array(n, float), np.array(cima, float); n /= np.linalg.norm(n); x = np.cross(y, n); x /= np.linalg.norm(x); y = np.cross(n, x)
    return lambda u, v, d: c+x*u+y*v+n*d
def pino(cor, c, n, r=.0075):
    f = quadro(c, n, (.1, 1, .05)); junta([f(r, 0, -r*.6), f(0, r, -r*.6), f(-r, 0, -r*.6), f(0, -r, -r*.6), f(0, 0, r*.8)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], [rgb(cor, k) for k in (1.25, 1.1, .8, .9, .6)])
def fechadura(f, k, esp=.016):
    chapa([(k*u, k*v) for u, v in ((0, .25), (.16, .16), (.15, -.02), (.1, -.09), (.12, -.24), (-.12, -.24), (-.1, -.09), (-.15, -.02), (-.16, .16))], f, OURO, OURO, .03*k, esp, .004, 1)
    chapa([(k*u, k*v) for u, v in ((0, .15), (.06, .115), (.062, .055), (.026, .015), (.048, -.13), (-.048, -.13), (-.026, .015), (-.062, .055), (-.06, .115))], lambda u, v, d: f(u, v, esp*.75+d), 0x140C14, None, .004, .009, .001, 1)

# ---------------------------------------------------------------- tronco
peca('coat')
corpo = perfil((.8, .2, .15), (.93, .186, .142), (1.03, .166, .126), (1.13, .184, .136), (1.27, .218, .152), (1.38, .222, .138), (1.46, .16, .11), (1.55, .09, .085))
torneado(COURO, [(0, y, 0, *corpo(y)) for y in (.8, .93, 1.03, 1.13, 1.27, 1.38, 1.46, 1.55)], 16, quina=2.2)
pele = lambda g: volta(lambda y: tuple(r+g for r in corpo(y)))
def colete():
    chapa([(.05, 1.05), (.05, 1.36), (.75, 1.4), (1.3, 1.34), (1.35, 1.1), (.7, 1.05)], pele(.003), COURO2, COURO3, .013, .014, .01, .14)
    chapa([(1.5, 1.05), (1.45, 1.36), (2.4, 1.4), (3.08, 1.38), (3.08, 1.06)], pele(.003), COURO, COURO3, .013, .013, .008, .2)
    for v in (1.12, 1.2, 1.28): pino(OURO, pele(.02)(.17, v, 0), (.17, 0, 1), .006)
espelha(colete)
# Correias trançadas em X, com a fivela em losango no peito.
for s in (-1, 1):
    A = np.linspace(-1.25, 1.25, 9); y = lambda a: 1.24+s*.115*a
    friso(COURO3, [pele(.02+.008*(s > 0))(a, y(a), 0) for a in A], [(sin(a), 0, cos(a)) for a in A], .062, .014, False)
    for a in np.linspace(-1.15, 1.15, 14):
        for k in (-1, 1):
            f = lambda b, w, d: pele(.03+.008*(s > 0)+d)(b, y(b)+w, 0)
            mecha([f(a-.075, k*.024, 0), f(a, k*.017, .009), f(a+.085, -k*.006, .002)], [.007, .0135, .004], [.004, .01, .004], (sin(a), 0, cos(a)), COURO2 if k > 0 else 0x68452F, 3)
L = quadro((0, 1.24, .205), (0, 0, 1))
for a, b, c, d in ((0, .038, .046, .011), (0, -.038, .046, .011), (.038, 0, .011, .046), (-.038, 0, .011, .046)):
    P = [((a+x-b-y)*.7071, (a+x+b+y)*.7071) for x, y in ((-c, -d), (c, -d), (c, d), (-c, d))]; chapa(P, L, OURO, OURO, .005, .018, .001, 1)
chapa([(0, .035), (.035, 0), (0, -.035), (-.035, 0)], L, COURO3, None, .003, .008, .002, 1)
# Cinto com fivela, cinto caído e bolsas.
cinta(COURO2, .985, corpo(1.0), .074, .024, 18)
for y in (.99, 1.045): cinta(COURO3, y, tuple(r+.022 for r in corpo(1.0)), .009, .005, 18)
for x, y, a, b in ((0, .043, .056, .011), (0, -.043, .056, .011), (-.049, 0, .011, .048), (.049, 0, .011, .048)): caixa(OURO, (x, 1.022+y, .166), (a, b, .014), .3)
caixa(OURO, (.014, 1.022, .17), (.036, .0075, .01))
saia = lambda g: volta(lambda y: (.176+g+(1.0-y)*.36, .134+g+(1.0-y)*.5))
for s in (1,):
    A = np.linspace(-.5, pi+.7, 13); y = lambda a: .985-.07*max(0, sin(a+.35))
    friso(COURO2, [saia(.034)(-a, y(a), 0) for a in A], [(-sin(a), .15, cos(a)) for a in A], .042, .014, False)
    for a in (.0, .5, 2.1, 2.7): pino(OURO, saia(.05)(-a, y(a), 0), (-sin(a), 0, cos(a)))
for a, h in ((-.95, .055), (-1.5, .05), (1.05, .05)):
    c = saia(.055)(a, .925, 0); caixa(COURO2, c, (.036, h, .026), .28, (0, a, 0)); caixa(COURO, np.array(c)+(sin(a)*.012, .028, cos(a)*.012), (.04, .024, .024), .35, (0, a, 0)); pino(OURO, np.array(c)+(sin(a)*.036, .012, cos(a)*.036), (sin(a), 0, cos(a)), .009)
# Saiote verde aberto na frente, pontas longas dos lados e atrás.
def saiote():
    chapa([(.1, .985), (1.0, .985), (1.12, .7), (.62, .6), (.22, .74)], saia(.008), VERDE2, BORDA, .02, .014, .008, .17)
    chapa([(.95, .985), (2.05, .985), (2.1, .66), (1.62, .5), (1.18, .64)], saia(-.002), VERDE, BORDA, .02, .014, .008, .17)
    chapa([(1.95, .985), (pi-.03, .985), (pi-.06, .62), (2.68, .505), (2.12, .64)], saia(.01), VERDE2, BORDA, .02, .014, .008, .17)
    # Dobras de pano por cima dos painéis.
    for a, b, c in ((.45, .5, .72), (.8, .85, .7), (1.35, 1.42, .66), (1.75, 1.7, .6), (2.3, 2.38, .68), (2.75, 2.72, .62)):
        mecha([saia(.02)(a, .965, 0), saia(.026)((a+b)/2, .85, 0), saia(.02)(b, c, 0)], [.016, .026, .004], [.008, .014, .003], (sin(a), .1, cos(a)), VERDE, 4)
espelha(saiote)
# Capa curta dos ombros, em uma folha com dobras e bainha dourada.
def bainha(a): return 1.25+.13*max(0, cos(a+.25))**5-.035*max(0, cos(a-2.6))**6-.035*max(0, cos(a+2.6))**6+.012*sin(5*a)
def capa(a, v, d=0):
    k = sin(min(1, v*1.15)*pi/2)**.8; rx = .1+.268*k+.012*v+d; rz = .1+.115*k+.02*v+d; o = 1+.028*v*sin(9*a+1)
    return rx*sin(a)*o, 1.525+(bainha(a)-1.525)*v**1.35, -.012+rz*cos(a)*o
lamina(lambda u, v: capa((u*2-1)*pi, v), 26, 5, lambda u, v: rgb(VERDE)*(1+.13*sin(9*((u*2-1)*pi)+1.6)+.12*v), .018)
A = np.linspace(-pi, pi, 31)[:-1]
friso(BORDA, [capa(a, .955, .008) for a in A], [(sin(a), .35, cos(a)) for a in A], .034, .014)
for a in np.linspace(-pi, pi, 13)[:-1]: pino(OURO, capa(a+.12, .955, .022), (sin(a), .3, cos(a)), .006)
fechadura(quadro(capa(.98, .6, .022), (.72, .55, .6)), .36)
# Cachecol do capuz: três voltas que se cruzam na frente.
for rx, rz, y, cai, r, c, g in ((.17, .165, 1.56, .07, .05, VERDE2, 0), (.215, .185, 1.51, .1, .05, VERDE, 1.6), (.25, .19, 1.45, .1, .036, VERDE2, 3.0)):
    tubo(c, [(rx*sin(a), y-cai*max(0, cos(a))**2+.014*sin(a*2+g), -.015+rz*cos(a)) for a in np.linspace(pi, pi+tau, 15)], [r, r*1.15, r*.95, r*1.2, r], 6, 14, lambda t: 1+.14*sin(t*21+g), achata=.8)

# Aljava atravessada nas costas e flechas de pena laranja.
B0, B1 = np.array([-.02, .87, -.205]), np.array([.31, 1.56, -.285]); E = (B1-B0)/np.linalg.norm(B1-B0); X = np.cross(E, (0, 0, 1)); X /= np.linalg.norm(X); Z = np.cross(X, E); Q = lambda p: B0+E*p[1]+X*p[0]+Z*p[2]; C = np.linalg.norm(B1-B0)
torneado(COURO, [(0, 0, 0, .05, .045, .7), (0, .03, 0, .066, .058), (0, C*.55, 0, .08, .07), (0, C, 0, .096, .086), (0, C, 0, .08, .07, .5), (0, C-.05, 0, .07, .06, .3)], 10, m=Q, varia=.12)
for y, r in ((.05, .069), (C*.5, .079), (C-.055, .093)): cinta(COURO2, y, (r, r*.9), .05, .013, 10, m=Q)
friso(BORDA, [Q((.1*sin(a), C, .09*cos(a))) for a in np.linspace(0, tau, 11)[:-1]], [X*sin(a)+Z*cos(a) for a in np.linspace(0, tau, 11)[:-1]], .02, .012)
for y in (C*.5+.025, C-.03): pino(OURO, Q((0, y, -.095)), -Z, .01)
for a in np.linspace(0, tau, 7)[:-1]: pino(OURO, Q((.108*sin(a), C-.03, .098*cos(a))), X*sin(a)+Z*cos(a), .007)
def pena(o, d, l, k, cor):
    """Pena chata de flecha: o base, d direção da haste, l lado, k tamanho."""
    o, d, l = (np.array(q, float) for q in (o, d, l)); n = np.cross(d, l); P = [(0, .1), (.55, .42), (1.08, .5), (.95, .1), (.95, -.1), (1.08, -.5), (.55, -.42), (0, -.1)]
    V = [o+d*a*k+l*b*k+n*e for e in (.005, -.005) for a, b in P]; m = len(P)
    junta(V, [tuple(range(m)), tuple(range(2*m-1, m-1, -1))]+[(i, (i+1) % m, (i+1) % m+m, i+m) for i in range(m)], [rgb(cor), rgb(cor, .85)]+[rgb(cor, 1.25)]*m)
for i, (x, z, t, h) in enumerate(((-.05, .02, -.1, .27), (-.015, -.035, -.02, .33), (.02, .03, .06, .3), (.05, -.02, .14, .35), (.0, .0, .02, .24))):
    d = E+X*t+Z*z*1.2; d /= np.linalg.norm(d); o = Q((x, C-.08, z)); f = o+d*h
    tubo(COURO3, [o, f+d*.02], [.0085, .0085], 4, 2); l = np.cross(d, (.2, 0, 1)); l /= np.linalg.norm(l)
    for k in (l, np.cross(d, l)): pena(f-d*.13, d, k, .135, (0xF0581A, 0xDC4614)[i % 2])

# ---------------------------------------------------------------- capuz
peca('hood', (0, 1.505, 0))
G = np.array([   # s = 0 nas costas, 1 na abertura
    [(0, -.09, -.15), (0, .06, -.2), (0, .22, -.225), (0, .37, -.23), (0, .47, -.2)],
    [(.165, -.085, -.07), (.182, .07, -.1), (.182, .22, -.1), (.12, .385, -.12), (0, .495, -.11)],
    [(.165, -.075, .06), (.198, .07, .07), (.206, .21, .07), (.15, .355, .05), (0, .462, .03)],
    [(.05, -.08, .165), (.132, .055, .2), (.156, .19, .215), (.112, .315, .225), (0, .402, .215)]], float)
def prega(v, s):
    """Dobras em quina que descem da abertura para a nuca: de -1 a 1."""
    q = (v*3.1-s*.36+.15) % 1; return 1-4*abs(q-.5) if q > .2 else -.2-4*(q-.2)*.0
def capuz(u, v):
    s = abs(2*u-1)*3; C = [curva(g, 33)[int(round(v*32))] for g in G]; p = curva(np.array(C), 25)[int(round(s/3*24))]
    d = .11*prega(v, s)*(1-(s/3)**5)*min(1, v*5)*min(1, (1-v)*4+.3); return np.array([p[0]*(1 if u > .5 else -1)*(1+d), p[1], p[2]*(1+d*.8)])
lamina(capuz, 18, 16, lambda u, v: rgb(VERDE)*(1.02+.16*prega(v-.05, abs(2*u-1)*3)+.1*v), .02)
# Forro escuro, para o rosto sumir na sombra do capuz.
lamina(lambda u, v: capuz(.04+.92*u, .03+.9*v)*(.9, .97, .93)+(0, 0, -.004), 12, 7, lambda u, v: 0x101C1B, .008)
R = [capuz(1, v) for v in np.linspace(0, 1, 9)]; R = R+[p*(-1, 1, 1) for p in R[-2::-1]]
friso(BORDA, np.array(R)+(0, 0, .006), [(p[0]*1.6, (p[1]-.17)*1.1, .22) for p in R], .044, .018, False)
for v in (.12, .37, .62, .86):
    for s in (-1, 1): p = capuz(1, v)*(s, 1, 1); n = np.array([p[0]*1.6, (p[1]-.17)*1.1, .22]); pino(OURO, p+n/np.linalg.norm(n)*.024, n, .007)
# Ponta mole do capuz, caída para trás.
mecha([(0, .41, -.03), (0, .455, -.13), (0, .455, -.24), (0, .4, -.31), (0, .325, -.325)], [.09, .098, .07, .034, .002], [.045, .06, .055, .03, .002], (0, 1, -.35), VERDE, 8, luz=.1)
# Rosto na sombra: cabeça escura e a máscara de pano com quina no meio.
Argila().elipse((0, .2, -.01), (.132, .16, .125)).elipse((0, .1, .035), (.085, .1, .09), .04).capsula((0, .2, .11), (0, .05, .13), .01, .012, .035).malha((-.17, -.03, -.18), (.17, .4, .2), .011, 220, lambda p: rgb(0x1B1928 if p[1] < .16 else SOMBRA))
torneado(SOMBRA, [(0, -.1, -.01, .11, .11), (0, .04, 0, .1, .1), (0, .1, 0, .06, .06)], 10)
for s in (-1, 1): mecha([(s*.017, .166, .15), (s*.052, .186, .15), (s*.1, .217, .113)], [.005, .0165, .002], [.006, .008, .003], (0, .1, 1), 0xFF7A08, 5); mecha([(s*.034, .178, .156), (s*.053, .188, .1555), (s*.074, .2, .142)], [.002, .007, .001], [.005, .006, .003], (0, .1, 1), 0xFFB830, 4)

# ---------------------------------------------------------------- braços: o jogo põe no ombro, cotovelo e mão
peca('sleeve')
Argila().capsula((0, .19, 0), (0, .06, 0), .068, .066, .02).capsula((0, .08, .01), (0, -.18, 0), .066, .05, .03).malha((-.12, -.26, -.12), (.12, .29, .12), .01, 170, lambda p: rgb(PANO2 if int((p[1]+1)*28) % 2 else PANO))
def manga(u, v):
    a = u*tau; r = .078+.02*v; return r*sin(a), .2-(.17+.04*(int(u*14+.5) % 2)+.015*sin(a*3))*v, r*cos(a)
lamina(manga, 14, 2, lambda u, v: rgb((VERDE, VERDE2)[int(u*14) % 2]), .012)
peca('bracer')
torneado(PANO, [(0, .08, 0, .05, .052), (0, .2, 0, .056, .058), (0, .245, 0, .03, .03)], 9)
g = lambda y: .042+.085*max(0, y+.1)
torneado(COURO, [(0, y, 0, g(y), g(y)*1.04) for y in (-.12, -.02, .08, .15)], 10, varia=.14)
cinta(COURO2, .105, (g(.13)-.002, g(.13)+.002), .062, .018, 10); cinta(BORDA, .157, (g(.15), g(.15)+.003), .014, .021, 10)
cinta(COURO2, -.125, (.045, .047), .042, .014, 10); cinta(BORDA, -.129, (.044, .046), .011, .018, 10)
for a in np.linspace(0, tau, 5)[:-1]: friso(COURO3, [(( g(y)+.004)*sin(a+.4), y, (g(y)+.006)*cos(a+.4)) for y in (-.08, .0, .1)], [(sin(a+.4), 0, cos(a+.4))]*3, .014, .006, False); pino(OURO, ((g(.13)+.018)*sin(a), .136, (g(.13)+.02)*cos(a)), (sin(a), 0, cos(a)))
Argila().elipse((0, -.172, -.006), (.036, .046, .046), .02).elipse((.008, -.155, -.012), (.034, .038, .038), .02).malha((-.08, -.24, -.09), (.08, -.08, .08), .008, 80, LUVA)
for i in range(4):
    z = .035-i*.0232; r = .0135-.0008*abs(i-1.2); tubo(LUVA, [(.024, -.177, z), (.04, -.207, z*1.05), (.022, -.237, z*1.02), (-.012, -.231, z), (-.018, -.21, z*.95)], [r, r*1.15, r*1.05, r*.95, r*.6], 6, 5)
tubo(LUVA, [(-.018, -.15, .032), (-.028, -.18, .05), (-.008, -.207, .056), (.012, -.215, .05)], [.015, .0155, .013, .008], 6, 5)

# ---------------------------------------------------------------- arco. A corda prende em y = +/-1, z = -.12
peca('bow')
for s in (-1, 1):
    tubo(COURO2, [(0, 0, 0), (0, s*.22, .062), (0, s*.46, .088), (0, s*.7, .02), (0, s*.92, -.115), (0, s*1.0, -.125)], [.03, .036, .034, .029, .022, .018], 6, 11, lambda t: 1+.1*sin(t*30), achata=.85, frente=(1, 0, 0))
    tubo(COURO, [(0, s*.27, .098), (0, s*.46, .118), (0, s*.68, .052), (0, s*.86, -.045)], [.01, .02, .017, .006], 5, 7, achata=.7, frente=(0, 0, 1))
    for y, z, r in ((.13, .035, .04), (.29, .075, .042), (.88, -.09, .029)): cinta(OURO, -.02, (r, r), .042, .011, 8, m=lambda p, y=y, z=z: (p[0], s*(y+p[1]), z+p[2]+p[1]*(.3 if y < .5 else -.7)))
    tubo(OURO, [(0, s*.94, -.12), (0, s*1.0, -.122), (0, s*1.06, -.098), (0, s*1.1, -.045), (0, s*1.09, -.0)], [.025, .024, .02, .015, .006], 6, 7)
torneado(COURO3, [(0, y, .0+.028*(abs(y) > .09), .034+.004*(k % 2), .036+.004*(k % 2)) for k, y in enumerate((-.12, -.08, -.04, 0, .04, .08, .12))], 8, varia=.16)

# Flecha da corda, também usada pelo disparo.
peca('shaft')
tubo(COURO2, [(0, -.5, 0), (0, .44, 0)], [.017, .017], 5, 2)
torneado(0xC9CEDA, [(0, .4, 0, .02, .02, .6), (0, .425, 0, .055, .03, .9), (0, .47, 0, .046, .026, 1.1), (0, .61, 0, .002, .002, 1.25)], 6, varia=.18); cinta(OURO, .37, (.017, .017), .04, .008, 6)
for k in range(3): a = tau*k/3; pena((sin(a)*.02, -.5, cos(a)*.02), (0, 1, 0), (sin(a), 0, cos(a)), .17, 0xF0581A)

# ---------------------------------------------------------------- pernas (o jogo espelha)
X0, QUADRIL = .142, .928; l = (QUADRIL-.115)/2
peca('leg', (X0, .115+l, 0)); torneado(PANO2, [(0, -l, 0, .05, .055, .8), (0, -.16, -.006, .066, .074), (0, -.07, 0, .075, .085, .85), (0, -.02, .006, .086, .1, 1.1), (0, .03, .004, .078, .092, .85), (0, .09, .004, .09, .106, 1.1), (0, .16, 0, .09, .106, .88), (0, .27, 0, .096, .112, 1.05), (0, l-.06, 0, .08, .092), (0, l, 0, .04, .045)], 11, varia=.14)
peca('knee', (X0, .115+l, 0))
chapa([(-.7, .055), (-.8, -.02), (-.4, -.085), (.4, -.085), (.8, -.02), (.7, .055), (0, .085)], volta(lambda y: (.084, .1)), PANO, COURO3, .012, .012, .012, .35)
peca('boot', (X0, .115, 0))
torneado(COURO3, [(0, -.115, .04, .064, .13, .7), (0, -.086, .04, .066, .132)], 12, quina=2.5); caixa(COURO3, (0, -.095, -.055), (.052, .02, .036), .2)
torneado(COURO, [(0, -.09, .036, .062, .124), (0, -.052, .036, .063, .118), (0, -.018, .024, .06, .1), (0, .02, .006, .056, .076), (0, .055, 0, .054, .067), (0, .11, -.004, .06, .068), (0, .22, -.008, .073, .082), (0, .31, -.002, .076, .084)], 12, varia=.12)
torneado(COURO2, [(0, -.088, .076, .066, .094), (0, -.052, .076, .0665, .088), (0, -.024, .066, .057, .07)], 12, varia=.1)
friso(COURO3, [volta(lambda y: (.06+.05*max(0, y-.1), .068+.05*max(0, y-.1)))(0, y, 0) for y in (.09, .16, .24)], [(0, 0, 1)]*3, .016, .008, False)
cinta(COURO2, .028, (.057, .076), .036, .012, 12, eixo=(0, 0, .004)); pino(OURO, (.069, .046, .02), (1, 0, .2), .012)
chapa([(-pi+.04, .3), (-1.7, .275), (-1.5, .235), (-.3, .25), (0, .215), (.3, .25), (1.5, .235), (1.7, .275), (pi-.04, .3), (pi-.04, .355), (0, .355), (-pi+.04, .355)], volta(lambda y: (.078+.16*max(0, y-.24), .086+.16*max(0, y-.24))), COURO2, 0x94694A, .014, .024, .006, .35, (0, .3))
# O jogo estica cada segmento a partir de 1 m: a altura guardada é a real dividida pelo comprimento.
import escultura
def estica(pinta=escultura.pinta):
    objs = pinta()
    for nome, k in (('sleeve', .40), ('bracer', .42)):
        for v in objs[nome][0].verts: v.co.z /= k
    return objs
escultura.pinta = estica
exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'))
