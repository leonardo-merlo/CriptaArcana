/* ---------- segredos da prisão ---------- */
// Cinco selos escondidos em móveis que já fazem parte das salas. Um brilho curto denuncia o lugar depois da luta.
// Juntos, abrem a porta redonda do Cofre.
const pedraSegredos={
  0:{x:-10.6,z:-6.4,alcance:2.8,y:1.4,o:'a mesa do guarda',texto:'“Cinco selos, cinco carcereiros. Nenhum confia no outro.”'},
  2:{x:-10.8,z:-1.2,alcance:2.4,y:.9,o:'o banco riscado',texto:'“Contei os dias até a porta redonda abrir.”'},
  3:{x:8.7,z:-1.5,alcance:1.9,y:.8,o:'as velas',texto:'O selo estava sob a cera. Alguém não gostou.',luta:['osso osso osso + mago']},
  4:{x:12.4,z:-4.6,alcance:2.3,y:1.5,o:'a tina de têmpera',texto:'O metal esfriou com o brasão da Ordem.'},
  5:{x:8.6,z:2.2,alcance:2.4,y:.9,o:'o banco da capela',texto:'“Que a santa guarde o que os homens trancam.”'}
};
const pedraSelos=5;
function pedraSegredoTick(dt){
  const i=X.room,s=pedraSegredos[i];
  if(!X.cleared.has(i)||X.luta)return;
  if(s&&!X.selos.has(i)&&(X.brilho=(X.brilho??1.2)-dt)<=0){
    X.brilho=2.6;emit(s.x,s.y,s.z,0xffe3a0,7,{speed:.5,up:.9,life:.8,size:.42,grav:-.4,spread:.35});
  }
  if(i===7&&X.bencao&&Math.random()<dt*9)emit(rand(-2.6,2.6),rand(1,4),-9.2,0xffd98a,1,{speed:.3,up:.6,life:1.1,size:.4,grav:-.3});
}
const pedraPertoDe=(s,r)=>players.some(p=>!p.dead&&d2(p.pos,s)<r*r);
function pedraGuardaSelo(i,s){
  X.selos.add(i);
  const falta=pedraSelos-X.selos.size,g=pedraFx(s,2,(m,k)=>{
    m.position.y=s.y+1.7*Math.sin(k*Math.PI/2);m.rotation.y=Math.sin(k*7)*.7;m.scale.setScalar(1.9*(k>.85?(1-k)/.15+.001:1));
  });
  // A moeda da sala deitada em pé vira o selo.
  const disco=part(g,G('selo-pedra',()=>{const E=pedraEscultor();E.loft(0xe0a03c,[[0,-.07,0,.42,.42],[0,.07,0,.42,.42]],10);E.loft(0xffd98a,[[0,.07,0,.28,.28],[0,.11,0,.24,.24]],10);E.loft(PC.vinho,[[0,.11,0,.13,.13],[0,.15,0,.05,.05]],5);return E.finish();}),pedraBase.peca);
  disco.rotation.x=Math.PI/2-.5;pedraGlow(g,0xffc45e,2.4);
  pedraSom('lendario',{x:s.x,z:s.z,vol:.7});
  pedraAviso('Selo '+X.selos.size+' de '+pedraSelos,falta?s.texto:'A porta redonda do Cofre espera por você');
}
function pedraSegredoAcoes(i,add){
  const s=pedraSegredos[i];
  if(s&&!X.selos.has(i)&&pedraPertoDe(s,s.alcance))add('H','Examinar '+s.o,()=>{
    if(s.luta)pedraLuta('As velas se apagam','Os mortos cobram o que é deles',s.luta,()=>pedraGuardaSelo(i,s));
    else pedraGuardaSelo(i,s);
  });
  if(i===7&&!X.bencao&&X.selos.size)add('H',X.selos.size<pedraSelos?'Porta redonda · '+X.selos.size+' de '+pedraSelos+' selos':'Abrir a porta redonda',()=>{
    if(X.selos.size<pedraSelos){pedraAviso('A porta não cede','Faltam '+(pedraSelos-X.selos.size)+' selos espalhados pela prisão');return;}
    X.bencao=true;shake(.5);pedraSom('grade',{x:0,z:-9});pedraSom('vitoria');
    ringFx(0,-7,0xffd98a,6,.8);emit(0,2.6,-9,0xffd98a,60,{speed:5,up:4,life:1.3,size:.6,grav:2,spread:2.4});
    pedraOuro(100,0,-6);
    for(const p of players){p.maxHp+=20;p.hp=p.maxHp;}
    X.vida+=20;pedraAviso('Tesouro de Pedra Negra','Vida cheia, +20 de vida máxima, +10% de dano e 100 de ouro');
  });
}
