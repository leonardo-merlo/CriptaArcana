"""Mede o equilíbrio das sete armas com um jogador automático que só usa comandos de jogador.

    PYTHONUTF8=1 python tests/equilibrio.py [amostras] [arma] [facil|normal|dificil] [direto|completo]

Cada amostra percorre a expedição inteira com uma semente fixa. O jogador reage com atraso, erra parte das
defesas e nunca altera vida, dano ou recarga. Serve para comparar as armas entre si, não para prever uma pessoa.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json, sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

ARMAS = ['espada', 'adagas', 'cajado', 'martelo', 'arco', 'lanca', 'foice']
NIVEL = sys.argv[3] if len(sys.argv) > 3 else 'normal'
# direto segue até o chefe com poucas paradas. completo aceita as lutas opcionais, compra e descansa.
CAMINHO = sys.argv[4] if len(sys.argv) > 4 else 'completo'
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
    if(!e&&procura){const x=procura.x-pl.pos.x,z=procura.z-pl.pos.z,q=Math.hypot(x,z);I.mx=x/q+.3*dir*z/q;I.mz=z/q-.3*dir*x/q;if((trocaDir-=.05)<0){trocaDir=1.5;dir=-dir;}return I;}
    if(!e){
      const s=X.ev?.tipo==='selos'&&X.ev.selos.find(s=>!s.fechado);
      if(s){const x=s.x-Math.sign(s.x)*2.2-pl.pos.x,z=s.z-pl.pos.z,q=Math.hypot(x,z);if(q>.3){I.mx=x/q;I.mz=z/q;}}
      return I;
    }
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
    // Sela os túmulos quando não há ninguém em cima.
    const tumulo=X.ev?.tipo==='selos'&&X.ev.selos.filter(s=>!s.fechado).sort((a,b)=>d2(a,pl.pos)-d2(b,pl.pos))[0];
    if(tumulo&&!perigo&&l>2.4){
      const tx=tumulo.x-Math.sign(tumulo.x)*2.2-pl.pos.x,tz=tumulo.z-pl.pos.z,q=Math.hypot(tx,tz);
      mx=q>.3?tx:0;mz=q>.3?tz:0;
    }
    // Afastar dos cantos.
    if(Math.abs(pl.pos.x)>13)mx-=Math.sign(pl.pos.x);if(Math.abs(pl.pos.z)>7.5)mz-=Math.sign(pl.pos.z);
    const m=Math.hypot(mx,mz)||1;I.mx=mx/m*(mx||mz?1:0);I.mz=mz/m*(mx||mz?1:0);
    I.fire=l<(longe?10:2.7);
    const pode=k=>X.ready[pedraIndex(pl,k)]<=S.time;
    if(l<(longe?8:3.6)&&!I.shield){I.q=pode('q');I.e=!I.q&&pode('e');I.r=!I.q&&!I.e&&pode('r');}
    return I;
  };
  const completo='%s'==='completo';
  // Destinos em ordem. O caminho entre eles sai da planta da partida, sem passar pelo Tribunal antes da hora.
  const metas=completo?[5,2,4,3,6,7,6,1,8,9]:[5,6,7,6,2,4,3,8,9];
  const proxima=()=>{
    while(metas[0]===X.room)metas.shift();
    const alvo=metas[0],de={[X.room]:-1},fila=[X.room],{saidas}=pedraPlanta();
    for(const s of fila)for(const d of saidas[s])if(!(d in de)&&(d<8||d<=alvo&&alvo>7)){de[d]=s;fila.push(d);}
    let s=alvo;while(de[s]!==X.room)s=de[s];return s;
  };
  // Sem achar caminho entre os móveis em uns 36 s, segue viagem.
  let procura=null;const desistiu={};
  const escolhe=()=>{
    const a=pedraActions(),tem=k=>a.find(v=>v.key===k),sala=X.room,k=p.hp/p.maxHp;
    if(!a.length)return null;
    const quer=(v,ok)=>v&&ok?v:null, opcao=
      sala===2?quer(tem('T'),true)||(completo&&quer(tem('G'),k>.6)):
      sala===4?quer(tem('T'),S.gold>=30*(X.tempera+1)):
      sala===5?(completo&&quer(tem('G'),k>.6))||quer(tem('T'),true):
      sala===6?quer(tem('T'),S.gold>=20)||quer(tem('G'),k<.6&&S.gold>=15+5*X.frascos):
      sala===7?completo&&quer(tem('G'),k>.65&&X.baus<2):null;
    if(opcao)return opcao;
    // No caminho completo, vai até o esconderijo da sala e depois à porta redonda.
    if(completo&&!(desistiu[sala]>120)&&(pedraSegredos[sala]&&!X.selos.has(sala)&&k>.4||sala===7&&X.selos.size===5&&!X.bencao)){
      const h=tem('H');if(h)return h;
      desistiu[sala]=(desistiu[sala]||0)+1;procura=pedraSegredos[sala];return null;
    }
    procura=null;
    if(sala===9)return tem('F');
    const vai=proxima();
    return a.find(v=>v.label.includes(pedraRooms[vai])||vai===7&&v.label.includes('fresta'));
  };
  let entrada=S.time, danoSala=0;
  for(let j=0;j<20000&&S.mode==='play';j++){
    tick(.05);
    if(p.hp<antes){recebido+=antes-p.hp;danoSala+=antes-p.hp;}
    antes=p.hp;
    if(p.dead)break;
    if(!(j%%6)){
      const acao=escolhe();
      if(acao){
        if(S.time-entrada>1.5)salas.push([pedraRooms[X.room],Math.round(S.time-entrada),Math.round(danoSala)]);
        danoSala=0;tecla(acao.key);entrada=S.time;
      }
    }
  }
  if(p.dead||S.mode==='end')salas.push([pedraRooms[X.room],Math.round(S.time-entrada),Math.round(danoSala)]);
  const b=X.boss;
  return {venceu:!p.dead&&S.mode==='end',salas:S.rooms,tempo:Math.round(S.time),recebido:Math.round(recebido),vida:Math.ceil(p.hp),
    parou:S.mode==='play'&&!p.dead?[p.pos.x,p.pos.z,enemies.length,!!X.luta,!!procura].map(v=>typeof v==='number'?Math.round(v*10)/10:v):undefined,abates:S.kills,selos:X.selos.size,onde:pedraRooms[X.room],chefe:b?Math.round(100*Math.max(0,b.hp)/b.maxHp):null,percurso:salas};
})()
"""

def amostra(par):
    arma, semente = par
    with jogo(semente=semente, saidas=True) as j:
        j(f"pedraAjustes.nivel='{NIVEL}'")
        return arma, semente, j(ROTEIRO % (arma, CAMINHO))

if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 3
    armas = [ARMAS.index(sys.argv[2])] if len(sys.argv) > 2 and sys.argv[2] in ARMAS else list(range(len(ARMAS)))
    pares = [(a, 100+s) for s in range(n) for a in armas]
    with ThreadPoolExecutor(2) as fila:
        linhas = list(fila.map(amostra, pares))
    for a in armas:
        do = [r for x, _, r in linhas if x == a]
        media = lambda k: round(sum(r[k] for r in do)/len(do), 1)
        print(f"\n{NIVEL} · {CAMINHO} · {ARMAS[a]}: {sum(r['venceu'] for r in do)}/{len(do)} vitórias · salas {media('salas')} · {media('tempo')} s · dano recebido {media('recebido')}")
        for r in do:
            print('  ', json.dumps(r, ensure_ascii=False))
