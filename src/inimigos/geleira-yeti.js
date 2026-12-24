// Yeti Ancião, pela imagem yeti-anciao-v1. Corpo de criaturas/yeti.glb, no mesmo boneco dos humanos.
// De longe arranca uma pedra de gelo do chão e arremessa. De perto esmaga com as duas mãos. Cercado, gira os braços.
const gelGlbYeti=gelNova?await loadPreviewModel('__GEL_YETI__'):null;
const GEL_PEDRA={aviso:1.35,voo:.78,raio:1.75,min:4.2,max:10.5,alto:2.4},GEL_ESMAGA={aviso:1,ini:.5,alcance:3.3,largura:2.5,forca:1.15},GEL_GIRO={aviso:.85,raio:2.95,forca:.7};
const GEL_MED={braco:[.6,.54],perna:[.34,.33],tornozelo:.13,sola:.22,ciclo:1.7,apoio:.62,largura:.32,ergue:.14,balanca:.05,bracos:.2,joelho:.4};
PEDRA_ATORES.yeti=()=>{
  const b=esgBonecoGlb('yeti',gelGlbYeti,.8),{root,salto,o}=b;root.scale.setScalar(1.1);
  const base=bonecoPose(null,{quadril:[0,.84,-.04],bacia:[.1,0,0],torso:[.2,0,0],cabeca:[-.24,0,0],maoA:[-.98,.66,.36],giraA:[-.15,.25,-.12],maoB:[.98,.66,.36],giraB:[-.15,-.25,.12],peA:[-.34,0,.1],rotA:[0,-.25,0],peB:[.34,0,-.06],rotB:[0,.25,0],extra:[-.03,-.5,.5]});
  const anda=bonecoPose(base,{quadril:[0,.8,.02],bacia:[.2,0,0],torso:[.3,0,0],cabeca:[-.44,0,0],maoA:[-.95,.6,.5],maoB:[.95,.6,.5]});
  const cava=bonecoPose(base,{quadril:[0,.6,-.16],bacia:[.5,0,0],torso:[.55,0,0],cabeca:[-.55,0,0],maoA:[-.62,.42,.95],giraA:[-.5,.2,0],maoB:[.62,.42,.95],giraB:[-.5,-.2,0],peA:[-.42,0,.2],peB:[.42,0,-.12],extra:[.05,-.7,.7]});
  const ergue=bonecoPose(base,{quadril:[0,.86,-.06],bacia:[-.06,0,0],torso:[-.14,0,0],cabeca:[-.12,0,0],maoA:[-.62,2.72,.12],giraA:[3.05,.1,0],maoB:[.62,2.72,.12],giraB:[3.05,-.1,0],peA:[-.42,0,.24],peB:[.42,0,-.2],extra:[.55,-.5,.5]});
  const recua=bonecoPose(ergue,{quadril:[0,.8,-.2],bacia:[-.2,0,0],torso:[-.26,0,0],cabeca:[.1,0,0],maoA:[-.6,2.55,-.35],maoB:[.6,2.55,-.35],giraA:[3.4,.1,0],giraB:[3.4,-.1,0]});
  const lanca=bonecoPose(base,{quadril:[0,.74,.2],bacia:[.34,0,0],torso:[.5,0,0],cabeca:[-.55,0,0],maoA:[-.5,1.35,1.35],giraA:[-1.5,.1,0],maoB:[.5,1.35,1.35],giraB:[-1.5,-.1,0],peA:[-.4,0,.5],peB:[.4,0,-.42],rotB:[.35,.2,0],extra:[.45,-.4,.4]});
  const arma=bonecoPose(ergue,{maoA:[-.34,2.66,-.12],maoB:[.34,2.66,-.12],torso:[-.24,0,0],giraA:[3.3,.3,0],giraB:[3.3,-.3,0],extra:[.5,-.7,.7]});
  const esmaga=bonecoPose(base,{quadril:[0,.58,.12],bacia:[.55,0,0],torso:[.68,0,0],cabeca:[-.8,0,0],maoA:[-.36,.44,1.35],giraA:[-.35,.2,0],maoB:[.36,.44,1.35],giraB:[-.35,-.2,0],peA:[-.42,0,.42],peB:[.42,0,-.4],rotB:[.4,.2,0],extra:[.35,-.8,.8]});
  const torce=bonecoPose(base,{quadril:[0,.7,-.05],bacia:[.12,-.4,0],torso:[.2,-.75,0],cabeca:[-.25,.8,0],maoA:[-1.1,1.15,-.75],giraA:[-.9,.6,0],maoB:[-.1,1.1,.85],giraB:[-1.2,.7,0],peA:[-.46,0,-.1],peB:[.46,0,.14],extra:[.3,-.5,.5]});
  const abre=bonecoPose(base,{quadril:[0,.72,0],bacia:[.1,.2,0],torso:[.12,.2,0],cabeca:[-.2,-.2,0],maoA:[-1.72,1.2,.2],giraA:[-.3,0,-1.45],maoB:[1.72,1.2,.2],giraB:[-.3,0,1.45],peA:[-.46,0,.16],peB:[.46,0,-.16],extra:[.45,-.4,.4]});
  const tonto=bonecoPose(base,{quadril:[0,.72,-.06],torso:[.5,0,.1],cabeca:[.15,.1,.25],maoA:[-.8,.6,.5],maoB:[.8,.6,.5],extra:[.35,-.4,.4]});
  const alvo=bonecoPose(base),m=bonecoMarionete(b,GEL_MED,base),v=new THREE.Vector3(),w=new THREE.Vector3();
  let passo=0,giro=0;
  root.userData.maos=s=>{o.maoA.getWorldPosition(s);o.maoB.getWorldPosition(w);s.add(w).multiplyScalar(.5);s.y+=.34;return s;};
  const pedra=(p,k,g=0)=>{o.pedra.scale.setScalar(Math.max(.001,k));if(k>.001){salto.worldToLocal(v.copy(p));o.pedra.position.copy(v);o.pedra.rotation.set(g*1.3,g*.7,0);}};
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=7;giro=0;
    if(e.st.stun>0){alvo.set(tonto);alvo[11]+=.15*Math.sin(S.clock*3+e.wob);}
    else if(a){
      taxa=24;const k=Math.min(1,a.t/a.etapa.aviso);
      if(a.nome==='gel-pedra'){
        if(a.i===0&&!a.bateu){bonecoLinha(alvo,[[0,base],[.24,cava],[.42,cava],[.74,ergue,BONECO_CURVA.solta],[.88,ergue],[1,recua]],k);if(k>.24&&k<.42)alvo[1]+=.025*Math.sin(k*140);if(k>.74)alvo[13]=alvo[19]+=.02*Math.sin(S.clock*34);}
        else{const t=a.i?a.t+(a.bateu?a.pos+.4:0):0;bonecoLinha(alvo,[[0,recua],[.1,lanca,BONECO_CURVA.cai],[.42,lanca],[1.2,base]],a.i?t:0);}
      }else if(a.nome==='gel-esmaga'){
        if(!a.bateu)bonecoLinha(alvo,[[0,base],[.5,arma,BONECO_CURVA.solta],[.86,arma],[1,esmaga,BONECO_CURVA.cai]],k);
        else bonecoLinha(alvo,[[0,esmaga],[.45,esmaga],[1.1,base]],a.pos);
      }else{
        if(!a.bateu)bonecoLinha(alvo,[[0,base],[.55,torce],[.84,torce],[1,abre,BONECO_CURVA.cai]],k);
        else bonecoLinha(alvo,[[0,abre],[.36,abre],[.9,base]],a.pos);
        // Uma volta inteira, que começa pouco antes do golpe.
        const t=a.bateu?.13+a.pos:Math.max(0,a.t-a.etapa.aviso+.13);giro=TAU*bonecoSuave(t,0,.5);
      }
    }else{bonecoMistura(alvo,base,anda,m.ritmo);alvo[8]+=.03*Math.sin(S.clock*1.3+e.wob);alvo[1]+=.015*Math.sin(S.clock*1.5+e.wob);alvo[10]+=.18*Math.sin(S.clock*.6+e.wob)*(1-m.ritmo);}
    m.chega(alvo,dt,taxa);m.passos(e,dt);m.golpe(e,dt,.45);m.olha(e);m.aplica();salto.rotation.y=giro;
    const n=Math.floor(m.anda/(GEL_MED.ciclo/2));if(n!==passo){passo=n;if(m.ritmo>.5){esgSom(e,'yeti-passo');gelNeveSolta(e.pos.x,e.pos.z,4);}}
    // A pedra sai do chão entre as mãos, sobe com elas e depois voa sozinha até o ponto marcado.
    if(a?.nome==='gel-pedra'&&!(a.i&&a.bateu)){
      if(!a.i){const k=a.t/a.etapa.aviso;root.userData.maos(v);if(k<.42)v.y=Math.max(.3,v.y-.28);pedra(w.copy(v),a.bateu?1:bonecoSuave(k,.16,.4),k*.3);}
      else{const k=Math.min(1,a.t/a.etapa.aviso),d=a.de;pedra(w.set(d.x+(a.etapa.x-d.x)*k,d.y+(.45-d.y)*k+GEL_PEDRA.alto*4*k*(1-k)*.55,d.z+(a.etapa.z-d.z)*k),1,.3+k*5);}
    }else pedra(null,0);
    b.mat.userData.luz.value=1;
  };
  pedra(null,0);m.aplica();
  const joelhos=bonecoPose(base,{quadril:[0,.56,-.05],bacia:[.35,.1,.06],torso:[.45,-.1,.08],cabeca:[.1,.15,.1],maoA:[-.75,.42,.7],giraA:[-.4,.2,0],maoB:[.75,.42,.7],giraB:[-.4,-.2,0],peA:[-.36,.06,-.4],rotA:[1.2,0,0],peB:[.36,.06,-.45],rotB:[1.2,0,0],extra:[.45,-.4,.4]}),
    chao=bonecoPose(joelhos,{quadril:[0,.42,-.25],bacia:[1.32,.05,.05],torso:[.14,.08,.04],cabeca:[-.5,.45,.1],maoA:[-1.15,.16,.75],giraA:[-1.35,.3,0],maoB:[1.1,.16,.95],giraB:[-1.35,-.3,0],peA:[-.36,.08,-.85],rotA:[1.45,0,0],peB:[.36,.08,-.9],rotB:[1.45,0,0],extra:[.2,-.4,.4]});
  root.userData.quedaDur=1.5;let inicio,sons=0;
  root.userData.queda=(e,t)=>{
    inicio??=Float32Array.from(m.C);pedra(null,0);salto.rotation.y=0;
    bonecoLinha(m.C,[[0,inicio],[.5,joelhos,BONECO_CURVA.cai],[.72,joelhos],[1.14,chao,BONECO_CURVA.cai],[1.5,chao]],t);if(t>1.14)m.C[1]+=.04*Math.sin(Math.PI*clamp((t-1.14)/.24,0,1));
    m.P.set(m.C);m.ritmo=0;m.aplica();salto.position.y=.88;b.mat.userData.luz.value=1-bonecoSuave(t,.1,.9);
    const {x,z}=root.position;
    if(!sons&&t>.48){sons=1;pedraSom('yeti-passo',{x,z,vol:1.3});gelNeveSolta(x,z,10);}
    if(sons===1&&t>1.12){sons=2;pedraSom('queda-corpo',{x,z,vol:1.3,tom:.7});gelNeveSolta(x,z,26);shake(.12);}
  };
  return root;
};
function gelLascas(x,z,raio,forca){
  giganteImpacto(x,z,raio,{pedras:12,cor:0x6fd0ff,forca});
  // As lascas do gelo são claras, não de pedra.
  X.effects.at(-1).g.traverse(o=>{if(o.isInstancedMesh)o.material.color.set(0xa6dcff);});gelNeveSolta(x,z,20);
}
function gelYeti(e,dt,c){
  // Corpo pesado: quase não é empurrado.
  e.kb.multiplyScalar(Math.exp(-14*dt));
  const a=e.acao,quer=Math.atan2(c.ux,c.uz),dif=x=>Math.atan2(Math.sin(quer-x),Math.cos(quer-x));
  if(a){
    if(a.nome==='gel-pedra'&&!a.i&&!a.bateu&&a.t<a.etapa.aviso*.8){const n=pedraNivel(),g=Math.max(1.6,n.giro*.6)*dt;a.face+=clamp(dif(a.face),-g,g);}
    if(a.nome==='gel-pedra'&&a.i&&!a.de)a.de=e.mesh.userData.maos(new THREE.Vector3());
    e.face=a.face;return;
  }
  const caca=pedraNivel().antecipa>0,vira=(caca?2.9*pedraNivel().passo:2.3)*dt*c.slow;e.face+=clamp(dif(e.face),-vira,vira);e.atk-=dt*c.slow;
  const torto=Math.abs(dif(e.face)),ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist);
  let perto=0;eachPlayer(pl=>{if(!pl.dead&&d2(pl.pos,e.pos)<GEL_GIRO.raio**2)perto++;});
  e.cercado=c.dist<(caca?3.1:2.7)&&torto>(caca?.8:1.15)?(e.cercado||0)+dt:0;
  if(e.atk<=0&&ve&&pedraVezDeBater(e)){
    const {x,z}=e.pos,pausa=pedraNivel().pausa;
    if(e.cercado>.25||perto>1&&Math.random()<.5){
      esgSom(e,'yeti-ronco');e.cercado=0;
      esgAcao(e,'gel-giro',[{aviso:GEL_GIRO.aviso*pedraVaria(1,1.15),forca:GEL_GIRO.forca,areas:[{inner:0,outer:GEL_GIRO.raio,width:TAU,angle:0}],bate(a,x,z){esgSom(e,'yeti-giro');ringFx(x,z,0xdff0ff,GEL_GIRO.raio,.3);gelNeveSolta(x,z,18);}}],{recupera:.95,folga:rand(.9,1.5)*pausa,segue:{passo:1.3}});return;
    }
    if(c.dist<3.1&&torto<(caca?.8:.45)){
      const face=e.face,meio=(GEL_ESMAGA.ini+GEL_ESMAGA.alcance)/2,[px,pz]=giganteFrente(e,face,meio);esgSom(e,'yeti-ronco');
      esgAcao(e,'gel-esmaga',[{aviso:GEL_ESMAGA.aviso*pedraVaria(1,1.3),forca:GEL_ESMAGA.forca,x:px,z:pz,areas:[giganteFaixa(face,GEL_ESMAGA.ini,GEL_ESMAGA.alcance,GEL_ESMAGA.largura)],
        bate(a){const [ix,iz]=giganteFrente(e,a.face,1.75);esgSom(e,'yeti-esmaga');gelLascas(ix,iz,1.5,.26);}}],{recupera:1.15,folga:rand(.9,1.6)*pausa,face,segue:{meio,passo:1.3}});return;
    }
    if(c.dist>GEL_PEDRA.min&&c.dist<GEL_PEDRA.max&&torto<.5){
      esgSom(e,'yeti-arranca');
      const cai={aviso:GEL_PEDRA.voo,x,z,areas:[{inner:0,outer:GEL_PEDRA.raio,width:TAU,angle:0}],bate(a,ix,iz){esgSom(e,'yeti-pedra');gelLascas(ix,iz,GEL_PEDRA.raio,.24);}};
      esgAcao(e,'gel-pedra',[{aviso:GEL_PEDRA.aviso*pedraVaria(1,1.2),bate(a){
        // O ponto da queda é decidido na hora do arremesso, dentro do que ele alcança naquela direção.
        const q=pedraPreve(e.target&&!e.target.dead?e.target:P,GEL_PEDRA.voo/tempoNow()),dx=q.x-e.pos.x,dz=q.z-e.pos.z,d=clamp(Math.hypot(dx,dz),2.6,GEL_PEDRA.max+1.5),f=a.face+clamp(Math.atan2(Math.sin(Math.atan2(dx,dz)-a.face),Math.cos(Math.atan2(dx,dz)-a.face)),-.4,.4);
        cai.x=e.pos.x+Math.sin(f)*d;cai.z=e.pos.z+Math.cos(f)*d;a.firme=true;esgSom(e,'yeti-giro');
      }},cai],{recupera:1,folga:rand(1.6,2.6)*pausa});return;
    }
  }
  if(c.dist>2.3||!ve)moveE(e,Math.sin(e.face)*.5+c.ux*.5,Math.cos(e.face)*.5+c.uz*.5,e.T.speed*c.slow,dt);
}
Object.assign(pedraReceitas,{
  'yeti-passo':[.35,.5,{v:2,pri:1,min:.12},k=>{k.ton(70,.22,.6,{ate:42,tipo:'sine'});k.rui(.2,.3,{de:900,ate:380,q:.8});}],
  'yeti-ronco':[1.1,.7,{v:2,pri:3,min:.3,eco:.3},k=>{k.ton(98,1,.42,{ate:74,tipo:'sawtooth',at:.14,vib:.05,vibHz:23});k.rui(.95,.4,{de:420,ate:760,q:1.8,at:.15});}],
  'yeti-arranca':[1.3,.7,{v:2,pri:3,min:.3},k=>{k.rui(.5,.6,{de:700,ate:1700,q:1.1,em:.25,at:.2});k.modos(620,'osso',.2,.35,{em:.45});k.ton(88,.9,.36,{ate:132,tipo:'sawtooth',em:.3,at:.2,vib:.05,vibHz:21});}],
  'yeti-giro':[.5,.6,{v:2,pri:2,min:.1},k=>{k.rui(.42,.75,{de:420,ate:1100,q:.9,at:.08});}],
  'yeti-esmaga':[.7,.9,{v:2,pri:3,min:.1,eco:.25},k=>{k.ton(92,.4,.85,{ate:38,tipo:'sine'});k.rui(.3,.8,{de:1300,ate:260,q:.7});k.modos(900,'osso',.12,.3,{em:.03});}],
  'yeti-pedra':[.9,.9,{v:2,pri:3,min:.1,eco:.3},k=>{k.ton(110,.32,.7,{ate:44,tipo:'sine'});k.modos(1250,'osso',.2,.5,{});k.rui(.4,.7,{de:3600,ate:900,q:.9});k.rui(.6,.3,{de:5400,ate:3200,q:1.4,em:.06});}]
});
if(gelNova){
  AI.yeti=gelYeti;
  ETYPES.yeti={ai:'yeti',hp:185,speed:1.75,r:.95,dmg:19,h:2.9,color:0xdff0ff,build:()=>pedraActor('yeti')};
}
