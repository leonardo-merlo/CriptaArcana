"""Nix, sombra travessa da prancha docs/referencias/nix-v1.png. Blender 4.2.

O rosto é um vazio dentro do capuz. Nomes e pontos de giro seguem docs/guia-blender-personagens.md.
Chifre grande e olho grande no lado direito dela (-x). Olhos, boca e joia saem em peças com final _luz.
"""
import sys
from math import sin, cos, pi, tau, sqrt
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import *
from pele import sup, faixa, piramide, mao, sobre, exporta

OMBRO, CABECA, PERNA, QUADRIL = .262, 1.5, .125, .9
ROXO, ROXO2, ROXO3, NOITE = 0x592A6A, 0x703C88, 0x3C1E4C, 0x08040E
CORPO, CORPO2, COURO, COURO2 = 0x2C2240, 0x3E3058, 0x583E42, 0x745250
BRONZE, LATAO, CHIFRE, ROSA, ROSA2 = 0x9A6834, 0xDCA040, 0x463440, 0xFF2C9C, 0xFF9ADA
V3 = lambda *a: np.array(a, float)

# ---------------------------------------------------------------- cabeça: capuz em bico e vazio por dentro
peca('head', (0, CABECA, 0))
N = 20
def aro(i, k, z, dy=0, q=1.2, topo=1.08):
    a = tau*i/N; s, c = sin(a), cos(a); e = (abs(s)**q+abs(c)**q)**(-1/q)
    y = c*e*(.262*topo if c > 0 else .225); return V3(.262*k*s*e, .215+dy+y*k, z+.045*max(0, c)**3-.05*abs(s)**2*(z > .05))
ANEIS = [(1.0, .2, 0), (1.1, .1, .006), (1.15, -.02, .014), (1.05, -.14, .006), (.78, -.235, -.012), (.36, -.29, -.03)]
def casca(aneis, cor, fecha=True, varia=.1):
    V = [aro(i, k, z, dy) for k, z, dy in aneis for i in range(N)]; F, K = [], []
    for r in range(len(aneis)-1):
        for i in range(N):
            j = (i+1) % N; o = r*N; F.append((o+i, o+j, o+N+j, o+N+i)); K.append(np.clip(rgb(cor)*(1+varia*sin(i*2.4+r*1.7)+.1*(cos(tau*i/N) > .3)), 0, 1))
    return V, F, K
V, F, K = casca(ANEIS, ROXO2); n0 = len(V); V.append(V3(0, .19, -.31))
for i in range(N): F.append((n0-N+i, n0-N+(i+1) % N, n0)); K.append(rgb(ROXO))
DENTRO = [(.9, .188, 0), (.86, .1, 0), (.8, .02, 0)]; V2, F2, K2 = casca(DENTRO, 0x0E0818); o = len(V); V += V2; F += [tuple(x+o for x in f) for f in F2]; K += K2
for i in range(N): F.append((i, (i+1) % N, o+(i+1) % N, o+i)); K.append(rgb(ROXO3))
c_ = len(V); V.append(V3(0, .2, .0))
for i in range(N): F.append((o+2*N+i, o+2*N+(i+1) % N, c_)); K.append(rgb(NOITE))
junta(V, F, K)
borda = [aro(i, .965, .207) for i in range(N)]
friso(BRONZE, borda, [V3(p[0]*.6, (p[1]-.21)*.6, .25) for p in borda], .046, .02)
# Costura do alto do capuz, da testa à nuca.
friso(ROXO3, [aro(0, k, z, dy)+V3(0, .002, 0) for k, z, dy in ANEIS[:5]], [V3(0, 1, -.1*i) for i in range(5)], .02, .01, False)
rosto = Argila().elipse((0, .2, .02), (.195, .205, .13)).elipse((0, .1, .06), (.12, .1, .09), .05)
rosto.dois('capsula', (.02, .27, .13), (.15, .3, .07), .03, .025, k=.03)
# Forro do capuz sem luz, para o vazio não clarear.
peca('head_luz', (0, CABECA, 0)); V, F, K = casca([(.885, .2, 0), (.84, .1, 0), (.78, .02, 0), (.795, .02, 0), (.855, .1, 0), (.897, .2, 0)], 0x0C0616)
for i in range(N): F.append((5*N+i, 5*N+(i+1) % N, (i+1) % N, i)); K.append(rgb(0x0C0616))      # fechado, para a face de dentro olhar para dentro
junta(V, F, K)
rosto.malha((-.26, -.08, -.14), (.26, .46, .2), .011, 320, NOITE, alisa=2); peca('head', (0, CABECA, 0))      # vazio sem luz: o rosto nunca pega brilho
frente = lambda x, y, d=0: V3(x, y, rosto.frente(x, y)+d)
# Chifres: o grande no lado direito dela, com anel dourado.
def chifre(P, R, n, anel, k):
    Q = curva(P, n); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(R)), R)*np.array([1.08 if i % 3 == 1 else .94 if i % 3 == 0 else 1.02 for i in range(n)])
    tubo(CHIFRE, Q, r, 8, n, lambda t: (1.25, .8, 1.05)[round(t*(n-1)) % 3]*(1+.35*t))
    i = anel; e = Q[i+1]-Q[i-1]; e /= np.linalg.norm(e); a = np.cross(e, (0, 0, 1)); a /= np.linalg.norm(a); b = np.cross(e, a); c = Q[i]
    cinta(LATAO, -.02, (k, k), .04, .012, 10, m=lambda p: c+a*p[0]+e*p[1]+b*p[2])
chifre([(-.13, .36, -.03), (-.25, .4, -.045), (-.345, .5, -.06), (-.37, .64, -.06), (-.3, .765, -.05), (-.19, .785, -.035), (-.145, .72, -.02)], [.1, .092, .078, .06, .042, .022, .002], 20, 5, .088)
chifre([(.15, .36, -.04), (.24, .385, -.05), (.305, .45, -.055), (.32, .55, -.05), (.28, .635, -.04)], [.062, .055, .042, .024, .002], 13, 4, .049)

peca('head_luz', (0, CABECA, 0))
def pinta_luz(cima, baixo, cor, d=.008):
    """Fita entre duas linhas, colada no vazio do rosto."""
    n = len(cima); V = [frente(*p, d) for p in cima]+[frente(*p, d) for p in baixo]+[frente(*p, -.01) for p in cima]+[frente(*p, -.01) for p in baixo]; F = []
    for i in range(n-1): F += [(i, i+1, n+i+1, n+i), (3*n+i, 3*n+i+1, 2*n+i+1, 2*n+i), (i, i+1, 2*n+i+1, 2*n+i), (n+i, n+i+1, 3*n+i+1, 3*n+i)]
    F += [(0, n, 3*n, 2*n), (n-1, 2*n-1, 4*n-1, 3*n-1)]; junta(V, F, rgb(cor))
def disco(cx, cy, r, cor, d, n=12, ry=None):
    P = [frente(cx+r*sin(tau*i/n), cy+(ry or r)*cos(tau*i/n), d) for i in range(n)]; Q = [frente(cx+r*.7*sin(tau*i/n), cy+(ry or r)*.7*cos(tau*i/n), d+.006) for i in range(n)]
    B = [p-V3(0, 0, .02) for p in P]; F = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[(2*n+i, 2*n+(i+1) % n, (i+1) % n, i) for i in range(n)]+[tuple(range(n, 2*n)), tuple(range(3*n-1, 2*n-1, -1))]; junta(P+Q+B, F, rgb(cor))
disco(-.088, .235, .069, 0x9A1470, .004); disco(-.088, .235, .06, ROSA, .009); disco(-.1, .249, .026, ROSA2, .017, 8)      # olho grande, arregalado
pinta_luz([(.05, .2), (.075, .238), (.11, .257), (.152, .266)], [(.05, .196), (.078, .188), (.115, .196), (.152, .262)], ROSA); disco(.1, .222, .014, ROSA2, .012, 7)       # olho pequeno, que pisca
pinta_luz([(-.15, .168), (-.108, .117), (-.082, .14), (-.045, .086), (-.012, .122), (.022, .076), (.05, .112), (.082, .09), (.14, .15)],
          [(-.148, .164), (-.103, .083), (-.08, .102), (-.045, .046), (-.012, .086), (.024, .038), (.053, .077), (.09, .062), (.138, .146)], ROSA)

peca('braid', (0, CABECA+.12, -.27))
for x, y, z, l, c in ((0, -.3, -.13, .06, ROXO), (.06, -.2, -.1, .045, ROXO3), (-.055, -.23, -.12, .045, ROXO2)):
    mecha([(x*.6, .02, .02), (x, y*.4, z*.55), (x*1.5, y*.8, z), (x*1.3, y, z*.8)], [l*.6, l, l*.6, .001], [.018, .026, .016, .001], (x*3, .1, -1), c, 5)

# ---------------------------------------------------------------- tronco
peca('coat')
T = Argila().elipse((0, .9, 0), (.145, .11, .11)).elipse((0, 1.05, 0), (.112, .16, .092), .05).elipse((0, 1.26, -.005), (.17, .16, .118), .05).capsula((0, 1.38, -.01), (0, 1.55, -.02), .07, .065, .05)
T.dois('elipse', (.075, 1.3, .07), (.075, .055, .045), .02).dois('capsula', (.04, 1.4, -.01), (.2, 1.4, -.005), .05, .05, k=.04)
T.malha((-.3, .74, -.2), (.3, 1.64, .2), .01, 420, lambda p: rgb(CORPO)*(1+.35*np.clip(p[2]*6, 0, 1)), alisa=2)
v_ = sobre(T)
# Corpete de couro cruzado.
for s in (-1, 1):
    chapa([(s*.03, 1.0), (s*1.1, 1.02), (s*1.25, 1.2), (s*.75, 1.3), (s*.1, 1.17)], lambda u, v, d: v_(u, v, d+.004), COURO, None, .012, .014, .004, .16)
    L = np.linspace(0, 1, 7); friso(COURO2, [v_(s*(.95-1.15*t), 1.32-.3*t, .02) for t in L], [v_.normal(s*(.95-1.15*t), 1.32-.3*t) for t in L], .042, .012, False)
cinta(COURO2, .955, (.147, .11), .05, .018, 14); caixa(LATAO, (0, .98, .134), (.03, .026, .009), .35); caixa(0x2A1A24, (0, .98, .141), (.016, .013, .006), .3)
# Túnica curta em pontas, com barra de bronze, e trapos por baixo.
saia = lambda g: volta(lambda y: (.142+g+(.97-y)*.5, .108+g+(.97-y)*.6))
def pontas():
    chapa([(.06, .965), (.95, .965), (1.15, .79), (.75, .69), (.4, .78)], saia(.012), ROXO, BRONZE, .017, .013, .006, .13)
    chapa([(.85, .965), (1.95, .965), (2.1, .8), (1.6, .7), (1.05, .78)], saia(.004), ROXO, BRONZE, .017, .013, .006, .13)
    chapa([(1.85, .965), (2.95, .965), (3.0, .8), (2.5, .71), (2.0, .79)], saia(.01), ROXO, BRONZE, .017, .013, .006, .13)
espelha(pontas)
for i in range(11):
    a = tau*(i+.5)/11; g = .118+.01*(i % 2); L = .3+.07*sin(i*2.1); P = [((g+.022+(t*L)*.38)*sin(a), .9-L*t, (g-.01+(t*L)*.42)*cos(a)) for t in (0, .4, .75, 1)]
    mecha(P, [.036, .05, .032, .001], [.01, .014, .01, .001], (sin(a), .2, cos(a)), (ROXO3, CORPO2)[i % 2], 4)
# Mantelete em duas camadas com pontas de bronze.
def mant(r0, y0, cai, pont, fase, m):
    def f(u, v):
        a = tau*u; s, c = sin(a), cos(a); b = abs(((u*m+fase) % 1)*2-1); L = cai+pont*b*(1+.5*max(0, -c)); R = r0+v*(.13+.075*abs(s))
        return (R*1.12*s, y0-.02*v-(L+.02*v)*v**2.3, R*.9*c-.018)
    return f
def camada(f, cor, nu, larg):
    lamina(f, nu, 4, lambda u, v: rgb(cor)*(1.05-.2*v+.12*(int(u*nu) % 2)), .013); U = [i/nu for i in range(nu)]; peca('coat')
    friso(BRONZE, [V3(*f(u, 1))+V3(0, .008, 0) for u in U], [V3(f(u, 1)[0], .06, f(u, 1)[2]) for u in U], .028, .013)
peca('coat_cor'); camada(mant(.125, 1.492, .15, .1, .5, 8), 0xD8D8D8, 32, .028); peca('coat')
def gola(u, v):
    a = .35+(tau-.7)*u; b = abs(((u*6) % 1)*2-1); R = .105+.13*v*(1+.62*b**1.5); return (R*1.2*sin(a), 1.475+(.03+.075*b**1.5)*v, R*cos(a)-.015)
lamina(gola, 24, 2, lambda u, v: rgb(ROXO3)*(1.05+.14*(int(u*24) % 2)), .013)
U = np.linspace(0, 1, 25); friso(BRONZE, [V3(*gola(u, 1)) for u in U], [V3(gola(u, 1)[0]*.4, .1, gola(u, 1)[2]*.4) for u in U], .022, .012, False)
f = lambda u, v, d: (u*1.1, 1.37+v*1.1, .222+d+v*-.32)
chapa([(0, .096), (.066, 0), (0, -.096), (-.066, 0)], f, 0x5A3418, LATAO, .021, .024, .003, .3)
peca('coat_luz'); piramide(ROSA, f(0, 0, .016), (0, .28, 1), .043, .03, 4, 0); piramide(ROSA2, f(0, 0, .034), (0, .28, 1), .02, .016, 4, 0)

# ---------------------------------------------------------------- braços finos com faixas
def braco(s, nome, cotovelo):
    peca(nome, (s*OMBRO, 1.426, 0))
    A = Argila().elipse((s*-.02, -.066, 0), (.05, .05, .052)).capsula((0, -.06, 0), (0, -.35, 0), .044, .036, .03).elipse((0, -.17, .008), (.047, .09, .047), .02)
    A.malha((-.12, -.42, -.11), (.12, .1, .11), .0085, 150, CORPO2)
    for y, a in ((-.22, .2), (-.265, -.25)): torneado(COURO2, [(0, y-.016, 0, .043, .044, .8), (0, y, 0, .047, .048), (0, y+.018, 0, .044, .045, 1.15)], 8, a)
    peca(cotovelo, (s*OMBRO, 1.088, 0))
    torneado(CORPO2, [(0, -.26, 0, .026, .028, .8), (0, -.12, 0, .036, .038), (0, .02, 0, .04, .041, 1.1), (0, .04, 0, .03, .03)], 8)
    for i, y in enumerate((-.235, -.19, -.145, -.1, -.055)):      # faixas enroladas
        r = .0335+(y+.235)*.06; torneado(COURO2 if i % 2 else COURO, [(0, y-.02, 0, r, r+.001, .8), (0, y-.012, 0, r+.007, r+.008), (0, y+.02, 0, r+.01, r+.011, 1.1), (0, y+.026, 0, r+.002, r+.003, 1.3)], 9, .3*i, varia=.12)
    h = volta(lambda y: (.052+.1*max(0, y+.03), .054+.1*max(0, y+.03))); q = s*1.2
    chapa([(q-1.2, -.045), (q, -.085), (q+1.2, -.045), (q+.8, .01), (q, .062), (q-.8, .01)], h, COURO2, BRONZE, .011, .012, .008, .3)
    mao(s, CORPO2, 0x5A4478, 1.27, .74, 1.0)
braco(1, 'weaponArm', 'swordElbow'); braco(-1, 'freeArm', 'freeElbow')

# ---------------------------------------------------------------- pernas (o jogo espelha)
l = (QUADRIL-.115)/2
peca('leg', (PERNA, .115+l, 0)); torneado(CORPO, [(0, -l, 0, .042, .046, .8), (0, -.2, -.004, .052, .058), (0, -.02, 0, .056, .06, 1.1), (0, .14, .004, .072, .08, 1.15), (0, .3, 0, .08, .092), (0, l, 0, .076, .088)], 9, varia=.14)
peca('boot', (PERNA, .115, 0))
torneado(0x1E1420, [(0, -.115, .045, .05, .132, .7), (0, -.092, .045, .053, .136)], 11, quina=2.2)
torneado(COURO, [(0, -.094, .042, .05, .128), (0, -.045, .024, .05, .1), (0, .005, 0, .044, .056), (0, .1, -.003, .048, .055), (0, .22, -.006, .06, .067), (0, .27, -.004, .058, .063)], 11, varia=.12)
mecha([(0, -.07, .12), (0, -.072, .19), (0, -.052, .235)], [.034, .024, .002], [.026, .018, .002], (0, 1, 0), COURO2, 4)      # bico fino
for i, y in enumerate((.03, .085, .14, .195)): r = .05+.05*max(0, y-.05); torneado(COURO2, [(0, y-.012, -.002, r, r+.008, .8), (0, y, -.002, r+.006, r+.014), (0, y+.018, -.002, r+.005, r+.013, 1.2)], 10, .25*i, varia=.12)
can = volta(lambda y: (.06, .067)); chapa([(-1.7, .22), (0, .19), (1.7, .22), (2.2, .285), (1.0, .315), (0, .275), (-1.0, .315), (-2.2, .285)], can, COURO2, BRONZE, .013, .014, .008, .2)
peca('knee', (PERNA, .115+l, 0)); chapa([(-1.1, .03), (0, -.075), (1.1, .03), (0, .085)], volta(lambda y: (.06, .066)), COURO2, BRONZE, .012, .013, .014, .3)

# ---------------------------------------------------------------- capa rasgada, com as pontas de fora mais compridas
peca('scarf', (0, 1.42, -.12))
def pano(u, v):
    x = -1+2*u; a = abs(x); b = abs(((u*5+.5) % 1)*2-1); barra = .6+.16*max(0, 1-a*2.6)+.17*a**2+.24*b**2*(.55+.6*a); w = v**1.1
    return (x*(.17+.3*w+.1*a*v*v), -barra*v, -.03-.12*v-.12*v*v*(1-a*.3)+.026*cos(u*21)*v**.7+.1*a*a*(1-v*.5))
lamina(pano, 30, 9, lambda u, v: rgb(ROXO2 if abs(2*u-1) > .62 else ROXO)*(1.18-.42*v+.16*cos(u*21)), .011)

# ---------------------------------------------------------------- fiapos de sombra, que o jogo ondula
for k, (s, y, z, g) in enumerate(((-1, 1.47, -.17, 1.0), (1, 1.52, -.17, .85), (-1, 1.3, -.2, .8))):
    peca(f'fumo{k}', (s*.16, y, z)); P = [V3(s*x*g, h*g, -d*g) for x, h, d in ((0, 0, 0), (.12, -.05, .05), (.24, -.02, .1), (.32, .09, .13), (.31, .2, .15), (.37, .28, .17), (.47, .31, .18))]
    mecha(P, [.012, .04, .056, .05, .034, .02, .001], [.006, .012, .015, .013, .009, .006, .001], (0, .3, 1), ROXO2, 5)

exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'), dict(head=22, coat=26, leg=16))
