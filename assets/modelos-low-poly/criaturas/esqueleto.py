"""O Esqueleto. Referência: docs/referencias/esqueleto-v2.png. Blender 4.2.

    blender -b --factory-startup --python-exit-code 1 -P esqueleto.py [-- fotos PASTA]

Em pé, braços soltos, sabre na mão direita (A, x negativo) apontado para a frente. As juntas são as mesmas do modelo
anterior, então poses, golpe e desmonte do jogo continuam valendo. Só a faixa passou para o ombro direito, como na imagem.
"""
from pathlib import Path
import sys
import bpy
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, str(Path(__file__).parent))
from escultura import A, Bicho, Volume, folha, fotografa, mistura, rgb, suave, uni

JUNTAS = {'bacia':(None,0,.9,0),'torso':('bacia',0,1,0),'cabeca':('torso',0,1.51,.05),'queixo':('cabeca',0,1.61,.06),
          'bracoA':('torso',-.26,1.42,0),'anteA':('bracoA',-.26,1.1,0),'maoA':('anteA',-.26,.82,0),
          'bracoB':('torso',.26,1.42,0),'anteB':('bracoB',.26,1.1,0),'maoB':('anteB',.26,.82,0),
          'coxaA':('bacia',-.115,.88,0),'canelaA':('coxaA',-.115,.47,0),'peA':('canelaA',-.115,.09,0),
          'coxaB':('bacia',.115,.88,0),'canelaB':('coxaB',.115,.47,0),'peB':('canelaB',.115,.09,0),
          'saiaF':('bacia',0,.93,.08),'saiaT':('bacia',0,.93,-.08),
          'cauda1':('torso',-.12,1.47,-.15),'cauda2':('cauda1',-.12,1.47,-.45),'cauda3':('cauda2',-.12,1.47,-.75)}
N = list(JUNTAS); LADOS = ((-1,'A'),(1,'B'))
b = Bicho(JUNTAS, {n: .08 for n in N}); sorte = np.random.default_rng(7)
OSSO, OSSO2, OSSO3 = rgb(0x84806a), rgb(0x3f3c40), rgb(0xb0a98e)
COURO, COURO2, COURO3, OURO = rgb(0x453123), rgb(0x271d19), rgb(0x60452f), rgb(0xa07a2e)
CINZA, CINZA2, CINZA3 = rgb(0x33383d), rgb(0x1b1f25), rgb(0x4a5054)
RUBRO, RUBRO2, RUBRO3 = rgb(0x7a2018), rgb(0x440f12), rgb(0x9a3222)
ACO, ACO2, FIO = rgb(0x5f6a72), rgb(0x383f4a), rgb(0xaab0ac)

def osso(p, n):
    r = mistura(OSSO2, OSSO, suave(n[:,1]+.5*n[:,2]+.4*np.abs(n[:,0]), -.85, .35)[:,None])
    return mistura(r, OSSO3, (suave(n[:,1]+.35*n[:,2], .45, 1.05)*.75)[:,None])
def poe(V, faces, peso, cor=osso, forca=1., alisa=1):
    v, f = V.malha(faces, alisa); b.poe(v, f, b.pinta(v, f, cor, forca, len(v)), peso); return v, f
def curva(P, n):
    P = np.array(P, float); Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); R = []
    for i in range(n):
        t = i/(n-1)*(len(P)-1); k = min(int(t), len(P)-2); t -= k; a, q, c, d = Q[k:k+4]; R.append(.5*(2*q+(c-a)*t+(2*a-5*q+4*c-d)*t*t+(3*q-a-3*c+d)*t**3))
    return np.array(R)
def anel(c, rx, rz, h, cor, peso, inc=0, n=14, esp=.012, gira=0, abre=0):
    v, f, cr = [], [], []
    for r, y0 in ((0,-h/2),(esp,-h*.36),(esp+abre,h*.36),(abre,h/2)):
        for j in range(n): a = 2*np.pi*j/n; v.append((c[0]+np.sin(a)*(rx+r),c[1]+y0+inc*np.sin(a+gira),c[2]+np.cos(a)*(rz+r)))
    for i in range(3):
        for j in range(n): k = (j+1) % n; f.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j)); cr.append(np.minimum(1,cor*((.7,1,1.4)[i])*sorte.uniform(.88,1.12)))
    b.poe(v, f, cr, peso)
def rebite(o, n, r, cor, peso, k=6):
    o = A(*o); n = uni(n); l = uni(np.cross((.1,1,.1), n)); m = np.cross(n, l); v = [o+n*r*.85]+[o+(l*np.cos(a)+m*np.sin(a))*r-n*r*.2 for a in 2*np.pi*(np.arange(k)+.5)/k]
    f = [(0,i+1,(i+1) % k+1) for i in range(k)]
    if np.cross(v[1]-v[0], v[2]-v[0])@n < 0: f = [q[::-1] for q in f]
    b.poe(v, f, [np.minimum(1,cor*sorte.uniform(.8,1.4)) for _ in f], peso)
def folhaP(P, Q, cor, peso, esp=.016, fecha=False, tem=None):
    """Folha em grade com frente, avesso e borda clara."""
    P, Q = np.asarray(P, float), np.asarray(Q, float); nv, nu = P.shape[:2]; k = nv*nu; v = np.concatenate([(P+Q*esp/2).reshape(-1,3),(P-Q*esp/2).reshape(-1,3)]); ix = lambda i, j: i*nu+j % nu
    cel = [(i,j) for i in range(nv-1) for j in range(nu if fecha else nu-1) if tem is None or tem(i,j)]; S = set(cel); f, cr = [], []
    for i, j in cel:
        q = [ix(i,j),ix(i,j+1),ix(i+1,j+1),ix(i+1,j)]
        if np.cross(v[q[2]]-v[q[0]], v[q[3]]-v[q[1]])@Q[i,j % nu] < 0: q = q[::-1]
        t = cor(i,j); f += [tuple(q),tuple(x+k for x in q[::-1])]; cr += [t,t*.45]
        for (di,dj), (a,d) in {(-1,0):(ix(i,j),ix(i,j+1)),(1,0):(ix(i+1,j),ix(i+1,j+1)),(0,-1):(ix(i,j),ix(i+1,j)),(0,1):(ix(i,j+1),ix(i+1,j+1))}.items():
            if (i+di,(j+dj) % nu if fecha else j+dj) in S: continue
            o = q.index(a); r = (a,d) if q[(o+1) % 4] == d else (d,a); f.append((r[1],r[0],r[0]+k,r[1]+k)); cr.append(np.minimum(1,t*1.4))
    us = sorted({x for q in f for x in q}); m = {x: i for i, x in enumerate(us)}; vv = v[us]; w = peso if isinstance(peso, str) else peso(vv)
    if len(vv) == len(cr): vv = np.concatenate([vv,vv[-1:]]); w = w if isinstance(w, str) else np.concatenate([w,w[-1:]])
    b.poe(vv, [tuple(m[x] for x in q) for q in f], cr, w)

# ---------- Coluna, costelas, esterno, clavícula e escápula ----------
for i in range(11):
    y = .985+.052*i; z = -.035-.05*np.sin(min(1,i/8)*np.pi)+(.05*(i-8)/2 if i > 8 else 0); r = .043-.0012*i
    b.esfera((0,y,z), (r,.021,r*.92), OSSO*(1.05 if i % 2 else .9), 'torso', 8, frente=(0,0,1)); b.esfera((0,y+.025,z), (r*.74,.012,r*.7), OSSO2, 'torso', 6)
    b.tubo([(0,y,z-.03),(0,y-.012,z-.066)], [.016,.007], OSSO, 'torso', 5)
    for s in (-1,1): b.tubo([(s*.03,y,z-.014),(s*.066,y+.004,z-.026)], [.014,.007], OSSO*.92, 'torso', 5)
for i, (w, fim) in enumerate(((.135,1),(.168,1),(.186,1),(.19,1),(.178,.86),(.15,.66))):
    y = 1.412-.056*i
    for s in (-1,1):
        P = curva([(s*.03,y+.03,-.1),(s*w*.62,y+.034,-.142),(s*w*1.02,y+.006,-.05),(s*w*.98,y-.028,.06),(s*w*.55,y-.05,.135),(s*.035,y-.03,.15)], 13)[:int(13*fim)]
        m = len(P); t = np.linspace(0,1,m); b.tubo(P, .0175+.0035*np.sin(t*np.pi)-(.007*(t > .95) if fim < 1 else 0), np.array([mistura(OSSO, OSSO3, .5*suave(q[2],-.05,.12))*(.82+.18*suave(q[2],-.15,0)) for q in P]), 'torso', 6, achata=1.3)
V = Volume((-.1,1.12,.08),(.1,1.46,.2),.008); V.junta(V.elipse((0,1.395,.135),(.046,.04,.02)),.01).junta(V.capsula((0,1.37,.146),(0,1.2,.158),.026,.021,achata=1),.015).junta(V.elipse((0,1.165,.152),(.014,.03,.012)),.012); poe(V, 180, 'torso')
V = Volume((-.32,1.18,-.22),(.32,1.52,.16),.0105); c, e = V.capsula, V.elipse
V.junta(c((.03,1.425,.118),(.12,1.452,.105),.019,.016,'s'),.01).junta(c((.12,1.452,.105),(.235,1.455,.01),.016,.024,'s'),.012)
V.junta(e((.145,1.35,-.15),(.07,.1,.02),'s'),.015).junta(c((.09,1.4,-.17),(.235,1.45,-.05),.014,.022,'s'),.014).junta(c((.1,1.27,-.15),(.13,1.24,-.145),.018,.014,'s'),.012); poe(V, 700, 'torso')

# ---------- Braços e pernas: hastes finas, pontas largas com dois nós ----------
def vara(x, y0, y1, r, R, peso, faces=260, extra=None):
    V = Volume((x-.12,y1-.09,-.12),(x+.12,y0+.09,.14),.0088); c, e = V.capsula, V.elipse; m = (y0+y1)/2
    V.junta(c((x,y0,0),(x,m,.004),r*1.12,r),.01).junta(c((x,m,.004),(x,y1,0),r,r*1.12),.01).junta(e((x,y0-.008,0),(R,R*.95,R)),.03)
    for s in (-1,1): V.junta(e((x+s*R*.5,y1+.012,0),(R*.66,R*.78,R*.92)),.012)
    V.corta(c((x,y1+.03,R*1.05),(x,y1-.03,R*1.05),.012,.012),.012)
    if extra: extra(V, c, e)
    return poe(V, faces, peso)
for s, l in LADOS:
    X = s*.26; vara(X, 1.415, 1.115, .0265, .05, 'braco'+l, 300)
    V = Volume((X-.1,.77,-.1),(X+.1,1.17,.1),.0085); c, e = V.capsula, V.elipse
    V.junta(c((X-s*.02,1.09,.008),(X-s*.024,.85,.008),.021,.019),.01).junta(e((X-s*.012,1.092,.01),(.032,.028,.034)),.014).junta(c((X+s*.024,1.1,-.014),(X+s*.022,.85,-.004),.018,.016),.006).junta(e((X+s*.012,1.105,-.032),(.026,.036,.022)),.012).junta(e((X,.845,.0),(.04,.026,.034)),.014); poe(V, 300, 'ante'+l)
    # Braçadeira de couro com beiras grossas e tira afivelada.
    P = [(X,y,0) for y in (.862,.9,.95,.99)]; b.tubo(P, [.056,.059,.065,.071], np.array([COURO*k for k in (.85,1,1.1,1)]), 'ante'+l, 11, cima=(0,0,1))
    anel((X,.868,0), .056, .056, .034, COURO3, 'ante'+l, n=11, esp=.013); anel((X,.985,0), .069, .069, .042, COURO3, 'ante'+l, n=11, esp=.015); anel((X,.925,0), .06, .06, .026, COURO2*1.3, 'ante'+l, .004, 11, .012)
    for a in (-1.9,-.6,.6,1.9): rebite((X+np.sin(a)*.086,.985,np.cos(a)*.086), (np.sin(a),0,np.cos(a)), .0105, OURO, 'ante'+l)
    rebite((X+s*.03,.925,.066), (s*.3,0,1), .0135, OURO, 'ante'+l, 4)
    X = s*.115; vara(X, .872, .49, .031, .054, 'coxa'+l, 340)
    def joelho(V, c, e): V.junta(e((X,.478,.05),(.036,.042,.022)),.01).junta(c((X+s*.04,.42,-.014),(X+s*.034,.14,-.008),.014,.013),.008)
    V = Volume((X-.11,.06,-.1),(X+.11,.56,.11),.009); c, e = V.capsula, V.elipse
    V.junta(e((X,.44,0),(.055,.036,.048)),.02).junta(c((X,.43,.006),(X,.14,0),.03,.024),.03); joelho(V, c, e); poe(V, 420, 'canela'+l)

# ---------- Bacia, cós de couro, cinto e bolsas ----------
V = Volume((-.2,.78,-.14),(.2,1.04,.14),.011); V.junta(V.elipse((.085,.93,-.01),(.075,.075,.08),'s'),.03).junta(V.elipse((.115,.88,0),(.045,.045,.045),'s'),.02).junta(V.elipse((0,.91,-.06),(.06,.06,.035)),.03); poe(V, 300, 'bacia')
b.tubo([(0,y,0) for y in (.925,.965,1.01,1.045)], [.172,.166,.158,.17], np.array([COURO*k for k in (.7,.95,1.05,1.2)]), 'bacia', 16, achata=.82, cima=(0,0,1), fecha=False)
b.tubo([(0,y,0) for y in (1.045,1.02,.98)], [.164,.15,.15], np.array([COURO2*.7]*3), 'bacia', 16, achata=.82, cima=(0,0,1), fecha=False)
anel((0,.962,0), .164, .138, .074, COURO*1.15, 'bacia', .004, 20, .022)
for y in (.993,.931): anel((0,y,0), .182, .156, .012, COURO3*1.1, 'bacia', .004, 20, .007)
Z = .166
for p, q in (((-.05,1.01,Z),(.05,1.01,Z)),((-.05,.914,Z),(.05,.914,Z)),((-.046,1.015,Z),(-.046,.909,Z)),((.046,1.015,Z),(.046,.909,Z))): b.tubo([p,(A(*p)*.94+A(*q)*.06),(A(*p)*.06+A(*q)*.94),q], [.01,.0145,.0145,.01], OURO*1.05, 'bacia', 4)
b.tubo([(-.004,.962,Z+.008),(.05,.962,Z+.014)], [.008,.007], OURO*1.3, 'bacia', 4)
for a in np.radians((38,62,118,146,180,214,242,298)): rebite((np.sin(a)*.189,.962,np.cos(a)*.163), (np.sin(a),0,np.cos(a)), .0115, OURO, 'bacia')
def bolsa(a, y, w, h, d):
    f = A(np.sin(a),0,np.cos(a)); l = A(np.cos(a),0,-np.sin(a)); o = A(np.sin(a)*.185,y,np.cos(a)*.158); u = A(0,1,0)
    def bloco(o, w, h, d, cor):
        v = [o+l*x*w*k+u*yy*h*k+f*z for z, k in ((0,1),(d*.7,1),(d,.8)) for x, yy in ((-1,-1),(1,-1),(1,1),(-1,1))]; q = [(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(2) for j in range(4)]+[(0,1,2,3),(8,9,10,11)]
        b._voltado(v, q, [cor*k for k in (.75,.75,.75,.75,.95,.95,.95,.95,1.15,1.15,1.15,1.15)], 'bacia')
    bloco(o, w, h, d, COURO); bloco(o+u*h*.45+f*.004, w*1.1, h*.55, d*1.05, COURO3*.9); rebite(o+f*(d*1.05+.006)+u*h*.12, f, .011, OURO, 'bacia', 5)
bolsa(-.85, .925, .042, .05, .05); bolsa(-1.6, .92, .034, .056, .045); bolsa(1.35, .93, .034, .044, .04)

# ---------- Saiote rasgado, com a tira vermelha na frente e outra atrás ----------
def pesoSaia(v):
    w = np.zeros((len(v),len(N))); s = suave(v[:,1], .74, .95); fr = suave(v[:,2], -.07, .07)
    w[:,N.index('bacia')] = s; w[:,N.index('saiaF')] = (1-s)*fr; w[:,N.index('saiaT')] = (1-s)*(1-fr); return w
def saia(a0, a1, comp, folga, nu, cor, fundo=.09, prega=.013, fecha=False, sem=0):
    nv = 5; P = np.zeros((nv,nu,3)); Q = np.zeros_like(P); de = [(-fundo*(.5+.7*sorte.random()) if j % 2 else fundo*.45*sorte.random()) for j in range(nu)]
    for i, t in enumerate((0,.3,.58,.82,1)):
        for j in range(nu):
            a = a0+(a1-a0)*j/(nu if fecha else nu-1); r = .158+folga+.105*t+prega*np.sin(j*np.pi+sem)*(.3+t)*(1 if j % 2 else -1); y = .945-comp*t+(de[j] if i == 4 else de[j]*.2 if i == 3 else 0)
            P[i,j] = A(np.sin(a)*r*1.12,y,np.cos(a)*r*.95); Q[i,j] = uni(A(np.sin(a),.2,np.cos(a)))
    folhaP(P, Q, lambda i, j: cor(i, j), pesoSaia, .014, fecha)
g = lambda k: (lambda i, j: mistura(mistura(CINZA, CINZA3, .4*sorte.random()), CINZA2, min(1,k+.35*(j % 2)+.1*sorte.random())))
saia(0, 2*np.pi, .3, 0, 26, g(.45), .11, .012, True, 1.2); saia(-2.5, -.1, .255, .016, 13, g(.05), .1, .012, sem=1.4); saia(.95, 2.6, .27, .016, 9, g(.08), .1, .012, sem=1.4)
v = lambda i, j: mistura(mistura(RUBRO*.86, RUBRO3*.8, .4*sorte.random()), RUBRO2, .45*(j % 2)+.15*sorte.random())
saia(-.12, .82, .36, .032, 7, v, .1, .01, sem=1.4); saia(.3, 1.1, .3, .024, 6, lambda i, j: v(i, j)*.72, .1, .01, sem=1.4); saia(np.pi-.42, np.pi+.2, .34, .03, 5, v, .11, .01, sem=1.4)

# ---------- Capuz caído: manto rasgado e três dobras grossas em volta do pescoço ----------
nu, nv = 34, 9; P = np.zeros((nv,nu,3)); Q = np.zeros_like(P); de = [(-.05*(.4+.8*sorte.random()) if j % 2 else .012) for j in range(nu)]
for j in range(nu):
    a = 2*np.pi*j/nu; s, co = np.sin(a), np.cos(a); fr, tr = max(0,co), max(0,-co); yh = 1.405-.135*fr**1.5-.23*tr**1.2-.03*max(0,s)
    for i in range(nv):
        t = i/(nv-1); q = np.sin(t*np.pi/2)**1.25; rx = .1+.142*q; rz = .1+(.1 if co > 0 else .108)*q; pr = .013*np.sin(5*a+4.2*t*(1 if s > 0 else -1)+1)*np.sin(np.pi*min(1,t*1.1))
        P[i,j] = A(s*(rx+pr), 1.535-(1.535-yh)*(1-np.cos(t*np.pi/2))**1.0+(de[j]*(.4+tr) if i == nv-1 else 0), co*(rz+pr)-.012)
for i in range(nv):
    for j in range(nu): du = P[i,(j+1)%nu]-P[i,j-1]; dv = P[min(i+1,nv-1),j]-P[max(i-1,0),j]; n = uni(np.cross(dv, du)); Q[i,j] = n if n@A(P[i,j][0],.12,P[i,j][2]) > 0 else -n
folhaP(P, Q, lambda i, j: mistura(mistura(CINZA, CINZA3, .45*sorte.random()+.25*(np.sin(5*2*np.pi*j/nu+4.2*i/nv+1) > .3)), CINZA2, .1+.35*(np.sin(5*2*np.pi*j/nu+4.2*i/nv+1) < -.3)), 'torso', .02, True)
def manto(a, t, d=0):
    """Ponto do manto na volta a e na descida t, afastado d para fora."""
    def m(a, t):
        co, si = np.cos(a), np.sin(a); fr, tr = max(0,co), max(0,-co); yh = 1.405-.135*fr**1.5-.23*tr**1.2-.03*max(0,si); q = np.sin(t*np.pi/2)**1.25
        return A(si*(.1+.142*q),1.535-(1.535-yh)*(1-np.cos(t*np.pi/2)),co*(.1+(.1 if co > 0 else .108)*q)-.012)
    n = uni(np.cross(m(a,t+.01)-m(a,t-.01), m(a+.01,t)-m(a-.01,t))); return m(a,t)+(n if n@A(np.sin(a),.4,np.cos(a)) > 0 else -n)*d
def dobra(t0, frente, tras, r, cor, fase, onda=.05):
    """Dobra grossa deitada no manto, que cai mais na frente. A beira de cima é larga e a de baixo some no pano."""
    an = np.linspace(0,2*np.pi,31); tt = [t0+frente*max(0,np.cos(a+.25*np.sin(fase)))**2+tras*max(0,-np.cos(a))**2+onda*np.sin(2*a+fase) for a in an]
    b.tubo([manto(a,t,r*.35) for a, t in zip(an,tt)], [r*(1+.28*np.sin(3*a+fase)) for a in an], np.array([cor*(1+.14*np.sin(4*a+fase)) for a in an]), 'torso', 7, fecha=False)
dobra(.02, .05, 0, .03, CINZA3*1.0, 0, .0); dobra(.24, .13, .02, .034, CINZA*1.15, 1.7, .03); dobra(.42, .2, .04, .032, CINZA3*.92, 3.1); dobra(.6, .24, .1, .027, CINZA*1.05, 4.6); dobra(.76, .16, .1, .02, CINZA3*.85, 6.)
# Correia que cruza o peito, do ombro direito para baixo das costelas esquerdas.
def correia(P, larg, cor, cima=None, n=22, esp=.02):
    C = curva(P, n); T = np.gradient(C, axis=0); G = np.zeros((n,4,3)); Q = np.zeros_like(G)
    for i in range(n):
        o = uni(A(C[i][0]*.8,.25 if C[i][1] > 1.42 else 0,C[i][2])); t = uni(T[i]); o = uni(o-t*(o@t)); l = np.cross(t, o)
        for j, k in enumerate((-.5,-.34,.34,.5)): G[i,j] = C[i]+l*k*larg+o*(.006 if j in (0,3) else 0); Q[i,j] = o
    folhaP(G, Q, lambda i, j: cor*(1.4 if j != 1 else 1)*sorte.uniform(.92,1.08), 'torso', esp); return C
C = correia([(-.215,1.485,-.03),(-.185,1.46,.115),(-.09,1.37,.205),(.03,1.255,.212),(.13,1.15,.172),(.198,1.09,.07),(.19,1.1,-.06),(.08,1.2,-.185),(-.06,1.35,-.215),(-.18,1.47,-.13),(-.215,1.485,-.03)], .056, COURO*1.05)
rebite(C[4]+A(-.004,.0,.022), (-.3,.2,1), .02, OURO, 'torso', 4); rebite(C[8]+A(.01,.006,.018), (.5,0,1), .013, OURO, 'torso')

# ---------- Ombreira direita de couro em três lâminas ----------
def lame(r, v0, v1, abre, cor, esp=.018, u1=1.75):
    o = A(-.268,1.405,0); nu, nv = 13, 5; P = np.zeros((nv,nu,3)); Q = np.zeros_like(P)
    for i in range(nv):
        for j in range(nu):
            u = -u1+2*u1*j/(nu-1); w = v0+(v1-v0)*i/(nv-1); k = 1+abre*(i/(nv-1))**2; d = A(-np.cos(w)*np.cos(u),np.sin(w),np.cos(w)*np.sin(u)); P[i,j] = o+d*A(*r)*A(k,1,k); Q[i,j] = uni(d/A(*r))
    folhaP(P, Q, lambda i, j: cor*(1.55 if i == nv-2 else 1)*(1.3 if j in (0,nu-2) else 1)*sorte.uniform(.9,1.1), 'bracoA', esp)
    b.tubo(P[-1]+Q[-1]*.004, [.0085]*nu, COURO3*1.1, 'bracoA', 5); return P, Q
lame((.088,.09,.112), -.3, -.95, .16, COURO*.85, u1=1.5); lame((.094,.092,.12), .15, -.55, .2, COURO*1.0, u1=1.6); P, Q = lame((.1,.092,.128), 1.45, -.12, .24, COURO*1.12, u1=1.7)
for j in (1,4,8,11): rebite(P[3,j]+Q[3,j]*.012, Q[3,j], .0115, OURO, 'bracoA')

# ---------- Faixa vermelha: duas pontas compridas que o jogo balança ----------
def pesoFita(v):
    w = np.zeros((len(v),len(N))); d = -.15-v[:,2]; a = suave(d,.12,.42); c = suave(d,.42,.74); w[:,N.index('cauda1')] = 1-a; w[:,N.index('cauda2')] = a*(1-c); w[:,N.index('cauda3')] = a*c; return w
for x0, q, L, larg, sem, cor in ((-.02,.0,.98,.2,1.,1.),(-.06,-.085,.78,.17,4.2,.86)):
    nv, nu = 15, 6; P = np.zeros((nv,nu,3)); Q = np.zeros_like(P); de = (.05,-.07,.04,-.1,.0,-.05)
    for i in range(nv):
        t = i/(nv-1); w = larg*(.36+.9*t**.7-.25*t**3); g = .75*np.sin(4.6*t+sem)
        for j in range(nu):
            u = j/(nu-1)-.5; e = (.014*np.sin(i*2.4+j) if j in (0,nu-1) else 0); P[i,j] = A(-.12+x0+u*w*np.cos(g)+e+.045*np.sin(4*t+sem),1.47+q+.05*np.sin(6.6*t+sem)*(.3+t)+u*w*np.sin(g)+.014*np.cos(j*2.2),-.12-L*t+(de[j]*1.1 if i == nv-1 else 0))
    for i in range(nv):
        for j in range(nu): Q[i,j] = uni(np.cross(P[min(i+1,nv-1),j]-P[max(i-1,0),j], P[i,min(j+1,nu-1)]-P[i,max(j-1,0)]))
        if Q[i,2][1] < 0: Q[i] *= -1
    folhaP(P, Q, lambda i, j: cor*mistura(mistura(RUBRO, RUBRO3, .5*sorte.random()+.25*(j % 2)), RUBRO2, .35*(np.sin(6.6*i/14+sem) < -.2)), pesoFita, .014, tem=lambda i, j: (i,j) not in ((9,2),(12,1)))
b.esfera((-.13,1.465,-.13), (.055,.05,.045), RUBRO*.9, 'torso', 8, frente=(-.3,.2,-1))

# ---------- Mãos ----------
X = -.26; V = Volume((X-.09,.68,-.09),(X+.09,.86,.09),.0078); V.junta(V.elipse((X-.004,.782,0),(.034,.046,.05)),.01).junta(V.capsula((X,.835,0),(X,.79,0),.034,.036),.02); poe(V, 200, 'maoA', lambda p, n: mistura(COURO2, COURO*1.1, suave(n[:,1]+.4*n[:,2], -.8, .6)[:,None]))
for i in range(4): z = -.036+i*.024; b.tubo([(X-.03,.778,z),(X-.042,.746,z),(X-.01,.719,z),(X+.026,.735,z),(X+.026,.755,z)], [.0145,.0155,.015,.0135,.009], COURO*(1.0+.1*(i % 2)), 'maoA', 6); b.esfera((X-.04,.776,z), .0135, OSSO, 'maoA', 6)
b.tubo([(X+.02,.792,.034),(X+.038,.765,.052),(X+.016,.735,.056),(X-.012,.73,.05)], [.0155,.0155,.014,.009], COURO*1.15, 'maoA', 6)
X = .26; V = Volume((X-.12,.6,-.12),(X+.07,.86,.13),.0074); c, e = V.capsula, V.elipse
V.junta(e((X,.812,0),(.03,.024,.034)),.012)
for i, L in enumerate((.92,1.08,1.,.84)):
    z = .039-.026*i; a = (X+.004,.735,z*1.25+.004); m = (X+.012,.735-.058*L,z*1.55+.01); q = (X-.012,.735-.1*L,z*1.7+.016); u = (X-.04,.735-.122*L,z*1.7+.016)
    V.junta(c((X,.8,z*.7),a,.0105,.0105),.004).junta(e(a,(.0165,.0165,.0165)),.004).junta(c(a,m,.0115,.0105),.003).junta(e(m,(.0145,.0145,.0145)),.003).junta(c(m,q,.0108,.0098),.003).junta(e(q,(.0125,.0125,.0125)),.003).junta(c(q,u,.0098,.0055),.002)
V.junta(c((X-.004,.795,.028),(X-.02,.748,.066),.012,.012),.005).junta(e((X-.02,.748,.066),(.0155,.0155,.0155)),.003).junta(c((X-.02,.748,.066),(X-.042,.702,.076),.0115,.006),.003); poe(V, 560, 'maoB')

# ---------- Sabre: lâmina curva com fio lascado, guarda redonda e pomo de latão ----------
X = -.26; Y = .754
b.tubo([(X,Y,z) for z in np.linspace(-.095,.09,9)], [.021+.0035*(i % 2) for i in range(9)], np.array([COURO*(.8 if i % 2 else 1.2) for i in range(9)]), 'maoA', 7)
b.tubo([(X,Y,z) for z in (-.134,-.126,-.1,-.09)], [.018,.032,.034,.02], np.array([OURO*k for k in (.8,1.2,1,.7)]), 'maoA', 8)
def disco(z0, z1, rx, ry, cor):
    n = 14; v = [(X+np.cos(a)*rx*k,Y-.004+np.sin(a)*ry*k,z) for z, k in ((z0,.86),(z0+.007,1),(z1-.007,1),(z1,.86)) for a in 2*np.pi*(np.arange(n)+.5)/n]
    b._voltado(v, [(i*n+j,i*n+(j+1)%n,i*n+n+(j+1)%n,i*n+n+j) for i in range(3) for j in range(n)]+[tuple(range(n)),tuple(range(3*n,4*n))], [cor*(1.25 if i//n in (0,3) else .85) for i in range(4*n)], 'maoA')
disco(.078, .108, .052, .092, OURO); disco(.104, .122, .03, .055, OURO*.75)
S = [(.11,.034,-.046,0),(.2,.03,-.062,0),(.29,.026,-.08,0),(.31,.026,-.066,1),(.33,.026,-.086,0),(.46,.025,-.103,0),(.55,.032,-.106,0),(.565,.034,-.08,1),(.59,.037,-.104,0),(.7,.056,-.092,0),(.775,.082,-.07,0),(.79,.088,-.044,1),(.81,.097,-.058,0),(.9,.146,-.002,0),(.98,.196,.082,0),(1.03,.232,.168,0),(1.06,.262,.258,0)]
v, f, cr = [], [], []
for i, (z, a, q, dente) in enumerate(S):
    h = a-q; k = min(1, h/.09)
    for t, x in ((0,.0085),(.16,.0125),(.6,.0105),(1,.0008)): v += [(X-x*k,Y+a-h*t,z),(X+x*k,Y+a-h*t,z)]
for i in range(len(S)-1):
    o = i*8; f.append((o,o+1,o+9,o+8)); cr.append(ACO*1.25)
    for t in range(3):
        c = (ACO2*1.15, ACO*sorte.uniform(.88,1.1), FIO*sorte.uniform(.88,1.05))[t]; f += [(o+2*t,o+8+2*t,o+10+2*t,o+2+2*t),(o+1+2*t,o+3+2*t,o+11+2*t,o+9+2*t)]; cr += [c,c]
f.append((0,2,4,6,7,5,3,1)); cr.append(ACO2); v = np.array(v); q = f[1]
if np.cross(v[q[1]]-v[q[0]], v[q[2]]-v[q[0]])[0] > 0: f = [q[::-1] for q in f]
b.poe(v, f, cr, 'maoA')
for z, y, d in ((.4,-.04,.05),(.68,.0,-.05),(.2,.0,.04)):
    for s in (-1,1): b.tubo([(X+s*.0112,Y+y,z),(X+s*.0114,Y+y-.02,z+d*.5),(X+s*.0112,Y+y-.045,z+d*.3)], [.002,.0034,.001], ACO2*.6, 'maoA', 3)

# ---------- Botas de couro abertas, com os dedos de osso à mostra ----------
for s, l in LADOS:
    X = s*.115
    b.tubo([(X,y,-.004) for y in (.1,.15,.22,.29,.33)], [.055,.054,.059,.066,.07], np.array([COURO*k for k in (.8,.95,1,1.1,1)]), 'canela'+l, 11, cima=(0,0,1))
    anel((X,.325,-.004), .068, .068, .046, COURO3, 'canela'+l, .003, 12, .017); anel((X,.248,-.004), .061, .061, .03, COURO2*1.35, 'canela'+l, -.006, 12, .014); anel((X,.17,-.004), .055, .057, .044, COURO3*.92, 'canela'+l, .006, 12, .016)
    for a in (-1.6,-.45,.45,1.6): rebite((X+np.sin(a)*.086,.326,np.cos(a)*.086-.004), (np.sin(a),0,np.cos(a)), .0105, OURO, 'canela'+l)
    for a in (-.35,.35): rebite((X+np.sin(a)*.074,.17,np.cos(a)*.076-.004), (np.sin(a),0,np.cos(a)), .0095, OURO, 'canela'+l)
    V = Volume((X-.11,-.02,-.13),(X+.11,.16,.2),.0095); c, e = V.capsula, V.elipse
    V.junta(e((X,.06,-.035),(.058,.07,.066)),.02).junta(c((X,.09,.0),(X+s*.006,.05,.095),.052,.05),.03).corta(V.z+0*V.x+0*V.y-.125 if False else -(V.z+0*V.x+0*V.y-.12),.012).corta(V.y+0*V.x+0*V.z-.012,.006); poe(V, 300, 'pe'+l, lambda p, n: mistura(COURO2, COURO*1.12, suave(n[:,1]+.4*n[:,2], -.7, .7)[:,None]))
    n = 14; pt = [(np.sin(a)*.064*(1.08 if np.cos(a) > 0 else .92),np.cos(a)*(.165 if np.cos(a) > 0 else .1)) for a in 2*np.pi*np.arange(n)/n]; v = [(X+s*.004+x*k,y,z*k+.03) for y, k in ((.0,.97),(.006,1),(.022,1),(.026,.97)) for x, z in pt]
    b._voltado(v, [(i*n+j,i*n+(j+1)%n,i*n+n+(j+1)%n,i*n+n+j) for i in range(3) for j in range(n)]+[tuple(range(n)),tuple(range(3*n,4*n))], [COURO2*(.8 if i < n else 1.25) for i in range(4*n)], 'pe'+l)
    for z, r, y in ((.045,.068,.055),(.098,.066,.04)): b.tubo([(X+np.sin(a)*r+s*.004,.02+np.cos(a)*(y+.05),z-.022*np.cos(a)) for a in np.linspace(-1.5,1.5,8)], [.013]*8, COURO3, 'pe'+l, 5, achata=1.5, cima=(0,0,1))
    V = Volume((X-.1,.0,.08),(X+.1,.09,.24),.0072); c, e = V.capsula, V.elipse
    for i in range(5):
        x = X-s*.046+s*.0225*i; z = .148-.007*i; L = .056-.007*i; r = .0145 if i else .0195; V.junta(c((x,.05,.1),(x,.043,z),r*.85,r*.85),.003).junta(e((x,.044,z),(r*1.12,r*1.12,r)),.003).junta(c((x,.042,z),(x,.034,z+L),r*.86,r*.62),.003).junta(e((x,.034,z+L),(r*.95,r*.8,r)),.003)
    poe(V, 420, 'pe'+l)

# ---------- Crânio: testa alta, cenho fechado, órbitas fundas e maçãs salientes ----------
H = Volume((-.17,1.55,-.16),(.17,1.92,.24),.0068); e, c = H.elipse, H.capsula
H.junta(e((0,1.775,.018),(.122,.112,.14)),.02).junta(e((0,1.735,-.03),(.105,.09,.105)),.03).junta(e((0,1.675,.105),(.072,.075,.07)),.035)
H.junta(c((.014,1.727,.156),(.092,1.762,.108),.023,.02,'s'),.014).junta(c((.04,1.672,.148),(.093,1.683,.1),.015,.017,'s'),.014).junta(c((.093,1.683,.1),(.116,1.707,.02),.0145,.011,'s'),.012)
H.junta(c((0,1.733,.156),(0,1.712,.176),.0125,.011),.01).junta(e((0,1.638,.14),(.05,.026,.036)),.016)
H.corta(e((.049,1.713,.162),(.034,.029,.05),'s'),.009).corta(c((.026,1.702,.17),(.07,1.722,.15),.016,.02,'s'),.008).corta(e((.011,1.677,.178),(.0125,.021,.028),'s'),.005).corta(e((.105,1.64,.06),(.028,.034,.05),'s'),.02).corta(e((.125,1.75,.075),(.018,.035,.045),'s'),.025)
H.corta(e((0,1.6,.06),(.045,.035,.06)),.02)
def cranio(p, n):
    ax = np.abs(p[:,0]); r = osso(p, n); r = mistura(r, rgb(0x120b12), (suave(np.hypot((ax-.05)/1.18, p[:,1]-1.713), .034, .024)*(p[:,2] > .085))[:,None])
    r = mistura(r, rgb(0x170d13), (suave(np.hypot(ax/.026, (p[:,1]-1.677)/.027), 1.02, .8)*(p[:,2] > .12))[:,None]); return mistura(r, OSSO2*.8, (.6*suave(np.hypot(ax-.105, p[:,1]-1.64), .04, .015)*(p[:,2] > .0))[:,None])
v, f = poe(H, 1900, 'cabeca', cranio, .8); b.arvore('cranio', v, f)
def trinca(P, r):
    T = [b.raio('cranio', A(0,1.77,.0)+uni(A(*p))*.4, -uni(A(*p)))[0]+uni(A(*p))*.0008 for p in P]; b.tubo(T, [r*.4]+[r]*(len(T)-2)+[r*.2], rgb(0x2a1a20), 'cabeca', 4)
trinca([(-.35,.5,.75),(-.42,.62,.6),(-.36,.72,.5),(-.5,.8,.38),(-.42,.95,.2)], .0036); trinca([(-.36,.72,.5),(-.2,.82,.5),(-.14,.9,.36)], .003); trinca([(.2,.55,-.8),(.1,.7,-.7),(.2,.85,-.55),(.08,1,-.35)], .0036); trinca([(.1,.7,-.7),(-.08,.62,-.75)], .003)
for s in (-1,1):
    b.esfera((s*.047,1.709,.128), (.0125,.0115,.009), rgb(0xff7a14), 'cabeca', 8, luz=True); b.esfera((s*.046,1.709,.1365), .005, rgb(0xffd070), 'cabeca', 6, luz=True)
DENTE = rgb(0xaea587)
for i, x in enumerate(np.linspace(-.044,.044,8)):
    z = .176-6.5*x*x; L = (.03,.036,.029,.034,.033,.025,.036,.028)[i]; b.tubo([(x,1.634,z-.006),(x*1.02,1.634-L*.55,z+.001),(x*1.02,1.634-L,z-.003)], [.0062,.0068,.0048], DENTE*sorte.uniform(.8,1.12), 'cabeca', 5)
J = Volume((-.14,1.5,-.02),(.14,1.72,.22),.007); e, c = J.elipse, J.capsula
J.junta(c((.09,1.672,.03),(.083,1.588,.055),.013,.018,'s'),.012).junta(c((.083,1.588,.055),(.034,1.558,.148),.02,.021,'s'),.014).junta(e((0,1.552,.156),(.04,.026,.026)),.014).corta(e((0,1.6,.09),(.055,.035,.075)),.01); poe(J, 520, 'queixo', osso, .8)
for i, x in enumerate(np.linspace(-.04,.04,7)):
    z = .168-7*x*x; L = (.027,.032,.027,.024,.031,.029,.026)[i]; b.tubo([(x,1.566,z-.008),(x,1.57+L*.5,z-.001),(x,1.57+L,z-.004)], [.0066,.0066,.0046], DENTE*sorte.uniform(.76,1.05), 'queixo', 5)

b.exporta(Path(__file__).with_suffix('.glb'))
if 'fotos' in sys.argv:
    D = sys.argv[-1]+'/esqueleto'
    fotografa(D, [('frente',(0,1.0,9),(0,.95,0),2.05),('lado',(-9,1.0,.0),(0,.95,.0),2.4),('costas',(0,1.2,-9),(0,.95,0),2.05),('rosto',(-1.8,1.9,4),(-.03,1.6,.05),.75),('jogo',(-3.5,5,6),(0,.8,0),2.3),('perna',(-3,1.2,6),(-.05,.5,.1),1.15)])
    folha(D, ['frente','lado','costas','rosto','jogo','perna'])
