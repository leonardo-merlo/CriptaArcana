"""Cogumelo Velho. Referência: docs/referencias/cogumelo-velho-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P cogumelo.py [-- fotos PASTA]

Mesmas juntas dos humanos, mais o chapéu, que balança. A mordida do chapéu fica do lado esquerdo dele (x positivo).
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, espelha, folha, fotografa, mistura, rgb, suave, uni
from conchas import Mancha
from mechas import curva

JUNTAS = espelha({'bacia': (None,0,.5,0), 'torso': ('bacia',0,.6,0), 'cabeca': ('torso',0,1.0,0), 'queixo': ('cabeca',0,1.02,.2), 'chapeu': ('cabeca',0,1.34,-.02)},
                 {'braco': ('torso',.62,1.02,-.02), 'ante': ('braco',.62,.56,-.02), 'mao': ('ante',.62,.17,-.02),
                  'coxa': ('bacia',.3,.52,.02), 'canela': ('coxa',.3,.31,.02), 'pe': ('canela',.3,.12,.02)})
N = list(JUNTAS)
RAIOS = {n: .34 if n in ('bacia','torso','cabeca') else .17 for n in N}
b = Bicho(JUNTAS, RAIOS, {'cabeca': (0,1.3,.1), 'queixo': (0,.95,.5), 'chapeu': (0,1.8,0), **{'mao'+l: (s*.62,-.1,.03) for s, l in ((-1,'A'),(1,'B'))}, **{'pe'+l: (s*.31,.04,.3) for s, l in ((-1,'A'),(1,'B'))}})
sorte = np.random.default_rng(5); ruga = Mancha(9, 6)
CARNE, CARNE2, CARNE3, PINTA = rgb(0xc9ab8c), rgb(0xe9d2b2), rgb(0x8a6c58), rgb(0x8a7163)
VERM, VERM2, VERM3 = rgb(0x9c342c), rgb(0xb9483a), rgb(0x6d2227)
CREME, LAMELA, LAMELA2, SOLA = rgb(0xf0dab2), rgb(0xb98a55), rgb(0x6b4630), rgb(0x7d5a68)

PINTAS = []
def pinta_de(centros): PINTAS.extend((A(*c), r) for c, r in centros)
def pele(p, n):
    r = mistura(CARNE3, CARNE, suave(n[:,1]*.6+n[:,2]*.25, -.9, .3)[:,None]); r = mistura(r, CARNE2, (suave(n[:,1]+.5*n[:,2]+.12*ruga(p), .1, 1.1)*.8)[:,None])
    for c, s in PINTAS: r = mistura(r, PINTA, (suave(np.linalg.norm(p-c, axis=1), s*1.5, s*1.2)*.85)[:,None])
    return mistura(r, CARNE3*.92, suave(p[:,1], .14, .02)[:,None]*.6)

# ---------- Corpo: barriga em pera e ombros caídos ----------
V = Volume((-1.15,-.03,-.75), (1.15,1.35,.75), .021); e, c = V.elipse, V.capsula
V.junta(e((0,.52,.0),(.56,.4,.57)), .03).junta(e((0,.86,-.04),(.46,.34,.42)), .16).junta(e((0,1.08,-.06),(.4,.26,.36)), .12)
V.junta(c((.3,1.06,-.04),(.54,1.0,-.02),.2,.19,'s'), .1)
v, f = V.malha(1350, 1)
pinta_de([((-.34,.62,.46),.09),((.16,.42,.55),.07),((.4,.72,.34),.08),((-.12,.3,.52),.06),((.3,.26,.45),.07),((-.45,.38,.3),.08),((.38,.62,-.42),.1),((-.3,.5,-.5),.11),((.05,.72,-.45),.08),((-.12,.34,-.52),.09)])
w = np.zeros((len(v), len(N))); y = v[:,1]
wt = suave(y, .42, .8); w[:, N.index('torso')] = wt; w[:, N.index('bacia')] = 1-wt
b.arvore('corpo', v, f); b.poe(v, f, b.pinta(v, f, pele, .8), w)

# ---------- Mãos largas de quatro dedos e pés gordos ----------
for s, l in ((-1,'A'),(1,'B')):
    # Braço à parte: fica por fora da barriga e se levanta sem puxar a pele dela.
    V = Volume((s*.62-.3,.0,-.32), (s*.62+.3,1.3,.3), .019); e, c = V.elipse, V.capsula; PINTAS.clear()
    V.junta(e((s*.6,1.0,-.02),(.21,.23,.21)), .03).junta(c((s*.62,.96,-.02),(s*.62,.58,-.01),.185,.165), .05).junta(c((s*.62,.58,-.01),(s*.62,.2,-.02),.165,.145), .04)
    pinta_de([((s*(.62+x),y_,z),q) for x, y_, z, q in ((.02,.86,.17,.07),(-.07,.62,.16,.06),(.1,.48,.12,.055),(.18,.76,-.02,.08),(.13,.62,-.13,.07),(-.03,.4,-.17,.07),(.05,.3,.14,.05))])
    v, f = V.malha(620, 1); b.arvore('braco'+l, v, f); b.poe(v, f, b.pinta(v, f, pele, .8, 2), b.pesos(v, ['torso','braco'+l,'ante'+l], 6))
    b.tubo([(s*.3,.5,.02),(s*.3,.31,.02),(s*.3,.1,.03)], [.21,.2,.17], np.array([CARNE*.85,CARNE*.95,CARNE]), b.pesos(np.array([(s*.3,.5,.02),(s*.3,.31,.02),(s*.3,.1,.03)]), ['coxa'+l,'canela'+l], 6), 9)
    V = Volume((s*.86-.34,-.03,-.3), (s*.86+.34,.42,.42), .0165); e, c = V.elipse, V.capsula
    V.junta(c((s*.86,.3,.05),(s*.87,.2,.08),.15,.17), .03).junta(e((s*.87,.17,.09),(.19,.13,.16)), .03)
    for i, d in enumerate((-.145,-.05,.05,.145)): V.junta(c((s*.87+d,.13,.15),(s*.87+d*1.25,.055,.24-.25*abs(d)),.058,.052), .012)
    V.junta(c((s*.72,.17,.1),(s*.64,.07,.2),.058,.05), .02); v, f = V.malha(520, 1); v = v+A(-s*.24,-.13,-.07)
    b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(pele(p, n), PINTA*1.05, (suave(p[:,2]+.4*(.1-p[:,1]), .19, .26)*.45)[:,None]), .8, 3), 'mao'+l)
    V = Volume((s*.36-.3,-.03,-.2), (s*.36+.3,.3,.5), .0165); e, c = V.elipse, V.capsula
    V.junta(c((s*.35,.17,.06),(s*.37,.09,.16),.15,.12), .03)
    for d, r in ((-.13,.062),(-.045,.075),(.045,.072),(.13,.06)): V.junta(c((s*.37+d,.08,.2),(s*.37+d*1.2,.066,.31-.3*abs(d)),r,r), .012)
    V.corta(V.y+0*V.x+0*V.z, .004); v, f = V.malha(480, 1); v = v+A(-s*.06,0,-.04)
    b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(pele(p, n), SOLA, (n[:,1] < -.6)[:,None]*1.), .8, 4), 'pe'+l)

# ---------- Cara caída: bochechas pendentes, boca aberta para baixo, pálpebras pesadas ----------
H = Volume((-.62,.62,-.5), (.62,1.5,.78), .0155); e, c = H.elipse, H.capsula
H.junta(e((0,1.16,.06),(.43,.33,.44)), .03).junta(e((.3,1.0,.3),(.15,.21,.17),'s',.1), .06).junta(e((.36,.88,.27),(.12,.15,.14),'s'), .04)
H.junta(c((.05,1.33,.45),(.27,1.27,.4),.065,.06,'s'), .03).junta(c((0,1.29,.47),(0,1.18,.55),.055,.075), .05)              # sobrancelha e nariz achatado
H.junta(c((.07,1.17,.53),(.25,1.0,.46),.05,.06,'s'), .03)                                                                    # vinco do nariz à boca
H.corta(e((.17,1.225,.5),(.085,.05,.09),'s'), .02)
H.corta(c((-.12,1.05,.62),(.12,1.05,.62),.09,.09), .015).corta(c((.12,1.05,.6),(.2,.97,.56),.075,.045,'s'), .02)
v, f = H.malha(1700, 1); PINTAS.clear(); pinta_de([((-.36,1.12,.38),.055),((.4,1.0,.38),.05),((-.4,.88,.36),.045),((.1,1.38,.4),.04),((-.42,1.24,.1),.07),((.42,1.2,.08),.08)])
def cara(p, n):
    r = pele(p, n); boca = suave(np.hypot(np.maximum(0, np.abs(p[:,0])-.13), (p[:,1]-1.05+.35*np.maximum(0, np.abs(p[:,0])-.1))*1.0), .1, .075)*suave(p[:,2], .565, .53)*(p[:,2] > .3)
    r = mistura(r, rgb(0x4a1c22), boca[:,None]); return mistura(r, rgb(0x6b4f4a), (suave(np.hypot(np.abs(p[:,0])-.17, (p[:,1]-1.225)*1.4), .1, .06)*.75)[:,None])
b.arvore('cara', v, f); b.poe(v, f, b.pinta(v, f, cara, .8, 2), 'cabeca')
b.tubo(curva([(-.17,.99,.5),(0,1.015,.555),(.17,.99,.5)], 7), [.03,.05,.06,.062,.06,.05,.03], rgb(0xa35a5c), 'queixo', 6, achata=.55)           # língua
for x, L in ((-.07,.05),(.05,.035)): b.tubo([(x,1.0,.58),(x,1.0+L*.7,.59),(x,1.0+L,.585)], [.022,.02,.01], rgb(0xe8d3a0), 'queixo', 5)
Q = Volume((-.42,.68,.1), (.42,1.12,.76), .0145); e, c = Q.elipse, Q.capsula
Q.junta(c((-.12,.945,.58),(.12,.945,.58),.055,.055), .02).junta(c((.12,.945,.58),(.27,.9,.44),.055,.06,'s'), .03).junta(e((0,.86,.46),(.27,.12,.16)), .05)
v, f = Q.malha(620, 1); PINTAS.clear(); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(pele(p, n), rgb(0xb98a80), (suave(p[:,1], .93, .97)*suave(p[:,2], .5, .56)*.4)[:,None]), .8, 6), 'queixo')
for s in (-1, 1):
    o = A(s*.168,1.218,.445); d = uni(A(s*.22,-.05,1)); b.esfera(o, (.075,.052,.05), rgb(0xd9b84a), 'cabeca', 9, frente=d); b.esfera(o+d*.045+A(0,-.008,0), (.03,.03,.014), rgb(0xffd23a), 'cabeca', 7, luz=True, frente=d); b.esfera(o+d*.056+A(0,-.008,0), (.014,.018,.008), rgb(0x20120c), 'cabeca', 5, frente=d)
    # Pálpebra de cima quase fechada, caída para fora, e a bolsa embaixo.
    for k, (dy, r, cor) in enumerate(((.034,.036,CARNE*1.02),(.075,.026,CARNE2*.96))): b.tubo(curva([o+A(-s*.085,dy-.004,.028), o+A(0,dy+.004,.062), o+A(s*.09,dy-.034,.01)], 5), [r*.4,r*.95,r*1.1,r,r*.4], cor, 'cabeca', 5)
    for k in range(2): b.tubo(curva([o+A(-s*.08,-.045-.028*k,.035+.01*k), o+A(0,-.066-.034*k,.055+.016*k), o+A(s*.09,-.05-.034*k,.01)], 5), [.006,.017,.02,.016,.005], mistura(CARNE, PINTA, .3+.3*k), 'cabeca', 4)

# ---------- Chapéu torto, mordido do lado esquerdo dele ----------
def perfil(R): return np.interp(R, [0,.2,.45,.7,.92,1.06,1.12], [2.0,1.94,1.77,1.58,1.42,1.3,1.23])
def torto(x, z, th): return .07+.055*x+.02*z+.2*np.clip(z-.25, 0, 1)*np.exp(-(x/.55)**2)+.035*np.sin(3*th+1)*np.clip(np.hypot(x,z), 0, 1)
C_ = Volume((-1.25,1.0,-1.2), (1.25,2.12,1.2), .026); th = np.arctan2(C_.x, C_.z); R = np.hypot(C_.x-.02, C_.z)*(1+.035*np.sin(5*th+.6)+.02*np.sin(9*th)); yt = perfil(R)+torto(C_.x, C_.z, th); yb = np.interp(R, [0,.4,.75,1.02,1.1], [1.36,1.36,1.28,1.17,1.15])+torto(C_.x, C_.z, th)
C_.d = np.maximum(np.maximum((C_.y-yt)*.78, (yb-C_.y)*.9), (R-1.1)*.9).astype(np.float32)
for a in (.5,1.55,2.6,3.5,4.4,5.5): C_.corta(C_.capsula((np.sin(a)*1.02,1.45,np.cos(a)*1.02),(np.sin(a)*1.16,1.05,np.cos(a)*1.16),.014,.035), .01)           # rachas da borda
for p, r in (((.8,1.6,.3),.18),((.68,1.74,.22),.11),((.88,1.52,.46),.16),((.74,1.62,.48),.13),((.95,1.5,.2),.12),((.68,1.72,.36),.1)): C_.corta(C_.elipse(p, (r,r*1.25,r)), .008)
v, f = C_.malha(1900, 1)
def chapeu(p, n):
    R = np.hypot(p[:,0]-.02, p[:,2]); t = np.arctan2(p[:,0], p[:,2]); topo = p[:,1]-perfil(R)-torto(p[:,0], p[:,2], t)
    r = mistura(VERM, VERM2, (suave(n[:,1]+.16*ruga(p*1.4), .35, 1.05)*.8)[:,None]); r = mistura(r, VERM3, (suave(R, .96, 1.1)*.55)[:,None])
    r = mistura(r, LAMELA2, (n[:,1] < -.25)[:,None]*1.); miolo = (topo < -.045)*(n[:,1] > -.3)*(p[:,0] > .5)*(R < 1.03)*(np.abs(p[:,2]-.32) < .42)
    return mistura(r, CREME*.93, miolo[:,None]*1.)
b.arvore('chapeu', v, f); b.poe(v, f, b.pinta(v, f, chapeu, 1.2, 8), 'chapeu')
for i in range(44):                                                                                                               # lamelas
    a = 2*np.pi*(i+.5)/44; d = A(np.sin(a),0,np.cos(a)); P = []
    for r in (.4,.62,.84,1.03):
        q, n = b.raio('chapeu', d*r+A(0,.9,0), (0,1,0))
        if q is None: break
        P.append(q-A(0,.012,0))
    if len(P) == 4: b.tubo(P, [.018,.028,.034,.02], np.array([LAMELA*.6,LAMELA*.85,LAMELA*1.08,LAMELA*1.15]), 'chapeu', 4, achata=1.5)
def placa_(arv, a, r, tam, peso, seme, meio=(0,0), larg=1.5, alto=.022):
    """Escama creme de contorno irregular, assentada no chapéu."""
    s_ = np.random.default_rng(seme); o = A(np.sin(a)*r+meio[0], 0, np.cos(a)*r+meio[1]); L = A(np.cos(a),0,-np.sin(a)); D = A(np.sin(a),0,np.cos(a)); T = np.linspace(0, 2*np.pi, 12)[:-1]; V_ = []; B_ = []
    for k in ((.5, 1.), (1., .75), (1.03, -.6)):
        for t in T+0:
            g = 1+.24*np.sin(3*t+seme)+.14*np.sin(5*t+2*seme); q, n = b.raio(arv, o+(L*np.cos(t)*larg+D*np.sin(t))*tam*g*k[0]+A(0,3,0), (0,-1,0))
            if q is None or (len(V_) >= 11 and q[1] < V_[len(V_) % 11][1]-.35): q, n = (V_[-11], A(0,0,0)) if len(V_) >= 11 else (None, None)
            if q is None: return
            V_.append(q+n*alto*k[1])
    m = 11; V_.append(np.mean(V_[:m], 0)); F = [(33,j,(j+1)%m) for j in range(m)]+[(i*m+j,(i+1)*m+j,(i+1)*m+(j+1)%m,i*m+(j+1)%m) for i in range(2) for j in range(m)]; V_ = np.array(V_); q = F[0]
    if np.cross(V_[q[1]]-V_[q[0]], V_[q[2]]-V_[q[0]])[1] < 0: F = [x[::-1] for x in F]
    b.poe(V_, F, [np.clip(CREME*s_.uniform(.94,1.05)*(1 if i < 2*m else .82), 0, 1) for i in range(len(F))], peso)
for i, (a, r, tam, lg) in enumerate(((-.35,.55,.17,1.6),(.32,.72,.085,1.4),(-1.0,.92,.1,1.7),(.3,.12,.13,1.3),(-.75,.98,.07,1.5),(1.75,.42,.09,1.4),(2.5,.6,.17,1.5),(3.4,.75,.1,1.5),(4.1,.55,.14,1.4),(4.75,.85,.1,1.5),(2.1,.92,.1,1.5),(3.0,.95,.07,1.6),(5.35,.3,.07,1.3),(3.9,.95,.07,1.5))): placa_('chapeu', a, r, tam, 'chapeu', i+1, larg=lg)

# ---------- Cogumelos pequenos nas costas e nos ombros ----------
def filho(o, d, h, R, peso, i):
    o = A(*o); d = uni(d); topo = o+d*h; b.tubo(curva([o-d*.05, o+d*h*.5+A(0,-.012,0), topo+d*R*.1], 4), [R*.3,R*.22,R*.2,R*.26], np.array([CARNE*.8,CARNE,CARNE2,CARNE2*.95]), peso, 6)
    l = uni(np.cross(d, (.3,.2,1))); u = np.cross(l, d); T = [(R*.1,R*.62),(R*.55,R*.47),(R*.9,R*.17),(R,-.02),(R*.86,-R*.08),(R*.25,R*.12)]; n = 10; V_ = []; C1 = []
    for k, (r, h_) in enumerate(T):
        for j in range(n): t = 2*np.pi*j/n; V_.append(topo+(l*np.cos(t)+u*np.sin(t))*r+d*h_)
    F = [tuple(range(n-1,-1,-1))]+[(k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j) for k in range(5) for j in range(n)]; V_ = np.array(V_)
    cs = [VERM2]+[c_*sorte.uniform(.93,1.07) for c_ in [VERM2]*n+[VERM]*n+[VERM*.8]*n+[LAMELA*1.1]*n+[LAMELA*.7]*n]; q = F[1]
    if np.cross(V_[q[1]]-V_[q[0]], V_[q[2]]-V_[q[0]])@d < 0: F = [x[::-1] for x in F]
    b.poe(V_, F, np.clip(cs, 0, 1), peso)
    for t, r, g in ((.6+i,.62,.2),(2.6+i,.5,.16),(4.3+i,.68,.17),(5.6+i,.25,.15)):
        m = topo+(l*np.cos(t)+u*np.sin(t))*R*r+d*np.interp(r, [.1,.55,.9], [.62,.47,.17])*R; fr = uni(d+(l*np.cos(t)+u*np.sin(t))*.75*r); b.esfera(m, (R*g,R*g,R*.07), CREME, peso, 6, frente=fr)
for i, (x, y, z, d, h, R) in enumerate(((-.1,.98,-.36,(-.1,1.1,-.75),.2,.25),(.2,.86,-.42,(.25,1,-.7),.17,.2),(-.3,.74,-.44,(-.3,1,-.8),.13,.13),(.02,.62,-.56,(0,1,-.9),.12,.12),(.44,1.06,-.24,(.6,1,-.5),.13,.14),(.72,.8,-.16,(.8,.9,-.4),.13,.13),(-.44,1.06,-.24,(-.6,1,-.5),.14,.15),(-.72,.8,-.16,(-.8,.9,-.4),.12,.13))):
    t = 'torso' if abs(x) < .5 else 'braco'+('A' if x < 0 else 'B'); q, n = b.perto('corpo' if t == 'torso' else t, (x,y,z)); filho(q, d, h, R, t, i)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    d = sys.argv[-1]+'/cogumelo'
    fotografa(d, [('frente',(0,1.0,9),(0,1.0,0),2.5),('lado',(9,1.0,0),(0,1.0,0),2.5),('costas',(0,1.0,-9),(0,1.0,0),2.5),('rosto',(1.6,1.0,4),(0,1.15,.2),1.5),('jogo',(3,6,6),(0,.95,0),2.7),('outro',(4,1.6,4),(.2,1.3,0),2.2)])
    folha(d, ['frente','lado','costas','rosto','jogo','outro'])
