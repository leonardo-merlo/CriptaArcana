/* ---------- arena de treino: um jogador contra o outro ---------- */
// Uma segunda sala do acampamento. A região continua sendo 'acampamento', então a partida guardada não muda de formato.
// ARENA.ligada=false desliga tudo: a porta some e o acampamento fica como era.
const ARENA={ligada:true,
  // Parte do dano que vale contra outro jogador.
  dano:.5,
  // Acerto por arma, para todas levarem um tempo parecido até derrubar. As que faltam valem 1.
  arma:{cajado:.65,arco:1.3,foice:1.2},
  // Ninguém perde mais que `teto` da vida de uma vez. O limite se refaz a `folga` da vida por segundo.
  teto:.35,folga:.25,
  // Tempo entre um dano e o próximo, e quanto dura no máximo o atordoamento.
  respiro:.12,tonto:.5,firme:1.2,
  conta:3,fim:3};
const ARN_PORTA={x:8.2,z:-6.2},ARN_FORMA=[[0,0,11.5,8,2.4],[0,-7.5,3,2.3,4]];
const arnTem=()=>ARENA.ligada&&acaNova;
// A única condição que libera dano entre jogadores.
const arnLuta=()=>!!X?.arena&&acampamento&&X.arena.fase==='luta';

/* ---------- dublês ---------- */
// Todo golpe e todo poder do jogo procura alvos em `enemies`. Na arena cada jogador tem ali um dublê, que usa a posição e a vida dele.
// Para quem está agindo (P) o próprio dublê não existe, então ninguém se fere com o próprio golpe.
const ARN_LONGE=new THREE.Vector3(),ARN_NADA=new THREE.Vector3();
// 'chaves' é o tipo de chefe para os poderes de prender e puxar: contra jogador eles também valem menos.
const ARN_T={ai:'arena',h:2.2,color:0xffffff,nome:'Jogador',dmg:0};
function arnDuple(v){
  const bar=document.createElement('div');bar.innerHTML='<i></i>';
  return {duplo:v,type:'chaves',T:ARN_T,r:v.r,spawnT:0,st:{burn:0,chill:0,shock:0,arcane:0,stun:0},reactCd:0,dotT:.5,pt:0,walk:0,face:0,phase:1,bar,barI:bar.firstChild,mats:[],
    mesh:{userData:{},get position(){return v.pos;},get rotation(){return v.mesh.rotation;}},
    get dead(){return !arnLuta()||v.dead||P===v;},
    get pos(){return P===v?ARN_LONGE.set(1e4,0,1e4):v.pos;},
    get kb(){return P===v?ARN_NADA.set(0,0,0):v.kb;},
    get hp(){return v.hp;},get maxHp(){return v.maxHp;}};
}
const arnDuble=v=>enemies.find(e=>e.duplo===v);
function arnTiraDubles(){for(let i=enemies.length-1;i>=0;i--)if(enemies[i].duplo)enemies.splice(i,1);}
function arnDubles(){
  for(let i=enemies.length-1;i>=0;i--)if(enemies[i].duplo&&!players.includes(enemies[i].duplo))enemies.splice(i,1);
  for(const p of players)if(!arnDuble(p))enemies.push(arnDuple(p));
}

/* ---------- dano ---------- */
let arnFundo=0;
function arnFere(e,a,cls){
  const v=e.duplo,q=players.includes(P)&&P!==v?P:null;
  if(!arnLuta()||v.dead||!(a>0))return;
  // Queimadura e choque tiram pouco, não interrompem e nunca derrubam.
  if(cls==='s'){const d=Math.min(a*ARENA.dano,v.hp-1);if(d>0&&!(v.invuln>0)){v.hp-=d;floatText(v.pos.x,2.4,v.pos.z,'-'+Math.ceil(d),'#ffae6a','s');}return;}
  // Defesa que devolve dano responde uma vez só. Sem isto, dois escudos ficariam devolvendo um ao outro.
  if(!q||arnFundo>1)return;
  const dano=Math.min(a*ARENA.dano*(ARENA.arma[q.weapon.type]||1),ARENA.teto*v.maxHp-(v.arnCarga||0));
  if(dano<1)return;
  // Quem prepara magia é interrompido uma vez e depois tem um respiro para conseguir lançar.
  const w=v.windup,firme=w&&S.time<(v.arnFirme||0),antes=v.hp;
  if(firme)v.windup=null;
  arnFundo++;
  // hurtPlayer multiplica pela dificuldade e pela força do mapa. Aqui as duas saem da conta.
  try{pedraVez(v,()=>hurtPlayer(dano/(dmgMul()*jorInimigo('dano')),arnDuble(q)));}finally{arnFundo--;}
  if(firme&&!v.dead)v.windup=w;
  if(v.hp<antes){
    v.arnCarga=(v.arnCarga||0)+antes-v.hp;v.invuln=Math.min(v.invuln,ARENA.respiro);
    if(w&&!firme)v.arnFirme=S.time+ARENA.firme;
  }
}
function arnCai(p){
  arnSolta(p);Object.assign(p,{hp:0,dead:true,shielding:false,revT:0,leap:null,charge:null,storm:0});
  pedraSom('derrota');
  if(pedraVivos().length<2)arnVence();
}
// No lugar da vez dos inimigos: efeitos que ficaram em cada jogador.
function arnEstados(dt){
  for(const e of enemies){
    const v=e.duplo;if(!v)continue;
    if(v.dead||!arnLuta()){for(const k in e.st)e.st[k]=0;continue;}
    for(const k in e.st)if(e.st[k]>0)e.st[k]-=dt;
    e.reactCd-=dt;e.st.stun=Math.min(e.st.stun,ARENA.tonto);
    // Atordoado ou com frio, o jogador anda devagar, mas não perde o comando.
    if(e.st.stun>0||e.st.chill>0){v.slowT=Math.max(v.slowT,.1);v.slowK=e.st.stun>0?.35:.65;}
    if((e.dotT-=dt)<=0){e.dotT=.5;const d=(e.st.burn>0?2.5:0)+(e.st.shock>0?1.5:0);if(d)arnFere(e,d,'s');}
    if((e.pt-=dt)<=0){e.pt=.1;for(const k in STATUS_FX)if(e.st[k]>0)emit(v.pos.x,rand(.4,1.8),v.pos.z,STATUS_FX[k],1,{speed:.8,up:k==='burn'?2.5:1,life:.5,size:.45,grav:k==='chill'?-2:1,spread:.8});}
  }
}
// Cada tiro age em nome de quem atirou.
function arnTiros(dt,move){
  const todos=projs.splice(0),resta=[],antes=P;
  for(const q of todos)if(!players.includes(q.dono))scene.remove(q.m);
  for(const p of players){P=p;projs.push(...todos.filter(q=>q.dono===p));move(dt);resta.push(...projs.splice(0));}
  projs.push(...resta);P=antes;
}

/* ---------- rodadas ---------- */
function arnSolta(p){
  if(p.cut)pedraVez(p,()=>cancelTravelerCut(p));
  p.windup=p.slice=p.gesture=p.solta=p.obra=p.fio=p.dash=null;p.kb.set(0,0,0);
}
// Tudo cheio e pronto. Vale no começo da rodada e na saída.
function arnZera(p){
  if(p.dead)revive(p,1);
  arnSolta(p);Object.assign(p.pd,{wall:null,counter:0,copies:0,lock:0});p.pd.ready.fill(0);
  for(const k in p.cd)p.cd[k]=0;
  Object.assign(p,{hp:p.maxHp,mana:100,regen:0,energy:100,barrier:0,slowT:0,hurtV:0,invuln:0,arnCarga:0,arnFirme:0,bom:null});
}
function arnCampo(){
  X.effects.forEach(pedraFxEnd);X.effects.length=0;
  for(const q of projs)scene.remove(q.m);projs.length=0;
  for(const p of players)arnZera(p);
}
const arnNome=p=>'Jogador '+(p.slot+1);
function arnComeca(){
  const A=X.arena,n=players.length;
  arnCampo();A.rodada++;A.fase='conta';A.t=ARENA.conta;
  players.forEach((p,i)=>p.pos.set(i%2?6:-6,0,n<3?0:i<2?-2.5:3));
  banner('Rodada '+A.rodada,n>2?'O último de pé vence':'Um contra o outro');
}
function arnVence(){
  const A=X.arena,p=pedraVivos()[0];
  if(A.fase!=='luta')return;
  A.fase='fim';A.t=ARENA.fim;A.venceu=p?arnNome(p)+' venceu · ':'';
  if(p){A.pontos[p.slot]=(A.pontos[p.slot]||0)+1;banner(arnNome(p)+' venceu','A próxima rodada já começa');}
}
function arnTick(dt){
  const A=X.arena;arnDubles();
  for(const p of players){
    pedraSegura(p);if(p.barrier>0&&S.time>p.pd.barrierUntil)p.barrier=0;
    p.arnCarga=Math.max(0,(p.arnCarga||0)-ARENA.folga*p.maxHp*dt);
    // Aqui ninguém levanta por ter alguém perto: quem caiu volta na rodada seguinte.
    p.revT=0;p.revRing.visible=false;
  }
  if(players.length<2){if(A.fase!=='so'){A.fase='so';arnCampo();}return;}
  if(A.fase==='so')return arnComeca();
  if(A.fase==='luta'){if(pedraVivos().length<2)arnVence();return;}
  if((A.t-=dt)>0)return;
  if(A.fase==='fim')return arnComeca();
  // O que foi lançado durante a contagem some, para ninguém sair na frente.
  arnCampo();A.fase='luta';banner('Lutem!');pedraSom('grade',{x:0,z:0,vol:.6});
}

/* ---------- entrar e sair ---------- */
let arnMinha=false;
function arnMuda(){arnMinha=true;try{pedraEnter(0);}finally{arnMinha=false;}}
function arnEntra(){
  pedraSalva(true);
  X.arena={fase:'so',t:0,rodada:0,pontos:{},guarda:{gold:S.gold,kills:S.kills,reacts:S.reacts}};
  arnMuda();arnDubles();
}
function arnDesliga(){
  const A=X.arena;X.arena=null;arnTiraDubles();Object.assign(S,A.guarda);S.loseT=-1;
  for(const p of players)arnZera(p);
}
function arnSai(){
  arnDesliga();arnMuda();
  players.forEach((p,i)=>{p.pos.set(5.2+(i%2)*1.3,0,-4.9+(i>>1)*1.3);collide(p.pos,p.r);p.bom=null;p.mesh.position.copy(p.pos);});
  snapCam();
}
const arnObjetivo=()=>{const A=X.arena;return A.fase==='so'?'Falta um adversário · aperte A em outro controle ou ponto no teclado':A.fase==='conta'?'Começa em '+Math.ceil(A.t):A.fase==='luta'?'Lutem! · saída pela escada ao norte':A.venceu+'próxima rodada em '+Math.ceil(A.t);};
const arnHUD=()=>'<b>Arena de treino</b>'+players.map(p=>'<span style="display:block;color:'+p.css+'">'+arnNome(p)+' · '+(X.arena.pontos[p.slot]||0)+'</span>').join('')+'<small>Treinar não custa nada</small>';

/* ---------- a sala ---------- */
function arnPecas(R,lotes){
  for(const nome in lotes){
    const L=lotes[nome],luz=nome.endsWith('_luz'),i=new THREE.InstancedMesh(acaPeca(nome),luz?pedraBase.brilho:pedraBase.peca,L.length);
    L.forEach(([x,y,z,ry,k],n)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.setScalar(k);dummy.updateMatrix();i.setMatrixAt(n,dummy.matrix);});
    i.castShadow=!luz&&!ACA_RASO.has(nome);i.receiveShadow=!luz;i.frustumCulled=false;R.g.add(i);
  }
}
// No acampamento, o arco pequeno ao lado do treino vira a entrada.
function arnPorta(R){
  arnPecas(R,{pilar_luz:[[7.1,-1.2,-6.95,0,.8],[9.4,-1.2,-6.95,0,.8]]});
  R.luz(ARN_PORTA.x,2.2,ARN_PORTA.z-.4,12,0xffa850,false);
  (R.portasFixas||=[]).push({dest:-2,lado:'norte',ux:0,uz:-1,...ARN_PORTA,pronta:true});
}
function arnPiso(R){
  const {rnd}=R;
  R.pinta(c=>{
    const mancha=(x,z,a,b,cor,g=0)=>{c.fillStyle=cor;c.beginPath();c.ellipse(x,z,a,b,g,0,TAU);c.fill();};
    c.fillStyle='#54683a';c.fillRect(-16,-10,32,20);
    for(let i=0;i<300;i++)mancha(rnd(-16,16),rnd(-10,10),rnd(.2,1.1),rnd(.08,.4),['rgba(116,138,66,.35)','rgba(48,74,46,.4)','rgba(78,92,48,.4)'][i%3],rnd(-.5,.5));
    // A mesma areia do treino, do tamanho da arena. A trilha de terra leva à escada.
    mancha(0,-8,2.9,2.6,'#8d6b4e');mancha(0,0,10.6,7.1,'rgba(88,66,46,.75)');mancha(0,0,10.3,6.85,'#b08a5c');
    for(let i=0;i<420;i++){const t=rnd(0,TAU),d=Math.sqrt(rnd())*.95;mancha(10.2*d*Math.cos(t),6.7*d*Math.sin(t),rnd(.15,1),rnd(.06,.32),i%2?'rgba(214,176,120,.26)':'rgba(110,76,56,.2)',rnd(-.5,.5));}
    const q=c.createRadialGradient(0,0,4,0,0,16);q.addColorStop(0,'rgba(24,20,66,0)');q.addColorStop(1,'rgba(20,20,70,.42)');c.fillStyle=q;c.fillRect(-16,-10,32,20);
  });
}
function arnSala(R){
  const pts=salCurva(ARN_FORMA),T=salTrilho(pts),{rnd}=R,m={},por=(nome,x,y,z,ry=0,k=1)=>(m[nome]||=[]).push([x,y,z,ry,k]);
  X.cleared.add(0);S.rooms=0;
  R.tinta=0xd8d2e6;R.piso=pedraFixo('aca-piso',()=>{const q=pedraBase.piso.clone();q.color.set(0xf4eef2);q.bumpMap=null;return q;});
  R.contorno([[0,-10],[16,-10],[16,10],[0,10]],{paredes:false,escada:false,mascara:(x,z)=>salDentroDe(pts,x,z)});
  R.volta=pts;R.pisoPts=pts.map(([x,z])=>{const l=Math.hypot(x,z);return [x+x/l*.7,z+z/l*.7];});
  arnPiso(R);acaPaisagem(R,pts);
  // Muro caído em volta: alto só no fundo, baixo na frente, para nunca cobrir quem luta.
  for(let s=0,i=0;s<T.total-.6;i++){
    const q=T.corda(s,1.9),ry=Math.atan2(-q.nx,-q.nz),fundo=q.z<-2.5,frente=q.z>4;s+=1.98;
    if(q.z<-6.4&&Math.abs(q.x)<4)continue;
    por(fundo?['muro_hera','murete_b','murete_a'][i%3]:frente?['murete_c','murete_a'][i%2]:['murete_a','murete_b'][i%2],q.x+q.nx*.35,frente?-.12:-.05,q.z+q.nz*.35,ry);
    if(rnd()<.7)por('rocha_'+(rnd()<.4?'a':'c'),q.x+q.nx*rnd(1,1.7),-.28,q.z+q.nz*rnd(1,1.7),rnd(0,6),rnd(.8,1.4));
    if(rnd()<.7)por('capim',q.x-q.nx*rnd(.3,.8),0,q.z-q.nz*rnd(.3,.8),rnd(0,6),rnd(.6,1));
  }
  for(let a=0;a<T.total;a+=.7){const q=T.corda(a,.7);if(!(q.z<-7.8&&Math.abs(q.x)<2.5))R.obs(q.x+q.nx*.25,q.z+q.nz*.25,.6);}
  por('escada',0,.02,-9.6);
  for(const s of [-1,1]){
    por('pilar',s*3.25,0,-9.05);por('pilar_luz',s*3.25,0,-9.05);desObs(R,s*3.25,-9,.75);R.halo(s*3.25,3.3,-8.9,2.8,0xffb04a,.6);R.luz(s*3.1,3,-8,15,0xffa850,false);
    por('pilar',s*9.4,0,-5.9);por('pilar_luz',s*9.4,0,-5.9);desObs(R,s*9.4,-5.9,.75);R.halo(s*9.4,3.3,-5.7,2.8,0xffb04a,.6);R.luz(s*8.6,3,-4.8,30,0xffa850,false);
    por('armas',s*5.9,0,-6.75,-s*.25);desObs(R,s*5.9,-6.75,.8);
    por('arvore',s*14.4,-.3,-5.8,s,1.4);
    for(const [x,z] of [[12.6,5.6],[13.4,-1],[9.5,8.6]])por('arbusto',s*x,-.35,z,rnd(0,6),1.5);
  }
  R.luz(0,5,1.5,34,0xffc890,false);
  arnPecas(R,m);
  (R.portasFixas||=[]).push({dest:-1,lado:'norte',ux:0,uz:-1,x:ACA_ESCADA.x,z:ACA_ESCADA.z,pronta:true});
}

/* ---------- ligação ---------- */
// Os arquivos do jogo não mudam: as funções são embrulhadas aqui, e fora da arena cada uma segue o caminho de sempre.
if(arnTem()){
  for(const L of [PEDRA_REGIOES.acampamento[2],...acampamento?[pedraSalas]:[]]){const antes=L[0];L[0]=R=>{if(X.arena)return arnSala(R);antes(R);arnPorta(R);};}
  const destinos=pedraDestinos,entra=pedraEnter,salva=pedraSalva,tica=pedraTick,vez=acaTick,acoes=acaAcoes,alvo=pedraObjetivo,musica=pedraEstadoMusical,cartas=crtTick,
    frase=ACA_FRASES[0],inimigos=updEnemies,tiros=updProjs,atira=shoot,tira=dealDamage,cai=playerDie,muro=pedraWallHit;
  pedraDestinos=i=>!acampamento?destinos(i):X.arena?[{dest:-1,nome:'Voltar ao acampamento',lado:'norte',run:arnSai}]:[...destinos(i),{dest:-2,nome:'Arena de treino',lado:'norte',run:arnEntra}];
  // Qualquer troca de lugar que não seja da própria arena a desliga antes. O dano entre jogadores não tem como sair daqui.
  pedraEnter=function(...a){
    if(X.arena&&!arnMinha)arnDesliga();
    if(!X.arena)arnTiraDubles();
    if(acampamento)pedraRooms[0]=X.arena?'Arena de treino':PEDRA_REGIOES.acampamento[0][0],ACA_FRASES[0]=X.arena?'Quem cai volta na rodada seguinte':frase;
    entra(...a);
  };
  pedraSalva=c=>{if(!X?.arena)salva(c);};
  pedraTick=dt=>{if(X.arena&&players.every(p=>p.dead))arnCampo();tica(dt);};
  acaTick=dt=>X.arena?arnTick(dt):vez(dt);
  acaAcoes=()=>X.arena?[]:acoes();
  pedraObjetivo=()=>X.arena?arnObjetivo():alvo();
  pedraEstadoMusical=()=>X.arena&&S.mode!=='end'&&X.arena.fase!=='so'?'levada:correntes':musica();
  // Escolher carta espera a volta ao acampamento.
  crtTick=dt=>{if(X.arena&&X.jorSobe>0)X.jorSobe=Math.max(.5,X.jorSobe);cartas(dt);};
  updEnemies=dt=>X?.arena?arnEstados(dt):inimigos(dt);
  updProjs=dt=>X?.arena?arnTiros(dt,tiros):tiros(dt);
  shoot=o=>{atira(o);if(X?.arena)projs.at(-1).dono=P;};
  dealDamage=(e,...a)=>e.duplo?arnFere(e,a[0],a[2]):tira(e,...a);
  playerDie=()=>X?.arena?arnCai(P):cai();
  // A muralha de um jogador segura os tiros dos outros.
  pedraWallHit=q=>{if(!X?.arena)return muro(q);const de=q.owner;q.owner='e';try{return players.some(p=>p!==q.dono&&pedraMuroSegura(p.pd.wall,q));}finally{q.owner=de;}};
}
