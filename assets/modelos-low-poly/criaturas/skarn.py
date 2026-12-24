"""Skarn, chefe da Geleira. Referência: docs/referencias/skarn-v1.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P skarn.py [-- fotos PASTA]

Tronco erguido, garras no chão à frente. O tronco continua abaixo do piso, porque na luta ele sai do gelo.
A cauda é modelada reta para trás, em segmentos. O jogo a enrola ou a faz sair da água.
Chifre inteiro do lado esquerdo dele (B, x positivo), quebrado do direito.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, cauda, espelha, folha, fotografa, mistura, rgb, suave, uni

NC, PASSO, CY, CZ = 11, .92, .5, -.75
CAUDA = [(0, CY, CZ-PASSO*i) for i in range(NC)]
JUNTAS = espelha({'bacia': (None,0,.3,-.3), 'torso': ('bacia',0,1.25,-.22), 'peito': ('torso',0,2.1,-.08), 'pesc': ('peito',0,2.95,.2), 'nuca': ('pesc',0,3.42,.55), 'cabeca': ('nuca',0,3.72,.92), 'queixo': ('cabeca',0,3.6,1.12)},
                 {'braco': ('peito',1.12,2.5,.05), 'ante': ('braco',1.42,1.5,.12), 'mao': ('ante',1.34,.52,.85)})
JUNTAS.update(cauda(None, CAUDA))
N = list(JUNTAS); LADOS = ((-1,'A'),(1,'B'))
R0 = {'bacia':.8,'torso':.8,'peito':.95,'pesc':.52,'nuca':.42,'cabeca':.4,'queixo':.2,'braco':.4,'ante':.33,'mao':.3}
raio_c = lambda t: .74*(1-t)**.62*(.93+.07*np.cos(t*3))+.05      # t: 0 na raiz, 1 na ponta
b = Bicho(JUNTAS, {n: raio_c((int(n[1:])-1)/NC) if n[1:].isdigit() else R0[n[:-1] if n[-1] in 'AB' else n] for n in N},
          {'cabeca': (0,3.72,1.9), 'queixo': (0,3.42,1.8), f'c{NC}': (0,CY,CZ-PASSO*NC), **{'mao'+l: (s*1.36,.2,1.6) for s, l in LADOS}})
sorte = np.random.default_rng(21)
AZUL, AZUL2, AZUL3 = rgb(0x26345f), rgb(0x131a38), rgb(0x44558a)
OSSO, OSSO2, OSSO3 = rgb(0x8f8276), rgb(0x59504f), rgb(0xb8aa96)
NEVE, NEVE2 = rgb(0xc4cdf0), rgb(0x8493cc)
GELO, GELO2, GELO3 = rgb(0x4ba6e6), rgb(0x86cdf8), rgb(0x2a68b4)
CHIFRE, CHIFRE2, UNHA = rgb(0x857058), rgb(0x4a3d34), rgb(0xc0ab8c)
FOGO, FOGO2, AMBAR = rgb(0xe2520a), rgb(0xffa52a), rgb(0xd86a08)
def azul(p, n): return mistura(mistura(AZUL2*.8, AZUL*.85, suave(n[:,1]+.35*n[:,2], -.7, .7)[:,None]), AZUL, (suave(n[:,1], .5, 1)*.5)[:,None])
def osso(p, n): return mistura(OSSO2, OSSO, suave(n[:,1]+.6*n[:,2], -.8, .6)[:,None])

def placa(o, n, d, L, W, cor, peso, ergue=.22, neve=0, grosso=.16):
    """Escama larga com quilha: nasce em o, segue d, encostada na raiz e solta na ponta."""
    n = uni(n); d = np.asarray(d, float); d = uni(d-n*(d@n)); l = uni(np.cross(d, n)); o = np.asarray(o, float)-n*W*.1; e = uni(d+n*ergue)
    m, m2 = o+e*L*.4, o+e*L*.74
    v = [o-l*W*.4, o+n*W*grosso, o+l*W*.4, m-l*W*.52, m+n*W*grosso, m+l*W*.52, m2-l*W*.33, m2+n*W*grosso*.7, m2+l*W*.33, o+e*L, m-n*W*.1]
    f = [(0,1,4,3),(1,2,5,4),(3,4,7,6),(4,5,8,7),(6,7,9),(7,8,9),(0,3,10),(3,6,10),(6,9,10),(9,8,10),(8,5,10),(5,2,10),(2,0,10),(0,2,1)]
    k = [.5,.62,.5,.84,1.0,.78,1.08,1.2,1.0,1.55,.4]; c = [np.clip(cor*q, 0, 1) for q in k]
    if neve:
        for i in (0,1,2,3,4,5): c[i] = mistura(c[i], NEVE*(1 if i in (1,4) else .9), neve)
    v = np.array(v); r = []
    for q in f:
        nf = np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]]); fora = n if 10 not in q else -n
        if q == (0,2,1): fora = -d
        r.append(q if nf@fora > 0 else q[::-1])
    b.poe(v, r, c, np.repeat(np.atleast_2d(b.fixo(peso, 1) if isinstance(peso, str) else peso)[:1], len(v), 0))
def cristal(o, d, L, W, peso, claro=0., n=6):
    d = uni(d); o = np.asarray(o, float); w = b.fixo(peso, 4) if isinstance(peso, str) else np.repeat(np.atleast_2d(peso)[:1], 4, 0)
    q = np.array([mistura(GELO3, GELO, .4), mistura(GELO, GELO2, .15+claro), mistura(GELO, GELO2, .55+claro*.5), GELO2]); base = sum(map(len, b.camadas['corpo'][2]))
    b.tubo([o-d*L*.2, o+d*L*.2, o+d*L*.6, o+d*L], [W*.36, W*.5, W*.42, W*.03], q, w, n, cima=(0,0,1) if abs(d[1]) > .8 else (0,1,0), achata=.72)
def monte(o, n, r, h, peso):
    """Neve assentada: calota facetada de borda irregular."""
    n = uni(n); u = uni(np.cross(n, (0,.2,1))); w = np.cross(n, u); o = np.asarray(o, float); v = [o+n*h]; m = 9; c = [NEVE]
    for k, hh, cc in ((.55,.8,NEVE),(1,-.25,NEVE2)):
        for i in range(m): a = 2*np.pi*i/m; q = r*k*sorte.uniform(.8,1.18); v.append(o+(u*np.cos(a)*q+w*np.sin(a)*q)+n*h*hh); c.append(cc)
    f = [(0,1+i,1+(i+1)%m) for i in range(m)]+[(1+i,1+m+i,1+m+(i+1)%m,1+(i+1)%m) for i in range(m)]; v = np.array(v)
    if np.cross(v[1]-v[0], v[2]-v[0])@n < 0: f = [q[::-1] for q in f]
    b.poe(v, f, c, np.repeat(np.atleast_2d(b.fixo(peso,1) if isinstance(peso, str) else peso)[:1], len(v), 0))

# ---------- Tronco e pescoço ----------
V = Volume((-1.75,-.95,-1.35), (1.75,4.05,1.5), .058); e, c = V.elipse, V.capsula
V.junta(c((0,-.8,-.35),(0,1.25,-.25),.86,.8), .1).junta(e((0,1.75,-.12),(.95,.7,.76)), .25).junta(e((0,2.3,-.05),(1.05,.62,.78)), .22).junta(e((.95,2.5,-.02),(.42,.42,.44),'s'), .22)
V.junta(c((0,2.6,.0),(0,3.3,.42),.68,.47), .22).junta(c((0,3.3,.42),(0,3.66,.86),.46,.36), .12)
v, f = V.malha(1100, 1); b.arvore('tronco', v, f); tr = ['bacia','torso','peito','pesc','nuca']
b.poe(v, f, b.pinta(v, f, azul), b.pesos(v, tr))
def eixo(y): return A(0, y, np.interp(y, [-.8,1.25,2.2,2.7,3.3,3.66], [-.35,-.25,-.08,.05,.42,.86]))
def casca(y, a):
    a = np.radians(a); d = A(np.sin(a), 0, np.cos(a)); q, n = b.raio('tronco', eixo(y)+d*3, -d); return q, n
# Ventre em placas de osso, em V, uma sobre a outra.
niveis = [(-.35,.6),(.05,.62),(.45,.63),(.85,.64),(1.22,.66),(1.58,.7),(1.93,.72),(2.27,.7),(2.58,.6),(2.85,.5),(3.08,.42),(3.28,.35)]
for i, (y, larg) in enumerate(niveis):
    h = .5 if y < 2.6 else .36; X = np.linspace(-1, 1, 7); lin = []
    for dy, sai, k in ((h,.02,.72),(h*.45,.075,.9),(0,.1,1.12)):
        for x in X:
            yy = y+dy-(1-abs(x))*.2*(1 if y < 2.7 else .7)
            q, n = b.raio('tronco', A(x*larg, yy, 4), (0,0,-1))
            if q is None: q, n = A(x*larg, yy, eixo(yy)[2]+.3), A(0,0,1)
            lin.append((q+uni(n*A(1,.5,1)+A(0,0,.6))*sai*(1-.45*abs(x)), OSSO*k*(1.05-.14*abs(x))))
    P = np.array([q for q, _ in lin]); C = [np.clip(k*sorte.uniform(.96,1.04), 0, 1) for _, k in lin]
    # A borda de baixo dobra para dentro e faz a sombra entre as placas.
    P = np.concatenate([P, P[14:21]-A(0,.02,.13)]); C += [OSSO2*.5]*7
    F = [(r*7+j, (r+1)*7+j, (r+1)*7+j+1, r*7+j+1) for r in range(3) for j in range(6)]
    b.poe(P, F, C, b.pesos(P, tr))
# Fenda acesa no peito.
q, n = b.raio('tronco', A(0,2.2,4), (0,0,-1)); z0 = q[2]+.17
def fagulha(P, cor, z, luz=True):
    v = [A(0,2.18,z+.03)]+[A(x,y,z-.05*abs(x)*3+(2.2-y)*-.1) for x, y in P]; m = len(P); b.poe(np.array(v), [(0,1+i,1+(i+1)%m) if np.cross(np.array(v[1])-v[0], np.array(v[2])-v[0])[2] > 0 else (0,1+(i+1)%m,1+i) for i in range(m)], cor, 'peito', luz=luz)
ESTR = [(0,1.62),(.06,1.95),(.17,2.02),(.1,2.14),(.33,2.5),(.13,2.33),(.03,2.42),(-.04,2.32),(-.27,2.56),(-.13,2.2),(-.2,2.06),(-.07,2.02)]
K = lambda a, c_: [(x*a, 2.1+(y-2.1)*c_) for x, y in ESTR]
fagulha(K(1.15,.98), rgb(0x3a1c12), z0-.05, False); fagulha(K(.8,.8), FOGO, z0-.03); fagulha(K(.36,.52), FOGO2, z0-.015)
# Escamas dos lados e das costas, maiores e mais soltas em cima, como uma juba.
for y, na, L, W, erg in ((-.1,9,.66,.66,.1),(.35,9,.66,.66,.12),(.8,10,.68,.64,.14),(1.22,10,.7,.64,.16),(1.62,11,.74,.62,.2),(2.0,11,.8,.62,.24),(2.36,12,.86,.6,.28),(2.7,11,.86,.54,.34),(2.98,10,.8,.48,.36),(3.22,9,.72,.42,.36),(3.44,8,.62,.36,.34)):
    a0 = 54 if y < 2.6 else 46
    for i in range(na):
        a = a0+(360-2*a0)*(i+.5*(int(y*10)%2)*0+.0)/(na-1); q, n = casca(y+.12, a)
        if q is None: continue
        atras = abs(a-180) < 100
        nv = (.75 if sorte.random() < .4 else .25) if y > 2.3 and atras else 0
        placa(q, n, A(np.sin(np.radians(a))*.35, -1, np.cos(np.radians(a))*.35-(.35 if y > 2.6 else 0)), L*sorte.uniform(.92,1.1), W, mistura(AZUL, AZUL3, .35*sorte.random()), b.pesos(q, tr), erg, nv)
# Crista de cristais, da nuca à cintura, com neve no pé.
for y, L, W, inc in ((3.52,.55,.3,1.1),(3.2,.85,.42,.95),(2.82,1.15,.56,.75),(2.38,1.3,.64,.5),(1.92,1.1,.56,.25),(1.45,.85,.46,.05),(1.02,.6,.36,-.1)):
    q, n = casca(y, 180); w = b.pesos(q, tr); cristal(q-n*.05, A(0,inc,-1), L, W, w, .1)
    for s in (-1, 1): cristal(q+A(s*W*.42,-.08,.04), A(s*.5,inc*.8,-1), L*sorte.uniform(.5,.66), W*.62, w)
    if y > 1.7: monte(q+A(0,.12,.08), A(0,.7,-.7), W*.8, .14, w)

# ---------- Ombreiras, braços e garras ----------
V = Volume((-2.0,.2,-.6), (2.0,3.05,1.35), .05); c, e = V.capsula, V.elipse
V.junta(e((1.12,2.4,.03),(.36,.42,.4),'s'), .05).junta(c((1.18,2.3,.05),(1.42,1.55,.1),.4,.32,'s'), .1).junta(e((1.43,1.2,.3),(.36,.44,.38),'s'), .1).junta(c((1.42,1.4,.16),(1.35,.55,.82),.32,.25,'s'), .06)
v, f = V.malha(700, 1); b.arvore('braco', v, f); b.poe(v, f, b.pinta(v, f, azul, 1., 2), b.pesos(v, ['bracoA','bracoB','anteA','anteB']))
for s, l in LADOS:
    os_ = ['braco'+l,'ante'+l]
    def escama(a, bb, t, ang, L, W, erg, nv=0, dd=None):
        p = mistura(A(*a), A(*bb), t); t_ = uni(A(*bb)-A(*a)); u = uni(np.cross(t_, (0,0,1) if abs(t_[2]) < .7 else (0,1,0))); w = np.cross(t_, u); d = u*np.cos(ang)+w*np.sin(ang)
        q, n = b.raio('braco', p+d*1.2, -d)
        if q is None or q[0]*s < .3: return
        placa(q, n, t_ if dd is None else dd, L, W, mistura(AZUL, AZUL3, .4*sorte.random()), b.pesos(q, os_), erg, nv)
    o, c_, p = (s*1.15,2.45,.05), (s*1.42,1.5,.12), (s*1.35,.6,.8)
    for t, na, L, W in ((.38,7,.56,.52),(.78,7,.54,.48)):
        for i in range(na): escama(o, c_, t, 2*np.pi*(i+.5*(t>.5))/na, L, W, .2)
    for t, na, L, W in ((.05,7,.52,.46),(.38,7,.5,.42),(.7,6,.46,.38)):
        for i in range(na): escama(c_, p, t, 2*np.pi*(i+.5*(t>.3))/na, L, W, .2)
    # Três ombreiras em leque, a de cima com neve.
    for y, x, L, W, nv, ny in ((2.36,1.6,.8,.74,0,.15),(2.66,1.5,.86,.8,.3,.5),(2.9,1.16,.84,.84,.9,.9)):
        for dz in (-.44,.0,.42): placa((s*(x-abs(dz)*.3),y-abs(dz)*.1,.02+dz), (s*1,ny,dz*1.9), (s*.7,-.9,dz*.9), L, W, mistura(AZUL, AZUL3, .3), 'braco'+l, .13, nv)
    monte((s*1.02,2.9,-.05), (s*.45,1,-.1), .46, .16, 'braco'+l); monte((s*1.62,1.62,-.05), (s*.7,.8,-.3), .24, .1, 'ante'+l)
    for y, z, L in ((1.5,-.2,.6),(1.2,-.08,.46)): cristal((s*1.6,y,z), (s*.9,.75,-.6), L, .24, 'ante'+l)
    # Mão aberta no chão: três dedos à frente e um para dentro.
    X = s*1.35; V = Volume(A(X,.4,1.15)-A(.85,.45,.85), A(X,.4,1.15)+A(.85,.5,.95), .034); c, e = V.capsula, V.elipse; G = []
    V.junta(c((X,.62,.74),(X,.42,1.02),.27,.3), .05).junta(e((X,.36,1.08),(.4,.24,.34)), .06)
    for dx, dz, k in ((-.36,.42,.95),(-.02,.56,1.06),(.34,.42,.95)):
        r = .135*k; p0, p1, p2 = A(X+dx*.7,.38,1.2), A(X+dx*1.1,.42,1.2+dz*.65), A(X+dx*1.35,.24,1.2+dz*1.15); V.junta(c(p0,p1,r*1.1,r*1.12), .03).junta(c(p1,p2,r*1.12,r), .02); G.append((p2, A(dx*.45,-.42,.9), k))
    p0, p2 = A(X-s*.3,.36,1.0), A(X-s*.6,.24,1.15); V.junta(c(p0,p2,.14,.12), .03); G.append((p2, A(-s*.7,-.4,.55), .8))
    v, f = V.malha(520, 1); b.arvore('mao'+l, v, f); b.poe(v, f, b.pinta(v, f, azul, 1., 4), 'mao'+l)
    for q, d, k in G:
        d = uni(d); L = .5*k; fim = q+d*L; fim[1] = .02
        b.tubo([q-d*.06+A(0,.03,0), q+d*L*.32+A(0,.075,0), q+d*L*.7+A(0,.05,0), fim], [.115*k,.12*k,.085*k,.012], np.array([CHIFRE2,CHIFRE,UNHA*.95,UNHA*1.08]).clip(0,1), 'mao'+l, 6); placa(q-d*.1+A(0,.1,0), (0,1,.2), d, .22, .24*k, OSSO, 'mao'+l, .1)
    for dx in (-.24,.02,.26):
        q, n = b.raio('mao'+l, A(X+dx,2,1.02), (0,-1,0));
        if q is not None: placa(q, n, (dx*.6,-.1,1), .42, .32, mistura(AZUL, AZUL3, .3), 'mao'+l, .14)

# ---------- Cabeça em cunha ----------
def perfil(secoes, cor, peso):
    v = []; c = []; m = 8
    for z, wt, wm, wb, yt, ym, yb in secoes:
        v += [A(0,yt+.025,z),A(wt,yt,z),A(wm,ym,z),A(wb,yb,z),A(0,yb-.01,z),A(-wb,yb,z),A(-wm,ym,z),A(-wt,yt,z)]; c += [cor(z, h)*k for h, k in zip((1,1,.5,0,0,0,.5,1), (1.2,1.1,.95,.7,.6,.7,.95,1.1))]
    n = len(secoes); f = [(i*m+j, i*m+(j+1)%m, (i+1)*m+(j+1)%m, (i+1)*m+j) for i in range(n-1) for j in range(m)]+[tuple(range(m)), tuple(range((n-1)*m, n*m))]
    v = np.array(v); o = []
    for q in f:
        ce = v[list(q)].mean(0); k = min(range(n), key=lambda i: abs(secoes[i][0]-ce[2])); cc = A(0,(secoes[k][4]+secoes[k][6])/2, np.clip(ce[2], secoes[0][0]+.1, secoes[-1][0]-.1)); nf = np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]]); o.append(q if nf@(ce-cc) > 0 else q[::-1])
    b.poe(v, o, np.clip(c, 0, 1), peso); b.arvore(peso, v, [t for q in o for t in ((q[0],q[i],q[i+1]) for i in range(1, len(q)-1))])
perfil([(.55,.18,.36,.26,4.0,3.78,3.46),(.95,.25,.45,.33,4.1,3.84,3.5),(1.28,.22,.42,.31,4.07,3.82,3.52),(1.42,.14,.3,.27,3.9,3.72,3.52),(1.7,.1,.225,.21,3.78,3.67,3.51),(1.95,.1,.18,.16,3.76,3.64,3.49),(2.1,.05,.1,.1,3.66,3.6,3.51)],
       lambda z, h: mistura(AZUL, OSSO, float(suave(np.array(z-.42*h), 1.18, 1.4))), 'cabeca')
perfil([(.8,.2,.33,.2,3.52,3.47,3.38),(1.15,.24,.35,.22,3.53,3.45,3.33),(1.5,.2,.27,.18,3.51,3.43,3.3),(1.82,.15,.19,.13,3.5,3.42,3.3),(1.97,.08,.1,.07,3.49,3.43,3.36)], lambda z, h: OSSO*(.8+.2*h), 'queixo')
for s in (-1, 1):
    # Sobrancelha pesada, bochecha e placas do focinho.
    placa((s*.12,3.93,1.6), (s*.35,1,.4), (s*.42,.36,-1), .78, .3, AZUL3, 'cabeca', .06, 0, .3); placa((s*.27,3.88,1.52), (s*.8,.7,.2), (s*.4,.22,-1), .7, .2, AZUL, 'cabeca', .1, 0, .35)
    placa((s*.09,3.82,1.8), (s*.4,1,.1), (s*.12,.34,-1), .5, .22, AZUL3, 'cabeca', .05, 0, .25)
    b.esfera((s*.305,3.8,1.43), (.1,.055,.045), AMBAR, 'cabeca', 6, luz=True, frente=(s*.75,.35,.6)); b.esfera((s*.335,3.808,1.455), (.02,.046,.02), rgb(0x160a08), 'cabeca', 5, frente=(s*.75,.35,.6)); b.esfera((s*.115,3.7,2.02), (.034,.026,.03), rgb(0x2c2226), 'cabeca', 6, frente=(s*.6,.3,.8))
    placa((s*.3,3.74,1.44), (s*.9,.3,.3), (s*.35,-.1,-1), .5, .2, mistura(AZUL, OSSO, .35), 'cabeca', .12, 0, .25)
    for i, z in enumerate((1.2,1.42,1.62,1.82)): placa((s*(.36-.05*i),3.68,z), (s*1,.1,.2), (s*.05,-1,-.25), .24, .24, OSSO3*.92, 'cabeca', .06)
    for i, z in enumerate((1.9,1.7,1.5)): x = s*(.16+.04*i); b.tubo([(x,3.6,z),(x*1.02,3.44-.02*(i==0),z+.015)], [.036,.005], OSSO3, 'cabeca', 5)
    for i, z in enumerate((1.8,1.6)): x = s*(.15+.045*i); b.tubo([(x,3.52,z),(x,3.66,z)], [.032,.005], OSSO3, 'queixo', 5)
    # Juba de lâminas atrás do rosto, com pontas de gelo embaixo.
    for i, (y, z, L, W, dx, dy) in enumerate(((4.02,.86,.62,.3,.55,.35),(3.92,.92,.72,.32,.8,.12),(3.76,1.0,.7,.32,.95,-.15),(3.62,1.02,.58,.28,.95,-.45))): placa((s*.34,y,z), (s*.8,.4,.5), (s*dx,dy,-.85), L, W, mistura(AZUL, AZUL3, .15*i), 'cabeca', .1)
    for y, z, L in ((3.68,1.0,.42),(3.54,1.06,.36)): cristal((s*.36,y,z), (s*.9,-.35,-.55), L, .16, 'cabeca')
    # Barba de pingentes de gelo.
    for x, z, L in ((.07,1.88,.6),(.14,1.72,.42),(.18,1.55,.56),(.22,1.36,.34),(.24,1.18,.28)): cristal((s*x,3.4,z), (s*.06,-1,.03), L, .15, 'queixo', .1, 5)
cristal((0,3.38,1.78), (0,-1,.06), .72, .17, 'queixo', .15, 5)
placa((0,3.76,2.0), (0,1,.2), (0,.16,-1), .5, .24, OSSO3*.95, 'cabeca', .05, 0, .3); placa((0,4.08,1.3), (0,1,.1), (0,.25,-1), .6, .3, AZUL3, 'cabeca', .2, 0, .3); cristal((0,4.12,.95), (0,1,-.6), .42, .2, 'cabeca')
def chifre(P, R, quebra=False):
    P = np.array(P, float); t = np.linspace(0, len(P)-1, 15 if not quebra else 7); Q = []; r = []
    for x in t:      # Catmull-Rom
        i = min(int(x), len(P)-2); u = x-i; p = [P[max(i-1,0)], P[i], P[i+1], P[min(i+2,len(P)-1)]]
        Q.append(.5*(2*p[1]+(p[2]-p[0])*u+(2*p[0]-5*p[1]+4*p[2]-p[3])*u*u+(3*p[1]-p[0]-3*p[2]+p[3])*u**3)); r.append(np.interp(x, range(len(R)), R))
    r = [k*(1.09 if i % 2 else .95) for i, k in enumerate(r)]; C = np.array([mistura(CHIFRE2, CHIFRE, .55+.45*(i % 2))*(1+.02*i) for i in range(len(Q))]).clip(0, 1)
    b.tubo(Q, r, C, 'cabeca', 7)
    return Q, r
chifre([(.2,4.02,1.12),(.34,4.3,.86),(.52,4.52,.5),(.82,4.62,.22),(1.12,4.52,.12),(1.24,4.26,.2)], [.15,.145,.125,.098,.062,.01])
Q, r = chifre([(-.2,4.02,1.12),(-.34,4.28,.9),(-.5,4.46,.64)], [.15,.145,.125], True)
for i in range(4): a = i*1.7; b.tubo([Q[-1]+A(.06*np.cos(a),0,.06*np.sin(a)), Q[-1]+A(-.05+.05*np.cos(a),.1+.05*(i%2),-.08+.05*np.sin(a))], [.06,.008], OSSO3*.9, 'cabeca', 4)

# ---------- Cauda reta em segmentos ----------
M = NC*2+1; pts = [A(0,CY,CZ+.25-(PASSO*NC+.25)*i/(M-1)) for i in range(M)]; rs = [raio_c(i/(M-1)) for i in range(M)]; cd = [f'c{i+1}' for i in range(NC)]
def pc(z):   # peso suave entre dois segmentos vizinhos
    u = np.clip((CZ-z)/PASSO-.5, 0, NC-1); i = int(u); k = float(suave(np.array(u-i), .1, .9)); w = np.zeros(len(N)); w[N.index(cd[i])] += 1-k; w[N.index(cd[min(i+1,NC-1)])] += k; return w
n = 12; v = []; cor = []; W = []
for i, (p, r) in enumerate(zip(pts, rs)):
    for j in range(n): a = 2*np.pi*(j+.5)/n; h = -np.cos(a); v.append(p+A(np.sin(a)*r, h*r*.92, 0)); cor.append(mistura(OSSO, AZUL2, float(suave(np.array(h), -.62, -.3)))*(1.0+.12*h)); W.append(pc(p[2]))
f = [(i*n+j, i*n+(j+1)%n, (i+1)*n+(j+1)%n, (i+1)*n+j) for i in range(M-1) for j in range(n)]; v = np.array(v);
if np.cross(v[f[0][1]]-v[f[0][0]], v[f[0][2]]-v[f[0][0]])@(v[0]-pts[0]) < 0: f = [q[::-1] for q in f]
b.poe(v, f, np.clip(cor, 0, 1), np.array(W))
for i in range(1, NC*2):
    z = CZ+.1-PASSO*.5*i; t = i/(NC*2); r = raio_c(t); m = 7 if r > .4 else 5
    for j in range(m):
        a = np.radians(-112+224*(j+.5*(i%2)*(m/(m-1)))/(m-1)) if not (i%2 and j == m-1) else None
        if a is None: continue
        nn = A(np.sin(a), np.cos(a), 0); placa(A(0,CY,z+.2)+nn*r*A(1,.92,1), nn, (0,0,-1), .62*(.45+.6*r), .82*r+.05, mistura(AZUL, AZUL3, .4*sorte.random()), pc(z), .13, (.95 if abs(a) < .5 else .45 if abs(a) < .9 and sorte.random() < .6 else 0) if t < .85 else 0)
for i, z in enumerate(np.linspace(CZ-.5, CZ-PASSO*NC*.93, 13)):
    t = (CZ-z)/(PASSO*NC); r = raio_c(t); k = (.75 if i % 3 == 1 else .5)*(.35+r); o = A(.1*(-1)**i*r, CY+r*.86, z)
    cristal(o, A(.25*(-1)**i,1,-.35), k*1.15, k*.48, pc(z)); cristal(o+A(-.2*(-1)**i*r,-.02,.16), A(-.5*(-1)**i,1,-.2), k*.7, k*.34, pc(z))

b.escala((0,3.6,.8), 1.17, ['cabeca','queixo'])
b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    fotografa(sys.argv[-1]+'/skarn', [('frente',(0,2.2,18),(0,2.1,0),5.4),('lado',(-18,2.2,-1),(0,2.1,-1),6.4),('costas',(0,2.2,-22),(0,2.1,0),5.4),('rosto',(-3.2,4.4,6),(0,3.7,1.1),2.5),('jogo',(6,12,12),(0,1.7,-1),7.5),('perto',(3.5,4.4,8),(0,2.5,.3),4.2)])
    folha(sys.argv[-1]+'/skarn', ['frente','lado','costas','rosto','jogo','perto'])
