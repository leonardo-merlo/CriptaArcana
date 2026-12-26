"""Prova do chiado: monta eco.html, que toca sons do jogo ao vivo com o eco atual, um eco mais escuro e sem eco. Nada muda no jogo.

    python estudos/sons-golpes/eco.py <pasta do jogo com os golpes corrigidos>
"""
from pathlib import Path
import base64, json, sys
AQUI = Path(__file__).resolve().parent; SRC = Path(sys.argv[1])/'src'
le = lambda f: (SRC/f).read_text(encoding='utf8')
skarn = le('inimigos/geleira-skarn.js'); skarn = skarn[skarn.index('Object.assign(pedraReceitas,{'):]; skarn = skarn[:skarn.index('\n});')+4]
# A voz do Skarn é gravada: só as duas versões do rugido entram na página.
fitas = {'skarn-rugido': [base64.b64encode((SRC.parent/f'assets/sons/skarn-rugido-{n}.mp3').read_bytes()).decode() for n in (1, 2)]}
codigo = 'const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,pedraAjustes={musica:.7,ambiente:.8,efeitos:.9};let X;\n'+le('core/audio-gravacoes.js').replace('__GRAVACOES__', json.dumps(fitas))+'\n'+''.join(le(f'core/audio-{f}.js')+'\n' for f in ('pedra', 'receitas', 'armas-novas', 'alvorada'))+skarn+'''
const CENAS=[['Golpe do martelo',[['martelo-golpe',0]]],['Pancada do martelo no chão',[['martelo-esmaga',0]]],['Corte da espada e acerto',[['corte-leve',0],['acerto-corpo',.1]]],['Bloqueio',[['bloqueio',0]]],['Disparo do cajado',[['cajado-disparo',0]]],['Meteoro',[['meteoro-impacto',0]]],['Rugido do Skarn de hoje',[['skarn-rugido',0]]]];
// O filtro fica depois do eco, para o volume dos graves não subir junto.
const ESCURO=1800;
async function monta(ctx,tipo){
  const cria=ctx.createConvolver.bind(ctx);
  ctx.createConvolver=()=>{const c=cria(),liga=c.connect.bind(c);
    c.connect=d=>{if(tipo==='atual')return liga(d);if(tipo==='sem'){const g=ctx.createGain();g.gain.value=0;liga(g);return g.connect(d);}
      const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=ESCURO;f.Q.value=.5;liga(f);return f.connect(d);};return c;};
  return pedraMontaRig(ctx);
}
async function toca(ctx,rig,lista){
  const prontos=[];for(const [n,em] of lista)prontos.push([await pedraRende(n,0),n,em]);
  const t=ctx.currentTime+.05;return prontos.map(([b,n,em])=>{const s=ctx.createBufferSource(),e=ctx.createGain();s.buffer=b;e.gain.value=pedraReceitas[n][2].eco??.22;s.connect(rig.efeitos);s.connect(e).connect(rig.eco);s.start(t+em);return s;});
}
// Para medir: parte da energia acima de 3 kHz depois que a batida passou.
globalThis.grava=async(i,tipo)=>{const ctx=new OfflineAudioContext(2,44100*4,44100),rig=await monta(ctx,tipo);await toca(ctx,rig,CENAS[i][1]);return Array.from((await ctx.startRendering()).getChannelData(0));};
const TIPOS=[['atual','Hoje'],['escuro','Eco mais escuro'],['sem','Sem eco']],mesas={};let tocando=[],vez=0;
document.querySelector('#l').innerHTML=CENAS.map(([n],i)=>'<div class="l"><span>'+n+'</span>'+TIPOS.map(([t,r])=>'<button data-i="'+i+'" data-t="'+t+'">'+r+'</button>').join('')+'</div>').join('');
document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
  const {i,t}=b.dataset,eu=++vez;tocando.forEach(s=>s.stop());tocando=[];
  const m=mesas[t]??=(()=>{const ctx=new AudioContext();return {ctx,rig:monta(ctx,t)};})();await m.ctx.resume();
  const s=await toca(m.ctx,await m.rig,CENAS[i][1]);if(eu===vez)tocando=s;else s.forEach(x=>x.stop());
});'''
(AQUI/'eco.html').write_text('''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prova do chiado</title>
<style>body{margin:0;background:#101922;color:#e8f1f7;font:18px/1.5 system-ui,sans-serif}main{max-width:900px;margin:auto;padding:28px 18px 60px}h1{font-size:32px;margin:0 0 6px}p{margin:4px 0;color:#b4c6d3}
.l{display:grid;grid-template-columns:1fr repeat(3,150px);gap:12px;align-items:center;background:#1a2733;border-radius:12px;padding:12px 16px;margin-top:8px}button{font:600 17px system-ui,sans-serif;min-height:52px;border:0;border-radius:10px;background:#9fdcff;color:#08202f;cursor:pointer}button[data-t=atual]{background:#33475a;color:#e8f1f7}button:focus-visible{outline:3px solid #fff;outline-offset:3px}
@media(max-width:700px){.l{grid-template-columns:repeat(3,1fr)}.l span{grid-column:1/-1}}</style><main><h1>Prova do chiado</h1><p>O mesmo som de três jeitos. Veja em qual deles o chiado some. É só uma prova, nada mudou no jogo.</p><div id="l"></div></main><script type="module">
'''+codigo+'\n</script></html>', encoding='utf8')
print('eco.html pronta')
