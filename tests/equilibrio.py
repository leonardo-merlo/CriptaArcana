"""Mede o equilíbrio das cinco armas com um jogador automático que só usa comandos de jogador.

    PYTHONUTF8=1 python tests/equilibrio.py [amostras] [arma] [facil|normal|dificil]

Cada amostra percorre a expedição inteira com uma semente fixa. O jogador reage com atraso, erra parte das
defesas e nunca altera vida, dano ou recarga. Serve para comparar as armas entre si, não para prever uma pessoa.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json, sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

ARMAS = ['espada', 'adagas', 'cajado', 'martelo', 'arco']
NIVEL = sys.argv[3] if len(sys.argv) > 3 else 'normal'
ROTEIRO = r"""
(()=>{
  const arma=%d, p=players[0], rota=document.querySelector('#pedraRoute');
  const tecla=c=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+c}));
  for(let i=0;i<arma;i++)tecla('Z');
  const longe=arma===2||arma===4, visto=new Map();
  let recebido=0, antes=p.hp, salas=[], dir=1, trocaDir=0;
  window.__bot=(pl,I)=>{
    const d=e=>Math.hypot(e.pos.x-pl.pos.x,e.pos.z-pl.pos.z);
    const vivos=enemies.filter(e=>!e.dead&&e.spawnT<=0).sort((a,b)=>d(a)-d(b)), e=longe&&d(vivos[0]||pl)>3&&vivos.find(o=>o.type==='mago'&&d(o)<9.5)||vivos[0];
    if(!e)return I;
    const l=d(e)||1, ux=(e.pos.x-pl.pos.x)/l, uz=(e.pos.z-pl.pos.z)/l;
    pl.aim.copy(e.pos);
    if((trocaDir-=.05)<0){trocaDir=1.2+Math.random();dir=-dir;}
    const alvo=longe?6.5:1.9;
    let mx=0,mz=0;
    if(l>alvo+.6){mx=ux;mz=uz;}else if(longe&&l<alvo-1.5){mx=-ux+dir*uz*.7;mz=-uz-dir*ux*.7;}else if(longe){mx=dir*uz;mz=-dir*ux;}
    // Ameaça percebida depois de 0,25 s. Uma em cada quatro passa despercebida.
    let perigo=null;
    for(const o of vivos){
      const t=o.technique, a=o.acao, golpe=a&&!a.bateu&&a.etapa.areas?.length;
      const prep=o.wind>0||o.rush||golpe||(o.prep&&!a)||(t&&!t.struck&&!t.recover);
      if(!prep){visto.delete(o);continue;}
      if(!visto.has(o))visto.set(o,{desde:S.time,nota:Math.random()>.25});
      const v=visto.get(o);
      if(v.nota&&S.time-v.desde>.25&&d(o)<(o.rush||o.wind>0||a?9:5.5))perigo=o;
    }
    if(perigo){
      const t=perigo.technique, a=perigo.acao, falta=t?t.stages[t.index].warn-t.elapsed:a&&!a.bateu?a.etapa.aviso-a.t:.2;
      if(longe){mx=-(perigo.pos.x-pl.pos.x);mz=-(perigo.pos.z-pl.pos.z);if(pl.cd.dash>0)I.shield=falta<.3&&pl.energy>25;else I.dash=falta<.3;}
      else if(falta<.3)I.shield=pl.energy>25;
    }
    // Círculo de perigo no chão, com a mesma demora e a mesma distração. Anda para fora em vez de defender.
    for(const t of teles){
      if(t.line||t.x===undefined)continue;
      if(!visto.has(t))visto.set(t,{desde:S.time,nota:Math.random()>.25});
      const v=visto.get(t),ax=pl.pos.x-t.x,az=pl.pos.z-t.z,q=Math.hypot(ax,az);
      if(v.nota&&S.time-v.desde>.25&&q<t.r+.5){mx=q>.2?ax:dir;mz=q>.2?az:0;}
    }
    // Afastar dos cantos.
    if(Math.abs(pl.pos.x)>13)mx-=Math.sign(pl.pos.x);if(Math.abs(pl.pos.z)>7.5)mz-=Math.sign(pl.pos.z);
    const m=Math.hypot(mx,mz)||1;I.mx=mx/m*(mx||mz?1:0);I.mz=mz/m*(mx||mz?1:0);
    I.fire=l<(longe?10:2.7);
    const pode=k=>X.ready[pedraIndex(pl,k)]<=S.time;
    if(l<(longe?8:3.6)&&!I.shield){I.q=pode('q');I.e=!I.q&&pode('e');I.r=!I.q&&!I.e&&pode('r');}
    return I;
  };
  const plano=['F','V','T','F','B','T','V','F','F','F','T','V','V','F','F','F','F'];
  let entrada=S.time, danoSala=0;
  for(let j=0;j<20000&&S.mode==='play';j++){
    tick(.05);
    if(p.hp<antes){recebido+=antes-p.hp;danoSala+=antes-p.hp;}
    antes=p.hp;
    if(p.dead)break;
    if(rota.textContent.includes('F ·')&&plano.length&&!(j%%6)){
      if(S.time-entrada>1.5)salas.push([pedraRooms[X.room],Math.round(S.time-entrada),Math.round(danoSala)]);
      danoSala=0;tecla(plano.shift());entrada=S.time;
    }
  }
  if(p.dead||S.mode==='end')salas.push([pedraRooms[X.room],Math.round(S.time-entrada),Math.round(danoSala)]);
  const b=X.boss;
  return {venceu:!p.dead&&S.mode==='end',salas:S.rooms,tempo:Math.round(S.time),recebido:Math.round(recebido),vida:Math.ceil(p.hp),
    abates:S.kills,onde:pedraRooms[X.room],chefe:b?Math.round(100*Math.max(0,b.hp)/b.maxHp):null,percurso:salas};
})()
"""

def amostra(par):
    arma, semente = par
    with jogo(semente=semente) as j:
        j(f"pedraAjustes.nivel='{NIVEL}'")
        return arma, semente, j(ROTEIRO % arma)

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 3
    armas = [ARMAS.index(sys.argv[2])] if len(sys.argv) > 2 and sys.argv[2] in ARMAS else [0, 1, 2, 3, 4]
    pares = [(a, 100+s) for s in range(n) for a in armas]
    with ThreadPoolExecutor(2) as fila:
        linhas = list(fila.map(amostra, pares))
    for a in armas:
        do = [r for x, _, r in linhas if x == a]
        media = lambda k: round(sum(r[k] for r in do)/len(do), 1)
        print(f"\n{NIVEL} · {ARMAS[a]}: {sum(r['venceu'] for r in do)}/{len(do)} vitórias · salas {media('salas')} · {media('tempo')} s · dano recebido {media('recebido')}")
        for r in do:
            print('  ', json.dumps(r, ensure_ascii=False))
