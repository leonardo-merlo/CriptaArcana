"""Rugidos a partir da gravação real do tigre, sem som sintetizado e sem navegador: python tigre.py

Cada momento é um trecho da gravação tocado mais devagar, que o deixa maior, com o mesmo tigre ainda mais grave por baixo.
Grava seco/<versão>-<momento>.f32 e mesa/, com o eco do jogo calculado aqui. O compressor do jogo só entra em mesa.py.
"""
from pathlib import Path
import json, subprocess
import numpy as np
from medidas import mede, media
AQUI = Path(__file__).resolve().parent; SR = 44100
fonte = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(AQUI/'gravacoes/tigre-schots-439280.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
# início e fim na gravação, em segundos, e quanto a velocidade cai até o fim
TRECHOS = {'entrada': (26.02, 28.75, .94), 'golpe': (16.52, 17.7, .92), 'queda': (44.86, 46.9, .72)}
# velocidade da voz principal, velocidade e peso da camada grave
VERSOES = {'tigre': (1, None, 0), 'tigrao': (.76, .5, .45), 'dragao': (.62, .42, .5)}
ECO = {'entrada': .8, 'golpe': .55, 'queda': .9}

def filtra(x, baixo=45, alto=7500, forca=4):
    """Corta fora da faixa sem degrau, em frequência."""
    n = 2*len(x); f = np.fft.rfftfreq(n, 1/SR); f[0] = 1e-3
    return np.fft.irfft(np.fft.rfft(x, n)/np.sqrt(1+(baixo/f)**(2*forca))/np.sqrt(1+(f/alto)**(2*forca)), n)[:len(x)]
def toca(de, ate, ritmo, cai):
    """Lê o trecho na velocidade pedida, caindo aos poucos até ritmo*cai."""
    s = fonte[int(de*SR):int(ate*SR)]; n = len(s); X = np.fft.rfft(s); m = 4*n
    fino = np.fft.irfft(np.concatenate([X, np.zeros(m//2+1-len(X))]), m)*4
    pos = [0.]; total = int(n/(ritmo*(1+cai)/2)); r = ritmo*(1-(1-cai)*(np.arange(total)/total)**1.5)
    p = np.concatenate([[0], np.cumsum(r)[:-1]]); p = p[p < n-2]
    return np.interp(p*4, np.arange(m), fino)
def bordas(x, entra=.012, sai=.35):
    a, b = int(entra*SR), int(min(sai, len(x)/SR/3)*SR); x = x.copy()
    x[:a] *= np.sin(np.linspace(0, np.pi/2, a))**2; x[-b:] *= np.cos(np.linspace(0, np.pi/2, b))**2; return x
def eco(x, quanto):
    b = np.frombuffer(subprocess.run(['node', '-e', '''
      const fs=require('fs'),s=fs.readFileSync(process.argv[1],'utf8'),p=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
      class AudioBuffer{constructor(o){this.c=[0,1].map(()=>new Float32Array(o.length));}getChannelData(i){return this.c[i];}}
      const f=new Function('AudioBuffer',p('function pedraEcoSala','// Sorteio')+p('function pedraSorte','let pedraCurvaSuja')+'return pedraEcoSala(44100)')(AudioBuffer);
      process.stdout.write(Buffer.concat(f.c.map(d=>Buffer.from(d.buffer))));''', str(AQUI.parents[1]/'src/core/audio-receitas.js')], capture_output=True, check=True).stdout, '<f4').reshape(2, -1).astype(float)
    # O navegador iguala a força da resposta da sala por esta conta.
    b = b*.00125/np.sqrt((b**2).mean()); n = len(x)+b.shape[1]; m = 2**int(np.ceil(np.log2(n))); X = np.fft.rfft(x, m)
    return np.stack([np.pad(x, (0, n-len(x)))+.75*quanto*np.fft.irfft(X*np.fft.rfft(c, m), m)[:n] for c in b], 1)

def monta(de, ate, cai, ritmo, grave, peso):
    x = bordas(toca(de, ate, ritmo, cai))
    if grave:
        # Mesmo trecho, mais lento. Termina junto com a voz principal.
        g = toca(de, ate, grave, cai)[:len(x)]; g = bordas(filtra(g, 45, 1100, 2), .02, .5)
        x = x/np.sqrt((x**2).mean())+peso*g/np.sqrt((g**2).mean())
    x = filtra(x); return x*.9/np.abs(x).max()

if __name__ == '__main__':
    for d in ('seco', 'mesa'): (AQUI/d).mkdir(exist_ok=True)
    for v, (ritmo, grave, peso) in VERSOES.items():
        for m, (de, ate, cai) in TRECHOS.items():
            x = monta(de, ate, cai, ritmo, grave, peso)
            x.astype('<f4').tofile(AQUI/'seco'/f'{v}-{m}.f32'); y = eco(x, ECO[m]); (y*.9/np.abs(y).max()).astype('<f4').tofile(AQUI/'mesa'/f'{v}-{m}.f32')
            e = np.sqrt(media(x**2, 2205)[::2205]); d = mede(x)
            print(f'{v}-{m:8}{len(x)/SR:.1f}s', ' '.join(f'{k}={q:.2f}' if q < 10 else f'{k}={q:.0f}' for k, q in d.items()), '| volume', ' '.join(f'{20*np.log10(q+1e-4):.0f}' for q in e[::4]))
