"""Escorpião Gigante. Referência: docs/referencias/escorpiao-gigante-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P escorpiao.py [-- fotos PASTA]

Pinça grande do lado direito dele (A, x negativo) e pequena do esquerdo. Cauda em seis gomos, r1 a r6, com o bulbo e o ferrão.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni
from conchas import Mancha, concha

CAUDA = [A(0,1.12,-1.12), A(0,1.5,-1.5), A(0,1.98,-1.7), A(0,2.42,-1.62), A(0,2.73,-1.32), A(0,2.8,-.96), A(0,2.68,-.66)]
PATAS = ((1,.62,.34),(2,.22,.12),(3,-.2,-.16),(4,-.6,-.46))       # número, z do quadril e abertura da ponta
JUNTAS = {'corpo': (None,0,.62,-.1), 'cabeca': ('corpo',0,.62,.8)}
JUNTAS.update({f'r{i+1}': ('corpo' if not i else f'r{i}', *p) for i, p in enumerate(CAUDA)})
JUNTAS.update({'bracoA': ('corpo',-.36,.52,.78), 'anteA': ('bracoA',-.86,.6,.92), 'pincaA': ('anteA',-1.04,.52,1.16), 'dedoA': ('pincaA',-.86,.34,1.68),
               'bracoB': ('corpo',.36,.5,.8), 'anteB': ('bracoB',.7,.52,1.0), 'pincaB': ('anteB',.8,.44,1.24), 'dedoB': ('pincaB',.745,.37,1.45)})
JUNTAS.update(espelha({}, {f'q{i}': ('corpo',.4,.5,z) for i, z, _ in PATAS} | {f'j{i}': (f'q{i}',.86,.88,z+.75*d) for i, z, d in PATAS}))
PONTA = {f'j{i}{l}': (s*1.58,0,z+2.1*d) for i, z, d in PATAS for s, l in ((-1,'A'),(1,'B'))}
b = Bicho(JUNTAS, {n: .2 for n in JUNTAS}, {**PONTA, 'cabeca': (0,.6,1.1), 'r7': (0,2.45,-.5), 'dedoA': (-.6,.4,2.3), 'dedoB': (.65,.4,1.7)})
sorte = np.random.default_rng(5); mancha = Mancha(23, 4.2); fino = Mancha(9, 14)
RUBRO, RUBRO2, RUBRO3 = rgb(0x84362a), rgb(0xa84a34), rgb(0x451d1d)
PRETO, PRETO2 = rgb(0x35242b), rgb(0x55404a)
OCRE, OCRE2, OCRE3 = rgb(0xb5743f), rgb(0xe0a468), rgb(0x6b3c27)
BARRO, BARRO2 = rgb(0x7d4a34), rgb(0x3b211f)
def couro(p, n, perto=0., pinta=True):
    """Vermelho queimado com mancha preta solta. A borda raspa até o ocre."""
    r = mistura(RUBRO3, mistura(RUBRO, RUBRO2, float(np.clip(n[1], 0, 1))), float(np.clip(.45+.6*n[1]+.15*n[2], 0, 1))); k = float(suave(np.array(mancha.um(p)+.18*fino.um(p)), .28, .4))*(perto < .45)*pinta
    r = mistura(r, mistura(PRETO, PRETO2, float(np.clip(n[1], 0, 1))), k); return mistura(r, mistura(OCRE, OCRE2, float(np.clip(.3+.7*n[1], 0, 1))), float(suave(np.array(perto+.12*fino.um(p)), .5, .72)))
def couros(p, n): return np.array([couro(a, m) for a, m in zip(p, n)])

# ---------- Barriga em gomos ----------
V = Volume((-.75,.1,-1.5), (.75,1.35,1.2), .045); e, c = V.elipse, V.capsula
V.junta(e((0,.56,.35),(.46,.3,.62)), .05).junta(e((0,.68,-.45),(.5,.4,.75),gira=-.22), .12).junta(c((0,.95,-.95),(0,1.18,-1.2),.3,.22), .12)
for z in (-.95,-.6,-.25,.1): V.corta(c((-.5,.24-.0*z,z),(.5,.24,z),.035,.035), .03)
v, f = V.malha(620, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(BARRO2, mistura(BARRO, OCRE, np.clip(-n[:,1]*.2+n[:,2]*.3, 0, 1)[:,None]), suave(p[:,1], .12, .8)[:,None]), 1.), 'corpo')
# ---------- Placas do dorso, cada uma por cima da seguinte ----------
#        z frente, comprimento, y do eixo, largura, altura, quanto a traseira levanta
PLACA = [(-.86,.62,.8,.44,.6,.1),(-.52,.6,.72,.53,.58,.13),(-.16,.58,.66,.59,.53,.13),(.2,.58,.6,.6,.49,.14),(.98,.98,.52,.56,.49,.17)]
for i, (z0, L, y0, w, h, sobe) in enumerate(PLACA):
    cab = i == len(PLACA)-1
    def f(u, v, z0=z0, L=L, y0=y0, w=w, h=h, sobe=sobe, cab=cab):
        a = 1.62*v; q = (.8+.2*np.sin(min(1, u*2.)*np.pi/2)) if cab else .9+.12*u; bico = 1-abs(v); z = z0-L*u+(.24*bico**1.3-.16 if cab else .07*bico)*(1-u)-.2*bico**1.4*u
        return A(w*q*np.sin(a)*(1+.06*u), y0+(h*q*(.72 if cab and u == 0 else .88 if cab and u < .2 else 1)+sobe*u*bico)*np.cos(a)+.07*bico**3-(.2*bico**1.5*max(0,1-2.2*u) if cab else 0)+(-z+z0)*(.2 if not cab else .14), z)
    concha(b, f, np.array([0,.14,.4,.68,.88,1.]) if cab else np.array([0,.4,.8,1.]), np.linspace(-1,1,13), 'cabeca' if cab else 'corpo', lambda p, n, k: couro(p, n, k, False), OCRE2, OCRE3, .06, (cab,1,1,1), (7,4.2,8,8))
    # Manchas pretas de contorno solto, coladas na placa.
    for u0, v0, ru, rv in (((.34,-.3,.17,.2),(.5,.34,.2,.17),(.72,-.08,.1,.12),(.7,.62,.1,.1)) if cab else (((.45,-.42 if i % 2 else .3,.24,.2),(.4,.62 if i % 2 else -.66,.2,.14)))):
        n_ = 10; g = [(u0+ru*r*np.cos(t), v0+rv*r*np.sin(t)) for t, r in zip(np.arange(n_)*2*np.pi/n_, sorte.uniform(.62,1.2,n_))]; g = [(np.clip(x,.1,.84), np.clip(y,-.88,.88)) for x, y in g]; h_ = lambda x, y: f(x,y)+uni(np.cross(f(x+.02,y)-f(x-.02,y), f(x,y+.02)-f(x,y-.02))*(1,1,1))*.02
        sinal = 1 if (h_(u0,v0)-f(u0,v0))@(f(u0,v0)-A(0,y0-.2,f(u0,v0)[2])) > 0 else -1; h2 = lambda x, y: f(x,y)+(h_(x,y)-f(x,y))*sinal
        W_ = np.array([h2(*t) for t in g]+[h2(u0+(x-u0)*.5,v0+(y-v0)*.5) for x, y in g]+[h2(u0,v0)]); fs = [(k,(k+1)%n_,n_+(k+1)%n_,n_+k) for k in range(n_)]+[(n_+k,n_+(k+1)%n_,2*n_) for k in range(n_)]; e_ = W_[-1]-f(u0,v0)
        fs = fs if np.cross(W_[1]-W_[0], W_[n_+1]-W_[0])@e_ > 0 else [t[::-1] for t in fs]; b.poe(W_, fs, [mistura(PRETO,PRETO2,sorte.random()*.7)]*len(fs), 'cabeca' if cab else 'corpo')
# ---------- Rosto: testa baixa, quatro olhos pretos e duas presas ----------
V = Volume((-.5,.2,.4), (.5,.95,1.3), .026); e, c = V.elipse, V.capsula
V.junta(e((0,.6,.84),(.4,.24,.26)), .03).junta(e((.13,.46,.98),(.13,.13,.13),'s'), .05).corta(c((0,.3,1.14),(0,.6,1.14),.02,.02), .03)
v, f = V.malha(520, 1); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(RUBRO3, mistura(RUBRO, RUBRO2, np.clip(n[:,1]+.4*n[:,2], 0, 1)[:,None]), suave(p[:,1], .3, .6)[:,None]), 1., 3), 'cabeca')
for x, y, z, r in ((.075,.635,1.09,.052),(.22,.66,1.02,.07),(.345,.655,.9,.05)):
    for s in (-1, 1):
        d = uni(A(s*x*1.6,.12,1)); q = A(s*x,y,z); b.esfera(q-d*.012, (r*1.22,r*1.22,r*.6), OCRE3, 'cabeca', 8, frente=d); b.esfera(q+d*r*.3, (r,r,r*.8), rgb(0x140d12), 'cabeca', 9, frente=d); b.esfera(q+d*r*.95+A(-.3*r,.42*r,0), (r*.24,)*3, rgb(0xfff3dc), 'cabeca', 5, luz=True, frente=d)
for s in (-1, 1): b.tubo([(s*.13,.5,1.03),(s*.15,.42,1.16),(s*.125,.31,1.21),(s*.07,.215,1.19)], [.085,.085,.055,.006], np.array([OCRE3,OCRE,OCRE2,OCRE2*1.1]), 'cabeca', 6)
# ---------- Cauda ----------
R = [.3,.27,.245,.225,.2,.17]
for i, r in enumerate(R):
    p, q = CAUDA[i], CAUDA[i+1]; d = uni(q-p); L = np.linalg.norm(q-p); cost = uni(np.cross(A(1,0,0), d)); cost = cost if cost@(A(0,1.7,-.7)-(p+q)/2) < 0 else -cost
    b.esfera(p, (r*.74,)*3, BARRO2*1.3, f'r{i+1}', 8)
    # Gomo de seis lados, com quilha nas costas e a aba de baixo mais larga.
    ang = [np.pi/2, 1.05*np.pi, 1.3*np.pi, 1.7*np.pi, 1.95*np.pi]; perfil = [(.06,.82),(.2,1.02),(.62,.98),(.86,1.14),(.97,1.1),(1.0,.8)]; V_ = []; C_ = []
    for t, k in perfil:
        for j, a in enumerate(ang):
            m = r*k*(1.08+.05*(t > .8) if j == 0 else 1); x_ = A(1,0,0)*np.cos(a)*m+cost*np.sin(a)*m*.92; w = p+d*(L*t+(.05*r/.25*(j == 0) if .8 < t < 1 else 0))+x_; V_.append(w); C_.append(couro(w, uni(x_+A(0,.3,0)), 1. if t > .8 else .3 if j == 0 else .5*(t < .1)))
    n = 5; fs = [(a*n+j,a*n+(j+1)%n,(a+1)*n+(j+1)%n,(a+1)*n+j) for a in range(len(perfil)-1) for j in range(n)]+[tuple(range(n)),tuple(range((len(perfil)-1)*n,len(perfil)*n))]; V_ = np.array(V_); m = V_.mean(0)
    fs = [t if np.cross(V_[t[1]]-V_[t[0]], V_[t[2]]-V_[t[0]])@(V_[list(t)].mean(0)-m) > 0 else t[::-1] for t in fs[:-2]]+[t if np.cross(V_[t[1]]-V_[t[0]], V_[t[2]]-V_[t[0]])@(V_[list(t)].mean(0)-m) > 0 else t[::-1] for t in fs[-2:]]
    b.poe(V_, fs, np.clip(C_, 0, 1), f'r{i+1}')
o = CAUDA[6]; g = o+A(0,-.14,.17); b.tubo([o-A(0,-.03,.05), o+A(0,-.03,.04)], [.15,.13], np.array([OCRE3,OCRE]), 'r7', 7)
b.esfera(g, (.215,.225,.215), rgb(0xa8d61c), 'r7', 12, luz=True, frente=(0,1,.2)); b.esfera(g+A(-.06,.09,.09), (.11,.09,.09), rgb(0xeaff7a), 'r7', 8, luz=True)
b.tubo([g+A(0,-.15,.05), g+A(0,-.27,.1), g+A(0,-.39,.08), g+A(0,-.52,.0)], [.09,.075,.045,.004], np.array([OCRE,OCRE2,OCRE2,rgb(0xf4cf96)]), 'r7', 6, cima=(1,0,0))
# ---------- Pinças ----------
def pinca(l, k, vira):
    O = A(*JUNTAS['pinca'+l][1:]); cs, sn = np.cos(vira), np.sin(vira); mundo = lambda v: O+k*np.stack([v[:,0]*cs+v[:,2]*sn, v[:,1], v[:,2]*cs-v[:,0]*sn], 1); volta_ = lambda p: np.stack([(p[:,0]-O[0])*cs-(p[:,2]-O[2])*sn, p[:,1]-O[1], (p[:,0]-O[0])*sn+(p[:,2]-O[2])*cs], 1)/k
    def cor(p, n):
        q = volta_(p); q2 = q*A(1,1,1); base = np.array([couro(a*.9, m) for a, m in zip(p, n)]); dedo = np.maximum(suave(q[:,2], .78, 1.05), suave(q[:,2], .55, .7)*suave(-np.abs(q[:,1]-.0), -.16, -.04)); return mistura(base, mistura(OCRE, OCRE2, np.clip(n[:,1]+.2, 0, 1)[:,None]), (dedo*.9)[:,None])
    V = Volume((-.45,-.62,-.2), (.45,.62,1.6), .036); e, c = V.elipse, V.capsula
    V.junta(e((0,.02,.36),(.31,.44,.5)), .02).junta(c((0,.2,.55),(0,.29,.95),.25,.18), .08).junta(c((0,.31,.95),(0,.24,1.26),.17,.085), .03).junta(c((0,.24,1.26),(0,.0,1.5),.085,.012), .02).corta(e((0,-.12,.95),(.5,.2,.34)), .03)
    for z, y in ((.78,.09),(.94,.12),(1.1,.1)): V.junta(c((0,y+.05,z),(0,y-.05,z+.03),.06,.012), .02)
    v, f = V.malha(700, 1); v = mundo(v); b.poe(v, f, b.pinta(v, f, cor, .9, 6), 'pinca'+l)
    V = Volume((-.35,-.7,.3), (.35,.2,1.6), .034); c = V.capsula
    V.junta(c((0,-.2,.5),(0,-.36,.88),.22,.16), .02).junta(c((0,-.36,.88),(0,-.33,1.2),.15,.075), .03).junta(c((0,-.33,1.2),(0,-.1,1.42),.075,.01), .02)
    for z, y in ((.8,-.2),(.95,-.21),(1.1,-.2)): V.junta(c((0,y-.06,z),(0,y+.06,z+.02),.055,.012), .02)
    v, f = V.malha(380, 1); v = mundo(v); b.poe(v, f, b.pinta(v, f, cor, .9, 7), 'dedo'+l)
def gomo(p, q, r, peso, n=6): p, q = A(*p), A(*q); d = q-p; b.tubo([p-d*.04, p+d*.12, p+d*.8, p+d*.92, q+d*.04], [r*.7,r*.92,r*1.05,r*1.14,r*.7], np.array([BARRO2,BARRO,mistura(BARRO,OCRE,.6),OCRE2*.95,OCRE3]), peso, n); b.esfera(q, (r*.85,)*3, BARRO2*1.25, peso, 6)
J = lambda n: A(*JUNTAS[n][1:])
gomo(J('bracoA'), J('anteA'), .15, 'bracoA'); gomo(J('anteA'), J('pincaA'), .17, 'anteA'); gomo(J('bracoB'), J('anteB'), .11, 'bracoB'); gomo(J('anteB'), J('pincaB'), .105, 'anteB')
pinca('A', .98, .34); pinca('B', .42, -.2)
# ---------- Oito patas ----------
for i, z, d in PATAS:
    for s, l in ((-1,'A'),(1,'B')):
        q, j, t = J(f'q{i}{l}'), J(f'j{i}{l}'), A(*PONTA[f'j{i}{l}']); m = mistura(j, t, .52)+A(s*.12,.12,0)
        b.esfera(q, (.13,.12,.12), BARRO2*1.2, f'q{i}{l}', 6); gomo(q, j, .085, f'q{i}{l}', 5); gomo(j, m, .075, f'j{i}{l}', 5); b.tubo([m, mistura(m,t,.12), mistura(m,t,.6), t], [.045,.06,.04,.005], np.array([OCRE3,BARRO,OCRE,OCRE2]), f'j{i}{l}', 5)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/escorpiao', [('frente',(0,1.6,14),(0,1.35,0),3.7),('lado',(14,1.4,0),(0,1.35,.1),4.3),('costas',(0,1.8,-14),(0,1.35,0),3.7),('rosto',(1.2,2.4,5),(-.25,.75,.9),2.4),('jogo',(6,9,5),(0,1.0,.1),4.7),('perto',(-3,2.6,5),(-.2,1.1,.3),3.6)])
    folha(sys.argv[-1]+'/escorpiao', ['frente','lado','costas','rosto','jogo','perto'])
