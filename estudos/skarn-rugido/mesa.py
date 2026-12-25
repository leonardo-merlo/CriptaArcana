"""Espera uma vaga de navegador e grava: o rugido atual seco e, com --mesa, tudo passado pela mesa de som do jogo.

Usa só os arquivos de som de src/, sem alterar nada e sem abrir o jogo inteiro.
"""
from pathlib import Path
import base64, json, sys, time
AQUI = Path(__file__).resolve().parent; RAIZ = AQUI.parents[1]
sys.path.insert(0, str(RAIZ/'tools'))
from prova import vaga
from playwright.sync_api import sync_playwright
MOMENTOS = {'entrada': 'skarn-desperta', 'golpe': 'skarn-brada', 'queda': 'skarn-agonia'}
le = lambda f: (RAIZ/'src'/f).read_text(encoding='utf8')
skarn = le('inimigos/geleira-skarn.js'); skarn = skarn[skarn.index('Object.assign(pedraReceitas,{'):]
skarn = skarn[:skarn.index('\n});')+4]
base = 'const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,pedraAjustes={musica:.7,ambiente:.8,efeitos:.9};let X;'
JS = '''
const b64=f=>{const u=new Uint8Array(f.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s);};
const seco=async n=>b64((await pedraRende(n,0)).getChannelData(0));
// O mesmo caminho do jogo: efeitos, eco da sala, compressor e teto.
const jogado=async(txt,receita)=>{
  const d=new Float32Array(Uint8Array.from(atob(txt),c=>c.charCodeAt(0)).buffer),[,,{eco=.22}]=pedraReceitas[receita];
  const off=new OfflineAudioContext(2,d.length+70000,44100),rig=pedraMontaRig(off),s=off.createBufferSource(),g=off.createGain(),b=off.createBuffer(1,d.length,44100);
  b.copyToChannel(d,0);s.buffer=b;g.gain.value=eco;s.connect(rig.efeitos);s.connect(g).connect(rig.eco);s.start(.02);
  const r=await off.startRendering(),o=new Float32Array(r.length*2),[e,w]=[r.getChannelData(0),r.getChannelData(1)];
  for(let i=0;i<r.length;i++){o[2*i]=e[i];o[2*i+1]=w[i];}return b64(o);};
'''
t = time.time()
with vaga():
    print(f'vaga em {time.time()-t:.0f} s', flush=True)
    with sync_playwright() as a:
        b = a.chromium.launch(channel='chrome'); page = b.new_page(); erros = []
        page.on('pageerror', lambda e: erros.append(str(e)))
        page.add_script_tag(content=base+le('core/audio-pedra.js')+le('core/audio-receitas.js')+skarn+JS)
        assert not erros, erros
        (AQUI/'seco').mkdir(exist_ok=True)
        for m, r in MOMENTOS.items():
            (AQUI/'seco'/f'atual-{m}.f32').write_bytes(base64.b64decode(page.evaluate('n=>seco(n)', r)))
        if '--mesa' in sys.argv:
            (AQUI/'mesa').mkdir(exist_ok=True)
            for f in (AQUI/'seco').glob('*.f32'):
                m = f.stem.rsplit('-', 1)[1]
                (AQUI/'mesa'/f.name).write_bytes(base64.b64decode(page.evaluate('([d,r])=>jogado(d,r)', [base64.b64encode(f.read_bytes()).decode(), MOMENTOS[m]])))
        # Regra do tests/sons.py: cada receita monta ao vivo e gravada, sem erro e sem sair muda.
        codigo = (AQUI/'garganta.js').read_text(encoding='utf8')+(AQUI/'versoes.js').read_text(encoding='utf8')
        page.add_script_tag(content=codigo+';globalThis.rv=rugidoVersoes;globalThis.pf=pedraFera;')
        for v in ['leao', 'cinema', 'alado', 'antigo']:
            for m in MOMENTOS:
                pico = page.evaluate('''async([v,m])=>{const c=rv[v][m],off=new OfflineAudioContext(1,44100*4.5,44100),k=pedraMesa(off,off.destination,0,1,1);
                  pf(k,off.destination,0,1.5,c);let p=0;for(const x of (await off.startRendering()).getChannelData(0))p=Math.max(p,Math.abs(x));return p}''', [v, m])
                assert .3 < pico <= 1, (v, m, pico)
        assert not erros, erros
        b.close()
print(f'pronto em {time.time()-t:.0f} s')
