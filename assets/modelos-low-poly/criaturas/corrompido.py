"""O Corrompido. Referência: docs/referencias/corrompido-v2.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P corrompido.py [-- fotos PASTA]

Em pé, braços soltos. O punho de cristal é o direito dele (A, x negativo). As juntas são as mesmas do modelo
anterior, então as poses do jogo continuam valendo.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, folha, fotografa, mistura, rgb, suave, uni

JUNTAS = {'bacia':(None,0,.84,0),'torso':('bacia',0,.94,0),'cabeca':('torso',.03,1.45,.08),'queixo':('cabeca',.03,1.61,.105),
          'bracoA':('torso',-.4,1.38,0),'anteA':('bracoA',-.4,.99,0),'maoA':('anteA',-.4,.64,0),
          'bracoB':('torso',.35,1.36,0),'anteB':('bracoB',.35,.95,0),'maoB':('anteB',.35,.55,0),
          'coxaA':('bacia',-.17,.8,0),'canelaA':('coxaA',-.17,.44,0),'peA':('canelaA',-.17,.09,0),
          'coxaB':('bacia',.17,.8,0),'canelaB':('coxaB',.17,.44,0),'peB':('canelaB',.17,.09,0),
          'saiaF':('bacia',0,.88,.1),'saiaT':('bacia',0,.88,-.1),'elo1':('bacia',.01,.84,.27),'elo2':('elo1',.05,.62,.27)}
N = list(JUNTAS); LADOS = ((-1,'A'),(1,'B'))
R0 = {'bacia':.2,'torso':.26,'cabeca':.13,'queixo':.05,'braco':.09,'ante':.075,'mao':.06,'coxa':.12,'canela':.08,'pe':.06,'saiaF':.1,'saiaT':.1,'elo1':.05,'elo2':.05}
RAIOS = {n: R0[n if n in R0 else n[:-1]] for n in N}
b = Bicho(JUNTAS, RAIOS, {'cabeca':(.03,1.8,.16),'maoA':(-.4,.3,0),'maoB':(.35,.3,0),'peA':(-.18,.04,.2),'peB':(.18,.04,.2)})
sorte = np.random.default_rng(11)
PELE, PELE2, PELE3 = rgb(0x7c6e7c), rgb(0x43384e), rgb(0xa39299)
OCRE, OCRE2, OCRE3 = rgb(0x80621f), rgb(0x463317), rgb(0xa5853a)
COURO, COURO2, FERRO, FERRO2, CLARO = rgb(0x4c362f), rgb(0x302126), rgb(0x5d5f6b), rgb(0x3f3c4a), rgb(0xa9a4a8)
ROXO, ROXO2, ROXO3, LUZ = rgb(0x6530a8), rgb(0x35176a), rgb(0x9560dc), rgb(0xd38cff)
def pele(p, n):
    r = mistura(PELE2, PELE, suave(n[:,1]+.45*n[:,2]+.25*np.abs(n[:,0]), -.7, .5)[:,None])
    return mistura(r, PELE3, (suave(n[:,1]+.25*n[:,2], .45, .95)*.6)[:,None])

# ---------- Tronco seco, de músculos marcados ----------
V = Volume((-.52,.74,-.34), (.5,1.62,.36), .0135); e, c = V.elipse, V.capsula
V.junta(e((0,.86,0),(.19,.12,.145)), .04).junta(e((0,1.03,-.005),(.165,.17,.125)), .06).junta(e((0,1.27,-.03),(.265,.2,.175)), .07)
V.junta(c((.06,1.44,-.07),(.3,1.4,-.03),.075,.085,'s'), .05).junta(e((-.36,1.38,-.01),(.115,.105,.11)), .05).junta(e((.32,1.37,-.01),(.095,.09,.095)), .05)
V.junta(e((.115,1.33,.105),(.125,.085,.062),'s'), .025).junta(e((.17,1.2,-.115),(.1,.17,.075),'s'), .035)            # peito e dorsais
V.junta(e((.1,1.38,-.15),(.11,.075,.06),'s'), .03)                                                                    # escápula
for i in range(3): V.junta(e((.048,1.16-.085*i,.118-.006*i),(.043,.036,.026),'s'), .012)                              # abdome
for i in range(3): V.junta(c((.16,1.2-.055*i,.095),(.225,1.225-.055*i,.0),.016,.014,'s'), .014)                       # costelas
V.junta(c((.02,1.42,.09),(.26,1.44,.05),.022,.02,'s'), .02)                                                           # clavícula
V.junta(c((0,1.4,-.05),(.026,1.55,.085),.092,.072), .05).junta(c((.05,1.43,.075),(.05,1.6,.1),.018,.016), .018).junta(c((-.035,1.43,.075),(.005,1.6,.1),.018,.016), .018)
V.corta(c((0,1.4,.16),(0,1.24,.175),.014,.012), .022).corta(c((0,1.4,-.235),(0,.98,-.16),.016,.013), .03)
v, f = V.malha(1500, 1); b.arvore('torso', v, f); tronco = ['bacia','torso','cabeca']
b.poe(v, f, b.pinta(v, f, pele, 1.), b.pesos(v, tronco))

# ---------- Braços: o direito incha até a algema, o esquerdo é longo e seco ----------
X = -.4; V = Volume((-.64,.56,-.24), (-.2,1.54,.24), .0125); c, e = V.capsula, V.elipse
V.junta(e((X,1.375,0),(.128,.12,.13)), .03).junta(c((X,1.32,0),(X,1.02,0),.078,.068), .04).junta(e((X+.005,1.19,.062),(.082,.125,.075)), .022).junta(e((X-.005,1.17,-.064),(.078,.135,.066)), .022).junta(e((X-.07,1.33,.005),(.075,.13,.095)), .02)
V.junta(c((X,.99,0),(X,.7,0),.074,.115), .03).junta(e((X-.03,.87,.035),(.085,.13,.085)), .03).junta(e((X+.045,.85,-.02),(.075,.12,.085)), .03).junta(e((X,.995,-.07),(.04,.045,.035)), .02)
V.corta(c((X-.075,1.24,.0),(X-.085,1.04,.0),.016,.014), .025).corta(c((X+.075,1.27,.0),(X+.08,1.05,.0),.014,.012), .022).corta(c((X-.03,.96,.075),(X-.06,.74,.12),.012,.012), .02)
v, f = V.malha(820, 1); b.arvore('bracoA', v, f); b.poe(v, f, b.pinta(v, f, pele, 1.1, 2), b.pesos(v, ['bracoA','anteA']))
X = .35; V = Volume((.2,.48,-.18), (.52,1.5,.18), .011); c, e = V.capsula, V.elipse
V.junta(e((X+.005,1.35,0),(.103,.1,.105)), .025).junta(c((X,1.31,0),(X,.98,0),.056,.045), .04).junta(e((X,1.18,.042),(.056,.1,.052)), .018).junta(e((X+.004,1.17,-.044),(.056,.105,.048)), .018)
V.junta(c((X,.95,0),(X,.56,0),.048,.034), .03).junta(e((X+.012,.83,.012),(.052,.105,.055)), .028).junta(e((X-.02,.82,-.02),(.038,.1,.042)), .024).junta(e((X,.955,-.045),(.032,.036,.03)), .018)
v, f = V.malha(720, 1); b.arvore('bracoB', v, f); b.poe(v, f, b.pinta(v, f, pele, 1.1, 3), b.pesos(v, ['bracoB','anteB']))
# Mão esquerda aberta, de dedos compridos com nós marcados.
V = Volume((.2,.2,-.2), (.5,.62,.22), .0085); c, e = V.capsula, V.elipse
V.junta(c((X,.58,0),(X,.52,.005),.034,.038), .02).junta(e((X+.004,.455,.008),(.034,.075,.066)), .025)
for i, L in enumerate((.92,1.08,1.02,.82)):
    z = .06-.04*i; a = (X+.004,.41,z+.008); m = (X+.022,.41-.085*L,z*1.35+.02); q = (X-.012,.41-.15*L,z*1.5+.034); u = (X-.05,.41-.182*L,z*1.5+.034)
    V.junta(c(a,m,.0165,.0145), .007).junta(e(m,(.0195,.0195,.0195)), .005).junta(c(m,q,.016,.0135), .004).junta(e(q,(.0165,.0165,.0165)), .004).junta(c(q,u,.0135,.007), .003)
V.junta(c((X-.005,.49,.055),(X-.022,.415,.115),.021,.017), .012).junta(c((X-.022,.415,.115),(X-.052,.355,.13),.0165,.008), .005)
v, f = V.malha(700, 1); b.poe(v, f, b.pinta(v, f, pele, 1., 4), 'maoB')

# ---------- Pernas e pés descalços ----------
V = Volume((-.36,.05,-.2), (.36,.93,.2), .0135); c, e = V.capsula, V.elipse
V.junta(c((.13,.82,0),(.17,.47,.01),.112,.068,'s'), .04).junta(e((.165,.65,.055),(.075,.13,.055),'s'), .03).junta(e((.21,.64,.01),(.05,.13,.07),'s'), .03).junta(e((.165,.63,-.05),(.07,.13,.05),'s'), .03)
V.junta(e((.17,.45,.045),(.05,.052,.04),'s'), .018).junta(c((.17,.43,0),(.17,.1,-.005),.062,.04,'s'), .03).junta(e((.195,.31,-.04),(.043,.105,.05),'s'), .025).junta(e((.143,.3,-.035),(.04,.1,.048),'s'), .025)
v, f = V.malha(1100, 1); b.arvore('perna', v, f); b.poe(v, f, b.pinta(v, f, pele, 1.1, 5), b.pesos(v, ['bacia','coxaA','coxaB','canelaA','canelaB']))
V = Volume((-.36,-.03,-.16), (.36,.22,.34), .0095); c, e = V.capsula, V.elipse
V.junta(c((.17,.2,-.005),(.17,.1,-.005),.044,.044,'s'), .02).junta(e((.17,.05,-.05),(.05,.052,.055),'s'), .025).junta(c((.17,.085,.0),(.185,.05,.15),.055,.046,'s'), .03)
for i in range(5):
    x = .137+.027*i; z = .165-.013*abs(i-1); L = .085-.013*i
    V.junta(c((x,.036,z),(x+.008*i-.006,.03,z+L),.022 if i else .029,.0175 if i else .025,'s'), .008).junta(e((x+.008*i-.006,.028,z+L),(.018 if i else .026,.019 if i else .024,.02),'s'), .004)
V.corta(V.y+0*V.x+0*V.z, .006)
v, f = V.malha(1000, 1); b.poe(v, f, b.pinta(v, f, pele, 1., 6), b.pesos(v, ['canelaA','canelaB','peA','peB']))
# Tiras de couro nos tornozelos.
def anel(cx, y, cz, rx, rz, h, cor, peso, inc=0, n=12, esp=.012, gira=0):
    """Tira fechada em volta de um eixo vertical, com borda e avesso."""
    v, f, cr = [], [], []
    for r, y0 in ((0,-h/2),(esp,-h*.36),(esp,h*.36),(0,h/2)):
        for j in range(n): a = 2*np.pi*j/n; v.append((cx+np.sin(a)*(rx+r),y+y0+inc*np.sin(a+gira),cz+np.cos(a)*(rz+r)))
    for i in range(3):
        for j in range(n): k = (j+1) % n; f.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j)); cr.append(cor*((.72,1,1.35)[i])*sorte.uniform(.9,1.1))
    b.poe(v, f, cr, peso if isinstance(peso, str) else peso(np.array(v)))
for s, l in LADOS:
    for y, r, inc, g in ((.27,.066,.012,.4),(.225,.061,-.014,1),(.18,.058,.016,2.2),(.135,.058,-.012,.2)): anel(s*.17,y,-.012,r,r+.008,.052,COURO*(1.25 if inc > 0 else 1.0),'canela'+l,inc,12,.011,g)
    P = [(s*.17+s*x,y,z) for x, y, z in ((-.058,.12,-.02),(-.066,.08,.06),(-.02,.104,.1),(.045,.09,.075),(.075,.045,.03),(.055,.03,-.04))]
    b.tubo(P, [.014,.02,.021,.021,.02,.012], COURO*1.2, 'pe'+l, 5, achata=.45, cima=(0,1,.3))

# ---------- Panos ----------
def folhaP(P, Q, cor, peso, esp=.016, fecha=False, tem=None):
    """Folha em grade com frente, avesso e borda clara."""
    nv, nu = P.shape[:2]; k = nv*nu; v = np.concatenate([(P+Q*esp/2).reshape(-1,3),(P-Q*esp/2).reshape(-1,3)]); ix = lambda i, j: i*nu+j % nu
    cel = [(i,j) for i in range(nv-1) for j in range(nu if fecha else nu-1) if tem is None or tem(i,j)]; S = set(cel); f, cr = [], []
    for i, j in cel:
        q = [ix(i,j),ix(i,j+1),ix(i+1,j+1),ix(i+1,j)]
        if np.cross(v[q[2]]-v[q[0]], v[q[3]]-v[q[1]])@Q[i,j % nu] < 0: q = q[::-1]
        t = cor(i,j); f += [tuple(q),tuple(x+k for x in q[::-1])]; cr += [t,t*.42]
        for (di,dj), (a,d) in {(-1,0):(ix(i,j),ix(i,j+1)),(1,0):(ix(i+1,j),ix(i+1,j+1)),(0,-1):(ix(i,j),ix(i+1,j)),(0,1):(ix(i,j+1),ix(i+1,j+1))}.items():
            if (i+di,(j+dj) % nu if fecha else j+dj) in S: continue
            o = q.index(a); r = (a,d) if q[(o+1) % 4] == d else (d,a); f.append((r[1],r[0],r[0]+k,r[1]+k)); cr.append(np.minimum(1,t*1.4))
    us = sorted({x for q in f for x in q}); m = {x: i for i, x in enumerate(us)}
    w = peso if isinstance(peso, str) else np.concatenate([peso,peso])[us]
    # Um ponto a mais evita que a cor por face seja lida como cor por vértice.
    vv = v[us]
    if len(vv) == len(cr): vv = np.concatenate([vv,vv[-1:]]); w = w if isinstance(w, str) else np.concatenate([w,w[-1:]])
    b.poe(vv, [tuple(m[x] for x in q) for q in f], cr, w)
def tom(i=0, k=0): return mistura(mistura(OCRE, OCRE3, .35*sorte.random()), OCRE2, min(1,max(0,k+.25*sorte.random())))
def casca(y, a, solto):
    d = A(np.sin(a),0,np.cos(a)); q, n = b.raio('torso', (d[0]*2,y,d[2]*2), -d)
    if q is None: q, n = A(d[0]*.17,y,d[2]*.13), d
    return A(q[0]+d[0]*solto,y,q[2]+d[2]*solto), uni(d+A(0,.12,0))
def dente(j, fundo, topo=.0): return (-fundo*(.55+.6*sorte.random()) if j % 2 == 0 else topo)
# Faixa larga da túnica em volta da cintura, com a beira de cima rasgada.
nu = 30; ys = (.9,.98,1.06,1.14); P = np.zeros((4,nu,3)); Q = np.zeros_like(P); topo = [.05*sorte.random()+(.045 if j % 2 else 0) for j in range(nu)]
for i, y in enumerate(ys):
    for j in range(nu):
        a = 2*np.pi*j/nu; atras = suave(-np.cos(a), .2, .8); yy = y-(.13*atras*(i/3))+(topo[j] if i == 3 else 0)-.06*(i/3)*suave(np.cos(a), .7, 1)
        P[i,j], Q[i,j] = casca(yy, a, .02+.012*(j % 2)*(1 if i < 3 else 0)+.01*np.sin(i*2.2+j*.9))
folhaP(P, Q, lambda i, j: tom(k=.12*(j % 2)+(.3 if i == 0 else 0)), b.pesos(P.reshape(-1,3), ['bacia','torso']), .016, True)

def faixa(pts, larg, solto, n=9, colunas=6, serra=.0, lado0=None, cork=0., ponta=True, peso=None, arv='torso', esp=.017):
    """Tira de pano sobre o corpo. Segue os pontos rente à pele, com beira serrada e ponta rasgada."""
    pts = np.array(pts, float); t = np.linspace(0, len(pts)-1, n); C = np.stack([np.interp(t, range(len(pts)), pts[:,k]) for k in range(3)], 1)
    for _ in range(1): C[1:-1] = (C[:-2]+2*C[1:-1]+C[2:])/4
    P = np.zeros((n,colunas+1,3)); Q = np.zeros_like(P); L = np.interp(t/(len(pts)-1), np.linspace(0,1,len(larg)), larg); S = np.interp(t/(len(pts)-1), np.linspace(0,1,len(solto)), solto)
    for i in range(n):
        tg = uni(C[min(i+1,n-1)]-C[max(i-1,0)]); _, nn = b.perto(arv, C[i]); lat = uni(np.cross(tg, nn))
        for j in range(colunas+1):
            u = j/colunas-.5; x = C[i]+lat*u*L[i]*(1+(serra*(1 if i % 2 else -.6)*(.6+.8*sorte.random()) if j in (0,colunas) else 0))
            q, m = b.perto(arv, x); P[i,j] = q+m*(.011+S[i]*(1+.5*np.sin(j*2.4+.45*i))); Q[i,j] = uni(m+nn)
            if S[i] > .05: P[i,j] = mistura(P[i,j], x+nn*S[i]*.5, .5)
        if ponta and i == n-1:
            for j in range(colunas+1): P[i,j] += tg*(.075*(j % 2)*(.6+.8*sorte.random())-.02)
    folhaP(P, Q, lambda i, j: tom(k=cork+.22*(np.sin(j*2.4+.45*i+.9) < 0)), b.pesos(P.reshape(-1,3), ['bacia','torso']) if peso is None else peso(P.reshape(-1,3)), esp)
# Tira larga do ombro direito cruza o peito e o menor, do esquerdo, passa por baixo dela.
faixa([(.24,1.42,-.13),(.215,1.47,-.02),(.19,1.4,.13),(.13,1.24,.17),(.02,1.08,.15),(-.08,.97,.13)], [.12,.11,.115,.12,.13,.13], [.012,.014,.012,.012,.014,.016], 11, 6, .1, cork=.18, ponta=False)
faixa([(-.17,1.36,-.2),(-.205,1.46,-.09),(-.2,1.475,.03),(-.165,1.36,.16),(-.1,1.2,.17),(.0,1.05,.15),(.09,.96,.13)], [.2,.19,.17,.165,.16,.16,.15], [.02,.028,.028,.024,.02,.02,.02], 13, 6, .09, ponta=False)
# Costas em X, com a pele aparecendo dos lados.
faixa([(-.22,1.47,-.06),(-.18,1.42,-.17),(-.08,1.25,-.2),(.03,1.08,-.15),(.1,.95,-.13)], [.2,.23,.2,.17,.17], [.028,.026,.022,.018,.018], 10, 6, .1, cork=.1, ponta=False)
faixa([(.23,1.46,-.05),(.18,1.4,-.17),(.08,1.25,-.2),(-.03,1.08,-.15),(-.1,.95,-.13)], [.15,.2,.19,.17,.17], [.02,.03,.028,.026,.024], 10, 6, .1, cork=.02, ponta=False)
# Farrapos em camadas no ombro direito e na gola das costas: cada um termina em ponta, solto do corpo.
def farrapo(o, d, L, w, cai=.35, cor=None, w1=.4, peso='torso'):
    o = A(*o); d = uni(A(*d)); q, n0 = b.perto('torso', o); o = q+n0*.03; lat = uni(np.cross(d, n0)); n0 = np.cross(lat, d); n0 = n0 if n0@b.perto('torso', o)[1] > 0 else -n0; cor = tom(k=.05) if cor is None else cor
    P = np.zeros((4,3,3)); Q = np.zeros_like(P)
    for i, (t, g) in enumerate(((0,.9),(.36,1.),(.7,.72),(1,.06))):
        m = o+d*L*t+A(0,-cai*L*t*t,0)+n0*(.02*t)
        for j in (0,1,2): P[i,j] = m+lat*(j-1)*w*.5*g+n0*(.018 if j == 1 else 0)+(d*w*.3*sorte.normal(0,.4) if j != 1 and i in (1,2) else 0); Q[i,j] = uni(n0+lat*(j-1)*.4)
    folhaP(P, Q, lambda i, j: cor*(1.08 if j else .86)*(1+.08*i), peso if isinstance(peso, str) else b.pesos(P.reshape(-1,3), peso), .013)
for a in range(3):
    for g in np.linspace(-1.15, 1.25, 8):
        g2 = g+.13*a+sorte.normal(0,.05); o = A(-.27+.035*a,1.455+.012*a,-.055+.0*a)+A(-.07*np.cos(g2),0,.13*np.sin(-g2)); farrapo(o, (-np.cos(g2),.02+.1*a,-np.sin(g2)-.25), .2-.035*a+sorte.normal(0,.02), .1, .75-.12*a, tom(k=.32-.13*a))
for a in range(2):
    for x in np.linspace(-.2,.25,7): farrapo((x+sorte.normal(0,.01),1.44+.018*a-.25*abs(x)*.3,-.14+.025*a), (x*1.1,.12+.12*a,-1), .16+sorte.normal(0,.02)-.03*a, .1, .55, tom(k=.25-.12*a))
for g in (-.9,-.35,.2,.75): farrapo((.27+.04*np.cos(g),1.44,-.04-.08*np.sin(g)), (np.cos(g),.02,-np.sin(g)-.2), .13+sorte.normal(0,.015), .085, .7, tom(k=.1))
# Costura no ombro direito.
for i, (x, y, z) in enumerate(((-.135,1.33,.3),(-.12,1.29,.3),(-.105,1.25,.3))):
    q, n = b.raio('torso', (x,y,1), (0,0,-1)); q = q+n*.052; b.tubo([q+A(-.022,.014,0),q+n*.008,q+A(.022,-.014,0)], [.005,.007,.005], OCRE2*.7, 'torso', 4)

# Saia rasgada em duas camadas, com dentes compridos.
for camada, (raio, abre, fundo, comp) in enumerate(((.0,.075,.13,.3),(.016,.1,.1,.235))):
    nu = 26; P = np.zeros((5,nu,3)); Q = np.zeros_like(P); de = [dente(j+camada,fundo,.045) for j in range(nu)]
    for i, t in enumerate((0,.3,.58,.8,1)):
        for j in range(nu):
            a = 2*np.pi*(j+.5*camada)/nu; fr = np.cos(a); r = .172+raio+(abre+.02)*t**.9+.014*np.sin(a*7+camada*2+t*2)*t
            y = .885-comp*t+(de[j] if i == 4 else de[j]*.25 if i == 3 else 0)-(.05*t if fr < 0 else 0); P[i,j] = A(np.sin(a)*r*1.12,y,np.cos(a)*r*.9); Q[i,j] = uni(A(np.sin(a),.15,np.cos(a)))
    v0 = P.reshape(-1,3); w = np.zeros((len(v0),len(N))); s = suave(v0[:,1], .68, .9); fr = suave(v0[:,2], -.09, .09); w[:,N.index('bacia')] = s; w[:,N.index('saiaF')] = (1-s)*fr; w[:,N.index('saiaT')] = (1-s)*(1-fr)
    folhaP(P, Q, lambda i, j: tom(k=(.42 if camada == 0 else .08)+.14*(j % 2)-.05*i), w, .015, True)

# ---------- Cinto, fivela e corrente ----------
anel(0,.905,0,.217,.186,.092,COURO*1.1,'bacia',.004,22,.024)
for y in (.945,.865): anel(0,y,0,.238,.207,.015,COURO*1.6,'bacia',.004,22,.007)
def rebite(o, n, r, cor, peso, k=6):
    """Cravo em pirâmide facetada."""
    o = A(*o); n = uni(n); l = uni(np.cross((.1,1,.1), n)); m = np.cross(n, l); v = [o+n*r*.85]+[o+(l*np.cos(a)+m*np.sin(a))*r-n*r*.2 for a in 2*np.pi*(np.arange(k)+.5)/k]
    f = [(0,i+1,(i+1) % k+1) for i in range(k)]
    if np.cross(v[1]-v[0], v[2]-v[0])@n < 0: f = [q[::-1] for q in f]
    b.poe(v, f, [cor*sorte.uniform(.75,1.35) for _ in f], peso)
for a in np.radians((32,62,100,140,180,220,260,298,328)): rebite((np.sin(a)*.244,.905,np.cos(a)*.213), (np.sin(a),0,np.cos(a)), .017, CLARO, 'bacia')
def barra(p, q, r, cor, peso): b.tubo([p,p+(A(*q)-p)*.06,p+(A(*q)-p)*.94,q], [r*.7,r,r,r*.7], cor, peso, 4)
Z = .232
for p, q in (((-.062,.965,Z),(.062,.965,Z)),((-.062,.845,Z),(.062,.845,Z)),((-.056,.97,Z),(-.056,.84,Z)),((.056,.97,Z),(.056,.84,Z))): barra(A(*p), q, .0165, FERRO*1.15, 'bacia')
barra(A(-.07,.905,Z+.008), (.03,.905,Z+.016), .0095, CLARO, 'bacia')
def corrente(junta, x, y0, k, vira):
    for i in range(k): u = (1,0,0) if (i+vira) % 2 else (.25,0,.97); b.elo((x,y0-.068*i,.262), (0,1,0), u, .049, .031, .0115, FERRO*(1.2 if i % 2 else .95), junta, 10, 5)
corrente('elo1', .01, .815, 3, 1); corrente('elo2', .01, .611, 4, 0)

# ---------- Cristais ----------
def cristal(o, d, L, r, peso, cor=ROXO, luz=False, n=6, base=.72, meio=.58, afunda=.02, t=0.):
    """Cristal facetado: base estreita, ombro largo e ponta fora do centro."""
    o = A(*o); d = uni(A(*d)); l = uni(np.cross((.21,.93,.3) if abs(d[1]) < .9 else (1,.1,.2), d)); m = np.cross(d, l); an = 2*np.pi*(np.arange(n)+t)/n; v = []
    for h, k in ((-afunda,base),(L*meio,1.)): v += [o+d*(h+(sorte.normal(0,.035)*L if h > 0 else 0))+(l*np.cos(a)+m*np.sin(a))*r*k for a in an]
    v = np.array(v+[o+d*L+l*r*sorte.normal(0,.15)+m*r*sorte.normal(0,.15)]); f = [(i,(i+1) % n,(i+1) % n+n,i+n) for i in range(n)]+[(i+n,(i+1) % n+n,2*n) for i in range(n)]
    if np.cross(v[f[0][1]]-v[f[0][0]], v[f[0][2]]-v[f[0][0]])@(v[list(f[0])].mean(0)-o-d*L*.3) < 0: f = [q[::-1] for q in f]
    cr = [mistura(cor*sorte.uniform(.6,1.1), ROXO3, .35*sorte.random()) for _ in range(n)]+[mistura(cor*sorte.uniform(.85,1.2), ROXO3, .2+.7*sorte.random()) for _ in range(n)]
    b.poe(v, f, np.clip(cr,0,1) if not luz else [LUZ*sorte.uniform(.6,.95) for _ in f], peso, luz)
X = -.4
# Coroa de cristais acima da algema: os altos por fora, com a luz nascendo entre eles.
for a, r0, L, r, inc in ((-90,.155,.36,.082,.22),(-50,.15,.29,.074,.26),(-130,.15,.27,.074,.3),(0,.145,.25,.07,.3),(-20,.19,.19,.055,.5),(40,.15,.21,.062,.35),(90,.14,.17,.056,.45),(140,.15,.19,.06,.4),(180,.15,.24,.068,.34),(-105,.2,.2,.05,.55),(-72,.205,.17,.046,.6),(215,.19,.17,.052,.5)):
    g = np.radians(a); d = A(np.sin(g),0,np.cos(g)); cristal(A(X,.665,0)+d*r0, d*inc+A(0,1,0), L, r, 'anteA', ROXO, t=sorte.random())
for a in (-110,-70,-30,20,160): g = np.radians(a); d = A(np.sin(g),0,np.cos(g)); cristal(A(X,.69,0)+d*.2, d*.35+A(0,1,0), .075, .028, 'anteA', luz=True, n=5)
# Algema larga de pedra e ferro com cravos.
def algema():
    n = 18; v, f, cr = [], [], []; pf = ((.185,-.07),(.262,-.083),(.284,-.066),(.284,.056),(.268,.08),(.215,.083),(.2,.03))
    for r, y in pf:
        for j in range(n): a = 2*np.pi*j/n; k = r+(sorte.normal(0,.0035) if r > .25 else 0); v.append((X+np.sin(a)*k,.64+y+(sorte.normal(0,.004) if r > .25 else 0),np.cos(a)*k*.96))
    for i in range(len(pf)-1):
        for j in range(n): f.append((i*n+j,i*n+(j+1) % n,(i+1)*n+(j+1) % n,(i+1)*n+j)); cr.append(np.minimum(1,mistura(FERRO,rgb(0x7d706e),sorte.random())*((.5,.8,.92,1.45,1.15,.5)[i])*sorte.uniform(.88,1.1)))
    b.poe(v, f, cr, 'maoA')
algema()
for j in range(8): a = 2*np.pi*(j+.5)/8; d = A(np.sin(a),0,np.cos(a)); rebite(A(X,.635,0)+d*A(.284,0,.273), d, .036, CLARO*.92, 'maoA', 7)
for a in (.2,1.3,2.9,4.4): d = A(np.sin(a),0,np.cos(a)); b.tubo([A(X,.705,0)+d*A(.276,0,.265),A(X,.668,0)+uni(d+A(.04,0,.03))*A(.287,0,.276),A(X,.65,0)+d*A(.286,0,.275)], [.007,.006,.002], FERRO2*.7, 'maoA', 3)
# Punho: miolo escuro, placas em escama nas costas da mão, quatro dedos dobrados e o polegar.
V = Volume((X-.3,.1,-.28), (X+.3,.66,.28), .017); V.junta(V.elipse((X,.42,0),(.2,.19,.2)), .03).junta(V.elipse((X-.01,.28,0),(.165,.125,.185)), .04)
v, f = V.malha(260, 0); b.arvore('punho', v, f); b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(ROXO2*.8, ROXO, suave(n[:,1]+n[:,2], -1, 1)[:,None]*.5), 2, 9), 'maoA')
def bloco(p, q, r0, r1, cor, n=6, achata=.86):
    """Falange: prisma chanfrado de cristal."""
    p, q = A(*p), A(*q); d = uni(q-p); l = uni(np.cross((0,0,1), d)); m = np.cross(d, l); v = []; g = sorte.uniform(0,.3)
    for t, r in ((0,r0*.62),(.17,r0),(.8,r1),(1,r1*.6)): v += [p+(q-p)*t+(l*np.cos(a)*achata+m*np.sin(a))*r for a in 2*np.pi*(np.arange(n)+.5)/n+g*.3]
    f = [(i*n+j,i*n+(j+1) % n,(i+1)*n+(j+1) % n,(i+1)*n+j) for i in range(3) for j in range(n)]+[tuple(range(n)),tuple(range(3*n,4*n))]
    b._voltado(v, f, np.clip([mistura(cor*(.72,.95,1.05,1.2)[i//n]*sorte.uniform(.8,1.12), ROXO3, .4*sorte.random()) for i in range(4*n)],0,1), 'maoA')
for i in range(4):
    z = .148-.099*i; k = (0,.012,.008,-.012)[i]; r = .072-.003*abs(i-1)
    bloco((X-.18,.4-k,z), (X-.155,.225-k,z*1.02), r*1.05, r*1.08, ROXO); bloco((X-.12,.215-k,z*1.02), (X+.03,.165-k,z), r*1.02, r, ROXO*1.05); bloco((X+.06,.185-k,z*.98), (X+.12,.31-k,z*.93), r*.96, r*.85, ROXO*.92)
bloco((X-.06,.47,.2), (X+.06,.37,.235), .062, .066, ROXO); bloco((X+.07,.36,.228), (X+.115,.27,.16), .058, .046, ROXO*1.1)
def placa(a, y, L, r, baixo=.24):
    g = np.radians(a); d = A(np.sin(g),0,np.cos(g)); q, n = b.raio('punho', A(X,y,0)+d, -d)
    if q is not None: cristal(q-n*r*.25+A(0,L*.4,0), n*baixo+A(0,-1,0), L, r, 'maoA', ROXO, base=.75, meio=.45, t=sorte.random())
for a in range(-180, 180, 40): placa(a+sorte.normal(0,3), .515, .17, .066, .34)
for a in (-150,-112,-74,-36,2,40,150): placa(a+sorte.normal(0,3), .43, .165, .064, .3)
for a in (-130,-92,-54,-165): placa(a, .365, .13, .05, .3)
# Cristais pequenos rompendo a pele dos braços.
def broto(arv, y, a, L, r, peso, cx, sobe=.75):
    g = np.radians(a); d = A(np.sin(g),0,np.cos(g)); q, n = b.raio(arv, A(cx,y,0)+d*.5, -d); cristal(q-n*.012, n+A(0,sobe,0), L, r, peso, ROXO*1.1, n=5)
    b.poe([q+n*.004+(uni(np.cross(n,(0,1,0)))*np.cos(t)+A(0,1,0)*np.sin(t)*1.5)*r*1.35 for t in np.linspace(0,2*np.pi,7)[:-1]], [(0,1,2,3,4,5)], PELE2, peso)
for y, a, L, r in ((1.3,-60,.125,.03),(1.225,-35,.105,.026),(1.2,-85,.075,.02),(1.36,-110,.08,.022)): broto('bracoA', y, a, L, r, 'bracoA', -.4, 1.3)
for y, a, L, r in ((1.27,70,.085,.021),(1.2,95,.06,.017)): broto('bracoB', y, a, L, r, 'bracoB', .35, 1.3)
for y, a, L, r in ((.84,75,.115,.026),(.78,85,.095,.022),(.72,72,.07,.017),(.88,110,.06,.016)): broto('bracoB', y, a, L, r, 'anteB', .35, 1.1)

# ---------- Cabeça: careca, testa fechada, órbitas fundas e boca aberta com presas ----------
CX = .03
H = Volume((-.17,1.44,-.06), (.23,1.86,.36), .0078); H.x = H.x-CX; e, c = H.elipse, H.capsula
H.junta(e((0,1.705,.115),(.112,.118,.135)), .02).junta(e((0,1.63,.185),(.084,.1,.085)), .04)
H.junta(c((.012,1.72,.234),(.08,1.738,.185),.017,.017,'s'), .016).junta(e((.076,1.64,.175),(.026,.024,.04),'s'), .018)        # testa em V e maçã do rosto
H.junta(c((0,1.7,.238),(0,1.655,.268),.0125,.017), .012).junta(e((.018,1.648,.258),(.012,.011,.015),'s'), .007)                    # nariz curto
H.junta(c((.03,1.625,.252),(.056,1.59,.215),.014,.012,'s'), .012).junta(c((.072,1.64,.14),(.06,1.575,.165),.03,.022,'s'), .02).junta(c((0,1.622,.262),(.03,1.62,.252),.012,.012,'s'), .008)     # focinho repuxado
H.corta(e((.048,1.692,.262),(.032,.024,.045),'s'), .01).corta(e((.09,1.6,.16),(.02,.045,.045),'s'), .03).corta(e((.012,1.642,.282),(.005,.006,.012),'s'), .004)
H.corta(e((0,1.568,.25),(.047,.047,.075)), .01).corta(e((.115,1.7,.17),(.016,.03,.04),'s'), .025)
H.junta(e((.118,1.665,.09),(.012,.04,.026),'s'), .008).junta(e((.125,1.69,.08),(.009,.024,.018),'s'), .006).corta(e((.13,1.668,.098),(.008,.022,.012),'s'), .006)
v, f = H.malha(2000, 1)
def rosto(p, n):
    x, y, z = p[:,0]-CX, p[:,1], p[:,2]; ax = np.abs(x); r = pele(p, n)
    r = mistura(r, rgb(0x2f1838), (.9*suave(np.hypot((ax-.048)/1.25, y-1.692), .036, .02)*(z > .17))[:,None])
    r = mistura(r, PELE2*.9, (.65*suave(np.hypot(ax-.085, (y-1.6)*.6), .045, .015)*(z > .1))[:,None]); r = mistura(r, PELE3, (.35*suave(y, 1.76, 1.82))[:,None])
    return mistura(r, rgb(0x260c18), (suave(np.hypot(x/.05, (y-1.568)/.05), 1.05, .85)*(z > .13))[:,None])
b.arvore('cabeca', v, f); b.poe(v, f, b.pinta(v, f, rosto, .7, 7), 'cabeca')
for s in (-1, 1):
    b.esfera((CX+s*.047,1.692,.225), (.0245,.0205,.02), rgb(0x8a2fe0), 'cabeca', 8, luz=True, frente=(s*.2,0,1)); b.esfera((CX+s*.045,1.692,.243), .0085, rgb(0xf3dcff), 'cabeca', 6, luz=True)
    b.tubo([(CX+s*.014,1.7,.252),(CX+s*.04,1.713,.259),(CX+s*.068,1.72,.238),(CX+s*.09,1.708,.2)], [.008,.013,.011,.004], PELE*.82, 'cabeca', 5, cima=(0,0,1))   # sobrancelha pesada
    b.tubo([(CX+s*.018,1.678,.248),(CX+s*.046,1.667,.246),(CX+s*.074,1.677,.218)], [.004,.008,.004], PELE2*1.05, 'cabeca', 4, cima=(0,0,1))
    b.tubo([(CX+s*.024,1.655,.262),(CX+s*.052,1.622,.246),(CX+s*.06,1.585,.215)], [.004,.0085,.004], PELE*.8, 'cabeca', 4, cima=(0,0,1))
GENG, DENTE = rgb(0x7b3b50), rgb(0xd2b273)
b.tubo([(CX-.048,1.585,.218),(CX-.034,1.606,.245),(CX-.012,1.614,.26),(CX+.012,1.614,.26),(CX+.034,1.606,.245),(CX+.048,1.585,.218)], [.006,.0095,.0105,.0105,.0095,.006], GENG, 'cabeca', 5, cima=(0,0,1))
# Queixo quadrado, com a junta perto da orelha.
J = Volume((-.12,1.42,.04), (.18,1.64,.34), .0078); J.x = J.x-CX; e, c = J.elipse, J.capsula
J.junta(c((.066,1.625,.115),(.046,1.525,.195),.03,.027,'s'), .02).junta(c((.03,1.512,.22),(0,1.508,.23),.03,.032,'s'), .02).corta(e((0,1.568,.235),(.04,.052,.075)), .01)
v, f = J.malha(520, 1)
b.poe(v, f, b.pinta(v, f, lambda p, n: mistura(pele(p, n), rgb(0x3b1424), (suave(np.hypot((p[:,0]-CX)/.044, (p[:,1]-1.58)/.05), 1.05, .88)*(p[:,2] > .13))[:,None]), .7, 8), 'queixo')
b.tubo([(CX-.045,1.56,.205),(CX-.034,1.543,.236),(CX-.012,1.537,.25),(CX+.012,1.537,.25),(CX+.034,1.543,.236),(CX+.045,1.56,.205)], [.006,.0095,.0105,.0105,.0095,.006], GENG, 'queixo', 5, cima=(0,0,1))
b.tubo([(CX,1.546,.13),(CX,1.556,.185),(CX,1.55,.22)], [.022,.026,.01], rgb(0x7d3550), 'queixo', 6, achata=.45)
for x, L, z in ((-.038,.024,.236),(-.025,.034,.248),(-.009,.02,.257),(.008,.022,.257),(.025,.036,.248),(.038,.022,.236)): b.tubo([(CX+x,1.61,z),(CX+x*1.02,1.61-L*.5,z+.004),(CX+x*.98,1.61-L,z)], [.0085,.0075,.0012], DENTE*sorte.uniform(.88,1.1), 'cabeca', 5)
for x, L, z in ((-.036,.026,.232),(-.02,.032,.246),(-.005,.018,.252),(.012,.021,.251),(.026,.034,.243),(.038,.02,.23)): b.tubo([(CX+x,1.541,z-.004),(CX+x,1.541+L*.5,z),(CX+x,1.541+L,z-.004)], [.0085,.007,.0012], DENTE*sorte.uniform(.82,1.05), 'queixo', 5)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    D = sys.argv[-1]+'/corrompido'
    fotografa(D, [('frente',(0,1.0,9),(0,.95,0),2.1),('lado',(-9,1.0,.0),(0,.95,.0),2.1),('costas',(0,1.2,-9),(0,.95,0),2.1),('rosto',(-1.6,1.7,4),(.0,1.55,.1),.75),('jogo',(-3.5,5,6),(0,.8,0),2.1),('punho',(-6,1.6,4),(-.4,.6,0),1.0)])
    folha(D, ['frente','lado','costas','rosto','jogo','punho'])
