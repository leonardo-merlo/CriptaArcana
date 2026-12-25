/* ---------- eventos das salas ---------- */
// O que muda a regra de uma sala por alguns instantes ou oferece um risco em troca de recompensa.
// X.feitos guarda o que já aconteceu na partida. X.ev vive só enquanto a sala está aberta.
// Título menor e mais baixo que o da sala, para não cobrir quem entra pelo norte no meio da luta.
function pedraAviso(titulo,sub){banner(titulo,sub);$('#banner').classList.add('evento');}
const pedraEmCampo=()=>enemies.filter(e=>!e.dead);
function pedraCura(n){
  for(const p of players)if(!p.dead&&p.hp<p.maxHp){
    const cura=Math.min(n,p.maxHp-p.hp);p.hp+=cura;
    floatText(p.pos.x,2.7,p.pos.z,'+'+Math.ceil(cura),'#9dffc8');
    emit(p.pos.x,.4,p.pos.z,0x7dffc0,14,{speed:1,up:2.6,life:.7,grav:-1,size:.4,spread:1});
  }
}
function pedraOuro(n,x=0,z=0){
  S.gold+=n;pedraSom('moeda',{x,z});floatText(x,2.4,z,'+'+n+' ouro','#ffd77a');
  emit(x,1,z,0xffc45e,22,{speed:3,up:5,life:.8,grav:9,size:.4,spread:.8});
}
// Luta fora das ondas da sala. Enquanto dura, as passagens ficam fechadas.
function pedraLuta(titulo,sub,ondas,fim){
  X.luta={ondas:ondas.slice(),fim};X.wait=.8;pedraAviso(titulo,sub);pedraSom('grade',{x:0,z:-9});
}
function pedraLutaTick(dt){
  if(enemies.length||(X.wait-=dt)>0)return;
  const onda=X.luta.ondas.shift();
  if(onda){pedraOnda(onda);return;}
  const {fim}=X.luta;X.luta=null;
  for(const p of players)if(p.dead)revive(p,.35);
  pedraCura(pedraNivel().cura);fim();
}

function pedraEventoEntra(i){
  X.ev=null;X.luta=null;
  if(i===1&&X.cleared.has(1)&&X.cleared.size>=5&&!X.feitos.has('ronda')){
    X.feitos.add('ronda');
    pedraLuta('Ronda na ponte','A Ordem procura quem abriu as celas',
      [pedraEscolhe(pedraDado(X.semente,'ronda'),['pr_guarda pr_besteiro + pr_guarda','preso osso + pr_besteiro osso'])],()=>pedraOuro(15,0,-3));
  }
  if(i===6&&X.relics.has(2)&&!X.feitos.has('batida')){
    X.feitos.add('batida');
    pedraLuta('Batida da Ordem','Defenda a banca do contrabandista',['pr_guarda pr_besteiro + pr_guarda','carrasco + pr_besteiro'],()=>{
      pedraOuro(20,2,-4);pedraCura(45);pedraAviso('Banca salva','O contrabandista oferece um frasco e 20 de ouro');
    });
  }
}
// Chamado depois que a onda n da sala, contada a partir de 1, entra em campo.
function pedraEventoOnda(i,n,novos){
  if(i===0&&n===3){
    const e=novos[0],luz=pedraGlow(e.mesh,0xffb84a,2.6,0,e.T.h+.6,0);
    X.ev={tipo:'vigia',e,luz,falta:14};
    pedraAviso('O vigia vai dar o alarme','Derrube o arqueiro marcado antes que o tempo acabe');
  }
  if(i===3&&n===3){
    const g=pedraJoint(X.decor,0,0,0);
    X.ev={tipo:'selos',vez:0,prox:4,selos:[[-10.9,-1.6],[10.9,-1.6],[pedraDado(X.semente,'tumulo')()<.5?-10.4:10.4,4.6]].map(([x,z])=>{
      const luz=pedraGlow(g,0x5dffb0,3.4,x,1.9,z),anel=part(g,ringGeo(),fadeMat(0x8dffca,.8),x-Math.sign(x)*1.9,.06,z);
      anel.scale.setScalar(.01);
      return {x,z,luz,anel,k:0,fechado:false};
    })};
    pedraAviso('Os túmulos se abrem','Fique ao lado de cada luz verde até selar o túmulo');
  }
  if(i===8&&n===4){
    const alvo=novos.find(e=>e.type==='carrasco'),g=pedraJoint(X.decor,0,0,0);
    X.ev={tipo:'pacto',alvo,elos:novos.filter(e=>e.type==='mago').map(e=>{
      const fio=part(g,G('pedra-elo-pacto',()=>new THREE.CylinderGeometry(1,1,1,6,1,true)),fadeMat(0xb77bff,.7),0,0,0);
      fio.material.blending=THREE.AdditiveBlending;return {e,fio};
    })};
    pedraAviso('Sentença protegida','O Executor não se fere enquanto um Necromante sustentar o elo');
  }
}
const pedraEventoPrende=()=>X.ev?.tipo==='selos';
const pedraElo=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(0,1,0)];
function pedraEventoTick(dt){
  const v=X.ev;
  if(!v)return;
  if(v.tipo==='vigia'){
    if(v.e.dead){X.ev=null;v.luz.removeFromParent();pedraOuro(10,v.e.pos.x,v.e.pos.z);pedraCura(12);pedraAviso('Alarme calado','+10 ouro e um pouco de vida');return;}
    v.luz.scale.setScalar(2.4+.7*Math.sin(S.clock*(6+14-v.falta)));
    if((v.falta-=dt)<=0){X.ev=null;v.luz.removeFromParent();pedraAviso('Alarme','Reforços a caminho');pedraReforco(['osso','pr_guarda']);}
  }else if(v.tipo==='selos'){
    for(const s of v.selos){
      if(s.fechado)continue;
      const perto=players.some(p=>!p.dead&&d2(p.pos,s)<2.9*2.9);
      s.k=clamp(s.k+(perto?dt/1.6:-dt*.4),0,1);
      s.anel.scale.setScalar(Math.max(.01,s.k*1.1));
      s.luz.scale.setScalar(3.1+.4*Math.sin(S.clock*3+s.x)-1.6*s.k);
      if(perto&&Math.random()<dt*14)emit(s.x,1.4,s.z,0x8dffca,1,{speed:.8,up:1.6,life:.6,size:.4,grav:-1,spread:1.2});
      if(s.k===1){
        s.fechado=true;s.anel.visible=s.luz.visible=false;pedraSom('gelo-quebra',s);ringFx(s.x,s.z,0x8dffca,3,.45);shake(.15);
        emit(s.x,1.3,s.z,0x8dffca,26,{speed:3,up:3,life:.7,size:.5,grav:3,spread:1});
      }
    }
    const abertos=v.selos.filter(s=>!s.fechado);
    if(!abertos.length){X.ev=null;X.wait=1.2;pedraCura(20);pedraAviso('Túmulos selados','Falta quem os abriu');return;}
    if((v.prox-=dt)<=0){
      v.prox=5;
      if(pedraEmCampo().length<4){const s=abertos[v.vez++%abertos.length];spawnEnemy('osso',s.x-Math.sign(s.x)*2.2,s.z);pedraSom('invocacao',{x:s.x,z:s.z,vol:.6});}
    }
  }else if(v.tipo==='pacto'){
    v.elos=v.elos.filter(({e,fio})=>{if(e.dead){fio.removeFromParent();fio.material.dispose();}return !e.dead;});
    if(!v.elos.length||v.alvo.dead){
      for(const {fio} of v.elos){fio.removeFromParent();fio.material.dispose();}
      X.ev=null;if(!v.alvo.dead){v.alvo.inv=0;pedraAviso('Elo rompido','O Executor está vulnerável');pedraSom('couraca-quebra',{x:v.alvo.pos.x,z:v.alvo.pos.z});}
      return;
    }
    v.alvo.inv=.2;
    const [a,b,cima]=pedraElo;
    for(const {e,fio} of v.elos){
      a.set(e.pos.x,1.6,e.pos.z);b.set(v.alvo.pos.x,2,v.alvo.pos.z);
      fio.position.lerpVectors(a,b,.5);b.sub(a);const l=b.length()||1;
      fio.quaternion.setFromUnitVectors(cima,b.multiplyScalar(1/l));
      const r=.07+.025*Math.sin(S.clock*9);fio.scale.set(r,l,r);
    }
  }
}
function pedraObjetivo(){
  if(ctFrase())return ctFrase();
  if(acampamento)return acaObjetivo();
  const v=X.ev;
  if(v?.tipo==='vigia')return 'Derrube o vigia · '+Math.ceil(v.falta)+' s';
  if(v?.tipo==='selos')return 'Sele os túmulos · '+v.selos.filter(s=>s.fechado).length+' de '+v.selos.length;
  if(v?.tipo==='pacto')return 'Rompa o elo · '+v.elos.length+(v.elos.length>1?' Necromantes':' Necromante');
  return X.luta?'Passagens fechadas':'';
}
// Cofre: cada baú rende mais e chama uma guarda maior.
const pedraBaus=[[['pr_guarda pr_besteiro'],20],[['preso osso + mago'],35],[['carrasco pr_besteiro + pr_guarda'],60]];
function pedraTempera(){
  const custo=30*(X.tempera+1);
  if(S.gold<custo){pedraAviso('Ouro insuficiente','A ferreira cobra '+custo+' de ouro');return;}
  S.gold-=custo;X.tempera++;pedraSom('moeda');pedraSom('machado-impacto',{x:9.7,z:-6.5,vol:.6});
  for(const p of players){const t=p.weapon.type,m=p.pd.tempera??={};m[t]=(m[t]||0)+1;ringFx(p.pos.x,p.pos.z,0xffa24a,1.6,.5);
    emit(p.pos.x,1.2,p.pos.z,0xffb04a,20,{speed:3,up:3,life:.6,size:.4,grav:7});}
  pedraAviso('Arma temperada','A arma na mão causa 12% mais dano');
}
function pedraEventoAcoes(i,add){
  if(i===2&&!X.feitos.has('cela'))add('G','Abrir a cela do baú · Corrompidos',()=>{
    X.feitos.add('cela');
    pedraLuta('A cela se abre','O baú tem donos',['preso preso','preso osso osso + preso'],()=>{pedraOuro(35,8,-8);pedraCura(30);pedraAviso('O baú é seu','+35 ouro');});
  });
  if(i===4&&X.saved&&X.tempera<2)add('T','Temperar a arma · '+30*(X.tempera+1)+' ouro',pedraTempera);
  if(i===5&&!X.feitos.has('provacao'))add('G','Aceitar a provação da santa',()=>{
    X.feitos.add('provacao');
    pedraLuta('Provação','Vença três ondas para ter mais vida',['osso osso preso','pr_guarda pr_guarda + pr_besteiro','mago preso + osso osso'],()=>{
      for(const p of players){p.maxHp+=20;p.hp=Math.min(p.maxHp,p.hp+20);}
      X.vida+=20;pedraSom('fonte',{x:0,z:0});ringFx(0,0,0x70fadc,5);pedraAviso('Bênção da santa','+20 de vida máxima');
    });
  });
  if(i===6){
    const custo=15+5*X.frascos;
    add('G','Frasco de cura · '+custo+' ouro',()=>{
      if(!players.some(p=>!p.dead&&p.hp<p.maxHp)){pedraAviso('Vida cheia','Guarde o ouro');return;}
      if(S.gold<custo){pedraAviso('Ouro insuficiente','O frasco custa '+custo+' de ouro');return;}
      S.gold-=custo;X.frascos++;pedraSom('moeda');pedraCura(45);
    });
  }
  if(i===7&&X.baus<pedraBaus.length){
    const [ondas,ouro]=pedraBaus[X.baus];
    add('G','Forçar '+(X.baus?'outro':'um')+' baú · '+ouro+' ouro e alarme',()=>{
      X.baus++;pedraLuta('Alarme do cofre','A guarda desce para conferir',ondas,()=>pedraOuro(ouro,0,-4));
    });
  }
}
// Ganhos da partida sobre o golpe da arma.
const pedraGanho=p=>(1+.12*(p.pd?.tempera?.[p.weapon.type]||0))*(X.bencao?1.1:1);
