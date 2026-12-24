// A IA do besteiro mantém distância, trava a direção e alterna uma e duas flechas.
function interruptArcher(e){
  e.wind=0;
  e.atk=Math.max(e.atk,.95);
  e.mesh.userData.aim.visible=false;
}

function buildOrderArcher(){
  const root=orderBody(archerModel), part=name=>root.getObjectByName(name);
  const coat=part('coat'), hood=part('hood'), bow=part('bow'), arrow=part('shaft');
  root.userData.archer=true;
  const aim=new THREE.Group(), warning=fadeMat(0xff972f,.43);
  root.add(aim);
  root.userData.aim=aim;
  aim.visible=false;
  for(let i=0;i<2;i++){
    const line=new THREE.Mesh(flatPlane(),warning);
    line.scale.set(.135,1,16);
    aim.add(line);
  }
  const cord=new THREE.BufferGeometry();
  const points=new THREE.BufferAttribute(new Float32Array(9),3);
  points.setUsage(THREE.DynamicDrawUsage);
  cord.setAttribute('position',points);
  const string=new THREE.Line(cord,new THREE.LineBasicMaterial({color:0xffdb90}));
  string.frustumCulled=false; string.userData.semQueda=true; aim.traverse(m=>{m.userData.semQueda=true;});
  root.add(string);
  root.addEventListener('removed',()=>{
    cord.dispose(); string.material.dispose(); warning.dispose();
  });

  // As mangas e braçadeiras ligam ombro, cotovelo e mão, sem calcular ossos extras.
  const sleeve=part('sleeve'), bracer=part('bracer');
  const otherSleeve=sleeve.clone(), otherBracer=bracer.clone();
  root.add(otherSleeve,otherBracer);
  // A segunda flecha aparece na corda junto da segunda linha de mira.
  const second=arrow.clone(); second.visible=false; root.add(second);
  const shoulder=new THREE.Vector3(), elbow=new THREE.Vector3(), hand=new THREE.Vector3();
  const upper=new THREE.Vector3(), lower=new THREE.Vector3();
  // O modelo novo tem braços de tamanho real: o cotovelo dobra em vez de o braço encolher.
  const inteiro=orderNovo(archerModel), cotovelo=new THREE.Vector3();
  const joints=[...Array(6)].map(()=>new THREE.Vector3());
  const smooth=THREE.MathUtils.smoothstep;
  let draw=0,pace=0,lastWalk=0,daze=0,brace=0,shock=0;
  function setString(x,y,z){
    upper.set(0,1,-.12).applyQuaternion(bow.quaternion).add(bow.position);
    lower.set(0,-1,-.12).applyQuaternion(bow.quaternion).add(bow.position);
    points.setXYZ(0,upper.x,upper.y,upper.z);
    points.setXYZ(1,x,y,z);
    points.setXYZ(2,lower.x,lower.y,lower.z);
    points.needsUpdate=true;
  }
  root.userData.reage=true;
  root.userData.orderPose=(e,dt)=>{
    if(e.st.stun>0 && e.wind>0) interruptArcher(e);
    const stunned=e.st.stun>0;
    if(stunned && daze<.02) shock=.24;
    shock=Math.max(0,shock-dt);
    daze+=((stunned ? 1 : 0)-daze)*(1-Math.exp(-(stunned ? 13 : 6)*dt));
    if(daze<.004) daze=0;
    const aiming=e.wind>0, blend=1-Math.exp(-16*dt);
    const progress=aiming ? clamp(1-e.wind/.8,0,1) : 0;
    const pull=smooth(progress,.1,.77);
    // Com a corda no fim do curso, o esforço treme. Na soltura, a corda vibra e o arco chuta.
    const strain=smooth(progress,.7,.85)*Math.sin(S.clock*47)*.007;
    e.release=Math.max(0,(e.release||0)-dt);
    const snap=e.release/.32, kick=snap*snap, hum=snap>0 ? Math.sin((1-snap)*46)*kick*.1 : 0;
    const hit=smooth(e.recoil||0,0,.23), [hx,hz]=hitLocal(e);
    e.recoil=Math.max(0,(e.recoil||0)-dt);
    pace+=((lastWalk!==e.walk ? 1 : 0)-pace)*blend;
    lastWalk=e.walk;
    draw+=((aiming ? 1 : 0)-draw)*(1-Math.exp(-(aiming ? 16 : 10)*dt));
    brace+=((aiming || snap>.2 ? 1 : 0)-brace)*(1-Math.exp(-13*dt));
    if(brace<.004) brace=0;
    const stride=Math.sin(e.walk*4)*pace;
    const sway=Math.sin(S.clock*3.3+e.wob), nod=Math.cos(S.clock*2.4+e.wob);
    const drop=.085*brace+.045*pull+.02*kick+.15*daze+.03*sway*daze+.06*hit+.02*Math.abs(Math.cos(e.walk*4))*pace;
    const lift=.012*Math.sin(S.clock*3+e.wob)-drop;
    const back=-.07*pull+.05*kick;
    orderStance(root,drop,.19*brace+.03*daze,.21*brace+.06*daze,.03*brace+.08*daze,.5*back);
    coat.position.set(.13*hx*hit+.05*sway*daze,lift,back+.13*hz*hit-.1*daze);
    coat.rotation.set(.035*pace-.05*pull+.07*kick+.34*hz*hit+.24*daze-.3*shock,-.61*draw-.12*pull+.1*stride-.2*hx*hit,-.36*hx*hit+.1*sway*daze);
    // O capuz gira com a gola e continua olhando o alvo.
    hood.position.set(0,1.505,0).applyQuaternion(coat.quaternion).add(coat.position);
    hood.position.x-=.03*draw;
    hood.rotation.set(-.24*hz*hit+.34*daze+.13*nod*daze+.05*pull,-.1*draw+.2*sway*daze,.22*hx*hit-.09*stride+.06*pull+.24*sway*daze);

    // As pontas da corda acompanham a inclinação do arco.
    const raised=Math.max(draw,smooth(snap,.25,.7))*(1-daze);
    bow.position.set(-.5+.4*raised+.1*hx*hit-.06*daze,1.03+.44*raised+lift-.2*daze+strain,.34+.42*raised+.14*hz*hit+.09*kick-.1*daze);
    bow.rotation.set(.19*(1-raised)-.2*kick+.3*daze,.15*(1-raised),.27-.56*raised+.09*stride+.42*daze+.1*sway*daze+.6*shock);
    const grip=1-draw;
    hand.set(bow.position.x+.16*pull,bow.position.y,bow.position.z-.12-.74*pull+strain);
    setString(hand.x+hum,hand.y,hand.z+hum);
    arrow.visible=aiming && progress>.06;
    arrow.rotation.set(Math.PI/2,0,0);
    arrow.position.copy(hand); arrow.position.z+=.51;
    second.visible=arrow.visible && e.prVolley?.length===2;
    if(second.visible){
      second.position.copy(arrow.position); second.position.y-=.075;
      arrow.rotation.z=-.1; second.rotation.set(Math.PI/2,0,.1);
    }

    const [s1,e1,h1,s2,e2,h2]=joints;
    s1.set(-.31,1.378,0).applyQuaternion(coat.quaternion).add(coat.position);
    e1.set(-.44+.21*raised,1.02+.37*raised+lift-.1*daze,.21+.23*raised);
    h1.copy(bow.position);
    if(inteiro)quedaJunta(e1,s1,h1,cotovelo.set(-.55,-.6,-.35),.4,.42);
    poseSegment(sleeve,e1,s1,1);
    poseSegment(bracer,h1,e1,1);
    s2.set(.31,1.378,0).applyQuaternion(coat.quaternion).add(coat.position);
    e2.set(.46+.12*pull,1.06+.41*raised+lift-.09*daze,-.08-.29*pull-.19*kick);
    // Depois da soltura a mão segue para trás do ombro e volta sem saltar.
    h2.copy(hand);
    h2.x+=.76*grip+.2*kick;
    h2.y-=.14*grip+.3*daze;
    h2.z-=.21*grip+.3*kick;
    if(inteiro)quedaJunta(e2,s2,h2,cotovelo.set(.6,-.45+.6*raised,-.6),.4,.42);
    poseSegment(otherSleeve,e2,s2,1);
    poseSegment(otherBracer,h2,e2,1);

    aim.visible=aiming&&pedraMarca();
    if(aiming){
      warning.opacity=.25+.42*pull;
      aim.children[1].visible=e.prVolley.length===2;
      for(let i=0;i<e.prVolley.length;i++){
        const angle=e.prVolley[i], line=aim.children[i],a=angle-root.rotation.y;
        const dx=Math.sin(angle),dz=Math.cos(angle);
        const [x0,z0,x1,z1]=MAP.bounds;
        const edgeX=dx ? ((dx>0 ? x1 : x0)-e.pos.x)/dx : Infinity;
        const edgeZ=dz ? ((dz>0 ? z1 : z0)-e.pos.z)/dz : Infinity;
        const length=Math.max(0,Math.min(edgeX,edgeZ,21.7)-.9);
        const center=.9+length/2;
        line.scale.z=length;
        line.rotation.y=a;
        line.position.set(Math.sin(a)*center,.063,Math.cos(a)*center);
      }
    }
  };

  // Derrota: a corda relaxa, o arco baixa, o quadril recebe o peso e o capuz assenta por último.
  const nuvens={};
  // As penas da aljava cedem um pouco sob o peso, por isso contam menos no apoio.
  const cloud=name=>nuvens[name]??=[...quedaPontos(coat.geometry,name,
    (x,y,z)=>name==='quadril' ? y<.95&&z>-.24 : y>1.02&&y<1.6&&z>-.27),
    ...(name==='ombro' ? quedaPontos(coat.geometry,'aljava',(x,y,z)=>z<-.27).map(p=>new THREE.Vector3(p.x-.07,p.y,p.z+.07)) : [])];
  const live=[...Array(6)].map(()=>new THREE.Vector3()), goal=[...Array(6)].map(()=>new THREE.Vector3());
  const pole=new THREE.Vector3(), spot=new THREE.Vector3(), aux=new THREE.Vector3(), flat=new THREE.Quaternion();
  root.userData.apoios=()=>['quadril','ombro'].forEach(cloud);
  root.userData.quedaDur=.95;
  root.userData.queda=quedaHumana(root,{tronco:coat,origem:[0,0,0],pelve:[0,.88,0],nuvem:cloud,cabeca:hood,dura:false,
    pescoco:new THREE.Vector3(0,1.505,0),tempos:[.045,.3,.6,.76],vira:1.05,ceu:[.12,.34],
    depois(e,t,q,m){
      const {h,solo}=m;
      if(!m.arco){
        aim.visible=false;
        joints.forEach((p,i)=>live[i].copy(p));
        m.flechas=[arrow,second].filter(a=>a.visible);
        const x=aux.set(1,0,0).applyQuaternion(m.qf);
        // O arco escapa para a frente do corpo, ou para as costas quando ele cai sobre o outro ombro.
        const d=solo.clone().multiplyScalar(q.lado<0||q.ajoelha?1:.95);
        m.arco=m.pf.clone().addScaledVector(h,q.ajoelha?-.1:.5).addScaledVector(d,q.ajoelha?.75:.72).setY(.08);
        m.mao=m.pf.clone().addScaledVector(h,q.ajoelha?.1:.12).addScaledVector(d,.5).setY(.09);
        q.cabe(m.arco);q.cabe(m.mao);
        const giro=h.clone().applyAxisAngle(quedaUp,.38*q.lado);
        const base=new THREE.Matrix4().makeBasis(quedaUp,giro,giro.clone().cross(quedaUp).multiplyScalar(-1));
        if(base.determinant()<0)base.makeBasis(quedaUp,giro,giro.clone().cross(quedaUp));
        m.giroA=new THREE.Quaternion().setFromRotationMatrix(base);
        m.lateral=x.clone();
      }
      const drop=smooth(t,.03,.3), fall=smooth(t,.26,.56), k=smooth(t,.03,.24);
      const shoulder=(v,s)=>v.set(s*.31,1.378,0).applyQuaternion(coat.quaternion).add(coat.position);
      // Arco: baixa preso à mão, depois tomba de lado e escorrega um palmo.
      const s=q.inicio.get(bow);
      bow.position.copy(s.p).lerp(spot.copy(m.p0).add(aux.set(-.44,-.18,.36)),drop)
        .lerp(spot.copy(m.arco).addScaledVector(solo,.12*smooth(t,.54,.8)),fall);
      bow.quaternion.copy(s.q).slerp(flat.copy(m.giroA),smooth(t,.2,.55));
      let low=Infinity;
      for(const p of quedaPontos(bow.geometry))low=Math.min(low,aux.copy(p).applyQuaternion(bow.quaternion).y+bow.position.y);
      bow.position.y-=low<.006 ? low-.006 : (low-.006)*smooth(t,.46,.56);
      const slack=.16*smooth(t,.05,.3), buzz=Math.sin(t*70)*.05*Math.max(0,1-t/.3);
      aux.set(0,0,-.12-slack*.1).applyQuaternion(bow.quaternion).add(bow.position);
      setString(aux.x+slack*solo.x*.6+buzz,Math.max(.02,aux.y-slack*(1-fall)),aux.z+slack*solo.z*.6);

      for(const [i,a] of m.flechas.entries()){
        const f=q.inicio.get(a),g=clamp((t-.05)/.36,0,1);
        a.position.copy(f.p).addScaledVector(solo,.35*g);
        a.position.y=Math.max(.07,f.p.y*(1-g*g));a.position.x+=.2*g*(i?1:-1);
        a.quaternion.copy(f.q).slerp(flat.setFromEuler(new THREE.Euler(Math.PI/2,0,1.1-i*.7)),g);
      }

      // Braços ligados a ombro, cotovelo e mão. O de baixo apara, o de cima cai sobre o corpo.
      const [s1,e1,h1,s2,e2,h2]=goal;
      shoulder(s1,-1);shoulder(s2,1);
      h1.copy(bow.position).lerp(m.mao,smooth(t,.3,.62));
      h1.y=Math.max(.085,h1.y);
      quedaJunta(e1,s1,h1,pole.set(-.5,.4,-.3),.4,.42);
      h2.copy(s2).add(spot.set(.24,-.6,.2)).lerp(spot.copy(m.pf).addScaledVector(h,q.ajoelha?.1:.62).addScaledVector(solo,q.lado>0?.62:.3).setY(q.ajoelha||q.lado>0?.09:.2),smooth(t,.28,.66));
      quedaJunta(e2,s2,h2,pole.set(.5,.35,-.3),.4,.42);
      for(let i=0;i<6;i++){
        if(i%3)goal[i].y=Math.max(.09,goal[i].y);
        goal[i].lerp(live[i],1-(i%3 ? k : smooth(t,0,.08)));
      }
      poseSegment(sleeve,e1,s1,1);poseSegment(bracer,h1,e1,1);
      poseSegment(otherSleeve,e2,s2,1);poseSegment(otherBracer,h2,e2,1);

      if(t>.2)for(const leg of root.userData.gait.legs)
        if(Math.sign(leg.hip.x)===q.lado)q.toca('joelho',leg.trim.filter(i=>i.knee).map(i=>i.mesh),'queda-corpo',.4,.35);
      if(t>.4)q.toca('arco',bow,'queda-osso',.25,.45);
      if(t>.42&&!q.ajoelha)q.toca('corpo',coat,'queda-corpo',1.1);
      if(t>.6&&!q.ajoelha)q.toca('capuz',hood,'queda-corpo',.3,.3);
    }});
  return root;
}
