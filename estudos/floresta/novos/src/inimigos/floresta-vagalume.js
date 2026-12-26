// Vagalume Lanterna, pela imagem vagalume-lanterna-v1. Corpo de criaturas/vagalume.glb.
// Voa longe, vira a lanterna para a frente e solta três bolas de luz em leque. Depois a lanterna apaga e ele desce: é a hora de acertar.
const flrGlbVagalume=florNova?await loadPreviewModel('__FLR_VAGALUME__'):null;
const FLR_LUZ={aviso:.95,abre:.3,velocidade:7.6,raio:.24,forca:.75,apaga:1.25,foge:3.2,perto:4.6,longe:7.6};
const FLR_VOA=['y','z','inclina','rola','cab','cabY','ventre','pernas','asas','leva'];
const flrPoseVoa=(o={})=>Object.assign(Object.fromEntries(FLR_VOA.map(c=>[c,0])),{asas:1},o);
PEDRA_ATORES.vagalume=()=>{
  const b=esgBonecoGlb('vagalume',flrGlbVagalume,.62),{root,salto,o}=b,C=BONECO_CURVA;root.scale.setScalar(1.12);b.mat.color.setScalar(.95);
  const base=flrPoseVoa(),anda=flrPoseVoa({inclina:.2,cab:-.15,pernas:.35,ventre:.12}),
    mira=flrPoseVoa({y:.14,z:-.1,inclina:-.42,cab:.45,ventre:-1.15,pernas:-.3,asas:1.25}),solta=flrPoseVoa({y:.02,z:-.24,inclina:-.62,cab:.5,ventre:-1.25,pernas:-.55,asas:1.3}),
    apaga=flrPoseVoa({y:-.42,inclina:.24,cab:.38,ventre:.1,pernas:.25,asas:.6}),tonto=flrPoseVoa({y:-.5,inclina:.3,rola:.25,cab:.4,pernas:.4,asas:.5});
  const P=flrPoseVoa(),alvo=flrPoseVoa(),mv={x:0,v:0},ml={x:0,v:0},ossoY=o.corpo.position.y,ossoZ=o.corpo.position.z;let tempo=rand(0,9),bate=rand(0,6),antes=null,vx=0,vz=0,vivo=1;
  const aplica=(e,dt,taxa)=>{
    const k=1-Math.exp(-taxa*dt);for(const c of FLR_VOA)P[c]+=(alvo[c]-P[c])*k;tempo+=dt;
    if(e){
      const c=Math.cos(e.face),s=Math.sin(e.face),dx=antes?(e.pos.x-antes.x)/Math.max(dt,.001):0,dz=antes?(e.pos.z-antes.z)/Math.max(dt,.001):0,q=1-Math.exp(-7*dt);
      antes={x:e.pos.x,z:e.pos.z};vx+=(clamp(dx*c-dz*s,-6,6)-vx)*q;vz+=(clamp(dx*s+dz*c,-6,6)-vz)*q;
    }
    bate+=dt*(24+14*P.asas);const sobe=Math.sin(tempo*2.3)*.07*vivo;
    o.corpo.position.y=ossoY+P.y+sobe;o.corpo.position.z=ossoZ+P.z;o.corpo.rotation.set(P.inclina+.045*vz,0,P.rola-.06*vx,'YXZ');
    o.cabeca.rotation.set(P.cab-.04*vz,P.cabY,.06*Math.sin(tempo*1.1));
    // A lanterna pesa: atrasa e balança.
    bonecoMola(mv,P.ventre-.05*vz+.05*Math.sin(tempo*2.3-1),dt,60,7);bonecoMola(ml,-.08*vx,dt,45,5);o.ventre.rotation.set(mv.x,0,ml.x);
    const w=Math.sin(bate)*P.asas*vivo,w2=Math.sin(bate-.9)*P.asas*vivo,fecha=1-vivo;
    for(const [l,s] of [['A',-1],['B',1]]){
      o['asa'+l].rotation.set(0,s*fecha*.9,s*(.1+.48*w-.7*fecha));o['fina'+l].rotation.set(0,s*fecha*.7,s*(.05+.42*w2-.5*fecha));
      o['antena'+l].rotation.set(-.07*vz+.08*Math.sin(tempo*3+s),0,.06*Math.sin(tempo*2.1+s));
      for(let i=1;i<4;i++)o['p'+i+l].rotation.set(P.pernas+.1*Math.sin(tempo*2.6+i+s)+.05*vz,0,s*(.06*Math.sin(tempo*2+i)));
    }
  };
  root.userData.lanterna=o.lanterna;
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=8,luz=1+.18*Math.sin(tempo*2.6);
    if(e.st.stun>0){Object.assign(alvo,tonto);luz=.5;}
    else if(a){
      const k=Math.min(1,a.t/a.etapa.aviso);
      if(!a.bateu){taxa=12;Object.assign(alvo,mira);luz=1+1.6*k*k+(k>.8?.5:0);alvo.z+=.012*Math.sin(tempo*50)*k;}
      else if(a.pos<.2){taxa=26;Object.assign(alvo,solta);luz=2.4-9*a.pos;}
      else{Object.assign(alvo,a.pos<FLR_LUZ.apaga?apaga:base);luz=a.pos<FLR_LUZ.apaga?.22+(Math.sin(a.pos*31)>.82?.4:0):.8;}
    }else{const m=Math.min(1,Math.hypot(vx,vz)/3);for(const c of FLR_VOA)alvo[c]=base[c]+(anda[c]-base[c])*m;}
    const q=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);if(q>.01){alvo.z-=.25*q;alvo.inclina-=.3*q;alvo.rola=.35*q;}else if(!(e.st.stun>0))alvo.rola=0;
    aplica(e,dt,taxa);b.mat.userData.luz.value=luz*.5;
    if(Math.random()<dt*2.5*luz){emit(e.pos.x+rand(-.3,.3),rand(.7,1.1),e.pos.z+rand(-.3,.3),0xffc640,1,{speed:.3,up:-.2,life:.7,size:.14,grav:0});}
  };
  aplica(null,1/60,99);
  // Queda: a luz pisca, ele roda e cai de costas com as pernas dobradas.
  root.userData.quedaDur=1.15;let sons=0;
  root.userData.queda=(e,t)=>{
    const k=bonecoSuave(t,.12,.62);vivo=1-bonecoSuave(t,.05,.5);
    Object.assign(alvo,flrPoseVoa({y:-1.12*k*k,inclina:-.3*k,rola:2.75*k,cab:.5*k,ventre:-.5*k,pernas:-.9*k,asas:.8}));aplica(null,1/60,40);
    o.corpo.rotation.z=2.75*k;b.mat.userData.luz.value=t<.75?(Math.sin(t*40)>0?1.3:.3):Math.max(0,.3-(t-.75));const {x,z}=root.position;
    if(!sons&&t>.58){sons=1;pedraSom('vagalume-cai',{x,z});for(let i=0;i<12;i++)emit(x+rand(-.3,.3),.3,z+rand(-.3,.3),i%2?0xffc640:0xffe9a0,1,{speed:1.6,up:1.6,life:.6,size:.2,grav:-4});}
  };
  return root;
};
function flrLuzes(e){
  const a=e.acao,m=e.mesh.userData.lanterna.getWorldPosition(new THREE.Vector3());esgSom(e,'vagalume-solta');ringFx(m.x,m.z,0xffc640,.8,.2);emit(m.x,m.y,m.z,0xffe28a,10,{speed:2.6,up:.8,life:.3,size:.3,grav:0});
  for(const g of [-1,0,1]){const f=a.face+g*FLR_LUZ.abre;enemyShot(e,Math.sin(f),Math.cos(f),FLR_LUZ.velocidade,Math.round(e.T.dmg*FLR_LUZ.forca),0xffb52a,FLR_LUZ.raio,{trail:0xffd76a,life:1.6});}
}
function flrVagalume(e,dt,c){
  const a=e.acao,n=pedraNivel();
  if(a){
    const falta=(a.etapa.aviso-a.t)/tempoNow();
    if(!a.bateu&&(n.antecipa?falta>n.trava:a.t<a.etapa.aviso*.7)){const q=n.antecipa?pedraPreve(P,falta):P.pos;a.face=Math.atan2(q.x-e.pos.x,q.z-e.pos.z);}
    e.face=a.face;return;
  }
  e.face=Math.atan2(c.ux,c.uz);e.atk-=dt*c.slow;e.susto=(e.susto||0)-dt;
  const ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist),vel=e.T.speed*c.slow;
  if(e.atk<=0&&ve&&c.dist>FLR_LUZ.foge-.4&&c.dist<10&&pedraVezDeBater(e)&&enemies.filter(o=>o.type==='vagalume'&&o!==e&&o.acao&&!o.acao.bateu).length<2){
    esgSom(e,'vagalume-acende');
    esgAcao(e,'flr-luz',[{aviso:FLR_LUZ.aviso*pedraVaria(1,1.3),
      antes(k){if(Math.random()<.25+.5*k){const m=e.mesh.userData.lanterna.getWorldPosition(new THREE.Vector3()),t=rand(0,TAU);emit(m.x+.6*Math.cos(t),m.y+rand(-.3,.4),m.z+.6*Math.sin(t),k>.7?0xfff0b8:0xffc640,1,{speed:.3,up:.1,life:.28,size:.16+.2*k,grav:0});}},
      bate(){flrLuzes(e);},durante:()=>true}],{recupera:FLR_LUZ.apaga+.15,folga:rand(1.2,2)*n.pausa});return;
  }
  // Foge com um arranco curto quando alguém chega perto, e cansa por um instante.
  if(c.dist<FLR_LUZ.foge&&e.susto<=0){e.susto=2.2;e.fuga=.42;e.lado=Math.random()<.5?-1:1;esgSom(e,'vagalume-foge');}
  if((e.fuga||0)>0){e.fuga-=dt;const x=-c.ux+c.uz*e.lado*.6,z=-c.uz-c.ux*e.lado*.6,l=Math.hypot(x,z);moveE(e,x/l,z/l,vel*2.3,dt,true);return;}
  e.t=(e.t||0)+dt;if(e.t>2.4){e.t=0;e.strafe=-(e.strafe||1);}
  const s=e.strafe||(e.strafe=Math.random()<.5?1:-1);let x=-c.uz*s*.6,z=c.ux*s*.6;
  if(c.dist>FLR_LUZ.longe||!ve){x=c.ux;z=c.uz;}else if(c.dist<FLR_LUZ.perto){x-=c.ux*.7;z-=c.uz*.7;}
  moveE(e,x,z,vel,dt);
}
Object.assign(pedraReceitas,{
  'vagalume-acende':[.95,.45,{v:3,pri:3,min:.12,eco:.35},k=>{k.ton(523,.85,.14,{ate:784,tipo:'sine',at:.35,vib:.02,vibHz:9});k.ton(1046,.7,.05,{ate:1568,tipo:'sine',at:.45,em:.1});}],
  'vagalume-solta':[.5,.5,{v:3,pri:3,min:.06,eco:.4},k=>{for(let i=0;i<3;i++)k.modos(1175+190*i,'vidro',.25,.22,{em:.03*i});k.rui(.16,.3,{de:2600,ate:1200,q:1,at:.02});}],
  'vagalume-foge':[.3,.35,{v:3,pri:1,min:.15},k=>{k.rui(.26,.6,{de:700,ate:1700,q:1.4,at:.04});k.ton(660,.2,.08,{ate:880,tipo:'sine',at:.03});}],
  'vagalume-cai':[.5,.5,{v:3,pri:2,min:.06},k=>{k.modos(860,'osso',.12,.4,{});k.graos(5,.25,em=>k.modos(1500+500*k.sorte(),'vidro',.1,.1,{em}),1);k.baque(170,.08,.4,{ate:90});}]
});
if(florNova){
  AI.vagalume=flrVagalume;
  ETYPES.vagalume={ai:'vagalume',hp:95,speed:3.5,r:.5,dmg:18,h:2,color:0xffc640,build:()=>pedraActor('vagalume')};
}
