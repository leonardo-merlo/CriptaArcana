// Poderes da espada (0 a 4) e das adagas (5 a 9).
// Dano, área, pulsos e duração ficam aqui. A matéria de cada poder fica em efeitos-laminas.js.
// Corte curto em forma de lua, na cor do poder.
function lamCorte(p,lado,cor){
  const face=p.face,g=pedraFx(p.pos,.24,(m,k)=>{
    m.rotation.set(0,face+lado*(.95-1.9*k),lado*.2);m.position.y=.85;
    const u=o.material.uniforms;u.uT.value=k*.4;u.uForca.value=1.1*Math.sin(Math.PI*Math.min(1,k+.15));u.uSome.value=.6*k*k;
  });
  const o=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(cor),uForca:0,uSome:0},lamDupla),4);o.scale.setScalar(.72);
}
function lamCrescente(p,dx,dz){
  const start=p.pos.clone(),hit=new Set(),verde=0x2fe89c;
  const g=pedraFx(start,.54,(m,k)=>{
    m.position.set(start.x+dx*7*k,.62,start.z+dz*7*k);
    m.scale.setScalar(.35+.65*lamSuave(k,0,.16));
    const u=arco.material.uniforms;u.uT.value=k*.54;u.uSome.value=lamSuave(k,.62,1);u.uForca.value=1.1*Math.min(1,k*12);
    for(const e of enemies){
      const x=e.pos.x-m.position.x,z=e.pos.z-m.position.z;
      if(!hit.has(e)&&!e.dead&&Math.abs(x*dz-z*dx)<2.55+e.r&&Math.abs(x*dx+z*dz-1.55)<1+e.r){
        hit.add(e);hurtEnemy(e,29,{knock:1});
        lamEstouro(e.pos.x,1.1,e.pos.z,verde,1.5,.28,2);
        emit(e.pos.x,1.1,e.pos.z,0x8dffd0,10,{speed:5,up:3,life:.4,size:.36});
        if(hit.size<3)pedraSom('corte-pesado',{x:e.pos.x,z:e.pos.z,vol:.8});
      }
    }
    if(k>.5)emit(m.position.x+dx*2.3+dz*rand(-2,2),.7,m.position.z+dz*2.3-dx*rand(-2,2),0x6dffc2,1,{speed:.8,up:1.2,life:.5,size:.3,grav:-.6});
  });
  g.rotation.y=Math.atan2(dx,dz);
  const arco=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(verde),uForca:0,uSome:0},lamDupla),4);
  lamCorte(p,1,verde);flashAt(start.x+dx*2,start.z+dz*2,0x3dffb0,22);
}
function lamMuralha(p,dx,dz){
  const total=3.2,face=Math.atan2(dx,dz),escudos=[],w={x:p.pos.x,z:p.pos.z,dx,dz,until:S.time+total};
  const g=pedraFx(p.pos,total,(m,k)=>{
    const s=k*total,fim=lamSuave(k,.9,1);
    escudos.forEach((e,i)=>{
      const u=e.material.uniforms;u.uT.value=s+i*.3;u.uForma.value=clamp((s-Math.abs(i-1)*.09)/.32,0,1);u.uSome.value=fim;
      u.uGolpe.value.z=Math.min(1,u.uGolpe.value.z+.04);e.scale.setScalar(1.36*(.75+.25*lamSuave(s,0,.3))*(1+.05*(1-u.uGolpe.value.z)));
    });
    piso.material.uniforms.uT.value=s;piso.material.uniforms.uForca.value=.8*lamSuave(s,.1,.4)*(1-fim);
  });
  g.rotation.y=face;X.wall=w;
  // O disco se inclina para a câmera alta. Sem isso, um escudo de lado seria só um fio.
  const vista=new THREE.Vector3(0,.84,.55),sinal=dz<-.1?-1:1,n=new THREE.Vector3(dx,0,dz).multiplyScalar(.8).addScaledVector(vista,sinal*.62).normalize();
  const giro=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-face);
  const base=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),n.applyQuaternion(giro));
  for(const j of [-1,0,1]){
    const e=grimMalha(g,lamEscudoGeo(),lamMat('escudo',{uForma:0,uSome:0,uGolpe:new THREE.Vector3(0,0,1)},lamDupla),j?3:4,j*1.55,1.5,j?1.42:1.66);
    e.quaternion.copy(base);escudos.push(e);
  }
  const piso=lamChao(g,'onda',1,{uK:1,uForca:0,uCor:grimCor(0xffb93c)});piso.scale.set(5.6,1,1.5);piso.position.z=1.5;
  // O impacto acende o escudo mais próximo do projétil.
  w.golpe=shot=>{
    const lado=(shot.x-w.x)*dz-(shot.z-w.z)*dx,e=escudos[clamp(Math.round(lado/1.55),-1,1)+1];
    e.material.uniforms.uGolpe.value.set(clamp(lado-e.position.x,-.7,.7)*.7,.05,0);
  };
}
function pedraWallHit(shot){return players.some(p=>pedraMuroSegura(p.pd.wall,shot));}
function pedraMuroSegura(w,shot){
  if(!w||S.time>w.until||shot.owner==='p')return false;
  const x=shot.x-w.x,z=shot.z-w.z;
  if(Math.abs(x*w.dx+z*w.dz-1.5)>.74||Math.abs(x*w.dz-z*w.dx)>2.68)return false;
  shot.onEnd=null;w.golpe(shot);
  lamEstouro(shot.x,1.2,shot.z,0xffc04a,1.2,.26,2);emit(shot.x,1.2,shot.z,0xffd98a,9,{speed:4,up:3,life:.35,size:.32});
  pedraSom('bloqueio',{x:shot.x,z:shot.z});return true;
}
function lamGuarda(p){
  const ouro=0xffc052;
  const g=pedraFx(p.pos,1.15,(m,k)=>{
    if(X.counter===0)return true;
    m.position.copy(p.pos);m.rotation.y=p.face;
    const pulso=.5+.5*Math.sin(k*26),vai=Math.min(1,k*9)*(1-lamSuave(k,.85,1));
    brilho.material.opacity=vai*(.55+.3*pulso);foco.material.uniforms.uForca.value=vai*(.5+.35*pulso);
    const u=piso.material.uniforms;u.uT.value=k*4;u.uAbre.value=lamSuave(k,0,.16)*1.05;u.uForca.value=vai;u.uProg.value=1-k;
  });
  const brilho=pedraGlow(g,ouro,1.8,-.49,1.1,.68);
  const foco=grimMalha(g,grimQuadro(),grimMat('estrela',{uTam:.95,uForca:0,uAnel:.42,uCor:grimCor(ouro)}),6,-.49,1.15,.72);
  const piso=lamChao(g,'selo',1.45,{uForca:0,uAbre:0,uProg:1,uCor:grimCor(ouro)});
  X.counter=S.time+1.15;p.energy=Math.max(45,p.energy);
}
function pedraCounter(p){
  if(!(X.counter>S.time))return;
  X.counter=0;
  const x=p.pos.x,z=p.pos.z,fx=x+Math.sin(p.face)*.6,fz=z+Math.cos(p.face)*.6;
  aoe(x,z,4.7,41,{knock:3});
  lamEstouro(fx,1.1,fz,0xffb52e,4.4,.5,1);lamOnda(x,z,0xffb52e,4.7,.5);
  emit(fx,1.1,fz,0xffe09a,26,{speed:9,up:4,life:.55,size:.36,grav:-7});
  flashAt(fx,fz,0xffb640,42);pedraSom('retaliacao',{x,z});shake(.2);
}
function lamInvestida(p,dx,dz){
  const start=p.pos.clone(),hit=new Set(),distance=6,dura=.38,verde=0x2ff0a4;
  // O corpo tomba para mostrar o perfil quando corre de lado e ergue a cabeça quando vem de frente.
  const tomba=-.95*dx,ergue=-.5*Math.max(0,dz)+.12*Math.max(0,-dz);
  p.invuln=.41;
  pedraFx(start,dura,(m,k)=>{
    m.position.set(start.x+dx*distance*k,0,start.z+dz*distance*k);
    p.pos.x=m.position.x;p.pos.z=m.position.z;collide(p.pos,p.r);m.position.copy(p.pos);
    for(const e of enemies)if(!hit.has(e)&&!e.dead&&d2(e.pos,m.position)<(1.28+e.r)**2){
      hit.add(e);hurtEnemy(e,31,{knock:2});morde=1;
      lamEstouro(e.pos.x,1.1,e.pos.z,verde,1.9,.32,0);
      emit(e.pos.x,1,e.pos.z,0x9dffd8,14,{speed:6,up:3.5,life:.45,size:.38});
      flashAt(e.pos.x,e.pos.z,0x3dffb0,28);shake(.14);pedraSom('acerto-corpo',{x:e.pos.x,z:e.pos.z});
    }
    emit(m.position.x-dx,.15,m.position.z-dz,0x9a8f7c,2,{speed:1.4,up:1.1,life:.5,size:.5,spread:.7});
  });
  let morde=0;
  // A figura acompanha o herói e se desfaz um instante depois do bote.
  const vida=.66,g=pedraFx(start,vida,(m,k)=>{
    const s=k*vida,anda=Math.min(1,s/dura),depois=Math.max(0,s-dura)/(vida-dura),surge=lamSuave(s,0,.09);
    if(s<=dura+.02)m.position.copy(p.pos);else m.position.addScaledVector(rumo,.035*(1-depois));
    fera.scale.setScalar(1.12*(.45+.55*surge));fera.position.y=.05+.32*Math.sin(Math.PI*anda);
    morde*=.86;
    for(const c of [corpo]){const u=c.material.uniforms;u.uT.value=s;u.uBoca.value=.62*surge-.5*morde;u.uPasso.value=.45-1.05*anda;u.uSome.value=lamSuave(depois,0,1);u.uForca.value=1-.5*depois;}
    const v=vento.material.uniforms;v.uT.value=s;v.uAnda.value=distance*anda;v.uSome.value=depois;v.uForca.value=surge*(1-depois*.6);
    luz.material.opacity=.42*surge*(1-depois);
  });
  g.rotation.y=Math.atan2(dx,dz);
  const rumo=new THREE.Vector3(dx,0,dz),fera=pedraJoint(g,0,0,.35);fera.rotation.set(ergue,0,tomba);
  const corpo=lamCorpo(fera,lamLeaoGeo(),'leao',{uBoca:.6,uPasso:0,uSome:0,uForca:1},3);
  const vento=grimMalha(g,lamVentoGeo(),lamMat('vento',{uAnda:0,uSome:0,uForca:0,uCor:grimCor(verde)},lamDupla),4);
  const luz=pedraGlow(g,0x0fb87a,5.2,0,.7,.2);
}
function lamJulgamento(t){
  const total=1.5,queda=.64;let struck=false;
  // A espada desce inclinada para o fundo da sala: a câmera alta a vê inteira.
  const g=pedraFx(t,total,(m,k)=>{
    const s=k*total,u=Math.min(1,s/queda),a=Math.max(0,s-queda),some=lamSuave(s,1,1.34);
    espada.position.y=.0+8.2*(1-lamSuave(s,.12,queda)**2.6);espada.visible=s>.12&&some<1;
    const e=corpo.material.uniforms;e.uT.value=s;e.uSome.value=some;halo.material.uniforms.uSome.value=some;halo.material.uniforms.uForca.value=(1+.9*Math.exp(-9*a)*(a>0))*(1-some);
    const f=feixe.material.uniforms;f.uT.value=s;f.uLarg.value=.45+.75*u+(a>0?1.1*Math.exp(-10*a):0);f.uForca.value=(.35+.65*u)*(1-lamSuave(s,.8,1.3));
    const c=selo.material.uniforms;c.uT.value=s*3;c.uAbre.value=lamSuave(s,0,.3)*1.05;c.uForca.value=(.55+.65*u)*(1-lamSuave(a,.0,.35));c.uProg.value=u;
    if(!struck&&s>=queda){
      struck=true;lajes.visible=chao.visible=cacos.visible=true;shake(.36);pedraSom('espada-celeste',{x:t.x,z:t.z});
      aoe(t.x,t.z,3,55,{knock:.64});
      lamEstouro(t.x,.35,t.z,0xffb52e,3.6,.42,1);lamOnda(t.x,t.z,0xffc04a,3,.45);
      emit(t.x,.4,t.z,0xffdc8a,30,{speed:7,up:8,life:.7,size:.38,spread:.8,grav:-10});flashAt(t.x,t.z,0xffc254,75);
    }
    if(!struck)return;
    const fim=lamSuave(s,1.2,total);
    chao.material.uniforms.uAbre.value=1-(1-Math.min(1,a/.14))**3;chao.material.uniforms.uCalor.value=(.85+1.1*Math.exp(-6*a))*(1-fim);chao.material.uniforms.uAlfa.value=1-fim;
    lajes.material.uniforms.uSobe.value=Math.min(1,a/.2);lajes.material.uniforms.uDesce.value=fim;lajes.material.uniforms.uCalor.value=(.7+1.3*Math.exp(-6*a))*(1-fim);
    cacos.material.uniforms.uT.value=a;
    if(some>0&&some<1)emit(t.x,.6+some*4,t.z-some*2.6,0xffe3a0,2,{speed:.9,up:2,life:.5,size:.32,spread:.5,grav:1});
  });
  const eixo=pedraJoint(g,0,0,0);eixo.rotation.x=-.6;
  const espada=pedraJoint(eixo,0,8,0);espada.scale.setScalar(1.12);espada.visible=false;
  const corpo=grimMalha(espada,lamEspadaGeo(),lamMat('espada',{uHalo:0,uSome:0,uForca:1},{...lamDupla,depthWrite:true}),3);
  const halo=grimMalha(espada,lamEspadaGeo(),lamMat('espada',{uHalo:.17,uSome:0,uForca:1},{side:THREE.BackSide,blending:THREE.AdditiveBlending}),2);
  const feixe=grimMalha(g,lamFita(),lamMat('risco',{uDe:new THREE.Vector3(0,.05,0),uAte:new THREE.Vector3(0,7.4,-5.05),uArco:new THREE.Vector3(),uLarg:.4,uCabeca:1,uRabo:0,uForca:0,uFeixe:1,uCor:grimCor(0xffac2e)},lamDupla),1);
  const selo=lamChao(g,'selo',3,{uForca:0,uAbre:0,uProg:0,uCor:grimCor(0xffb93c)},.075);
  const chao=lamChao(g,'rachado',3.1,{uAbre:0,uCalor:0,uAlfa:1});
  const lajes=grimMalha(g,lamLajesGeo(),lamMat('laje',{uSobe:0,uDesce:0,uCalor:0},{...lamDupla,depthWrite:true}),1);
  const cacos=grimMalha(g,grimCacosRocha(),grimMat('cacos',{uDur:.86,uGrav:19,uAlfa:1,uCorA:grimCor(0x1b1a24),uCorB:grimCor(0x77707a),uQuente:grimCor(0xffb02e)},{depthWrite:true}),2);
  lajes.visible=chao.visible=cacos.visible=false;
}
function pedraSwordPower(p,id,dx,dz,t){
  if(id===0)lamCrescente(p,dx,dz);
  if(id===1)lamMuralha(p,dx,dz);
  if(id===2)lamGuarda(p);
  if(id===3)lamInvestida(p,dx,dz);
  if(id===4)lamJulgamento(t);
}

function lamDanca(p){
  const lilas=0xa45cff,seen=new Set();let next=0;
  p.invuln=.53;
  pedraFx(p.pos,.53,(g,k)=>{
    if(k<next)return;
    const e=nearestEnemy(p.pos.x,p.pos.z,5.7,seen);
    if(!e)return true;
    next+=.34;seen.add(e);
    const x=p.pos.x,z=p.pos.z,dx=e.pos.x-x,dz=e.pos.z-z,l=Math.hypot(dx,dz)||1;
    p.pos.lerp(e.pos,.81);collide(p.pos,p.r);
    // O corte atravessa o alvo e sobra um palmo além dele.
    const ate=[e.pos.x+dx/l*.75,1,e.pos.z+dz/l*.75];
    lamRisco([x,.95,z],ate,lilas,.5,.56);lamRisco([x-dz/l*.3,.7,z+dx/l*.3],[ate[0]-dz/l*.12,.8,ate[2]+dx/l*.12],lilas,.16,.46);
    lamEstouro(e.pos.x,1.05,e.pos.z,lilas,1.75,.32,0);emit(e.pos.x,1.05,e.pos.z,0xe0c2ff,9,{speed:5,up:2.5,life:.35,size:.32});
    lamCorte(p,seen.size%2?1:-1,lilas);hurtEnemy(e,33);pedraSom('acerto-metal',{x:e.pos.x,z:e.pos.z,tom:.9+.12*seen.size});
  });
}
function lamPasso(p,target){
  const x=p.pos.x,z=p.pos.z;
  lamFumo(x,z,1.05,.62);emit(x,.8,z,0x9a5cff,12,{speed:2.4,up:2.4,life:.5,size:.34,spread:.6});
  const old=pedraFx(p.pos,.5,(m,k)=>{vulto.userData.fio(k*.5,.1+.86*k);vulto.scale.setScalar(tam*(1+.1*k));});
  const vulto=lamSombra(old),tam=vulto.scale.x;old.rotation.y=p.face;
  const r=target.r+.82;
  p.pos.set(target.pos.x-Math.sin(target.face)*r,0,target.pos.z-Math.cos(target.face)*r);
  collide(p.pos,p.r);p.invuln=.4;p.face=target.face;
  // Um fio escuro liga a partida à chegada para o olho não perder o herói.
  lamRisco([x,.5,z],[p.pos.x,.7,p.pos.z],0x6a2fd0,.2,.34);
  lamFumo(p.pos.x,p.pos.z,1.25,.6);
  lamCorte(p,-1,0xa45cff);hurtEnemy(target,37,{status:'stun',dur:.35});
  lamEstouro(target.pos.x,1.1,target.pos.z,0xa45cff,2,.36,0);flashAt(p.pos.x,p.pos.z,0x9a4dff,24);
  pedraSom('sombra',{x:p.pos.x,z:p.pos.z});pedraSom('acerto-corpo',{x:target.pos.x,z:target.pos.z});
}
function lamExercito(p){
  const total=5,copies=[];
  const g=pedraFx(p.pos,total,(m,k)=>{
    const s=k*total;m.position.copy(p.pos);m.rotation.y=p.face;
    const slash=p.slice?Math.sin(Math.PI*p.slice.age/p.slice.duration):0;
    copies[0].userData.pose();
    for(const c of copies){
      const lado=Math.sign(c.position.x),nasce=lamSuave(s,.02+.08*(lado>0),.45),some=lamSuave(s,total-.55,total-.03);
      c.position.z=.3+.12*Math.sin(s*2.6+lado)+slash*.75;c.position.x=lado*(1.55+.05*Math.sin(s*1.9));
      c.rotation.y=-lado*.16*slash;c.userData.fio(s,some,nasce);
    }
    const u=piso.material.uniforms;u.uT.value=s;u.uEsc.value.set(2.1,.5,1);u.uDens.value=.6*lamSuave(s,0,.3)*(1-lamSuave(k,.9,1));m.children[0].rotation.y=0;
  });
  const piso=lamVapor(g,grimPoeiraAnel(),0x080310,0x33205a,1,.08);piso.material.uniforms.uTam.value=.62;piso.material.uniforms.uRasga.value=.42;
  for(const s of [-1,1]){
    const c=lamSombra(g,copies[0]?.userData);c.position.x=s*1.55;copies.push(c);
    const x=p.pos.x+Math.cos(p.face)*s*1.55,z=p.pos.z-Math.sin(p.face)*s*1.55;
    lamFumo(x,z,.75,.7);emit(x,.4,z,0x9a5cff,8,{speed:1.4,up:3,life:.6,size:.32,spread:.7,grav:.5});
  }
  X.copies=S.time+total;pedraSom('sombra',{x:p.pos.x,z:p.pos.z,tom:.85});
}
function lamMarca(p,target){
  const initial=target.hp,red=0xff2440;
  lamRisco([p.pos.x+Math.sin(p.face)*.6,1.2,p.pos.z+Math.cos(p.face)*.6],[target.pos.x,target.T.h+.6,target.pos.z],red,.17,.45,[0,.9,0]);
  const g=pedraFx(target.pos,3.4,(m,k)=>{
    m.position.set(target.pos.x,0,target.pos.z);
    // O coração acelera até o estouro e o arco no chão conta o tempo.
    const bate=Math.pow(.5+.5*Math.sin(k*k*46),3),nasce=lamSuave(k,.02,.09),u=sinal.material.uniforms,c=mira.material.uniforms;
    u.uTam.value=(1.9-.95*nasce)*(1+.1*bate+.25*lamSuave(k,.9,1));u.uForca.value=nasce;u.uPulso.value=bate;sinal.position.y=target.T.h+1.05;
    c.uT.value=k*8;c.uAbre.value=nasce*1.05;c.uProg.value=k;c.uForca.value=(.95+.35*bate)*nasce;
    if(k===1||target.dead){
      const {x,z}=target.pos;
      aoe(x,z,2.7,17+Math.min(45,(initial-target.hp)*.48));
      lamEstouro(x,1.1,z,red,2.7,.42,1);lamOnda(x,z,red,2.7,.42);
      const s=pedraFx(target.pos,.8,(q,v)=>{rubis.material.uniforms.uT.value=v*.8;});
      const rubis=grimMalha(s,lamRubis(),grimMat('cacos',{uDur:.8,uGrav:12,uAlfa:1,uCorA:grimCor(0x6e0014),uCorB:grimCor(0xff4a55),uQuente:grimCor(0xff6a6a)},{depthWrite:true}),4);
      emit(x,1.1,z,0xff5a68,20,{speed:6,up:4,life:.5,size:.36});flashAt(x,z,0xff2a45,45);shake(.18);pedraSom('explosao-rubi',{x,z});
      return true;
    }
  });
  const sinal=grimMalha(g,grimQuadro(),lamMat('sigilo',{uFig:lamCaveira(),uTam:1,uForca:0,uPulso:0},{depthTest:false}),7,0,2,0);
  const mira=lamChao(g,'selo',1.25,{uForca:0,uAbre:0,uProg:0,uCor:grimCor(red)});
}
function lamTempestade(p){
  let next=0;
  const g=pedraFx(p.pos,2.1,(m,k)=>{
    m.position.copy(p.pos);
    const r=1.13+2.74*Math.sin(k*Math.PI),abre=lamSuave(k,0,.06),fim=lamSuave(k,.9,1);
    for(const o of [laminas,esteira]){const u=o.material.uniforms;u.uK.value=k;u.uGiro.value=18*k;}
    laminas.material.uniforms.uTam.value=1.12*abre*(1-fim);laminas.material.uniforms.uForca.value=1;esteira.material.uniforms.uForca.value=1.15*abre*(1-fim);
    if(k>=next){
      next+=.17;let n=0;
      for(const e of enemies)if(Math.abs(Math.sqrt(d2(e.pos,p.pos))-r)<e.r+.85){
        hurtEnemy(e,11);if(++n>3)continue;
        lamEstouro(e.pos.x,.95,e.pos.z,0xff2440,1.15,.24,2);emit(e.pos.x,.95,e.pos.z,0xff7a80,5,{speed:5,up:2,life:.3,size:.3});
        pedraSom('acerto-metal',{x:e.pos.x,z:e.pos.z,vol:.6,tom:.95+.05*n});
      }
    }
  });
  const esteira=grimMalha(g,lamEsteiraGeo(),lamMat('esteira',{uK:0,uGiro:0,uForca:0},lamDupla),3);
  const laminas=grimMalha(g,lamAdagasGeo(),lamMat('orbita',{uK:0,uGiro:0,uTam:0,uForca:1},{...lamDupla,depthWrite:true}),4);
}
function pedraKnifePower(p,id,t,target){
  if(id===5)lamDanca(p);
  if(id===6)lamPasso(p,target);
  if(id===7)lamExercito(p);
  if(id===8)lamMarca(p,target);
  if(id===9)lamTempestade(p);
}
