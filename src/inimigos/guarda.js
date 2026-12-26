// Prévia de Pedra Negra. A IA continua responsável por alvos, tempos e dano.
function guardBlock(e){
  if(!e.mesh.userData.orderPose || !(e.prShT>0)) return false;
  e.blockPulse=.17;
  if(expedicao)pedraSom('bloqueio',{x:e.pos.x,z:e.pos.z,vol:.6,tom:1.25});
  emit(e.pos.x+Math.sin(e.face)*.62,1.22,e.pos.z+Math.cos(e.face)*.62,
    0xffca61,6,{speed:3,life:.16,size:.25});
  return true;
}

// Firma a base depois da marcha: baixa o quadril e afasta os pés. passo e recuo em metros.
function orderStance(root,baixa,passo,recuo,abre=0,frente=0){
  const legs=root.userData.gait?.legs;
  if(!legs)return;
  const ativo=Math.abs(baixa)+Math.abs(passo)+Math.abs(recuo)+Math.abs(abre)>.004;
  if(!ativo){
    if(root.userData.base)for(const leg of legs)for(const {mesh} of leg.trim)mesh.quaternion.identity();
    root.userData.base=false;return;
  }
  root.userData.base=true;
  const hip=orderV[0],foot=orderV[1],pole=orderV[2],toe=orderV[3];
  for(const leg of legs){
    const s=Math.sign(leg.hip.x),boot=leg.trim.find(i=>!i.knee);
    hip.copy(leg.hip);hip.y-=baixa;hip.z+=frente;
    foot.copy(boot.mesh.position).add(leg.foot).sub(boot.rest);
    // O pé do escudo e do arco fica do lado -x.
    foot.z+=s<0?passo:-recuo;foot.x+=s*abre;
    quedaPerna(leg,hip,foot,pole.set(s*.22,0,1),toe.set(s*(.12+abre),0,1));
  }
}
const orderV=[...Array(4)].map(()=>new THREE.Vector3());

// As versões 2 (docs/referencias/*-v2.png) têm a perna esculpida, com muito mais pontos.
const orderNovo=model=>model.getObjectByName('leg').geometry.attributes.position.count>300;

function orderBody(model){
  const root=model.clone();
  // Uma única cor de reação por inimigo, sem duplicar a geometria.
  const metal=prisonFinish(model===guardModel ? .45 : .72);
  root.addEventListener('removed',()=>metal.dispose());
  root.traverse(m=>{
    if(m.isMesh){ m.material=metal; m.castShadow=true; }
  });
  bindOrderLegs(root);
  // Nos modelos novos a canela é mais fina que a coxa e fica dentro da bota.
  if(orderNovo(model)){
    root.userData.gait=makeGait(root);
    for(const {shin} of root.userData.gait.legs)shin.scale.x=shin.scale.z=.66;
  }
  return root;
}
function buildOrderGuard(){
  const root=orderBody(guardModel), part=name=>root.getObjectByName(name);
  const chest=new THREE.Group(), helmet=part('helm');
  const arm=part('swordArm'), elbow=part('swordHand'), sword=part('cleaver');
  const left=part('shieldArm'), wrist=part('shieldHand'), shield=part('shield');
  chest.position.y=.86;
  root.add(chest);
  for(const m of [part('cuirass'),helmet,arm,left]) chest.attach(m);
  arm.attach(elbow); elbow.attach(sword);
  left.attach(wrist); wrist.attach(shield);

  const smooth=THREE.MathUtils.smoothstep;
  let guard=0, pace=0, distance=0, wasWinding=false, heavy=false, recovery=0, daze=0, broken=0, brace=0;
  root.userData.reage=true;
  root.userData.orderPose=(e,dt)=>{
    const blend=1-Math.exp(-16*dt);
    pace+=((e.walk!==distance ? 1 : 0)-pace)*blend;
    distance=e.walk;
    const step=Math.sin(distance*3.6)*pace, sink=Math.abs(Math.cos(distance*3.6))*pace;
    const stunned=e.st.stun>0;
    if(stunned && daze<.02) broken=guard>.3 || e.blockPulse>0 ? .42 : .24;
    broken=Math.max(0,broken-dt);
    daze+=((stunned ? 1 : 0)-daze)*(1-Math.exp(-(stunned ? 13 : 6)*dt));
    if(daze<.004) daze=0;
    // O escudo chega à frente antes da primeira faísca e baixa mais devagar.
    const raised=!stunned && e.inv>0 && e.prShT>0;
    guard+=((raised ? 1 : 0)-guard)*(1-Math.exp(-(raised ? 34 : 12)*dt));
    const block=(e.blockPulse||0)/.17;
    e.blockPulse=Math.max(0,(e.blockPulse||0)-dt);
    e.recoil=Math.max(0,(e.recoil||0)-dt);
    const hit=smooth(e.recoil,0,.23), [hx,hz]=hitLocal(e);

    // O golpe comum usa a contagem regressiva. A sequência usa o aviso de cada setor.
    const tech=e.technique, stage=tech?.stages[tech.index];
    if(e.wind>0) heavy=!!e.heavySwing;
    if(wasWinding && e.wind<=0) recovery=.32;
    wasWinding=e.wind>0;
    const winding=stage ? tech.elapsed/stage.warn : e.wind>0 ? 1-e.wind/(heavy ? .85 : e.T.wind) : 0;
    const after=stage ? Math.max(0,tech.elapsed-stage.warn) : .32-recovery;
    const side=stage ? (tech.index ? 1 : -1) : 1;
    const overhead=!tech && heavy;
    const awake=1-daze;
    const load=smooth(winding,0,.7)*(1-smooth(winding,.76,1))*awake;
    const strike=((stage || e.wind>0) ? smooth(winding,.77,1)*(1-smooth(after,.055,.24))
      : 1-smooth(after,.055,.32))*awake;
    recovery=Math.max(0,recovery-dt*tempoNow());
    const over=overhead ? load : 0;
    const twist=side*(load-.84*strike);
    const breath=Math.sin(S.clock*2.3+e.wob), sway=Math.sin(S.clock*3.1+e.wob), nod=Math.cos(S.clock*2.2+e.wob);
    // Base: recua o pé da espada ao carregar e joga o peso no pé do escudo ao bater.
    brace+=((e.wind>0 || (stage && !tech.recover) || recovery>.08 ? 1 : 0)-brace)*(1-Math.exp(-13*dt));
    if(brace<.004) brace=0;
    const firm=Math.max(brace,guard*.8);
    const drop=.05*brace+.05*load+.13*strike+.085*guard+.03*block+.15*daze+.035*sway*daze+.06*hit+.026*sink;
    const lean=.17*strike-.1*load-.05*over;
    orderStance(root,drop,.2*firm*awake+.1*strike,.24*firm*awake+.05*daze,.06*firm+.09*daze,.6*lean);
    chest.position.set(.045*twist+.07*sway*daze+.15*hx*hit,.86+.015*breath-drop+.02*over,
      lean+.15*hz*hit-.05*block+.04*daze);
    chest.rotation.set(.09+.27*strike-.17*over+.42*hz*hit+.12*guard+.34*daze+.07*nod*daze-.1*block-.38*broken,
      .14+.62*twist-.32*guard*awake+.09*step-.25*hx*hit,-.42*hx*hit-.09*step+.12*sway*daze);
    helmet.rotation.set(-.12*strike-.3*hz*hit+.3*daze+.14*nod*daze+.1*over-.05*guard,
      -chest.rotation.y*.72+.2*sway*daze,.26*hx*hit+.26*sway*daze);
    arm.rotation.set(-.23-.92*strike-(overhead ? 1.85 : .48)*load+.19*step+.2*daze,
      .63*twist,.25+.42*load+.35*hit+.1*daze+.5*broken,'YXZ');
    elbow.rotation.x=-.92+.64*strike-.21*load+.66*daze;
    sword.rotation.set(2.12+.91*strike-.45*load+.34*daze,.23,(-.64+.81*strike-.69*twist)*(1-.6*daze));
    left.rotation.set((-.12-1.02*guard-.17*step)*awake+.12*daze,.87*guard*awake,(-.43+.45*guard-.26*strike)-.1*daze-1.5*broken-.2*hit,'YXZ');
    wrist.rotation.x=-.91+.29*guard+.62*daze;
    shield.rotation.set(-left.rotation.x-wrist.rotation.x+.29*block+.24*daze,-.42-.21*guard+.2*daze,.12*hit);
    shield.position.z=.142-.125*block;
    shield.scale.setScalar(.87);
  };

  // Derrota: o joelho cede, a borda do escudo bate, o ombro assenta de lado, o elmo chega por último.
  const nuvens={}, cuirass=part('cuirass');
  const cloud=name=>nuvens[name]??=[
    ...quedaPontos(cuirass.geometry,name,(x,y)=>name==='quadril' ? y<1 : y>1.08),
    ...(name==='ombro' ? [arm,left].flatMap(a=>quedaPontos(a.geometry,'ombreira',(x,y)=>y>-.24)
      .map(p=>p.clone().add(quedaV[7].copy(a.position).setY(a.position.y+.86)).setZ(p.z+a.position.z))) : [])];
  const target=new THREE.Vector3(), pole=new THREE.Vector3(), flat=new THREE.Quaternion(), spot=new THREE.Vector3();
  root.userData.apoios=()=>['quadril','ombro'].forEach(cloud);
  root.userData.quedaDur=1;
  root.userData.queda=quedaHumana(root,{tronco:chest,origem:[0,.86,0],pelve:[0,.86,0],nuvem:cloud,cabeca:helmet,dura:true,
    tempos:[.05,.34,.67,.8],vira:.95,ceu:[.38,.72],
    depois(e,t,q,m){
      const {h,solo,P:hips}=m, fall=smooth(t,.3,.58), reach=smooth(t,.04,.26);
      const shoulder=a=>quedaV[6].copy(a.position).applyQuaternion(chest.quaternion).add(chest.position);
      if(!m.armas){
        // Planejar no piso onde escudo e espada param, sem atravessar parede ou borda.
        const x=quedaV[5].set(1,0,0).applyQuaternion(m.qf);
        const l=solo.clone().multiplyScalar(1.1).addScaledVector(x,-1).setY(0);l.addScaledVector(h,-l.dot(h)).normalize();
        const r=q.lado>0&&x.y<-.3 ? h.clone().multiplyScalar(.9).addScaledVector(solo,.5)
          : x.clone().setY(0).addScaledVector(solo,-.35).addScaledVector(h,-.1);
        r.normalize();
        m.armas={l,r};
        if(q.ajoelha){
          m.escudo=new THREE.Vector3(-.5,.62,.52);m.giroE=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.3,-.2,.1));
          m.espada=new THREE.Vector3(.55,.1,.35);
        }else{
          m.escudo=m.pf.clone().addScaledVector(h,.42).addScaledVector(l,.62).setY(.24);
          m.giroE=new THREE.Quaternion();
          const cima=new THREE.Vector3(0,.975,0).addScaledVector(l,.22),y=h.clone().multiplyScalar(-1).addScaledVector(l,.35);
          quedaBase(m.giroE,y,cima);
          m.espada=m.pf.clone().addScaledVector(h,q.lado>0&&x.y<-.3 ? 1.1 : .3).addScaledVector(r,.62).setY(.1);
        }
        q.cabe(m.escudo);q.cabe(m.espada);
        // A lâmina aponta para o lado livre mais próximo do gesto.
        let melhor=null;
        for(const g of [-.5,.5,-1.1,1.1,-1.8,1.8,2.6]){
          const d=h.clone().multiplyScalar(-1).applyAxisAngle(quedaUp,g*(x.z>0?1:-1));
          const ponta=m.espada.clone().addScaledVector(d,1.45);
          const perto=Math.hypot(ponta.x-m.pf.x,ponta.z-m.pf.z)<.9;
          if(!perto&&q.livre(ponta.x/ponta.length(),ponta.z/ponta.length(),ponta.length())){melhor=d;break;}
          melhor??=d;
        }
        m.giroS=quedaBase(new THREE.Quaternion(),melhor,quedaUp);
      }
      // Braço do escudo abre na perda de apoio e acompanha a borda até o piso.
      target.copy(shoulder(left)).add(spot.set(-.42,-.46,.12));
      target.lerp(spot.copy(m.escudo).setY(.13),fall);
      quedaBraco(q,left,wrist,.403,.364,target,pole.set(-.4,.5,-.7),reach);
      quedaSolta(q,root,shield,m.escudo,m.giroE,q.ajoelha ? smooth(t,.1,.5) : smooth(t,.2,.56),0,q.ajoelha ? 0 : smooth(t,.4,.56));
      // A mão solta o punho e a espada chega antes dela.
      target.copy(shoulder(arm)).add(spot.set(.34,-.48,.2));
      target.lerp(spot.copy(m.espada).addScaledVector(m.armas.r,-.14).setY(.13),smooth(t,.36,.68));
      quedaBraco(q,arm,elbow,.403,.364,target,pole.set(.4,.5,-.6),reach);
      const slip=smooth(t,.26,.54);
      flat.copy(m.giroS).multiply(quedaQ[4].setFromAxisAngle(quedaUp,0));
      spot.copy(m.espada).addScaledVector(m.armas.r,.1*smooth(t,.54,.82));
      quedaSolta(q,root,sword,spot,flat,slip,.1*Math.sin(Math.PI*slip),smooth(t,.46,.56));

      if(t>.2){
        for(const leg of root.userData.gait.legs)if(Math.sign(leg.hip.x)===q.lado)q.toca('joelho',leg.trim.filter(i=>i.knee).map(i=>i.mesh),'queda-metal',.6,.45);
        q.toca('escudo',shield,'queda-metal',.5,.7);
      }
      if(t>.42)q.toca('espada',sword,'queda-metal',.25,.5);
      if(t>.45&&!q.ajoelha)q.toca('ombro',cuirass,'queda-pesada',1.5);
      if(t>.6&&!q.ajoelha)q.toca('elmo',helmet,'queda-metal',.4,.6);
    }});
  return root;
}
