const pedraTypes=['sword','dagger','cajado'];
const pedraNames=['Crescente Esmeralda','Muralha dos Antigos','Retaliação','Investida do Leão','Julgamento Celestial',
  'Dança das Lâminas','Passo Sombrio','Exército de Sombras','Marca da Morte','Tempestade Carmesim',
  'Tempestade Arcana','Prisão Glacial','Meteoro Infernal','Singularidade','Dragão Astral'];
const pedraRelics=['Lamento do Carcereiro','Coração do Inverno','Pacto da Viúva','Último Juramento','Sino da Alvorada'];
const pedraSlots=['q','e','r'];
const pedraCooldown=[4,8,6,6,12,5,5,12,7,10,8,9,10,10,13];
const arcaneCost=[26,23,32,28,38];
// Primeiro poder de cada arma. Os números 15 a 19 são dos lendários.
const pedraPrimeiro=i=>(i>2?i+1:i)*5;
function pedraIndex(p,k){
  const i=pedraTypes.indexOf(p.weapon.type);
  return pedraPrimeiro(i)+(p.pd.page[i]+pedraSlots.indexOf(k))%5;
}
function pedraHit(p,e,projectile){
  if(!projectile&&X.relics.has(0)&&p.weapon.type==='sword'&&p.cut?.heavy)e.st.stun=.85;
  if(X.relics.has(1)&&projectile){
    const t=e.pos.clone();ringFx(t.x,t.z,0x83ccff,2.8);
    const g=pedraFx(t,1.7,(m,k)=>{
      for(const o of enemies)if(d2(t,o.pos)<8)o.st.chill=.36;
      m.children[0].material.opacity=.28*(1-k);
    });
    const floor=arcRibbon(g,2.8,2.8,TAU,0x6fc6ff,.28);floor.position.y=.1;
  }
  if(!projectile&&X.relics.has(2)&&p.weapon.type==='dagger'&&p.combo===0){
    const g=pedraFx(p.pos,.36,(m,k)=>{
      if(k===1&&!e.dead){hurtEnemy(e,15);burstStone(e.pos,0xc177ff,.8);}
    });
    spiritDouble(g);g.rotation.y=p.face;g.position.x+=1;
  }
}
function pedraCast(p,slot){
  if(p.windup||X.lock>S.time)return;
  if(armasNovas.TIPOS.includes(p.weapon.type))return armaNovaUsa(p,slot);
  if(slot==='basic'&&(p.slice||p.cut))return;
  const [dx,dz]=aimDir(),group=pedraTypes.indexOf(p.weapon.type);
  const id=slot==='basic'?-1:pedraIndex(p,slot);
  if(id>=0&&X.ready[id]>S.time)return;
  const t=clampAim(group===2?8.5:7);
  let target;
  if(id===5&&!nearestEnemy(p.pos.x,p.pos.z,5.7))return;
  if(id===6||id===8){
    target=nearestEnemy(t.x,t.z,3.8)||nearestEnemy(p.pos.x,p.pos.z,6.8);
    if(!target||d2(target.pos,p.pos)>49)return;
  }
  if(group===2){
    const cost=id<0?5:arcaneCost[id-10];
    if(p.mana<cost){
      if(p.lockT<=0){floatText(p.pos.x,2.4,p.pos.z,'Mana insuficiente','#d8b9ff');p.lockT=1.15;}
      return;
    }
    const duration=id<0?.23:id===12||id===14?.63:.4;
    p.windup={duration,left:duration,id,dx,dz,t,cost};p.solta=null;
    pedraSom('cajado-carga',{x:p.pos.x,z:p.pos.z,tom:id<0?1:.78});
  }else if(id<0){
    if(!group)startTravelerCut(p);
    else{
      p.combo=(p.combo+1)%3;
      p.slice={side:p.combo===2?-1:1,double:p.combo===0,age:0,duration:basicCd(p)};
    }
    p.cd.basic=p.cut?.duration||basicCd(p);
  }else{
    if(p.cut)cancelTravelerCut(p);
    p.slice=null;
    p.gesture={id,at:S.time,until:S.time+pedraGestos[id].dur};
    X.ready[id]=S.time+pedraCooldown[id];X.lock=S.time+.42;
    if(group===0)pedraSwordPower(p,id,dx,dz,t);
    else pedraKnifePower(p,id,t,target);
    pedraSom('poder-'+id,{x:p.pos.x,z:p.pos.z});
  }
}
function finishMagic(p,w){
  const {dx,dz,id,t,cost}=w;
  p.mana-=cost;p.regen=S.time+(id<0?.25:.75);p.punch=.14;
  p.solta={id,at:S.time,chave:w};
  if(id<0){
    const W=weaponOf(p), speed=15;
    shoot({x:p.pos.x,z:p.pos.z,dx,dz,speed,dmg:W.dmg,life:W.reach/speed,
      weaponCrit:W,size:.19,color:0x559fff,trail:0x6bdcff,pl:p,basic:true});
    pedraSafira(p,projs.at(-1),dx,dz);
    p.cd.basic=W.cd-w.duration;
  }else{
    X.ready[id]=S.time+pedraCooldown[id];X.lock=S.time+.39;
    pedraMagic(p,id,t,dx,dz);
    if(X.relics.has(4)&&id===10)pedraFx(t,1.42,(m,k)=>{
      if(k===1){pedraSom('espada-celeste',{x:t.x,z:t.z,vol:.7,tom:1.4});burstStone(t,0x66cbff,3.5);aoe(t.x,t.z,3.5,17);}
    });
  }
  pedraSom(id<0?'cajado-disparo':'poder-'+id,{x:p.pos.x,z:p.pos.z});
}
// A safira nasce no cristal e desce para a linha de colisão. O alcance continua o da arma.
function pedraSafira(p,shot,dx,dz){
  const m=shot.m,face=Math.atan2(dx,dz),c=Math.cos(face),s=Math.sin(face);
  m.geometry=G('safiraVazia',()=>new THREE.BufferGeometry());m.scale.setScalar(1);m.rotation.y=face;
  const body=pedraJoint(m,0,0,0);
  pedraPart(body,'gem',0x3f8cff,0,0,0,.21,.21,.56,0,true);
  pedraPart(body,'gem',0xe4fbff,0,.05,.08,.12,.12,.42,0,true);
  pedraPart(body,'gem',0x7fd0ff,0,0,-.5,.075,.075,.85,0,true);
  for(const o of body.children)o.castShadow=false;
  const gear=p.mesh.userData.gear,from=gear.crystal.getWorldPosition(new THREE.Vector3());
  const ox=from.x-p.pos.x,oz=from.z-p.pos.z;
  body.position.set(c*ox-s*oz,from.y-1,s*ox+c*oz);
  const start=body.position.clone();
  pedraFx(p.pos,.13,(g,k)=>{
    body.position.copy(start).multiplyScalar((1-k)**2);body.scale.setScalar(.45+.55*k);
    body.rotation.x=.9*(1-k)*Math.min(1,start.y);
  });
  emit(from.x,from.y,from.z,0x8fdcff,12,{speed:3.4,up:1.6,life:.22,size:.36,grav:0});
  flashAt(from.x,from.z,0x4aa4ff,9);
  shot.onEnd=o=>{
    pedraSom('safira-impacto',{x:o.x,z:o.z});
    emit(o.x,1,o.z,0xbfeaff,10,{speed:4.2,up:2.2,life:.26,size:.34,grav:4});
    flashAt(o.x,o.z,0x4aa4ff,16);
  };
}
function pedraPowerTick(dt){
  for(const p of players)if(!p.dead)pedraVez(p,()=>pedraGolpes(p,dt));
  pedraFxTick(dt);
}
function pedraGolpes(p,dt){
  pedraElenco.tick(p,dt);armaNovaTick(p,dt);
  if(S.time>p.regen&&!p.windup)p.mana=Math.min(100,p.mana+dt*14);
  if(p.shielding||p.dash){p.windup=p.slice=p.solta=null;if(p.dash)p.gesture=null;}
  if(p.windup&&(p.windup.left-=dt)<=0){finishMagic(p,p.windup);p.windup=null;}
  const s=p.slice;
  if(s){
    s.age+=dt;
    if(!s.voiced&&s.age>=s.duration*.2){
      s.voiced=true;pedraSom('adaga',{x:p.pos.x,z:p.pos.z,tom:s.double?.84:s.side>0?1:1.1});
    }
    if(!s.hit&&s.age>=s.duration*.42){
      s.hit=true;
      const w=weaponOf(p);
      meleeWeapon(w.reach,.99,()=>w.dmg*(s.double?1.55:1),{knock:.17});
      if(X.copies>S.time)for(const sign of [-1,1]){
        const x=p.pos.x+Math.cos(p.face)*sign*1.55,z=p.pos.z-Math.sin(p.face)*sign*1.55;
        bladeTrace({pos:{x,z},face:p.face},sign,0x974aff,1.65);
        aoe(x,z,1.73,4);
      }
    }
    if(s.age>=s.duration)p.slice=null;
  }
}
