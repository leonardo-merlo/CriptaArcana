"""Giro do corpo e som de fundo, pelo arquivo. PYTHONUTF8=1 python estudos/campanha/giro-som.py página.html
Giro: pequenas mudanças do analógico viram pequenos passos do corpo, a virada inteira termina em até 0,2 s e o golpe sai na direção exata.
Som: grava cada camada contínua e cada detalhe dos mapas fora do ar, conta estalos soltos e mede o trecho de mistério."""
import sys, tempfile
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAIZ/'tools'))
from prova import jogo
with jogo('expedicao', RAIZ, 5) as j:
    j.limpar() if hasattr(j, 'limpar') else None
    r = j("""(()=>{const p=players[0],g=a=>a*180/Math.PI,dif=(a,b)=>Math.abs(travAngulo(a-b));
      let ang=0,golpe=false;window.__bot=(pl,I)=>{pl.aim.set(pl.pos.x+Math.sin(ang)*6,1,pl.pos.z+Math.cos(ang)*6);I.fire=golpe;return I;};
      for(let i=0;i<60;i++)tick(1/60);const alvos=[];
      const vira=de=>{ang=de;let maior=0,n=0,antes=p.mesh.rotation.y;for(let i=1;i<=30;i++){tick(1/60);maior=Math.max(maior,dif(p.mesh.rotation.y,antes));antes=p.mesh.rotation.y;if(!n&&dif(antes,ang)<.035)n=i;}return {exata:dif(p.face,ang)<1e-6,maiorPasso:Math.round(g(maior)),quadros:n};};
      const r={diagonal:vira(Math.PI/4),volta:vira(Math.PI/4+Math.PI*.98)};
      // Analógico girando devagar: um grau por quadro.
      let maior=0,antes=p.mesh.rotation.y;for(let i=0;i<120;i++){ang+=Math.PI/180;tick(1/60);maior=Math.max(maior,dif(p.mesh.rotation.y,antes));antes=p.mesh.rotation.y;}r.devagar=+g(maior).toFixed(2);
      ang=0;for(let i=0;i<30;i++)tick(1/60);ang=Math.PI/2;golpe=true;tick(1/60);r.golpeExato=dif(p.face,ang)<1e-6;let q=0;while(dif(p.mesh.rotation.y,ang)>.35&&q<20){tick(1/60);q++;}r.corpoNoGolpe=q;
      window.__bot=null;return r;})()""")
    print('giro', r); assert all(r[k]['exata'] for k in ('diagonal', 'volta')) and r['golpeExato'] and r['diagonal']['maiorPasso'] < 20 and 0 < r['volta']['quadros'] <= 14 and r['devagar'] < 1.6 and r['corpoNoGolpe'] <= 4, r
    s = j.page.evaluate("""async()=>__J(`(async()=>{
      const cresta=d=>{let p=0,s=0;for(const x of d){p=Math.max(p,Math.abs(x));s+=x*x;}return [+p.toFixed(3),+Math.sqrt(s/d.length).toFixed(3)];};
      const R=pedraRuido(),v={};for(const k of ['tocha','agua'])v[k]=cresta(R[k].getChannelData(0));
      const caem=[];for(const [mapa,l] of Object.entries(PEDRA_REGIOES))l[4].forEach((a,i)=>a.ev.forEach(e=>{if(e[0]!=='gota'&&(!pedraReceitas[e[0]]||/graos|modos/.test(pedraReceitas[e[0]][3])))caem.push(mapa+i+' '+e[0]);}));
      // O trecho de mistério inteiro, com a trilha calma por baixo.
      const off=new OfflineAudioContext(2,44100*30,44100),rig=pedraMontaRig(off);pedraMisterio(rig,'aca-calma',0);rig.misterio.em=.01;pedraMisterio(rig,'aca-calma',.02);
      const b=await off.startRendering(),d=b.getChannelData(0),volume=[];for(let t=0;t<30;t+=3)volume.push(+cresta(d.subarray(t*44100,(t+3)*44100))[1].toFixed(4));
      const c=new OfflineAudioContext(2,44100*30,44100),rc=pedraMontaRig(c);for(let t=0;t<29;t+=.1)pedraTrilha(rc,'aca-calma',t);
      const dc=(await c.startRendering()).getChannelData(0),calma=[];for(let t=3;t<30;t+=3)calma.push(+cresta(dc.subarray(t*44100,(t+3)*44100))[1].toFixed(4));
      return {v,caem,volume,calma,pico:cresta(d)[0],lutaCalma:Object.keys(pedraEstados).filter(e=>pedraTrilhaCalma(e)&&/luta|chefe|skarn|sekhet|syl|vexa/.test(e))};})()`)""")
    print('som', s); q = s['volume']; assert not s['caem'] and not s['lutaCalma'] and max(p/r for p, r in s['v'].values()) < 8 and s['pico'] < .5 and max(q[2:6]) > 2*q[0] and q[-1] < .3*max(q), s
    assert not j.erros, j.erros
print('Giro e som OK')
