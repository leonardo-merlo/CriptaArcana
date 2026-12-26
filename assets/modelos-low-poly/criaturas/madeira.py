"""Madeira viva para o Ent e Sylvara: casca torcida, galho, musgo, tufo de folhas e pé de raiz."""
import numpy as np
from escultura import A, mistura, suave, uni
from mechas import curva, folha_seca, manta

def torce(V, eixo, n=5, passo=3.2, fundo=.03):
    """Sulcos em espiral no volume. eixo(y) dá o centro (x, z)."""
    cx, cz = eixo(V.y); a = np.arctan2(V.x-cx, V.z-cz); V.d = (V.d+fundo*(np.abs(np.sin((n*a+passo*V.y)/2+.35*np.sin(3*a+2*V.y)))**.7*-1+.55)).astype(np.float32)

def casca(cor, mancha, n=5, passo=3.2):
    """cor: (escura, média, clara)."""
    def f(p, m):
        r = mistura(cor[0], cor[1], suave(m[:,1]*.5+m[:,2]*.25+.35*mancha(p), -.75, .35)[:,None]); return mistura(r, cor[2], (suave(m[:,1]*.7+m[:,2]*.3+.3*mancha(p*1.7), .25, 1.)*.75)[:,None])
    return f

def galho(b, P, R, cor, peso, n=8, lados=6, nos=0, sorte=None):
    """Galho nodoso por pontos. peso: junta ou função dos pontos."""
    Q = curva(P, n); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(R)), R)
    if sorte is not None: r = r*sorte.uniform(1-nos, 1+nos, n); Q[1:-1] += sorte.normal(0, .12, (n-2, 3))*r[1:-1,None]
    c = np.array([mistura(cor[1], cor[2 if i % 2 else 0], .28) for i in range(n)]); b.tubo(Q, r, c, peso if isinstance(peso, str) else peso(Q), lados); return Q

def musgo(b, arv, pontos, L, w, cor, peso, sorte, desce=(0,-1,0), ergue=.14, filas=1):
    """Placas de musgo em mechas sobre a superfície arv, das de baixo para as de cima."""
    for p in pontos:
        q, n = b.perto(arv, p); d = uni(np.asarray(desce, float)+sorte.normal(0, .16, 3)); k = sorte.uniform(.82, 1.12)
        manta(b, q, n, d, L*sorte.uniform(.85, 1.2), w*sorte.uniform(.9, 1.15), np.minimum(1, cor*k), peso if isinstance(peso, str) and False else (b.fixo(peso, 1) if isinstance(peso, str) else peso(np.atleast_2d(q))), ergue, arv)

def copa(b, o, R, cor, junta, sorte, n=(5,7,8)):
    """Tufo de folhas largas em cúpula: as de cima deitam para fora e as de baixo pendem. o é o miolo."""
    o = A(*o); W = b.fixo(junta, 1); g = sorte.uniform(0, 6)
    for k, m in list(enumerate(n))[::-1]:
        for i in range(m):
            a = g+2*np.pi*(i+.5*(k % 2))/m+sorte.normal(0, .08); f = A(np.cos(a), 0, np.sin(a)); d = uni(f*(1.,.95,.62)[k]+A(0, (.12,-.55,-1.)[k], 0)); nn = uni(f*(.12,.75,1.)[k]+A(0, (1.,.8,.45)[k], 0))
            folha_seca(b, o+f*R*(.02,.2,.5)[k]+A(0, R*(.4,.33,.12)[k], 0), d, nn, R*(.74,.86,.84)[k]*sorte.uniform(.93,1.1), R*.74, np.minimum(1, cor*(1.2,1.,.8)[k]*sorte.uniform(.93,1.07)), W, .1)
    b.esfera(o+A(0,R*.05,0), (R*.5,R*.36,R*.5), cor*.45, junta, 6)

def cordoes(b, arv, linhas, cor, peso, sorte, afunda=.35):
    """Raízes que correm pela superfície. linhas: (pontos, raio no meio). O tubo fica meio afundado na casca."""
    for P, r in linhas:
        Q = curva(P, max(5, len(P)*2)); T = []; m = len(Q)
        for q in Q: h, n = b.perto(arv, q); T.append(h+n*r*(1-2*afunda)*.6)
        k = sorte.uniform(.9, 1.1); R = [r*(.08+.92*np.sin(np.pi*(i+.15)/(m-.7))**.6) for i in range(m)]
        b.tubo(T, R, np.array([np.minimum(1, mistura(cor[1], cor[2], .25+.35*np.sin(i*1.7+r*90))*k) for i in range(m)]), peso(np.array(T)), 5)

def pe_de_raiz(b, V_, o, dedos, r):
    """Dedos de raiz que se abrem no chão, no volume V_. dedos: (ângulo, alcance)."""
    for a, L in dedos: f = A(np.sin(a), 0, np.cos(a)); V_.junta(V_.capsula(A(*o)+A(0,r*1.1,0), A(*o)+f*L*.55+A(0,r*.62,0), r*.95, r*.62), r*.4).junta(V_.capsula(A(*o)+f*L*.55+A(0,r*.62,0), A(*o)+f*L+A(0,r*.12,0), r*.6, r*.2), r*.2)
