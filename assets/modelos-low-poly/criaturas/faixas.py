"""Faixas de linho para múmias: anéis inclinados em membros e tiras coladas na superfície de um corpo."""
import numpy as np
from escultura import A, mistura, rgb, uni
LINHO, LINHO2, LINHO3 = rgb(0xb59a80), rgb(0xd9c0a0), rgb(0x6d564d)
def anel(b, p, eixo, r, h, peso, sorte, inclina=.12, cor=1., n=9, achata=1., solta=0.):
    """Anel de faixa em volta de um membro. A beira de baixo é mais larga e cobre o anel seguinte."""
    p, e = A(*p), uni(eixo); u = uni(np.cross(e, (0,0,1)) if abs(e[2]) < .9 else np.cross(e, (1,0,0))); w = np.cross(e, u); a0 = sorte.uniform(0, 6.28); V = []; C = []; k = sorte.uniform(.92, 1.08)*cor
    for d, q, c in ((-.5,.95,LINHO), (-.42,1.05,LINHO2), (.4,1.12+solta,LINHO), (.52,1.06+solta,LINHO3), (.44,.86,LINHO3*.7)):
        for j in range(n): t = 2*np.pi*(j+.5)/n; m = u*np.cos(t)+w*np.sin(t)*achata; V.append(p+e*(h*d+inclina*r*np.cos(t-a0))+m*r*q*sorte.uniform(.97,1.03)); C.append(np.clip(c*k*sorte.uniform(.93,1.06), 0, 1))
    f = [(i*n+j, i*n+(j+1)%n, (i+1)*n+(j+1)%n, (i+1)*n+j) for i in range(4) for j in range(n)]; V = np.array(V); q = f[n]
    if np.cross(V[q[1]]-V[q[0]], V[q[3]]-V[q[0]])@(V[q[0]]-p) < 0: f = [t[::-1] for t in f]
    b.poe(V, f, C, peso)
def tira(b, pts, normais, largura, peso, sorte, cor=1., esp=.03, tinta=None, pontas=False):
    """Tira chata que segue pontos com normal. peso: junta ou função dos pontos. pontas: acaba rasgada."""
    pts, N = np.array(pts, float), np.array(normais, float); m = len(pts); V = []; C = []; c0 = (LINHO, LINHO2, LINHO3) if tinta is None else tinta; k = sorte.uniform(.92, 1.08)*cor
    for i in range(m):
        t = uni(pts[min(i+1,m-1)]-pts[max(i-1,0)]); l = uni(np.cross(t, N[i])); g = largura*(1 if not pontas or i < m-1 else .35)
        for s, h, c in ((-.5,.15,c0[2]), (-.44,1,c0[1]), (.44,1,c0[0]), (.5,.15,c0[2])): V.append(pts[i]+l*g*s+N[i]*esp*h+(t*sorte.uniform(-.3,.3)*g if pontas and i == m-1 else 0)); C.append(np.clip(c*k*sorte.uniform(.95,1.05), 0, 1))
    f = [(i*4+j, i*4+j+1, i*4+j+5, i*4+j+4) for i in range(m-1) for j in range(3)]; V = np.array(V); q = f[1]
    if np.cross(V[q[1]]-V[q[0]], V[q[3]]-V[q[0]])@N[0] < 0: f = [t[::-1] for t in f]
    b.poe(V, f, C, peso if isinstance(peso, str) else peso(V))
def volta(b, arv, y, inclina, gira, largura, peso, sorte, eixo=(0,0), arco=(0,360), n=16, cor=1., esp=.035, tinta=None, pula=None):
    """Volta de faixa em um corpo já esculpido, achada por raio a partir do eixo."""
    P = []; N = []
    for a in np.radians(np.linspace(arco[0], arco[1], n+1)):
        d = A(np.sin(a), 0, np.cos(a)); o = A(eixo[0], y+inclina*np.cos(a-np.radians(gira)), eixo[1]); q, m = b.raio(arv, o+d*2.2, -d)
        if q is None or (pula and pula(q)):
            if len(P) > 1: tira(b, P, N, largura, peso, sorte, cor, esp, tinta)
            P, N = [], []; continue
        P.append(q); N.append(uni(m*A(1,.5,1)))
    if len(P) > 1: tira(b, P, N, largura, peso, sorte, cor, esp, tinta)
def trapo(b, p, d, L, w, peso, sorte, cor=1., tinta=None):
    """Ponta solta que pende rasgada."""
    p, d = A(*p), uni(d); tira(b, [p, p+A(0,-L*.35,0)+d*.05*L, p+A(sorte.uniform(-.04,.04),-L*.7,0)+d*.02, p+A(sorte.uniform(-.05,.05),-L,0)+d*.05], [d]*4, w, peso, sorte, cor, .025, tinta, True)
    tira(b, [p-d*.004, p+A(0,-L*.35,0)+d*(.05*L-.004), p+A(0,-L*.8,0)], [-d]*3, w*.95, peso, sorte, cor*.6, .004, tinta)
