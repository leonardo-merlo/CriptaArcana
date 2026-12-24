// Escaravelho, pela imagem escaravelho-v1. Corpo de criaturas/escaravelho.glb.
// Anda de costas, empurrando a bola de areia em brasa com as patas de trás. Chuta a bola em linha reta e, sem ela, morde.
const desGlbEscaravelho=desNova?await loadPreviewModel('__DES_ESCARAVELHO__'):null;
const DES_CHUTE={aviso:.85,velocidade:10.5,min:2.5,max:9,refaz:3.4},DES_BOTE={aviso:.62,alcance:2.5,largura:1.15,forca:.8};
const desPoeira=(x,z,n=10,forca=1)=>{for(const [c,k] of [[0xd9a766,.6],[0xf0cf98,.4]])emit(x,.2,z,c,Math.ceil(n*k),{speed:2.2*forca,up:2.4*forca,life:.6,size:.34,spread:.5,grav:-7});};
// Pata de inseto: balanço para a frente e para trás, e subida no meio do passo. Três de cada vez ficam no chão.
function desPatas(o,pares,t,forca,abre=0){
  for(let i=1;i<=pares;i++)for(const [l,s] of [['A',-1],['B',1]]){
    const f=t+((i+(s>0?1:0))%2?0:Math.PI),q=o['q'+i+l],j=o['j'+i+l];
    q.rotation.set(0,-s*.42*forca*Math.sin(f),s*(.32*forca*Math.max(0,Math.cos(f))+abre));j.rotation.z=-s*(.2*forca*Math.max(0,Math.cos(f))+abre*1.2);
  }
}
PEDRA_ATORES.escaravelho=()=>{
  const b=esgBonecoGlb('escaravelho',desGlbEscaravelho,.42),{root,salto,o,ossos}=b;root.scale.setScalar(.84);b.mat.color.setScalar(.56);
  const P={y:0,z:0,pe:0,cab:0,asa:0,tras:0,giro:0},alvo={...P};let anda=0,ultimo=null,ritmo=0,tempo=rand(0,9),bola=1;
  const aplica=(e,dt,taxa)=>{
    const k=1-Math.exp(-taxa*dt);for(const c in P)P[c]+=(alvo[c]-P[c])*k;tempo+=dt;
    const s=e?(e.walk-(ultimo??e.walk))/root.scale.x:0;if(e)ultimo=e.walk;anda+=s;ritmo+=((s>1e-5?1:0)-ritmo)*(1-Math.exp(-14*dt));
    const t=anda/.5*TAU,r=ritmo;
    salto.rotation.y=P.giro;
    o.corpo.position.y=ossos.corpo[2]-.88+P.y+.03*r*Math.abs(Math.sin(t));o.corpo.position.z=ossos.corpo[3]+P.z;
    o.corpo.rotation.set(P.pe+.02*Math.sin(tempo*3),.05*r*Math.sin(t),.04*r*Math.sin(t),'YXZ');
    o.cabeca.rotation.set(P.cab+.05*Math.sin(tempo*2.3),.12*Math.sin(tempo*1.1)*(1-r),0,'YXZ');
    for(const [l,q] of [['A',-1],['B',1]]){o['el'+l].rotation.set(P.asa*.5+(P.asa>.05?.05*Math.sin(tempo*60):0),q*P.asa*.7,q*P.asa*.35,'YXZ');}
    desPatas(o,3,t,.25+.75*r);
    // As patas de trás sobem na bola e a fazem rodar.
    if(bola>.05)for(const [l,q] of [['A',-1],['B',1]]){const f=t+(q>0?Math.PI:0);o['q3'+l].rotation.set(-.35-.22*r*Math.sin(f)-P.tras*.7,q*.3,q*.42);o['j3'+l].rotation.set(-.3-P.tras*.8,0,0);}
    o.bola.scale.setScalar(Math.max(.001,bola));o.bola.position.set(0,.62*bola-.88,-1-.62*bola);o.bola.rotation.x-=s/.62;
    salto.updateMatrixWorld(true);
  };
  root.userData.bola=o.bola;
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=12,luz=1;bola=clamp(e.bola??1,0,1);
    Object.assign(alvo,{y:0,z:0,pe:0,cab:0,asa:0,tras:0,giro:bola>.35&&e.atraso>.2?Math.PI:0});
    if(e.st.stun>0){alvo.pe=.16;alvo.cab=.4;}
    else if(a?.nome==='des-chute'){
      const k=Math.min(1,a.t/a.etapa.aviso);alvo.giro=Math.PI;taxa=22;
      if(!a.bateu){alvo.pe=.3*bonecoSuave(k,.1,.5);alvo.z=.14*bonecoSuave(k,.2,.7);alvo.asa=.4*bonecoSuave(k,.3,.8);alvo.cab=.3;luz=1+1.1*k*k;if(k>.6)alvo.y=.02*Math.sin(tempo*70);}
      else{taxa=40;alvo.pe=.55*(1-bonecoSuave(a.pos,.1,.5));alvo.tras=1-bonecoSuave(a.pos,.12,.4);alvo.z=-.2*(1-bonecoSuave(a.pos,.1,.4));}
    }else if(a){
      const k=Math.min(1,a.t/a.etapa.aviso);taxa=24;
      if(!a.bateu){alvo.pe=-.34*bonecoSuave(k,0,.6);alvo.cab=-.4*bonecoSuave(k,0,.6);alvo.asa=1.1*bonecoSuave(k,.1,.7);alvo.z=-.16*k;alvo.y=.1*k;}
      else{alvo.pe=.3*(1-bonecoSuave(a.pos,.1,.4));alvo.cab=.5*(1-bonecoSuave(a.pos,.05,.3));alvo.asa=.8*(1-bonecoSuave(a.pos,.1,.4));}
    }
    const k=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);
    alvo.pe-=.3*k;alvo.asa+=.5*k;
    aplica(e,dt,taxa);salto.position.y=.88+(e.alto||0)/root.scale.x;b.mat.userData.luz.value=luz+.15*Math.sin(tempo*4);
  };
  aplica(null,1,99);
  // Queda: vira de barriga para cima, as patas encolhem e a bola se desfaz.
  root.userData.quedaDur=1.1;let som=0,bola0=null;
  root.userData.queda=(e,t)=>{
    bola0??=bola;bola=Math.max(0,bola0*(1-bonecoSuave(t,0,.3)));const k=bonecoSuave(t,.02,.42),h=Math.sin(Math.PI*Math.min(1,t/.42));
    aplica(null,1/60,20);salto.rotation.z=Math.PI*k;salto.position.y=.88*(1-k)+(1.28)*k+.5*h;
    for(let i=1;i<=3;i++)for(const [l,s] of [['A',-1],['B',1]]){const q=bonecoSuave(t,.35,.8);o['q'+i+l].rotation.set(0,0,s*(.5*Math.sin(t*26+i)*(1-q)+.9*q));o['j'+i+l].rotation.z=-s*1.5*q;}
    b.mat.userData.luz.value=1-bonecoSuave(t,.2,.7);
    if(!som&&t>.4){som=1;desPoeira(root.position.x,root.position.z,10);pedraSom('escaravelho-casca',{x:root.position.x,z:root.position.z,vol:.8,tom:.7});}
  };
  return root;
};
// A bola chutada é a mesma do modelo, com as rachaduras acesas.
function desMalhaBola(face){
  const g=G('des-bola',()=>{
    const d=G('glb-escaravelho'),A=d.g.attributes,n=d.nomes.indexOf('bola'),[,cx,cy,cz]=d.ossos.bola,p=[],c=[],b=[],q=new THREE.BufferGeometry();
    for(let i=0;i<A.position.count;i++){let w=0;for(let k=0;k<4;k++)if(A.skinIndex.getComponent(i,k)===n)w+=A.skinWeight.getComponent(i,k);
      if(w<.9)continue;p.push(A.position.getX(i)-cx,A.position.getY(i)-cy,A.position.getZ(i)-cz);c.push(A.color.getX(i),A.color.getY(i),A.color.getZ(i));b.push(A.brilho.getX(i),A.brilho.getY(i),A.brilho.getZ(i));}
    q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));q.setAttribute('brilho',new THREE.Float32BufferAttribute(b,3));q.computeVertexNormals();return q;
  });
  const m=new THREE.Group(),b=new THREE.Mesh(g,pedraFixo('des-bola',()=>{const m=bonecoPele(.8,false);m.userData.luz.value=1.5;m.color.setScalar(.72);return m;}));
  m.rotation.y=face;b.scale.setScalar(.84);b.position.y=-.48;b.castShadow=true;b.onBeforeRender=()=>{b.rotation.x=S.clock*18;};m.add(b);return m;
}
function desEscaravelho(e,dt,c){
  const a=e.acao,quer=Math.atan2(c.ux,c.uz);e.bola??=rand(.7,1);
  if(a){
    if(a.nome==='des-chute'&&!a.bateu){
      const n=pedraNivel(),falta=(a.etapa.aviso-a.t)/tempoNow();
      if(n.antecipa?falta>n.trava*.8:a.t<a.etapa.aviso*.6){const q=pedraPreve(P,falta+c.dist/DES_CHUTE.velocidade);a.face=Math.atan2(q.x-e.pos.x,q.z-e.pos.z);}
    }
    e.face=a.face;return;
  }
  e.face=quer;e.atk-=dt*c.slow;if(e.bola<1)e.bola=Math.min(1,e.bola+dt*c.slow/DES_CHUTE.refaz);
  const ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist),pausa=pedraNivel().pausa;
  // De perto ele larga a bola e se vira de frente.
  e.atraso=clamp((e.atraso||0)+(c.dist>2.3?dt:-dt*2),0,.4);
  if(e.atk<=0&&ve&&pedraVezDeBater(e)){
    if(e.bola>=1&&c.dist>DES_CHUTE.min&&c.dist<DES_CHUTE.max){
      esgSom(e,'escaravelho-arma');
      esgAcao(e,'des-chute',[{aviso:DES_CHUTE.aviso*pedraVaria(1,1.3),
        antes(k){if(Math.random()<.2+.5*k){const p=e.mesh.userData.bola.getWorldPosition(new THREE.Vector3());emit(p.x+rand(-.4,.4),p.y+rand(-.2,.4),p.z+rand(-.4,.4),k>.7?0xffe08a:0xff8a30,1,{speed:.3,up:1.2,life:.35,size:.16+.16*k,grav:0});}},
        bate(a){
          e.bola=0;const x=Math.sin(a.face),z=Math.cos(a.face);esgSom(e,'escaravelho-chuta');desPoeira(e.pos.x+x,e.pos.z+z,12);
          enemyShot(e,x,z,DES_CHUTE.velocidade*(1+(tempoNow()-1)*.5),e.T.dmg,0xffa040,.5,{trail:0xff9a3c,life:1.5,onEnd:p=>{desPoeira(p.x,p.z,16,1.3);emit(p.x,.6,p.z,0xff8a30,10,{speed:3,up:2.6,life:.45,size:.26,grav:-7});pedraSom('escaravelho-quebra',{x:p.x,z:p.z});}});
          const p=projs.at(-1),m=desMalhaBola(a.face);m.position.copy(p.m.position);scene.remove(p.m);scene.add(m);p.m=m;
        }}],{recupera:.5,folga:rand(.5,1)*pausa});return;
    }
    if(c.dist<2.4){
      const face=e.face,meio=DES_BOTE.alcance/2,[x,z]=giganteFrente(e,face,meio);let voa=null;esgSom(e,'escaravelho-zumbe');
      esgAcao(e,'des-bote',[{aviso:DES_BOTE.aviso*pedraVaria(1,1.25),forca:DES_BOTE.forca,x,z,areas:[giganteFaixa(face,0,DES_BOTE.alcance,DES_BOTE.largura)],
        bate(a){esgSom(e,'escaravelho-casca');voa=esgSalta(e,a.face,1.3,.24,.35);},durante:d=>voa(d)}],{recupera:.45,folga:rand(.6,1.1)*pausa,face,segue:{meio,passo:1}});return;
    }
  }
  // Com a bola pronta, para na distância do chute e anda em arco. Sem bola, avança para morder.
  const s=e.volta??=Math.random()<.5?-1:1,w=Math.sin(S.clock*2.7+(e.wob||0)*7)*.4;let x=c.ux-c.uz*w,z=c.uz+c.ux*w;
  if(e.bola>=1&&c.dist<5&&c.dist>2.5&&ve){x=-c.uz*s+c.ux*(c.dist-4)*.35;z=c.ux*s+c.uz*(c.dist-4)*.35;if(blocked(e.pos.x+x*.7,e.pos.z+z*.7,e.r))e.volta=-s;}
  const l=Math.hypot(x,z)||1;if(c.dist>1.3)moveE(e,x/l,z/l,e.T.speed*c.slow*(e.bola<1?1:.86),dt);
}
Object.assign(pedraReceitas,{
  'escaravelho-arma':[.9,.6,{v:3,pri:3,min:.08},k=>{k.graos(9,.6,em=>k.modos(1500+700*k.sorte(),'osso',.03,.28,{em}),1);k.rui(.7,.4,{de:900,ate:2600,q:1.6,at:.35});}],
  'escaravelho-chuta':[.4,.75,{v:3,pri:3,min:.05},k=>{k.baque(170,.1,.7,{ate:70});k.rui(.28,.6,{de:1600,ate:500,q:.9,at:.01});k.modos(980,'osso',.06,.4,{});}],
  'escaravelho-quebra':[.45,.65,{v:3,pri:2,min:.05},k=>{k.rui(.3,.8,{de:2100,ate:480,q:.7});k.graos(7,.25,em=>k.rui(.03,.35,{de:2600,q:1.6,em}));}],
  'escaravelho-zumbe':[.6,.5,{v:3,pri:3,min:.1},k=>{k.ton(210,.5,.2,{ate:330,tipo:'triangle',at:.12,vib:.18,vibHz:46});k.rui(.45,.3,{de:2400,ate:4200,q:2,at:.15});}],
  'escaravelho-casca':[.25,.65,{v:3,pri:2,min:.05},k=>{k.modos(1320,'osso',.06,.5,{});k.modos(1840,'osso',.05,.35,{em:.04});k.rui(.08,.5,{de:3000,q:1.4});}]
});
if(desNova){
  AI.escaravelho=desEscaravelho;
  ETYPES.escaravelho={ai:'escaravelho',hp:60,speed:4.7,r:.5,dmg:13,h:1.1,color:0x4cc2a4,build:()=>pedraActor('escaravelho')};
}
