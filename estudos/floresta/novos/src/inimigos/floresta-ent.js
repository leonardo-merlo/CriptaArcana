// Ent Adormecido, pela imagem ent-adormecido-v1. Corpo de criaturas/ent.glb, três pernas de raiz.
// Dorme de olhos fechados, igual a uma árvore, até alguém chegar perto ou bater. O braço enorme varre meia-lua. O lado do braço curto é o lado seguro.
const flrGlbEnt=florNova?await loadPreviewModel('__FLR_ENT__'):null;
const FLR_VARRE={aviso:1.1,alcance:4.1,abre:3.1,desvio:.5,forca:1.1},FLR_PISA={aviso:.95,raio:2.7,forca:.9},FLR_SONO={perto:3.3,acorda:1.35,cansa:16};
const FLR_ARVORE=['y','inclina','rola','bacia','gira','torsoX','torsoZ','olho','barba','aX','aY','aZ','a2','bX','bY','bZ','b2','b3','pisa','copa'];
const flrPoseEnt=(o={})=>Object.assign(Object.fromEntries(FLR_ARVORE.map(c=>[c,0])),o);
PEDRA_ATORES.ent=()=>{
  const b=esgBonecoGlb('ent',flrGlbEnt,.86),{root,salto,o,ossos}=b,C=BONECO_CURVA;root.scale.setScalar(1.06);b.mat.color.setScalar(.88);
  const base=flrPoseEnt({olho:.25}),anda=flrPoseEnt({olho:.2,torsoX:.08,barba:.06}),
    dorme=flrPoseEnt({y:-.1,olho:1,torsoX:.05,aX:.35,aZ:.75,a2:.4,bZ:-.42,b2:-.25,b3:-.2,copa:-.05}),
    arma=flrPoseEnt({olho:0,bacia:.25,gira:.72,torsoX:-.1,torsoZ:-.08,bZ:.16,b2:.1,aY:-.5,aZ:-.3,copa:.1}),varre=flrPoseEnt({olho:0,y:-.08,bacia:-.85,gira:-1.35,torsoX:.12,torsoZ:.06,bZ:-.03,b2:-.05,b3:.12,aY:.5,aZ:-.5,copa:-.15}),
    ergue=flrPoseEnt({olho:0,y:.05,inclina:-.16,torsoX:-.14,pisa:1,aZ:-.7,a2:-.4,bZ:.3,copa:.12}),pisa=flrPoseEnt({olho:0,y:-.13,inclina:.13,torsoX:.16,aZ:.3,bZ:-.08,copa:-.2}),
    tonto=flrPoseEnt({y:-.1,olho:.75,torsoX:.16,aZ:.4,bZ:-.1}),susto=flrPoseEnt({olho:0,y:.06,torsoX:-.14,aZ:-.8,a2:-.5,bZ:.3,b2:.1,copa:.2});
  const P=flrPoseEnt(dorme),alvo=flrPoseEnt(),mola=[0,1,2].map(()=>({x:{x:0,v:0},z:{x:0,v:0}})),mb={x:0,v:0},pos=n=>({y:o[n].position.y,z:o[n].position.z}),
    p0={bacia:pos('bacia'),palpebra:pos('palpebra'),q1:pos('q1'),q2:pos('q2'),q3:pos('q3')};let tempo=rand(0,9),andou=0,ultimo=null,ritmo=0,passo=0,antes=0;
  const aplica=(e,dt,taxa)=>{
    const k=1-Math.exp(-taxa*dt);for(const c of FLR_ARVORE)P[c]+=(alvo[c]-P[c])*k;tempo+=dt;
    if(e){const s=e.walk-(ultimo??e.walk);ultimo=e.walk;andou+=s;ritmo+=((s>1e-5?1:0)-ritmo)*(1-Math.exp(-8*dt));}
    const t=andou/1.5,resp=Math.sin(tempo*1.3);
    o.bacia.position.y=p0.bacia.y+P.y+.012*resp+ritmo*.035*Math.sin(t*TAU*3);o.bacia.rotation.set(P.inclina,P.bacia,P.rola+ritmo*.05*Math.sin(t*TAU),'YXZ');
    o.torso.rotation.set(P.torsoX+.018*resp,P.gira+ritmo*.07*Math.sin(t*TAU+1),P.torsoZ-ritmo*.05*Math.sin(t*TAU),'YXZ');
    o.palpebra.position.y=p0.palpebra.y-.066*P.olho;o.palpebra.position.z=p0.palpebra.z+.012*P.olho;
    // Três apoios: uma perna no ar de cada vez.
    [1,2,3].forEach((n,i)=>{
      const f=((t+i/3)%1+1)%1,ar=f<.34?Math.sin(f/.34*Math.PI):0,vai=f<.34?-1+2*f/.34:1-2*(f-.34)/.66,q=o['q'+n],pis=n===2?P.pisa:0;
      q.position.y=p0['q'+n].y+ritmo*.13*ar-P.y*.75+pis*.3;q.rotation.x=-ritmo*.24*vai-pis*.75;o['j'+n].rotation.x=ritmo*.2*ar+pis*.6;
    });
    o.bracoA.rotation.set(P.aX+.05*Math.sin(tempo*1.1),P.aY+ritmo*.15*Math.sin(t*TAU),P.aZ+.04*resp,'YXZ');o.anteA.rotation.set(0,0,P.a2);o.maoA.rotation.x=.12*Math.sin(tempo*1.7);
    o.bracoB.rotation.set(P.bX,P.bY+ritmo*.12*Math.sin(t*TAU),P.bZ+ritmo*.05,'YXZ');o.anteB.rotation.set(0,0,P.b2);o.maoB.rotation.set(0,0,P.b3+ritmo*.1*Math.sin(t*TAU));
    // Copas e barba atrasam em relação ao tronco.
    const g=P.gira+P.bacia,v=dt>0?clamp((g-antes)/dt,-9,9):0;antes=g;
    mola.forEach((m,i)=>o['copa'+(i+1)].rotation.set(bonecoMola(m.x,P.copa+.05*Math.sin(tempo*1.6+i*2)-P.torsoX*.6,dt,70,5),0,bonecoMola(m.z,-.05*v+.05*Math.sin(tempo*1.9+i),dt,70,5)));
    o.barba.rotation.set(bonecoMola(mb,P.barba-P.torsoX*.9-P.inclina,dt,60,6),0,clamp(-.05*v,-.4,.4));
  };
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=6,luz=1;
    if(e.dorme){taxa=3;Object.assign(alvo,dorme);luz=0;alvo.torsoX+=.02*Math.sin(tempo*.9);}
    else if(e.acorda>0){taxa=12;const k=1-e.acorda/FLR_SONO.acorda;bonecoCanais(alvo,k<.3?dorme:k<.75?susto:base);alvo.olho=k<.3?1-k:k<.75?.1:.25;luz=k<.3?.4:2;if(k<.6)alvo.rola=.03*Math.sin(tempo*42);}
    else if(e.st.stun>0){Object.assign(alvo,tonto);alvo.rola=.06*Math.sin(S.clock*3+e.wob);luz=.6;}
    else if(a){
      taxa=22;const k=Math.min(1,a.t/a.etapa.aviso),[x,y]=a.nome==='flr-varre'?[arma,varre]:[ergue,pisa];luz=1+1.4*(a.bateu?0:k);
      if(!a.bateu){flrEntLinha(alvo,[[0,base],[.5,x,C.solta],[.86,x],[1,a.nome==='flr-varre'?flrEntMeio(x,y,.55):y,C.cai]],k);if(k>.5&&k<.86)alvo.rola+=.012*Math.sin(tempo*40);}
      else flrEntLinha(alvo,[[0,a.nome==='flr-varre'?flrEntMeio(x,y,.55):y],[.14,y,C.solta],[.55,y],[1.3,base]],a.pos);
    }else for(const c of FLR_ARVORE)alvo[c]=base[c]+(anda[c]-base[c])*ritmo;
    if(!e.dorme&&!(e.acorda>0)&&(tempo%4.3)<.16)alvo.olho=1;
    const q=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);if(q>.01){alvo.torsoX-=.12*q;alvo.copa-=.3*q;}
    aplica(e,dt,taxa);b.mat.userData.luz.value=luz;
    const n=Math.floor(andou/.5);if(n!==passo){passo=n;if(ritmo>.5){esgSom(e,'ent-passo');flrTerra(e.pos.x+rand(-.5,.5),e.pos.z+rand(-.4,.6),3,.6);}}
  };
  Object.assign(alvo,dorme);aplica(null,1/60,99);
  // Queda: os olhos fecham, as pernas cedem e ele tomba de lado, como árvore cortada.
  root.userData.quedaDur=1.7;let sons=0;
  root.userData.queda=(e,t,q)=>{
    const L=q.lado,k=bonecoSuave(t,.45,1.15)**1.6;Object.assign(alvo,flrPoseEnt({y:-.12,olho:Math.min(1,t*3),torsoX:-.1*(1-k),aZ:-.4,a2:-.3,bZ:.3*(1-k),copa:.25*Math.sin(t*9)*(1-k)}));ritmo=0;aplica(null,1/60,14);
    salto.rotation.z=-1.38*k*L;salto.position.y=.88*Math.cos(1.38*k)+.42*k;salto.position.x=.88*Math.sin(1.38*k)*L;b.mat.userData.luz.value=1-bonecoSuave(t,.1,.7);
    const {x,z}=root.position;if(!sons){sons=1;pedraSom('ent-racha',{x,z});}
    if(sons===1&&t>1.1){sons=2;pedraSom('ent-tomba',{x,z});shake(.3);flrTerra(x,z,26,1.4);flrFolhas(x,z,22);}
  };
  return root;
};
const bonecoCanais=(s,a)=>Object.assign(s,a);
const flrEntMeio=(a,b,k)=>Object.fromEntries(FLR_ARVORE.map(c=>[c,a[c]+(b[c]-a[c])*k]));
function flrEntLinha(s,chaves,t){
  let i=1;while(i<chaves.length-1&&t>chaves[i][0])i++;const a=chaves[i-1],b=chaves[i],k=(b[2]||BONECO_CURVA.suave)(clamp((t-a[0])/(b[0]-a[0]),0,1));for(const c of FLR_ARVORE)s[c]=a[1][c]+(b[1][c]-a[1][c])*k;
}
const flrFolhas=(x,z,n=10,y=2.2)=>{for(let i=0;i<n;i++)emit(x+rand(-1,1),y+rand(-.6,.6),z+rand(-1,1),[0x7fc13a,0xa6dc55,0x4f8a2a][i%3],1,{speed:.9,up:.4,life:rand(.8,1.5),size:rand(.22,.36),grav:-1.6});};
function flrEnt(e,dt,c){
  e.kb.multiplyScalar(Math.exp(-16*dt));
  if(e.dorme===undefined){e.dorme=true;e.face=e.mesh.rotation.y||Math.atan2(c.ux,c.uz);}
  if(e.dorme){
    e.sono=(e.sono||0)+dt*(enemies.some(o=>!o.dead&&o!==e&&!o.dorme)?0:1);
    if(Math.random()<dt*1.2)flrFolhas(e.pos.x,e.pos.z,1,2.8);
    if(e.hp<e.maxHp||e.sono>FLR_SONO.cansa||pedraVivos().some(p=>Math.hypot(p.pos.x-e.pos.x,p.pos.z-e.pos.z)<FLR_SONO.perto)){e.dorme=false;e.acorda=FLR_SONO.acorda;e.atk=.2;esgSom(e,'ent-acorda');flrFolhas(e.pos.x,e.pos.z,16);}
    return;
  }
  if(e.acorda>0){e.acorda-=dt;e.face+=clamp(pedraVolta(e.face,Math.atan2(c.ux,c.uz)),-2*dt,2*dt);return;}
  const a=e.acao,n=pedraNivel(),quer=Math.atan2(c.ux,c.uz);if(a){e.face=a.face;return;}
  const vira=2.4*n.passo*dt*c.slow;e.face+=clamp(pedraVolta(e.face,quer),-vira,vira);e.atk-=dt*c.slow;
  const torto=pedraVolta(e.face,quer),ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist);
  if(e.atk<=0&&ve&&pedraVezDeBater(e)){
    // Pisa em quem está colado ou no lado do braço curto. Varre quem está na frente ou do lado do braço enorme.
    if(c.dist<2.7&&(torto<-.6||e.ultimo==='varre'||Math.random()<.35)){
      e.ultimo='pisa';esgSom(e,'ent-range');const [x,z]=giganteFrente(e,e.face,.5);
      esgAcao(e,'flr-pisa',[{aviso:FLR_PISA.aviso*pedraVaria(1,1.3),forca:FLR_PISA.forca,x,z,areas:[{inner:0,outer:FLR_PISA.raio,width:TAU,angle:0}],
        bate(a,x,z){giganteImpacto(x,z,1.5,{pedras:14,forca:.32,cor:0x9a7450});ringFx(x,z,0xc99a66,FLR_PISA.raio,.35);flrTerra(x,z,20,1.3);flrFolhas(e.pos.x,e.pos.z,5);esgSom(e,'ent-pisa');}}],{recupera:.95,folga:rand(.7,1.2)*n.pausa,face:e.face});return;
    }
    if(c.dist<3.8&&Math.abs(torto-.4)<1.2){
      e.ultimo='varre';esgSom(e,'ent-range',{tom:.9});const area=attackSector(0,FLR_VARRE.alcance,e.face+FLR_VARRE.desvio,FLR_VARRE.abre);
      esgAcao(e,'flr-varre',[{aviso:FLR_VARRE.aviso*pedraVaria(1,1.3),forca:FLR_VARRE.forca,areas:[area],
        bate(a){const ar=a.etapa.areas[0];giganteRastro(e,ar,-1,.3);esgSom(e,'ent-varre');for(let i=0;i<12;i++){const g=ar.angle-ar.width/2+ar.width*i/11,[x,z]=giganteFrente(e,g,rand(2.8,3.9));flrTerra(x,z,3,.9);}flrFolhas(e.pos.x,e.pos.z,6);}}],{recupera:1.15,folga:rand(.8,1.4)*n.pausa,face:e.face});return;
    }
  }
  if(c.dist>2.2||!ve)moveE(e,Math.sin(e.face)*.4+c.ux*.6,Math.cos(e.face)*.4+c.uz*.6,e.T.speed*c.slow,dt);
}
Object.assign(pedraReceitas,{
  'ent-passo':[.3,.45,{v:3,pri:1,min:.14},k=>{k.baque(118,.12,.7,{ate:58});k.modos(300,'osso',.06,.25,{em:.02});}],
  'ent-acorda':[1.4,.7,{v:2,pri:4,min:.3,eco:.35},k=>{k.graos(14,1,em=>k.modos(420+500*k.sorte(),'osso',.05,.28,{em}),1);k.ton(147,1.2,.26,{ate:196,tipo:'triangle',at:.4,vib:.02,vibHz:4});k.rui(1.1,.3,{de:2600,ate:4200,q:.8,at:.3});}],
  'ent-range':[.9,.55,{v:2,pri:3,min:.2,eco:.25},k=>{k.graos(10,.7,em=>k.modos(360+260*em+200*k.sorte(),'osso',.06,.3,{em}),1);k.ton(165,.8,.16,{ate:220,tipo:'triangle',at:.25});}],
  'ent-varre':[.6,.75,{v:2,pri:3,min:.08},k=>{k.rui(.46,.9,{de:380,ate:1400,q:.8,at:.08});k.rui(.4,.35,{de:3000,ate:2000,q:.9,em:.08,at:.06});k.graos(8,.35,em=>k.rui(.03,.25,{de:1800,q:1.4,em:.1+em}));}],
  'ent-pisa':[.65,.85,{v:2,pri:3,min:.08,eco:.2},k=>{k.baque(104,.24,1,{ate:42});k.rui(.24,.55,{de:1300,ate:320,q:.7});k.modos(260,'osso',.12,.4,{});}],
  'ent-racha':[.8,.6,{v:2,pri:3,min:.1},k=>{k.graos(16,.7,em=>k.modos(500+700*k.sorte(),'osso',.04,.32,{em}),1);k.rui(.6,.3,{de:900,ate:1700,q:1.2,at:.2});}],
  'ent-tomba':[.9,.85,{v:2,pri:3,min:.1,eco:.3},k=>{k.baque(96,.32,1,{ate:38});k.rui(.4,.6,{de:1100,ate:280,q:.7});k.rui(.8,.35,{de:3400,ate:2400,q:.8,em:.05,at:.05});}]
});
if(florNova){
  AI.ent=flrEnt;
  ETYPES.ent={ai:'ent',hp:360,speed:1.9,r:.95,dmg:22,h:3.2,color:0x9bd043,build:()=>pedraActor('ent')};
}
