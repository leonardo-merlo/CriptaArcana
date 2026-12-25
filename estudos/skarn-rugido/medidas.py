"""Mede os sons secos de seco/*.f32, sem navegador: python medidas.py"""
from pathlib import Path
import numpy as np

def media(v, n):
    c = np.cumsum(np.concatenate([[0], np.pad(v, (n//2, n-n//2-1))])); return np.maximum(0, (c[n:]-c[:-n])/n)

def mede(x, sr=44100):
    """Números do som seco: energia por faixa, centro, regularidade e tremor."""
    x = x - x.mean(); X = np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; f = np.fft.rfftfreq(len(x), 1/sr)
    fx = lambda a, b: 100*X[(f >= a) & (f < b)].sum()/X.sum()
    # Regularidade: maior semelhança do som consigo mesmo um período depois, nos trechos fortes. 1 = nota de instrumento.
    reg, n = [], 4096
    q = [x[i:i+n] for i in range(0, len(x)-2*n, 2048)]; corte = .4*max((s**2).mean() for s in q)
    for i in range(0, len(x)-2*n, 2048):
        s = x[i:i+n]
        if (s**2).mean() < corte: continue
        reg.append(max(float(np.dot(s, x[i+l:i+l+n])/(np.linalg.norm(s)*np.linalg.norm(x[i+l:i+l+n])+1e-9)) for l in range(44, 735, 2)))
    # Tremor grave: quanto do volume oscila entre 12 e 45 vezes por segundo, a faixa do ronco.
    env = np.sqrt(media(x**2, 441)[::441]); env = env/env.max()
    lenta = np.convolve(env, np.ones(15)/15, 'same'); k = lenta > .3
    tremor = float(np.std((env-lenta)[k]/lenta[k]))
    return dict(ate150=fx(20, 150), de150a600=fx(150, 600), de600a2k=fx(600, 2000), de2ka8k=fx(2000, 8000),
        centro=float((f*X).sum()/X.sum()), regular=float(np.mean(reg)), tremor=tremor, pico=float(np.abs(x).max()))

if __name__ == '__main__':
    for f in sorted((Path(__file__).parent/'seco').glob('*.f32')):
        d = mede(np.fromfile(f, '<f4').astype(float))
        print(f'{f.stem:16}', ' '.join(f'{k}={v:.2f}' if v < 10 else f'{k}={v:.0f}' for k, v in d.items()))
