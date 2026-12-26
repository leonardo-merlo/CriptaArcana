// Martelo Rúnico: combo e poderes 20 a 24. Dano, área e tempo ficam aqui.
const mrtFrio=0x4fd0ff,mrtClaro=0xbdf6ff;
// O Carcereiro usa a mesma inteligência dos outros inimigos da prisão, por isso conta à parte.
const armaChefe=e=>isBoss(e)||e.type==='chaves';
function armaPrende(e,dur){if(!e.dead)applyStatus(e,'stun',armaChefe(e)?.42:dur);}
// Lascas de gelo em volta de um ponto, com o piso rachado por baixo.
function mrtGelo(x,z,raio,dura,{cristais=5,alto=1,vazio=0,rachado=true}={}){
  const g=pedraFx({x,z},dura,(m,k)=>{
    const s=k*dura,fim=lamSuave(k,.72,1);
    chao.material.uniforms.uAbre.value=1-(1-Math.min(1,s/.16))**3;chao.material.uniforms.uAlfa.value=.95*(1-fim);
    if(fenda){fenda.material.uniforms.uAbre.value=1-(1-Math.min(1,s/.1))**3;fenda.material.uniforms.uAlfa.value=1-fim;}
    for(const [c,atraso] of pedras){const u=c.material.uniforms;u.uCresce.value=.95*clamp((s-atraso)/.16,0,1);u.uT.value=s;u.uTrinca.value=lamSuave(k,.5,.85)*.9;u.uAlfa.value=.94*(1-fim);c.position.y=-.5*fim;}
  });
  const chao=grimChao(g,'chaoGelo',raio*1.18,{uAbre:0,uAlfa:1});chao.position.y=.07;
  const fenda=rachado&&lamChao(g,'rachado',raio*1.05,{uAbre:0,uCalor:0,uAlfa:1},.062),pedras=[];
  for(let i=0;i<cristais;i++){
    const a=TAU*i/cristais+.4*Math.sin(i*7.1),d=vazio||raio*.42*(cristais>1),c=grimMalha(g,grimCepoGeo(),grimMat('gelo',{uCresce:0,uAlfa:.94,uTrinca:0,uLado:1},{side:THREE.FrontSide}),3,Math.sin(a)*d,0,Math.cos(a)*d);
    c.rotation.set(.34*Math.cos(a),i*1.7,-.34*Math.sin(a));c.scale.set(.62*alto,alto*(.75+.4*Math.abs(Math.sin(i*3.3))),.62*alto);
    pedras.push([c,.03+.05*Math.abs(Math.sin(i*5))]);
  }
  return g;
}
const mrtCacos=()=>grimCacosGeo('mrtCacos',30,r=>{
  const a=r(0,TAU),v=r(1.2,4.2);return [[Math.cos(a)*r(.1,.5),r(.1,.5),Math.sin(a)*r(.1,.5)],[Math.cos(a)*v,r(2.4,6.4),Math.sin(a)*v],r(.07,.24)];
});
function mrtLascas(x,z,tam=1){
  const g=pedraFx({x,z},.8,(m,k)=>{c.material.uniforms.uT.value=k*.8;c.material.uniforms.uAlfa.value=.92*(1-lamSuave(k,.6,1));});
  const c=grimMalha(g,mrtCacos(),grimMat('cacos',{uDur:.9,uGrav:18,uAlfa:.92,uCorA:grimCor(0x1c6f9f),uCorB:grimCor(0xc4f3ff),uQuente:grimCor(0x1f5a70)}),4);
  g.scale.setScalar(tam);
}
function mrtImpacto(x,z,raio,forca=1){
  lamEstouro(x,.35,z,mrtFrio,raio*1.15,.36,1);lamOnda(x,z,mrtFrio,raio*1.1,.42);mrtLascas(x,z,.7+.14*raio);
  emit(x,.3,z,mrtClaro,Math.round(18*forca),{speed:6,up:4.5,life:.5,size:.34,spread:.9,grav:-9});
  flashAt(x,z,0x6fdcff,26+20*forca);shake(.1+.12*forca);
}
function mrtBasico(p,o){
  const W=weaponOf(p),[dx,dz]=aimDir();
  if(o.passo<3){
    const [,,,hits]=meleeWeapon(W.reach,1.35,()=>W.dmg*(o.passo===2?1.1:1),{knock:1.1});
    for(const e of hits.slice(0,3)){
      lamEstouro(e.pos.x,1.05,e.pos.z,mrtFrio,1.35,.26,2);
      emit(e.pos.x,1.05,e.pos.z,mrtClaro,9,{speed:5,up:3,life:.32,size:.3,grav:8});
    }
    if(hits.length){flashAt(hits[0].pos.x,hits[0].pos.z,0x6fdcff,24);shake(.1);pedraSom('martelo-golpe',{x:p.pos.x,z:p.pos.z});}
    return hits.length;
  }
  // Esmagamento: racha o piso, atinge em volta do ponto e congela.
  const x=p.pos.x+dx*1.75,z=p.pos.z+dz*1.75,r=2.05;let n=0;
  for(const e of enemies)if(!e.dead&&e.spawnT<=0&&d2(e.pos,{x,z})<(r+e.r)**2){n++;hitWithWeapon(p,e,W.dmg*1.75,{knock:1.7,status:'chill',dur:1.8});}
  mrtGelo(x,z,r*.8,1.15,{cristais:4,alto:.62});mrtImpacto(x,z,r,.7);
  pedraSom('martelo-esmaga',{x,z});return n;
}
function mrtQueda(p,o){
  const de=p.pos.clone(),l=Math.min(6,Math.hypot(o.t.x-de.x,o.t.z-de.z)),{dx,dz,a}=o,sai=.14*a.dur,chega=a.toque*a.dur;
  p.invuln=Math.max(p.invuln,chega);
  pedraFx(de,chega,(m,k)=>{
    if(p.obra!==o)return true;
    const u=clamp((k*chega-sai)/(chega-sai),0,1);
    p.pos.x=de.x+dx*l*u;p.pos.z=de.z+dz*l*u;collide(p.pos,p.r);
    if(u>0&&u<1)emit(p.pos.x,1.6+Math.sin(u*Math.PI)*1.3,p.pos.z,mrtClaro,2,{speed:.7,up:.2,life:.4,size:.32,grav:1.5});
  });
}
function mrtQuedaToque(p,o){
  const x=p.pos.x+o.dx*.8,z=p.pos.z+o.dz*.8;
  aoe(x,z,3.1,36,{knock:1.5,status:'chill',dur:2.4});
  mrtGelo(x,z,3,1.7,{cristais:9,alto:1.15,vazio:2.25});mrtGelo(x,z,1.5,1.3,{cristais:0,rachado:false});
  mrtImpacto(x,z,3.1,1.2);pedraSom('martelo-esmaga',{x,z,tom:.8});pedraSom('gelo-cresce',{x,z,vol:.8});
}
function mrtRetorno(p,o){
  const ida=new Set(),volta=new Set(),x0=p.pos.x+o.dx*.8,z0=p.pos.z+o.dz*.8;
  let x=x0,z=z0,indo=true,andou=0,zumbe=0,raio=0;
  const g=pedraFx({x:0,z:0},4,(m,k,dt)=>{
    const v=(indo?17:20)*dt;
    if(indo){
      x+=o.dx*v;z+=o.dz*v;andou+=v;
      if(andou>=8.2||blocked(x,z,.25)){indo=false;lamEstouro(x,1.1,z,mrtFrio,1.8,.3,0);pedraSom('raio',{x,z,vol:.7});}
    }else{
      const ax=p.pos.x-x,az=p.pos.z-z,l=Math.hypot(ax,az);
      if(p.dead)return true;
      if(l<.8+v){emit(p.pos.x,1.2,p.pos.z,mrtClaro,12,{speed:3,up:2,life:.3,size:.3});pedraSom('martelo-pega',{x:p.pos.x,z:p.pos.z});return true;}
      x+=ax/l*v;z+=az/l*v;
    }
    m.position.set(x,1.1,z);corpo.rotation.x-=dt*21;m.rotation.y=Math.atan2(o.dx,o.dz);
    if((zumbe-=dt)<=0){zumbe=.21;pedraSom('martelo-gira',{x,z});}
    if((raio-=dt)<=0){raio=.07;lamRisco([x,1.1,z],[x+rand(-1.1,1.1),rand(.1,2),z+rand(-1.1,1.1)],0x9fd8ff,.09,.16);}
    emit(x,1.1,z,mrtClaro,1,{speed:.8,up:.4,life:.35,size:.36,grav:0});
    const set=indo?ida:volta;
    for(const e of enemies)if(!e.dead&&e.spawnT<=0&&!set.has(e)&&d2(e.pos,{x,z})<(e.r+.85)**2){
      set.add(e);hurtEnemy(e,20,{status:'shock',dur:2.5,knock:.5,from:{x,z}});
      lamEstouro(e.pos.x,1.1,e.pos.z,0x9fd8ff,1.7,.3,0);flashAt(e.pos.x,e.pos.z,0x8fd8ff,30);shake(.09);
      pedraSom('martelo-golpe',{x:e.pos.x,z:e.pos.z});pedraSom('raio',{x:e.pos.x,z:e.pos.z,vol:.6});
    }
  });
  g.userData.martelo=true;g.position.set(x,1.1,z);
  const corpo=armasNovas.marteloSolto(g);pedraGlow(g,0x58d6ff,2.2);
}
function mrtBigorna(p,o){
  const x=p.pos.x+o.dx*.55,z=p.pos.z+o.dz*.55,total=1.02,alcance=5.6;
  mrtGelo(x,z,1.1,1.5,{cristais:0});mrtImpacto(x,z,1.4,.5);pedraSom('martelo-esmaga',{x,z,vol:.7,tom:1.15});pedraSom('martelo-bigorna',{x,z});
  let pulso=0;
  const g=pedraFx({x,z},total,(m,k,dt)=>{
    if(p.obra!==o)return true;
    const u=selo.material.uniforms;u.uT.value=k*5;u.uAbre.value=lamSuave(k,0,.2)*1.05;u.uForca.value=.9*(1-lamSuave(k,.9,1));u.uProg.value=k;
    for(const e of enemies){
      if(e.dead||e.spawnT>0)continue;
      const ax=x-e.pos.x,az=z-e.pos.z,l=Math.hypot(ax,az);
      if(l>alcance||l<1.35+e.r)continue;
      const f=(armaChefe(e)?.7:e.T.ai==='brute'||e.r>.9?2.2:6)*dt;e.pos.x+=ax/l*f;e.pos.z+=az/l*f;collide(e.pos,e.r);
      if(Math.random()<dt*9)lamRisco([e.pos.x,.9,e.pos.z],[x,.7,z],mrtFrio,.07,.24);
    }
    if((pulso-=dt)<=0){pulso=.25;const a=grimMalha(m,flatPlane(),lamMat('onda',{uK:1,uForca:.7,uCor:grimCor(mrtFrio)}),-1,0,.08,0);aneis.push([a,k*total]);}
    // Anéis que se fecham: a leitura é de puxão, não de explosão.
    for(const [a,t] of aneis){const v=(k*total-t)/.5;a.visible=v<1;a.scale.setScalar(Math.max(.01,2*alcance*(1-v)));a.material.uniforms.uForca.value=.75*Math.sin(Math.PI*Math.min(1,v));}
  });
  const aneis=[],selo=lamChao(g,'selo',1.7,{uForca:0,uAbre:0,uProg:0,uCor:grimCor(mrtFrio)},.075);
  o.fim=()=>{
    aoe(x,z,3.4,30,{knock:2});for(const e of enemies)if(d2(e.pos,{x,z})<(3.4+e.r)**2)armaPrende(e,.8);mrtGelo(x,z,2.6,1.1,{cristais:6,alto:.8,vazio:1.7});mrtImpacto(x,z,3.4,1);
    pedraSom('martelo-esmaga',{x,z});pedraSom('gelo-quebra',{x,z,vol:.8});
  };
}
const mrtMenir=()=>G('mrtMenir',()=>{const E=pedraEscultor();
  E.loft(0x6a7aa0,[[0,-.5,0,.42,.3],[.02,.35,0,.4,.28],[.05,1.05,0,.27,.2],[.1,1.42,.02,.05,.05]],6);
  E.loft(0x8fa1c8,[[.3,-.4,.12,.22,.2],[.36,.3,.14,.18,.16],[.42,.62,.14,.03,.03]],5);
  E.loft(0x566488,[[-.32,-.4,.06,.22,.2],[-.38,.2,.08,.2,.16],[-.46,.5,.08,.03,.03]],5);return E.finish();});
const mrtRuna=()=>G('mrtRuna',()=>{const E=pedraEscultor();
  E.panel(0xBDF6FF,.03,.55,.31,[[0,.24],[.1,.06],[.03,.06],[.03,-.05],[.12,-.2],[0,-.1],[-.12,-.2],[-.03,-.05],[-.03,.06],[-.1,.06]],.014);return E.finish();});
function mrtFenda(p,o){
  const face=Math.atan2(o.dx,o.dz),hit=new Set(),n=7,passo=1.18,cada=.055,total=1.7,x0=p.pos.x,z0=p.pos.z;
  const pedra=prisonFinish(.62),luz=pedraBrilho(1.3);luz.transparent=true;
  mrtImpacto(x0+o.dx*1.3,z0+o.dz*1.3,1.5,.5);pedraSom('martelo-fenda',{x:x0+o.dx*4,z:z0+o.dz*4});
  const g=pedraFx(p.pos,total,(m,k)=>{
    const s=k*total;
    blocos.forEach((b,i)=>{
      const t=s-i*cada,sobe=clamp(t/.13,0,1),e=1+2.7*(sobe-1)**3+1.7*(sobe-1)**2;
      b.visible=t>0;b.position.y=-1.7*b.scale.y*(1-e)-1.8*lamSuave(k,.78,1);
      if(t<=0||b.userData.foi)return;
      b.userData.foi=true;b.getWorldPosition(vMrt);
      emit(vMrt.x,.2,vMrt.z,0x9fb4cc,7,{speed:3,up:3.5,life:.45,size:.42,spread:.5,grav:-8});lamOnda(vMrt.x,vMrt.z,mrtFrio,1.05,.3);
      for(const e of enemies)if(!hit.has(e)&&!e.dead&&d2(e.pos,vMrt)<(1.12+e.r)**2){
        hit.add(e);hurtEnemy(e,34,{knock:1.2,status:'chill',dur:1.2});lamEstouro(e.pos.x,1,e.pos.z,mrtFrio,1.7,.3,0);
        flashAt(e.pos.x,e.pos.z,0x6fdcff,26);shake(.1);pedraSom('martelo-golpe',{x:e.pos.x,z:e.pos.z});
      }
    });
    for(const b of blocos)b.userData.brilho.material.opacity=.75*(1-lamSuave(k,.6,1));
    luz.color.setScalar(1.35*(1-lamSuave(k,.6,1))+.1);risco.material.uniforms.uAbre.value=1;
    risco.material.uniforms.uAlfa.value=.9*(1-lamSuave(k,.8,1));risco.scale.z=2*Math.min(1,s/(n*cada))*passo*n*.62;risco.position.z=1+risco.scale.z*.42;
  });
  g.rotation.y=face;
  const risco=grimMalha(g,flatPlane(),lamMat('rachado',{uAbre:1,uCalor:.5,uAlfa:1}),-1,0,.063,1);risco.scale.set(2.6,1,1);
  const blocos=[];
  for(let i=0;i<n;i++){
    const d=1.7+i*passo;
    if(blocked(x0+o.dx*d,z0+o.dz*d,.2))break;
    const b=pedraJoint(g,.26*Math.sin(i*2.4),0,d),t=.95+.42*Math.sin(Math.PI*(i+1.4)/(n+1));
    b.scale.set(t*.95,t,t*.95);b.rotation.set(-.16,-face+.5*Math.sin(i*4),.2*Math.sin(i*2.9));b.visible=false;
    const c=part(b,mrtMenir(),pedra),r=part(b,mrtRuna(),luz);c.castShadow=true;r.castShadow=false;b.userData.brilho=pedraGlow(b,0x58d6ff,1.5,0,.55,.45);blocos.push(b);
  }
}
const vMrt=new THREE.Vector3();
function mrtAvalanche(p,o){
  const face=Math.atan2(o.dx,o.dz),presos=new Set(),total=.5;let bateu=false,trilha=0;
  p.invuln=Math.max(p.invuln,total+.08);
  const g=pedraFx(p.pos,total,(m,k,dt)=>{
    if(p.obra!==o||bateu)return true;
    const v=14.5*(1-.35*k)*dt,x=p.pos.x,z=p.pos.z;
    p.pos.x+=o.dx*v;p.pos.z+=o.dz*v;collide(p.pos,p.r);
    const parou=(p.pos.x-x)*o.dx+(p.pos.z-z)*o.dz<v*.35;
    m.position.copy(p.pos);
    const u=onda.material.uniforms;u.uT.value=k*.6;u.uForca.value=1.05*Math.min(1,k*8);u.uSome.value=lamSuave(k,.8,1)*.7;
    let muro=parou;
    for(const e of enemies){
      if(e.dead||e.spawnT>0)continue;
      const ex=e.pos.x-p.pos.x,ez=e.pos.z-p.pos.z,f=ex*o.dx+ez*o.dz,l=Math.abs(ex*o.dz-ez*o.dx);
      if(!presos.has(e)&&f>-.4&&f<1.6+e.r&&l<1.25+e.r){
        presos.add(e);hurtEnemy(e,19,{status:'chill',dur:1.5});lamEstouro(e.pos.x,1,e.pos.z,mrtFrio,1.6,.28,2);shake(.08);pedraSom('martelo-golpe',{x:e.pos.x,z:e.pos.z});
      }
      if(presos.has(e)&&!armaChefe(e)){
        const ax=e.pos.x,az=e.pos.z,falta=Math.max(0,1.25+e.r-f);
        e.pos.x+=o.dx*falta;e.pos.z+=o.dz*falta;collide(e.pos,e.r);
        if(falta>.05&&(e.pos.x-ax)*o.dx+(e.pos.z-az)*o.dz<falta*.3)muro=true;
      }
    }
    if((trilha-=dt)<=0){trilha=.07;mrtGelo(p.pos.x,p.pos.z,.85,.75,{cristais:2,alto:.42,rachado:false});}
    emit(p.pos.x+o.dx,.3,p.pos.z+o.dz,mrtClaro,3,{speed:2.6,up:2,life:.45,size:.45,spread:.9});
    if(muro){
      bateu=true;const x1=p.pos.x+o.dx*1.4,z1=p.pos.z+o.dz*1.4;
      for(const e of presos)if(!e.dead&&d2(e.pos,p.pos)<12){hurtEnemy(e,24);armaPrende(e,1);}
      mrtGelo(x1,z1,1.7,1,{cristais:5,alto:.9});mrtImpacto(x1,z1,2.2,1);pedraSom('martelo-esmaga',{x:x1,z:z1});
    }
  });
  g.rotation.y=face;
  const onda=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(mrtFrio),uForca:0,uSome:0},lamDupla),4,0,.5,-.9);onda.scale.set(.8,1.6,.8);
  pedraSom('martelo-avalanche',{x:p.pos.x,z:p.pos.z});
}
