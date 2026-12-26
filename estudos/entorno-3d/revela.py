"""Revela a foto do vale: junta névoa pela profundidade, acerta cor e grava a imagem e o relevo que o jogo usa.
blender -b --factory-startup -P revela.py -- pasta [jpg]"""
import sys, json
from pathlib import Path
import bpy
import numpy as np
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
p = Path(sys.argv[sys.argv.index('--')+1]).resolve(); cor = np.load(p/'cor.npy'); fundo = np.load(p/'fundo.npy'); v = json.loads((p/'vale.json').read_text())
corte = v.get('corte', [0, 1, 0, 1]); h, w = fundo.shape; c = json.loads((AQUI/'campo.json').read_text())
D0, F0 = (np.array(c[k]).reshape(c['nz']+1, c['nx']+1) for k in 'DF')
def le(M, x, z):
    a = np.clip((x-c['X0'])/c['passo'], 0, c['nx']-.001); b = np.clip((z-c['Z0'])/c['passo'], 0, c['nz']-.001); i, j = a.astype(int), b.astype(int); s, t = a-i, b-j
    return (M[j, i]*(1-s)+M[j, i+1]*s)*(1-t)+(M[j+1, i]*(1-s)+M[j+1, i+1]*s)*t
suave = lambda x, a, b: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
u = v['X0']+(v['X1']-v['X0'])*(corte[0]+(corte[1]-corte[0])*(np.arange(w)+.5)/w); k = v['V0']+(v['V1']-v['V0'])*(corte[2]+(corte[3]-corte[2])*(np.arange(h)+.5)/h); U, K = np.meshgrid(u, k)
fundo = np.minimum(fundo, 330); s = fundo-v['recuo']; y = K*v['cima'][1]+s*v['dir'][1]; z = K*v['cima'][2]+s*v['dir'][2]; F = le(F0, U, z); D = le(D0, U, z)+np.hypot(U-np.clip(U, c['X0'], c['X0']+c['nx']*c['passo']), z-np.clip(z, c['Z0'], c['Z0']+c['nz']*c['passo']))
desce = F-y                                    # quanto o ponto está abaixo do piso mais perto
nev = .5*suave(desce, 4, 13.5)+.25*suave(D, 10, 36); neblina = np.array([.028, .125, .16]); cor = cor*(1-nev[..., None])+neblina*nev[..., None]
# Manchas largas de sol e de sombra fria, para a mata não ficar toda igual.
mancha = .5+.5*np.sin(U*.075+1.3)*np.cos(z*.085+.5)+.3*np.sin(U*.17-z*.13+2); mancha = suave(mancha, .15, 1.05)[..., None]
cor = cor*(mancha*np.array([1.22, 1.08, .86])+(1-mancha)*np.array([.66, .84, 1.06]))
cor *= (1-.3*suave(D, 14, 40))[..., None]; cor = np.maximum(cor, 0); lum = cor@np.array([.2126, .7152, .0722]); cor = lum[..., None]+(cor-lum[..., None])*1.12; cor = np.clip(cor, 0, None); cor = cor/(1+cor*.18)
srgb = np.where(cor <= .0031308, cor*12.92, 1.055*np.power(np.maximum(cor, 1e-6), 1/2.4)-.055).clip(0, 1)
im = bpy.data.images.new('v', w, h); im.colorspace_settings.name = 'Non-Color'; a = np.ones((h, w, 4), np.float32); a[..., :3] = srgb; im.pixels.foreach_set(a.ravel()); cena = bpy.context.scene; cena.view_settings.view_transform = 'Raw'
cena.render.image_settings.file_format = 'JPEG'; cena.render.image_settings.quality = 88; im.filepath_raw = str(p/'vale.jpg'); im.file_format = 'JPEG'; im.save(quality=88)
np.save(p/'y.npy', y.astype(np.float32)); print('revelado', w, h, float(y.min()), float(y.max()), (p/'vale.jpg').stat().st_size)

if corte == [0, 1, 0, 1]:                      # relevo: um ponto a cada 0,8 m, com a profundidade da própria foto
    import base64
    gw, gh = round((v['X1']-v['X0'])/.8)+1, round((v['V1']-v['V0'])/.8)+1; bx = np.linspace(0, w, gw+1).astype(int); by = np.linspace(0, h, gh+1).astype(int)
    n = 5; J = np.round(np.linspace(0, h-1, gh)).astype(int); I = np.round(np.linspace(0, w-1, gw)).astype(int); esp = max(1, w//2048)
    G = np.percentile(np.stack([s[np.clip(J+a*esp, 0, h-1)][:, np.clip(I+b*esp, 0, w-1)] for a in range(-n//2+1, n//2+1) for b in range(-n//2+1, n//2+1)]), 35, axis=0)
    P = np.pad(G, 1, mode='edge'); G = .5*G+.125*(P[1:-1, :-2]+P[1:-1, 2:]+P[:-2, 1:-1]+P[2:, 1:-1])
    gu = np.linspace(v['X0'], v['X1'], gw); gk = np.linspace(v['V0'], v['V1'], gh); GU, GK = np.meshgrid(gu, gk); gz = GK*v['cima'][2]+G*v['dir'][2]; gy = GK*v['cima'][1]+G*v['dir'][1]
    s0, s1 = float(G.min()), float(G.max())
    d = {k: v[k] for k in ('X0', 'X1', 'V0', 'V1', 'cima', 'dir', 'rios', 'meia', 'arvores', 'paredao', 'nomes')}
    for n in ('cima', 'dir'): d[n] = [round(float(a), 6) for a in d[n]]
    d.update(gw=gw, gh=gh, s0=s0, s1=s1, relevo=base64.b64encode(np.round((G-s0)/(s1-s0)*65535).astype('<u2').tobytes()).decode(),
        bandos=[[-24, -4.5, -16, 6, .32], [20, -3.6, -46, 6, -.28], [-26, -1.5, -76, 7, .26], [30, 2, -82, 8, -.24]])
    (p/'entorno.json').write_text(json.dumps(d, separators=(',', ':'))); print('relevo', gw, gh, (p/'entorno.json').stat().st_size)
