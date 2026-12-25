"""Mechas largas, cipós, espinhos e folhas para as criaturas da Floresta. Usa Bicho, de escultura.py."""
import numpy as np
from escultura import A, uni, mistura

def manta(b, o, n, d, L, w0, cor, peso, ergue=.12, arv=None, ponta=1.16):
    """Mecha larga em forma de folha: acompanha a superfície arv, com vinco no meio e a ponta solta."""
    n = uni(n); d = uni(d)
    if arv: d = uni(d-n*(d@n))
    else: n = uni(n-d*(n@d))
    V, C = [], []; lado = uni(np.cross(d, n)); q = np.asarray(o, float)
    for t, g in zip((0, .3, .62, .85), (.7, 1, .82, .42)):
        q = np.asarray(o, float)+d*L*t if not arv else q+d*L*(t if not V else t-antes); antes = t; m = n
        if arv: q0, m0 = b.perto(arv, q); m = uni(n+m0); q = q0
        p = q+m*(.012+ergue*L*t**1.4); l = uni(lado-m*(lado@m))
        V += [p-l*w0*.5*g-m*w0*.07, p+m*w0*.1*g, p+l*w0*.5*g-m*w0*.07]; k = .52+.62*t; C += [cor*k*.9, cor*k*1.07, cor*k*.84]
    V.append(p+uni(d-m*.1)*L*.24); C.append(np.minimum(1, cor*ponta)); F = []
    for i in range(3): a = 3*i; F += [(a,a+1,a+4,a+3), (a+1,a+2,a+5,a+4), (a+3,a+5,a+2,a)]
    F += [(9,10,12), (10,11,12), (12,11,9)]; V = np.array(V); f = F[0]
    if np.cross(V[f[1]]-V[f[0]], V[f[2]]-V[f[0]])@n < 0: F = [x[::-1] for x in F]
    b.poe(V, F, C, np.repeat(np.atleast_2d(peso)[:1], 13, 0))

def curva(P, n):
    """n pontos numa linha suave que passa por P."""
    P = np.asarray(P, float); r = []
    for t in np.linspace(0, len(P)-1, n):
        i = min(int(t), len(P)-2); u = t-i; g = lambda j: P[min(max(j,0),len(P)-1)]; a,q,c,d = g(i-1),g(i),g(i+1),g(i+2)
        r.append(.5*(2*q+(c-a)*u+(2*a-5*q+4*c-d)*u*u+(3*q-a-3*c+d)*u**3))
    return np.array(r)

def espinho(b, o, d, vira, L, r, cor, base, peso, n=6):
    """Espinho curvo: sai em d e verga para vira. A base larga pega a cor do cipó."""
    o = A(*o); d = uni(d); vira = np.asarray(vira, float); T = np.linspace(0, 1, 6)
    P = np.array([o+d*L*(t-.06)+vira*L*.42*t*t for t in T]); R = [r*1.35, r, r*.8, r*.56, r*.3, .003]
    C = np.array([base, mistura(base, cor*.75, .6), cor*.85, cor, cor*1.15, np.minimum(1, cor*1.45)])
    b.tubo(P, R, C, np.repeat(np.atleast_2d(peso)[:1], 6, 0), n, cima=(1,0,0) if abs(d[0]) < .7 else (0,1,0))

def folha_seca(b, o, d, n, L, w0, cor, peso, talo=.3):
    """Folha recortada com vinco e nervura, presa por um talo."""
    o = A(*o); d = uni(d); n = uni(np.asarray(n)-d*(np.asarray(n)@d)); l = np.cross(d, n); W = np.atleast_2d(peso)[:1]
    b.tubo([o-d*L*talo*.4+n*.0, o-d*L*talo*.1+n*L*.05, o+d*L*.1], [.011,.01,.008], cor*.55, np.repeat(W, 3, 0), 4)
    B = [(0,.05),(.12,.36),(.2,.3),(.38,.5),(.46,.38),(.64,.36),(.7,.24),(1,0)]; V = []; F = []; C = []; e = -n*.012
    for t, g in B:
        c = o+d*L*t-n*L*.22*t*t; V += [c-l*w0*g+n*w0*.12*g, c, c+l*w0*g+n*w0*.12*g]
    m = len(V); V = [v for v in V]+[v+e for v in V]
    for i in range(len(B)-1):
        a = 3*i
        for q, k in ((0, 1.08), (1, .9)):
            f = (a+q, a+q+1, a+q+4, a+q+3); F += [f, tuple(m+x for x in f[::-1])]; C += [cor*k*(.8+.3*B[i][0]), cor*k*.7]
    V = np.array(V); f = F[0]
    if np.cross(V[f[1]]-V[f[0]], V[f[2]]-V[f[0]])@n < 0: F = [x[::-1] for x in F]
    b.poe(V, F, np.minimum(1, C), np.repeat(W, len(V), 0))
