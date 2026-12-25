"""Peças do acampamento, pela imagem docs/referencias/acampamento-v1.png. Blender 4.2.
blender -b --factory-startup -P acampamento.py
Coordenadas do jogo: x lado, y altura, z frente. Cada peça nasce na origem, com a base em y = 0 e a frente em +z.
Peças com final _luz são desenhadas sem sombra, por cima da irmã de mesmo nome.
"""
import sys
from math import sin, cos, pi, tau, sqrt
from pathlib import Path
import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
for p in Path(__file__).resolve().parents:
    if (p/'assets/modelos-low-poly/escultura.py').exists(): sys.path.insert(0, str(p/'assets/modelos-low-poly')); break
import escultura
from escultura import *
escultura.pinta.__defaults__ = (12, .35)      # cenário: menos raios e sombra mais larga que a dos personagens
S = np.random.default_rng(7); U = S.uniform

PEDRA, PEDRA2, PEDRA3 = rgb(0x6C6A80), rgb(0x8C889A), rgb(0x4A485E)
MUSGO, MUSGO2, HERA, HERA2 = rgb(0x5E6E34), rgb(0x7C8A40), rgb(0x3E5C34), rgb(0x567A40)
MAD, MAD2, MAD3, CORDA, CORDA2 = rgb(0x6A442E), rgb(0x86583A), rgb(0x46302A), rgb(0xA8834E), rgb(0xC09A60)
VINHO, VINHO2, OURO, OURO2 = rgb(0x782C38), rgb(0x94404A), rgb(0xB88438), rgb(0xE0B058)
FERRO, FERRO2, ACO, ACO2, BREU = rgb(0x3E3C48), rgb(0x5C5A68), rgb(0x8A8C9C), rgb(0xB4B6C2), rgb(0x1C1820)
PALHA, PALHA2, SACO = rgb(0xC8A458), rgb(0xE0C27A), rgb(0xA8804C)
mist = lambda a, b, k: rgb(a)+(rgb(b)-rgb(a))*k
def nova(n): peca(n)
def onde(fn, x=0, y=0, z=0, ry=0, k=1, rx=0, rz=0):
    """Leva o que fn desenha para (x, y, z), com giro e escala."""
    P = escultura.atual['partes']; n = len(P); fn(); c, s = cos(ry), sin(ry)
    for i in range(n, len(P)):
        v, f, q = P[i]; w = v*k
        if rx: a, b = w[:, 1].copy(), w[:, 2].copy(); w[:, 1] = a*cos(rx)-b*sin(rx); w[:, 2] = a*sin(rx)+b*cos(rx)
        if rz: a, b = w[:, 0].copy(), w[:, 1].copy(); w[:, 0] = a*cos(rz)-b*sin(rz); w[:, 1] = a*sin(rz)+b*cos(rz)
        a, b = w[:, 0].copy(), w[:, 2].copy(); w[:, 0] = a*c+b*s+x; w[:, 2] = -a*s+b*c+z; w[:, 1] += y; P[i] = (w, f, q)
def bloco(c, r, giro=None, cor=None, musgo=0, chanfro=.16):
    """Pedra talhada, com o alto mais claro e às vezes musgo."""
    b = (PEDRA if cor is None else cor)*U(.84, 1.14); caixa(b, c, r, chanfro, giro or (U(-.03, .03), U(-.05, .05), U(-.03, .03)), 1.28)
    if musgo and U() < musgo:
        k = U(.55, .95); caixa(mist(MUSGO, MUSGO2, U()), (c[0]+U(-.2, .2)*r[0], c[1]+r[1]*.96, c[2]+U(-.1, .2)*r[2]), (r[0]*k, .035+r[1]*.08, r[2]*U(.6, 1)), .5, (0, U(-.2, .2), 0))
def rocha(r, cor=PEDRA, musgo=.4, n=7):
    rx, ry, rz = r; P = []
    for h, k in ((0, 1), (.5, 1.03), (.86, .8), (1, .46)):
        for i in range(n): a = tau*(i+U(-.2, .2))/n; q = k*U(.86, 1.1); P.append((rx*q*cos(a), ry*(h+(U(-.07, .07) if h else 0)), rz*q*sin(a)))
    F, K = [], []; t = U(.88, 1.12)
    for k in range(3):
        for i in range(n):
            j = (i+1) % n; o = k*n; F.append((o+i, o+j, o+n+j, o+n+i)); K.append(np.clip(cor*t*((.72, 1, 1.3)[k]+U(-.08, .08)), 0, 1))
    F.append(tuple(range(3*n, 4*n))); K.append(mist(MUSGO, MUSGO2, U()) if U() < musgo else np.clip(cor*1.38*t, 0, 1)); F.append(tuple(range(n-1, -1, -1))); K.append(cor*.5); junta(P, F, K)
def folhas(c, r, n, tons, alto=.6):
    """Tufo de folhas largas, em losango dobrado."""
    c = np.array(c, float); V, F, K = [], [], []
    for i in range(n):
        a, h = U(0, tau), U(.05, 1)**.8; e = sqrt(max(.02, 1-h*h*.9)); d = np.array([cos(a)*e, h*alto, sin(a)*e]); p = c+d*r*U(.72, 1.02); t = np.array([-sin(a), 0, cos(a)]); q = np.array([cos(a)*.8, .28-.8*(1-h), sin(a)*.8]); l = r*U(.24, .36)
        o = len(V); V += [p-q*l*.6, p+t*l*.52+np.array([0, .03, 0]), p+q*l, p-t*l*.52+np.array([0, .03, 0]), p+np.array([0, -.05*r, 0])]
        k = tons[int(U(0, len(tons)))]*(.72+.5*h)*U(.9, 1.1); F += [(o, o+1, o+2), (o, o+2, o+3), (o+1, o, o+4), (o+2, o+1, o+4), (o+3, o+2, o+4), (o, o+3, o+4)]; K += [k*1.1, k*.9]+[k*.6]*4
    junta(V, F, [np.clip(x, 0, 1) for x in K])
def hera(P, l=.16):
    for i, (x, y, z) in enumerate(P): folhas((x, y, z), l*U(1.5, 2.1), 9, (HERA, HERA2, MUSGO), .8)
def viga(a, b, l, cor=MAD, h=None):
    """Madeira esquadrada entre dois pontos."""
    a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.linalg.norm(d); d /= L; q = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); q /= np.linalg.norm(q); w = np.cross(d, q); h = h or l; k = .22; V, F, K = [], [], []; m = cor*U(.86, 1.12)
    s = [(1, 1-k), (1-k, 1), (-1+k, 1), (-1, 1-k), (-1, -1+k), (-1+k, -1), (1-k, -1), (1, -1+k)]
    for t in (0, 1): V += [a+d*L*t+q*l*x+w*h*y for x, y in s]
    for i in range(8): F.append((i, (i+1) % 8, 8+(i+1) % 8, 8+i)); K.append(m*(1.25 if i % 2 == 0 else (1, .85)[i//2 % 2]))
    F += [tuple(range(7, -1, -1)), tuple(range(8, 16))]; K += [mist(m, MAD2, .5)*1.15]*2; junta(V, F, [np.clip(x, 0, 1) for x in K])
def no(c, r, eixo=1, n=3):
    """Voltas de corda em volta de uma madeira."""
    for i in range(n):
        A = [tau*k/10 for k in range(10)]; o = (i-(n-1)/2)*.055
        P = [(c[0]+r*cos(a), c[1]+o, c[2]+r*sin(a)) if eixo == 1 else (c[0]+o, c[1]+r*cos(a), c[2]+r*sin(a)) for a in A]
        friso(CORDA*U(.9, 1.1), P, [(cos(a), 0, sin(a)) if eixo == 1 else (0, cos(a), sin(a)) for a in A], .055, .035)
def aduelas(r, h, z=0, n=9, esp=.42, larg=.5):
    for i in range(n): a = pi*(i+.5)/n-pi/2; bloco((sin(a)*(r+larg/2), h+cos(a)*(r+larg/2), z), (pi*(r+larg/2)/n/2+.02, larg/2, esp), (0, 0, -a), PEDRA2 if i == n//2 else None)
def estrela(c, r, cor=OURO2, f=None):
    P = [(c[0]+(r if i % 2 == 0 else r*.36)*sin(tau*i/16)*(1 if i % 4 == 0 else .72 if i % 2 == 0 else 1), c[1]+(r if i % 2 == 0 else r*.36)*cos(tau*i/16)*(1 if i % 4 == 0 else .72 if i % 2 == 0 else 1)) for i in range(16)]
    f = f or (lambda u, v, d: (u, v, c[2]+d)); V = [f(x, y, .03) for x, y in P]+[f(c[0], c[1], .055)]; junta(V+[f(c[0], c[1], 0)], [(i, (i+1) % 16, 16) for i in range(16)]+[((i+1) % 16, i, 17) for i in range(16)], [cor*(1.12 if i % 2 else .82) for i in range(16)]+[cor*.5]*16)
def pano(l, h, z=0, bico=.16, simbolo='estrela'):
    """Pano vinho com barra e ponta, pendurado do alto."""
    f = lambda u, v, d=0: (u, -v, z+d+.035*sin(u*9)*v/h+.02*v)
    P = [(-l/2, 0), (l/2, 0), (l/2, h), (0, h+bico), (-l/2, h)]
    chapa([(x, y) for x, y in P], lambda u, v, d: f(u, v, d), VINHO, OURO*.8, l*.07, .03, .012, .3)
    if simbolo == 'estrela': estrela((0, h*.52, 0), l*.33, OURO2, lambda u, v, d: f(u, v, d+.035))
    else: junta([f(x, y, .05) for x, y in ((-.28*l, h*.35), (0, h*.72), (.28*l, h*.35), (0, h*.52))], [(0, 1, 3), (1, 2, 3)], [OURO, OURO2])

# ---------------------------------------------------------------- pedra solta e muros
for n, r in (('rocha_a', (.72, .62, .6)), ('rocha_b', (1.0, 1.05, .8)), ('rocha_c', (.42, .3, .36))): nova(n); rocha(r, musgo=.0 if n == 'rocha_c' else 1)
def murete(alto, comp, musgo=.5):
    x = -comp/2
    for f in range(alto):
        x = -comp/2+U(0, .1)*f
        while x < comp/2-.2*f-.1:
            w = min(U(.5, .85), comp/2-x+.08)
            if f < alto-1 or U() < .72: bloco((x+w/2, .21+.41*f, U(-.04, .04)), (w/2-.012, .2, .33+U(-.03, .03)), None, None, musgo if f >= alto-2 else 0)
            x += w
nova('murete_a'); murete(2, 2.2); nova('murete_b'); murete(3, 2.2, .7); nova('murete_c'); murete(1, 1.8, .6); bloco((-.5, .55, 0), (.4, .16, .3), None, PEDRA2, 1)
nova('muro_hera'); murete(5, 2.3, .5); hera([(-.7, 1.9, .33), (-.8, 1.5, .4), (-.65, 1.1, .4), (.6, 1.7, .36), (.75, 1.3, .4)], .2)
def arco(r, h, hera_, cor=None):
    for s in (-1, 1):
        for i in range(round(h/.5)): bloco((s*(r+.32), .25+i*.5, 0), (.36+U(-.03, .03), .245, .42))
        bloco((s*(r+.32), h+.02, 0), (.42, .09, .48), None, PEDRA2)
    aduelas(r, h+.1)
    for x, y, a in ((-r-.1, h+r+.32, .5), (0, h+r+.86, .42), (r*.75, h+r+.5, .36), (r+.55, h+.5, .36), (-r-.7, h+.4, .42)): bloco((x, y, 0), (a, .24, .4), None, None, .7)
    hera(hera_, .2)
nova('arco_grande'); arco(1.0, 2.3, [(-1.6, 2.7, .4), (-1.65, 2.2, .45), (-1.6, 1.7, .45), (1.4, 3.1, .4), (1.6, 2.6, .45), (1.55, 2.0, .45), (1.5, 1.4, .45), (.9, 3.7, .4)])
nova('arco_pequeno'); arco(.72, 1.5, [(-1.2, 1.9, .4), (-1.3, 1.45, .45), (1.1, 2.1, .4), (1.3, 1.6, .45), (1.25, 1.1, .45)])
# ---------------------------------------------------------------- escada e pilares
nova('escada')      # desce para o fundo (−z) a partir de z = 0
for i in range(12):
    y = -.1-i*.24; n = 4
    for k in range(n): w = 5.2/n; caixa(mist(PEDRA2, PEDRA, i/9 if i < 9 else 1)*U(.92, 1.06)*(1-.045*i), (-2.6+w*(k+.5), y-.12, -.28-i*.5), (w/2-.01, .13, .28), .12, None, 1.22)
    for s in (-1, 1): bloco((s*2.98, y+.3-.1*(i % 2), -.28-i*.5), (.34, .55, .27), None, PEDRA*(1-.05*i), .3 if i < 6 else 0)
nova('pilar')
for i in range(5): bloco((0, .26+i*.5, 0), (.52-(.03 if 0 < i < 4 else 0), .25, .52-(.03 if 0 < i < 4 else 0)))
caixa(PEDRA2, (0, 2.62, 0), (.64, .12, .64), .2); caixa(PEDRA2*1.1, (0, 2.78, 0), (.5, .06, .5), .2)
def lanterna(k=1):
    torneado(FERRO, [(0, 0, 0, .24*k, .24*k), (0, .05*k, 0, .25*k, .25*k), (0, .09*k, 0, .19*k, .19*k)], 6)
    for i in range(6): a = tau*i/6; caixa(OURO, (.19*k*cos(a), .27*k, .19*k*sin(a)), (.018*k, .19*k, .018*k), .2)
    torneado(FERRO2, [(0, .45*k, 0, .27*k, .27*k), (0, .5*k, 0, .25*k, .25*k), (0, .66*k, 0, .1*k, .1*k), (0, .7*k, 0, .05*k, .05*k), (0, .78*k, 0, .05*k, .05*k)], 6)
onde(lanterna, y=2.84, k=1.25)
nova('pilar_luz'); torneado(rgb(0xFFC45A), [(0, 2.96, 0, .15, .15), (0, 3.15, 0, .2, .2, 1.25), (0, 3.38, 0, .14, .14)], 6)
nova('lanterna'); lanterna(); argola_ = [(.05*cos(tau*i/8), .82+.05*sin(tau*i/8), 0) for i in range(8)]; friso(FERRO2, argola_, [(p[0], p[1]-.82, 0) for p in argola_], .02, .015)
nova('lanterna_luz'); torneado(rgb(0xFFC45A), [(0, .1, 0, .12, .12), (0, .25, 0, .16, .16, 1.25), (0, .43, 0, .11, .11)], 6)
# ---------------------------------------------------------------- mesa do mapa: raio 2
nova('mesa')
for i in range(18):
    a = tau*(i+.5)/18; caixa(PEDRA*U(.86, 1.1), (1.86*sin(a), .3, 1.86*cos(a)), (.325, .3, .16), .16, (0, a, 0)); caixa(PEDRA2*U(.9, 1.1), (1.92*sin(a), .7, 1.92*cos(a)), (.33, .12, .22), .22, (0, a, 0))
    if i % 3 == 1:
        A = [tau*k/8 for k in range(8)]; o = np.array([2.17*sin(a), .47, 2.17*cos(a)]); t = np.array([cos(a), 0, -sin(a)]); friso(OURO, [o+t*.1*cos(q)+np.array([0, .1*sin(q), 0]) for q in A], [t*cos(q)+np.array([0, sin(q), 0]) for q in A], .045, .035)
friso(OURO, [(1.74*sin(tau*i/36), .8, 1.74*cos(tau*i/36)) for i in range(36)], [(0, 1, 0)]*36, .06, .035)
# Mar em anéis e ilhas em relevo, com as montanhas do Cume no meio.
V, F, K = [(0, .7, 0)], [], []
for r in (.6, 1.2, 1.74): V += [(r*sin(tau*i/24), .7+.012*sin(i*5+r*9), r*cos(tau*i/24)) for i in range(24)]
for i in range(24): F.append((0, 1+i, 1+(i+1) % 24)); K.append(rgb(0x2C5A7C))
for k in range(2):
    for i in range(24): o = 1+k*24; j = (i+1) % 24; F.append((o+i, o+24+i, o+24+j, o+j)); K.append(rgb(0x27506F if k else 0x2F6284)*U(.88, 1.14))
junta(V, F, K)
def ilha(x, z, rx, rz, cor, n=11, h=.1):
    a0 = U(0, tau); R = [U(.72, 1.15) for _ in range(n)]
    A = [np.array([rx*q*cos(tau*i/n+a0), 0, rz*q*sin(tau*i/n+a0)]) for i, q in enumerate(R)]; o = np.array([x, .7, z]); V = [o+p for p in A]+[o+p*.93+(0, h*.6, 0) for p in A]+[o+p*.5+(0, h*(1+U(0, .4)), 0) for p in A]+[o+(0, h*1.3, 0)]; F, K = [], []
    for k in range(2):
        for i in range(n): j = (i+1) % n; F.append((k*n+i, k*n+j, k*n+n+j, k*n+n+i)); K.append(rgb(0xC2A268) if k == 0 else cor*U(.88, 1.14))
    F += [(2*n+i, 2*n+(i+1) % n, 3*n) for i in range(n)]; K += [cor*U(.95, 1.2) for _ in range(n)]; junta(V, F, [np.clip(q, 0, 1) for q in K])
def monte(x, z, r, h, cor, neve=None, y=.78):
    n = 6; P = [(x+r*U(.85, 1.15)*cos(tau*i/n), y, z+r*U(.85, 1.15)*sin(tau*i/n)) for i in range(n)]; M = [(x+.42*(p[0]-x), y+h*.55*U(.9, 1.1), z+.42*(p[2]-z)) for p in P]; V = P+M+[(x, y+h, z)]
    F = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[(n+i, n+(i+1) % n, 2*n) for i in range(n)]; junta(V, F, [np.clip(cor*U(.8, 1.15), 0, 1) for _ in range(n)]+[np.clip((cor*1.2 if neve is None else rgb(neve))*U(.86, 1.08), 0, 1) for _ in range(n)])
verde = rgb(0x6E8444)
# Sete lugares, na ordem do jogo: prisão, esgotos, geleira, deserto, floresta, lava e cume.
ilha(-1.0, .85, .42, .34, rgb(0x6A6C74)); caixa(PEDRA2, (-1.0, .9, .85), (.12, .1, .1), .2); [caixa(PEDRA2, (-1.0+x, .95, .85+z), (.035, .17, .035), .2) for x in (-.12, .12) for z in (-.1, .1)]
ilha(-.1, 1.15, .4, .26, rgb(0x4E7060)); torneado(rgb(0x3E8878), [(-.1, .8, 1.15, .14, .11), (-.1, .84, 1.15, .13, .1, 1.3)], 8)
ilha(-1.05, -.35, .46, .5, rgb(0xB8CCDA)); monte(-1.1, -.4, .2, .3, rgb(0x90AEC8), 0xF0F8FF); monte(-.86, -.2, .13, .18, rgb(0x90AEC8), 0xF0F8FF)
ilha(1.05, .75, .46, .38, rgb(0xD0A05A)); monte(1.0, .7, .17, .2, rgb(0xC08A48), 0xE4BC74); monte(1.24, .86, .1, .12, rgb(0xC08A48), 0xE4BC74)
ilha(1.12, -.3, .42, .44, verde); [folhas((1.12+U(-.24, .24), .84, -.3+U(-.24, .24)), .1, 8, (HERA2, HERA), 1) for _ in range(7)]
ilha(.42, -1.2, .46, .3, rgb(0x5A3A3C)); monte(.42, -1.2, .2, .26, rgb(0x54343A), 0xF07028)
ilha(0, .05, .62, .56, verde); monte(0, -.02, .3, .56, rgb(0x7C6E68), 0xE8ECF4); monte(-.28, .1, .18, .3, rgb(0x7C6E68), 0xD8DCE8); monte(.27, .12, .17, .27, rgb(0x7C6E68), 0xD8DCE8)
onde(lambda: pano(.95, .72, 0, .16), 0, .8, 2.16)
nova('piso_mesa')     # dois anéis de laje em volta
for r, n in ((2.55, 22), (3.2, 28)):
    for i in range(n): a = tau*(i+.5*(r > 3))/n; caixa(PEDRA*U(.72, .95), (r*sin(a), .02, r*cos(a)), (r*pi/n-.025, .05, .29), .3, (0, a, 0), 1.15)
nova('pedestal')
torneado(PEDRA, [(0, 0, 0, .56, .56, .85), (0, .14, 0, .56, .56), (0, .16, 0, .46, .46, .9), (0, .62, 0, .33, .33), (0, .72, 0, .36, .36, 1.1)], 8, varia=.12)
torneado(PEDRA2, [(0, .72, 0, .36, .36, .8), (0, .84, 0, .56, .56, .85), (0, .98, 0, .6, .6), (0, 1.03, 0, .57, .57, 1.2), (0, 1.03, 0, .46, .46, 1), (0, .92, 0, .4, .4, .45)], 12)
friso(OURO*.8, [(.585*sin(tau*i/16), .9, .585*cos(tau*i/16)) for i in range(16)], [(sin(tau*i/16), 0, cos(tau*i/16)) for i in range(16)], .05, .02)
# ---------------------------------------------------------------- fogueira
nova('fogueira')
for i in range(12): a = tau*i/12; onde(lambda: rocha((.25, .27, .2), PEDRA2*.86, 0, 6), .95*sin(a), 0, .95*cos(a), a)
for i in range(7): a = tau*i/7+.3; viga((.62*sin(a), .08, .62*cos(a)), (.05*sin(a+.6), .34, .05*cos(a+.6)), .075, MAD3)
torneado(BREU, [(0, 0, 0, .8, .8), (0, .03, 0, .75, .75, 1.4)], 12)
for a in (.5, .5+tau/3, .5+2*tau/3): viga((1.02*sin(a), 0, 1.02*cos(a)), (-.1*sin(a), 2.5, -.1*cos(a)), .06, MAD2)
no((0, 2.28, 0), .15); tubo(FERRO2, [(0, 2.2, 0), (0, 1.55, 0)], [.018, .018], 5, 3)
torneado(FERRO, [(0, .95, 0, .16, .16, .7), (0, 1.02, 0, .3, .3), (0, 1.2, 0, .37, .37, 1.15), (0, 1.36, 0, .3, .3, 1.3), (0, 1.42, 0, .34, .34, 1.7), (0, 1.42, 0, .27, .27, .8), (0, 1.36, 0, .25, .25, .5)], 12)
P = [(.33*cos(t), 1.38+.2*sin(t), 0) for t in np.linspace(0, pi, 9)]; friso(FERRO2, P, [(p[0], p[1]-1.38, 0) for p in P], .03, .02, False)
nova('caldo_luz'); torneado(rgb(0x9A5426), [(0, 1.375, 0, .25, .25), (0, 1.39, 0, .22, .22, 1.2)], 10)
nova('tronco')
V, F, K = [], [], []; n = 10
for x, r in ((-.82, .3), (-.8, .33), (.8, .33), (.82, .3)): V += [(x, .32+r*sin(tau*i/n)*(1+.05*sin(i*4)), r*cos(tau*i/n)*(1+.05*sin(i*4))) for i in range(n)]
for k in range(3):
    for i in range(n): j = (i+1) % n; F.append((k*n+i, k*n+j, k*n+n+j, k*n+n+i)); K.append(MAD*(.8+.4*(i % 2)) if k == 1 else MAD2*1.3)
F += [tuple(range(n-1, -1, -1)), tuple(range(3*n, 4*n))]; K += [CORDA2*.95]*2; junta(V, F, K)
for s in (-1, 1): torneado(MAD2, [(0, 0, 0, .17, .17), (0, .012, 0, .16, .16)], 10, m=lambda p: (s*(.822+p[1]), .32+p[0], p[2])); torneado(CORDA2, [(0, 0, 0, .1, .1), (0, .02, 0, .09, .09)], 9, m=lambda p: (s*(.826+p[1]), .32+p[0], p[2])); caixa(MAD3, (s*.45, .05, .28), (.1, .07, .07), .3); caixa(MAD3, (s*.45, .05, -.28), (.1, .07, .07), .3)
# ---------------------------------------------------------------- forja: lona, fornalha e chaminé. Frente aberta em +z
nova('forja')
for x, z, h in ((-2.3, 1.5, 2.5), (2.4, 1.3, 2.5), (-2.2, -1.5, 3.1), (2.3, -1.6, 3.1)): viga((x, 0, z), (x, h+.35, z), .13, MAD); no((x, h, z), .2)
for a, b in (((-2.7, 2.5, 1.5), (2.8, 2.5, 1.3)), ((-2.6, 3.1, -1.5), (2.7, 3.1, -1.6)), ((-2.3, 2.45, 1.8), (-2.2, 3.15, -1.9)), ((2.4, 2.45, 1.7), (2.3, 3.15, -1.9))): viga(a, b, .085, MAD2)
viga((-2.3, 1.5, 1.45), (-2.24, 2.45, .3), .07, MAD2); viga((2.38, 1.5, 1.25), (2.34, 2.5, .2), .07, MAD2)
def lona(u, v):
    x = -2.55+5.1*u; z = -1.75+3.55*v; y = 3.32-.72*v-.42*sin(pi*u)*sin(pi*min(1, v*1.05))-.1*sin(pi*u)
    return x, y+.03*sin(u*19)*v, z+.1*sin(u*9)*v
lamina(lona, 14, 9, lambda u, v: rgb(0x9A4C46)*.8 if (.3 < u < .47 and .35 < v < .72) else rgb(0x7E3E40)*1.08 if (.7 < u < .9 and .55 < v < .95) else VINHO*(.92+.2*sin(u*13)) , .03)
for u, v0, v1 in ((.3, .35, .72), (.47, .35, .72), (.7, .55, .95), (.9, .55, .95)):
    for v in np.arange(v0, v1, .09): p = np.array(lona(u, v)); caixa(CORDA2, p+(0, .035, 0), (.07, .012, .012), .2, (0, U(-.3, .3), 0))
# fornalha de pedra com boca em arco
for x, y, w in ((-1.0, .24, .42), (-.2, .24, .38), (.6, .24, .4)): bloco((x+.05, y, -.2), (w, .24, .85), None, PEDRA*.85)
for s in (-1, 1):
    for i in range(3): bloco((-.15+s*.88, .7+.42*i, -.45), (.26, .2, .62))
def boca(): aduelas(.55, .95, 0, 7, .55, .36)
onde(boca, -.15, 0, -.45)
for x, y in ((-.95, 1.85), (-.3, 1.95), (.35, 1.92), (.75, 1.75)): bloco((x, y, -.65), (.34, .2, .5))
caixa(BREU, (-.15, .85, -.95), (.62, .55, .1), .1); caixa(BREU*1.4, (-.15, .5, -.4), (.55, .05, .5), .1)
for i in range(5):
    k = .6-.05*i
    for s in (-1, 1): bloco((-.45+s*k*.5, 2.2+.42*i, -1.15), (k*.52, .2, k))
caixa(PEDRA2, (-.45, 4.32, -1.15), (.5, .1, .5), .2); caixa(BREU, (-.45, 4.42, -1.15), (.3, .02, .3), .1)
# prateleira com lingotes e pano lateral
viga((1.2, 1.35, -1.3), (2.2, 1.35, -1.3), .3, MAD2, .05)
for x, y in ((1.45, 1.46), (1.85, 1.46), (1.62, 1.58)): caixa(ACO, (x, y, -1.3), (.17, .06, .1), .3)
onde(lambda: pano(.95, 1.35, 0, .2, 'bico'), -2.42, 2.35, .75, -pi/2)
nova('forja_luz')
for i in range(9): caixa(rgb((0xFF9A30, 0xFFC850, 0xF0601C)[i % 3]), (-.15+U(-.42, .42), .58+U(0, .05), -.35+U(-.3, .3)), (.09, .07, .08), .4, (U(0, 1), U(0, 1), 0))
nova('bigorna')
torneado(MAD, [(0, 0, 0, .52, .52, .8), (0, .08, 0, .5, .5), (0, .5, 0, .46, .46), (0, .52, 0, .42, .42, 1.3)], 12, varia=.18)
for y in (.08, .36): cinta(FERRO2, y, (.485, .485), .07, .025, 14)
caixa(FERRO, (0, .6, 0), (.38, .08, .25), .3); caixa(FERRO, (0, .74, 0), (.2, .09, .15), .2); caixa(FERRO2, (0, .92, 0), (.5, .11, .2), .22); caixa(ACO, (0, 1.032, 0), (.47, .012, .17), .3)
torneado(FERRO2, [(0, 0, 0, .1, .17), (0, .22, 0, .07, .11), (0, .42, 0, .015, .02)], 8, m=lambda p: (.49+p[1], .95+p[0]*.8, p[2]))
def aduela_barril(r, h, n=12, cor=MAD):
    torneado(cor, [(0, 0, 0, r*.86, r*.86, .8), (0, h*.5, 0, r, r), (0, h, 0, r*.86, r*.86, 1.1), (0, h, 0, r*.74, r*.74, .9), (0, h-.05, 0, r*.74, r*.74, .55)], n, varia=.2)
    for y, k in ((.1, .915), (.78, .915)): cinta(FERRO2, y*h, (r*k, r*k), .07, .02, n)
nova('tina'); aduela_barril(.72, .78, 16, MAD2); nova('tina_luz'); torneado(rgb(0x3E6E94), [(0, .66, 0, .56, .56), (0, .67, 0, .5, .5, 1.12), (0, .672, 0, .2, .2, 1.5)], 14)
nova('barril'); aduela_barril(.42, .95, 12)
nova('caixote')
caixa(MAD*.8, (0, .36, 0), (.36, .33, .36), .1)
for s in (-1, 1):
    for q in (-1, 1): viga((s*.36, 0, q*.36), (s*.36, .74, q*.36), .055, MAD2)
    for y in (.08, .64): viga((-.36, y, s*.38), (.36, y, s*.38), .05, MAD); viga((s*.38, y, -.36), (s*.38, y, .36), .05, MAD)
for i in range(4): caixa(MAD2*U(.85, 1.1), (-.27+.18*i, .74, 0), (.083, .03, .36), .2)
nova('corda')
for i, (r, y) in enumerate(((.36, .06), (.34, .16), (.35, .26), (.25, .07))): friso(CORDA*U(.92, 1.1), [((r+.02*sin(k*3+i))*cos(tau*k/20), y, (r+.02*sin(k*3+i))*sin(tau*k/20)) for k in range(20)], [(cos(tau*k/20), .4, sin(tau*k/20)) for k in range(20)], .11, .06)
tubo(CORDA, [(.3, .05, .2), (.5, .05, .32), (.62, .05, .2)], [.045, .045, .03], 6, 5)
nova('armas')          # cavalete com espada e machado
for x in (-.8, .8): viga((x, 0, .4), (x, 1.15, -.15), .06, MAD); viga((x, 0, -.5), (x, 1.1, -.1), .06, MAD)
viga((-.95, .98, -.02), (.95, .98, -.02), .055, MAD2); viga((-.95, .3, .33), (.95, .3, .33), .055, MAD2)
def espada():
    chapa([(-.09, 0), (0, -.12), (.09, 0), (.09, .95), (-.09, .95)], lambda u, v, d: (u, v, d), ACO, ACO2, .02, .02, .02, .4); caixa(OURO, (0, 1.0, .01), (.24, .045, .04), .3); viga((0, 1.0, .01), (0, 1.28, .01), .032, MAD3); caixa(OURO, (0, 1.32, .01), (.05, .05, .04), .3)
onde(espada, -.4, .2, .44, 0, 1.05, -.42, .06)
def machado():
    viga((0, 0, 0), (0, 1.45, 0), .035, MAD2)
    for s in (-1, 1): chapa([(s*.04, 1.15), (s*.34, 1.0), (s*.4, 1.22), (s*.34, 1.44), (s*.04, 1.3)], lambda u, v, d: (u, v, d-.01), ACO, ACO2, .03, .03, .015, .4)
onde(machado, .35, .1, .46, 0, 1, -.42, -.06)
for x, y in ((.6, .08), (.92, .08), (.76, .2)): caixa(ACO*.9, (x, y, .75), (.15, .06, .1), .3)
# ---------------------------------------------------------------- treino: a cerca inteira, com entrada larga do lado da fogueira
CX, CZ, CR = 4.1, 3.7, 0      # raios da cerca, em volta do centro da arena
ABRE = (3.55, 4.75)            # vão, em ângulo: x = cos, z = -sin
nova('cerca')
N = 11; A = [ABRE[1]+(tau-(ABRE[1]-ABRE[0]))*i/(N-1) for i in range(N)]; T = [(CX*cos(a), -CZ*sin(a)) for a in A]
for i, (x, z) in enumerate(T): h = 1.05 if 0 < i < N-1 else 1.45; viga((x, 0, z), (x, h, z), .13, MAD); caixa(MAD2, (x, h, z), (.145, .03, .145), .4); no((x, h-.2, z), .17, 1, 2)
for i, ((x, z), (u, w)) in enumerate(zip(T, T[1:])):
    q = lambda t: np.array([x+(u-x)*t, .85-.2*sin(pi*t), z+(w-z)*t]); tubo(CORDA, [q(0), q(.25), q(.5), q(.75), q(1)], [.05, .05], 6, 7)
    m = np.array(q(.5)); onde(lambda: pano(.34, .34, 0, .12, 'bico'), m[0], m[1]-.02, m[2], np.arctan2(m[0], m[2]) if m[2] > -1 else np.arctan2(-m[0], -m[2]) if abs(m[0]) < 3 else np.arctan2(m[0], m[2]))
nova('boneco_palha')    # pivô no chão: o jogo balança a peça inteira
viga((0, 0, 0), (0, 1.0, 0), .085, MAD); viga((-.62, 1.32, 0), (.62, 1.32, 0), .06, MAD2)
torneado(SACO, [(0, .78, 0, .16, .15, .7), (0, .9, 0, .3, .25, .85), (0, 1.15, 0, .36, .3), (0, 1.4, 0, .3, .25, 1.05), (0, 1.52, 0, .14, .13, .9)], 10, varia=.12)
torneado(SACO, [(0, 1.5, 0, .13, .13, .8), (0, 1.62, 0, .21, .2), (0, 1.8, 0, .22, .21, 1.05), (0, 1.94, 0, .13, .13, .95)], 9, varia=.12)
cinta(CORDA2, 1.48, (.15, .14), .06, .03, 10); cinta(CORDA2, .84, (.22, .2), .06, .03, 10)
for s in (-1, 1):
    torneado(SACO, [(0, 0, 0, .11, .11, .8), (0, .12, 0, .15, .15), (0, .34, 0, .13, .13, 1.05)], 8, m=lambda p: (s*(.28+p[1]), 1.32+p[0], p[2]), varia=.12); cinta(CORDA2, 0, (.12, .12), .05, .03, 8, m=lambda p: (s*(.6+p[1]), 1.32+p[0], p[2]))
    for i in range(7): mecha([(s*.64, 1.32+U(-.06, .06), U(-.06, .06)), (s*U(.76, .84), 1.32+U(-.14, .14), U(-.13, .13))], [.03, .012], [.02, .008], (0, 1, .2), PALHA2 if i % 2 else PALHA, 2)
for i in range(11): a = tau*i/11; mecha([(.06*cos(a), 1.92, .06*sin(a)), (.15*cos(a), 2.12+U(0, .05), .15*sin(a))], [.035, .014], [.025, .01], (cos(a), 0, sin(a)), PALHA2 if i % 2 else PALHA, 2)
def circulos(z, r, cores):
    for i, c in enumerate(cores): q = r*(1-i/len(cores)); torneado(c, [(0, 0, 0, q, q, .9), (0, .012, 0, q*.97, q*.97, 1.1)], 16, m=lambda p: (p[0], p[2], z+i*.01+p[1]))
onde(lambda: circulos(0, .17, (rgb(0xA83A2C), rgb(0xD8C08A), rgb(0xA83A2C))), 0, 1.17, .29)
for i in range(6): a = tau*i/6; onde(lambda: rocha((.13, .12, .1), PEDRA*.8, 0, 5), .2*cos(a), 0, .2*sin(a))
nova('boneco_aco')
viga((0, 0, 0), (0, 1.0, 0), .09, MAD); viga((-.6, 1.36, 0), (.6, 1.36, 0), .06, MAD2)
torneado(MAD3, [(0, .72, 0, .32, .27, .8), (0, .98, 0, .28, .24)], 10); 
for i in range(9): a = tau*i/9; caixa(rgb(0x7A5038), (.31*sin(a), .84, .265*cos(a)), (.09, .16, .02), .3, (-.12, a, 0))
torneado(ACO, [(0, .98, 0, .29, .24, .75), (0, 1.02, 0, .32, .27, .9), (0, 1.25, 0, .38, .31, 1), (0, 1.42, 0, .33, .26, 1.1), (0, 1.52, 0, .17, .16, 1)], 12, varia=.08); cinta(ACO2, 1.0, (.32, .27), .05, .02, 12); friso(ACO2, [(0, y, z) for y, z in ((1.05, .3), (1.25, .325), (1.42, .275))], [(0, 0, 1)]*3, .05, .025, False)
torneado(SACO, [(0, 1.5, 0, .12, .12, .8), (0, 1.62, 0, .19, .18), (0, 1.75, 0, .2, .19)], 9)
torneado(ACO, [(0, 1.72, 0, .24, .235, .8), (0, 1.76, 0, .25, .245, 1.2), (0, 1.88, 0, .215, .21), (0, 2.0, 0, .12, .12, 1.1), (0, 2.05, 0, .03, .03, 1.2), (0, 2.16, 0, .02, .02, 1.2)], 12)
for s in (-1, 1):
    torneado(ACO, [(0, 0, 0, .13, .15, .8), (0, .06, 0, .19, .2, 1), (0, .16, 0, .1, .11, 1.15)], 9, m=lambda p: (s*(.38+p[0]*.8), 1.36+p[1], p[2]))
    torneado(MAD2, [(0, 0, 0, .1, .1, .8), (0, .24, 0, .11, .11)], 8, m=lambda p: (s*(.46+p[1]), 1.34+p[0], p[2]))
nova('alvo')
for x in (-.55, .55): viga((x, 0, .35), (x*.5, 1.9, -.05), .06, MAD)
viga((0, 0, -.75), (0, 1.8, -.1), .06, MAD); viga((-.6, .42, .28), (.6, .42, .28), .05, MAD2)
def disco(): torneado(MAD2, [(0, 0, 0, .74, .74, .8), (0, .1, 0, .78, .78, 1.1), (0, .12, 0, .7, .7, 1)], 18, m=lambda p: (p[0], p[2], p[1])); circulos(.125, .68, (rgb(0xD8C08A), rgb(0xA83A2C), rgb(0xD8C08A), rgb(0xA83A2C)))
onde(disco, 0, 1.2, .22, 0, 1, -.2)
def flecha(): viga((0, 0, 0), (0, 1.0, 0), .014, MAD2); [chapa([(0, .78), (.06, .84), (.06, .98), (0, 1.0)], lambda u, v, d: (u*cos(a), v, u*sin(a)+d), rgb(0xE8E0D0), None, .008, .01, .002, .4) for a in (0, 2.1, 4.2)]
nova('flechas'); aduela_barril(.36, .72, 12)
for i in range(7): a = tau*i/7; onde(flecha, .13*cos(a), .25, .13*sin(a), a, 1, U(-.12, .12), U(-.12, .12))
# ---------------------------------------------------------------- plantas
nova('arvore')
tubo(MAD*.9, [(0, -.2, 0), (.1, 1.2, .1), (-.15, 2.4, 0), (.2, 3.6, .1)], [.62, .42, .34, .2], 9, 8, lambda t: .75+.5*t)
for a in (.4, 1.9, 3.3, 5): tubo(MAD*.85, [(.2*cos(a), .5, .2*sin(a)), (.62*cos(a), .12, .62*sin(a)), (1.1*cos(a), -.08, 1.1*sin(a))], [.24, .17, .05], 6, 4)
for a, h, l in ((.6, 2.6, 1.5), (2.7, 2.9, 1.4), (4.5, 2.4, 1.3)): tubo(MAD*.95, [(0, h-.6, 0), (l*.5*cos(a), h, l*.5*sin(a)), (l*cos(a), h+.7, l*sin(a))], [.22, .16, .08], 6, 4)
VERDES = (rgb(0x55702E), rgb(0x6C8638), rgb(0x86963E), rgb(0x46603A))
for x, y, z, r in ((0, 4.0, 0, 1.5), (1.4, 3.4, .5, 1.15), (-1.3, 3.6, .4, 1.2), (.2, 3.4, 1.35, 1.1), (-.3, 3.5, -1.3, 1.1)): elo = Argila().elipse((0, 0, 0), (r*.75, r*.5, r*.75)); onde(lambda: (elo.malha((-r,)*3, (r,)*3, r/9, 60, VERDES[3]*.6), folhas((0, 0, 0), r, 46, VERDES, .72)), x, y, z)
nova('arbusto')
for x, z, r in ((0, 0, .75), (.6, .2, .5), (-.55, .15, .55)):
    miolo = Argila().elipse((0, 0, 0), (r*.8, r*.62, r*.8)); onde(lambda: miolo.malha((-r,)*3, (r,)*3, r/8, 44, rgb(0x24403A)), x, .1, z); folhas((x, .1, z), r, 26, (rgb(0x3C6044), rgb(0x4E7650), rgb(0x30544A)), .8)
nova('capim')
for i in range(14): a = U(0, tau); d = U(0, .28); mecha([(d*cos(a), 0, d*sin(a)), (d*1.5*cos(a), .2, d*1.5*sin(a)), ((d+.2)*1.5*cos(a), U(.26, .42), (d+.2)*1.5*sin(a))], [.035, .028, .003], [.01, .01, .002], (cos(a), .5, sin(a)), (MUSGO, MUSGO2, HERA2)[i % 3], 3, secao=[(-1, 0), (0, 1), (1, 0)])
nova('flor_roxa')
folhas((0, 0, 0), .34, 10, (HERA, HERA2), .5)
for x, z, h in ((0, 0, .95), (.17, .1, .7), (-.18, .06, .78), (.04, -.16, .62)):
    viga((x*.5, 0, z*.5), (x, h, z), .014, HERA2)
    for i in range(7): t = i/6; a = i*2.4; caixa(mist(0x5A3CB0, 0x9A78E0, t), (x*(.5+.5*(.35+.65*t))+.05*(1-t)*cos(a), h*(.35+.65*t), z*(.5+.5*(.35+.65*t))+.05*(1-t)*sin(a)), (.06-.03*t, .055, .06-.03*t), .45, (0, a, 0))
nova('flor_branca')
folhas((0, 0, 0), .22, 7, (HERA2, MUSGO2), .5)
for x, z, h in ((0, .05, .26), (.18, -.04, .2), (-.16, 0, .22)):
    for i in range(5): a = tau*i/5; caixa(rgb(0xE6E2EC), (x+.055*cos(a), h, z+.055*sin(a)), (.036, .014, .026), .4, (0, -a, 0))
    caixa(OURO2, (x, h+.015, z), (.022, .018, .022), .4)
# ---------------------------------------------------------------- mão da ferreira
nova('martelo'); viga((0, -.3, 0), (0, .5, 0), .034, MAD2); caixa(ACO, (0, .56, 0), (.12, .12, .22), .2); cinta(OURO, .42, (.045, .045), .04, .01, 8)     # cabeça apontada para +z
nova('tenaz')            # aberta em +z, com a barra em brasa
for s in (-1, 1): tubo(FERRO2, [(s*.05, 0, -.16), (s*.035, 0, .16), (-s*.02, 0, .34), (-s*.05, 0, .46), (-s*.02, 0, .58)], [.02, .022, .018], 6, 7)
nova('tenaz_luz'); chapa([(-.045, .5), (.045, .5), (.055, 1.1), (0, 1.22), (-.055, 1.1)], lambda u, v, d: (u, d, v), rgb(0xFF9A2E), rgb(0xFFD060), .014, .03, .01, .4)
exporta(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(__file__).with_suffix('.glb'))
