// Estilhaço, pela imagem estilhaco-v1. Corpo de criaturas/estilhaco.glb, com uma junta por placa.
// Corre até o alvo, crava os pés, abre as placas e explode. Quebrado antes disso, não explode.
const gelGlbEstilhaco=salasNovas?await loadPreviewModel('__GEL_ESTILHACO__'):null;
const GEL_ESTOURO={aviso:1.05,perto:1.75,raio:2.35};
PEDRA_ATORES.estilhaco=()=>{
  const b=esgBonecoGlb('estilhaco',gelGlbEstilhaco,.38),{root,salto,o,ossos}=b;root.scale.setScalar(.92);
  const placas=Object.keys(o).filter(n=>/^p\d+$/.test(n)).map((n,i)=>{
      const d=new THREE.Vector3(ossos[n][1]-ossos.nucleo[1],ossos[n][2]-ossos.nucleo[2],ossos[n][3]-ossos.nucleo[3]).normalize();
      return {j:o[n],casa:o[n].position.clone(),d,s:1+.35*Math.sin(i*2.3),v:new THREE.Vector3(),giro:new THREE.Vector3(Math.sin(i*1.7),Math.cos(i*2.1),Math.sin(i*3.1)).multiplyScalar(6)};
    }),
    P={y:0,inclina:0,abre:0,luz:1,bracos:0,agacha:0},alvo={...P};
  let anda=0,ultimo=null,ritmo=0,tempo=rand(0,9),vira=0;
  const aplica=(e,dt,taxa,vivo=1)=>{
    const k=1-Math.exp(-taxa*dt);for(const c in P)P[c]+=(alvo[c]-P[c])*k;tempo+=dt;
    const s=e?e.walk-(ultimo??e.walk):0;if(e)ultimo=e.walk;anda+=s;ritmo+=((s>1e-5?1:0)-ritmo)*(1-Math.exp(-12*dt));
    // Passos curtos, com o corpo balançando de um pé para o outro como um boneco pesado em cima.
    const t=anda/.62*TAU,r=ritmo*vivo,resp=Math.sin(tempo*2.6)*vivo;
    o.corpo.position.y=ossos.corpo[2]-.88-P.agacha+.05*r*Math.abs(Math.sin(t))+.012*resp;
    o.corpo.rotation.set(P.inclina+.12*r,0,.13*r*Math.sin(t),'YXZ');
    vira+=((e&&!e.acao&&!r?.35*Math.sin(tempo*.9):0)-vira)*k;o.nucleo.rotation.set(-.06*r,vira,0,'YXZ');o.nucleo.position.y=ossos.nucleo[2]-ossos.corpo[2]+P.y;
    const treme=P.abre*.02;
    for(const p of placas){
      const f=P.abre*p.s*.2+.008*resp;p.j.position.copy(p.casa).addScaledVector(p.d,f);
      p.j.rotation.set(P.abre*p.giro.x*.035+treme*Math.sin(tempo*47*p.s),P.abre*p.giro.y*.035,P.abre*p.giro.z*.035+treme*Math.cos(tempo*41*p.s));
    }
    for(const [l,s2] of [['A',-1],['B',1]]){
      const f=l==='A'?t:t+Math.PI,g=.75*r;
      // Agachado, o joelho dobra e o pé fica no chão.
      const dobra=P.agacha*3.4+.3*r*Math.max(0,Math.cos(f));
      o['coxa'+l].rotation.set(g*Math.sin(f)-dobra,0,s2*P.agacha*.9);o['canela'+l].rotation.x=dobra*1.9;o['pe'+l].rotation.x=-g*Math.sin(f)*.6-dobra*.9;
      o['braco'+l].rotation.set(-g*.7*Math.sin(f)-.25*P.bracos,0,s2*(P.bracos*.9+.05*resp));o['ante'+l].rotation.set(-.35*r-.4*P.bracos,0,s2*.35*P.bracos);
      o['mao'+l].rotation.set(-.3*P.bracos,0,s2*(.3*P.bracos+.06*Math.sin(tempo*3+s2)));
    }
    b.mat.userData.luz.value=P.luz;salto.updateMatrixWorld(true);
  };
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=11;Object.assign(alvo,{y:0,inclina:0,abre:0,luz:1+.12*Math.sin(tempo*3),bracos:0,agacha:0});
    if(e.st.stun>0){alvo.inclina=.3;alvo.luz=.4;alvo.agacha=.05;}
    else if(a){
      const k=Math.min(1,a.t/a.etapa.aviso);taxa=20;
      // Primeiro agacha e fecha, depois as placas se afastam e o núcleo clareia.
      alvo.agacha=.09-.05*k;alvo.bracos=bonecoSuave(k,.08,.4);alvo.abre=k<.18?-.12:bonecoSuave(k,.18,1)*1.05;alvo.luz=1+3.4*k*k+.5*k*Math.sin(tempo*(14+26*k));alvo.y=.07*k;
    }
    const k=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);
    if(k>.01){alvo.inclina-=.3*k;alvo.abre+=.28*k;}
    aplica(e,dt,taxa);
  };
  aplica(null,1,99);
  // Queda: as placas se soltam e o núcleo apaga. Na explosão elas voam longe e o núcleo some.
  root.userData.quedaDur=1.05;let antes=-1,som=0;
  root.userData.queda=(e,t)=>{
    const forte=!!e.estourou,h=clamp(t-antes,0,.05),chao=.08-ossos.nucleo[2];
    if(antes<0){
      for(const p of placas){p.v.copy(p.d).multiplyScalar(forte?5.2*p.s:1.5);p.v.y+=forte?2.6:1.7;p.pos=p.j.position.clone();}
      if(forte)for(const n of ['bracoA','bracoB','coxaA','coxaB'])o[n].scale.setScalar(.001);
      o.corpo.rotation.set(0,0,0);o.corpo.position.y=ossos.corpo[2]-.88;o.nucleo.rotation.set(0,0,0);o.nucleo.position.y=ossos.nucleo[2]-ossos.corpo[2];
    }
    antes=t;
    // As placas são filhas do núcleo. Quando ele encolhe, elas compensam a escala.
    const q=forte?.02:Math.max(.02,1-bonecoSuave(t,.1,.55)),fim=Math.max(.02,1-bonecoSuave(t,.8,1.05));
    if(!forte)for(const l of ['A','B']){o['braco'+l].rotation.x=.9*bonecoSuave(t,0,.3);o['braco'+l].scale.setScalar(fim*Math.max(.02,1-bonecoSuave(t,.3,.7)));o['coxa'+l].scale.setScalar(Math.max(.02,1-bonecoSuave(t,.25,.6)));}
    for(const p of placas){
      p.v.y-=13*h;p.pos.addScaledVector(p.v,h);
      if(p.v.lengthSq()>.3){p.j.rotation.x+=p.giro.x*h;p.j.rotation.z+=p.giro.z*h;}
      if(p.pos.y<chao){p.pos.y=chao;if(p.v.y<-1.2&&som++<3)pedraSom('estilhaco-racha',{x:root.position.x,z:root.position.z,vol:.3,tom:1.5});p.v.y*=-.25;p.v.x*=.5;p.v.z*=.5;}
      p.j.position.copy(p.pos).multiplyScalar(1/q);p.j.scale.setScalar(fim/q);
    }
    o.nucleo.scale.setScalar(q);b.mat.userData.luz.value=forte?1.6:1-bonecoSuave(t,0,.4);salto.updateMatrixWorld(true);
  };
  return root;
};
function gelEstilhaco(e,dt,c){
  // No Normal e no Difícil ele continua arrastando os pés atrás do alvo até perto de estourar.
  if(e.acao){e.face=e.acao.face;return;}
  e.face=Math.atan2(c.ux,c.uz);e.atk-=dt*c.slow;
  if(c.dist<GEL_ESTOURO.perto&&e.atk<=0&&techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist)){
    esgSom(e,'estilhaco-carrega');
    esgAcao(e,'gel-estouro',[{aviso:GEL_ESTOURO.aviso*pedraVaria(1,1.2),areas:[{inner:0,outer:GEL_ESTOURO.raio,width:TAU,angle:0}],
      antes(k){if(Math.random()<.25+.6*k){const t=rand(0,TAU),r=1.1*(1.2-k);emit(e.pos.x+r*Math.cos(t),rand(.2,1.1),e.pos.z+r*Math.sin(t),k>.7?0xe8fbff:0x59d0ff,1,{speed:.2,up:.5,life:.25,size:.2+.2*k,grav:0});}},
      bate(){
        const {x,z}=e.pos;e.estourou=true;
        lamEstouro(x,.7,z,0x7fe0ff,GEL_ESTOURO.raio*1.5,.34);ringFx(x,z,0x9fe6ff,GEL_ESTOURO.raio,.32);boom(x,z,0x8fdcff,22,.8);shake(.16);esgSom(e,'estilhaco-explode');
        killEnemy(e);
      }}],{recupera:.2,folga:1,segue:{passo:.8}});
    return;
  }
  // Corre em zigue-zague leve, cada um no próprio tempo.
  const w=Math.sin(S.clock*3.1+(e.wob||0)*7)*.45*clamp((c.dist-1.5)/3,0,1),mx=c.ux-c.uz*w,mz=c.uz+c.ux*w,l=Math.hypot(mx,mz)||1;
  if(c.dist>GEL_ESTOURO.perto*.8)moveE(e,mx/l,mz/l,e.T.speed*c.slow,dt);
}
Object.assign(pedraReceitas,{
  'estilhaco-racha':[.35,.6,{v:3,pri:2,min:.05},k=>{k.modos(1900,'osso',.1,.4,{});k.rui(.16,.5,{de:4200,ate:2600,q:1.2});k.graos(6,.28,em=>k.rui(.03,.3,{de:3200,q:2,em}));}],
  'estilhaco-carrega':[1.15,.55,{v:2,pri:3,min:.12},k=>{k.ton(420,1.05,.2,{ate:1250,tipo:'triangle',at:.25,vib:.03,vibHz:19});k.rui(.9,.2,{de:2600,ate:5200,q:2,at:.5});}],
  'estilhaco-explode':[.8,.8,{v:3,pri:3,min:.06,eco:.35},k=>{k.ton(150,.3,.6,{ate:52,tipo:'sine'});k.rui(.3,.8,{de:2400,ate:420,q:.7});k.rui(.5,.4,{de:5200,ate:3000,q:1.3,em:.04,at:.02});k.modos(1500,'osso',.16,.35,{em:.03});}]
});
if(salasNovas){
  AI.estouro=gelEstilhaco;
  ETYPES.estilhaco={ai:'estouro',hp:20,speed:3.7,r:.42,dmg:15,h:1.15,color:0x8fdcff,build:()=>pedraActor('estilhaco')};
}
