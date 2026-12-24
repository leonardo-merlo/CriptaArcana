// Espírito da Nevasca, pela imagem espirito-da-nevasca-v1. Corpo de criaturas/espirito.glb.
// Fica longe e lança bola de neve com a mão direita. De perto, sopra para abrir espaço e recua.
const gelGlbEspirito=salasNovas?await loadPreviewModel('__GEL_ESPIRITO__'):null;
const GEL_BOLA={aviso:.95,velocidade:8.6,raio:1.45,lento:1.5},GEL_SOPRO={aviso:.8,perto:2.7,alcance:4.2,largura:2.6,forca:.7,lento:1.1};
// Cada braço é dito pela direção de cada trecho, no espaço do tronco. x negativo é o lado direito dela.
const GEL_BRACOS=['uA','fA','mA','uB','fB','mB'];
function gelPoseFlutua({y=0,z=0,inclina=0,rola=0,torso=0,gira=0,cab=0,cabY=0,...b}={}){
  const p={y,z,inclina,rola,torso,gira,cab,cabY};
  for(const [k,v] of Object.entries({uA:[-.7,-.7,.1],fA:[-.6,-.55,.5],mA:[-.65,-.6,.35],uB:[.7,-.7,.1],fB:[.6,-.55,.5],mB:[.65,-.6,.35],...b})){
    const l=Math.hypot(...v);p[k+'x']=v[0]/l;p[k+'y']=v[1]/l;p[k+'z']=v[2]/l;
  }
  return p;
}
const GEL_CANAIS=Object.keys(gelPoseFlutua());
const gelMistura=(s,a,b,k)=>{for(const c of GEL_CANAIS)s[c]=a[c]+(b[c]-a[c])*k;return s;};
function gelLinha2(s,chaves,t){
  let i=1;while(i<chaves.length-1&&t>chaves[i][0])i++;
  const a=chaves[i-1],b=chaves[i];return gelMistura(s,a[1],b[1],(b[2]||BONECO_CURVA.suave)(clamp((t-a[0])/(b[0]-a[0]),0,1)));
}
PEDRA_ATORES.espirito=()=>{
  const b=esgBonecoGlb('espirito',gelGlbEspirito,.68),{root,salto,o,ossos}=b;root.scale.setScalar(1.04);
  const base=gelPoseFlutua(),P=gelPoseFlutua(),alvo=gelPoseFlutua(),
    anda=gelPoseFlutua({inclina:.2,cab:-.16,uA:[-.65,-.75,-.2],fA:[-.6,-.65,.2],uB:[.65,-.75,-.2],fB:[.6,-.65,.2]}),
    junta=gelPoseFlutua({y:.1,z:-.16,inclina:-.1,torso:-.1,gira:-.6,cab:.1,cabY:.5,uA:[-.85,.1,-.5],fA:[-.45,.85,-.1],mA:[-.2,.95,.2],uB:[.5,-.3,.75],fB:[.3,-.1,.9],mB:[.3,-.1,.9]}),
    lanca=gelPoseFlutua({y:-.04,z:.22,inclina:.26,torso:.16,gira:.55,cab:-.28,cabY:-.4,uA:[-.35,.05,1],fA:[-.1,.02,1],mA:[-.05,-.15,1],uB:[.8,-.5,-.5],fB:[.7,-.5,-.3]}),
    enche=gelPoseFlutua({y:.2,z:-.2,inclina:-.26,torso:-.2,cab:-.3,uA:[-1,.35,-.35],fA:[-.7,.7,-.1],mA:[-.6,.8,0],uB:[1,.35,-.35],fB:[.7,.7,-.1],mB:[.6,.8,0]}),
    sopra=gelPoseFlutua({y:-.02,z:.2,inclina:.42,torso:.2,cab:-.42,uA:[-.55,-.05,1],fA:[-.35,0,1],mA:[-.5,.1,1],uB:[.55,-.05,1],fB:[.35,0,1],mB:[.5,.1,1]}),
    tonta=gelPoseFlutua({y:-.12,inclina:.22,rola:.16,torso:.2,cab:.45,uA:[-.3,-1,.1],fA:[-.15,-1,.2],mA:[0,-1,.1],uB:[.3,-1,.1],fB:[.15,-1,.2],mB:[0,-1,.1]});
  const dir=(n,m)=>new THREE.Vector3(ossos[m][1]-ossos[n][1],ossos[m][2]-ossos[n][2],ossos[m][3]-ossos[n][3]).normalize(),
    uA=dir('bracoA','anteA'),fA=dir('anteA','maoA'),uB=dir('bracoB','anteB'),fB=dir('anteB','maoB'),
    v=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),q3=new THREE.Quaternion(),mola={x:{x:0,v:0},z:{x:0,v:0},lx:{x:0,v:0},lz:{x:0,v:0}};
  let tempo=rand(0,9),ritmo=0,antes=null,vx=0,vz=0,vivo=1;
  const braco=(l,u,f)=>{
    q1.setFromUnitVectors(u,v.set(P['u'+l+'x'],P['u'+l+'y'],P['u'+l+'z']).normalize());o['braco'+l].quaternion.copy(q1);
    q2.setFromUnitVectors(f,v.set(P['f'+l+'x'],P['f'+l+'y'],P['f'+l+'z']).normalize());o['ante'+l].quaternion.copy(q1).invert().multiply(q2);
    q3.setFromUnitVectors(f,v.set(P['m'+l+'x'],P['m'+l+'y'],P['m'+l+'z']).normalize());o['mao'+l].quaternion.copy(q2).invert().multiply(q3);
  };
  const aplica=(e,dt,taxa)=>{
    gelMistura(P,P,alvo,1-Math.exp(-taxa*dt));tempo+=dt;
    if(e){
      const c=Math.cos(e.face),s=Math.sin(e.face),dx=antes?(e.pos.x-antes.x)/Math.max(dt,.001):0,dz=antes?(e.pos.z-antes.z)/Math.max(dt,.001):0,k=1-Math.exp(-7*dt);
      (antes??={}).x=e.pos.x;antes.z=e.pos.z;
      vx+=(clamp(dx*c-dz*s,-5,5)-vx)*k;vz+=(clamp(dx*s+dz*c,-5,5)-vz)*k;ritmo=Math.min(1,Math.hypot(vx,vz)/2);
    }
    const resp=Math.sin(tempo*1.9);
    salto.position.y=.88+.17*vivo+.055*resp*vivo;
    o.corpo.position.y=ossos.corpo[2]-.88+P.y;o.corpo.position.z=ossos.corpo[3]+P.z;
    o.corpo.rotation.set(P.inclina+.05*vz,P.gira*.45,P.rola-.07*vx,'YXZ');
    o.torso.rotation.set(P.torso+.03*resp,P.gira*.55,0,'YXZ');o.cabeca.rotation.set(P.cab-.03*resp,P.cabY,0,'YXZ');
    // Pano atrasa em relação ao corpo e ondula no vento.
    bonecoMola(mola.x,.13*vz-P.inclina*.7,dt,42,5.5);bonecoMola(mola.z,-.12*vx-P.rola*.6,dt,42,5.5);
    o.saia.rotation.set(mola.x.x+.05*Math.sin(tempo*2.7),0,mola.z.x+.05*Math.sin(tempo*2.1+1));
    o.barra.rotation.set(mola.x.x*.9+.1*Math.sin(tempo*3.1-1),.08*Math.sin(tempo*1.7),mola.z.x*.9+.08*Math.sin(tempo*2.6));
    o.vento.rotation.set(-P.inclina*.8+.06*vz,tempo*5.5%TAU,0,'XYZ');
    braco('A',uA,fA);braco('B',uB,fB);
    // O lampião pende para baixo, qualquer que seja a posição do braço, e balança.
    q1.copy(o.corpo.quaternion).multiply(o.torso.quaternion).multiply(o.bracoB.quaternion).multiply(o.anteB.quaternion).multiply(o.maoB.quaternion).invert();
    bonecoMola(mola.lx,.16*vz+.08*Math.sin(tempo*1.6),dt,30,2.6);bonecoMola(mola.lz,-.16*vx-P.gira*.4,dt,30,2.6);
    o.lampiao.quaternion.copy(q1).multiply(q2.setFromEuler(new THREE.Euler(mola.lx.x,0,mola.lz.x)));
    salto.updateMatrixWorld(true);
  };
  root.userData.maoA=o.maoA;
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=7,luz=1;
    if(e.st.stun>0)Object.assign(alvo,tonta);
    else if(a){
      const arma=a.nome==='gel-sopro'?enche:junta,solta=a.nome==='gel-sopro'?sopra:lanca;
      if(!a.bateu){taxa=11;Object.assign(alvo,arma);alvo.y+=.03*Math.sin(tempo*22);luz=1+1.1*Math.min(1,a.t/a.etapa.aviso);}
      else{taxa=26;gelLinha2(alvo,[[0,solta],[a.nome==='gel-sopro'?.5:.26,solta],[.95,base]],a.pos);}
    }else gelMistura(alvo,base,anda,ritmo);
    const k=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);
    if(k>.01){alvo.z-=.2*k;alvo.inclina-=.25*k;alvo.cab+=.3*k;}
    aplica(e,dt,taxa);b.mat.userData.luz.value=luz;
    if(Math.random()<dt*9){const t=rand(0,TAU);emit(e.pos.x+.4*Math.cos(t),rand(.1,.6),e.pos.z+.4*Math.sin(t),0xe8f3ff,1,{speed:.6,up:.3,life:.6,size:.17,grav:-1.5});}
  };
  aplica(null,1/60,99);
  // Queda: o vento que a segura acaba. Ela se curva, desce e vira um monte de neve.
  root.userData.quedaDur=1.15;let caiu=false;
  root.userData.queda=(e,t)=>{
    vivo=Math.max(0,1-t/.3);Object.assign(alvo,tonta);alvo.inclina=.75*bonecoSuave(t,.1,.6);alvo.y=-.35*bonecoSuave(t,.1,.6);
    aplica(null,1/60,10);const k=bonecoSuave(t,.38,1.05);
    salto.scale.set(1+.35*k,Math.max(.03,1-k),1+.35*k);salto.position.y=(.88+.17*vivo)*Math.max(.03,1-k);
    b.mat.userData.luz.value=1-bonecoSuave(t,.05,.5);
    if(t>.3&&t<1&&Math.random()<.5)gelNeveSolta(root.position.x+rand(-.3,.3),root.position.z+rand(-.3,.3),3);
    if(!caiu&&t>.62){caiu=true;gelNeveSolta(root.position.x,root.position.z,22);pedraSom('neve-estoura',{x:root.position.x,z:root.position.z,vol:.7,tom:.8});}
  };
  return root;
};
// Quem é pego fica lento. Esquiva e escudo evitam.
const gelEsfria=(x,z,r,dura)=>eachPlayer(pl=>{
  if(pl.dead||pl.dash||pl.leap||pl.shielding||d2(pl.pos,{x,z})>(r+pl.r)**2)return;
  pl.slowT=Math.max(pl.slowT,dura);pl.slowK=Math.min(pl.slowK,.6);
});
function gelBolaDeNeve(e){
  const m=e.mesh.userData.maoA.getWorldPosition(new THREE.Vector3()),a=e.acao.face;
  esgSom(e,'espirito-lanca');emit(m.x,m.y,m.z,0xe8f3ff,10,{speed:2.4,up:1,life:.35,size:.32,grav:-3});
  enemyShot(e,Math.sin(a),Math.cos(a),GEL_BOLA.velocidade,e.T.dmg,0xeaf5ff,.34,{trail:0x8fd4ff,life:1.7,onEnd:p=>{
    if(p.owner!=='e')return;
    gelNeveSolta(p.x,p.z,16);ringFx(p.x,p.z,0xbfe6ff,GEL_BOLA.raio,.35);pedraSom('neve-estoura',{x:p.x,z:p.z});gelEsfria(p.x,p.z,GEL_BOLA.raio,GEL_BOLA.lento);
  }});
  const p=projs[projs.length-1],bola=gelMalhaBola(a);bola.position.copy(p.m.position);scene.remove(p.m);scene.add(bola);p.m=bola;
}
// Bola facetada com dois fios de vento enrolados atrás, como na ação da imagem.
let gelMatBola=null,gelMatFio=null;
function gelMalhaBola(face){
  gelMatBola??=new THREE.MeshStandardMaterial({color:0xf2f8ff,emissive:0x6fa8dc,emissiveIntensity:.42,roughness:.8,flatShading:true});
  gelMatFio??=new THREE.MeshBasicMaterial({color:0xcfe8ff,transparent:true,opacity:.62,depthWrite:false});
  const g=G('gel-bola',()=>{
      const q=new THREE.IcosahedronGeometry(.36,1).toNonIndexed(),A=q.attributes.position,v=new THREE.Vector3();
      for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i);v.multiplyScalar(1+.13*Math.sin(v.x*17+v.y*11)*Math.cos(v.z*13));A.setXYZ(i,v.x,v.y,v.z);}
      q.computeVertexNormals();return q;}),
    fio=i=>G('gel-fio'+i,()=>{
      const pts=Array.from({length:15},(_,k)=>{const t=k/14,w=i*Math.PI+t*7.5,r=.46*(1-t*.75);return new THREE.Vector3(r*Math.cos(w),r*Math.sin(w),.15-1.55*t);}),
        q=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.045,4),A=q.attributes.position,c=new THREE.Vector3();
      // O fio afina até a ponta.
      for(let a=0;a<=30;a++){new THREE.CatmullRomCurve3(pts).getPointAt(a/30,c);for(let b=0;b<5;b++){const n=a*5+b,f=1-a/30*.9;A.setXYZ(n,c.x+(A.getX(n)-c.x)*f,c.y+(A.getY(n)-c.y)*f,c.z+(A.getZ(n)-c.z)*f);}}
      return q;}),
    m=new THREE.Mesh(g,gelMatBola);
  m.rotation.set(0,face,0,'YXZ');m.castShadow=true;for(const i of [0,1])m.add(new THREE.Mesh(fio(i),gelMatFio));
  m.onBeforeRender=()=>{m.rotation.z=S.clock*9;};
  return m;
}
function gelEspirito(e,dt,c){
  const a=e.acao;
  if(a){
    // Ela acompanha o alvo enquanto junta a neve e trava a direção antes de soltar.
    // No Normal e no Difícil ela mira onde ele vai estar quando a bola chegar.
    const n=pedraNivel(),falta=(a.etapa.aviso-a.t)/tempoNow();
    if(a.nome==='gel-bola'&&!a.bateu&&(n.antecipa?falta>n.trava:a.t<a.etapa.aviso*.72)){
      const q=pedraPreve(P,falta+c.dist/(GEL_BOLA.velocidade*(1+(tempoNow()-1)*.7)));a.face=Math.atan2(q.x-e.pos.x,q.z-e.pos.z);
    }
    e.face=a.face;return;
  }
  e.face=Math.atan2(c.ux,c.uz);e.atk-=dt*c.slow;e.sopro=(e.sopro||0)-dt*c.slow;
  const ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist);
  if(c.dist<GEL_SOPRO.perto&&e.sopro<=0&&ve&&pedraVezDeBater(e)){
    const face=e.face,[x,z]=giganteFrente(e,face,GEL_SOPRO.alcance/2);e.sopro=rand(4.5,6)*pedraNivel().pausa;esgSom(e,'espirito-junta',{tom:.8});
    esgAcao(e,'gel-sopro',[{aviso:GEL_SOPRO.aviso,forca:GEL_SOPRO.forca,x,z,areas:[giganteFaixa(face,0,GEL_SOPRO.alcance,GEL_SOPRO.largura)],
      antes(k){if(Math.random()<k*.7){const t=rand(0,TAU);emit(e.pos.x+1.3*Math.cos(t),1.2,e.pos.z+1.3*Math.sin(t),0xdff0ff,1,{speed:.2,up:.6,life:.35,size:.22,grav:0});}},
      bate(a,x,z){
        const face=a.face;esgSom(e,'espirito-sopro');gelEsfria(x,z,GEL_SOPRO.largura*.75,GEL_SOPRO.lento);
        for(let i=0;i<26;i++){const d=rand(.6,GEL_SOPRO.alcance),l=rand(-1,1)*GEL_SOPRO.largura*.5*(.4+.6*d/GEL_SOPRO.alcance);
          emit(e.pos.x+Math.sin(face)*d+Math.cos(face)*l,rand(.4,1.5),e.pos.z+Math.cos(face)*d-Math.sin(face)*l,i%3?0xeaf5ff:0x9fdcff,1,{speed:1.6,up:.8,life:.45,size:.34,grav:-2});}
      },
      // O sopro empurra a própria dona para trás.
      durante:(d,a)=>{const t=(e.recuo=(e.recuo||0)+d);if(t<.45)moveE(e,-Math.sin(a.face),-Math.cos(a.face),4.2*(1-t/.45),d,true);else{e.recuo=0;return true;}}}],
      {recupera:.75,folga:rand(.9,1.5)*pedraNivel().pausa,face,segue:{meio:GEL_SOPRO.alcance/2}});
    return;
  }
  if(e.atk<=0&&c.dist<10.5&&c.dist>2.2&&ve&&pedraVezDeBater(e)&&enemies.filter(o=>o.type==='espirito'&&o!==e&&o.acao&&!o.acao.bateu).length<2){
    // Às vezes são duas bolas seguidas, a segunda com nova mira.
    const uma=()=>({aviso:GEL_BOLA.aviso*pedraVaria(.95,1.3),antes(k){
        if(Math.random()<.35+.5*k){const m=e.mesh.userData.maoA.getWorldPosition(new THREE.Vector3()),t=rand(0,TAU),r=.5*(1-k*.6);emit(m.x+r*Math.cos(t),m.y+.15+r*.5*Math.sin(t),m.z+r*Math.sin(t),k>.72?0xffffff:0xbfe6ff,1,{speed:.3,up:.3,life:.28,size:.2+.3*k,grav:0});}
      },bate(){gelBolaDeNeve(e);},durante:d=>true,pausa:.35}),
      n=Math.random()<(pedraNivel().antecipa?pedraNivel().cadeia:.3)?[uma(),{...uma(),aviso:.62}]:[uma()];
    esgSom(e,'espirito-junta');esgAcao(e,'gel-bola',n,{recupera:.6,folga:rand(1.7,2.7)*pedraNivel().pausa});return;
  }
  e.t=(e.t||0)+dt;if(e.t>2.6){e.t=0;e.strafe=-(e.strafe||1);}
  const s=e.strafe||(e.strafe=Math.random()<.5?1:-1);let mx=-c.uz*s*.55,mz=c.ux*s*.55;
  if(c.dist>8.5||!ve){mx=c.ux;mz=c.uz;}else if(c.dist<5.2){mx=-c.ux+mx*.8;mz=-c.uz+mz*.8;}
  moveE(e,mx,mz,e.T.speed*c.slow,dt);
}
Object.assign(pedraReceitas,{
  'espirito-junta':[1.1,.5,{v:2,pri:2,min:.2,eco:.5},k=>{k.rui(1,.4,{de:380,ate:1500,q:2.6,em:0,at:.5});k.ton(520,.95,.1,{ate:780,tipo:'sine',at:.4,vib:.02,vibHz:5});}],
  'espirito-lanca':[.35,.55,{v:3,pri:2,min:.06},k=>{k.rui(.3,.6,{de:1700,ate:600,q:1,at:.02});k.ton(700,.2,.1,{ate:420,tipo:'sine',at:.02});}],
  'neve-estoura':[.4,.6,{v:3,pri:2,min:.05},k=>{k.rui(.22,.8,{de:1100,ate:380,q:.7});k.rui(.3,.3,{de:3600,ate:2200,q:1.1,em:.03,at:.02});}],
  'espirito-sopro':[.9,.7,{v:2,pri:3,min:.2,eco:.4},k=>{k.rui(.8,.8,{de:1900,ate:420,q:.9,at:.05});k.ton(610,.6,.12,{ate:380,tipo:'sine',at:.05,vib:.03,vibHz:6});}]
});
if(salasNovas){
  AI.nevasca=gelEspirito;
  ETYPES.espirito={ai:'nevasca',hp:42,speed:2.7,r:.46,dmg:10,h:2.25,color:0x9fdcff,build:()=>pedraActor('espirito')};
}
