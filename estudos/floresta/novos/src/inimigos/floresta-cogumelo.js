// Cogumelo Velho, pela imagem cogumelo-velho-v1. Corpo de criaturas/cogumelo.glb, no boneco dos humanos com o chapéu solto.
// Lento e resmungão. Cai sentado e solta um anel baixo de esporos. De perto dá um tapa pesado.
const flrGlbCogumelo=florNova?await loadPreviewModel('__FLR_COGUMELO__'):null;
const FLR_ESPOROS={aviso:1.15,raio:3.7,dentro:1.15,forca:.8,dura:2.2,mordida:.16},FLR_TAPA={aviso:.85,alcance:2.9,abre:1.9,forca:1.05};
const FLR_MED_COGUMELO={braco:[.46,.39],perna:[.21,.19],tornozelo:.12,sola:.2,ciclo:.72,apoio:.62,largura:.32,ergue:.09,balanca:.03,bracos:.14,joelho:.5};
PEDRA_ATORES.cogumelo=()=>{
  const b=esgBonecoGlb('cogumelo',flrGlbCogumelo,.8),{root,salto,o}=b,C=BONECO_CURVA;b.mat.color.setScalar(.72);
  const base=bonecoPose(null,{quadril:[0,.5,0],bacia:[-.04,0,0],torso:[.02,0,0],cabeca:[-.16,0,0],maoA:[-.86,.2,.12],giraA:[-.12,-.25,-.1],maoB:[.86,.2,.12],giraB:[-.12,.25,.1],peA:[-.33,0,.04],rotA:[0,-.25,0],peB:[.33,0,.04],rotB:[0,.25,0],extra:[.04,-.5,.5]}),
    anda=bonecoPose(base,{quadril:[0,.49,.02],bacia:[.05,0,0],cabeca:[-.2,0,0],maoA:[-.86,.24,.1],maoB:[.86,.24,.1]}),
    ergue=bonecoPose(base,{quadril:[0,.62,-.05],bacia:[-.12,0,0],torso:[-.14,0,0],cabeca:[-.3,0,0],maoA:[-.92,1.35,.3],giraA:[-2.2,0,-.3],maoB:[.92,1.35,.3],giraB:[-2.2,0,.3],extra:[.3,-.5,.5]}),
    senta=bonecoPose(base,{quadril:[0,.36,-.16],bacia:[-.2,0,0],torso:[-.02,0,0],cabeca:[-.12,0,0],maoA:[-.98,.14,.34],giraA:[-.35,-.5,-.1],maoB:[.98,.14,.34],giraB:[-.35,.5,.1],peA:[-.38,.12,.36],rotA:[-1.15,-.35,0],peB:[.38,.12,.36],rotB:[-1.15,.35,0],extra:[.42,-.5,.5]}),
    puxa=bonecoPose(base,{quadril:[-.04,.5,-.06],bacia:[-.05,-.45,0],torso:[-.05,-.5,-.05],cabeca:[-.15,.6,0],maoA:[-1.05,1.15,-.35],giraA:[-1.9,.2,-.3],maoB:[.78,.35,.35],extra:[.3,-.5,.5]}),
    tapa=bonecoPose(base,{quadril:[.04,.45,.08],bacia:[.12,.35,0],torso:[.16,.55,.04],cabeca:[-.25,-.55,0],maoA:[-.05,.42,1.02],giraA:[-1.3,0,.5],maoB:[.95,.35,-.1],peA:[-.34,0,.2],extra:[.35,-.5,.5]}),
    tonta=bonecoPose(base,{quadril:[0,.44,-.05],bacia:[.08,0,.08],cabeca:[.1,.1,.15],extra:[.3,-.5,.5]});
  const alvo=bonecoPose(base),m=bonecoMarionete(b,FLR_MED_COGUMELO,base),abaX={x:0,v:0},abaZ={x:0,v:0};let antes=[0,0],passo=0;
  const chapeu=dt=>{
    // O chapéu atrasa em relação à cabeça, como uma mola.
    const y=m.C[1],z=m.C[9]+m.C[3]+m.C[6];const vy=dt>0?(y-antes[0])/dt:0,vz=dt>0?(z-antes[1])/dt:0;antes=[y,z];
    o.chapeu.rotation.set(clamp(bonecoMola(abaX,clamp(vy*.1-vz*.06,-.3,.3),dt,95,6),-.28,.28),0,clamp(bonecoMola(abaZ,.05*Math.sin(m.anda/FLR_MED_COGUMELO.ciclo*TAU)*m.ritmo,dt,80,7),-.2,.2));
  };
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=8,luz=1;
    if(e.st.stun>0){alvo.set(tonta);alvo[11]+=.12*Math.sin(S.clock*3+e.wob);}
    else if(a?.nome==='flr-esporos'){
      const k=Math.min(1,a.t/a.etapa.aviso);taxa=24;
      if(!a.bateu){bonecoLinha(alvo,[[0,base],[.42,ergue,C.solta],[.86,ergue],[1,senta,C.cai]],k);luz=1+k;if(k<.86)alvo[1]+=.03*Math.sin(a.t*30)*k;}
      else{bonecoLinha(alvo,[[0,senta],[FLR_ESPOROS.dura*.62,senta],[FLR_ESPOROS.dura*.62+.55,base]],a.pos);alvo[1]+=.02*Math.sin(a.pos*8);}
    }else if(a){const k=Math.min(1,a.t/a.etapa.aviso);taxa=24;if(!a.bateu)bonecoLinha(alvo,[[0,base],[.55,puxa,C.solta],[.86,puxa],[1,tapa,C.cai]],k);else bonecoLinha(alvo,[[0,tapa],[.3,tapa],[.9,base]],a.pos);}
    else{bonecoMistura(alvo,base,anda,m.ritmo);const r=S.clock*1.3+e.wob;alvo[1]+=.012*Math.sin(r);alvo[6]+=.03*Math.sin(r);alvo[11]+=.04*Math.sin(r*.5);alvo[36]+=.05*Math.sin(r);}
    m.chega(alvo,dt,taxa);m.passos(e,dt);m.golpe(e,dt,.5);m.olha(e);m.aplica();chapeu(dt);
    const n=Math.floor(m.anda/(FLR_MED_COGUMELO.ciclo/2));if(n!==passo){passo=n;if(m.ritmo>.5)esgSom(e,'cogumelo-passo');}
    b.mat.userData.luz.value=luz;
  };
  m.aplica();
  // Queda: senta, o chapéu escorrega para a frente e ele tomba para trás, soltando um último sopro.
  const deita=bonecoPose(senta,{quadril:[0,.42,-.3],bacia:[-1.35,0,.05],torso:[-.1,0,0],cabeca:[.1,.2,.1],maoA:[-1,.16,-.5],giraA:[1,0,0],maoB:[1,.16,-.5],giraB:[1,0,0],peA:[-.38,.3,.2],rotA:[-1.4,-.3,0],peB:[.38,.3,.2],rotB:[-1.4,.3,0]});
  root.userData.quedaDur=1.35;let ini,sons=0;
  root.userData.queda=(e,t)=>{
    ini??=Float32Array.from(m.C);bonecoLinha(m.C,[[0,ini],[.42,senta,C.cai],[.6,senta],[1.05,deita,C.cai],[1.35,deita]],t);m.P.set(m.C);m.ritmo=0;m.aplica();
    o.chapeu.rotation.x=.3*bonecoSuave(t,.35,.55)*(1-bonecoSuave(t,.7,1.05));b.mat.userData.luz.value=1-bonecoSuave(t,.2,1);const {x,z}=root.position;
    if(!sons&&t>.4){sons=1;pedraSom('cogumelo-senta',{x,z,vol:.6});}if(sons===1&&t>1){sons=2;pedraSom('queda-corpo',{x,z,tom:.8});flrTerra(x,z,12);flrEsporo(x,z,14,1.2);}
  };
  return root;
};
const flrEsporo=(x,z,n=8,abre=.6)=>{for(let i=0;i<n;i++)emit(x+rand(-abre,abre),rand(.1,.5),z+rand(-abre,abre),i%3?0xd8a82c:0xf4d668,1,{speed:.4,up:.5,life:rand(.6,1.1),size:rand(.5,1),grav:0});};
// Nuvem baixa em anel. Cresce, fica no chão e some. Quem pisa nela perde pouca vida, uma vez por segundo.
function flrAnel(e,x,z){
  const {dentro,raio,dura,mordida}=FLR_ESPOROS,n=X.low?30:48,mat=pedraFixo('flr-nuvem',()=>std(0xc9992a,{flatShading:true,transparent:true,opacity:.82,emissive:0x6a4808,emissiveIntensity:.55})),geo=G('flr-nuvem',()=>new THREE.IcosahedronGeometry(.5,1)),
    im=new THREE.InstancedMesh(geo,mat,n),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),U=new THREE.Vector3(),pts=Array.from({length:n},(_,i)=>({a:i/n*TAU+rand(-.08,.08),r:rand(.45,1),s:rand(.5,1),g:rand(0,6)})),toca=new Map();
  im.frustumCulled=false;
  const g=pedraFx({x,z},dura,(o,k,dt)=>{
    const t=k*dura,abre=1-(1-clamp(t/.3,0,1))**3,some=1-bonecoSuave(t,dura-.6,dura);
    pts.forEach((p,i)=>{const r=dentro+(raio-dentro)*p.r*abre+.12*Math.sin(t*2+p.g),s=p.s*(.35+.65*abre)*some;im.setMatrixAt(i,M.compose(V.set(Math.sin(p.a)*r,.26*s+.08*Math.sin(t*3+p.g),Math.cos(p.a)*r),Q.setFromEuler(E.set(p.g+t*.5,p.g*2+t*.3,0)),U.set(s*1.15,s*.72,s*1.15)));});im.instanceMatrix.needsUpdate=true;
    if(t>.45&&some>.5&&!e.dead)eachPlayer(p=>{const d=Math.hypot(p.pos.x-x,p.pos.z-z);if(d<dentro||d>raio||p.leap||S.time-(toca.get(p)??-9)<1)return;toca.set(p,S.time);if(hurtPlayer(Math.round(e.T.dmg*mordida),e)===true){p.slowT=Math.max(p.slowT||0,.6);p.slowK=Math.min(p.slowK??1,.75);}});
    if(k>=1)im.dispose();
  });
  g.add(im);
}
function flrCogumelo(e,dt,c){
  e.kb.multiplyScalar(Math.exp(-14*dt));
  const a=e.acao,n=pedraNivel(),quer=Math.atan2(c.ux,c.uz);if(a){e.face=a.face;return;}
  const vira=2.8*n.passo*dt*c.slow;e.face+=clamp(pedraVolta(e.face,quer),-vira,vira);e.atk-=dt*c.slow;
  const torto=Math.abs(pedraVolta(e.face,quer)),ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist);
  if(e.atk<=0&&ve&&pedraVezDeBater(e)){
    const perto=pedraVivos().filter(p=>Math.hypot(p.pos.x-e.pos.x,p.pos.z-e.pos.z)<FLR_ESPOROS.raio-.2).length;
    if(perto&&(perto>1||torto>1||e.ultimo==='tapa'||c.dist>2.5)){
      e.ultimo='esporos';esgSom(e,'cogumelo-incha');
      // O meio fica livre: quem está colado nele escapa do anel, mas não do corpo.
      esgAcao(e,'flr-esporos',[{aviso:FLR_ESPOROS.aviso*pedraVaria(1,1.25),forca:FLR_ESPOROS.forca,areas:[{inner:0,outer:FLR_ESPOROS.raio,width:TAU,angle:0}],
        bate(a,x,z){esgSom(e,'cogumelo-senta');esgSom(e,'cogumelo-sopra');flrTerra(x,z,14);flrAnel(e,x,z);shake(.16);}}],{recupera:FLR_ESPOROS.dura*.62+.5,folga:rand(1.3,2)*n.pausa,face:e.face});return;
    }
    if(c.dist<2.6&&torto<.8){
      e.ultimo='tapa';esgSom(e,'cogumelo-geme');const area=attackSector(0,FLR_TAPA.alcance,e.face,FLR_TAPA.abre);
      esgAcao(e,'flr-tapa',[{aviso:FLR_TAPA.aviso*pedraVaria(1,1.3),forca:FLR_TAPA.forca,areas:[area],bate(a){giganteRastro(e,a.etapa.areas[0],1);esgSom(e,'cogumelo-tapa');const [x,z]=giganteFrente(e,a.face,1.4);flrTerra(x,z,8);}}],{recupera:.95,folga:rand(.7,1.3)*n.pausa,face:e.face,segue:{passo:1}});return;
    }
  }
  if(c.dist>1.7||!ve)moveE(e,c.ux,c.uz,e.T.speed*c.slow,dt);
}
Object.assign(pedraReceitas,{
  'cogumelo-passo':[.2,.35,{v:3,pri:1,min:.12},k=>{k.baque(150,.08,.5,{ate:80});k.rui(.12,.3,{de:800,ate:420,q:.8,at:.02});}],
  'cogumelo-geme':[.8,.55,{v:3,pri:3,min:.2,eco:.2},k=>{k.ton(262,.7,.24,{ate:208,tipo:'triangle',at:.12,vib:.03,vibHz:5});k.ton(392,.6,.08,{ate:311,tipo:'sine',at:.15,vib:.03,vibHz:5});}],
  'cogumelo-incha':[1,.55,{v:2,pri:3,min:.2,eco:.2},k=>{k.ton(196,.9,.2,{ate:330,tipo:'triangle',at:.3,vib:.02,vibHz:6});k.rui(.9,.35,{de:500,ate:1900,q:1.3,at:.4});}],
  'cogumelo-senta':[.4,.7,{v:2,pri:3,min:.1},k=>{k.baque(118,.18,.8,{ate:52});k.rui(.2,.4,{de:900,ate:300,q:.7});}],
  'cogumelo-sopra':[1.1,.5,{v:2,pri:3,min:.1,eco:.3},k=>{k.rui(1,.6,{de:3200,ate:1200,q:.7,at:.05});k.graos(9,.6,em=>k.modos(1900+900*k.sorte(),'vidro',.08,.06,{em}),1);}],
  'cogumelo-tapa':[.35,.65,{v:3,pri:3,min:.06},k=>{k.rui(.24,.7,{de:600,ate:1800,q:.9,at:.05});k.baque(170,.1,.6,{ate:80,em:.06});}]
});
if(florNova){
  AI.cogumelo=flrCogumelo;
  ETYPES.cogumelo={ai:'cogumelo',hp:215,speed:1.9,r:.72,dmg:15,h:2.2,color:0xd8a82c,build:()=>pedraActor('cogumelo')};
}
