// Escorpião Gigante, pela imagem escorpiao-gigante-v1. Corpo de criaturas/escorpiao.glb.
// De longe firma as patas e cospe um jato de veneno em linha, pela cauda. De perto fecha a garra grande e completa com o ferrão.
const desGlbEscorpiao=desNova?await loadPreviewModel('__DES_ESCORPIAO__'):null;
const DES_JATO={aviso:1.05,ini:.9,alcance:9,largura:1.25,min:3.1,forca:.85},DES_GARRA={aviso:.82,raio:3.25,abre:1.6,forca:1.05},DES_FERRAO={aviso:.62,frente:2.5,raio:1.2,forca:.9},DES_CAUDA={aviso:.85,raio:3.1,forca:.75};
PEDRA_ATORES.escorpiao=()=>{
  const b=esgBonecoGlb('escorpiao',desGlbEscorpiao,.5),{root,salto,o,ossos}=b;root.scale.setScalar(.98);b.mat.color.setRGB(.5,.47,.44);
  const base={y:0,z:0,pe:0,gira:0,c1:0,c2:0,c3:0,lado:0,aY:0,aX:0,aD:.1,bY:0,bX:0,bD:.1,abre:0},P={...base},alvo={...base};
  const pose=m=>({...base,...m}),
    arma=pose({y:-.12,pe:-.1,c1:-.1,c2:.1,c3:-1.05,aY:-.25,bY:.25,aD:.35,bD:.35,abre:.16}),jorra=pose({y:-.16,z:-.16,pe:-.16,c1:.16,c2:.14,c3:-1.35,aY:-.3,bY:.3,aD:.4,bD:.4,abre:.18}),
    puxa=pose({gira:-.38,pe:-.05,aY:-.75,aX:-.35,aD:.75,bY:.2,c1:-.1}),fecha=pose({gira:.42,z:.34,pe:.06,aY:.85,aX:.12,aD:-.05,bY:.1,c1:.05}),
    ergue=pose({y:.05,c1:-.32,c2:-.1,c3:.15,aD:.3,bD:.3,aY:-.2,bY:.2}),fere=pose({y:-.06,z:.2,pe:.12,c1:.52,c2:.3,c3:-.5,aY:-.3,bY:.3}),
    enrola=pose({y:-.08,gira:-.5,c1:-.25,lado:-.5,abre:.12}),varre=pose({y:-.06,c1:-.2,c2:-.35,lado:.6,abre:.12}),tonto=pose({y:-.14,pe:.06,c1:-.35,c2:-.25,aX:.2,bX:.2,abre:.1});
  let anda=0,ultimo=null,ritmo=0,tempo=rand(0,9),passo=0,volta=0;
  const mistura=(a,q,k)=>{for(const c in base)alvo[c]=a[c]+(q[c]-a[c])*k;},linha=(L,t)=>{let i=1;while(i<L.length-1&&t>L[i][0])i++;const [t0,a]=L[i-1],[t1,q,f]=L[i];mistura(a,q,(f||BONECO_CURVA.suave)(clamp((t-t0)/(t1-t0),0,1)));};
  const aplica=(e,dt,taxa)=>{
    const k=1-Math.exp(-taxa*dt);for(const c in P)P[c]+=(alvo[c]-P[c])*k;tempo+=dt;
    const s=e?(e.walk-(ultimo??e.walk))/root.scale.x:0;if(e)ultimo=e.walk;anda+=s;ritmo+=((s>1e-5?1:0)-ritmo)*(1-Math.exp(-10*dt));
    const t=anda/1.05*TAU,r=ritmo,re=Math.sin(tempo*1.7);
    salto.rotation.y=volta;
    o.corpo.position.y=ossos.corpo[2]-.88+P.y+.025*re+.03*r*Math.sin(2*t);o.corpo.position.z=ossos.corpo[3]+P.z;
    o.corpo.rotation.set(P.pe,P.gira+.04*r*Math.sin(t),.03*r*Math.sin(t),'YXZ');o.cabeca.rotation.set(.05*re-P.pe,-P.gira*.5,0,'YXZ');
    // A cauda respira e atrasa em relação ao corpo.
    for(let i=1;i<=7;i++){const w=.03*Math.sin(tempo*1.7-i*.5);o['r'+i].rotation.set((i<4?P.c1:i<7?P.c2:P.c3)*(i<4?.8:1)+w,P.lado*(i<5?.3:.12),.03*r*Math.sin(t-i*.6),'YXZ');}
    for(const [l,q] of [['A',1],['B',-1]]){const Y=l==='A'?P.aY:P.bY,X_=l==='A'?P.aX:P.bX,D=l==='A'?P.aD:P.bD;
      o['braco'+l].rotation.set(X_*.5,Y*.6+q*.05*r*Math.sin(t),.04*re*q,'YXZ');o['ante'+l].rotation.set(X_,Y*.5,0,'YXZ');o['pinca'+l].rotation.set(.06*Math.sin(tempo*2.1+q),Y*.25,0,'YXZ');o['dedo'+l].rotation.x=D+.07*Math.max(0,Math.sin(tempo*2.6+q*2));}
    desPatas(o,4,t,.12+.6*r,P.abre-P.y*.5);
    salto.updateMatrixWorld(true);
    const n=Math.floor(anda/.52);if(e&&n!==passo){passo=n;if(r>.5)esgSom(e,'escorpiao-pata');}
  };
  root.userData.ferrao=v=>{o.r7.getWorldPosition(v);return v;};
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=8,luz=1;volta=0;
    if(e.st.stun>0)Object.assign(alvo,tonto);
    else if(a){
      const k=Math.min(1,a.t/a.etapa.aviso);taxa=24;
      if(a.nome==='des-jato'){
        if(!a.bateu){linha([[0,base],[.4,arma],[.9,arma],[1,jorra,BONECO_CURVA.cai]],k);luz=1+2.8*k*k;if(k>.5)alvo.c2+=.02*Math.sin(tempo*60);}else{linha([[0,jorra],[.42,jorra],[1,base]],a.pos);luz=1+2*(1-bonecoSuave(a.pos,0,.5));}
      }else if(a.nome==='des-garra'){
        if(!a.i){if(!a.bateu)linha([[0,base],[.55,puxa],[.86,puxa],[1,fecha,BONECO_CURVA.cai]],k);else linha([[0,fecha],[.3,fecha],[.9,base]],a.pos);}
        else if(!a.bateu){linha([[0,fecha],[.5,ergue,BONECO_CURVA.solta],[.82,ergue],[1,fere,BONECO_CURVA.cai]],k);luz=1+1.6*k;}else linha([[0,fere],[.35,fere],[1,base]],a.pos);
      }else{
        if(!a.bateu)linha([[0,base],[.5,enrola],[.85,enrola],[1,varre,BONECO_CURVA.cai]],k);else linha([[0,varre],[.35,varre],[.9,base]],a.pos);
        const t=a.bateu?.12+a.pos:Math.max(0,a.t-a.etapa.aviso+.12);volta=TAU*bonecoSuave(t,0,.46);
      }
    }else Object.assign(alvo,base);
    const k=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);if(k>.01){alvo.z-=.12*k;alvo.pe-=.06*k;alvo.c1-=.15*k;}
    aplica(e,dt,taxa);b.mat.userData.luz.value=luz+.12*Math.sin(tempo*3);
  };
  aplica(null,1,99);
  root.userData.quedaDur=1.5;let som=0;
  root.userData.queda=(e,t)=>{
    const k=bonecoSuave(t,.05,.6),f=bonecoSuave(t,.35,1.15);volta=0;
    Object.assign(alvo,{...base,y:-.42*k,pe:.05*k,c1:-.55*f,c2:-.42*f,c3:-.3*f,lado:.5*f,aY:-.4*k,bY:.4*k,aX:.35*k,bX:.35*k,aD:.5*k,bD:.4*k,abre:.42*k+.1*Math.sin(t*22)*(1-k)});
    aplica(null,1/60,16);b.mat.userData.luz.value=1-bonecoSuave(t,.3,1.2);const {x,z}=root.position;
    if(!som&&t>.4){som=1;desPoeira(x,z,22,1.2);pedraSom('queda-corpo',{x,z,vol:1.1,tom:.75});}
    if(som===1&&t>1.05){som=2;desPoeira(x,z,8);pedraSom('escaravelho-casca',{x,z,vol:.7,tom:.55});}
  };
  return root;
};
// Poça de veneno: fica um pouco no chão e fere quem para em cima.
function desPoca(x,z,r,dura=2.8){
  const mat=fadeMat(0xffffff,0);mat.map=pedraFixo('des-poca',()=>new THREE.MeshBasicMaterial({map:canvasTex(128,128,c=>{
    c.translate(64,64);for(const [k,cor] of [[1,'rgba(40,70,12,.75)'],[.86,'#6fa316'],[.62,'#a8dc2c'],[.3,'#d8f56a']]){c.fillStyle=cor;c.beginPath();for(let i=0;i<=26;i++){const a=i*TAU/26,l=58*k*(.86+.13*Math.sin(a*5+k*3)+.06*Math.sin(a*9));i?c.lineTo(l*Math.cos(a),l*Math.sin(a)):c.moveTo(l*Math.cos(a),l*Math.sin(a));}c.fill();}
  })})).map;mat.blending=THREE.NormalBlending;
  let toque=.45;const g=pedraFx({x,z},dura,(o,k,dt)=>{
    const s=r*2.1*bonecoSuave(k,0,.08);o.children[0]?.scale.set(s,1,s);mat.opacity=.85*(1-bonecoSuave(k,.8,1));
    if(Math.random()<dt*9)emit(x+rand(-r,r)*.7,.15,z+rand(-r,r)*.7,0xc8f04a,1,{speed:.2,up:.8,life:.5,size:.16,grav:0});
    if((toque-=dt)<=0&&k<.88){toque=.8;for(const p of players)if(!p.dash&&d2(p.pos,{x,z})<r*r)desFere(p,5,'Veneno','#cdf56a');}
  });
  const m=new THREE.Mesh(flatPlane(),mat);m.position.y=.045;m.rotation.y=rand(0,TAU);g.add(m);
}
function desJorro(e,a,fim){
  const o=e.mesh.userData.ferrao(new THREE.Vector3()),[x,z]=giganteFrente(e,a.face,fim),d=new THREE.Vector3(x,.15,z).sub(o),L=d.length();
  const mats=[[.2,0x7fc41c,.75],[.09,0xe6ff8a,.95]].map(([r,c,k])=>{const m=fadeMat(c,k);m.userData={r,k};return m;});
  const g=pedraFx({x:0,z:0},.42,(q,k)=>{const f=1-bonecoSuave(k,.35,1);for(const c of q.children){c.scale.set(c.material.userData.r*f,c.material.userData.r*f,L);c.material.opacity=c.material.userData.k*f;}});
  for(const m of mats){const c=new THREE.Mesh(G('des-jorro',()=>new THREE.CylinderGeometry(1.5,.6,1,8,1,true).rotateX(Math.PI/2).translate(0,0,.5)),m);c.position.copy(o);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d.clone().normalize());g.add(c);}
  for(let i=0;i<34;i++){const t=i/34,q=o.clone().addScaledVector(d,t);emit(q.x+rand(-.15,.15),q.y,q.z+rand(-.15,.15),i%3?0xa8dc2c:0xe6ff8a,1,{speed:1,up:.8,life:.5,size:.26,grav:-7});}
}
function desEscorpiao(e,dt,c){
  e.kb.multiplyScalar(Math.exp(-14*dt));
  const a=e.acao,quer=Math.atan2(c.ux,c.uz),n=pedraNivel();if(a){e.face=a.face;return;}
  const caca=n.antecipa>0,vira=(caca?3*n.passo:2.3)*dt*c.slow;e.face+=clamp(pedraVolta(e.face,quer),-vira,vira);e.atk-=dt*c.slow;
  const torto=Math.abs(pedraVolta(e.face,quer)),ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist),{x,z}=e.pos;
  let perto=0;eachPlayer(p=>{if(!p.dead&&d2(p.pos,e.pos)<DES_CAUDA.raio**2)perto++;});
  e.cercado=c.dist<3&&torto>.85?(e.cercado||0)+dt:0;
  if(e.atk<=0&&ve&&pedraVezDeBater(e)){
    if(e.cercado>.25||perto>1&&Math.random()<.4){
      e.cercado=0;esgSom(e,'escorpiao-estala');
      esgAcao(e,'des-cauda',[{aviso:DES_CAUDA.aviso*pedraVaria(1,1.15),forca:DES_CAUDA.forca,areas:[{inner:0,outer:DES_CAUDA.raio,width:TAU,angle:0}],bate(a,x,z){esgSom(e,'escorpiao-corta');ringFx(x,z,0xf0c088,DES_CAUDA.raio,.3);desPoeira(x,z,18,1.2);}}],{recupera:.9,folga:rand(.8,1.3)*n.pausa,segue:{passo:1.2}});return;
    }
    if(c.dist<3.15&&torto<(caca?.8:.45)){
      const face=e.face,et=[{aviso:DES_GARRA.aviso*pedraVaria(1,1.3),forca:DES_GARRA.forca,areas:[attackSector(0,DES_GARRA.raio,face,DES_GARRA.abre)],pausa:.16,
        bate(a){giganteRastro(e,a.etapa.areas[0],1);esgSom(e,'escorpiao-fecha');const f=et[1];if(f)[f.x,f.z]=giganteFrente(e,a.face,DES_FERRAO.frente);}}];
      // A garra às vezes emenda no ferrão, que cai na frente dele.
      if(Math.random()<(caca?n.cadeia:.35))et.push({aviso:DES_FERRAO.aviso,som:['escorpiao-estala',{tom:1.2}],forca:DES_FERRAO.forca,areas:[{inner:0,outer:DES_FERRAO.raio,width:TAU,angle:0}],bate(a,x,z){giganteImpacto(x,z,1,{pedras:6,cor:0xa8dc2c,forca:.2});esgSom(e,'escorpiao-crava');desPoca(x,z,1.05,2.6);}});
      esgSom(e,'escorpiao-estala',{tom:.85});esgAcao(e,'des-garra',et,{recupera:.95,folga:rand(.8,1.4)*n.pausa,face,segue:{passo:1.25}});return;
    }
    if(c.dist>DES_JATO.min&&c.dist<DES_JATO.alcance+.6&&torto<.5){
      const face=e.face,mede=f=>giganteLivre(e.pos.x,e.pos.z,Math.sin(f),Math.cos(f),DES_JATO.alcance,.05);let fim=mede(face);const f0=giganteFaixa(face,DES_JATO.ini,fim,DES_JATO.largura),[px,pz]=giganteFrente(e,face,f0.meio);
      esgSom(e,'escorpiao-carrega');
      esgAcao(e,'des-jato',[{aviso:DES_JATO.aviso*pedraVaria(1,1.25),forca:DES_JATO.forca,x:px,z:pz,areas:[f0],
        antes(k){if(Math.random()<.3+.5*k){const v=e.mesh.userData.ferrao(new THREE.Vector3());emit(v.x+rand(-.3,.3),v.y+rand(-.2,.2),v.z+rand(-.3,.3),0xc8f04a,1,{speed:.3,up:-.4,life:.4,size:.14+.14*k,grav:-3});}},
        bate(a){desJorro(e,a,fim);esgSom(e,'escorpiao-jorra');const [x,z]=giganteFrente(e,a.face,Math.max(1.6,fim-.9));desPoca(x,z,1.1);}}],
        {recupera:.9,folga:rand(1.1,1.8)*n.pausa,face,segue:{meio:f0.meio,mede(f){fim=mede(f);}}});return;
    }
  }
  if(c.dist>2.4||!ve)moveE(e,Math.sin(e.face)*.5+c.ux*.5,Math.cos(e.face)*.5+c.uz*.5,e.T.speed*c.slow,dt);
}
Object.assign(pedraReceitas,{
  'escorpiao-pata':[.2,.3,{v:3,pri:1,min:.09},k=>{k.graos(3,.09,em=>k.modos(1150+500*k.sorte(),'osso',.03,.35,{em}),1);k.rui(.1,.2,{de:1800,ate:900,q:1});}],
  'escorpiao-estala':[.8,.65,{v:2,pri:3,min:.12},k=>{k.graos(6,.55,em=>k.modos(820+260*k.sorte(),'osso',.05,.5,{em}),1);k.rui(.6,.35,{de:700,ate:2000,q:1.5,at:.3});}],
  'escorpiao-carrega':[1.15,.65,{v:2,pri:3,min:.15},k=>{k.ton(240,1,.2,{ate:640,tipo:'triangle',at:.4,vib:.03,vibHz:13});k.graos(12,.95,em=>k.ton(420+500*k.sorte(),.05,.16,{ate:900,em,at:.01}),1);k.rui(.9,.35,{de:1200,ate:3400,q:1.8,at:.5});}],
  'escorpiao-jorra':[.8,.8,{v:2,pri:3,min:.1,eco:.2},k=>{k.rui(.55,.9,{de:3000,ate:900,q:.8,at:.02});k.rui(.6,.4,{de:5200,ate:2600,q:1.4,em:.06});k.ton(320,.3,.2,{ate:120,tipo:'triangle'});}],
  'escorpiao-fecha':[.35,.85,{v:2,pri:3,min:.06},k=>{k.modos(640,'osso',.12,.7,{});k.modos(1500,'osso',.06,.5,{em:.01});k.baque(150,.12,.6,{ate:60});k.rui(.16,.5,{de:900,ate:2200,q:.9});}],
  'escorpiao-corta':[.45,.65,{v:2,pri:3,min:.1},k=>{k.rui(.36,.85,{de:480,ate:1500,q:.9,at:.06});k.graos(4,.2,em=>k.modos(1100,'osso',.04,.3,{em}),1);}],
  'escorpiao-crava':[.45,.8,{v:2,pri:3,min:.06},k=>{k.baque(130,.14,.8,{ate:50});k.modos(1350,'osso',.08,.5,{});k.rui(.3,.5,{de:2600,ate:700,q:.9,em:.02});}]
});
if(desNova){
  AI.escorpiao=desEscorpiao;
  ETYPES.escorpiao={ai:'escorpiao',hp:270,speed:2.6,r:.95,dmg:18,h:2.3,color:0xa8dc2c,build:()=>pedraActor('escorpiao')};
}
