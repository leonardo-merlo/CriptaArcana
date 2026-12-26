"""Monta ouvir.html com os sons de mesa/, todos no mesmo volume: python pagina.py"""
from pathlib import Path
import base64, html, subprocess, sys
import numpy as np
from medidas import media, mede
AQUI = Path(__file__).resolve().parent; MOMENTOS = {'entrada': 'Chegada', 'golpe': 'Golpe', 'queda': 'Queda'}
VERSOES = [
    ('atual', 'O de hoje', 'O rugido que está no jogo agora, para comparar.'),
    ('tigre', '1. Tigre de verdade', 'A gravação no tamanho natural, só limpa e cortada.'),
    ('tigrao', '2. Tigre gigante', 'O mesmo tigre mais lento e mais grave, para soar maior.'),
    ('dragao', '3. Dragão', 'O mais grave e pesado dos três, ainda com o tigre bem claro.'),
]
def forte(y):
    e = media((y**2).mean(1), 4410)[::441]; return float(np.sqrt(np.sort(e)[-60:].mean()))
def mp3(y):
    c = ['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '-', '-b:a', '160k', '-f', 'mp3', '-']
    return base64.b64encode(subprocess.run(c, input=(y*32767).astype('<i2').tobytes(), capture_output=True, check=True).stdout).decode()
sons = {}
for m in MOMENTOS:
    y = {v: np.fromfile(AQUI/'mesa'/f'{v}-{m}.f32', '<f4').reshape(-1, 2).astype(float) for v, *_ in VERSOES}
    # O mais alto sempre parece melhor e enganaria a comparação.
    alvo = min(forte(s)*.9/np.abs(s).max() for s in y.values())
    for v, s in y.items():
        s = s*alvo/forte(s); fim = np.where(np.abs(s).max(1) > .002)[0][-1]; sons[f'{v}-{m}'] = s[:fim+2205]
        assert np.abs(s).max() <= .95 and forte(s) > .02, (v, m)
        print(f'{v}-{m}', f'{len(s)/44100:.1f} s, pico {np.abs(s).max():.2f}')
cartoes = ''.join(f'''<section class="{v}"><h2>{html.escape(n)}</h2><p>{html.escape(d)}</p><div class="b">{''.join(f'<button data-s="{v}-{m}">{r}</button>' for m, r in MOMENTOS.items())}<button class="r" data-s="{v}-golpe" data-n="5">Golpe 5 vezes</button></div></section>''' for v, n, d in VERSOES)
audios = ''.join(f'<audio id="{k}" preload="auto" src="data:audio/mpeg;base64,{mp3(s)}"></audio>' for k, s in sons.items())
(AQUI/'ouvir.html').write_text('''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rugido do Skarn</title>
<style>
body{margin:0;background:#101922;color:#e8f1f7;font:18px/1.5 system-ui,sans-serif}main{max-width:860px;margin:auto;padding:28px 18px 60px}
h1{font-size:32px;margin:0 0 6px}h2{font-size:24px;margin:0}p{margin:4px 0 14px;color:#b4c6d3}section{background:#1a2733;border-radius:14px;padding:20px;margin-top:18px}section.atual{background:none;outline:2px solid #33475a;outline-offset:-2px}
.b{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}button{font:600 20px system-ui,sans-serif;min-height:72px;border:0;border-radius:12px;background:#9fdcff;color:#08202f;cursor:pointer}
button:hover{background:#c3eaff}button:focus-visible{outline:3px solid #fff;outline-offset:3px}button.r{background:#33475a;color:#e8f1f7}button.toca{background:#ffd27a;color:#2b1c00}@media(max-width:600px){.b{grid-template-columns:1fr 1fr}}
</style><main><h1>Rugido do Skarn</h1><p>Clique para ouvir. Todos estão no mesmo volume e com o eco do jogo. Os três novos vêm da gravação do tigre. Clicar de novo no mesmo botão para o som.</p>'''+cartoes+'</main>'+audios+'''<script>
let botao,som,resta=0;
function para(){if(som){som.onended=null;som.pause();som.currentTime=0;}if(botao)botao.classList.remove('toca');botao=som=null;}
function toca(){som.currentTime=0;som.play();som.onended=()=>--resta>0?toca():para();}
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{const mesmo=b===botao;para();if(mesmo)return;botao=b;som=document.getElementById(b.dataset.s);resta=+(b.dataset.n||1);b.classList.add('toca');toca();});
</script></html>''', encoding='utf8')
print(f"ouvir.html {(AQUI/'ouvir.html').stat().st_size/1e6:.1f} MB")
# Peso no jogo: os três momentos em um canal, como o jogo guardaria, já em texto dentro do HTML.
for v, *_ in VERSOES[1:]:
    t = 0
    for m in MOMENTOS:
        c = ['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', str(AQUI/'seco'/f'{v}-{m}.f32'), '-b:a', '96k', '-f', 'mp3', '-']
        t += len(base64.b64encode(subprocess.run(c, capture_output=True, check=True).stdout))
    print(f'{v}: {t/1000:.0f} KB no jogo')
