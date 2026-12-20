// Prévia de Pedra Negra. A IA continua responsável por alvos, tempos e dano.
function guardBlock(e){
  if(!e.mesh.userData.orderPose || !(e.prShT>0)) return false;
  e.blockPulse=.17;
  emit(e.pos.x+Math.sin(e.face)*.62,1.22,e.pos.z+Math.cos(e.face)*.62,
    0xffca61,6,{speed:3,life:.16,size:.25});
  return true;
}

function orderBody(model){
  const root=model.clone();
  // Uma única cor de reação por inimigo, sem duplicar a geometria.
  const metal=prisonFinish(model===guardModel ? .45 : .72);
  root.addEventListener('removed',()=>metal.dispose());
  root.traverse(m=>{
    if(m.isMesh){ m.material=metal; m.castShadow=true; }
  });
  bindOrderLegs(root);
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
  let guard=0, pace=0, distance=0, wasWinding=false, heavy=false, recovery=0;
  root.userData.orderPose=(e,dt)=>{
    const blend=1-Math.exp(-16*dt);
    pace+=((e.walk!==distance ? 1 : 0)-pace)*blend;
    distance=e.walk;
    const step=Math.sin(distance*3.6)*pace;
    guard+=((e.inv>0 && e.prShT>0 ? 1 : 0)-guard)*blend;
    const block=(e.blockPulse||0)/.17;
    e.blockPulse=Math.max(0,(e.blockPulse||0)-dt);
    e.recoil=Math.max(0,(e.recoil||0)-dt);
    const hit=smooth(e.recoil,0,.32);

    // O golpe comum usa a contagem regressiva. A sequência usa o aviso de cada setor.
    const tech=e.technique, stage=tech?.stages[tech.index];
    if(e.wind>0) heavy=!!e.heavySwing;
    if(wasWinding && e.wind<=0) recovery=.32;
    wasWinding=e.wind>0;
    const winding=stage ? tech.elapsed/stage.warn : e.wind>0 ? 1-e.wind/(heavy ? .85 : e.T.wind) : 0;
    const after=stage ? Math.max(0,tech.elapsed-stage.warn) : .32-recovery;
    const side=stage ? (tech.index ? 1 : -1) : 1;
    const overhead=!tech && heavy;
    const load=smooth(winding,0,.7)*(1-smooth(winding,.76,1));
    const strike=(stage || e.wind>0) ? smooth(winding,.77,1)*(1-smooth(after,.055,.24))
      : 1-smooth(after,.055,.32);
    recovery=Math.max(0,recovery-dt*tempoNow());
    const twist=side*(load-.84*strike);
    const breath=Math.sin(S.clock*2.3+e.wob);
    chest.position.set(.045*twist,.86+.04*Math.abs(step)+.015*breath-.09*strike-.07*hit,
      .19*strike-.09*load-.17*hit);
    chest.rotation.set(.09+.27*strike-.46*hit+.09*guard,.14+.62*twist-.32*guard+.09*step,.23*hit-.09*step);
    helmet.rotation.set(-.12*strike+.25*hit,-chest.rotation.y*.72,0);
    arm.rotation.set(-.23-.92*strike-(overhead ? 1.85 : .48)*load+.19*step,
      .63*twist,.25+.42*load+.35*hit,'YXZ');
    elbow.rotation.x=-.92+.64*strike-.21*load;
    sword.rotation.set(2.12+.91*strike-.45*load,.23,-.64+.81*strike-.69*twist);
    left.rotation.set(-.12-1.02*guard-.17*step,.87*guard,-.43+.45*guard-.26*strike,'YXZ');
    wrist.rotation.x=-.91+.29*guard;
    shield.rotation.set(-left.rotation.x-wrist.rotation.x+.29*block,-.42-.21*guard,.12*hit);
    shield.position.z=.142-.125*block;
    shield.scale.setScalar(.87);
  };
  return root;
}
