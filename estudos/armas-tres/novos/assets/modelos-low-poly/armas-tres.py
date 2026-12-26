"""Espada e escudo, adagas duplas, cajado e grimório. Blender 4.2.

Formas de docs/referencias/espada-v2.png, adagas-v2.png e grimorio-v2.png.
A mão fica em y = 0 e a lâmina aponta para +y. Comprimentos iguais aos do modelo anterior: o alcance não muda.
"""
import sys
from pathlib import Path
# Ferramentas de armas.py, sem as armas de lá.
exec((Path(__file__).with_name('armas.py')).read_text(encoding='utf8').split('# ================================================================ martelo')[0])

TURQUESA, VIOLETA, SAFIRA = 0x25D9C8, 0xA855FF, 0x2F6BFF
CLARO, ESCURO = 0xE2E7F4, 0x59627F
ANIL, ANIL2, VINHO = 0x3D4A8C, 0x2C356C, 0x6B2342
PAPEL, TINTA = 0xFFE3AE, 0xB06A2B

def gira(faz, fn):
    """Cria as formas de faz() já movidas por fn(x, y, z)."""
    n = len(escultura.atual['partes']); faz()
    p = escultura.atual['partes']
    for i in range(n, len(p)):
        v, f, c = p[i]; p[i] = (np.array([fn(*q) for q in v]), f, c)

def gume(linhas, cor=ACO, fio=CLARO):
    """Lâmina com fio claro, chanfro e face plana. linhas = (y, borda a, borda b, plano a, plano b, meia grossura)."""
    V, F, K = [], [], []; B, C = rgb(cor), rgb(fio)
    for i, (y, a, b, pa, pb, h) in enumerate(linhas):
        q, w = a+(pa-a)*.32, b+(pb-b)*.32
        V += [(x, y, z) for x, z in ((a, 0), (q, h*.45), (pa, h), (pb, h), (w, h*.45), (b, 0), (w, -h*.45), (pb, -h), (pa, -h), (q, -h*.45))]
        if i:
            tons = [C, B*1.1, B*.93, B*.74, C*.9, C*.9, B*.74, B*.93, B*1.1, C]
            for k in range(10):
                j = (k+1) % 10; o = i*10
                F.append((o-10+k, o-10+j, o+j, o+k)); K.append(np.clip(tons[k]*(1+.05*sin(i*2.1+k)), 0, 1))
    F += [tuple(range(9, -1, -1)), tuple(range(len(V)-10, len(V)))]; K += [B*.7, C]; junta(V, F, K)

def espiral(cor, y0, y1, r, voltas, larg, esp=.012, n=9):
    """Tira de couro enrolada em um sentido só."""
    k = int(voltas*n)+1; A = [tau*voltas*i/(k-1) for i in range(k)]; Y = np.linspace(y0, y1, k)
    friso(cor, [(r*cos(a), y, r*sin(a)) for a, y in zip(A, Y)], [(cos(a), 0, sin(a)) for a in A], larg, esp, False)

def placa(cor, P, z, esp=.012):
    """Desenho chato no plano da face, com a borda um pouco mais escura."""
    chapa(P, lambda u, v, d: (u, v, z+d), cor, larg=.004, esp=esp, bojo=0, passo=9)

# ================================================================ espada
peca('espada')
gume([(.17, -.098, .098, -.06, .06, .046), (.27, -.112, .112, -.066, .066, .05), (.3, -.124, .124, -.066, .066, .05), (.94, -.118, .118, -.058, .058, .044),
      (1.04, -.116, .116, -.036, .036, .043), (1.12, -.088, .088, -.004, .004, .042), (1.385, -.002, .002, -.001, .001, .003)])
# Moldura funda do sulco: a luz aparece dentro dela.
def moldura():
    P = [(-.036, .215), (.036, .215), (.033, .85), (0, .975), (-.033, .85)]
    friso(ACO2, [(x, y, .047) for x, y in P], [(0, 0, 1)]*5, .017, .016)
    placa(0x1E3A48, P, .043, .007)
    for a, b in (((-.105, .52), (-.078, .5)), ((.104, .74), (.082, .765)), ((-.098, .9), (-.07, .925)), ((.03, 1.09), (.052, 1.05))): risco(0x98A1BC, [a, b], .036, .007, .012)
dos_dois(moldura)
# Guarda larga, com as pontas mais grossas.
meio = lambda p, a, b: (p, .128+a, b)
bloco(OURO, [(-.21, .036, .062, .02, 1), (0, .044, .074, .024, 1.12), (.21, .036, .062, .02, 1)], meio)
for s in (-1, 1):
    bloco(OURO, [(.185, .042, .068, .02, .65), (.2, .058, .086, .026, 1.25), (.265, .058, .086, .026, 1), (.29, .04, .064, .02, 1.3)], lambda p, a, b, s=s: (s*p, .128+a, b))
torneado(LATAO, [(0, .16, 0, .118, .07, .8), (0, .185, 0, .112, .066, 1.25), (0, .205, 0, .098, .056, 1)], 8)
torneado(COURO2, [(0, -.24, 0, .046, .048), (0, -.06, 0, .054, .056), (0, .1, 0, .05, .052)], 8)
espiral(COURO, -.2, .07, .053, 4.2, .056, .014)
aro(LATAO, .078, .054, .034, .016); aro(LATAO, -.212, .05, .03, .016)
torneado(OURO, [(0, -.225, 0, .05, .05, .7), (0, -.25, 0, .092, .092, 1.2), (0, -.3, 0, .1, .1, 1), (0, -.345, 0, .07, .07, .85), (0, -.362, 0, .03, .03, 1.2)], 8)
peca('espada-sulco_luz')
def sulco():
    placa(TURQUESA, [(-.027, .222), (.027, .222), (.024, .845), (0, .945), (-.024, .845)], .049, .007)
    placa(0x9FFFF2, [(-.007, .25), (.007, .25), (.005, .82), (0, .88), (-.005, .82)], .055, .004)
dos_dois(sulco)

# ================================================================ broquel: frente para +z, raio 0,474
peca('broquel')
domo = lambda x, y: .062+.05*(1-min(1, (x*x+y*y)/.144))
frente = lambda x, y, z: (x, -z, y)
R = .392
def tabuas():
    X = [-.392, -.235, -.08, .078, .24, .392]
    for i, (a, b) in enumerate(zip(X, X[1:])):
        a, b = a+.004, b-.004; t = np.linspace(0, 1, 6); q = lambda x: (max(0, R*R-x*x))**.5
        P = [(a+(b-a)*k, q(a+(b-a)*k)) for k in t][::-1]+[(a+(b-a)*k, -q(a+(b-a)*k)) for k in t]
        P = [p for k, p in enumerate(P) if k == 0 or abs(p[0]-P[k-1][0])+abs(p[1]-P[k-1][1]) > .01]
        chapa(P, lambda u, v, d: (u, v, domo(u, v)-.018+d), [ANIL, ANIL2, 0x46549C, 0x323C78, ANIL][i], larg=.012, esp=.02, bojo=.004, passo=.16)
    # Rachaduras na madeira.
    for L in ([(-.16, .33), (-.14, .25), (-.165, .19)], [(.16, .3), (.15, .2), (.175, .12)], [(-.31, -.1), (-.29, -.17), (-.31, -.22)], [(.0, -.2), (.015, -.28), (-.005, -.35)], [(.31, .02), (.3, -.08)], [(-.02, .37), (-.0, .27), (-.015, .21)]):
        friso(0x12142C, [(x, y, domo(x, y)+.004) for x, y in L], [(0, 0, 1)]*len(L), .011, .005, False)
tabuas()
gira(lambda: torneado(0x4A2C22, [(0, -.045, 0, .33, .33), (0, .03, 0, .44, .44)], 24), frente)
gira(lambda: torneado(OURO, [(0, -.018, 0, .44, .44, .6), (0, .016, 0, .474, .474, .85), (0, .058, 0, .468, .468, 1.25), (0, .084, 0, .43, .43, 1.05), (0, .086, 0, .394, .394, 1.2), (0, .058, 0, .376, .376, .55)], 24), frente)
for i in range(8):
    a = tau*(i+.5)/8; c, s = cos(a), sin(a)
    gira(lambda: torneado(LATAO, [(0, .08, 0, .03, .03, .7), (0, .098, 0, .027, .027, 1), (0, .11, 0, .012, .012, 1.3)], 8), lambda x, y, z: (x+.428*c, -z+.428*s, y))
    # Junta entre as chapas do aro.
    b = tau*i/8; friso(0x7A4A1C, [(r*cos(b), r*sin(b), .087 if r < .44 else .064) for r in (.396, .43, .465)], [(0, 0, 1)]*3, .008, .004, False)
gira(lambda: torneado(OURO, [(0, .07, 0, .176, .176, .6), (0, .13, 0, .17, .17, 1.2), (0, .144, 0, .15, .15, 1.05), (0, .13, 0, .128, .128, .55)], 16), frente)
gira(lambda: torneado(LATAO, [(0, .12, 0, .13, .13, .8), (0, .17, 0, .112, .112, 1), (0, .262, 0, .006, .006, 1.2)], 8, varia=.16), frente)
# Alça de couro atrás.
friso(COURO, [(-.16, 0, -.045), (-.09, 0, -.1), (.09, 0, -.1), (.16, 0, -.045)], [(0, 0, -1)]*4, .07, .016, False)

# ================================================================ adaga: a ponta curva para +x
peca('adaga')
gume([(.16, -.082, .082, -.05, .05, .036), (.27, -.104, .096, -.058, .056, .04), (.42, -.132, .086, -.076, .04, .04), (.57, -.142, .066, -.078, .024, .038),
      (.68, -.104, .078, -.04, .036, .036), (.84, -.03, .108, .024, .062, .03), (.99, .066, .154, .1, .124, .022), (1.13, .213, .217, .2145, .2155, .002)], 0xBDBCD8, 0xEFEAFF)
def fundo():
    # Rebaixo escuro que segura o veio.
    placa(0x3D3263, [(-.032, .2), (.03, .2), (.028, .4), (.012, .56), (.032, .72), (-.03, .62), (-.062, .54), (-.05, .4)], .036, .008)
    for a, b in (((-.118, .47), (-.092, .455)), ((.07, .33), (.05, .35)), ((.04, .86), (.06, .84))): risco(0xA29EC4, [a, b], .03, .006, .012)
dos_dois(fundo)
# Guarda em anel grosso e pomo com cravos.
torneado(OURO, [(0, .085, 0, .1, .07, .6), (0, .098, 0, .172, .1, 1.2), (0, .15, 0, .176, .103, 1), (0, .166, 0, .15, .086, 1.3), (0, .17, 0, .1, .052, .7)], 14)
torneado(COURO2, [(0, -.2, 0, .044, .048), (0, -.04, 0, .05, .054), (0, .1, 0, .046, .05)], 8)
for i in range(6): aro(COURO if i % 2 else 0x6B3E2C, -.145+.042*i, .046+.004*sin(pi*i/5), .037, .012)
torneado(OURO, [(0, -.17, 0, .05, .05, .6), (0, -.182, 0, .076, .076, 1.2), (0, -.248, 0, .08, .08, 1), (0, -.266, 0, .064, .064, 1.3), (0, -.262, 0, .03, .03, .7)], 10)
for i in range(5):
    a = tau*i/5; caixa(LATAO, (.08*cos(a), -.215, .08*sin(a)), (.014, .014, .014), .5)
for s in (-1, 1): caixa(LATAO, (s*.166, .124, 0), (.018, .016, .02), .5)
peca('adaga-veio_luz')
def veio():
    N = lambda n: [(0, 0, 1)]*n
    for P, l in (([(-.012, .2), (.012, .34), (-.004, .5), (.016, .7)], .024), ([(-.012, .3), (-.036, .42), (-.046, .54), (-.004, .64)], .017), ([(-.038, .43), (.004, .46)], .009), ([(.012, .34), (.02, .42), (.006, .52)], .008)):
        friso(VIOLETA, [(x, y, .044) for x, y in P], N(len(P)), l, .008, False)
    friso(0xEFD6FF, [(-.008, .24, .05), (.011, .34, .05), (-.003, .5, .05), (.01, .64, .05)], N(4), .01, .005, False)
dos_dois(veio)

# ================================================================ cajado
peca('cajado')
tubo(MADEIRA, [(0, -.95, 0), (.012, -.5, .008), (-.008, 0, -.006), (.01, .5, .008), (0, 1.24, 0)], [.048, .05, .052, .05, .052], 8, 15, lambda t: .62+.1*sin(t*21))
# Veios da madeira e a tira de couro que sobe até o garfo.
for a in (.4, 2.3, 4.4):
    friso(0x3A1B14, [(.051*cos(a+.35*sin(y*4)), y, .051*sin(a+.35*sin(y*4))) for y in np.linspace(-.8, -.42, 6)], [(cos(a), 0, sin(a))]*6, .009, .006, False)
espiral(COURO, .56, 1.14, .055, 4.6, .072, .014); espiral(COURO2, .59, 1.12, .054, 4.6, .03, .02)
trancado(COURO, -.24, .3, .054, 1.7, .07, .013)
def anel(y, r=.058, a=.09):
    aro(OURO, y, r, a, .018); aro(LATAO, y+a*.62, r, .024, .026); aro(LATAO, y-a*.62, r, .024, .026)
for y in (-.84, -.33, .42): anel(y)
torneado(OURO, [(0, -.86, 0, .055, .055, .7), (0, -.9, 0, .082, .082, 1.2), (0, -.985, 0, .086, .086, 1), (0, -1.09, 0, .004, .004, 1.15)], 8, varia=.14)
torneado(OURO, [(0, 1.13, 0, .062, .062, .7), (0, 1.15, 0, .1, .1, 1.2), (0, 1.2, 0, .1, .1, 1), (0, 1.22, 0, .078, .078, .7), (0, 1.25, 0, .078, .078, 1), (0, 1.27, 0, .122, .122, 1.25), (0, 1.325, 0, .126, .12, 1), (0, 1.37, 0, .07, .066, .8)], 10)
for s in (-1, 1):
    folha([(s*.02, 1.32, 0), (s*.15, 1.4, 0), (s*.285, 1.55, 0), (s*.33, 1.76, 0), (s*.285, 1.95, 0), (s*.165, 2.12, 0)], [.05, .08, .104, .088, .056, .002], [.06, .066, .062, .05, .034, .003], OURO, 13, secao=LOSANGO, luz=.24)
    # Filete claro no lado de dentro e esporão no lado de fora.
    folha([(s*.1, 1.42, 0), (s*.215, 1.57, 0), (s*.25, 1.75, 0), (s*.22, 1.9, 0)], [.006, .02, .018, .002], [.05, .066, .054, .01], LATAO, 9, secao=LOSANGO)
    folha([(s*.3, 1.56, 0), (s*.385, 1.6, 0), (s*.44, 1.68, 0), (s*.455, 1.79, 0)], [.07, .055, .032, .002], [.05, .04, .026, .002], OURO, 7, secao=LOSANGO)
    folha([(s*.34, 1.84, 0), (s*.385, 1.9, 0), (s*.395, 1.98, 0)], [.05, .03, .002], [.034, .024, .002], OURO, 5, secao=LOSANGO)
    for z in (-1, 1): caixa(LATAO, (s*.2, 1.455, z*.064), (.018, .018, .012), .5)
    folha([(s*.03, 1.34, 0), (s*.05, 1.4, 0), (s*.03, 1.46, 0)], [.036, .03, .002], [.04, .03, .003], LATAO, 4, secao=LOSANGO)
peca('safira_luz')
def safira():
    n = 6; anel = lambda y, r, g: [(r*cos(tau*(k+g)/n), y, r*sin(tau*(k+g)/n)*.86) for k in range(n)]
    V = [(0, -.32, 0)]+anel(-.04, .15, 0)+anel(.09, .118, .5)+[(0, .35, 0)]; t = 2*n+1; F, K = [], []
    baixo = [0x1B45C8, 0x4C96FF, 0x14319C, 0x2F6BFF, 0x2559DD, 0x122C8E]; cinto = [0x7FC4FF, 0x2F6BFF, 0xC9ECFF, 0x3C86FF, 0x5BA6FF, 0x1C49D8]; alto = [0xA9E0FF, 0x3C86FF, 0x6DB6FF, 0x1C49D8, 0x8FD0FF, 0x2F6BFF]
    for k in range(n):
        j = (k+1) % n; a, b, c, d = 1+k, 1+j, 1+n+k, 1+n+j
        F += [(0, a, b), (a, b, c), (c, b, d), (c, d, t)]; K += [rgb(baixo[k]), rgb(cinto[k]), rgb(cinto[(k+3) % n]), rgb(alto[k])]
    junta(V, F, K)
safira()

# ================================================================ grimório: capas no chão do livro, face de fora para -y
baixo = lambda u, v, d: (u, -.012-d, -v)
peca('grimorio-capa')
caixa(ANIL2, (.31, -.036, 0), (.285, .026, .392), .3)
chapa([(.045, -.368), (.575, -.368), (.575, .368), (.045, .368)], lambda u, v, d: baixo(u, v, .046+d), ANIL, OURO, .024, .014, .003, 9)
linha = lambda P, l=.011, fecha=False: friso(LATAO, [baixo(u, v, .058) for u, v in P], [(0, -1, 0)]*len(P), l, .01, fecha)
linha([(.1, -.24), (.17, -.31), (.44, -.31), (.51, -.24), (.51, .24), (.44, .31), (.17, .31), (.1, .24)], .012, True)
# Couro rachado em chapas, como na imagem.
for P in ([(.1, .1), (.2, .13), (.27, .3)], [(.5, -.12), (.4, -.16), (.36, -.3)], [(.12, -.14), (.2, -.19), (.21, -.3)]): friso(0x141833, [baixo(u, v, .056) for u, v in P], [(0, -1, 0)]*3, .01, .006, False)
def cantos():
    for y in (-1, 1):
        chapa([(.615, y*.415), (.615, y*.235), (.55, y*.215), (.525, y*.3), (.44, y*.325), (.42, y*.415)], lambda u, v, d: baixo(u, v, .05+d), OURO, larg=.014, esp=.03, bojo=.004, passo=9)
        for u, v in ((.58, .27), (.575, .375), (.465, .375)): gira(lambda: torneado(LATAO, [(0, 0, 0, .021, .021, .8), (0, .014, 0, .015, .015, 1.2)], 8), lambda a, b, c: (a+u, -.092-b, c-y*v))
        # Lado de dentro do canto, dobrado sobre a borda.
        caixa(OURO, (.6, -.04, -y*.32), (.02, .04, .1), .3); caixa(OURO, (.515, -.04, -y*.4), (.1, .04, .02), .3)
        chapa([(-.05, y*.2), (-.05, y*.31), (.1, y*.31), (.15, y*.255), (.1, y*.2)], lambda u, v, d: baixo(u, v, .05+d), OURO, larg=.012, esp=.024, bojo=.003, passo=9)
        gira(lambda: torneado(LATAO, [(0, 0, 0, .019, .019, .8), (0, .013, 0, .013, .013, 1.2)], 8), lambda a, b, c: (a+.075, -.086-b, c-y*.255))
cantos()
peca('grimorio-fecho')
Z = lambda u, v, d: baixo(.33+u, v, .058+d)
chapa([(-.12, -.05), (-.085, -.15), (.085, -.15), (.12, -.05), (.14, .06), (.075, .16), (-.075, .16), (-.14, .06)], Z, LATAO, OURO, .034, .036, .006, 9)
chapa([(-.028, -.105), (.028, -.105), (.018, .0), (.05, .03), (.05, .075), (.022, .105), (-.022, .105), (-.05, .075), (-.05, .03), (-.018, .0)], lambda u, v, d: Z(u, v, .026+d), 0x140C16, larg=.004, esp=.008, bojo=0, passo=9)
peca('grimorio-lombada')
costas = lambda x, y, z: (x, z-.045, -y)
gira(lambda: torneado(VINHO, [(0, -.4, 0, .056, .05, .8), (0, -.13, 0, .06, .054), (0, .13, 0, .06, .054), (0, .4, 0, .056, .05, .9)], 8), costas)
for y in (-.325, -.165, .165, .325): gira(lambda: (aro(OURO, y, .062, .075, .016), aro(LATAO, y, .062, .02, .024)), costas)
# Marcador de cetim que cai na frente do livro.
chapa([(-.055, .02), (.055, .02), (.06, -.31), (0, -.245), (-.06, -.31)], lambda u, v, d: (u, -.05+v+.0, .4+.05*abs(v)+d), 0xC72434, LATAO, .013, .014, .003, .12)
chapa([(0, -.09), (.03, -.135), (0, -.18), (-.03, -.135)], lambda u, v, d: (u, -.05+v, .416+.05*abs(v)+d), LATAO, larg=.006, esp=.012, bojo=.002, passo=9)
for s in (-1, 1):
    peca(f'grimorio-folhas{s}_luz')
    # Folhas empilhadas com a borda da frente em degraus e a de cima curva.
    for i in range(6):
        w = .515-.013*i; r = .355-.004*(i % 3); caixa([0xC98F4C, 0xF3CF8E, 0xDDAA66][i % 3], (s*(.03+w/2), -.004+.0155*i, .003*((i*2) % 3-1)), (w/2, .0076, r), .25)
    lamina(lambda u, v: (s*(.02+.445*u), .086+.022*sin(pi*min(1, u*1.3)), (v-.5)*.69), 5, 2, lambda u, v: rgb(PAPEL)*(.9+.12*u), .006)
    alto = lambda u: .094+.022*sin(pi*min(1, (u-.02)/.445*1.3))
    tinta = lambda P, l=.012, f=False: friso(TINTA, [(s*u, alto(u), w) for u, w in P], [(0, 1, 0)]*len(P), l, .004, f)
    for i in range(7):
        y = .27-.075*i
        if s > 0 or i in (0, 6): tinta([(.09, y), (.24, y), (.41-(i*7 % 3)*.05, y)])
    if s < 0:
        # Círculo de runas na página da esquerda.
        tinta([(.25+.13*cos(a), .025+.13*sin(a)) for a in np.arange(12)*tau/12], .012, True); tinta([(.25+.07*cos(a), .025+.07*sin(a)) for a in np.arange(10)*tau/10], .01, True)
        for a in np.arange(4)*tau/4+.4: tinta([(.25+.07*cos(a), .025+.07*sin(a)), (.25+.13*cos(a), .025+.13*sin(a))], .01)
peca('grimorio-pagina_luz')
onda = lambda u, v: (.47*u, .13*sin(u*2.6)+.016*sin(v*5+u*3)*u, (v-.5)*(.66+.03*u))
lamina(onda, 7, 3, lambda u, v: rgb(0xFFE9BD)*(.9+.12*u), .006)
for lado in (-1, 1):
    def corre(P, l=.012, f=False):
        friso(TINTA, [np.array(onda(u, v))+(-.3*lado*.012, lado*.005, 0) for u, v in P], [(0, lado, 0)]*len(P), l, .003, f)
    for i in range(3): corre([(.2, .14+.09*i), (.5, .14+.09*i), (.8-.1*(i % 2), .14+.09*i)])
    corre([(.52+.24*cos(a), .68+.17*sin(a)) for a in np.arange(10)*tau/10], .012, True); corre([(.52+.13*cos(a), .68+.09*sin(a)) for a in np.arange(9)*tau/9], .009, True)

exporta(Path(__file__).with_suffix('.glb'))
