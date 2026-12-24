// Lobo do Gelo, pela imagem lobo-do-gelo-v1. Corpo de criaturas/lobo.glb, andar de esgotos-quadrupede.js.
// A matilha cerca o alvo e só um ataca por vez. Com quatro lobos ou mais, dois podem atacar juntos.
const gelGlbLobo=salasNovas?await loadPreviewModel('__GEL_LOBO__'):null;
const GEL_BOTE={aviso:.68,alcance:4.7,largura:1.05,salto:3.9,dura:.3,alto:.42};
const gelMatilha=()=>enemies.filter(o=>o.type==='lobo'&&!o.dead);
PEDRA_ATORES.lobo=()=>{
  const b=esgBonecoGlb('lobo',gelGlbLobo,.74),{root,salto}=b;root.scale.setScalar(.98);
  const m=esgAndar(b,{passo:1.25,ergue:.2,pesado:.45}),alvo=esgPose();
  const base=esgPose({y:.07,cab:.02,queixo:-.07}),corre=esgPose({y:.01,queixo:-.05,inclina:.03,cab:.16,cauda:.5}),
    arma=esgPose({y:-.24,z:-.3,inclina:.1,peito:.06,cab:-.22,queixo:.32,fA:-.25,fB:-.25,tA:.35,tB:.35,cauda:.55}),
    solta=esgPose({y:.02,z:.3,inclina:-.04,cab:-.12,queixo:.6,fA:-1.45,fB:-1.35,tA:1.15,tB:1.25,cauda:.85}),
    pousa=esgPose({y:-.2,z:.12,inclina:.14,cab:.12,queixo:.05,fA:-.45,fB:-.45,tA:.2,tB:.2,cauda:.6}),
    tonto=esgPose({y:-.12,rola:.12,cab:.4,queixo:.25});
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=11;
    if(e.st.stun>0){Object.assign(alvo,tonto);alvo.cabY=.25*Math.sin(S.clock*4+e.wob);}
    else if(a){
      if(!a.bateu){taxa=16;Object.assign(alvo,arma);alvo.cauda+=.08*Math.sin(S.clock*9);}
      else{taxa=30;esgLinha(alvo,[[0,solta],[GEL_BOTE.dura*.75,solta],[GEL_BOTE.dura+.08,pousa,BONECO_CURVA.cai],[.85,base]],a.pos);}
    }else for(const c of ESG_QUATRO)alvo[c]=base[c]+(corre[c]-base[c])*m.ritmo;
    const k=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);
    if(k>.01){alvo.z-=.14*k;alvo.cab-=.4*k;alvo.queixo+=.4*k;}
    m.aplica(e,dt,alvo,taxa);salto.position.y=.88+(e.alto||0);
    // A crina acende enquanto ele arma o bote.
    b.mat.userData.luz.value=a&&!a.bateu?1.45:.95;
  };
  m.aplica(null,1,base,99);
  root.userData.quedaDur=.9;let bateu=false;
  root.userData.queda=(e,t,q)=>{
    const L=q.lado;
    m.aplica(null,1/60,esgPose({y:-.74,rola:-1.45*L,cab:.12,cabY:.2*L,queixo:.3,fA:-.95,fB:-1.2,tA:1.1,tB:.85,cauda:.05,caudaY:.2*L}),3+t*20,0);
    salto.position.y=.88+.28*Math.sin(Math.PI*clamp(t/.42,0,1));b.mat.userData.luz.value=1-bonecoSuave(t,.1,.7);
    if(!bateu&&t>.4){bateu=true;pedraSom('queda-corpo',{x:root.position.x,z:root.position.z,vol:.6,tom:1.25});gelNeveSolta(root.position.x,root.position.z,10);}
  };
  return root;
};
const gelNeveSolta=(x,z,n=12)=>emit(x,.15,z,0xe8f3ff,n,{speed:2.3,up:2.2,life:.55,size:.32,grav:-7,spread:.6});
function gelLobo(e,dt,c){
  if(e.acao){e.face=e.acao.face;return;}
  e.face=Math.atan2(c.ux,c.uz);e.atk-=dt*c.slow;
  const vel=e.T.speed*c.slow,bando=gelMatilha(),n=bando.length,i=bando.indexOf(e),ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist);
  if(c.dist>7||!ve){moveE(e,c.ux,c.uz,vel,dt);return;}
  if(e.atk<=0&&c.dist>1.4&&c.dist<GEL_BOTE.alcance-.5&&pedraVezDeBater(e)&&bando.filter(o=>o.acao&&!o.acao.bateu).length<(n>3?1:0)+pedraNivel().juntos){
    // Pousa logo à frente de onde o alvo estava, para não parar dentro dele.
    const face=e.face,f=giganteFaixa(face,0,GEL_BOTE.alcance,GEL_BOTE.largura),[x,z]=giganteFrente(e,face,GEL_BOTE.alcance/2);let salta;
    esgSom(e,'lobo-rosna');
    esgAcao(e,'gel-bote',[{aviso:GEL_BOTE.aviso*pedraVaria(.95,1.25),x,z,areas:[f],bate(a){salta=esgSalta(e,a.face,clamp(Math.sqrt(d2(P.pos,e.pos))-.75,1.3,GEL_BOTE.salto),GEL_BOTE.dura,GEL_BOTE.alto);gelNeveSolta(e.pos.x,e.pos.z);esgSom(e,'lobo-morde');},durante:d=>salta(d)}],{recupera:.62,folga:rand(1.3,2.3)*pedraNivel().pausa,segue:{meio:GEL_BOTE.alcance/2,passo:.7}});
    return;
  }
  // Cerco: cada lobo tem um lugar em volta do alvo, e a roda gira devagar.
  const giro=(e.giro??=rand(-.35,.35))+S.clock*.35+i*TAU/n,ax=e.pos.x+c.ux*c.dist+Math.sin(giro)*3.5,az=e.pos.z+c.uz*c.dist+Math.cos(giro)*3.5,dx=ax-e.pos.x,dz=az-e.pos.z,l=Math.hypot(dx,dz);
  if(l<.35)return;
  // Longe do lugar ele corre para lá; perto, anda encarando o alvo.
  if(l>2.2)e.face=Math.atan2(dx,dz);
  moveE(e,dx/l,dz/l,vel*(l>2.2?.95:.5),dt);
}
Object.assign(pedraReceitas,{
  'lobo-rosna':[.7,.7,{v:3,pri:3,min:.12,eco:.3},k=>{k.rui(.6,.7,{de:620,ate:1500,q:1.6,at:.12});k.ton(230,.5,.22,{ate:300,tipo:'triangle',at:.1,vib:.08,vibHz:31});k.rui(.4,.3,{de:2400,ate:3400,q:1.2,em:.1,at:.12});}],
  'lobo-morde':[.24,.7,{v:3,pri:2,min:.06},k=>{k.rui(.06,.85,{de:2500,q:1.2});k.modos(1050,'osso',.05,.45,{em:.03});k.rui(.18,.4,{de:900,ate:2200,q:.8,em:.02,at:.04});}],
  'lobo-uiva':[2.1,.6,{v:1,pri:4,min:4,eco:.75},k=>{k.ton(370,.5,.3,{ate:585,tipo:'triangle',at:.14});k.ton(585,1.4,.34,{ate:490,tipo:'triangle',em:.42,at:.12,vib:.012,vibHz:5});k.rui(1.6,.16,{de:700,ate:1100,q:2.4,em:.15,at:.3});}]
});
if(salasNovas){
  AI.gelo=gelLobo;
  ETYPES.lobo={ai:'gelo',hp:36,speed:4.9,r:.48,dmg:9,h:1.5,color:0x9fdcff,build:()=>pedraActor('lobo')};
}
