"""A ferreira da prancha docs/referencias/ferreira-v1.png. Blender 4.2.

Baixa e larga, braços fortes, coque alto, óculos na testa. Queimadura no antebraço direito dela (-x)
e marca de algema no esquerdo (+x). Bolsa à direita dela, tenaz à esquerda. Não luta: só trabalha e conversa.
Nomes e pontos de giro seguem docs/guia-blender-personagens.md. O martelo e a tenaz do trabalho são peças soltas.
"""
import sys
from math import sin, cos, pi, tau, sqrt, exp
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
for p in Path(__file__).resolve().parents:      # escultura.py mora na pasta de modelos do jogo
    if (p/'assets/modelos-low-poly/escultura.py').exists(): sys.path.insert(0, str(p/'assets/modelos-low-poly')); break
from escultura import *

OMBRO, CABECA, PERNA, QUADRIL = .375, 1.5, .235, .84
PELE, ROSADO, LABIO = rgb(0xCC8A62), rgb(0xC0644A), rgb(0x9E4636)
CAB, CAB2, CAB3 = 0xA8401C, 0xBC5226, 0x7E2C16
OCRE, OCRE2, OCRE3, BARRA = 0xA8701C, 0xBE8428, 0x865614, 0xC8A070
AVENTAL, AVENTAL2, COURO, COURO2 = 0x49343A, 0x584046, 0x503430, 0x684438
CALCA, CALCA2, LUVA, BOTA = 0x4A3E58, 0x584A68, 0x3A2C2E, 0x5C3E32
LATAO, OURO, FERRO, FERRO2 = 0xB27A30, 0xD89A34, 0x5A5C6A, 0x8A8E9C

def pino(cor, c, n, r=.009):
    c, n = np.array(c, float), np.array(n, float); n /= np.linalg.norm(n); a = np.cross(n, (0, 1, .01)); a /= np.linalg.norm(a); b = np.cross(n, a)
    junta([c+a*r-n*r*.6, c+b*r-n*r*.6, c-a*r-n*r*.6, c-b*r-n*r*.6, c+n*r*.8], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], [rgb(cor, k) for k in (1.25, 1.1, .8, .9, .6)])
def argola(cor, c, r, esp, n=(0, 0, 1), lados=12, achata=1):
    """Anel de metal. n = para onde o buraco olha."""
    c, n = np.array(c, float), np.array(n, float); n /= np.linalg.norm(n); a = np.cross((0, 1, .001), n); a /= np.linalg.norm(a); b = np.cross(n, a); V, F, K = [], [], []; m = 6; B = rgb(cor)
    for i in range(lados):
        t = tau*i/lados; d = a*cos(t)+b*sin(t)*achata
        for k in range(m): q = tau*k/m; V.append(c+d*(r+esp*cos(q))+n*esp*sin(q))
        for k in range(m): F.append((i*m+k, i*m+(k+1) % m, ((i+1) % lados)*m+(k+1) % m, ((i+1) % lados)*m+k)); K.append(np.clip(B*(1.25 if k in (0, 1) else .8)*(1+.07*sin(i*2.1)), 0, 1))
    junta(V, F, K)

# ---------------------------------------------------------------- cabeça
peca('head', (0, CABECA, 0))
rosto = Argila()
rosto.elipse((0, .225, -.005), (.142, .15, .148)).elipse((0, .115, .036), (.118, .104, .102), .05)
rosto.dois('capsula', (.1, .115, .01), (.044, .036, .098), .032, .03, k=.03)          # mandíbula quadrada
rosto.dois('elipse', (.07, .098, .1), (.042, .036, .036), .035)                       # bochechas
rosto.elipse((0, .03, .112), (.05, .026, .03), .022)                                  # queixo largo
rosto.dois('elipse', (.08, .14, .102), (.034, .022, .028), .035)
rosto.dois('capsula', (.02, .212, .14), (.1, .222, .104), .017, .013, k=.025)         # testa
rosto.dois('elipse', (.056, .176, .153), (.036, .021, .021), .016, tira=True)
rosto.capsula((0, .21, .142), (.005, .163, .166), .0145, .0185, .018)                   # nariz largo, um pouco torto
rosto.capsula((.005, .163, .166), (-.001, .132, .175), .0175, .0205, .012)
rosto.elipse((-.001, .127, .177), (.025, .0185, .018), .012)
rosto.dois('elipse', (.022, .122, .163), (.0135, .012, .015), .01)
rosto.elipse((0, .073, .127), (.052, .03, .029), .03)
rosto.capsula((0, .07, -.02), (0, -.1, -.02), .076, .085, .03)
def cor_rosto(p):
    x, y, z = p; c = PELE*(.86 if y < .012 else 1.03)
    def mancha(cx, cy, cz, r, k):
        d = ((x-cx)/r[0])**2+((y-cy)/r[1])**2+((z-cz)/r[2])**2; return k*max(0, 1-d)
    for s in (-1, 1): c = c+(ROSADO-c)*mancha(s*.082, .122, .12, (.045, .032, .05), .4)
    c = c+(ROSADO-c)*mancha(0, .128, .195, (.034, .024, .035), .45)
    for s in (-1, 1): c = c+(rgb(0x8A5046)-c)*mancha(s*.06, .19, .135, (.045, .02, .05), .35)
    return c
rosto.malha((-.19, -.18, -.18), (.19, .41, .23), .005, 1750, cor_rosto, lambda p: 1 if p[2] > .07 and .03 < p[1] < .24 and abs(p[0]) < .115 else 0, alisa=2)
def rente(x, y, d=0): return np.array([x, y, rosto.frente(x, y)+d])
def marca(cor, P, l, h=.0016):
    """Pintura colada na pele: fuligem, ruga."""
    mecha([rente(x, y, .0004) for x, y in P], l, [h]*len(l), (0, 0, 1), cor, max(3, len(P)), secao=[(-1, -.6), (-.6, 1), (.6, 1), (1, -.6)], luz=.03)
for s in (-1, 1):
    olho((s*.0555, .174, .1125), .0335, 0x7A4A24, (-.03, -.02), .5)
    mecha([(s*.023, .169, .14), (s*.04, .187, .1485), (s*.063, .191, .143), (s*.091, .184, .119)], [.004, .0105, .011, .004], [.004, .0068, .0068, .003], (0, .8, 1), rgb(0xA0664A), 5)
    mecha([(s*.024, .1635, .1425), (s*.041, .1785, .1525), (s*.063, .183, .149), (s*.086, .179, .127), (s*.099, .184, .108)], [.0018, .0036, .0046, .004, .0006], [.003, .0042, .0045, .004, .001], (0, .3, 1), 0x24120E, 6)
    mecha([(s*.026, .161, .14), (s*.049, .154, .146), (s*.072, .157, .137), (s*.088, .172, .12)], [.002, .0038, .0036, .0015], [.002, .0045, .004, .002], (0, -.6, 1), rgb(0xAE7050), 5)
    # Sobrancelha grossa: a esquerda dela sobe um pouco.
    u = .005 if s > 0 else 0
    mecha([rente(s*.022, .2035, .003), rente(s*.05, .2155+u, .005), rente(s*.083, .222+u, .004), rente(s*.113, .208+u, 0)], [.0065, .0105, .0085, .0015], [.006, .009, .007, .001], (0, .2, 1), 0x54200F, 5)
    # Idade: ruga do olho e do sorriso.
    marca(PELE*.62, [(s*.103, .172), (s*.115, .178)], [.0022, .0006]); marca(PELE*.62, [(s*.102, .164), (s*.114, .162)], [.002, .0006])
    marca(PELE*.6, [(s*.038, .126), (s*.058, .108), (s*.066, .086)], [.0012, .0026, .0008])
    tubo(PELE, [(s*.13, .115, .004), (s*.156, .132, -.002), (s*.164, .168, -.012), (s*.148, .195, -.016)], [.016, .025, .027, .013], 7, 6, achata=.5)
    mecha([(s*.152, .13, .014), (s*.167, .154, .008), (s*.163, .18, 0)], [.004, .01, .003], [.002, .004, .001], (s*.6, 0, 1), rgb(ROSADO)*.75, 4)
    argola(OURO, (s*.152, .083, .008), .0215, .0062, (.25*s, 0, 1), 10)
marca(PELE*.6, [(-.03, .232), (0, .228), (.03, .233)], [.0006, .002, .0006])
# Meio sorriso: o canto esquerdo dela sobe.
B = [(-.05, .079), (-.026, .0705), (.008, .0695), (.036, .0785), (.055, .0935)]
mecha([rente(-.043, .078, 0), rente(-.014, .0785, .003), rente(.012, .0785, .003), rente(.047, .0885, 0)], [.001, .0055, .0055, .001], [.001, .0055, .0055, .001], (0, .5, 1), LABIO, 5)
mecha([rente(-.037, .0705, 0), rente(-.012, .061, .003), rente(.014, .061, .003), rente(.042, .0775, 0)], [.001, .0075, .0075, .001], [.001, .0075, .0075, .001], (0, -.3, 1), rgb(LABIO)*1.12, 6)
mecha([rente(x, y, .0035 if 0 < i < 4 else .001) for i, (x, y) in enumerate(B)], [.0008, .0019, .002, .0019, .0008], [.001, .002, .002, .002, .001], (0, 0, 1), 0x3A1510, 7)
# Sardas e a fuligem na bochecha direita dela.
for x, y in ((.04, .138), (.052, .131), (.064, .14), (.076, .132), (.088, .142), (.058, .147), (.072, .121), (.046, .12), (.094, .126)):
    for s in (-1, 1): pino(0x9A5030, rente(s*(x+.002*s), y+.002*s, -.0004), (s*.4, 0, 1), .0026)
for x, y in ((.008, .172), (-.008, .166), (.002, .182)): pino(0x9A5030, rente(x, y, -.0004), (0, .2, 1), .0024)
marca(0x46302A, [(-.062, .112), (-.08, .12), (-.098, .134), (-.108, .144)], [.004, .013, .013, .003], .001); marca(0x523A30, [(-.068, .099), (-.086, .104), (-.104, .118)], [.002, .007, .002], .001)

# Cabelo puxado para o coque: casca e mechas largas até o nó.
NO = np.array([0, .365, -.1]); EIXO = np.array([0, .8, -.6])
casca = Argila().elipse((0, .245, -.035), (.157, .158, .15)).elipse((0, .31, -.03), (.134, .085, .13), .035).elipse((0, .14, -.085), (.115, .1, .072), .05).elipse(tuple(NO), (.08, .06, .075), .05)
casca.malha((-.22, -.02, -.25), (.22, .48, .2), .011, 330, CAB3)
def fora(a, y, d=0):
    r = np.linspace(.34, .02, 700); Q = np.stack([r*sin(a), np.full(700, y), -.02+r*cos(a)], 1)
    k = int(np.argmax(np.minimum(casca.campo(Q), rosto.campo(Q)) < 0)); return Q[k]+d*np.array([sin(a), 0, cos(a)])
def puxa(a, y, am, ym, l, c, n=5):
    A, M = fora(a, y, .003), fora(am, ym, .014); F = NO+np.array([.045*sin(a), .02*cos(a), 0])
    mecha([A, M, F], [l*.55, l, l*.55], [.012, .024, .014], M-np.array([0, .2, -.02]), c, n)
for s in (-1, 1):
    for a, y, am, ym, l, c in ((.22, .3, .6, .365, .036, CAB2), (.62, .285, 1.15, .355, .04, CAB), (1.05, .262, 1.65, .33, .042, CAB2), (1.5, .2, 2.1, .29, .044, CAB), (1.95, .12, 2.45, .235, .044, CAB2), (2.5, .06, 2.85, .19, .044, CAB)):
        puxa(s*a, y, s*am, ym, l, c)
    mecha([fora(s*2.2, .08, .004), fora(s*2.3, .02, .014), fora(s*2.3, .02, .02)+np.array([s*.012, -.055, -.015])], [.016, .015, .001], [.012, .012, .001], (s, 0, -1), CAB3, 5)
# Repartido no meio e duas mechas onduladas soltas na frente das orelhas.
for s in (-1, 1):
    mecha([(s*.004, .315, .125), (s*.045, .282, .158), (s*.1, .235, .134), (s*.134, .18, .092)], [.018, .036, .034, .016], [.012, .022, .022, .012], (s*.4, .4, 1), CAB, 7)
    mecha([(s*.05, .285, .14), (s*.118, .225, .128), (s*.146, .15, .098), (s*.13, .075, .108), (s*.152, .005, .118), (s*.13, -.055, .135), (s*.112, -.1, .15)], [.014, .032, .031, .026, .024, .017, .001], [.012, .024, .024, .022, .02, .013, .001], (s*.55, .15, 1), CAB2, 13)
    mecha([(s*.128, .2, .08), (s*.158, .13, .07), (s*.146, .06, .082), (s*.162, -.005, .09)], [.014, .022, .018, .001], [.012, .018, .014, .001], (s, 0, .4), CAB, 7)
# Coque em gomos grandes.
C = NO+EIXO*.115
bola = Argila().elipse(tuple(C), (.115, .1, .11)); bola.malha(C-.15, C+.15, .012, 90, CAB3)
u1, u2 = np.array([1, 0, 0]), np.cross(EIXO, (1, 0, 0))
def gomo(a, a2, r0, r1, l, c):
    P = []
    for t in np.linspace(0, 1, 5):
        q = a+(a2-a)*t; e = -.95+1.95*t; w = sqrt(max(0, 1-e*e*.92)); P.append(C+(u1*cos(q)+u2*sin(q))*w*(r0+(r1-r0)*t)+EIXO*e*.098)
    M = np.mean(P, 0)-C; mecha(P, [l*.45, l*.95, l*1.05, l*.8, l*.3], [.02, .036, .042, .034, .014], M, c, 6, luz=.2)
for i in range(7): a = tau*i/7+.2; gomo(a, a+.75, .112, .1, .056, (CAB, CAB2, CAB, CAB2, CAB, CAB2, CAB3)[i])
mecha([C+EIXO*.088+u1*.05, C+EIXO*.122+u2*.012, C+EIXO*.088-u1*.055], [.024, .045, .02], [.016, .034, .014], EIXO, CAB2, 5)
cinta(CAB3, -.012, (.082, .082), .034, .014, 12, m=lambda p: NO+EIXO*(p[1]+.02)+u1*p[0]+u2*p[2])

# Óculos de latão na tira de couro com rebites.
def tira(a, h=0, d=0): return fora(a, .262+h+.03*cos(a), .013-.006*(1-cos(a))+d)
A = [tau*i/28 for i in range(28)]
friso(COURO, [tira(a) for a in A], [(sin(a), .25*cos(a), cos(a)) for a in A], .054, .018)
for a in (1.15, 1.7, 2.4, pi, -2.4, -1.7, -1.15): pino(OURO, tira(a, 0, .014), (sin(a), 0, cos(a)), .0095)
for s in (-1, 1):
    n = np.array([s*.3, .5, 1.]); n /= np.linalg.norm(n); c = np.array([s*.064, .302, .176]); a = np.cross((0, 1, 0), n); a /= np.linalg.norm(a); b = np.cross(n, a)
    eixo = lambda p: c+a*p[0]+n*p[1]+b*p[2]
    torneado(LATAO, [(0, -.05, 0, .05, .046, .7), (0, -.012, 0, .054, .05, .85), (0, -.008, 0, .062, .058, .8), (0, .014, 0, .064, .06, 1.05), (0, .022, 0, .056, .052, 1.45), (0, .022, 0, .044, .041, 1.1), (0, .008, 0, .041, .038, .55)], 14, m=eixo)
    torneado(0x3E86C4, [(0, .0, 0, .042, .039), (0, .0125, 0, .0405, .037, 1), (0, .018, 0, .02, .018, 1.35)], 9, m=eixo, varia=.16)
    mecha([eixo((-.022, .02, .012)), eixo((-.008, .021, .022))], [.005, .003], [.002, .002], n, 0xCFEBFA, 3)
    caixa(LATAO, c+np.array([s*.062, -.012, -.035]), (.014, .024, .02), .3, (0, s*.6, 0))
caixa(LATAO, (0, .298, .186), (.016, .011, .012), .35)

# ---------------------------------------------------------------- nuca (gola de trás fica no tronco)
peca('braid', (0, 1.6, -.155))
for i in range(3): x = (i-1)*.05; mecha([(x, .02, .005), (x*1.1, -.03, -.012), (x, -.085-.015*(i % 2), -.008)], [.018, .022, .002], [.012, .016, .002], (0, 0, -1), (CAB3, CAB)[i % 2], 4)

# ---------------------------------------------------------------- tronco
peca('coat')
corpo = perfil((.72, .33, .25), (.9, .315, .24), (1.0, .285, .22), (1.08, .272, .212), (1.18, .3, .235), (1.29, .325, .245), (1.38, .31, .215), (1.45, .22, .165), (1.5, .115, .105))
torneado(OCRE, [(0, y, 0, *corpo(y), t) for y, t in ((.95, .8), (1.03, .85), (1.08, .9), (1.18, .96), (1.29, 1.02), (1.38, 1.05), (1.45, 1.08), (1.5, 1))], 18, quina=2.25, varia=.09)
def peito(g):
    def f(u, v, d):
        x, y, z = volta(lambda y: tuple(r+g for r in corpo(y)))(u, v, d); return x, y, z+.05*exp(-((abs(u)-.42)/.55)**2-((v-1.27)/.085)**2)
    return f
# Colo e gola aberta em duas abas.
chapa([(-.42, 1.475), (.42, 1.475), (.2, 1.385), (0, 1.345), (-.2, 1.385)], peito(-.004), PELE, None, .006, .012, .006, .1)
torneado(PELE, [(0, 1.43, -.005, .125, .11, .9), (0, 1.5, -.012, .092, .09), (0, 1.55, -.015, .084, .082)], 12)
def gola():
    # Volta alta atrás do pescoço e aba em ponta aberta na frente.
    chapa([(.95, 1.5), (1.75, 1.525), (pi, 1.535), (pi, 1.45), (2.3, 1.43), (1.5, 1.405), (1.05, 1.4)], lambda u, v, d: ((.125+.62*(1.53-v)+d)*sin(u), v+.012*sin(u), -.012+(.12+.52*(1.53-v)+d)*cos(u)), OCRE2, rgb(OCRE2)*1.15, .012, .02, .006, .14, (1.7, 1.46))
    chapa([(.052, 1.462), (.098, 1.502), (.15, 1.478), (.182, 1.405), (.118, 1.352), (.074, 1.39)], lambda u, v, d: (u+d*.25, v+d*.5, float(np.interp(v, (1.35, 1.42, 1.5), (.262, .212, .118)))-1.5*max(0, u-.05)**2*4+d), rgb(OCRE2)*1.06, rgb(OCRE2)*1.2, .01, .024, .006, .08)
espelha(gola)
# Avental: peitoral com barra de latão, laterais e alças.
chapa([(-.5, 1.352), (0, 1.36), (.5, 1.352), (.74, 1.29), (.84, 1.1), (0, 1.08), (-.84, 1.1), (-.74, 1.29)], peito(.012), AVENTAL, None, .012, .02, .012, .15, (0, 1.24))
def lados():
    friso(LATAO, [peito(.03)(u, v, 0) for u, v in ((0, 1.356), (.25, 1.356), (.5, 1.348), (.66, 1.31), (.77, 1.24), (.84, 1.1))], [(sin(u), .1, cos(u)) for u in (0, .25, .5, .7, .84, .9)], .03, .014, False)
    # Alça: sai da argola da frente, passa no ombro e cruza nas costas.
    P = [peito(.03)(.56, 1.375, 0), np.array([.185, 1.44, .15]), np.array([.182, 1.492, .03]), np.array([.165, 1.475, -.1]), np.array([.1, 1.38, -.232]), np.array([0, 1.275, -.275]), np.array([-.13, 1.16, -.262]), np.array([-.2, 1.08, -.235])]
    N = [(.4, .3, 1), (.2, .7, .7), (0, 1, 0), (0, .8, -.6), (0, .3, -1), (0, 0, -1), (-.3, 0, -1), (-.5, 0, -1)]
    P, N = curva(P, 17), curva(N, 17); friso(COURO, P, N, .066, .018, False)
    for i in (3, 5, 9, 14): pino(OURO, P[i]+N[i]/np.linalg.norm(N[i])*.019, N[i], .008)
    argola(OURO, peito(.05)(.55, 1.372, 0), .034, .0095, (.35, .25, 1), 12)
    friso(LATAO, [peito(.034)(.52, y, 0) for y in (1.36, 1.325, 1.29)], [(.3, 0, 1)]*3, .026, .012, False)
espelha(lados)
argola(OURO, (0, 1.275, -.298), .042, .012, (0, 0, -1), 14)
for x0, y0, x1, y1 in ((.08, 1.17, .13, 1.13), (-.16, 1.23, -.1, 1.2)):
    mecha([np.array(peito(.045)(x0/.3, y0, 0)), np.array(peito(.045)(x1/.3, y1, 0))], [.003, .001], [.002, .001], (0, 0, 1), 0x2C1E24, 3)
# Cinto largo com fivela quadrada.
cinta(COURO, 1.0, tuple(r+.012 for r in corpo(1.04)), .095, .03, 20)
for y in (1.008, 1.074): cinta(COURO2, y, tuple(r+.04 for r in corpo(1.04)), .012, .005, 20)
for a in (.62, 1.05, 1.55, 2.1, 2.65, pi): 
    for s in (-1, 1): pino(OURO, volta(lambda y: tuple(r+.043 for r in corpo(1.04)))(s*a, 1.047, 0), (s*sin(a), 0, cos(a)), .0095)
for x, y, a, b in ((0, .056, .068, .014), (0, -.056, .068, .014), (-.056, 0, .014, .06), (.056, 0, .014, .06)): caixa(OURO, (x, 1.047+y, .277), (a, b, .017), .3)
caixa(OURO, (.012, 1.047, .285), (.046, .01, .011))
# Saia do avental em gomos: costas, dois lados e a frente por cima, com ponta e barra de latão.
saia = lambda g: volta(lambda y: (.295+g+(1.0-y)*.22, .23+g+(1.0-y)*.2))
torneado(AVENTAL, [(0, .62, 0, .33, .27, .55), (0, .8, 0, .32, .255, .6), (0, 1.02, 0, .285, .225, .7)], 16)
for s in (-1, 1):
    P = [(s*.62, 1.01), (s*2.3, 1.01), (s*2.36, .56), (s*1.6, .535), (s*.66, .6)]
    chapa(P, saia(.012), AVENTAL2, LATAO, .032, .02, .014, .2)
chapa([(pi-.62, 1.01), (pi+.62, 1.01), (pi+.72, .5), (pi, .385), (pi-.72, .5)], saia(.036), AVENTAL, LATAO, .034, .022, .016, .2)
chapa([(-.62, 1.01), (.62, 1.01), (.74, .53), (0, .385), (-.74, .53)], saia(.04), AVENTAL, LATAO, .034, .022, .018, .2)
# Bolso rebitado.
chapa([(-.36, .865), (.36, .865), (.36, .665), (-.36, .665)], saia(.066), AVENTAL2, COURO2, .014, .016, .01, .16)
for u in (-.31, .31):
    for y in (.845, .69): pino(OURO, saia(.086)(u, y, 0), (sin(u), 0, cos(u)), .009)
# Bolsa no quadril direito dela.
def bolsa(a, r):
    c = np.array(saia(r)(a, .885, 0)); caixa(COURO2, c, (.088, .098, .046), .3, (0, a, 0)); caixa(COURO, c+np.array([.012*sin(a), .052, .012*cos(a)]), (.095, .052, .05), .3, (0, a, 0))
    pino(OURO, c+np.array([sin(a), 0, cos(a)])*.066+np.array([0, .02, 0]), (sin(a), 0, cos(a)), .017)
    for q in (-.05, .05): caixa(COURO, c+np.array([q*cos(a), .115, -q*sin(a)]), (.014, .045, .03), .3, (0, a, 0))
bolsa(-1.02, .075); bolsa(-2.35, .062)
# Tenaz pendurada no quadril esquerdo dela.
c = lambda u, y, d: np.array(saia(.066+d)(u, y, 0))
for s in (-1, 1):
    tubo(FERRO, [c(.92-s*.05, 1.0, .02), c(.92-s*.075, .95, .022), c(.92, .888, .02+.006*s), c(.92+s*.05, .8, .015), c(.92+s*.045, .69, .012), c(.92+s*.03, .645, .012)], [.012, .013, .014, .012, .012, .008], 6, 9)
pino(FERRO2, c(.92, .888, .038), (sin(.92), 0, cos(.92)), .014); argola(COURO2, c(.92, 1.0, .02), .026, .009, (sin(.92), 0, cos(.92)), 8)

# ---------------------------------------------------------------- braços
def braco(s, nome, cotovelo):
    peca(nome, (s*OMBRO, 1.36, 0)); c = s*.03
    A = Argila().capsula((c, -.14, 0), (c, -.31, 0), .095, .098, .03).elipse((c, -.24, .01), (.108, .09, .108), .04)
    A.malha((-.24, -.44, -.2), (.24, .1, .2), .012, 170, PELE)
    # Manga cheia que entra no tronco, e a barra dobrada mais clara.
    M = Argila().elipse((-s*.055, -.015, 0), (.13, .115, .145)).elipse((c, -.085, 0), (.142, .115, .15), .05)
    M.malha((-.26, -.26, -.24), (.26, .16, .24), .013, 210, OCRE2)
    for a, k in ((.2, 1), (1.3, .9), (-.9, 1), (2.3, .9)):
        mecha([(c+.1*sin(a), .0, .115*cos(a)), (c+.142*sin(a), -.075, .152*cos(a)), (c+.135*sin(a+.25), -.15, .145*cos(a+.25))], [.016, .034, .014], [.004, .013, .005], (sin(a), 0, cos(a)), rgb(OCRE)*k*1.08, 5)
    # Barra dobrada em duas voltas, inclinada para fora.
    torto = lambda p: (p[0], p[1]-s*(p[0]-c)*.22, p[2])
    torneado(BARRA, [(c, -.25, 0, .12, .125, .65), (c, -.245, 0, .15, .156, .8), (c, -.205, 0, .172, .178, .98), (c, -.165, 0, .168, .174, .9), (c, -.16, 0, .174, .18, .92), (c, -.13, 0, .166, .172, 1.12), (c, -.112, 0, .14, .146, 1)], 11, varia=.13, m=torto)
    peca(cotovelo, (s*OMBRO, 1.05, 0))
    A = Argila().capsula((c, .02, 0), (c, -.16, .004), .1, .084, .03).elipse((c+s*.012, -.045, .012), (.112, .092, .108), .04)
    def cor(p):
        x, y, z = p; q = PELE*(1.02+.05*(y > 0))
        if s < 0:      # queimadura larga por fora do antebraço direito
            t = (x-c)*s*.8+z*.55+.02*sin(y*70+z*50)
            if t > .05 and -.13 < y+.015*sin(z*60) < .03: q = rgb(0xA8483C) if sin(y*95+z*70+x*40) > -.25 else rgb(0xC06A54)
        return q
    A.malha((-.24, -.3, -.2), (.24, .15, .2), .0085 if s < 0 else .011, 420 if s < 0 else 200, cor)
    if s > 0: # marca de algema: dois aros de pele marcada
        for y, k in ((-.088, .84), (-.066, .9)): cinta(rgb(0xAE5444)*k*1.15, y+.0, (.1015-(.066+y)*-.25, .1005), .013, .004, 14, (c+.004, 0, .006))
    # Luva grossa com punho largo e correia.
    torneado(LUVA, [(c, -.245, 0, .078, .082, .75), (c, -.17, 0, .092, .098), (c, -.125, 0, .108, .114, 1.15), (c, -.112, 0, .108, .114, 1.35), (c, -.112, 0, .09, .095, .6)], 11, varia=.1)
    cinta(rgb(LUVA)*1.5, -.158, (.095, .101), .02, .009, 11, (c, 0, 0)); caixa(LATAO, (c+s*.1, -.148, .02), (.008, .014, .014))
    M = Argila().elipse((c, -.292, -.005), (.066, .072, .076), .03).elipse((c+s*.02, -.27, -.02), (.062, .06, .06), .03)
    M.malha((-.2, -.42, -.13), (.2, -.17, .13), .01, 100, LUVA)
    for i in range(4):
        z = .06-i*.038; r = .0215-.001*abs(i-1.2)
        tubo(rgb(LUVA)*(1.08+.14*(i % 2)), [(c+s*.055, -.275, z), (c+s*.076, -.325, z*1.03), (c+s*.04, -.366, z*1.02), (c-s*.018, -.352, z*.98), (c-s*.028, -.318, z*.95)], [r, r*1.18, r*1.08, r, r*.7], 6, 5)
        caixa(rgb(LUVA)*1.4, (c+s*.079, -.308, z), (.012, .014, .014), .35)
    tubo(rgb(LUVA)*1.25, [(c-s*.03, -.255, .055), (c-s*.05, -.292, .084), (c-s*.018, -.33, .094), (c+s*.022, -.338, .086)], [.027, .03, .026, .014], 6, 5)
def engrossa(nome, k, corte):
    # Luva maior que o braço, como na prancha.
    p = PECAS[nome]['partes']; c = .03*(1 if PECAS[nome]['origem'][0] > 0 else -1)
    for i, (v, f, q) in enumerate(p):
        w = v.copy(); m = 1+(k-1)*np.clip((corte-v[:, 1])/.02, 0, 1); w[:, 0] = c+(w[:, 0]-c)*m; w[:, 2] *= m; w[:, 1] = np.where(v[:, 1] < corte, corte+(v[:, 1]-corte)*(1+(k-1)*.8), v[:, 1]); p[i] = (w, f, q)
braco(1, 'weaponArm', 'swordElbow'); braco(-1, 'freeArm', 'freeElbow')
for q in ('swordElbow', 'freeElbow'): engrossa(q, 1.2, -.11)

# ---------------------------------------------------------------- pernas (o jogo espelha)
l = (QUADRIL-.115)/2; Y = .115+l
peca('leg', (PERNA, Y, 0))
calca = Argila().capsula((-.02, .28, 0), (.01, 0, 0), .14, .15, .04).elipse((.02, -.1, .0), (.195, .15, .205), .07)
def cor_calca(p): a = np.arctan2(p[0], p[2]); return rgb(CALCA)*(1.06+.2*sin(a*7+p[1]*9))
calca.malha((-.26, -.32, -.27), (.28, .46, .27), .014, 260, cor_calca, alisa=1)
for a in (-.7, .1, .9, 1.7, 2.5, -1.9): mecha([(.02+.14*sin(a), .06, .15*cos(a)), (.02+.198*sin(a), -.09, .208*cos(a)), (.02+.15*sin(a), -.215, .155*cos(a))], [.02, .042, .014], [.008, .02, .006], (sin(a), 0, cos(a)), CALCA2, 5)
peca('boot', (PERNA, .115, 0))
torneado(0x2A1C1C, [(.015, -.115, .05, .132, .2, .9), (.015, -.075, .05, .136, .206)], 14, quina=2.6)
torneado(BOTA, [(.015, -.078, .045, .126, .194), (.015, -.02, .045, .124, .186), (.012, .035, .015, .114, .145), (.008, .1, -.012, .11, .116), (.005, .2, -.012, .118, .122)], 12, quina=2.3, varia=.1)
bico = lambda u, v, d: (.015+(.13+d)*sin(u)*(1-.35*max(0, v)/.07), v+d*.5, .05+(.192+d)*cos(u)*(1-max(0, v+.02)*3.2))
chapa([(-1.4, -.074), (1.4, -.074), (1.25, .01), (.5, .055), (0, .066), (-.5, .055), (-1.25, .01)], bico, 0x70503E, None, .012, .014, .012, .24)
cinta(COURO2, .015, (.112, .142), .04, .014, 12, (.012, 0, .015), m=lambda p: (p[0], p[1]+.25*(p[2]-.0)*(-1 if p[2] > 0 else -.2), p[2]))
cinta(COURO2, .085, (.112, .118), .036, .014, 12, (.008, 0, -.01)); caixa(LATAO, (.128, .103, .02), (.01, .018, .018), .3)
torneado(COURO2, [(.005, .155, -.012, .125, .129, .8), (.005, .16, -.012, .137, .141, .95), (.005, .205, -.012, .142, .146, 1.1), (.005, .222, -.012, .132, .136, 1.3), (.005, .222, -.012, .11, .115, .6)], 12, varia=.1)
# O joelho fica escondido na calça: só uma dobra de pano.
peca('knee', (PERNA, Y, 0))
mecha([(-.06, -.03, .17), (.02, -.06, .21), (.11, -.04, .17)], [.012, .026, .008], [.008, .016, .006], (0, .3, 1), CALCA2, 5)

exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'))
