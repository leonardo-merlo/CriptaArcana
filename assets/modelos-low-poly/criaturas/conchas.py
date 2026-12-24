"""Peças de casco para bichos com carapaça: placa por superfície, com espessura, filete claro na borda e mancha pintada."""
import numpy as np
from escultura import uni

class Mancha:
    """Ruído suave de -1 a 1, para manchas pintadas."""
    def __init__(self, semente, escala=5.): r = np.random.default_rng(semente); self.F = r.uniform(-1, 1, (7,3))*escala; self.A = r.uniform(0, 6, 7)
    def __call__(self, p): return np.sin(np.atleast_2d(p)@self.F.T+self.A).sum(1)/3.2
    def um(self, p): return float(self(p)[0])

def concha(b, f, us, vs, peso, cor, aba, aba2, esp=.035, borda=(1,1,1,1), larg=(9.,3.2,4.5,1.9), cima=(0,.25,0)):
    """f(u, v) dá o ponto. cor(ponto, normal, perto) pinta. perto vai de 0, no meio, a 1, na borda. borda: u0, u1, v0, v1.
    peso: junta, ou função que recebe os pontos e devolve a matriz de pesos."""
    nu, nv = len(us), len(vs); P = np.array([[f(u, v) for v in vs] for u in us]); c = P.reshape(-1,3).mean(0); N = np.zeros_like(P)
    for i in range(nu):
        for j in range(nv):
            n = np.cross(P[min(i+1,nu-1),j]-P[max(i-1,0),j], P[i,min(j+1,nv-1)]-P[i,max(j-1,0)]); n = uni(n) if np.linalg.norm(n) > 1e-9 else np.array((0.,0.,-1.)); N[i,j] = n if n@(P[i,j]-c+np.array(cima)) > 0 else -n
    du, dv = us[-1]-us[0], vs[-1]-vs[0]
    def perto(i, j): return max([1-min(d*k, 1) for d, k, q in (((us[i]-us[0])/du,larg[0],borda[0]),((us[-1]-us[i])/du,larg[1],borda[1]),((vs[j]-vs[0])/dv,larg[2],borda[2]),((vs[-1]-vs[j])/dv,larg[3],borda[3])) if q] or [0])
    V = P.reshape(-1,3); C = np.clip(np.array([cor(P[i,j], N[i,j], perto(i,j)) for i in range(nu) for j in range(nv)]), 0, 1); I = lambda i, j: i*nv+j; w_ = peso if isinstance(peso, str) else peso(V)
    fs = [(I(i,j),I(i+1,j),I(i+1,j+1),I(i,j+1)) for i in range(nu-1) for j in range(nv-1)]
    q = fs[len(fs)//2]; fs = fs if np.cross(V[q[1]]-V[q[0]], V[q[3]]-V[q[0]])@N.reshape(-1,3)[q[0]] > 0 else [t[::-1] for t in fs]; b.poe(V, fs, C, w_)
    volta = [(0,j) for j in range(nv)]+[(i,nv-1) for i in range(1,nu)]+[(nu-1,j) for j in range(nv-2,-1,-1)]+[(i,0) for i in range(nu-2,0,-1)]; m = len(volta)
    a = np.array([P[t] for t in volta]); n = np.array([N[t] for t in volta]); w = np.concatenate([a, a-n*esp]); fs = [(k,(k+1)%m,m+(k+1)%m,m+k) for k in range(m)]; q = fs[nv//2]
    fora = w[q[0]]-P[nu//2,nv//2]; fs = fs if np.cross(w[q[1]]-w[q[0]], w[q[3]]-w[q[0]])@fora > 0 else [t[::-1] for t in fs]
    b.poe(w, fs, np.clip(np.concatenate([np.tile(aba, (m,1)), np.tile(aba2, (m,1))]), 0, 1), peso if isinstance(peso, str) else np.concatenate([peso(a), peso(a)]))

def manto(b, aneis, peso, n=16, dobra=0, arco=None, dentro=None, sorte=None, topo=False):
    """Pano ou metal que dá a volta. aneis: (y, cx, cz, rx, rz, cor) de cima para baixo. cor: uma ou função do ângulo, com 0 na frente.
    arco: (a0, a1) em graus deixa aberto. dobra: fundo das pregas no último anel. dentro: cor do avesso."""
    fecha = arco is None; T = np.radians(np.arange(n)*360/n if fecha else np.linspace(arco[0], arco[1], n)); m = len(aneis); V = []; C = []
    for i, (y, cx, cz, rx, rz, cor) in enumerate(aneis):
        k = i/max(1, m-1)
        for j, t in enumerate(T):
            d = (dobra[0]+(dobra[1]-dobra[0])*k if isinstance(dobra, tuple) else dobra*k)*(1 if j % 2 else -1); V.append((cx+np.sin(t)*(rx+d), y, cz+np.cos(t)*(rz+d))); c = np.asarray(cor(t) if callable(cor) else cor, float); C.append(np.clip(c*(1+(d*2.2 if dobra else 0))*(1 if sorte is None else sorte.uniform(.96, 1.04)), 0, 1))
    V, C = np.array(V), np.array(C); q = n if fecha else n-1; fs = [(i*n+j, (i+1)*n+j, (i+1)*n+(j+1)%n, i*n+(j+1)%n) for i in range(m-1) for j in range(q)]; w = peso if isinstance(peso, str) else peso(V)
    b.poe(V, fs, C, w)
    if topo: b.poe(np.concatenate([V[:n], V[:n].mean(0)[None]]), [(j, (j+1)%n, n) for j in range(n)], np.concatenate([C[:n], C[:1]]), peso if isinstance(peso, str) else peso(np.concatenate([V[:n], V[:n].mean(0)[None]])))
    if dentro is not None: X = np.repeat([(a[1], 0, a[2]) for a in aneis], n, 0); b.poe(X+(V-X)*(.94,1,.94), [f[::-1] for f in fs], dentro, w)

def placa(b, pts, o, u, w, e, cor, lado, peso, bisel=.12, luz=False):
    """Polígono estrelado em volta da origem, com espessura e quina chanfrada, no plano u, w."""
    o, u, w = (np.asarray(x, float) for x in (o, u, w)); n = uni(np.cross(u, w)); P = np.array([o+u*x+w*y for x, y in pts]); c = o; m = len(P); D = c+(P-c)*(1-bisel)
    V = np.concatenate([P-n*e, P, D+n*e*.5, [c+n*e*.6], [c-n*e]]); s = lambda a, b_: [(a+k, a+(k+1)%m, b_+(k+1)%m, b_+k) for k in range(m)]
    fs = s(0,m)+s(m,2*m)+[(2*m+k, 2*m+(k+1)%m, 3*m) for k in range(m)]+[((k+1)%m, k, 3*m+1) for k in range(m)]
    a = sum(pts[k][0]*pts[(k+1)%m][1]-pts[(k+1)%m][0]*pts[k][1] for k in range(m)); fs = fs if a > 0 else [f[::-1] for f in fs]
    b.poe(V, fs, [lado]*m+[np.asarray(cor)*1.12]*m+[cor]*m+[np.asarray(lado)]*m if True else cor, peso, luz)
