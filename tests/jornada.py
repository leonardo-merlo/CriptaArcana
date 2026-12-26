"""A noite inteira em grupo, no testar.html: prisão, Esgotos e Geleira seguidos, com 1 a 4 jogadores andando pelas portas.

    PYTHONUTF8=1 python tests/jornada.py [jogadores] [sementes] [primeira semente]
    NIVEL=dificil escolhe a dificuldade. Sem isso vale o Normal.

Cada jogador só anda, bate e usa poderes. A vida é reposta quando fica baixa, porque aqui se procura travamento e não equilíbrio.
Em toda sala alguém cai e é socorrido. No meio do caminho um jogador sai e volta. Uma sala que passa de quatro minutos conta como travada.
"""
from pathlib import Path
import json, os, sys
os.environ.setdefault('PAGINA', 'testar.html')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

CORPOS = os.getenv('CORPOS', 'grum,toran,lira,kael').split(',')  # vazio é a aventureira
PREPARA = r"""
globalThis.N={campo:new Map(),t:0};
// Distância até um ponto, andando pelo piso livre da sala.
globalThis.campo=(chave,x,z)=>{
  const a=Math.round(x/PEDRA_PASSO),b=Math.round(z/PEDRA_PASSO),v=N.campo.get(chave);
  if(v&&v.sala===pedraSala&&(v.a===a&&v.b===b||S.time-v.t<.6))return v.d;
  const d=new Uint16Array(161*161).fill(65535),fila=[];
  for(let i=-6;i<7;i++)for(let j=-6;j<7;j++)if(Math.abs(a+i)<=80&&Math.abs(b+j)<=80&&X.livre[pedraNo(a+i,b+j)]&&i*i+j*j<(X.livre[pedraNo(a,b)]?2:40)){const n=pedraNo(a+i,b+j);d[n]=0;fila.push(n);}
  for(const n of fila){const p=n/161|0,q=n%161;for(const [c,e] of [[1,0],[-1,0],[0,1],[0,-1]])if(p+c>=0&&p+c<161&&q+e>=0&&q+e<161){const m=n+c*161+e;if(X.livre[m]&&d[m]===65535){d[m]=d[n]+1;fila.push(m);}}}
  N.campo.set(chave,{a,b,d,t:S.time,sala:pedraSala});return d;
};
globalThis.vai=(p,I,chave,x,z)=>{
  const d=campo(chave,x,z);let m=null,c=1e9;
  for(let k=0;k<16;k++){const g=k*TAU/16,i=Math.round((p.pos.x+.7*Math.cos(g))/PEDRA_PASSO),j=Math.round((p.pos.z+.7*Math.sin(g))/PEDRA_PASSO);
    if(Math.abs(i)>80||Math.abs(j)>80||blocked(p.pos.x+.5*Math.cos(g),p.pos.z+.5*Math.sin(g),p.r))continue;const v=d[pedraNo(i,j)];if(v<c){c=v;m=g;}}
  if(m!==null){I.mx=Math.cos(m);I.mz=Math.sin(m);}
};
window.__bot=(p,I)=>{
  if(p.dead)return I;
  const caido=players.find(q=>q.dead),socorro=caido&&players.find(q=>!q.dead);
  if(p===socorro){if(d2(p.pos,caido.pos)>1.5)vai(p,I,'s'+p.slot,caido.pos.x,caido.pos.z);return I;}
  const vivos=enemies.filter(e=>!e.dead&&e.spawnT<=0).sort((a,b)=>(a===X.ev?.alvo&&X.ev.tipo==='pacto')-(b===X.ev?.alvo&&X.ev.tipo==='pacto')||d2(a.pos,p.pos)-d2(b.pos,p.pos)),e=vivos[0],selo=X.ev?.tipo==='selos'&&X.ev.selos.find(s=>!s.fechado);
  if(selo&&p===pedraVivos()[0]){const x=selo.x-Math.sign(selo.x)*2;if(Math.hypot(p.pos.x-x,p.pos.z-selo.z)>.5)vai(p,I,'t',x,selo.z);return I;}
  if(e){
    const longe=['cajado','arco'].includes(p.weapon.type),l=Math.sqrt(d2(e.pos,p.pos))||.01;p.aim.copy(e.pos);
    if(l>(longe?6:1.7))vai(p,I,'e'+p.slot,e.pos.x,e.pos.z);else if(longe&&l<3){I.mx=(p.pos.x-e.pos.x)/l;I.mz=(p.pos.z-e.pos.z)/l;}
    I.fire=l<(longe?9:2.8);if(l<7&&Math.random()<.03)I['qer'[Math.random()*3|0]]=true;if(Math.random()<.01)I.dash=true;return I;
  }
  if(p===pedraVivos()[0]&&N.alvo){
    // Indo e voltando em um canto apertado: segura uma direção por meio segundo, como uma pessoa faria. Fica anotado.
    if(!N.marco||S.time-N.marco.t>3){if(N.marco&&N.marco.s===X.room&&S.time-N.marco.t<3.2&&Math.hypot(p.pos.x-N.marco.x,p.pos.z-N.marco.z)<.6){N.solta={t:S.time+.5,g:Math.random()*TAU};N.soltas=(N.soltas||0)+1;}N.marco={t:S.time,x:p.pos.x,z:p.pos.z,s:X.room};}
    if(N.solta?.t>S.time){I.mx=Math.cos(N.solta.g);I.mz=Math.sin(N.solta.g);}else vai(p,I,'p',N.alvo.x,N.alvo.z);
  }
  return I;
};
// A Geleira usa o motor dos Esgotos: as duas ligam a mesma variável.
globalThis.mata=()=>typeof floresta!=='undefined'&&floresta;
globalThis.areia=()=>typeof deserto!=='undefined'&&deserto;
globalThis.frio=()=>typeof geleira!=='undefined'&&geleira;
// Próxima sala do roteiro, pelo caminho mais curto entre as portas.
globalThis.rumo=()=>{
  const metas=mata()?(N.flr??=[1,3,2,4,5]):areia()?(N.des??=[1,2,4,3,5]):frio()?(N.gel??=[1,2,4,3,5]):esgotos?(N.esg??=[1,2,4,3,5]):(N.pri??=[1,2,4,3,5,6,7,8,9]);
  while(metas.length&&X.cleared.has(metas[0]))metas.shift();
  const portas=portasDaSala();if(!metas.length)return portas.find(q=>q.dest===-1);
  const sai=mata()?flrDestinos:esgotos?salDestinos:i=>pedraPlanta().saidas[i],de={[X.room]:-1},fila=[X.room];
  for(const s of fila)for(const d of sai(s))if(!(d in de)&&(d!==9||X.key)){de[d]=s;fila.push(d);}
  let s=metas[0];if(!(s in de))return null;while(de[s]!==X.room)s=de[s];return portas.find(q=>q.dest===s);
};
globalThis.joga=(segundos,grupo)=>{
  const fim=S.time+segundos;
  const cartas=()=>pmEstado.tela==='cartas';
  for(let k=0;S.time<fim&&(S.mode==='play'||cartas());k++){
    // Subiu de nível: cada um pega uma carta qualquer.
    if(cartas()){
      crtTela.trava=0;for(let n=0;n<90&&cartas();n++){const p=players.find(q=>crtFaltam(q)&&!crtVaga(q).pronto);if(!p)break;crtPega(p,Math.random()*3|0);}
      N.telas=(N.telas||0)+1;if(cartas())pedraMenuFecha();continue;
    }
    tick(1/30);
    const chave=(mata()?'f':areia()?'d':frio()?'g':esgotos?'e':'p')+X.room;
    if(N.sala!==chave){N.sala=chave;N.entrou=S.time;N.caiu=false;N.idas=(N.idas||0)+1;(N.rota??=[]).push(chave);
      if(grupo>1&&N.idas===4){pedraSai(players.at(-1));}
      if(grupo>1&&N.idas===5&&players.length<grupo)N.volta?.();
      const preso=players.filter(p=>blocked(p.pos.x,p.pos.z,p.r*.8));if(preso.length)throw Error('Nasceu preso em '+chave);}
    const t=S.time-N.entrou;if(t>(N.pior?.[1]||0))N.pior=[chave,Math.round(t)];
    if(t>240)return {travou:chave,t,onda:X.wave,luta:!!X.luta,ev:X.ev?.tipo,limpa:X.cleared.has(X.room),alvo:N.alvo&&[N.alvo.dest,N.alvo.x,N.alvo.z],
      j:players.map(p=>[p.pos.x.toFixed(1),p.pos.z.toFixed(1),p.dead]),i:enemies.map(e=>[e.type,e.pos.x.toFixed(1),e.pos.z.toFixed(1),Math.round(e.hp),e.spawnT,!!e.sob])};
    if(players.length>1&&!N.caiu&&t>5&&enemies.length&&!players.some(p=>p.dead)){N.caiu=true;const p=players[N.idas%players.length];pedraVez(p,()=>{p.invuln=0;p.dash=null;p.shielding=false;p.barrier=0;hurtPlayer(9999,null);});if(p.dead)N.quedas=(N.quedas||0)+1;}
    for(const p of players)if(!p.dead&&p.hp<p.maxHp*.35)p.hp=p.maxHp*.7;
    // O último de pé não cai: a derrota do grupo é regra do jogo, não travamento.
    if(pedraVivos().length===1)pedraVivos()[0].invuln=.5;
    if(k%15===0){
      const a=pedraActions().find(a=>!(N.feito??=new Set()).has(chave+a.label)&&!/Ouro insuf/.test(a.label));
      if(a){N.feito.add(chave+a.label);pedraAge(a);}
      N.alvo=portasLivres()?(esgotos&&X.room===(mata()?2:3)&&!X.key?(mata()?FLR_CHAVE:frio()?GEL_CHAVE:{x:0,z:-1}):rumo()):null;
    }
  }
  return {modo:S.mode,onde:N.sala,tempo:Math.round(S.time),salas:(X.percorridas||0)+S.rooms,quedas:N.quedas,nivel:typeof jorNivel==='function'?jorNivel():1,telas:N.telas||0,cartas:typeof crtDe==='function'?players.map(p=>crtDe(p).length):[],pior:N.pior,soltas:N.soltas||0,rota:N.rota.join(' ')};
};
"""

def noite(n, semente):
    with jogo(semente=semente) as j:
        # Com um clique o som liga, como na partida de verdade: um som com defeito já travou o jogo.
        avisos = []; j.page.on('console', lambda m: avisos.append(m.text) if 'Som ' in m.text else None)
        j.page.mouse.click(640, 360); j(PREPARA)
        assert not j("typeof CT!=='undefined'&&CT.ligado"), 'Mapa com salas ligadas: use LIGADA=testar.html python estudos/mapa-continuo/jornada.py mapa jogadores semente'
        j(f"pedraAjustes.nivel='{os.getenv('NIVEL', 'normal')}'")
        j("""window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;tick(1/60);""")
        j(f"pedraTrocaCorpo(players[0],{json.dumps(CORPOS[0])})")
        entra = f"while(players.length<{n}){{const i=[0,1,2].find(k=>!players.some(p=>p.input===k)),p=pedraEntra(i);pedraTrocaCorpo(p,{json.dumps(CORPOS)}[p.slot]);pedraArma(p,[0,3,2,5][p.slot]+{semente}%3);}}"
        j(f"N.volta=()=>{{{entra}}};N.volta()")
        for _ in range(40):
            v = j(f'joga(60,{n})')
            if v.get('travou') or v['modo'] != 'play': break
        print(n, 'jogadores, semente', semente, json.dumps(v, ensure_ascii=False), flush=True)
        assert not j.erros and not avisos, avisos[:3]
        assert j("pedraRig?.ctx.state==='running'"), 'O som precisa estar ligado'
        return v.get('modo') == 'end' and v['salas'] == (34 if 'f0' in v['rota'].split() else 28 if 'd0' in v['rota'].split() else 22 if 'g0' in v['rota'].split() else 16)

if __name__ == '__main__':
    n, vezes, primeira = (int(sys.argv[i]) if len(sys.argv) > i else p for i, p in ((1, 4), (2, 1), (3, 1)))
    assert all([noite(n, primeira+s) for s in range(vezes)]), 'Alguma partida não chegou ao fim'
    print('Jornada OK')
