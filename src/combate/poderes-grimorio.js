// Poderes do cajado e grimório, índices 10 a 14.
// Dano, área, pulsos e duração ficam aqui. A matéria de cada poder fica em efeitos-grimorio.js.
if(salaTeste)grimAquece();
const grimPulso=(k,de,ate)=>clamp((k-de)/(ate-de),0,1);
const grimSuave=(k,de,ate)=>{const v=grimPulso(k,de,ate);return v*v*(3-2*v);};
function grimVinculo(p,t,cor){
  const de=orbPos(),n=12;
  for(let i=1;i<n;i++){
    const k=i/n,lado=Math.sin(k*Math.PI)*.7,dx=t.x-de.x,dz=t.z-de.z,l=Math.hypot(dx,dz)||1;
    emit(de.x+dx*k-dz/l*lado,de.y*(1-k)+.35+Math.sin(k*Math.PI)*.7,de.z+dz*k+dx/l*lado,cor,2,{speed:.3,up:.3,life:.2+.3*k,size:.36,grav:0,spread:.12});
  }
}
// A nuvem afina sobre um aviso inimigo e abre uma janela na frente de quem ficou atrás dela.
function grimAvisoPerto(t){return teles.some(a=>(a.x-t.x)**2+(a.z-t.z)**2<30);}
function grimJanelas(t,vultos,alto,dt){
  const atras=enemies.filter(e=>!e.dead&&Math.abs(e.pos.x-t.x)<4.2&&e.pos.z-t.z<-.9&&e.pos.z-t.z>-7).slice(0,3);
  vultos.forEach((v,i)=>{
    const e=atras[i],quer=e?(e.line||e.prep||e.wind>0?.85:.55):0;
    if(e)v.set(e.pos.x-t.x,1.1-alto,e.pos.z-t.z,v.w);
    v.w+=(quer-v.w)*(1-Math.exp(-10*dt));
  });
}
function grimTempestade(p,t){
  const total=2.6,alto=4.9;
  let next=.14,n=0,clarao=0,densidade=.96;
  const raios=[],alvos=Array.from({length:4},()=>new THREE.Vector3()),vultos=Array.from({length:3},()=>new THREE.Vector4());
  const g=pedraFx(t,total,(m,k,dt)=>{
    const s=k*total,forma=grimSuave(k,0,.12),fim=grimSuave(k,.89,1);
    // A carga corre pela nuvem e se concentra pouco antes de cada pulso.
    const carga=next<1?grimPulso(k,next-.115,next)**2:0;
    clarao*=Math.exp(-11*dt);
    const u=nuvem.material.uniforms,anda=Math.sin(s*2.3+n*2.1);
    u.uT.value=s;u.uEsc.value.set(.25+.75*forma+.22*fim,.4+.6*forma-.12*fim,.3+.7*forma+.2*fim);
    u.uTam.value=.35+.65*forma+.1*fim;u.uRasga.value=.75*(1-forma)+1.15*fim+.12*grimPulso(k,.63,.9);
    densidade+=((grimAvisoPerto(t)?.62:.97)-densidade)*(1-Math.exp(-9*dt));
    grimJanelas(t,vultos,alto,dt);
    u.uDens.value=densidade*Math.min(1,k*22)*(1-fim*fim);
    u.uLuzA.value.set(anda*1.9*(1-carga*.6),-.45,.55,.22*forma+1.05*carga);
    u.uLuzB.value.w=clarao*1.25;u.uVeio.value=.25+carga*.9+clarao;
    for(let i=raios.length-1;i>=0;i--){
      const r=raios[i];r.idade+=dt;
      const v=1-r.idade/r.dura;
      if(v<=0){r.m.removeFromParent();r.m.material.dispose();raios.splice(i,1);continue;}
      // O traço muda no meio da descarga, como uma segunda passagem pelo mesmo canal.
      if(r.troca&&r.idade>.075){r.m.geometry=grimFio((r.v+2)%5);r.troca=false;}
      r.m.material.uniforms.uVida.value=v*(r.idade>.06&&r.idade<.085?.45:1);
      r.m.material.uniforms.uDesce.value=.3+r.idade*30;
    }
    if(k>=next){
      next+=.245;n++;
      const feridos=enemies.filter(e=>!e.dead&&d2(e.pos,t)<12.25);
      clarao=feridos.length?1:.8;
      alvos.forEach(a=>a.z=0);
      feridos.forEach((e,i)=>{
        const x=e.pos.x-t.x,z=e.pos.z-t.z,y=Math.min(1.5,(e.T.h||2)*.48),v=(n*2+i)%5;
        const raio=(de,ate,larg,dura,fio)=>{
          const mat=grimMat('raio',{uDe:de,uAte:ate,uLarg:larg,uVida:1,uDesce:.3,uBase:larg>.2?1:0,uCor:grimCor(0x3f74ff)},{side:THREE.DoubleSide,forceSinglePass:true});
          raios.push({m:grimMalha(m,grimFio(fio),mat,6),idade:0,dura,v:fio,troca:true});
        };
        raio(new THREE.Vector3(clamp(x*.62,-1.9,1.9)+.35*Math.sin(n*4+i),alto-.3,clamp(z*.3,-.5,.5)+.3),new THREE.Vector3(x,y,z),.32,n===4?.18:.25,v);
        // A corrente desce do corpo atingido e escapa pelo chão.
        const a=n*2.4+i;
        if(i<4)raio(new THREE.Vector3(x,y,z),new THREE.Vector3(x+.85*Math.cos(a),.06,z+.35+.5*Math.sin(a)),.16,.2,(v+1)%5);
        if(i<4)alvos[i].set(x/3.6,z/3.6,1);
        emit(e.pos.x,y,e.pos.z,0xbfdcff,7,{speed:4.5,up:3.4,life:.26,size:.3,grav:-9});
        emit(e.pos.x,.12,e.pos.z,0x5c8cff,4,{speed:3,up:.8,life:.3,size:.42});
        hurtEnemy(e,12);
        if(i<2)pedraSom('raio',{x:e.pos.x,z:e.pos.z,vol:i?.5:1,tom:.94+.04*n});
      });
      if(feridos.length)flashAt(t.x,t.z,0x6f9bff,22);
      pedraSom('trovao',{x:t.x,z:t.z,vol:feridos.length?.7:.4,tom:.9+.05*n});
    }
    const c=chao.material.uniforms;c.uT.value=s;c.uForca.value=forma*(1-fim);c.uClarao.value=clarao+carga*.35;
    alvos.forEach(a=>a.z*=Math.exp(-8*dt));
    chuva.material.uniforms.uT.value=s;chuva.material.uniforms.uForca.value=1.25*grimPulso(k,.56,.72)*(1-grimPulso(k,.93,1));
    chuva.visible=k>.56;
  });
  const chao=grimChao(g,'chaoTempestade',3.6,{uForca:0,uClarao:0,uAlvo:alvos});
  const nuvem=grimMalha(g,grimNuvem(),grimMat('vapor',{uVulto:vultos,uEsc:new THREE.Vector3(1,1,1),uTam:1,uDens:0,uRasga:1,uVeio:0,
    uFundo:grimCor(0x100e22),uTopo:grimCor(0x9896b8),uBrilho:grimCor(0x3d6bff),
    uLuzA:new THREE.Vector4(),uLuzB:new THREE.Vector4(0,-.5,.4,0)}),5,0,alto,0);
  const chuva=grimMalha(g,grimChuva(),grimMat('chuva',{uForca:0}),4);
}
function grimPrisao(p,t){
  const total=2.6,quebra=.895;
  let frozen=false,partiu=false;
  const presos=[],gelos=[];
  const g=pedraFx(t,total,(m,k)=>{
    const s=k*total,cresce=grimPulso(k,.015,.2)*.95;
    if(!frozen&&k>.13){
      frozen=true;shake(.09);
      for(const e of enemies)if(d2(e.pos,t)<(2.2+e.r)**2){
        hurtEnemy(e,22);e.st.stun=Math.max(e.st.stun||0,e.type==='chaves'||e.type==='vexa'?.42:2);
        if(!e.dead)presos.push([e,peca(grimCepoGeo(),0,THREE.FrontSide,4)]);
      }
      emit(t.x,.4,t.z,0xb5f2ff,22,{speed:4.5,up:3,life:.5,size:.34,spread:1.6});
    }
    if(!partiu)for(const [e,c] of presos){
      c.visible=!e.dead;c.position.set(e.pos.x-t.x,0,e.pos.z-t.z);c.scale.setScalar(Math.max(.8,e.r*1.45));
      c.material.uniforms.uCresce.value=grimPulso(k,.13,.2)*.8;
    }
    for(const c of gelos){c.material.uniforms.uT.value=s;c.material.uniforms.uTrinca.value=grimPulso(k,.74,quebra)**2*.95;}
    for(const c of muralha)c.material.uniforms.uCresce.value=cresce;
    chao.material.uniforms.uAbre.value=1-(1-grimPulso(k,0,.17))**3;
    if(!partiu&&k>=quebra){
      partiu=true;for(const c of gelos)c.visible=false;
      grimEstilhaco(t);
    }
    chao.material.uniforms.uAlfa.value=1-grimSuave(k,.9,1);
  });
  const peca=(geo,cresce,side,ordem)=>{
    const c=grimMalha(g,geo,grimMat('gelo',{uCresce:cresce,uAlfa:side===THREE.BackSide?.8:.92,uTrinca:0,uLado:side===THREE.BackSide?-1:1},{side}),ordem);
    gelos.push(c);return c;
  };
  const chao=grimChao(g,'chaoGelo',3.05,{uAbre:0,uAlfa:1});
  const muralha=[peca(grimGeloGeo(),0,THREE.BackSide,2),peca(grimGeloGeo(),0,THREE.FrontSide,3)];
  pedraSom('gelo-cresce',{x:t.x,z:t.z});
}
function grimEstilhaco(t){
  const g=pedraFx(t,.85,(m,k)=>{
    cacos.material.uniforms.uT.value=k*.85;cacos.material.uniforms.uAlfa.value=.9*(1-grimSuave(k,.6,1));
    nevoa.material.uniforms.uT.value=k;nevoa.material.uniforms.uEsc.value.set(1.1+1.5*k,.8+k,1.1+1.5*k);
    nevoa.material.uniforms.uRasga.value=.25+k;nevoa.material.uniforms.uDens.value=.42*(1-k);
    brilho.material.uniforms.uForca.value=Math.max(0,1-k*5);
  });
  const cacos=grimMalha(g,grimCacosGelo(),grimMat('cacos',{uDur:.95,uGrav:17,uAlfa:.9,uCorA:grimCor(0x1c7fb8),uCorB:grimCor(0xc4f3ff),uQuente:grimCor(0x1f4a5c)}),4);
  const nevoa=grimMalha(g,grimPoeiraAnel(),grimMat('vapor',{uEsc:new THREE.Vector3(1,1,1),uTam:.75,uDens:0,uRasga:0,uVeio:0,uFundo:grimCor(0x3c7ea6),uTopo:grimCor(0xd4f4ff),
    uBrilho:grimCor(0),uLuzA:new THREE.Vector4(),uLuzB:new THREE.Vector4()}),3);
  const brilho=grimMalha(g,grimQuadro(),grimMat('estrela',{uTam:2.6,uForca:1,uAnel:0,uCor:grimCor(0x74dcff)}),5,0,1.5,0);
  emit(t.x,1.4,t.z,0xc9f6ff,26,{speed:6,up:4.5,life:.55,size:.3,spread:1.6,grav:-9});
  flashAt(t.x,t.z,0x7fdcff,24);shake(.14);pedraSom('gelo-quebra',{x:t.x,z:t.z});
}
function grimMeteoro(p,t){
  const total=2.75,queda=.64,de=new THREE.Vector3(...grimAltura);
  let struck=false,next=queda,pulso=0;
  const g=pedraFx(t,total,(m,k,dt)=>{
    const age=k*total,u=Math.min(1,age/queda),c=chao.material.uniforms;
    c.uT.value=age;
    if(age<queda){
      const q=1-u*u*u,surge=grimSuave(age,0,.16);rocha.scale.setScalar(.2+.8*surge);cauda.material.uniforms.uLarg.value=.3+.7*surge;
      rocha.position.set(de.x*q,.35+de.y*q,de.z*q);cauda.position.copy(rocha.position);
      rocha.rotation.set(age*5,age*3,0);
      rocha.material.uniforms.uT.value=cauda.material.uniforms.uT.value=age;
      cauda.material.uniforms.uExt.value=.55+.6*u;
      c.uMira.value=.25+.75*u;
      emit(t.x+rocha.position.x,rocha.position.y+.4,t.z+rocha.position.z,0xffa040,3,{speed:1.6,up:2.5,life:.45,size:.42,spread:.9});
      return;
    }
    if(!struck){
      struck=true;cauda.visible=false;c.uMira.value=0;
      for(const o of [jorro,poeira,cacos,beira,fumaca])o.visible=true;
      shake(.42);flashAt(t.x,t.z,0xff8a30,75);pedraSom('meteoro-impacto',{x:t.x,z:t.z});
      emit(t.x,.4,t.z,0xffb14a,34,{speed:8,up:8,life:.65,size:.42,spread:.8,grav:-11});
      aoe(t.x,t.z,3,38,{knock:.64});
    }
    pulso*=Math.exp(-5*dt);
    if(age>=next){
      next+=.48;pulso=1;aoe(t.x,t.z,2.51,4);
      emit(t.x,.25,t.z,0xff7a2a,9,{speed:1.8,spread:2.4,life:.7,up:3.4,size:.34,grav:.4});
    }
    const a=age-queda,resto=total-queda,fim=grimSuave(k,.84,1);
    rocha.position.y=.35-Math.max(0,a-.1)*5;rocha.visible=a<.42;
    jorro.visible=a<.5;
    const j=jorro.material.uniforms;j.uT.value=a;j.uExt.value=.5+.62*(1-Math.exp(-15*a));j.uNasce.value=.15+a*1.3;j.uForca.value=1.35*(1-grimPulso(a,.12,.5));
    const d=poeira.material.uniforms,e=1-Math.exp(-4.2*a);
    poeira.visible=a<1;d.uT.value=a;d.uEsc.value.set(.7+2.9*e,.6+1.1*e,.7+2.9*e);d.uTam.value=.6+.62*e;d.uRasga.value=.05+a*.95;d.uDens.value=.62*(1-grimPulso(a,.25,1));
    d.uLuzB.value.w=1.1*Math.exp(-7*a);
    cacos.visible=a<1.35;cacos.material.uniforms.uT.value=a;
    beira.material.uniforms.uSobe.value=1-(1-grimPulso(a,0,.16))**3;
    const calor=(1-.5*grimPulso(a,.1,resto))*(1+.35*pulso)*(1-fim);
    beira.material.uniforms.uT.value=age;beira.material.uniforms.uCalor.value=calor;
    c.uAbre.value=1-(1-grimPulso(a,0,.12))**3;c.uCalor.value=calor*1.15;c.uAlfa.value=1-fim;
    const f=fumaca.material.uniforms,sobe=1-(1-grimPulso(a,.1,resto))**2;
    f.uT.value=a;f.uEsc.value.set(1+sobe*.7,.6+3.7*sobe,1);f.uTam.value=.35+.62*sobe;f.uRasga.value=.05+.2*sobe+.9*fim;f.uDens.value=.95*grimPulso(a,.12,.45)*(1-fim);
    f.uLuzA.value.set(0,-.5,.3,.45*calor);
    if(fim)beira.position.y=-.5*fim;
  });
  const vapor=(geo,fundo,topo,ordem,y)=>grimMalha(g,geo,grimMat('vapor',{uEsc:new THREE.Vector3(1,1,1),uTam:1,uDens:0,uRasga:0,uVeio:0,uFundo:grimCor(fundo),uTopo:grimCor(topo),
    uBrilho:grimCor(0xff6a18),uLuzA:new THREE.Vector4(),uLuzB:new THREE.Vector4()}),ordem,0,y,0);
  const fogo=(geo,ordem,larg)=>grimMalha(g,geo,grimMat('fogo',{uExt:.55,uLarg:larg,uNasce:0,uForca:1.15,uVel:.9},{side:THREE.DoubleSide,forceSinglePass:true}),ordem);
  const chao=grimChao(g,'chaoMeteoro',3.2,{uMira:.2,uAbre:0,uCalor:0,uAlfa:1});
  const rocha=grimMalha(g,grimMeteoroGeo(),grimMat('rocha',{uCalor:1.15,uAnel:0,uSobe:1},{depthWrite:true}),1);
  const cauda=fogo(grimCaudaGeo(),4,1);
  const beira=grimMalha(g,grimBeiraGeo(),grimMat('rocha',{uCalor:0,uAnel:1,uSobe:0},{depthWrite:true}),1);
  const cacos=grimMalha(g,grimCacosRocha(),grimMat('cacos',{uDur:1.35,uGrav:19,uAlfa:1,uCorA:grimCor(0x1f1315),uCorB:grimCor(0x7a5346),uQuente:grimCor(0xff6a1c)},{depthWrite:true}),2);
  const poeira=vapor(grimPoeiraAnel(),0x2a1b1a,0x8a6c5c,3,.15),jorro=fogo(grimJorroGeo(),4,1);
  const fumaca=vapor(grimFumaca(),0x2b2423,0xb3a5a1,5,.7);
  for(const o of [jorro,poeira,cacos,beira,fumaca])o.visible=false;
}
function grimSingularidade(p,t){
  const total=2.25;
  const g=pedraFx(t,total,(m,k,dt)=>{
    const s=k*total,abre=1-(1-grimPulso(k,0,.16))**3,fecha=grimPulso(k,.86,1)**3;
    for(const e of enemies)if(!e.dead&&d2(e.pos,t)<25){
      const f=Math.min(1,dt*(e.type==='chaves'||e.type==='vexa'?.4:2.5));
      e.pos.x+=(t.x-e.pos.x)*f;e.pos.z+=(t.z-e.pos.z)*f;collide(e.pos,e.r);
    }
    const d=disco.material.uniforms;d.uT.value=s*(1+.5*k);d.uFecha.value=abre*(1-.72*fecha);d.uForca.value=Math.min(1,k*9)*(1+.7*fecha);
    const u=nucleo.material.uniforms;u.uT.value=s;u.uTam.value=(1.62*abre+.07*Math.sin(s*9))*(1-.7*fecha)+.02;u.uForca.value=1;
    grao.material.uniforms.uT.value=s;grao.material.uniforms.uForca.value=abre*(1-fecha);
    if(k===1){grimImplosao(t);aoe(t.x,t.z,2.8,34);}
  });
  const disco=grimMalha(g,flatPlane(),grimMat('espiral',{uForca:0,uFecha:.1}),1,0,.5,0);disco.scale.set(10.4,1,10.4);
  const grao=grimPoeira(g,grimPoeiraGeo('grimGrao',90),grimMat('poeira',{uModo:0,uK:0,uTam:.5,uForca:0,uCorA:grimCor(0xa850ff),uCorB:grimCor(0xffd6ff)}),2);
  const nucleo=grimMalha(g,grimQuadro(),grimMat('nucleo',{uTam:.1,uForca:1}),3,0,1.15,0);
}
function grimImplosao(t){
  const g=pedraFx(t,.55,(m,k)=>{
    const u=astro.material.uniforms;u.uTam.value=3.1+1.5*(1-(1-k)**3);u.uForca.value=1.25*(1-k)**1.4;u.uAnel.value=.12+.68*(1-(1-k)**3);
  });
  const astro=grimMalha(g,grimQuadro(),grimMat('estrela',{uTam:3,uForca:1,uAnel:.1,uCor:grimCor(0xa34dff)},{depthTest:false}),5,0,1.1,0);
  ringFx(t.x,t.z,0xb46bff,2.8,.4);flashAt(t.x,t.z,0xb060ff,45);shake(.26);
  emit(t.x,1,t.z,0xd9a6ff,30,{speed:9,up:3.5,life:.55,size:.32,grav:0});
  pedraSom('implosao',{x:t.x,z:t.z});
}
function grimDragao(p,dx,dz){
  const start=p.pos.clone(),hit=new Set(),distance=12,face=Math.atan2(dx,dz);
  // A cabeça tomba de lado para mostrar perfil, presas e chifres à câmera alta.
  const tomba=dx<0?1.1:-1.1;
  const g=pedraFx(start,1.06,(m,k)=>{
    const s=k*1.06,[x,y,z]=grimTrajeto(k),some=grimPulso(k,.86,1);
    const [a,b,c]=grimTrajeto(k+.01),l=Math.hypot(a-x,c-z);
    cabeca.position.set(x,y+.12,z);cabeca.rotation.set(-Math.atan2(b-y,l)*.7,Math.atan2(a-x,c-z),tomba-.2*Math.cos(k*TAU));
    cabeca.scale.setScalar(1.42*Math.min(1,.35+k*6));
    // A cabeça e a área de dano são o mesmo ponto do trajeto.
    const pos={x:start.x+dx*z+dz*x,z:start.z+dz*z-dx*x};
    let mordeu=false;
    for(const e of enemies)if(!hit.has(e)&&!e.dead&&d2(e.pos,pos)<(1.28+e.r)**2){
      hit.add(e);mordeu=true;hurtEnemy(e,54,{knock:.4});
      emit(e.pos.x,1.1,e.pos.z,0xbfe6ff,16,{speed:6,up:3.5,life:.4,size:.4});
      pedraSom('acerto-corpo',{x:e.pos.x,z:e.pos.z});
    }
    if(mordeu){fecha=1;flashAt(pos.x,pos.z,0x5aa8ff,26);shake(.12);}
    fecha*=.9;
    for(const o of [cabeca,corpo]){o.material.uniforms.uT.value=s;o.material.uniforms.uSome.value=some;}
    cabeca.material.uniforms.uBoca.value=.62+.1*Math.sin(s*15)-.55*fecha;
    corpo.material.uniforms.uK.value=k;luz.position.set(x,y,z-.3);luz.material.opacity=.6*(1-some);
  });
  let fecha=0;
  g.rotation.y=face;
  const pele={uSome:0,uHalo:0},dupla={side:THREE.DoubleSide,forceSinglePass:true,depthWrite:true};
  const corpo=grimMalha(g,grimCorpoGeo(),grimMat('corpo',{...pele,uK:0,uGordo:1,uEscama:1},dupla),2);
  const cabeca=grimMalha(g,grimCabecaGeo(),grimMat('cabeca',{...pele,uBoca:.6,uEscama:0},dupla),2);
  const luz=pedraGlow(g,0x1f6dff,4.6);
  // O rastro de luz e estrelas sobrevive um instante ao corpo.
  const r=pedraFx(start,1.6,(m,k)=>{
    const s=k*1.6;astros.material.uniforms.uT.value=s;astros.material.uniforms.uK.value=s/1.06;astros.material.uniforms.uForca.value=1-grimPulso(k,.72,1);
    const u=aura.material.uniforms;u.uT.value=s;u.uK.value=Math.min(1.22,s/1.06);u.uSome.value=grimSuave(s,.95,1.5);u.uGordo.value=2-.9*grimPulso(s,1,1.5);aura.visible=s<1.5;
  });
  r.rotation.y=face;
  const aura=grimMalha(r,grimCorpoGeo(),grimMat('corpo',{...pele,uHalo:.62,uK:0,uGordo:2,uEscama:1},{side:THREE.BackSide,blending:THREE.AdditiveBlending}),1);
  const astros=grimPoeira(r,grimPoeiraGeo('grimAstros',210),grimMat('poeira',{uModo:1,uK:0,uTam:.8,uForca:1.2,uCorA:grimCor(0x4f9dff),uCorB:grimCor(0xffc983)}),3);
}
function pedraMagic(p,id,t,dx,dz){
  if(id===10){grimVinculo(p,t,0x6f9bff);grimTempestade(p,t);}
  if(id===11){grimVinculo(p,t,0x7fe0ff);grimPrisao(p,t);}
  if(id===12)grimMeteoro(p,t);
  if(id===13){grimVinculo(p,t,0xb46bff);grimSingularidade(p,t);}
  if(id===14)grimDragao(p,dx,dz);
}
