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
  string.frustumCulled=false;
  root.add(string);
  root.addEventListener('removed',()=>{
    cord.dispose(); string.material.dispose(); warning.dispose();
  });

  // As mangas e braçadeiras ligam ombro, cotovelo e mão, sem calcular ossos extras.
  const sleeve=part('sleeve'), bracer=part('bracer');
  const otherSleeve=sleeve.clone(), otherBracer=bracer.clone();
  root.add(otherSleeve,otherBracer);
  const shoulder=new THREE.Vector3(), elbow=new THREE.Vector3(), hand=new THREE.Vector3();
  const upper=new THREE.Vector3(), lower=new THREE.Vector3();
  let draw=0,pace=0,lastWalk=0;
  root.userData.orderPose=(e,dt)=>{
    if(e.st.stun>0 && e.wind>0) interruptArcher(e);
    const aiming=e.wind>0, blend=1-Math.exp(-16*dt);
    const progress=aiming ? clamp(1-e.wind/.8,0,1) : 0;
    const pull=THREE.MathUtils.smoothstep(progress,0,.77);
    e.release=Math.max(0,(e.release||0)-dt);
    const snap=e.release/.32, hit=THREE.MathUtils.smoothstep(e.recoil||0,0,.32);
    e.recoil=Math.max(0,(e.recoil||0)-dt);
    pace+=((lastWalk!==e.walk ? 1 : 0)-pace)*blend;
    lastWalk=e.walk;
    draw+=((aiming ? 1 : 0)-draw)*blend;
    const stride=Math.sin(e.walk*4)*pace;
    const lift=.035*Math.abs(stride)+.012*Math.sin(S.clock*3+e.wob)-.14*hit;
    coat.position.set(0,lift,-.12*hit);
    coat.rotation.set(.035*pace-.18*hit,-.61*draw+.1*stride,.14*hit);
    hood.position.set(-.045*draw,1.505+lift,-.28*hit);
    hood.rotation.set(.26*hit,-.1*draw,-.09*stride);

    // As pontas da corda acompanham a inclinação do arco.
    const raised=Math.max(draw,snap);
    bow.position.set(-.5+.4*raised,1.03+.44*raised+lift,.34+.42*raised-.14*hit);
    bow.rotation.set(.19*(1-raised)-.14*snap,.15*(1-raised),.27-.56*raised+.09*stride);
    upper.set(0,1,-.12).applyQuaternion(bow.quaternion).add(bow.position);
    lower.set(0,-1,-.12).applyQuaternion(bow.quaternion).add(bow.position);
    hand.set(bow.position.x+.16*pull,bow.position.y,bow.position.z-.12-.74*pull);
    points.setXYZ(0,upper.x,upper.y,upper.z);
    points.setXYZ(1,hand.x,hand.y,hand.z);
    points.setXYZ(2,lower.x,lower.y,lower.z);
    points.needsUpdate=true;
    arrow.visible=aiming;
    arrow.rotation.x=Math.PI/2;
    arrow.position.copy(hand); arrow.position.z+=.51;

    shoulder.set(-.31,1.378+lift,.15*raised);
    elbow.set(-.44+.21*raised,1.02+.37*raised+lift,.21+.23*raised);
    poseSegment(sleeve,elbow,shoulder,1);
    poseSegment(bracer,bow.position,elbow,1);
    shoulder.set(.31,1.378+lift,-.15*raised);
    elbow.set(.46+.12*pull,1.06+.41*raised+lift,-.08-.29*pull-.19*snap);
    hand.x+=.76*(1-draw)+.14*snap;
    hand.y-=.14*(1-draw);
    hand.z-=.21*(1-draw)+.24*snap;
    poseSegment(otherSleeve,elbow,shoulder,1);
    poseSegment(otherBracer,hand,elbow,1);

    aim.visible=aiming;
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
  return root;
}
