"""Corta os rugidos do Skarn na versão escolhida pelo Léo, "Tigre gigante": python cortes.py

Grava novos/assets/sons/skarn-*.mp3. O final -1, -2 e -3 é a variante. Os três que ele ouviu são desperta-1, brada-1 e agonia-1.
"""
import subprocess
import numpy as np
from medidas import mede, media
from tigre import AQUI, SR, TRECHOS, VERSOES, monta
# trecho da gravação em segundos e quanto a velocidade cai até o fim
CORTES = {
    'desperta': [TRECHOS['entrada'], (42.46, 45.0, .9)],
    'rugido': [(36.12, 38.1, .9), (22.03, 24.1, .92)],
    'brada': [TRECHOS['golpe'], (34.38, 35.6, .9), (11.13, 12.32, .92)],
    'agonia': [TRECHOS['queda']],
    # Avisos: começam fortes e acabam antes do contato.
    'rosna': [(59.98, 60.66, .95), (15.52, 16.3, .95), (26.08, 26.86, .95)],
    'sopro': [(56.92, 58.3, .92)],
}
pasta = AQUI/'novos/assets/sons'; total = 0
for nome, lista in CORTES.items():
    for i, c in enumerate(lista, 1):
        x = monta(*c, *VERSOES['tigrao']); f = pasta/f'skarn-{nome}-{i}.mp3'
        # Mesma força em todos: o volume de cada um fica na receita.
        e = media(x**2, 4410)[::441]; x *= .26/np.sqrt(np.sort(e)[-60:].mean()); x = np.where(np.abs(x) > .7, np.sign(x)*(.7+.27*np.tanh((np.abs(x)-.7)/.27)), x)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', '-map_metadata', '-1', str(f)], input=x.astype('<f4').tobytes(), check=True)
        d = mede(x); total += f.stat().st_size
        e = 20*np.log10(np.sqrt(media(x**2, 2205)[::2205])+1e-4)
        print(f'{f.name:22}{len(x)/SR:.2f}s forte em {np.argmax(e > e.max()-6)*.05:.2f}s tremor={d["tremor"]:.2f} acima2k={d["de2ka8k"]:.1f}% |', ' '.join(f'{q:.0f}' for q in e[::4]))
print(f'{total/1000:.0f} KB, {total*4/3000:.0f} KB dentro do HTML')
