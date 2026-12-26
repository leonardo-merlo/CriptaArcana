"""Estilhaço. Referência: docs/referencias/estilhaco-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P estilhaco.py [-- fotos PASTA]

Bola de gelo por dentro e placas soltas por fora. Cada placa tem a própria junta (p0 a p13), com a ponta para fora,
para o jogo afastar todas antes da explosão. O olho grande fica à direita dele (x negativo).
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni

C, R = A(0,.66,0), .36
def polar(az, el): az, el = np.radians((az, el)); return A(np.sin(az)*np.cos(el), np.sin(el), np.cos(az)*np.cos(el))
# az: 0 é a frente, positivo é a esquerda dele. el: altura. ponta: para onde a placa se estica. L, W, E: comprimento, largura e espessura.
PLACAS = [
    (4,62,(-.25,1.,-.55),.62,.32,.17,.02),     # crista alta
    (22,40,(.25,-1.,.35),.44,.24,.15,.05),     # placa que desce entre os olhos
    (-38,44,(-.3,.2,1.),.46,.36,.13,.0),       # sobrancelha direita
    (56,38,(.5,.4,-.6),.42,.3,.15,.02),        # sobrancelha esquerda
    (-82,22,(-.45,1.,-.35),.38,.28,.17,.02),   # lado direito, em pé
    (88,14,(.5,.9,-.5),.36,.25,.15,.02),       # lado esquerdo, em pé
    (-34,-28,(-.6,.75,.2),.4,.34,.15,.02),     # queixo direito
    (16,-34,(.75,.45,.1),.52,.36,.18,.03),     # queixo grande
    (66,-16,(.6,.9,0),.36,.26,.13,.02),        # bochecha esquerda
    (-158,26,(.35,1.,.15),.52,.44,.17,.03),     # nuca grande
    (140,48,(.35,1.,-.25),.46,.3,.15,.03),      # crista de trás
    (170,-32,(.2,-1.,.1),.44,.4,.15,.01),   # traseiro
    (122,2,(.2,1.,-.2),.38,.3,.15,.02),       # lateral de trás, esquerda
    (-112,-12,(-.3,1.,-.3),.38,.3,.15,.02),    # lateral de trás, direita
]
JUNTAS = {'corpo': (None,0,.5,0), 'nucleo': ('corpo',*C)}
JUNTAS.update({f'p{i}': ('nucleo', *(C+polar(az,el)*R)) for i, (az, el, *_) in enumerate(PLACAS)})
JUNTAS.update(espelha({}, {'braco': ('nucleo',.34,.6,.06), 'ante': ('braco',.47,.545,.1), 'mao': ('ante',.55,.45,.17), 'coxa': ('corpo',.15,.4,0), 'canela': ('coxa',.27,.27,.08), 'pe': ('canela',.25,.08,-.03)}))
N = list(JUNTAS)
b = Bicho(JUNTAS, {n: .07 for n in N}, {**{f'p{i}': C+polar(p[0],p[1])*(R+.1) for i, p in enumerate(PLACAS)}, 'maoA': (-.6,.34,.24), 'maoB': (.6,.34,.24), 'peA': (-.25,.03,.14), 'peB': (.25,.03,.14)})
sorte = np.random.default_rng(4)
G1, G2, G3, CLARO, NUC, VISOR = rgb(0x6d9fe0), rgb(0x3f6cba), rgb(0x26468c), rgb(0xb7d6fb), rgb(0x17a6f2), rgb(0x08143a)

def lasca(centro, fora, ponta, L, W, E, peso, tom=1., n=6, base=.62):
    """Placa facetada: contorno irregular com ponta, chanfro claro na borda e barriga para fora."""
    fora = uni(A(*fora)); ponta = A(*ponta); ponta = uni(ponta-fora*(ponta@fora)*.55); lado = uni(np.cross(fora, ponta)); fora = uni(np.cross(ponta, lado))
    ts = [(.0,.62),(.42,.24),(.36,-.3),(.06,-.48),(-.4,-.38),(-.47,.16)] if n == 6 else [(0,.62),(.44,-.05),(.2,-.46),(-.34,-.4),(-.42,.12)]
    ts = [(x*sorte.uniform(.85,1.15), y*sorte.uniform(.9,1.1)) for x, y in ts]; k = len(ts)
    anel = lambda f, h, puxa=0: [centro+lado*W*x*f+ponta*L*(y*f+puxa)+fora*(h-.22*L*max(0,y)**2*(-.6)) for x, y in ts]
    v = np.array(anel(base,-E*.45)+anel(1.,E*.05)+anel(.9,E*.34)+anel(.42,E*.62,.02)); f = []; cr = []
    luz = lambda q, base_: base_*sorte.uniform(.93,1.07)
    f.append(tuple(range(k))[::-1]); cr.append(G3*.8)
    for a, cor in ((0,mistura(G2,G3,.4)),(1,CLARO),(2,None)):
        for i in range(k):
            j = (i+1) % k; q = (a*k+i,a*k+j,(a+1)*k+j,(a+1)*k+i); f.append(q); cr.append(luz(q, (cor if cor is not None else mistura(G2, G1, .25+.75*sorte.random()))*tom))
    f.append(tuple(range(3*k,4*k))); cr.append(mistura(G1, CLARO, .22)*tom)
    # Sentido das faces para fora.
    m = v.mean(0); f = [q if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@(v[list(q)].mean(0)-m) > 0 else q[::-1] for q in f]
    b.poe(v, f, cr, peso)

# ---------- Núcleo aceso, casca azul com frestas e visor escuro ----------
V = Volume((-.5,.18,-.5), (.5,1.14,.5), .02); V.junta(V.elipse(C,(R*.97,R*.94,R*.95)), .01)
v, f = V.malha(700, 1)
def cor_bola(p, n):
    d = (p-C)/np.linalg.norm(p-C, axis=1, keepdims=True); az = np.degrees(np.arctan2(d[:,0], d[:,2])); el = np.degrees(np.arcsin(np.clip(d[:,1],-1,1)))
    r = mistura(G3, G2, suave(d[:,1], -.8, .8)[:,None]); fresta = np.abs(np.sin(d[:,0]*6+d[:,1]*4)*np.sin(d[:,1]*7-d[:,2]*5+1)) < .16
    r = mistura(r, NUC, (.75*fresta)[:,None]); visor = (np.abs(az) < 66)*(np.abs(el-6-.04*az) < 21); return mistura(r, VISOR, (1.*visor)[:,None])
# As frestas são peças de luz: quando ele carrega, o núcleo clareia por elas.
cr = b.pinta(v, f, cor_bola, .5, 2); m = v[np.array(f)].mean(1); d = (m-C)/np.linalg.norm(m-C, axis=1, keepdims=True)
az = np.degrees(np.arctan2(d[:,0], d[:,2])); el = np.degrees(np.arcsin(np.clip(d[:,1],-1,1)))
acesa = (np.abs(np.sin(d[:,0]*6+d[:,1]*4)*np.sin(d[:,1]*7-d[:,2]*5+1)) < .3) & ~((np.abs(az) < 70)&(np.abs(el-6) < 25)); f = [tuple(q) for q in f]
b.poe(v, [q for q, k in zip(f, acesa) if not k], [c for c, k in zip(cr, acesa) if not k], 'nucleo')
b.poe(v, [q for q, k in zip(f, acesa) if k], [mistura(rgb(0x0f5fae), rgb(0x1c9be8), sorte.random()) for k in acesa if k], 'nucleo', luz=True)
b.esfera(C, (R*.8,)*3, rgb(0x5fd6ff), 'nucleo', 9, luz=True)                         # aparece quando as placas abrem
for az, el, r in ((-19,10,.088),(37,4,.034)):                                        # olho grande à direita dele, pequeno à esquerda
    d = polar(az, el); b.esfera(C+d*R*.96, (r,r,r*.42), rgb(0x3fc8ff), 'nucleo', 12, luz=True, frente=d); b.esfera(C+d*(R*.96+r*.22), (r*.8,r*.8,r*.3), rgb(0xeafcff), 'nucleo', 10, luz=True, frente=d)
# ---------- Placas ----------
for i, (az, el, ponta, L, W, E, alto) in enumerate(PLACAS): d = polar(az, el); lasca(C+d*(R+alto), d, ponta, L, W, E, f'p{i}', 1.04 if el > 20 else .95, 6 if i % 3 else 5)
for az, el, ponta, L, W, E in ((40,64,(.6,.5,-.4),.2,.13,.09),(-64,50,(-.6,.9,0),.2,.15,.1),(-60,-44,(-.5,-.4,.2),.24,.18,.09),(52,-46,(.6,-.3,.2),.24,.18,.09),(-176,66,(0,.7,-1),.28,.2,.1),(-140,-36,(-.4,-.6,-.4),.24,.2,.1),(140,-40,(.4,-.5,-.4),.24,.2,.1),(92,42,(.8,.6,-.3),.2,.16,.09)):
    d = polar(az, el); lasca(C+d*(R+.005), d, ponta, L, W, E, 'nucleo', .9, 5)

# ---------- Braços, garras de três dedos, pernas dobradas e pés em ponta ----------
def osso(p, q, r0, r1, peso, tom=1., n=5):
    p, q = A(*p), A(*q); d = q-p; b.tubo([p-d*.06, p+d*.3, p+d*.75, q+d*.05], [r0*.62, r0, r1*1.02, r1*.6], np.array([G2,mistura(G2,G1,.8),G1,G2])*tom, peso, n)
for s, l in ((-1,'A'),(1,'B')):
    J = {n: A(*JUNTAS[n+l][1:]) for n in ('braco','ante','mao','coxa','canela','pe')}
    osso(J['braco'], J['ante'], .05, .046, 'braco'+l); osso(J['ante'], J['mao'], .058, .064, 'ante'+l, 1.08)
    m = J['mao']+A(s*.01,-.02,.015); b.esfera(m, (.062,.052,.058), G1, 'mao'+l, 6)
    for dx, dz in ((-.045,.03),(.012,.055),(.055,.02)):
        a = m+A(s*dx,-.02,dz); q = a+A(s*(dx*.9+.012),-.035,.05); u = q+A(-s*.012,-.075,.012); b.tubo([a,q,u], [.026,.03,.004], np.array([G2,G1,CLARO]), 'mao'+l, 5)
    osso(J['coxa'], J['canela'], .056, .058, 'coxa'+l, .95); osso(J['canela'], J['pe'], .056, .045, 'canela'+l)
    b.esfera(J['canela']+A(0,.005,.015), (.05,.048,.045), mistura(G1,CLARO,.3), 'canela'+l, 5)
    p = J['pe']; x = p[0]; v = np.array([(x-.062,0,-.09),(x+.062,0,-.09),(x+.085,0,.05),(x+s*.02,0,.21),(x-.085,0,.05),(x-.04,.085,-.07),(x+.04,.085,-.07),(x+.05,.075,.03),(x-.05,.075,.03)])
    f = [(0,1,2,3,4),(5,6,7,8),(0,1,6,5),(1,2,7,6),(4,0,5,8),(2,3,7),(3,4,8),(3,8,7)]; c0 = v.mean(0)
    f = [q if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])@(v[list(q)].mean(0)-c0) > 0 else q[::-1] for q in f]; b.poe(v, f, [G3,CLARO*.9,G2,G2,G2,G1,G1,mistura(G1,CLARO,.5)], 'pe'+l)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/estilhaco', [('frente',(0,.7,7),(0,.62,0),1.5),('lado',(7,.7,0),(0,.62,0),1.5),('costas',(0,.7,-7),(0,.62,0),1.5),('rosto',(-1.5,1.1,4),(0,.68,.05),1.1),('jogo',(2.5,6,5),(0,.6,0),1.6),('perto',(3,1.6,3.4),(0,.62,0),1.4)])
    folha(sys.argv[-1]+'/estilhaco', ['frente','lado','costas','rosto','jogo','perto'])
