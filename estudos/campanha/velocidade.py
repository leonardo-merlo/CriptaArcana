"""Quadros por segundo com o jogo correndo de verdade: laço da tela, placar visível, 1920x1080, robô jogando. Só vale com a máquina livre.

    LIGADA=<testar.html> PYTHONUTF8=1 python estudos/campanha/velocidade.py jogadores modos [mapa...]

modos separados por vírgula, alternados a cada 5 s no mesmo trecho: normal, 70%, sombra (um quadro sim, outro não), 70%+sombra. TRECHO=chefe mede só o chefe.
"""
import os, subprocess, sys
from campanha import robo, grupo, TODOS
def carga():
    r = subprocess.run(['powershell', '-NoProfile', '-c', '(Get-CimInstance Win32_Processor).LoadPercentage'], capture_output=True, text=True)
    return r.stdout.strip()+'%'
robo.T = robo.T.replace('tick(1/30)', 'tick(window.__dt||1/30)').replace('k%15===0', '(N.k=(N.k||0)+1)%15===0')
assert '__dt' in robo.T and 'N.k=(' in robo.T
MEDE = r"""
globalThis.mede=(segundos,modos)=>new Promise(fim=>{
  const base=renderer.getPixelRatio(),q={},ini=performance.now();for(const m of modos)q[m]=[];let ant=0,n=0,modo='',desde=0,tj=0,td=0,nt=0;
  const troca=m=>{modo=m;desde=performance.now();const k=parseInt(m);renderer.setPixelRatio(k?base*k/100:base);renderer.shadowMap.autoUpdate=!m.includes('sombra');};
  const passo=t=>{
    const agora=performance.now(),m=modos[Math.floor((agora-ini)/5000)%modos.length];
    if(m!==modo)troca(m);else if(ant&&agora-desde>600)q[m].push(t-ant);
    const dt=Math.min(.05,ant?(t-ant)/1000:1/60);ant=t;
    window.__dt=dt;const a0=performance.now();joga(dt*.5,players.length);tj+=performance.now()-a0;window.__dt=0;
    if(m.includes('sombra'))renderer.shadowMap.needsUpdate=n++%2===0;
    const a1=performance.now();renderer.render(scene,camera);td+=performance.now()-a1;nt++;
    if(agora-ini<segundos*1000&&!acampamento&&S.mode!=='end')requestAnimationFrame(passo);
    else{troca(modos[0]);renderer.shadowMap.autoUpdate=true;fim(Object.entries(q).map(([m,v])=>{
      const s=v.reduce((a,b)=>a+b,0),o=[...v].sort((a,b)=>a-b),seg=[];let a=0,c=0;for(const x of v){a+=x;c++;if(a>=1000){seg.push(c*1000/a);a=c=0;}}
      return m+': média '+(v.length*1000/s).toFixed(0)+' fps, pior segundo '+Math.min(...seg).toFixed(0)+', segundos abaixo de 30: '+seg.filter(x=>x<29.5).length+' de '+seg.length+', maior parada '+o.at(-1).toFixed(0)+' ms';}).join(' | ')+' | regras '+(tj/nt).toFixed(1)+' ms, desenho no processador '+(td/nt).toFixed(1)+' ms');}
  };
  requestAnimationFrame(passo);
});
"""
if __name__ == '__main__':
    n, modos = int(sys.argv[1]), sys.argv[2].split(',')
    print('carga antes', carga(), flush=True)
    with robo.jogo('prisao', semente=5, tamanho=(1920, 1080)) as j:
        j.page.mouse.click(640, 360); grupo(j, n, 5); j(MEDE)
        j("jornada.abriu=1;pedraMenuFecha()")
        print(j("(()=>{const g=renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)+' '+renderer.domElement.width+'x'+renderer.domElement.height})()"), flush=True)
        for mapa in sys.argv[3:] or TODOS:
            j(f"pmEstado.tela&&pedraMenuFecha();pedraMuda('{mapa}');N.alvo=null;N.rota=[]")
            for trecho, s in [('entrada', 40 if len(modos) == 1 else 15*len(modos)), ('chefe', 30 if len(modos) == 1 else 15*len(modos))]:
                if os.getenv('TRECHO', trecho) != trecho: continue
                if trecho == 'chefe': j(f"X.key=true;pedraEnter(acaMapaDe('{mapa}').fim);N.alvo=null")
                j.page.wait_for_timeout(1500)
                r = j.page.evaluate(f"__J(\"mede({s},{modos!r})\".replaceAll('\\'','`'))".replace("'`'", "'`'"))
                print(n, mapa, trecho, r, j("N.sala+' inimigos '+enemies.length+' nível '+jorNivel()"), flush=True)
    print('carga depois', carga(), flush=True)
