/* ---------- de um a quatro jogadores na expedição ---------- */
// Recarga, página de poderes e defesas são de cada jogador. Lendários, ouro e mapa são do grupo.
const PEDRA_CORES=[0x5aa0ff,0xb585ff,0x6aff8a,0xffd04a],PEDRA_CSS=['#5aa0ff','#c39bff','#6aff8a','#ffd04a'];
const PEDRA_PESSOAIS=['ready','page','lock','counter','copies','barrierUntil','wall'];
const pedraEstado=()=>({ready:Array(40).fill(0),page:pedraTypes.map(()=>0),lock:0,counter:0,copies:0,barrierUntil:0,wall:null});
// X.ready, X.page e os demais apontam para o jogador em ação. Assim cada poder lê e grava no dono certo.
function pedraPessoal(x){
  for(const k of PEDRA_PESSOAIS)Object.defineProperty(x,k,{enumerable:true,
    get:()=>(players.includes(P)?P:players[0]).pd[k],set:v=>{(players.includes(P)?P:players[0]).pd[k]=v;}});
  return x;
}
function pedraVez(p,faz){const antes=P;P=p;try{return faz(p);}finally{P=antes;}}
const pedraVivos=()=>players.filter(p=>!p.dead);
function pedraPrepara(p){
  p.pd=pedraEstado();p.mana=100;p.regen=0;p.barrier=0;
  p.weapons=pedraTypes.map(t=>createWeapon(t));equipWeapon(p,p.weapons[0]);
}
// O cachecol leva a cor do jogador. O primeiro conserva o vermelho da personagem.
function pedraVeste(p){
  p.color=PEDRA_CORES[p.slot];p.css=PEDRA_CSS[p.slot];
  for(const m of [p.ring,p.aimRing])m.material.color.setHex(p.color);
  p.light.color.setHex(p.color);p.light.visible=true;
  pedraTinge(p.mesh,p.slot);
}
// Vale também para a cópia de vitrine do menu. A geometria do pano já é só deste corpo.
// Corpos do Blender recebem a cor nas peças _cor. A primeira vaga fica com as cores da imagem.
const PEDRA_TINTAS={},PEDRA_PRIMEIRA={ombreiraArma_cor:0xb07a3e,asaArma_cor:0x8c1e30,asaLivre_cor:0x8c1e30,coat_cor:0x6c3580};
function pedraTinta(peca,vaga){
  const cor=vaga?PEDRA_CORES[vaga]:PEDRA_PRIMEIRA[peca]||0xe07818;
  if(!PEDRA_TINTAS[cor]){PEDRA_TINTAS[cor]=prisonFinish(.5);PEDRA_TINTAS[cor].color.setHex(cor);}
  return PEDRA_TINTAS[cor];
}
function pedraTinge(mesh,vaga){
  const tintas=mesh.userData.tintas;
  for(const m of tintas||[])m.material=pedraTinta(m.name,vaga);
  const pano=mesh.getObjectByName('scarf');
  if(!pano||mesh.userData.corpo&&!tintas?.length||(pano.userData.vaga||0)===vaga)return;
  const u=pano.userData,g=pano.geometry;u.vaga=vaga;u.cru??={cor:g.attributes.color,material:pano.material};
  if(!vaga){g.setAttribute('color',u.cru.cor);pano.material=u.cru.material;return;}
  pano.material=u.liso??=u.cru.material.clone();pano.material.color.setHex(0xffffff);
  const c=new THREE.Color(PEDRA_CORES[vaga]),a=u.cru.cor,n=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++){const l=.25+1.1*Math.max(a.getX(i),a.getY(i),a.getZ(i));n.set([c.r*l,c.g*l,c.b*l],i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(n,3));
}
// Quatro luzes juntas lavariam a cena: a soma fica perto da luz de um jogador só.
function grupoLuzes(){for(const p of players)p.light.intensity=10/(.35+.65*players.length);}
function pedraEntra(input){
  if(!X||players.some(p=>p.input===input))return null;
  // Manete que caiu e voltou com outro número continua com o mesmo jogador.
  const orfao=typeof input==='number'&&players.find(p=>typeof p.input==='number'&&!padState[p.input]);
  if(orfao){orfao.input=input;floatText(orfao.pos.x,2.8,orfao.pos.z,'Jogador '+(orfao.slot+1),orfao.css,'big');return null;}
  if(players.length>=4)return null;
  const slot=[0,1,2,3].find(i=>!players.some(p=>p.slot===i)),guia=pedraVivos()[0]||players[0];
  const p=makePlayer(slot,input,'kael');
  players.push(p);players.sort((a,b)=>a.slot-b.slot);
  pedraVez(p,()=>pedraPrepara(p));pedraVeste(p);grupoLuzes();
  p.pos.copy(guia.pos);p.pos.x+=guia.pos.x>0?-1.4:1.4;p.pos.z+=(slot-1)*1.1*(guia.pos.z>0?-1:1);collide(p.pos,p.r);p.invuln=2;p.maxHp+=X.vida;p.hp=p.maxHp;
  p.alt=chaoY(p.pos.x,p.pos.z);p.mesh.position.set(p.pos.x,p.alt,p.pos.z);
  ringFx(p.pos.x,p.pos.z,p.color,2.4);emit(p.pos.x,.4,p.pos.z,p.color,26,{speed:2,up:3.5,life:.8,size:.4,grav:-1,spread:.8});
  floatText(p.pos.x,2.8,p.pos.z,'Jogador '+(slot+1),p.css,'big');pedraSom('interacao');
  return p;
}
function pedraSai(p){
  if(players.length<2||p===players[0])return;
  players.splice(players.indexOf(p),1);if(P===p)P=players[0];
  p.mesh.userData.limpa?.();scene.remove(p.mesh,p.ring,p.aimRing,p.revRing);
  for(const r of [p.ring,p.aimRing,p.revRing])r.material.dispose();
  p.light.intensity=0;p.light.visible=emTeste;grupoLuzes();
}
const pedraManete=p=>typeof p.input==='number'?padState[p.input]:null;
const pedraTemManete=()=>players.some(pedraManete);
// Passa o jogador 1 do teclado para a primeira manete livre e de volta.
// Sem manete livre, ninguém fica no teclado e mouse: o jogador 1 assume a primeira manete, cada um passa para a seguinte e o último, sem controle, sai.
function pedraTrocaControle(){
  const p=players[0];
  if(p.input!=='kb'){p.input='kb';return true;}
  const livre=Object.keys(padState).map(Number).find(i=>!players.some(q=>q.input===i));
  if(livre!==undefined){p.input=livre;return true;}
  const grupo=players.filter(pedraManete),manetes=grupo.map(q=>q.input);
  if(!grupo.length)return false;
  [p,...grupo].forEach((q,i)=>{if(i<manetes.length)q.input=manetes[i];else pedraSai(q);});
  return true;
}
function pedraArma(p,passo){
  const j=pedraTypes.indexOf(p.weapon.type);
  pedraVez(p,()=>equipWeapon(p,p.weapons[(j+passo+pedraTypes.length)%pedraTypes.length]));
}
function pedraViraPagina(p){const j=pedraTypes.indexOf(p.weapon.type);p.pd.page[j]=(p.pd.page[j]+1)%5;}
function pedraAge(acao){if(acao){pedraSom('interacao');acao.run();}}
// Lido antes dos comandos de combate. Os botões usados aqui não chegam ao golpe do mesmo quadro.
function pedraManetes(){
  if(!X||S.mode!=='play')return;
  for(const k in padState){
    const st=padState[k],p=players.find(q=>q.input===+k),b=st.pressed;
    if(!p){if(b.has(0)||b.has(9)){const n=pedraEntra(+k);if(n){pedraRelembra(n);b.clear();}}continue;}
    if(p.dead)continue;
    if(b.has(14))pedraArma(p,-1);
    if(b.has(15))pedraArma(p,1);
    if(b.has(12)||b.has(4))pedraViraPagina(p);
    const acoes=pedraActions();
    if(!acoes.length)continue;
    if(b.has(13))X.escolha=((X.escolha||0)+1)%acoes.length;
    if(b.has(3)){b.delete(3);pedraAge(acoes[Math.min(X.escolha||0,acoes.length-1)]);return;}
  }
}
