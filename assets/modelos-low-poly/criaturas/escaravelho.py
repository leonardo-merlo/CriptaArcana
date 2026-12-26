"""Escaravelho. Referência: docs/referencias/escaravelho-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P escaravelho.py [-- fotos PASTA]

Casco em peças com junta própria: élitros elA e elB abrem um pouco no aviso. Seis patas com quadril e joelho.
A bola de areia endurecida tem junta própria. O jogo a mostra só quando ele a empurra com as patas de trás.
"""
from pathlib import Path
import sys
import bmesh
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni

PATAS = ((1,.36,.3),(2,-.02,.02),(3,-.4,-.3))                 # número, z do quadril e o quanto a ponta abre para a frente
R_BOLA = .62; C_BOLA = A(0,R_BOLA,-1.62)
JUNTAS = {'corpo': (None,0,.42,-.08), 'cabeca': ('corpo',0,.44,.42), 'elA': ('corpo',-.03,.86,.1), 'elB': ('corpo',.03,.86,.1), 'bola': (None,*C_BOLA)}
JUNTAS.update(espelha({}, {f'q{i}': ('corpo',.3,.33,z) for i, z, _ in PATAS} | {f'j{i}': (f'q{i}',.5,.47,z+.45*d) for i, z, d in PATAS}))
PONTA = {f'j{i}{l}': (s*.72,.0,z+d) for i, z, d in PATAS for s, l in ((-1,'A'),(1,'B'))}
b = Bicho(JUNTAS, {n: .1 for n in JUNTAS}, {**PONTA, 'cabeca': (0,.4,.7), 'elA': (-.2,.7,-.6), 'elB': (.2,.7,-.6), 'bola': tuple(C_BOLA+A(0,.4,0))})
sorte = np.random.default_rng(11)
VERDE, VERDE2, VERDE3 = rgb(0x1f7f70), rgb(0x4cc2a4), rgb(0x0f4246)
COBRE, COBRE2, COBRE3 = rgb(0xb5714a), rgb(0xe3a878), rgb(0x67382b)
BREU, BREU2, BREU3 = rgb(0x3a2d2f), rgb(0x5d4a48), rgb(0x1a1217)
F = sorte.uniform(-1, 1, (7, 3))*5; FA = sorte.uniform(0, 6, 7)
def mancha(p): p = np.atleast_2d(p); return np.sin(p@F.T+FA).sum(1)/3.2           # ruído suave de -1 a 1
def esmalte(p, n, cobre):
    """Verde lustroso que vira cobre raspado. cobre: de 0 a 1, o quanto a borda está perto."""
    r = mistura(VERDE3, VERDE, float(np.clip(.35+.75*n[1], 0, 1))); r = mistura(r, VERDE2, float(np.clip(n[1]*1.2-.45+.35*mancha(p*1.4)[0], 0, .85)))
    k = float(suave(np.array(cobre*1.5+.55*mancha(p*2.2)[0]), .75, 1.15)); return mistura(r, mistura(COBRE, COBRE2, float(np.clip(n[1]*.8, 0, 1))), k)

def concha(f, us, vs, peso, esp=.035, borda=(1,1,1,1), beira=.75):
    """Peça de casco por superfície. A borda ganha espessura e um filete claro. borda: u0, u1, v0, v1."""
    nu, nv = len(us), len(vs); P = np.array([[f(u, v) for v in vs] for u in us]); c = P.reshape(-1,3).mean(0); N = np.zeros_like(P)
    for i in range(nu):
        for j in range(nv):
            n = np.cross(P[min(i+1,nu-1),j]-P[max(i-1,0),j], P[i,min(j+1,nv-1)]-P[i,max(j-1,0)]); n = uni(n) if np.linalg.norm(n) > 1e-9 else A(0,0,-1); N[i,j] = n if n@(P[i,j]-c+A(0,.25,0)) > 0 else -n
    def perto(i, j): return max([1-min(d*k, 1) for d, k, q in ((us[i]-us[0],9.,borda[0]),(us[-1]-us[i],3.2,borda[1]),(vs[j]-vs[0],4.5,borda[2]),(vs[-1]-vs[j],1.9,borda[3])) if q] or [0])
    V = P.reshape(-1,3); C = np.array([esmalte(P[i,j], N[i,j], perto(i,j)) for i in range(nu) for j in range(nv)]); I = lambda i, j: i*nv+j
    fs = [(I(i,j),I(i+1,j),I(i+1,j+1),I(i,j+1)) for i in range(nu-1) for j in range(nv-1)]
    q = fs[len(fs)//2]; fs = fs if np.cross(V[q[1]]-V[q[0]], V[q[3]]-V[q[0]])@N.reshape(-1,3)[q[0]] > 0 else [t[::-1] for t in fs]; b.poe(V, fs, C, peso)
    # Aba: desce para dentro pela volta toda.
    volta = [(0,j) for j in range(nv)]+[(i,nv-1) for i in range(1,nu)]+[(nu-1,j) for j in range(nv-2,-1,-1)]+[(i,0) for i in range(nu-2,0,-1)]; m = len(volta)
    a = np.array([P[t] for t in volta]); n = np.array([N[t] for t in volta]); w = np.concatenate([a, a-n*esp]); fs = [(k,(k+1)%m,m+(k+1)%m,m+k) for k in range(m)]; q = fs[1]
    fora = w[q[0]]-P[nu//2,nv//2]; fs = fs if np.cross(w[q[1]]-w[q[0]], w[q[3]]-w[q[0]])@fora > 0 else [t[::-1] for t in fs]
    b.poe(w, fs, np.concatenate([np.tile(COBRE2*beira, (m,1)), np.tile(COBRE3*.7, (m,1))]), peso)

# ---------- Barriga escura em gomos ----------
V = Volume((-.6,.06,-.95), (.6,.95,.62), .03); V.junta(V.elipse((0,.44,-.12),(.45,.34,.68)), .02).junta(V.elipse((0,.42,.4),(.27,.2,.2)), .08)
for z in (-.62,-.38,-.14,.1): V.corta(V.capsula((-.4,.2,z),(.4,.2,z),.03,.03), .03)
v, f = V.malha(420, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(BREU3, mistura(BREU, BREU2, suave(-n[:,1], .3, 1)[:,None]), suave(p[:,1], .02, .3)[:,None]), 1.), 'corpo')
# ---------- Élitros, com a fenda no meio ----------
ZC, RZ, RX, RY, Y0 = -.13, .74, .53, .5, .42
def dorso(z, a, k=1.): t = np.clip((z-ZC)/RZ, -1, 1); w = (1-abs(t)**2.3)**.5; return A(RX*w*k*np.sin(a), Y0+RY*w*k*np.cos(a)*(1-.1*max(0,-t)), z)
for s, l in ((-1,'A'),(1,'B')):
    concha(lambda u, v: dorso(.13-u*.985, s*(.045+v*(1.72-.35*u*u)), 1.02+.035*suave(np.array(v), .8, 1.)), np.array([0,.08,.24,.42,.6,.76,.9,1.]), np.linspace(0,1,7), 'el'+l, .05, (1,1,0,1))
    # Beirada verde de baixo, que aparece entre o élitro e a barriga.
    concha(lambda u, v: dorso(.06-u*.8, s*(1.5+v*.5), .97), np.linspace(0,1,5), np.linspace(0,1,3), 'corpo', .03, (0,0,0,1))
# ---------- Couraça do peito e capuz da cabeça ----------
concha(lambda u, v: A((.52-.15*u**1.6)*np.sin(-1.75+3.5*v), Y0+.01+(.475-.17*u**1.5)*np.cos(-1.75+3.5*v), .155+.3*u-.07*abs(2*v-1)**2), np.linspace(0,1,5), np.linspace(0,1,11), 'corpo', .05, (1,1,1,1), .85)
concha(lambda u, v: A((.33-.13*u)*np.sin(-1.5+3*v), .43+(.27-.13*u)*np.cos(-1.5+3*v), .43+.25*u-.05*abs(2*v-1)**2), np.linspace(0,1,4), np.linspace(0,1,9), 'cabeca', .04, (0,1,1,1), .85)
# ---------- Cabeça preta, olhos amarelos e mandíbulas ----------
V = Volume((-.32,.16,.36), (.32,.62,.86), .018); e, c = V.elipse, V.capsula
V.junta(e((0,.41,.55),(.21,.15,.18)), .02).junta(e((0,.36,.68),(.12,.09,.09)), .05).corta(e((.115,.43,.72),(.055,.04,.05),'s'), .012)
v, f = V.malha(420, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(BREU3, mistura(BREU, BREU2, np.clip(n[:,1], 0, 1)[:,None]), suave(p[:,1], .24, .42)[:,None]), 1., 3), 'cabeca')
for s in (-1, 1):
    d = uni(A(s*.42,.12,1)); q = A(s*.118,.43,.7); b.esfera(q, (.05,.042,.03), rgb(0xf0a318), 'cabeca', 8, luz=True, frente=d); b.esfera(q+d*.02+A(0,-.004,0), (.034,.03,.02), rgb(0xffd95a), 'cabeca', 7, luz=True, frente=d); b.esfera(q+d*.036, (.011,.02,.01), rgb(0x2a1206), 'cabeca', 6, frente=d)
    b.tubo([(s*.03,.425,.79),(s*.1,.468,.775),(s*.19,.52,.68)], [.022,.036,.02], np.array([BREU3,BREU,BREU2]), 'cabeca', 5, cima=(0,0,1))
    b.tubo([(s*.09,.34,.7),(s*.115,.29,.77),(s*.085,.225,.81),(s*.035,.17,.82)], [.05,.055,.036,.005], np.array([BREU,BREU2,BREU2*1.15,rgb(0x8a7466)]), 'cabeca', 5)
# ---------- Chifre em pá ----------
arco = [(-.0,-.0),(.05,.08),(.115,.18),(.2,.27),(.285,.33),(.2,.385),(.1,.415),(0,.43)]; cont = arco+[(-x,y) for x, y in arco[-2:0:-1]]; m = len(cont)
O = A(0,.5,.74); U, W = A(1,0,0), uni(A(0,1,-.28)); D = uni(np.cross(U, W)); D = D if D[2] > 0 else -D
q = lambda x, y, d: O+U*x+W*y+D*(d-.5*x*x*1.6)
frente = [q(x,y,.045+.02*(abs(x) < .01)) for x, y in cont]; dentro = [q(x*.84,.022+y*.93,.052+.035*(1-abs(x)/.29)) for x, y in cont]; tras_ = [q(x*.96,y*.98,-.03) for x, y in cont]; meio = q(0,.24,.1)
v = np.array(frente+dentro+tras_+[meio]); fs = []; C = []
for k in range(m):
    j = (k+1) % m; fs += [(k,j,m+j,m+k),(j,k,2*m+k,2*m+j)]; fs.append((m+k,m+j,3*m))
fs.append(tuple(range(3*m-1,2*m-1,-1))); C = np.array([COBRE2]*m+[mistura(COBRE, COBRE2, .25+.3*mancha(np.array(p)*2)[0]) for p in dentro]+[COBRE3]*m+[mistura(COBRE,COBRE2,.75)]); cen = v.mean(0)
fs = [t if np.cross(v[t[1]]-v[t[0]], v[t[2]]-v[t[0]])@(v[list(t)].mean(0)-cen) > 0 else t[::-1] for t in fs]; b.poe(v, fs, np.clip(C, 0, 1), 'cabeca')
b.tubo([(0,.5,.62),(0,.52,.7),(0,.58,.735)], [.1,.075,.045], np.array([VERDE3,COBRE3,COBRE]), 'cabeca', 6)
# ---------- Patas: coxa preta e lâmina serrilhada ----------
for i, z, d in PATAS:
    for s, l in ((-1,'A'),(1,'B')):
        q0, q1, q2 = A(*JUNTAS[f'q{i}{l}'][1:]), A(*JUNTAS[f'j{i}{l}'][1:]), A(*PONTA[f'j{i}{l}'])
        b.tubo([q0-A(s*.06,.02,0), mistura(q0,q1,.45), q1+uni(q1-q0)*.02], [.085,.088,.07], np.array([BREU3,BREU,BREU2]), f'q{i}{l}', 6); b.esfera(q1, (.082,)*3, BREU2, f'q{i}{l}', 6)
        # Lâmina curva: dorso liso de verde para cobre, dentes para fora e ponta escura.
        k = np.linspace(0, 1, 6); fora = uni(A(s,.25,0)); eixo = [q1*(1-t)+q2*t+fora*.13*np.sin(np.pi*min(1,t*1.05))*(1-.4*t) for t in k]; lar = [.06,.085,.09,.075,.05,.006]
        b.tubo(eixo, lar, np.array([VERDE3,VERDE*1.1,mistura(VERDE,COBRE,.55),COBRE,BREU2,BREU*.8]), f'j{i}{l}', 6, achata=.7, cima=(0,0,1))
        for t in (1.2,2.,2.8,3.5):
            n = int(t); o = mistura(eixo[n], eixo[n+1], t-n); r = lar[n]; de = uni(eixo[n+1]-eixo[n]); f_ = uni(fora-de*(fora@de)); b.tubo([o+f_*r*.4-de*.045, o+f_*r*.75, o+f_*(r+.055)+de*.055], [.045,.036,.003], np.array([COBRE3,COBRE,COBRE2]), f'j{i}{l}', 4)

# ---------- Bola de areia: placas rachadas sobre um miolo em brasa ----------
bm = bmesh.new(); n = 22; oct_ = np.pi*(3-5**.5); S = np.array([uni(A(np.cos(oct_*k)*(1-(1-2*(k+.5)/n)**2)**.5, 1-2*(k+.5)/n, np.sin(oct_*k)*(1-(1-2*(k+.5)/n)**2)**.5)+sorte.normal(0,.13,3)) for k in range(n)])
for p in S: bm.verts.new(p)
bm.verts.index_update(); bmesh.ops.convex_hull(bm, input=bm.verts[:]); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.verts.index_update()
tri = [(tuple(q.index for q in t.verts), uni(np.array(t.normal))*(1 if np.array(t.normal)@np.array(t.calc_center_median()) > 0 else -1)) for t in bm.faces]; bm.free()
AR, AR2, AR3 = rgb(0xb98350), rgb(0xdcae74), rgb(0x7b4c38)
for i, c in enumerate(S):
    c = uni(c); cel = [m for t, m in tri if i in t]; u = uni(np.cross(c, (0,1,.1))); w = np.cross(c, u); cel.sort(key=lambda m: np.arctan2(m@w, m@u)); k = len(cel); alto = sorte.uniform(.985, 1.03); tom = sorte.uniform(.9, 1.1)
    if k < 3: print('célula sem face', i, k); continue
    enc = lambda f, r: [C_BOLA+R_BOLA*r*uni(c*(1-f)+uni(m)*f) for m in cel]
    v = np.array(enc(.955,.9)+enc(.91,alto*.985)+enc(.5,alto*1.012)+[C_BOLA+R_BOLA*alto*1.02*c]); fs = [(k*a+x,k*a+(x+1)%k,k*(a+1)+(x+1)%k,k*(a+1)+x) for a in (0,1) for x in range(k)]+[(2*k+x,2*k+(x+1)%k,3*k) for x in range(k)]
    cen = C_BOLA+R_BOLA*.7*c; fs = [t if np.cross(v[t[1]]-v[t[0]], v[t[2]]-v[t[0]])@(v[list(t)].mean(0)-cen) > 0 else t[::-1] for t in fs]; luz_ = lambda p: float(np.clip(.5+.5*uni(p-C_BOLA)[1], 0, 1))
    b.poe(v, fs, np.array([AR3*.7]*k+[mistura(AR3,AR2,.45+.4*luz_(p))*tom for p in v[k:2*k]]+[mistura(AR,AR2,.6*luz_(p))*tom*sorte.uniform(.95,1.05) for p in v[2*k:]]).clip(0,1), 'bola')
V = Volume(C_BOLA-R_BOLA, C_BOLA+R_BOLA, .06); V.junta(V.elipse(C_BOLA,(R_BOLA*.93,)*3), .01); v, f = V.malha(260, 1); m = v[np.array(f)].mean(1)-C_BOLA; quente = np.sin(m@A(5,3,4)+1)+np.sin(m@A(-4,5,2)) > -.35
b.poe(v, [tuple(q) for q, k in zip(f, quente) if k], [mistura(rgb(0xf05a10), rgb(0xffb43c), sorte.random()) for k in quente if k], 'bola', luz=True); b.poe(v, [tuple(q) for q, k in zip(f, quente) if not k], AR3*.35, 'bola')

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/escaravelho', [('frente',(0,.9,7),(0,.46,0),1.7),('lado',(7,.7,0),(0,.46,-.1),1.8),('costas',(0,.9,-.95),(0,.46,0),1.7),('rosto',(-1.6,1.5,3.2),(0,.5,.2),1.35),('jogo',(-4,5.4,1.6),(0,.4,-.7),3.0),('perto',(-2.2,1.5,3),(0,.48,-.1),1.7)])
    folha(sys.argv[-1]+'/escaravelho', ['frente','lado','costas','rosto','jogo','perto'])
