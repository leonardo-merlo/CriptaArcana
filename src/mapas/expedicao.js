const expedicao=salaTeste&&new URLSearchParams(location.search).has('expedicao');
const pedraRooms=['Portaria','Galeria','Celas','Ossário','Forja','Capela','Mercado','Cofre','Tribunal','Arena'];
// Cada item é uma onda. Uma lista dentro da lista são alternativas: a partida sorteia uma.
// O que vem depois de '+' chega por outro lado quando sobra um inimigo ou depois de alguns segundos.
const pedraWaves=[
  ['osso osso',['pr_guarda pr_besteiro','osso osso + pr_guarda'],'pr_besteiro osso + pr_guarda'],
  ['preso osso',['pr_guarda + pr_besteiro osso','osso osso + preso'],['pr_guarda pr_guarda pr_besteiro','mago osso osso']],
  ['pr_besteiro preso osso',['preso preso + osso osso','pr_guarda preso + pr_besteiro'],'pr_guarda preso pr_besteiro'],
  ['mago osso osso','mago preso pr_guarda','osso osso','carrasco mago osso'],
  ['preso preso',['pr_guarda pr_guarda + pr_besteiro pr_besteiro','mago osso osso + preso'],'pr_besteiro carrasco','pr_guarda mago pr_besteiro'],
  [],[],['mago pr_guarda pr_besteiro',['preso preso + mago','pr_guarda pr_guarda + preso'],'osso carrasco osso'],
  ['pr_guarda mago preso',['pr_guarda pr_besteiro + pr_guarda pr_besteiro','preso osso + preso mago'],'carrasco osso pr_besteiro','carrasco mago mago'],['chaves']
];
// Tudo que muda de uma partida para outra sai da semente. Cada assunto tem o próprio sorteio, então a ordem em que as salas são visitadas não altera o resultado.
function pedraDado(semente,assunto){
  let h=semente>>>0;for(const c of assunto)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  return mkRng(h);
}
const pedraEscolhe=(dado,lista)=>lista[Math.floor(dado()*lista.length)];
// ?semente=123 no endereço repete uma partida.
function pedraSemente(){
  const pedida=new URLSearchParams(location.search).get('semente');
  return /^\d{1,10}$/.test(pedida||'')?+pedida>>>0:Math.floor(Math.random()*4294967296);
}
const pedraSorteiaOndas=semente=>pedraWaves.map((sala,i)=>{const dado=pedraDado(semente,'ondas'+i);return sala.map(v=>Array.isArray(v)?pedraEscolhe(dado,v):v);});
let X;
function startPedra(){
  const p=players[0],semente=pedraSemente();P=p;p.pd=pedraEstado();
  X=pedraPessoal({effects:[],molde:pedraNoLab()?0:PEDRA_MOLDE,room:0,cleared:new Set(),seen:new Set(),relics:new Set(),beat:0,next:0,semente,ondas:pedraSorteiaOndas(semente),feitos:new Set(),selos:new Set(),bencao:false,luta:null,ev:null,tempera:0,frascos:0,baus:0,vida:0,decor:new THREE.Group()});
  scene.add(X.decor);
  document.body.classList.add('expedicao');
  $('#hud').insertAdjacentHTML('beforeend','<div id="pedraBar"></div><div id="pedraRoute"></div><div id="pedraMap"></div>');
  pedraPrepara(p);pedraVeste(p);X.inicio=true;
  S.gold=acaProva?ACA_OURO.prova:0;
  // Compila os sombreadores da Forja e da Capela no carregamento, não no meio da partida.
  // Primeiro pede todos de uma vez: a placa os monta em paralelo e a abertura não espera um por um.
  for(const i of esgotos||ctNoJogo('prisao')?[]:[0,4,5]){pedraDecor(i);renderer.compile(scene,camera);}
  for(const i of esgotos||ctNoJogo('prisao')?[]:[4,5]){pedraDecor(i);renderer.render(scene,camera);}
  leveAquece();
  // Sem nenhuma sala vencida não há o que continuar.
  const salva=pedraLeSalvo();X.retoma=salva&&(acaNova||pedraVencidas(salva))?salva:null;
  pedraEnter(0);pedraRelembra(p);pedraMenuAbre('escolha');
}
// calma: a partida retomada volta a uma sala já vencida, sem repetir o evento de entrada.
// andando: o grupo chegou pela passagem e continua onde está.
function pedraEnter(i,calma=false,andando=false){
  quedasLimpar();acaLimpa();
  for(const t of teles){scene.remove(t.g);if(t.line)t.g.material.dispose();else{t.ring.material.dispose();t.fill.material.dispose();}}
  teles.length=0;
  for(const a of [projs,drops]){for(const o of a)scene.remove(o.m);a.length=0;}
  X.effects.forEach(pedraFxEnd);X.effects.length=0;
  for(const p of players){Object.assign(p.pd,{wall:null,counter:0,copies:0,lock:0});p.windup=p.slice=null;p.barrier=0;if(p.dead)revive(p,.35);}
  X.escolha=0;
  X.room=i;X.wave=0;X.wait=1;X.resto=null;X.trap=2;X.seen.add(i);
  const p=players[0];
  if(!andando)players.forEach((q,j)=>{q.pos.set((j-(players.length-1)/2)*1.5,0,acampamento?6.3:5);q.kb.set(0,0,0);q.dash=null;q.invuln=Math.max(q.invuln,1);q.bom=null;});
  if(andando)ctTroca(i);else{snapCam();pedraDecor(i);if(CT.ligado)camTarget.y=0;}
  X.livre=CT.ligado?CT.salas.get(i).livre:pedraAlcance(p);
  // Prepara o piso de cada tamanho de inimigo agora, para não pesar no meio da luta.
  ctSoPerto(()=>{for(const r of [.5,.7,1])pedraRumo(p,r);});
  if(andando&&X.cleared.has(i));else if(esgotos)banner(pedraRooms[i],acampamento?ACA_FRASES[i]:floresta?FLR_FRASES[i]:deserto?DES_FRASES[i]:geleira?GEL_FRASES[i]:salasNovas?ESG_FRASES[i]:'A água sobe e desce');else banner(pedraRooms[i],['Conquiste a passagem','Atravesse a ponte','Uma ferreira pede socorro','Silencie a lanterna',
    X.saved?'A ferreira desativou a fileira sul':'Evite as grelhas acesas','Recupere o fôlego','Banca do contrabandista',
    'Reserva secreta','Tome a chave do Executor','I · Correntes'][i]);
  pedraSalva(calma);
  if(calma)X.ev=X.luta=null;else if(!esgotos)pedraEventoEntra(i);
}
// Piso que se alcança andando desde a entrada. Vãos entre um móvel e a parede ficam de fora.
const PEDRA_PASSO=.25;
const pedraNo=(a,b)=>(a+80)*161+b+80;
function pedraAlcance(p){
  const livre=new Uint8Array(161*161),fila=[[Math.round(p.pos.x/PEDRA_PASSO),Math.round(p.pos.z/PEDRA_PASSO)]];
  livre[pedraNo(...fila[0])]=1;
  while(fila.length){
    const [a,b]=fila.pop();
    for(const [c,d] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const x=a+c,z=b+d;
      if(Math.abs(x)>80||Math.abs(z)>80||livre[pedraNo(x,z)]||blocked(x*PEDRA_PASSO,z*PEDRA_PASSO,p.r))continue;
      livre[pedraNo(x,z)]=1;fila.push([x,z]);
    }
  }
  return livre;
}
// Esquiva ou empurrão contra um móvel pode atravessar para o vão atrás dele. Volta ao último lugar alcançável.
function pedraSegura(a){
  const x=Math.round(a.pos.x/PEDRA_PASSO),z=Math.round(a.pos.z/PEDRA_PASSO);
  let dentro=CT.ligado&&ctVale(a.pos.x,a.pos.z);
  if(!CT.ligado)for(let i=-1;i<2&&!dentro;i++)for(let j=-1;j<2;j++)if(Math.abs(x+i)<=80&&Math.abs(z+j)<=80&&X.livre[pedraNo(x+i,z+j)]){dentro=true;break;}
  if(dentro){(a.bom||={}).x=a.pos.x;a.bom.z=a.pos.z;}
  else if(a.bom){a.pos.x=a.bom.x;a.pos.z=a.bom.z;a.kb.set(0,0,0);a.mesh.position.x=a.pos.x;a.mesh.position.z=a.pos.z;}
}
// Reforços entram longe dos jogadores, por um lado que não é o da onda.
const pedraEntradas=[[-9,-4],[9,-4],[-9,3],[9,3],[-5,7],[5,7],[0,-7]],pedraEntradasPonte=[[-2.6,-7.5],[2.6,-7.5],[-2.6,7.5],[2.6,7.5]];
function pedraReforco(nomes){
  const longe=([x,z])=>Math.min(...players.filter(p=>!p.dead).map(p=>Math.hypot(p.pos.x-x,p.pos.z-z)),99);
  const vagas=(X.room===1?pedraEntradasPonte:pedraEntradas)
    .filter(([x,z])=>X.livre[pedraNo(Math.round(x/PEDRA_PASSO),Math.round(z/PEDRA_PASSO))])
    .map(v=>[v,longe(v)>4.5?Math.random():-1]).sort((a,b)=>b[1]-a[1]);
  if(!vagas.length)return [];
  pedraSom('chaves',{x:vagas[0][0][0],z:vagas[0][0][1],vol:.7});
  return nomes.map((type,j)=>{const [x,z]=vagas[j%vagas.length][0];return spawnEnemy(type,x,z);});
}
// Com três ou quatro jogadores entram mais inimigos leves por onda, para ninguém ficar sem ter com quem lutar.
function pedraCompanhia(tipos){
  const n=players.length-2;
  if(n>0)pedraReforco(tipos.slice(0,n));
}
// Põe uma onda em campo e devolve quem entrou.
function pedraOnda(onda){
  const i=X.room,[frente,resto]=onda.split(' + '),nomes=frente.split(' ');
  X.resto=resto?.split(' ')||null;X.restoT=9;X.wait=1.2;
  // No Difícil cada onda ganha um inimigo, menos na luta com o Carcereiro.
  if(pedraNivel().extra&&i!==9)nomes.push(nomes.includes('mago')?'preso':X.wave%2?'osso':'pr_besteiro');
  if(i!==9)pedraCompanhia(X.wave%2?['osso','preso']:['preso','osso']);
  return nomes.map((type,j)=>{
    const e=spawnEnemy(type,[0,-1,1,0][j]*(i===1?2.6:6),[-6,-4,-4,-2][j]);
    if(type==='chaves')X.boss=e;
    if(type==='carrasco')e.elite=true;
    if(i===8||i===9)e.atk+=.35*j;
    return e;
  });
}
function pedraReward(n){
  if(X.relics.has(n))return;
  X.relics.add(n);banner(pedraRelics[n],'Lendário · efeito equipado');pedraSom('lendario');
}
function pedraTick(dt){
  let i=X.room;
  if(players.every(p=>p.dead)){if(!jorCaiu())pedraApaga();if((S.loseT-=dt)<=0)endGame(false);return;}
  if(portasTick(dt))return;
  if(CT.ligado)ctTick(dt);
  i=X.room;
  pedraPowerTick(dt);pedraSalvaTick(dt);crtTick(dt);acaLigaBonus();acaChamaTick(dt);
  if(esgotos)return esgTick(dt);
  if(i===9&&X.boss?.phase===2&&!X.boss.dead&&(X.cellTimer=(X.cellTimer??5)-dt)<=0){
    X.cellTimer=8;
    if(enemies.length<4)spawnEnemy('osso',X.beat%2?8:-8,-7);
    pedraSom('chaves',{x:0,z:-7,vol:.6});
  }
  if(S.time>X.next){
    X.next=S.time+(i===9?.44:.83);
    X.beat++;
  }
  for(const p of players)if(p.barrier>0&&S.time>p.pd.barrierUntil)p.barrier=0;
  if(CT.ligado)ctLimita();else if(i===1)for(const a of [...players,...enemies])a.mesh.position.x=a.pos.x=clamp(a.pos.x,-3.65,3.65);
  for(const g of X.gates)if(i===9?X.boss?.phase>=2:g.position.x>0?X.feitos.has('cela'):X.saved){
    if(!g.position.y)pedraSom('grade',{x:g.position.x,z:g.position.z});
    g.position.y=Math.min(3.5,g.position.y+dt*4);
  }
  for(const p of players)pedraSegura(p);for(const e of enemies)if(!e.dead)pedraSegura(e);
  pedraEventoTick(dt);pedraSegredoTick(dt);
  if(X.resto&&((X.restoT-=dt)<=0||enemies.filter(e=>!e.dead).length<2)){pedraReforco(X.resto);X.resto=null;}
  if(X.luta){if(!X.resto)pedraLutaTick(dt);return;}
  if(X.cleared.has(i)||X.resto||enemies.length||pedraEventoPrende()||(X.wait-=dt)>0)return;
  const wave=X.ondas[i][X.wave++];
  if(wave)pedraEventoOnda(i,X.wave,pedraOnda(wave));
  else{
    X.cleared.add(i);S.rooms=X.cleared.size;jorSalaVencida(i);
    // Fôlego depois do combate. Recompensa quem segue sem apagar os erros da sala anterior.
    for(const p of players)if(p.dead)revive(p,.35);
    if(i!==9)pedraCura(pedraNivel().cura);
    if(i===8){for(const p of players)p.hp=Math.min(p.maxHp,p.hp+40);X.key=true;pedraReward(0);}
    if(i===7){pedraReward(2);pedraCura(25);}
    if(i===3)pedraReward(1);
    if(i===4)pedraReward(4);
    if(i===9){
      S.gold+=100;
      banner('O Carcereiro caiu',acaNova?'+100 ouro · O acampamento espera':salasNovas?'+100 ouro · Os esgotos ficam logo abaixo':'+100 ouro · F para sair');
      pedraSom('vitoria');
    }
  }
}
function pedraTraps(dt){
  if(esgotos||X.room!==4||X.cleared.has(4)||(X.trap-=dt)>0)return;
  X.trap=2.6;
  const z=X.saved||X.north? -3:3;X.north=!X.north;
  // Um som por fileira, no ponto mais perto do jogador.
  const perto=clamp(players[0].pos.x,-5,5);pedraSom('grelha-aviso',{x:perto,z});let soou=false;
  for(const x of [-5,0,5])telegraph(x,z,1.65,.8,0xff7420,()=>{
    eachPlayer(p=>{if(d2(p.pos,{x,z})<2.73)hurtPlayer(13,null);});
    if(!soou){soou=true;pedraSom('grelha-fogo',{x:perto,z});}
    ringFx(x,z,0xff7420,1.65);X.brasa={z,k:1,t:S.time};
  },k=>{X.brasa={z,k:Math.min(.99,k)};});
}
function pedraActions(){
  if(esgotos)return esgAcoes();
  const i=X.room,actions=[];
  if(!X.cleared.has(i)||X.luta||X.resto||X.passa)return actions;
  const add=(key,label,run)=>actions.push({key,label,run});
  if(i===9)return actions;
  if(i===2&&!X.saved&&!X.refused)add('T','Libertar ferreira · alarme',()=>{
    X.saved=true;X.smith.visible=false;
    pedraLuta('Alarme','A fileira sul da Forja será desativada',['pr_guarda pr_besteiro'],()=>pedraAviso('Ferreira livre','Procure por ela na Forja'));
  });
  if(i===5&&!X.rest)add('T','Descansar',()=>{X.rest=true;for(const p of players)p.hp=p.maxHp;pedraSom('fonte',{x:0,z:0});ringFx(0,0,0x70fadc,5);});
  if(i===6&&!X.relics.has(3))add('T','Último Juramento · 20 ouro',()=>{
    if(S.gold>=20){S.gold-=20;pedraSom('moeda');pedraReward(3);}else banner('Ouro insuficiente','Volte após o próximo combate');
  });
  pedraEventoAcoes(i,add);pedraSegredoAcoes(i,add);
  pedraPlanta().saidas[i].forEach((dest,j)=>{
    if(dest!==7||X.seen.has(7))return;
    add('FVBC'[j],'Investigar fresta',()=>{
      if(CT.ligado){X.seen.add(7);ctRemonta(i);shake(.3);pedraSom('grade',{x:12,z:1});for(let k=0;k<14;k++)emit(12+rand(-.6,.6),rand(.2,2),1+rand(-1,1),0xbfae92,1,{speed:1.4,up:1.6,life:.8,size:.5,grav:4});return pedraAviso('Passagem achada','A parede cede e mostra o caminho do Cofre');}
      if(i===2&&!X.saved)X.refused=true;
      pedraEnter(dest);
    });
  });
  return actions;
}
if(expedicao){
  AI.pedra=pedraFoe;
  for(const [id,hp,speed,r,dmg] of [['osso',45,4.5,.45,9],['preso',86,3,.68,15],['mago',70,2.4,.53,11],['carrasco',290,2.8,1,22],['chaves',1360,4,1.25,23]])
    ETYPES[id]={ai:'pedra',hp,speed,r,dmg,h:({osso:2.1,preso:2.1,mago:3})[id]||r*3+1,color:0xff932c,build:()=>pedraActor(id)};
  ARSENAL.cajado={model:'',icon:'sword',kind:'ranged',profile:'nyra',abilities:SHARED_POWERS,
    base:{n:'Cajado e grimório',d:'Disparo interrompível',dmg:18,cd:.72,reach:10.5,crit:.07,critMult:1.7},basic:pl=>pedraCast(pl,'basic')};
  ARSENAL.dagger.base.n='Adagas duplas';ARSENAL.sword.base.n='Espada e escudo';Object.assign(ARSENAL.sword.base,{dmg:14,d:'Golpes frontais. O escudo amortece 20% do dano.'});
  const unlock=()=>{if(window.AudioContext){pedraAudio??=new AudioContext();pedraAudio.resume();}};
  addEventListener('pointerdown',unlock,{once:true});
  addEventListener('keydown',e=>{
    if(!X||e.repeat||S.mode!=='play')return;
    if(!pedraAudio)unlock();
    const p=players.find(q=>q.input==='kb'&&!q.dead);
    if(p&&e.code==='KeyZ')pedraArma(p,1);
    if(p&&e.code==='KeyX')pedraViraPagina(p);
    if(e.code==='KeyM')pedraMusicaAlterna();
    if(e.code==='KeyN')X.mute=!X.mute;
    const q=players.find(v=>v.input==='kb2'&&!v.dead);
    if(q&&['KeyO','Numpad7'].includes(e.code))pedraArma(q,1);
    if(q&&['KeyI','Numpad8'].includes(e.code))pedraViraPagina(q);
    if(e.code==='Period'&&!players.some(v=>v.input==='kb2')){const n=pedraEntra('kb2');if(n)pedraRelembra(n);}
    if(e.code==='KeyL'&&!players.some(v=>v.input==='kb2')){if(emTeste)leveTroca();else{X.low=!X.low;renderer.setPixelRatio(X.low?.7:Math.min(devicePixelRatio,1.5));}}
    if(p)pedraAge(pedraActions().find(a=>e.code==='Key'+a.key));
  });
}

