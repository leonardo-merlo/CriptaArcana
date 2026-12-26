"""Grava cada som alterado, seco e pela mesa do jogo, antes e depois, mede o resto depois da batida e monta ouvir.html.

    python estudos/sons-golpes/gravar.py <pasta do jogo antes> <pasta do jogo depois>
Com --meteoro no fim, só o meteoro, em ouvir-meteoro.html. Com --inimigos no fim, faz o mesmo com a foice, os inimigos e a Floresta e monta ouvir-inimigos.html. As duas pastas precisam ter os arquivos da Floresta.
Não abre o jogo inteiro. Quem decide se ficou bom é o ouvido do Léo.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import base64, html, re, subprocess, sys
import numpy as np
AQUI = Path(__file__).resolve().parent
sys.path[:0] = [str(AQUI), str(AQUI.parents[1]/'tools')]
from prova import vaga
from trocas import SONS
from playwright.sync_api import sync_playwright
# Cenas como tocam no jogo: [som, segundo em que entra, volume, tom].
CENAS = [
    ('Martelo', [('Golpe', [['martelo-golpe', 0, 1, 1]]), ('Pancada no chão', [['martelo-esmaga', 0, 1, 1]]),
                 ('Queda da Geleira, com o gelo se formando', [['martelo-esmaga', 0, 1, .8], ['gelo-cresce', 0, .8, 1]]), ('Bigorna, no final', [['martelo-esmaga', 0, 1, 1], ['gelo-quebra', 0, .8, 1]]), ('Avalanche', [['martelo-avalanche', 0, 1, 1]])]),
    ('Gelo e cajado', [('Gelo quebrando', [['gelo-quebra', 0, 1, 1]]), ('Disparo do cajado', [['cajado-disparo', 0, 1, 1]]), ('Acerto do cajado', [['safira-impacto', 0, 1, 1]]),
                       ('Tempestade', [['poder-10', 0, 1, 1]]), ('Raio', [['raio', 0, 1, 1]]), ('Meteoro', [['meteoro-impacto', 0, 1, 1]])]),
    ('Espada e adagas', [('Acerto em osso', [['acerto-osso', 0, 1, 1]]), ('Julgamento Celestial', [['poder-4', 0, 1, 1], ['espada-celeste', .64, 1, 1]]), ('Marca da Morte', [['explosao-rubi', 0, 1, 1]])]),
    ('Lança', [('Golpe, com a haste recolhendo', [['lanca-golpe', 0, 1, 1], ['lanca-recolhe', .16, 1, 1]]), ('Estandarte', [['lanca-estandarte', 0, 1, 1]]), ('Queda do céu', [['lanca-queda', 0, 1, 1]])]),
    ('Foice', [('Gancho e puxão', [['corrente-fisga', 0, 1, 1], ['corrente-puxa', 0, 1, 1]]), ('Elo de Sangue', [['foice-elo', 0, 1, 1], ['foice-elo-quebra', 1.35, 1, 1]])]),
    ('Arco', [('Flecha da Lua', [['arco-lua', 0, 1, 1]])]),
]
PARTE2 = '--inimigos' in sys.argv
um = lambda n, s, tom=1: (n, [[s, 0, 1, tom]])
if PARTE2:
    SONS = ['corrente-lanca', 'corrente-roda', 'foice-gira', 'corrompido-impacto', 'machado-impacto', 'corrente-impacto', 'onda-chao', 'mumia-bate', 'mumia-pedras', 'sekhet-bate', 'sekhet-areia', 'escaravelho-quebra', 'escorpiao-corta', 'skarn-esmaga', 'skarn-racha', 'syl-bate', 'syl-raizes', 'syl-pes', 'javali-bate', 'ent-varre']
    CENAS = [
        ('Foice', [('Arremesso, acerto e puxão', [['foice-gira', 0, 1, 1], ['corrente-lanca', .3, 1, 1], ['corrente-fisga', .4, 1, 1], ['corrente-puxa', .4, 1, 1]]),
                   ('Ciranda Rubra', [['foice-gira', 0, 1, .7]]+[[s, .2+.225*i, v, t] for i in range(5) for s, v, t in (('foice-corta', .65, 1.15), ('corrente-roda', 1, 1))])]),
        ('Prisão', [um('Corrompido', 'corrompido-impacto'), um('Executor', 'machado-impacto'), um('Carcereiro, corrente', 'corrente-impacto'), um('Carcereiro, onda no chão', 'onda-chao'), um('Carcereiro bate na parede', 'parede', .6)]),
        ('Deserto', [('Múmia', [['mumia-bate', 0, 1, 1], ['mumia-pedras', 0, 1, 1]]), um('Escaravelho', 'escaravelho-quebra'), um('Escorpião', 'escorpiao-corta'), um('Sekhet', 'sekhet-bate'), um('Sekhet, areia', 'sekhet-areia')]),
        ('Geleira', [um('Skarn, pancada', 'skarn-esmaga'), um('Skarn, gelo rachando', 'skarn-racha')]),
        ('Floresta', [um('Sylvara, pancada', 'syl-bate'), um('Sylvara, raízes', 'syl-raizes'), um('Sylvara, pisada', 'syl-pes'), um('Javali', 'javali-bate'), um('Ent, varrida', 'ent-varre')]),
    ]
if '--meteoro' in sys.argv:
    SONS = ['meteoro-impacto', 'poder-12']
    CENAS = [('Meteoro', [('No jogo: queda e impacto', [['poder-12', 0, 1, 1], ['meteoro-impacto', .64, 1, 1]]), ('Só o impacto', [['meteoro-impacto', 0, 1, 1]])])]
def codigo(raiz, lado):
    src = Path(raiz)/'src'; t = ''.join((src/'core'/f'audio-{f}.js').read_text(encoding='utf8')+'\n' for f in ('pedra', 'receitas', 'armas-novas', 'alvorada'))
    if PARTE2:
        for f in ('deserto-mumia', 'deserto-sekhet', 'deserto-escaravelho', 'deserto-escorpiao', 'geleira-skarn', 'floresta-sylvara', 'floresta-javali', 'floresta-ent'):
            t += re.search(r'Object\.assign\(pedraReceitas,\{.*?\n\}\);', (src/'inimigos'/f'{f}.js').read_text(encoding='utf8').replace('\r', ''), re.S)[0]+'\n'
        # Nomes que só existem de um lado.
        t += "pedraReceitas['foice-gira']??=pedraReceitas['corrente-gira'];pedraReceitas.parede=pedraReceitas['"+('queda-metal' if lado == 'antes' else 'bloqueio')+"'];"
    return t
BASE = 'const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,pedraAjustes={musica:.7,ambiente:.8,efeitos:.9},pedraFitas={},pedraFitasProntas=0;let X;'
JS = '''
const b64=f=>{const u=new Uint8Array(f.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s);};
globalThis.secos=async nomes=>{const o={};for(const n of nomes){o[n]=[];for(let i=0;i<(pedraReceitas[n][2].v||1);i++)o[n].push(b64((await pedraRende(n,i)).getChannelData(0)));}return o;};
globalThis.cena=async(lista,dura)=>{const off=new OfflineAudioContext(2,dura*44100,44100),rig=pedraMontaRig(off);
  for(const [n,em,vol,tom] of lista){const s=off.createBufferSource(),g=off.createGain(),e=off.createGain();s.buffer=await pedraRende(n,0);s.playbackRate.value=tom;g.gain.value=vol;e.gain.value=pedraReceitas[n][2].eco??.22;
    s.connect(g);g.connect(rig.efeitos);g.connect(e).connect(rig.eco);s.start(.02+em);}
  const r=await off.startRendering(),o=new Float32Array(r.length*2),[a,b]=[r.getChannelData(0),r.getChannelData(1)];for(let i=0;i<r.length;i++){o[2*i]=a[i];o[2*i+1]=b[i];}return b64(o);};
'''
le = lambda t: np.frombuffer(base64.b64decode(t), '<f4').astype(float)
def toques(y):
    """Batidinhas novas no agudo depois de 60 ms do começo: subida de 4 dB em 6 ms, até 34 dB abaixo do pico."""
    y = np.diff(y, prepend=0)
    e = np.convolve(y**2, np.ones(132)/132, 'same')[::66]; d = 10*np.log10(e+1e-12); topo = d.max(); n, livre = 0, 0
    for i in range(40, len(d)):
        if i >= livre and d[i] > topo-34 and d[i]-d[i-4] > 4: n += 1; livre = i+10
    return n
nomes = [(g, r, c) for g, l in CENAS for r, c in l]
grava = {}
with vaga(), sync_playwright() as a:
    b = a.chromium.launch(channel='chrome')
    for lado, raiz in zip(('antes', 'depois'), sys.argv[1:3]):
        page = b.new_page(); erros = []; page.on('pageerror', lambda e: erros.append(str(e)))
        page.add_script_tag(content=BASE+codigo(raiz, lado)+JS)
        assert not erros, erros
        grava[lado] = ({n: [le(t) for t in v] for n, v in page.evaluate('n=>secos(n)', SONS).items()},
                       [le(page.evaluate('([l,d])=>cena(l,d)', [c, 3.6])).reshape(-1, 2) for *_, c in nomes])
        assert not erros, erros
    b.close()
print(f"{'som':20}{'toques soltos':>16}{'batida dB':>12}{'nível dB':>11}")
db = lambda v: 20*np.log10(v+1e-9)
for n in SONS:
    A, D = grava['antes'][0][n], grava['depois'][0][n]
    m = lambda l, f: np.mean([f(y) for y in l])
    ini = lambda y: np.sqrt((y[:2646]**2).mean()); tudo = lambda y: np.sqrt((y**2).mean())
    print(f"{n:20}{m(A, toques):7.1f} > {m(D, toques):4.1f}{db(m(D, ini))-db(m(A, ini)):+12.1f}{db(m(D, tudo))-db(m(A, tudo)):+11.1f}   pico {max(np.abs(y).max() for y in D):.2f}")
def mp3(y):
    q = np.where(np.abs(y).max(1) > .002)[0][-1]+2205
    c = ['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '-', '-b:a', '160k', '-f', 'mp3', '-']
    return base64.b64encode(subprocess.run(c, input=(np.clip(y[:q], -1, 1)*32767).astype('<i2').tobytes(), capture_output=True, check=True).stdout).decode()
# O volume de cada um é o do jogo, sem acerto: dá para notar se a batida perdeu força.
with ThreadPoolExecutor(4) as t: sons = {l: list(t.map(mp3, grava[l][1])) for l in grava}
i, corpo = 0, ''
for g, l in CENAS:
    corpo += f'<h2>{html.escape(g)}</h2>'
    for r, _ in l:
        corpo += f'<div class="l"><span>{html.escape(r)}</span><button class="r" data-s="antes-{i}">Antes</button><button data-s="depois-{i}">Depois</button></div>'; i += 1
audios = ''.join(f'<audio id="{l}-{k}" src="data:audio/mpeg;base64,{s}"></audio>' for l in sons for k, s in enumerate(sons[l]))
saida = AQUI/('ouvir-meteoro.html' if '--meteoro' in sys.argv else 'ouvir-inimigos.html' if PARTE2 else 'ouvir.html')
saida.write_text('''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Som dos golpes</title>
<style>body{margin:0;background:#101922;color:#e8f1f7;font:18px/1.5 system-ui,sans-serif}main{max-width:820px;margin:auto;padding:28px 18px 60px}h1{font-size:32px;margin:0 0 6px}h2{font-size:22px;margin:30px 0 8px}p{margin:4px 0;color:#b4c6d3}
.l{display:grid;grid-template-columns:1fr 130px 130px;gap:12px;align-items:center;background:#1a2733;border-radius:12px;padding:12px 16px;margin-top:8px}button{font:600 18px system-ui,sans-serif;min-height:52px;border:0;border-radius:10px;background:#9fdcff;color:#08202f;cursor:pointer}button.r{background:#33475a;color:#e8f1f7}button:focus-visible{outline:3px solid #fff;outline-offset:3px}button.toca{background:#ffd27a;color:#2b1c00}
@media(max-width:600px){.l{grid-template-columns:1fr 1fr}.l span{grid-column:1/-1}}</style><main><h1>Som dos golpes</h1><p>Clique para ouvir como estava e como ficou, com o volume e o eco do jogo.</p>'''+corpo+'</main>'+audios+'''<script>
let botao,som;function para(){if(som){som.onended=null;som.pause();som.currentTime=0;}botao?.classList.remove('toca');botao=som=null;}
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{const mesmo=b===botao;para();if(mesmo)return;botao=b;som=document.getElementById(b.dataset.s);b.classList.add('toca');som.onended=para;som.play();});
</script></html>''', encoding='utf8')
print(f"{saida.name} {saida.stat().st_size/1e6:.1f} MB")
