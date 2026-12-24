// Múmia, pela imagem mumia-v1. Corpo de criaturas/mumia.glb, no mesmo boneco dos humanos, com um braço maior que o outro.
// Lenta e pesada. Ergue o braço enorme e bate no chão. De longe, a pancada levanta uma fileira de pedras até o alvo.
const desGlbMumia=desNova?await loadPreviewModel('__DES_MUMIA__'):null;
const DES_PANCADA={aviso:.95,ini:.4,alcance:3.5,largura:2.1,forca:1.2},DES_FILEIRA={aviso:1.15,ini:1.2,alcance:7.6,largura:1.35,forca:.7,min:3.4},DES_VARRE={aviso:.78,raio:3,abre:4.4,forca:.8};
const DES_MED_MUMIA={bracoA:[.44,.38],bracoB:[.58,.54],perna:[.41,.4],tornozelo:.13,sola:.2,ciclo:1.15,apoio:.66,largura:.21,ergue:.1,balanca:.05,bracos:.12,joelho:.35};
PEDRA_ATORES.mumia=()=>{
  const b=esgBonecoGlb('mumia',desGlbMumia,.78),{root,salto,o}=b;root.scale.setScalar(1.14);b.mat.color.setRGB(.62,.52,.42);const C=BONECO_CURVA;
  const base=bonecoPose(null,{quadril:[0,.86,-.06],bacia:[.22,0,.03],torso:[.4,.12,.1],cabeca:[-.5,-.1,-.08],maoA:[-.72,.78,.34],giraA:[-.35,.3,-.2],maoB:[.74,.46,.42],giraB:[-.12,-.15,.06],peA:[-.24,0,.14],rotA:[0,-.2,0],peB:[.24,0,-.1],rotB:[0,.25,0],extra:[.05,-.3,.5]});
  const anda=bonecoPose(base,{quadril:[0,.83,.02],bacia:[.3,0,.02],torso:[.44,.05,.1],cabeca:[-.6,0,-.06],maoA:[-.6,1,.56],giraA:[-1,.2,0],maoB:[.72,.46,.36]});
  const ergue=bonecoPose(base,{quadril:[-.05,.92,-.14],bacia:[-.04,.12,-.05],torso:[-.16,.34,-.2],cabeca:[-.05,-.35,.1],maoA:[-.72,.9,.45],giraA:[-.8,.2,0],maoB:[.55,2.42,-.2],giraB:[2.9,0,.15],peA:[-.28,0,.28],peB:[.28,0,-.24],extra:[.35,-.3,.4]});
  const bate=bonecoPose(base,{quadril:[.04,.62,.2],bacia:[.5,-.1,.02],torso:[.62,-.22,.14],cabeca:[-.75,.25,-.1],maoA:[-.85,.95,-.25],giraA:[.5,.2,-.6],maoB:[.34,.42,1.3],giraB:[-.3,0,0],peA:[-.3,0,.44],peB:[.3,0,-.42],rotB:[.4,.2,0],extra:[.45,-.3,.3]});
  const torce=bonecoPose(base,{quadril:[0,.78,-.05],bacia:[.16,.3,0],torso:[.2,.75,.05],cabeca:[-.35,-.85,0],maoA:[-.4,1,.6],giraA:[-1.2,.2,0],maoB:[1.05,1.05,-.65],giraB:[.7,.4,.5],peA:[-.32,0,.18],peB:[.32,0,-.16],extra:[.25,-.3,.4]});
  const varre=bonecoPose(base,{quadril:[0,.74,.06],bacia:[.22,-.35,0],torso:[.34,-.75,.05],cabeca:[-.45,.8,0],maoA:[-.85,1.05,-.3],giraA:[.3,.3,-.6],maoB:[-.12,.95,1.12],giraB:[-1.35,0,.9],peA:[-.32,0,.1],peB:[.32,0,.12],extra:[.45,-.3,.3]});
  const tonta=bonecoPose(base,{quadril:[0,.76,-.08],torso:[.6,0,.16],cabeca:[.2,.1,.3],extra:[.4,-.3,.4]});
  const alvo=bonecoPose(base),m=bonecoMarionete(b,DES_MED_MUMIA,base);let passo=0;
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=7,luz=1;
    if(e.st.stun>0){alvo.set(tonta);alvo[11]+=.12*Math.sin(S.clock*3+e.wob);}
    else if(a){
      taxa=24;const k=Math.min(1,a.t/a.etapa.aviso);luz=1+1.2*(a.bateu?0:k);
      if(a.nome==='des-varre'){if(!a.bateu)bonecoLinha(alvo,[[0,base],[.55,torce],[.84,torce],[1,varre,C.cai]],k);else bonecoLinha(alvo,[[0,varre],[.34,varre],[.95,base]],a.pos);}
      else if(!a.bateu){bonecoLinha(alvo,[[0,base],[.5,ergue,C.solta],[.87,ergue],[1,bate,C.cai]],k);if(k>.5&&k<.87)alvo[19]+=.02*Math.sin(S.clock*36);}
      else bonecoLinha(alvo,[[0,bate],[.5,bate],[1.15,base]],a.pos);
    }else{bonecoMistura(alvo,base,anda,m.ritmo);alvo[8]+=.04*Math.sin(S.clock*1.1+e.wob);alvo[1]+=.012*Math.sin(S.clock*1.4+e.wob);alvo[11]+=.06*Math.sin(S.clock*.7+e.wob);}
    m.chega(alvo,dt,taxa);m.passos(e,dt);m.golpe(e,dt,.55);m.olha(e);m.aplica();m.saia(dt);
    const n=Math.floor(m.anda/(DES_MED_MUMIA.ciclo/2));if(n!==passo){passo=n;if(m.ritmo>.5){esgSom(e,'mumia-passo');desPoeira(e.pos.x,e.pos.z,3,.5);}}
    b.mat.userData.luz.value=luz;
  };
  m.aplica();
  const joelhos=bonecoPose(base,{quadril:[0,.5,-.05],bacia:[.3,.1,.06],torso:[.5,-.1,.12],cabeca:[.15,.15,.15],maoA:[-.6,.5,.4],maoB:[.7,.36,.6],peA:[-.24,.06,-.4],rotA:[1.2,0,0],peB:[.24,.06,-.45],rotB:[1.2,0,0],extra:[.45,-.3,.4]}),
    chao=bonecoPose(joelhos,{quadril:[0,.28,-.25],bacia:[1.36,.05,.05],torso:[.12,.08,.04],cabeca:[-.35,.45,.1],maoA:[-.75,.1,.6],giraA:[-1.4,.3,0],maoB:[.7,.28,.95],giraB:[-1.4,-.2,0],peA:[-.24,.08,-.95],rotA:[1.45,0,0],peB:[.24,.08,-1],rotB:[1.45,0,0]});
  root.userData.quedaDur=1.5;let inicio,sons=0;
  root.userData.queda=(e,t)=>{
    inicio??=Float32Array.from(m.C);bonecoLinha(m.C,[[0,inicio],[.5,joelhos,C.cai],[.7,joelhos],[1.1,chao,C.cai],[1.5,chao]],t);
    m.P.set(m.C);m.ritmo=0;m.aplica();b.mat.userData.luz.value=1-bonecoSuave(t,.2,1);const {x,z}=root.position;
    if(!sons&&t>.46){sons=1;pedraSom('mumia-passo',{x,z,vol:1.3});desPoeira(x,z,8);}
    if(sons===1&&t>1.06){sons=2;pedraSom('queda-corpo',{x,z,vol:1.1,tom:.8});desPoeira(x,z,24,1.2);}
  };
  return root;
};
// Lascas do piso que saltam em fila. Sobem de uma vez e afundam de volta.
function desPedras(pts,dura=1.05){
  const mat=pedraFixo('des-lasca',()=>std(0xb98a62,{flatShading:true})),g=pedraFx({x:0,z:0},dura,(o,k)=>{const t=k*dura;o.children.forEach(m=>{const q=m.userData,h=clamp((t-q.de)/.09,0,1)*(1-bonecoSuave(t,dura-.3,dura));m.position.y=-1.1+1.1*h*q.k;m.visible=h>.01;});});
  for(const p of pts){const m=new THREE.Mesh(G('des-lasca',()=>new THREE.ConeGeometry(.34,1.35,5).translate(0,.45,0)),mat);m.position.set(p.x,-1.1,p.z);m.rotation.set(rand(-.35,.35),rand(0,6),rand(-.35,.35));m.scale.setScalar(p.k);m.userData={de:p.de||0,k:p.k};m.castShadow=true;g.add(m);}
}
function desMumia(e,dt,c){
  e.kb.multiplyScalar(Math.exp(-12*dt));
  const a=e.acao,n=pedraNivel(),quer=Math.atan2(c.ux,c.uz);if(a){e.face=a.face;return;}
  const caca=n.antecipa>0,vira=(caca?3.2*n.passo:2.6)*dt*c.slow;e.face+=clamp(pedraVolta(e.face,quer),-vira,vira);e.atk-=dt*c.slow;
  const torto=Math.abs(pedraVolta(e.face,quer)),ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist),face=e.face;
  e.cercado=c.dist<2.8&&torto>.7?(e.cercado||0)+dt:0;
  if(e.atk<=0&&ve&&pedraVezDeBater(e)){
    if(c.dist<2.9&&(e.cercado>.2||Math.random()<.28)){
      e.cercado=0;esgSom(e,'mumia-geme',{tom:1.15});const area=attackSector(0,DES_VARRE.raio,face,DES_VARRE.abre);
      esgAcao(e,'des-varre',[{aviso:DES_VARRE.aviso*pedraVaria(1,1.2),forca:DES_VARRE.forca,areas:[area],bate(){giganteRastro(e,area,-1);esgSom(e,'mumia-varre');desPoeira(e.pos.x,e.pos.z,10);}}],{recupera:.85,folga:rand(.7,1.2)*n.pausa,face,segue:{passo:1.4}});return;
    }
    if(c.dist<3.2&&torto<(caca?.8:.45)){
      const meio=(DES_PANCADA.ini+DES_PANCADA.alcance)/2,[x,z]=giganteFrente(e,face,meio);esgSom(e,'mumia-geme');
      esgAcao(e,'des-pancada',[{aviso:DES_PANCADA.aviso*pedraVaria(1,1.35),forca:DES_PANCADA.forca,x,z,areas:[giganteFaixa(face,DES_PANCADA.ini,DES_PANCADA.alcance,DES_PANCADA.largura)],
        bate(a){const [ix,iz]=giganteFrente(e,a.face,1.9);giganteImpacto(ix,iz,1.35,{pedras:12,cor:0xffc070,forca:.26});desPedras(Array.from({length:7},(_,i)=>{const t=i*TAU/7;return {x:ix+Math.cos(t)*1.05,z:iz+Math.sin(t)*1.05,k:rand(.5,.85)};}),.8);esgSom(e,'mumia-bate');}}],
        {recupera:1.05,folga:rand(.7,1.3)*n.pausa,face,segue:{meio,passo:1.5}});return;
    }
    if(c.dist>DES_FILEIRA.min&&c.dist<DES_FILEIRA.alcance&&torto<.4&&Math.random()<.75){
      const fim=giganteLivre(e.pos.x,e.pos.z,Math.sin(face),Math.cos(face),DES_FILEIRA.alcance,.05),f=giganteFaixa(face,DES_FILEIRA.ini,fim,DES_FILEIRA.largura),[x,z]=giganteFrente(e,face,f.meio);esgSom(e,'mumia-geme',{tom:.9});
      esgAcao(e,'des-fileira',[{aviso:DES_FILEIRA.aviso*pedraVaria(1,1.25),forca:DES_FILEIRA.forca,x,z,areas:[f],
        bate(a){const [ix,iz]=giganteFrente(e,a.face,1.9);giganteImpacto(ix,iz,1,{pedras:8,cor:0xffc070,forca:.24});esgSom(e,'mumia-bate');esgSom(e,'mumia-pedras');
          desPedras(Array.from({length:Math.ceil((fim-2)/.62)},(_,i)=>{const [u,v]=giganteFrente(e,a.face,2.2+i*.62);return {x:u+rand(-.3,.3),z:v+rand(-.3,.3),k:rand(.7,1.15),de:i*.018};}));}}],
        {recupera:1.05,folga:rand(1.1,1.8)*n.pausa,face,segue:{meio:f.meio}});return;
    }
    if(c.dist>DES_FILEIRA.min)e.atk=.5;
  }
  if(c.dist>1.9||!ve)moveE(e,Math.sin(e.face)*.45+c.ux*.55,Math.cos(e.face)*.45+c.uz*.55,e.T.speed*c.slow,dt);
}
Object.assign(pedraReceitas,{
  'mumia-passo':[.3,.4,{v:3,pri:1,min:.12},k=>{k.rui(.2,.5,{de:700,ate:300,q:.8,at:.02});k.rui(.22,.25,{de:2600,ate:1500,q:1.2,em:.04,at:.05});}],
  'mumia-geme':[1.05,.65,{v:2,pri:3,min:.25,eco:.35},k=>{k.ton(196,.95,.24,{ate:262,tipo:'triangle',at:.25,vib:.025,vibHz:6});k.ton(294,.8,.1,{ate:350,tipo:'sine',at:.3,vib:.03,vibHz:7});k.rui(.95,.45,{de:600,ate:1500,q:2.2,at:.3});}],
  'mumia-bate':[.65,.9,{v:2,pri:3,min:.06,eco:.25},k=>{k.baque(100,.26,.95,{ate:40});k.rui(.26,.8,{de:1500,ate:320,q:.7});k.graos(6,.35,em=>k.modos(900+700*k.sorte(),'osso',.05,.28,{em:.04+em}),1);}],
  'mumia-varre':[.45,.6,{v:2,pri:3,min:.08},k=>{k.rui(.38,.85,{de:420,ate:1250,q:.85,at:.07});k.rui(.3,.25,{de:2600,ate:1800,q:1.4,em:.05,at:.05});}],
  'mumia-pedras':[.6,.6,{v:2,pri:2,min:.1},k=>{k.graos(11,.4,em=>k.modos(760+800*k.sorte(),'osso',.05,.3,{em}),1);k.rui(.45,.5,{de:1800,ate:500,q:.8});}]
});
if(desNova){
  AI.mumia=desMumia;
  ETYPES.mumia={ai:'mumia',hp:190,speed:2.7,r:.72,dmg:19,h:2.45,color:0xd9c0a0,build:()=>pedraActor('mumia')};
}
