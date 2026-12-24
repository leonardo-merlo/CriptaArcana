"""Peças da Cisterna dos Afogados, Blender 4.2. Referência: cisterna-mare-baixa-v2.png.
blender -b --factory-startup -P cisterna.py [-- fotos pasta]
Coordenadas do jogo: x lado, y altura, z frente. Cada peça nasce na origem, com a base em y = 0 e a frente em +z.
"""
import sys
from pathlib import Path
import bpy
import numpy as np
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent/'criaturas'))
from escultura import A, Bicho, fotografa, folha, rgb, uni

sorte = np.random.default_rng(11)
PEDRA, PEDRA2, FUNDO = rgb(0x66756f), rgb(0x7d8c84), rgb(0x27332f)
MUSGO, MUSGO2, MUSGO3 = rgb(0x5f7a2c), rgb(0x7f9a35), rgb(0x3f5a2a)
COBRE, PATINA, PATINA2, FLANGE = rgb(0x8a5636), rgb(0x3f8573), rgb(0x5aa08a), rgb(0x9c6644)
FERRUGEM, VERMELHO, VERMELHO2 = rgb(0x6b4430), rgb(0xa92f2c), rgb(0xd0453a)
MADEIRA, MADEIRA2, MADEIRA3 = rgb(0x6d4a33), rgb(0x85603f), rgb(0x4a3225)
CORDA, OSSO, RAIZ, RAIZ2 = rgb(0xa68a58), rgb(0xb9b08e), rgb(0x5b4433), rgb(0x765a41)
CEU, CEU2, CAULE = rgb(0x4ff0d2), rgb(0xa8fff0), rgb(0xbfd8c8)
TAU = 2*np.pi

pecas = {}
def peca(nome): pecas[nome] = b = Bicho({'r': (None, 0, 0, 0)}, {'r': 1}); return b
def roda(p, e, a):
    e = uni(e); p = np.asarray(p, float); return p*np.cos(a)+np.cross(e, p)*np.sin(a)+np.outer(p@e, e)*(1-np.cos(a))
def bloco(b, c, lado, cor, eixos=np.eye(3), ch=.07, treme=.035):
    """Pedra lavrada com quinas chanfradas e irregulares. eixos: linhas x, y, z da pedra."""
    w, h, d = np.array(lado)/2; q = min(ch, w*.4, h*.4, d*.4); v = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                j = sorte.normal(0, treme, 3)
                v += [A(sx*w, sy*(h-q), sz*(d-q))+j, A(sx*(w-q), sy*h, sz*(d-q))+j, A(sx*(w-q), sy*(h-q), sz*d)+j]
    v = np.array(v); i = lambda x, y, z, k: (x*4+y*2+z)*3+k; f = []
    for s in (0, 1):
        f += [[i(s,0,0,0), i(s,1,0,0), i(s,1,1,0), i(s,0,1,0)], [i(0,s,0,1), i(1,s,0,1), i(1,s,1,1), i(0,s,1,1)], [i(0,0,s,2), i(1,0,s,2), i(1,1,s,2), i(0,1,s,2)]]
        for t in (0, 1):
            f += [[i(s,t,0,0), i(s,t,1,0), i(s,t,1,1), i(s,t,0,1)], [i(s,0,t,0), i(s,1,t,0), i(s,1,t,2), i(s,0,t,2)], [i(0,s,t,1), i(1,s,t,1), i(1,s,t,2), i(0,s,t,2)]]
            f += [[i(s,t,u,0), i(s,t,u,1), i(s,t,u,2)] for u in (0, 1)]
    cor = np.asarray(cor)*sorte.uniform(.86, 1.1)
    b._voltado(v@np.asarray(eixos)+A(*c), f, cor, 'r')
def anel(b, c, u, w, r, larg, esp, n, cor, de=0, ate=TAU, musgo=0, chave=False):
    """Aduelas em volta de um centro. u e w: eixos do plano. esp: profundidade."""
    u, w = uni(u), uni(w); k = np.cross(u, w)
    for i in range(n):
        a = de+(ate-de)*(i+.5)/n; fora = u*np.cos(a)+w*np.sin(a); tg = -u*np.sin(a)+w*np.cos(a); meio = chave and i == n//2; L = (ate-de)*(r+larg/2)/n-.05
        verde = musgo and sorte.random() < musgo*max(0, fora[1]+.3)
        cc = PEDRA*.6+MUSGO3*.4 if verde else [PEDRA, PEDRA2][i % 3 == 0]
        bloco(b, A(*c)+fora*(r+larg/2+(.12 if meio else 0)), (L, larg+(.24 if meio else sorte.uniform(-.06, .06)), esp+(.2 if meio else sorte.uniform(-.08, .08))), cc, (tg, fora, k), .09)
def musgo(b, x, y, z, larg, comp, n, lado=(1, 0, 0), frente=(0, 0, 1)):
    """Cortina de musgo que escorre de uma quina."""
    l, fr = uni(lado), uni(frente)
    for i in range(n):
        p = A(x, y, z)+l*(larg*((i+.5)/n-.5)+sorte.normal(0, .03)); L = comp*sorte.uniform(.35, 1)*(1-.5*abs((i+.5)/n*2-1)); w = larg/n*sorte.uniform(.7, 1.1); c = [MUSGO, MUSGO2, MUSGO3][i % 3]
        v = [p-l*w-fr*.2+A(0, .05, 0), p+l*w-fr*.2+A(0, .05, 0), p+l*w+fr*.07, p-l*w+fr*.07, p+l*w*.7+fr*.1-A(0, L*.55, 0), p-l*w*.6+fr*.1-A(0, L*.5, 0), p+fr*.05-A(0, L, 0), p-A(0, L*.4, 0)-fr*.05]
        b.poe(np.array(v), [(0, 3, 2, 1), (3, 5, 4, 2), (5, 6, 4)], [c*1.15, c, c*.72], 'r')
def tufo_musgo(b, c, r, cor=MUSGO): b.esfera(c, (r, r, r*.45), cor, 'r', 7, frente=(0, 1, 0))

# ---------- Túnel do fundo ----------
b = peca('tunel'); R0, Y0 = 2.7, 1.55
anel(b, (0, Y0, .1), (1, 0, 0), (0, 1, 0), R0, 1.0, 1.7, 15, PEDRA, 0, np.pi, .55, True)
anel(b, (0, Y0, .72), (1, 0, 0), (0, 1, 0), R0+.78, .3, .8, 19, PEDRA, 0, np.pi, .4)
for s in (-1, 1):
    for k in range(2): bloco(b, (s*(R0+.52), .4+k*.77, .1), (1.12, .74, 1.8), PEDRA2 if k else PEDRA)
    bloco(b, (s*(R0+.55), Y0+.02, .15), (1.4, .24, 2.0), PEDRA2)
for k in range(7):                       # revestimento que some no escuro
    z = -1.0-k*.95; esc = .62*.74**k; n = 13; r = R0-.02*k
    for i in range(n):
        a = np.pi*(i+.5)/n; o = A(np.cos(a), np.sin(a), 0); t = A(-np.sin(a), np.cos(a), 0)
        bloco(b, A(0, Y0, z)+o*(r+.2), (np.pi*r/n+.02, .4, .9), (PEDRA*.75+rgb(0x2c8a78)*.35)*esc, (t, o, A(0, 0, 1)), .06, .02)
    for s in (-1, 1):
        for y in (.35, 1.1): bloco(b, (s*(r+.2), y, z), (.4, .74, .9), (PEDRA*.7+rgb(0x35c0a0)*.35)*esc, ch=.06, treme=.02)
b.poe([(-3, -.2, -7.4), (3, -.2, -7.4), (3, 4.8, -7.4), (-3, 4.8, -7.4)], [(0, 1, 2, 3)], rgb(0x03090a), 'r')
musgo(b, 0, Y0+R0+.5, 1.13, 1.7, 1.35, 7); musgo(b, -2.3, Y0+2.55, 1.1, 1.1, .8, 5); musgo(b, 2.5, Y0+2.3, 1.1, .9, .7, 4)
for s in (-1, 1): musgo(b, s*3.3, Y0-.05, 1.18, 1.0, .9, 5)

# ---------- Boca redonda com grade ----------
b = peca('boca'); C = A(0, 2.45, 0)
anel(b, C, (1, 0, 0), (0, 1, 0), 1.02, .46, 1.0, 14, PEDRA, 0, TAU, .5)
b.poe([C+A(1.2*np.cos(a), 1.2*np.sin(a), -.42) for a in np.linspace(0, TAU, 12, False)], [tuple(range(12))], rgb(0x050b0b), 'r')
for i in range(-2, 3):
    x = i*.36; h = np.sqrt(1.06-x*x); b.tubo([C+A(x, -h, .02), C+A(x, 0, .05), C+A(x, h, .02)], [.065, .075, .065], [FERRUGEM*.8, FERRUGEM*1.15, FERRUGEM], 'r', 6)
b.tubo([C+A(-.98, .34, .08), C+A(.98, .34, .08)], [.06, .06], FERRUGEM*1.1, 'r', 6)
bloco(b, C+A(0, -1.1, .42), (1.7, .2, .6), PEDRA2)
musgo(b, 0, C[1]+1.42, .5, 1.5, .5, 6); musgo(b, -1.0, C[1]-.95, .52, .5, .8, 3); musgo(b, 1.02, C[1]-.95, .52, .5, .9, 3)

# ---------- Canos do canto, com registro ----------
def cano(b, pts, r, n=12, flanges=(), cobre=.5):
    """Cano com placas de pátina: a cor muda por anel e a flange leva parafusos."""
    P = np.array(pts, float); fino = [P[0]]
    for i in range(1, len(P)-1):       # cotovelos arredondados
        a, c = uni(P[i-1]-P[i]), uni(P[i+1]-P[i]); q = min(r*1.7, np.linalg.norm(P[i-1]-P[i])*.48, np.linalg.norm(P[i+1]-P[i])*.48)
        for t in np.linspace(0, 1, 5): fino.append(P[i]+a*q*(1-t)**2+c*q*t**2)
    fino.append(P[-1]); m = [fino[0]]
    for q in fino[1:]:
        k = max(1, int(np.linalg.norm(q-m[-1])/.55)); o = m[-1]; m += [o+(q-o)*(j+1)/k for j in range(k)]
    m = np.array(m); cor = []
    for i in range(len(m)): t = sorte.random(); cor.append(COBRE*sorte.uniform(.8, 1.15) if t < cobre else PATINA*sorte.uniform(.8, 1.1) if t < .85 else PATINA2)
    b.tubo(m, [r]*len(m), np.array(cor), 'r', n)
    for i in flanges:
        i = i if i >= 0 else len(m)+i; t = uni(m[min(i+1, len(m)-1)]-m[max(i-1, 0)]); p = m[i]
        for d, k in ((-.13, 1.3), (.13, 1.3)): b.tubo([p+t*(d-.09), p+t*(d+.09)], [r*k, r*k], FLANGE*(1.05 if d > 0 else .85), 'r', n)
        l = uni(np.cross(t, (0, 1, 0) if abs(t[1]) < .9 else (1, 0, 0))); u = np.cross(t, l)
        for j in range(8): a = TAU*j/8; b.esfera(p+(l*np.cos(a)+u*np.sin(a))*r*1.17+t*.25, .055, FLANGE*1.35, 'r', 5, frente=t)
b = peca('canos')                        # canto noroeste: x cresce para o centro da sala
cano(b, [(-1.0, 0, 2.6), (-1.0, 3.3, 2.6), (1.7, 4.6, -.5)], .56, 12, (2, 5, -3))
cano(b, [(-.55, 1.85, 2.1), (2.4, 2.2, -.55), (2.4, 5.6, -.75)], .33, 10, (1, 4, -4))
bloco(b, (-1.0, .12, 2.6), (1.6, .3, 1.6), PEDRA2)
b = peca('registro')                     # roda vermelha, gira no eixo z
for i in range(14):
    a, c = TAU*i/14, TAU*(i+1)/14; b.tubo([(.6*np.cos(a), .6*np.sin(a), .1), (.6*np.cos(c), .6*np.sin(c), .1)], [.085, .085], VERMELHO2 if i % 3 == 0 else VERMELHO, 'r', 6, fecha=False)
for i in range(5): a = TAU*i/5+.3; b.tubo([(0, 0, .02), (.57*np.cos(a), .57*np.sin(a), .1)], [.07, .05], VERMELHO*.85, 'r', 6)
b.esfera((0, 0, .06), (.16, .16, .14), FLANGE*1.2, 'r', 8); b.tubo([(0, 0, -.5), (0, 0, 0)], [.09, .09], FERRUGEM, 'r', 6)

# ---------- Barco ----------
b = peca('barco'); est = np.linspace(-1, 1, 11)
def casco(t, k):                         # t: proa a popa, k: 0 quilha, 1 borda
    w = (1-abs(t)**2.8*(1 if t > 0 else .97))*.92; y0 = .06+.5*abs(t)**3; y1 = .72+.38*abs(t)**2.4
    return np.array([w*np.sin(k*np.pi/2)**.8, y0+(y1-y0)*(1-np.cos(k*np.pi/2))**.9 if k > 0 else y0, t*2.15])
TAB = 5
for s in (-1, 1):
    for j in range(TAB):
        cor = [MADEIRA, MADEIRA2, rgb(0x7c3a2c), MADEIRA2, MADEIRA][j]; v = []
        for t in est:
            p, q = casco(t, j/TAB), casco(t, (j+1)/TAB); o = uni(A((q-p)[1], -(q-p)[0]-.01, 0)) if q[0] > .02 else A(1, 0, 0); j0 = .03
            for a in (p+o*j0, q+o*(j0+.035), q-o*.05, p-o*.05): v.append(a*A(s, 1, 1))
        v = np.array(v); m = len(est); f, cs = [], []
        for i in range(m-1):
            for k in range(4): q = [i*4+k, i*4+(k+1) % 4, (i+1)*4+(k+1) % 4, (i+1)*4+k]; f.append(q if s > 0 else q[::-1]); cs.append(cor*sorte.uniform(.8, 1.12)*(1 if k == 0 else .6))
        n0 = np.cross(v[f[0][1]]-v[f[0][0]], v[f[0][2]]-v[f[0][0]])
        if n0@A(s, -.3, 0) < 0: f = [q[::-1] for q in f]
        b.poe(v, f, np.array(cs), 'r')
    b.tubo([casco(t, 1)*A(s, 1, 1)+A(0, .05, 0) for t in est], [.075]*11, MADEIRA2*1.12, 'r', 6)
b.tubo([casco(t, 0)-A(0, .04, 0) for t in est], [.08]*11, MADEIRA3, 'r', 6)
for t in (-.62, -.3, .02, .34, .66):
    w = casco(t, .82); pts = [casco(t, k)*A(s, 1, 1)+A(-s*.08, .05, 0) for s, k in ((-1, .95), (-1, .6), (-1, .25), (1, .25), (1, .6), (1, .95))]; b.tubo(pts, [.05]*6, MADEIRA3*1.1, 'r', 5)
for t in (-.48, .1, .6): w = casco(t, .75)[0]*2; bloco(b, (0, casco(t, .75)[1]+.12, t*2.15), (w, .09, .42), MADEIRA2*1.1, ch=.02, treme=.015)
b.tubo([(0, .55, 2.0), (0, 1.35, 2.3)], [.09, .06], MADEIRA3, 'r', 6)
def rede(b, orig, u, w, nu, nw, cai):    # malha de cordas grossas jogada na borda
    P = np.array([[A(*orig)+A(*u)*i/nu+A(*w)*j/nw+A(*cai(i/nu, j/nw))+sorte.normal(0, .025, 3) for j in range(nw+1)] for i in range(nu+1)])
    for i in range(nu+1): b.tubo(P[i], [.03]*(nw+1), CORDA*sorte.uniform(.75, 1.05), 'r', 4, fecha=False)
    for j in range(nw+1): b.tubo(P[:, j], [.03]*(nu+1), CORDA*sorte.uniform(.7, .95), 'r', 4, fecha=False, cima=(0, .1, 1))
rede(b, (.35, .98, .1), (0, 0, 1.3), (1.0, 0, 0), 6, 7, lambda i, j: (-.35*max(0, j-.55), .06-max(0, j-.5)*1.9, .12*np.sin(j*5)))
b.esfera((1.25, .24, 1.75), (.26, .26, .34), rgb(0xb9783f), 'r', 8, frente=(1, .1, .5)); b.tubo([(1.12, .24, 1.68), (1.38, .25, 1.82)], [.275, .275], rgb(0xe3d6b4), 'r', 8)

# ---------- Barris e corda ----------
b = peca('barris')
def barril(o, k, tomba=0):
    v = []; o = A(*o); n = 10
    for y, r in ((0, .43), (.28, .53), (.6, .56), (.92, .53), (1.2, .43)): v += [o+k*A(r*np.cos(TAU*j/n), y, r*np.sin(TAU*j/n)) for j in range(n)]
    f = [(i*n+j, (i+1)*n+j, (i+1)*n+(j+1) % n, i*n+(j+1) % n) for i in range(4) for j in range(n)]; c = [(MADEIRA2 if j % 2 else MADEIRA)*(.85+.08*i) for i in range(4) for j in range(n)]
    b.poe(np.array(v), f, np.array(c), 'r')
    b.tubo([o+A(0, 1.05*k, 0), o+A(0, 1.12*k, 0)], [.42*k, .42*k], MADEIRA3*1.25, 'r', 10, cima=(0, 0, 1)); b.tubo([o+A(0, 1.12*k, 0), o+A(0, 1.21*k, 0)], [.455*k, .445*k], MADEIRA2, 'r', 10, cima=(0, 0, 1), fecha=False)
    for i in range(3): bloco(b, o+A((i-1)*.25*k, 1.13*k, 0), (.23*k, .05, .74*k*(1 if i == 1 else .82)), MADEIRA2*1.05, ch=.015, treme=.008)
    for y in (.2, .92): b.tubo([o+A(0, y*k, 0), o+A(0, (y+.12)*k, 0)], [.545*k, .555*k] if y < .5 else [.555*k, .535*k], rgb(0x5a4a44), 'r', 10, cima=(0, 0, 1))
barril((-.65, 0, .35), .95); barril((.6, 0, .45), 1.0); barril((.05, 0, -.65), 1.08)
for k in range(4):
    r = .62-.05*k; p = [(1.85+r*np.cos(a)*1.05, .07+.085*k, .95+r*np.sin(a)*.85) for a in np.linspace(0, TAU, 13)]; b.tubo(p, [.075]*13, CORDA*(.8+.1*k), 'r', 5, fecha=False)
b.tubo([(2.4, .07, .95), (2.75, .07, 1.3), (2.5, .07, 1.75), (2.0, .07, 1.7)], [.07]*4, CORDA*.9, 'r', 5)

# ---------- Cogumelos ----------
b = peca('cogumelos')
def cogu(x, z, h, r, torto=0):
    b.tubo([(x, 0, z), (x+torto*.4, h*.5, z), (x+torto, h, z)], [r*.3, r*.2, r*.17], np.array([CAULE*.6, CAULE*.9, CAULE]), 'r', 7)
    n = 10; v = []; o = A(x+torto, h, z)
    for y, q in ((-.1, .55), (-.16, .98), (.06, 1.0), (.36, .72), (.55, .3)): v += [o+r*A(q*np.cos(TAU*j/n), y, q*np.sin(TAU*j/n)) for j in range(n)]
    f = [(i*n+j, (i+1)*n+j, (i+1)*n+(j+1) % n, i*n+(j+1) % n) for i in range(4) for j in range(n)]+[tuple(range(4*n, 5*n))[::-1]]
    c = [[rgb(0x1d8f86), rgb(0x27b5a6), rgb(0x3fdcc2), rgb(0x7ff5e0)][i] for i in range(4) for j in range(n)]+[CEU2]; b.poe(np.array(v), f, np.array(c), 'r', True)
cogu(0, 0, 1.05, .56, .06); cogu(.72, .28, .62, .36, .05); cogu(-.55, .4, .5, .32, -.05); cogu(.3, .72, .32, .22)
for x, z, r in ((-.75, -.25, .32), (.55, -.35, .38), (-.2, .8, .2), (1.05, .05, .22)): bloco(b, (x, r*.45, z), (r*2, r*1.2, r*1.6), PEDRA*.85, (uni((1, .1, .3)), uni((-.1, 1, 0)), uni((-.3, 0, 1))), .1, .05)
tufo_musgo(b, (-.1, .03, .1), .7, MUSGO3)

# ---------- Raízes que descem da parede ----------
def raizes(nome, semente, larg):
    global sorte; sorte = np.random.default_rng(semente); b = peca(nome)
    def ramo(p, d, r, L, nivel):
        pts, rs = [np.array(p, float)], [r]; passo = .42
        for i in range(int(L/passo)):
            d = uni(d+sorte.normal(0, .24, 3)*A(1.2, .7, .25)+A(0, -.12, 0)); q = pts[-1]+d*passo; q[2] = max(.06+r, min(q[2], .34)); pts.append(q); rs.append(max(.025, r*(1-(i+1)*passo/L*.85)))
            if nivel < 2 and sorte.random() < .42: ramo(q, uni(d+A(sorte.choice((-1, 1))*.9, -.1, 0)), rs[-1]*.68, (L-(i+1)*passo)*.75, nivel+1)
        if len(pts) > 1: b.tubo(pts, rs, np.array([(RAIZ if i % 2 else RAIZ2)*sorte.uniform(.8, 1.1) for i in range(len(pts))]), "r", 6)
    b.tubo([(-larg*.6, 5.1, -.7), (-.2, 5.3, -.2), (.5, 4.9, .2), (.4, 4.2, .28)], [.34, .32, .28, .2], np.array([RAIZ, RAIZ2, RAIZ, RAIZ2]), 'r', 8)
    for i in range(5): ramo((-larg*.45+i*larg*.24, 5.0-.1*i % .3, .15), A((i-2)*.16, -1, 0), .15+.05*(i % 2), 2.6+sorte.random()*1.7, 0)
    musgo(b, 0, 5.05, .3, larg*.8, .8, 6)
raizes('raizA', 5, 2.2); raizes('raizB', 23, 1.8); sorte = np.random.default_rng(31)

# ---------- Miudezas ----------
b = peca('musgo'); musgo(b, 0, .02, 0, 1.7, 1.0, 9); [tufo_musgo(b, (x, 0, -.25), .28, c) for x, c in ((-.5, MUSGO), (.1, MUSGO2), (.55, MUSGO3))]
b = peca('cracas')
for x, y, r in ((0, 0, .2), (.3, .12, .15), (-.27, .15, .16), (.08, .32, .17), (-.1, -.28, .14), (.32, -.2, .12), (-.38, -.12, .1)):
    b.tubo([(x, y, 0), (x, y, r*.9)], [r, r*.62], np.array([OSSO*.7, OSSO]), 'r', 7); b.tubo([(x, y, r*.9), (x, y, r*.93)], [r*.42, r*.4], rgb(0x1d211d), 'r', 7)
b = peca('argola'); bloco(b, (0, .3, .02), (.36, .36, .16), FERRUGEM*.8, ch=.05, treme=.01); b.elo((0, 0, .14), (1, 0, 0), (0, 1, 0), .27, .3, .055, FERRUGEM*1.3, 'r', 12, 5)
b = peca('nenufar')
for x, z, r in ((0, 0, .27), (.42, .16, .19), (.1, .4, .16)):
    a = np.linspace(.35, TAU-.1, 9)+x*3; v = [A(x, .03, z)]+[A(x+r*np.cos(q), .015, z+r*np.sin(q)) for q in a]; b.poe(np.array(v), [(0, i+1, i) for i in range(1, 9)], np.array([MUSGO2*(1+.12*(i % 2)) for i in range(8)]), 'r')


# ---------- Peças das outras cinco salas (outras-salas-v2.png). Saem em esgotos-salas.glb ----------
da_cisterna = list(pecas); sorte = np.random.default_rng(47)
LUZ, LUZ2, VELA = rgb(0x58ead0), rgb(0xb4fff0), rgb(0xd8cba0)
def giro(b, aneis, n, cor, prega=0, topo=True):
    """Volume por anéis (y, rx, rz, x, z). prega: dobras verticais do pano."""
    v = []
    for y, rx, rz, x, z in aneis:
        for j in range(n): a = TAU*j/n; k = 1+prega*(1 if j % 2 else -1); v.append((x+rx*k*np.sin(a), y, z+rz*k*np.cos(a)))
    m = len(aneis); f = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(m-1) for j in range(n)]
    c = [cor(i/(m-1), j) if callable(cor) else np.asarray(cor)*sorte.uniform(.9, 1.08) for i in range(m-1) for j in range(n)]
    if topo: f.append(tuple((m-1)*n+j for j in range(n))); c.append(c[-1])
    b.poe(np.array(v), f, np.array(c), 'r')
def disco(b, c, r, cor, luz=True, n=14): b.poe([A(*c)+A(r*np.cos(a), r*np.sin(a), 0) for a in np.linspace(0, TAU, n, False)], [tuple(range(n))], cor, 'r', luz)

b = peca('coluna')
for y, l, h in ((.2, 1.7, .4), (.55, 1.4, .3)): bloco(b, (0, y, 0), (l, h, l), PEDRA2)
for k in range(4): giro(b, [(.7+k*.86, .52, .52, 0, 0), (.74+k*.86, .56, .56, 0, 0), (1.5+k*.86, .56, .56, 0, 0), (1.55+k*.86, .52, .52, 0, 0)], 12, [PEDRA, PEDRA2][k % 2]*(1 if k else .85), .03)
for y, l, h in ((4.3, 1.35, .3), (4.62, 1.75, .38)): bloco(b, (0, y, 0), (l, h, l), PEDRA2)
musgo(b, .1, 4.5, .85, 1.2, 1.1, 5)

b = peca('ponte')                        # comprida em z, piso rente ao chão
for i in range(3):
    for j in range(8): bloco(b, ((i-1)*.86, -.08+sorte.uniform(-.012, .012), (j-3.5)*.78), (.84, .3, .76), PEDRA2*sorte.uniform(.9, 1.05), ch=.05, treme=.012)
for s in (-1, 1):
    bloco(b, (s*1.42, -.02, 0), (.3, .5, 6.1), PEDRA, ch=.06)
    for z in (-3.1, 3.1): bloco(b, (s*1.5, .5, z), (.72, 1.0, .72), PEDRA2); bloco(b, (s*1.5, 1.08, z), (.92, .24, .92), PEDRA2*1.1); bloco(b, (s*1.5, 1.25, z), (.4, .16, .4), PEDRA)

b = peca('ralo')                         # boca de esgoto em meia-lua, com grade
anel(b, (0, .35, 0), (1, 0, 0), (0, 1, 0), 1.55, .55, .9, 11, PEDRA2, 0, np.pi, .5, True)
for s in (-1, 1): bloco(b, (s*1.85, .15, 0), (.62, .6, .95), PEDRA)
b.poe([(-1.7, 0, -.4), (1.7, 0, -.4)]+[(1.7*np.cos(a), .35+1.7*np.sin(a), -.4) for a in np.linspace(0, np.pi, 9)], [tuple(range(11))], rgb(0x082420), 'r')
for i in range(-3, 4): x = i*.42; h = .35+np.sqrt(max(.05, 1.55**2-x*x)); b.tubo([(x, 0, .05), (x, h, .05)], [.07, .06], FERRUGEM*sorte.uniform(.85, 1.2), 'r', 6)
b.tubo([(-1.45, .95, .1), (1.45, .95, .1)], [.06, .06], FERRUGEM*1.1, 'r', 6); musgo(b, 0, 2.55, .45, 1.8, .55, 6)

b = peca('cano_alto'); cano(b, [(0, 0, .55), (0, 4.4, .55), (3.2, 5.2, .1), (4.4, 5.2, -.4)], .62, 12, (2, 5, -3), .82); bloco(b, (0, .14, .55), (1.75, .34, 1.7), PEDRA2)
b = peca('cano_s'); cano(b, [(0, 0, .6), (0, 2.6, .6), (-2.2, 3.5, .3), (-2.2, 6.2, .1)], .6, 12, (2, 4, -3), .82); bloco(b, (0, .16, .6), (1.8, .4, 1.6), PEDRA2)

b = peca('claraboia'); C = A(0, 0, 0)    # janela redonda por onde entra a luz
anel(b, C, (1, 0, 0), (0, 1, 0), 1.35, .5, 1.0, 16, PEDRA2, 0, TAU, .4); disco(b, (0, 0, -.12), 1.42, LUZ2)
for i in range(-3, 4): x = i*.38; h = np.sqrt(1.36**2-x*x); b.tubo([(x, -h, .08), (x, h, .08)], [.055, .055], FERRUGEM*.8, 'r', 6)
for y in (-.45, .45): w = np.sqrt(1.36**2-y*y); b.tubo([(-w, y, .13), (w, y, .13)], [.055, .055], FERRUGEM*.95, 'r', 6)
b = peca('janela_quadrada')
for s in (-1, 1): bloco(b, (s*1.2, 0, 0), (.45, 2.2, .9), PEDRA2); bloco(b, (0, s*1.1, 0), (2.9, .4, 1.0), PEDRA2*1.05)
b.poe([(-1, -.95, -.1), (1, -.95, -.1), (1, .95, -.1), (-1, .95, -.1)], [(0, 1, 2, 3)], LUZ2*A(1, 1, .92), 'r', True)
for i in range(-2, 3): b.tubo([(i*.36, -.95, .1), (i*.36, .95, .1)], [.05, .05], FERRUGEM*.75, 'r', 6)
for y in (-.4, .3): b.tubo([(-1, y, .14), (1, y, .14)], [.05, .05], FERRUGEM*.9, 'r', 6)
b = peca('janela')                       # ogiva da capela
def ogiva(k, y0, h): return [A(-.62*k, y0, 0), A(.62*k, y0, 0)]+[A(.62*k*(1-t**1.8), h+1.05*k*np.sin(t*np.pi/2), 0) for t in np.linspace(0, 1, 5)]+[A(-.62*k*(1-t**1.8), h+1.05*k*np.sin(t*np.pi/2), 0) for t in np.linspace(.75, 0, 4)]
b.poe(ogiva(1, 0, 1.7), [tuple(range(11))], LUZ, 'r', True); P = ogiva(1.22, -.1, 1.7)
for i in range(1, len(P)): p, q = P[i], P[(i+1) % len(P)] if i < len(P)-1 else P[0]; m = (p+q)/2; L = np.linalg.norm(q-p); t = uni(q-p); k = A(0, 0, 1); bloco(b, m, (L+.05, .32, .6), PEDRA2, (t, np.cross(k, t), k), .06, .02)
bloco(b, (0, -.2, .1), (1.95, .3, .85), PEDRA2*1.08)
for x in (-.3, 0, .3): b.tubo([(x, 0, .1), (x, 2.45-abs(x)*1.4, .1)], [.04, .04], FERRUGEM*.7, 'r', 5)
for y in (.6, 1.3): b.tubo([(-.6, y, .12), (.6, y, .12)], [.04, .04], FERRUGEM*.8, 'r', 5)

b = peca('escada_ferro')
for s in (-1, 1): b.tubo([(s*.6, -1.6, 0), (s*.6, 1.25, 0), (s*.6, 1.5, -.25), (s*.6, 1.4, -.6)], [.085]*4, FERRUGEM*1.5, 'r', 7)
for i in range(6): b.tubo([(-.6, -1.4+i*.48, 0), (.6, -1.4+i*.48, 0)], [.065, .065], FERRUGEM*sorte.uniform(1.2, 1.7), 'r', 6)

b = peca('estatua'); MANTO, MANTO2 = rgb(0x6a7d74), rgb(0x46564f)
def limo(i, j):                          # limo escorre mais de um lado
    k = max(0, np.sin(j*1.7)+.3)*(1-i*.6); return (MANTO if j % 2 else MANTO2)*(1-.6*k)+MUSGO*.6*k
bloco(b, (0, .25, 0), (2.1, .5, 1.7), PEDRA2)
giro(b, [(.5, .86, .68, 0, 0), (.7, .82, .66, 0, 0), (1.7, .6, .5, 0, -.02), (2.7, .52, .42, 0, -.02), (3.3, .62, .42, 0, -.03), (3.62, .36, .3, 0, 0)], 16, limo, .07)
giro(b, [(3.4, .36, .34, 0, .02), (3.75, .4, .42, 0, .04), (4.15, .36, .4, 0, 0), (4.45, .2, .26, 0, -.1), (4.6, .04, .05, 0, -.2)], 10, limo)
b.poe([(0, 4.2, .46), (.2, 4.02, .47), (.23, 3.75, .48), (.12, 3.55, .46), (-.12, 3.55, .46), (-.23, 3.75, .48), (-.2, 4.02, .47)], [(0, 6, 5, 4, 3, 2, 1)], rgb(0x101a18), 'r')
for s in (-1, 1): b.tubo([(s*.56, 3.25, 0), (s*.68, 2.7, .2), (s*.3, 2.45, .62)], [.22, .23, .3], np.array([MANTO, MANTO2, MANTO*1.1]), 'r', 8); b.tubo([(s*.3, 2.42, .55), (s*.32, 1.95, .55), (s*.3, 1.6, .5)], [.24, .16, .02], MANTO2*1.1, 'r', 6); b.esfera((s*.1, 2.5, .72), (.12, .1, .13), MANTO*1.25, 'r', 7)
musgo(b, 0, 3.4, .36, .9, 1.0, 5); musgo(b, -.5, 2.6, .4, .5, 1.0, 3); musgo(b, .35, 1.0, .72, 1.0, .7, 5)

b = peca('altar')
def degrau(r, y, h, cor):                # meia-lua de pedras
    n = int(r*2.4)
    for i in range(n): a = np.pi*(i+.5)/n; o = A(np.cos(a), 0, np.sin(a)); bloco(b, o*(r-.45)+A(0, y+h/2, 0), (np.pi*r/n-.03, h, .92), cor, (A(-o[2], 0, o[0]), A(0, 1, 0), o), .06, .015)
    giro(b, [(y, r-.8, r-.8, 0, 0), (y+h-.02, r-.8, r-.8, 0, 0)], 18, cor*.9)
degrau(3.5, 0, .2, PEDRA); degrau(2.7, .2, .2, PEDRA2)
bloco(b, (0, .5, 1.1), (2.1, .26, 1.25), PEDRA2); bloco(b, (0, .95, 1.1), (1.7, .75, .95), PEDRA); bloco(b, (0, 1.42, 1.1), (2.2, .22, 1.35), PEDRA2*1.1)
for s in (-1, 1): b.poe([(0, 1.6, .75), (0, 1.6, 1.4), (s*.62, 1.68, 1.42), (s*.62, 1.68, .73), (0, 1.53, .75), (0, 1.53, 1.4), (s*.64, 1.55, 1.44), (s*.64, 1.55, .71)], [q if s > 0 else q[::-1] for q in ((0, 1, 2, 3), (1, 5, 6, 2), (3, 2, 6, 7), (0, 3, 7, 4))], np.array([VELA, VELA*.7, rgb(0x5a3a2c), VELA*.7]), 'r')
for s in (-1, 1): giro(b, [(.4, .3, .3, s*1.75, 1.3), (.55, .16, .16, s*1.75, 1.3), (1.25, .13, .13, s*1.75, 1.3), (1.35, .3, .3, s*1.75, 1.3), (1.45, .3, .3, s*1.75, 1.3)], 8, PEDRA2); giro(b, [(1.45, .15, .15, s*1.75, 1.3), (1.85, .13, .13, s*1.75, 1.3)], 7, VELA)
musgo(b, .3, 1.5, 1.78, 1.3, .7, 6)

b = peca('banco')                        # banco de igreja, comprido em x, encosto atrás
for z, y in ((.0, .62), (.32, .6)): bloco(b, (0, y, z), (3.5, .1, .3), MADEIRA2*sorte.uniform(.9, 1.1), ch=.02, treme=.015)
for y in (.95, 1.25): bloco(b, (sorte.uniform(-.05, .05), y, -.24), (3.45, .24, .1), MADEIRA*sorte.uniform(.9, 1.15), ch=.02, treme=.015)
for s in (-1, 1): bloco(b, (s*1.78, .5, .1), (.16, 1.0, .85), MADEIRA3*1.2, ch=.03, treme=.015); bloco(b, (s*1.78, 1.15, -.22), (.18, .7, .2), MADEIRA3*1.35, ch=.03, treme=.015)
bloco(b, (0, .3, .1), (.14, .6, .6), MADEIRA3, ch=.02)
b = peca('banco_quebrado')
bloco(b, (-.6, .5, .1), (2.2, .1, .55), MADEIRA2, (uni((1, -.22, 0)), uni((.22, 1, 0)), A(0, 0, 1)), .02, .02); bloco(b, (-1.65, .5, .1), (.16, 1.1, .85), MADEIRA3*1.2, ch=.03); bloco(b, (.9, .09, .5), (1.5, .1, .26), MADEIRA, (uni((1, 0, .5)), A(0, 1, 0), uni((-.5, 0, 1))), .02, .02)
bloco(b, (-.7, .85, -.24), (1.9, .24, .1), MADEIRA, (uni((1, -.22, 0)), uni((.22, 1, 0)), A(0, 0, 1)), .02, .02)

b = peca('toca')                         # buraco cavado na parede, cercado de raízes
n = 13; R1 = [1.25*(1+.14*np.sin(i*2.1)) for i in range(n)]
b.poe([(R1[i]*np.cos(TAU*i/n), 1.35+R1[i]*np.sin(TAU*i/n), .02) for i in range(n)], [tuple(range(n))], rgb(0x040706), 'r')
for i in range(n): a = TAU*i/n; o = A(np.cos(a), np.sin(a), 0); bloco(b, A(0, 1.35, .06)+o*(R1[i]+.2), (.7, sorte.uniform(.4, .65), sorte.uniform(.6, .95)), PEDRA*sorte.uniform(.65, .95), (uni(A(-o[1], o[0], sorte.uniform(-.2, .2))), o, A(0, 0, 1)), .1, .05)
for i in range(9):
    x = -1.5+i*.38; h = 2.75-.25*abs(i-4)*.6; pts = [(x, h+.4, .35)]; 
    for k in range(4): pts.append((pts[-1][0]+sorte.normal(0, .12)+(.1 if x > 0 else -.1), pts[-1][1]-sorte.uniform(.25, .6), .42+sorte.uniform(-.06, .1)))
    b.tubo(pts, [.11, .1, .075, .05, .02], np.array([(RAIZ if k % 2 else RAIZ2)*sorte.uniform(.8, 1.15) for k in range(5)]), 'r', 5)

b = peca('ninhada')                      # caixote partido, ossos e galhos
for k in range(4): bloco(b, (-.45, .16+k*.24, .42), (1.1, .2, .08), MADEIRA2*sorte.uniform(.8, 1.1), ch=.02, treme=.02); bloco(b, (-1.0, .16+k*.24, -.05), (.08, .2, .95), MADEIRA*sorte.uniform(.8, 1.1), ch=.02, treme=.02)
for x, z in ((-1, .42), (.1, .42), (-1, -.5)): bloco(b, (x, .55, z), (.13, 1.1, .13), MADEIRA3*1.2, ch=.02)
bloco(b, (.55, .1, .1), (1.2, .08, .22), MADEIRA2, (uni((1, .05, .7)), A(0, 1, 0), uni((-.7, 0, 1))), .02)
for i in range(16): a = sorte.uniform(0, TAU); r = sorte.uniform(.1, 1.1); p = A(r*np.cos(a)+.1, .06+.18*(1.1-r), r*np.sin(a)*.8+.2); d = uni(A(sorte.normal(), sorte.uniform(0, .3), sorte.normal())); b.tubo([p-d*.4, p+A(0, .05, 0), p+d*.4], [.03, .045, .02], (RAIZ if i % 2 else RAIZ2)*sorte.uniform(.9, 1.3), 'r', 4)
for x, z, a in ((.75, .75, .5), (.2, .95, 2.1), (1.15, .2, 1.2)):
    d = A(np.cos(a), 0, np.sin(a)); p = A(x, .09, z); b.tubo([p-d*.3, p-d*.2, p+d*.2, p+d*.3], [.075, .04, .04, .075], OSSO, 'r', 6)
b.esfera((.62, .24, .42), (.22, .2, .26), OSSO*1.08, 'r', 8, frente=(.4, 0, 1)); bloco(b, (.72, .12, .62), (.2, .14, .16), OSSO*.95, ch=.03)
for s in (-1, 1): b.esfera((.7+s*.09, .27, .63-s*.03), (.05, .055, .03), rgb(0x15100e), 'r', 5, frente=(.4, 0, 1))
b = peca('trapo')
for i in range(5):
    x = (i-2)*.3; L = [1.3, 1.75, 1.5, 1.95, 1.2][i]; z = .1+.07*(i % 2); b.poe([(x-.16, 0, z), (x+.16, 0, .1+.07*((i+1) % 2)), (x+.16, -L*.6, .16), (x-.14, -L*.62, .12), (x+.03, -L, .14)], [(0, 3, 2, 1), (3, 4, 2)], VERMELHO*A(.8, .7, .75)*(1+.12*(i % 2)), 'r')
b.tubo([(-.95, .03, .1), (.95, -.02, .1)], [.06, .06], MADEIRA3, 'r', 5)
b = peca('chave')                        # a única chave dos esgotos
OURO = rgb(0xe0b050); b.elo((0, .62, 0), (1, 0, 0), (0, 1, 0), .24, .26, .06, OURO, 'r', 12, 5); b.tubo([(0, .38, 0), (0, -.55, 0)], [.06, .055], OURO*1.05, 'r', 7)
for y, l in ((-.5, .32), (-.28, .22)): bloco(b, (l/2, y, 0), (l, .12, .09), OURO*1.1, ch=.02, treme=.005)
bloco(b, (0, .34, 0), (.2, .1, .16), OURO*1.15, ch=.02, treme=.005)

def exporta(destino, nomes):
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob)
    total = 0
    for nome in nomes:
        b = pecas[nome]
        for camada, (V, F, C, W) in b.camadas.items():
            if not V: continue
            v = np.concatenate(V); me = bpy.data.meshes.new(nome); me.from_pydata([(a, -c, q) for a, q, c in v], [], F)
            at = me.color_attributes.new(name='Color', type='BYTE_COLOR', domain='CORNER')
            for p, cs in zip(me.polygons, C):
                t = 1 if camada == 'luz' else 1+.14*p.normal[2]
                for i, c in zip(p.loop_indices, cs): at.data[i].color_srgb = (*np.clip(np.asarray(c)*t, 0, 1), 1)
            bpy.context.collection.objects.link(bpy.data.objects.new(nome+('_luz' if camada == 'luz' else ''), me)); t = sum(len(f)-2 for f in F); total += t; print('  ', nome, camada, t)
    bpy.ops.export_scene.gltf(filepath=str(destino), export_format='GLB', export_materials='NONE', export_animations=False, export_active_vertex_color_when_no_material=True)
    print('exportou', Path(destino).name, total, 'triângulos')
exporta(AQUI/'cisterna.glb', da_cisterna)
exporta(AQUI/'esgotos-salas.glb', [n for n in pecas if n not in da_cisterna])
if 'fotos' in sys.argv:
    # As fotos mostram as peças do último arquivo exportado.
    pasta = sys.argv[-1]; esc = {'coluna': 7, 'ponte': 9, 'ralo': 6, 'cano_alto': 9, 'cano_s': 9, 'claraboia': 5, 'janela_quadrada': 4, 'janela': 4.4, 'escada_ferro': 4, 'estatua': 6.5, 'altar': 9, 'banco': 5, 'banco_quebrado': 5, 'toca': 5, 'ninhada': 4, 'trapo': 3, 'chave': 2}
    for nome, e in esc.items():
        for ob in bpy.data.objects: ob.hide_render = ob.type == 'MESH' and ob.name.replace('_luz', '') != nome
        y = {'coluna': 2.4, 'ralo': 1.2, 'cano_alto': 2.8, 'cano_s': 3, 'janela': 1.3, 'estatua': 2.3, 'altar': .8, 'banco': .6, 'banco_quebrado': .5, 'toca': 1.4, 'ninhada': .5, 'trapo': -.9}.get(nome, 0)
        fotografa(f'{pasta}/sal', [(nome, (4, y+6, 12), (0, y, 0), e)], 420)
        bpy.data.objects.remove(bpy.context.scene.camera)
    folha(f'{pasta}/sal', list(esc), 6)
