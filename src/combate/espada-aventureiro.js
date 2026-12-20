// A espada da prévia usa o relógio da partida e o intervalo normal da arma.
function startTravelerCut(pl) {
  const step=S.clock<pl.chainUntil ? pl.nextSlash : 1;
  const heavy=step===3;
  const duration=basicCd(pl)*(heavy ? 1.5 : 1);
  pl.cut={step,heavy,side:step===2 ? -1 : 1,time:0,duration,
    impact:heavy ? .44 : .32,contact:false,hold:0};
  pl.nextSlash=heavy ? 1 : step+1;
  pl.chainUntil=S.clock+duration+.4;
}

function cancelTravelerCut(pl) {
  pl.chainUntil=0;
  pl.cut=null;
  pl.mesh.userData.trail.visible=false;
}

function advanceTravelerCut(pl,dt) {
  const cut=pl.cut;
  if(pl.dash || pl.leap || pl.charge || pl.shielding) return cancelTravelerCut(pl);
  if(!cut) return;
  cut.time+=dt/cut.duration;
  if(!cut.contact && cut.time>=cut.impact){
    cut.contact=true;
    cut.striking=true;
    const weapon=weaponOf(pl);
    meleeWeapon(weapon.reach,.95,()=>weapon.dmg*(cut.heavy ? 1.5 : 1),{knock:cut.heavy ? 1.8 : .6});
    cut.striking=false;
    if(cut.target){
      // Segura só a pose; os controles, inimigos e relógio continuam ativos.
      cut.hold=Math.min(.13,(cut.heavy ? .06 : .035)/cut.duration);
      const {x,z}=cut.target.pos;
      cut.target=null;
      emit(x,1.12,z,0xffcf60,cut.heavy ? 16 : 9,{speed:4.8,up:2.6,life:.19,size:.31,grav:8});
      flashAt(x,z,0xffb34b,cut.heavy ? 39 : 23);
      shake(cut.heavy ? .16 : .075);
    }
  }
  if(cut.time>=1) pl.cut=null;
}

// Uma faixa de 32 triângulos. Reaproveita a memória entre golpes.
function travelerTrail(hero) {
  const geo=new THREE.BufferGeometry(), points=new THREE.BufferAttribute(new Float32Array(34*3),3);
  points.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',points);
  const indices=[],colors=[];
  for(let i=0;i<=16;i++){
    const k=i*2, f=i/16;
    colors.push(0,.25*f,.28*f,.46*f,1.3*f,1.08*f);
    if(i) indices.push(k-2,k-1,k,k,k-1,k+1);
  }
  geo.setIndex(indices);
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const mesh=new THREE.Mesh(geo,mat);
  mesh.frustumCulled=false;
  mesh.visible=false;
  hero.add(mesh);
  hero.userData.trail=mesh;
  return (phase,side,heavy)=>{
    mesh.visible=phase>.18 && phase<.73;
    if(!mesh.visible) return;
    mat.opacity=1-THREE.MathUtils.smoothstep(phase,.47,.73);
    const head=THREE.MathUtils.smoothstep(phase,.18,.46);
    for(let i=0;i<=16;i++){
      const f=i/16, sweep=1-2*head*f, angle=sweep*side*(heavy ? .56 : 1);
      const x=Math.sin(angle),z=Math.cos(angle),y=heavy ? 1.36+1.13*sweep : 1.24+.46*angle;
      const r=2.14+.35*Math.sin(f*Math.PI);
      const inner=r-(heavy ? .85 : .56)*Math.sin(f*Math.PI);
      points.setXYZ(2*i,x*inner,y,z*inner);
      points.setXYZ(2*i+1,x*r,y,z*r);
    }
    points.needsUpdate=true;
  };
}

function travelerPose(hero,torso,arm,elbow,free,offElbow,head,scarf,braid) {
  const trail=travelerTrail(hero);
  const smooth=THREE.MathUtils.smoothstep;
  const wrist=new THREE.Quaternion(), blade=new THREE.Euler(0,0,0,'YXZ');
  let guard=0, run=0, lag=0, carry=0;
  return (pl,moving,dt)=>{
    advanceTravelerCut(pl,dt);
    const cut=pl.cut, side=cut?.side || 1;
    // Usa a mesma pose de contato mesmo com a preparação mais longa.
    const heavy=cut?.heavy;
    const phase=!cut ? 0 : cut.time<cut.impact ? .32*cut.time/cut.impact :
      .32+.68*Math.max(0,cut.time-cut.impact-cut.hold)/(1-cut.impact-cut.hold);
    const ready=smooth(phase,0,.19), follow=smooth(phase,.18,.46);
    const release=1-smooth(phase,.49,1);
    // A mão termina o corte já do lado do próximo golpe.
    // Se o jogador soltar o botão, o braço volta aos poucos à guarda.
    if(phase>.46) carry=heavy ? 0 : -side*.48;
    if(!cut) carry*=Math.exp(-14*dt);
    const swing=side*(ready-2*follow)*release+carry*(1-ready*release);
    const lift=heavy ? ready*(1-follow) : 0;
    const drop=heavy ? follow*release : 0;
    const extend=smooth(phase,.13,.32)*(1-smooth(phase,.4,.87));
    const blend=1-Math.exp(-16*dt);
    guard+=((pl.shielding?1:0)-guard)*blend;
    run+=((moving?1:0)-run)*blend;
    const stride=run*Math.sin(pl.walk*2.8), breath=Math.sin(S.clock*2.7);
    lag+=(swing-lag)*(1-Math.exp(-12*dt));
    const crouch=.036*ready*release+.047*extend+.08*drop-.04*lift;
    torso.position.set(.055*swing,.8-crouch+.012*breath,.15*extend+.1*drop-.055*lift);
    torso.rotation.set(.075+.19*extend+.09*run+.21*drop-.18*lift,
      .16+(heavy ? .38 : .59)*swing+.07*stride,-.08*swing);
    head.rotation.y=-torso.rotation.y*.72;
    head.rotation.x=-torso.rotation.x*.6;
    arm.rotation.set(-.25-.91*extend-.22*ready*release-.14*stride-1.44*lift,
      .55*swing,.24+.34*ready*release,'YXZ');
    elbow.rotation.x=-1.04+.74*extend-.19*guard;
    free.rotation.set(.33*stride+.46*extend-.8*guard-.65*lift,-.18,-.28-.25*extend-.27*drop);
    offElbow.rotation.x=-.68-1.1*guard;
    // Compensa a rotação do braço para orientar a lâmina pelo arco do golpe.
    wrist.copy(torso.quaternion).multiply(arm.quaternion).multiply(elbow.quaternion).invert();
    blade.set(.78+.55*ready*release+.35*extend-.43*swing-.5*guard-.73*lift+.52*drop,
      .48*(1-ready*release)+(heavy ? .62 : 1.22)*swing,-.14+.23*swing);
    hero.userData.wpn.quaternion.setFromEuler(blade).premultiply(wrist);
    scarf.rotation.x=.34-.26*run+.1*breath+.16*extend;
    scarf.rotation.y=.19+.12*breath+.08*stride-.63*lag;
    braid.rotation.y=-.22+.12*breath-.14*stride-.41*lag;
    braid.rotation.x=.08+.18*run;
    trail(phase,side,heavy);
  };
}
