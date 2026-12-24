// Lança da Alvorada: combo e poderes 30 a 34. Dano, área e tempo ficam aqui.
const lncCor=0xffc02e,lncClaro=0xffeeb0;
// Quem está na linha à frente, do mais perto ao mais longe. A primeira parede encerra a linha.
function lncLinha(p,dx,dz,alcance,larg){
  let l=.6;while(l<alcance&&!blocked(p.pos.x+dx*(l+.2),p.pos.z+dz*(l+.2),.08))l+=.2;
  const q=[];
  for(const e of enemies){
    if(e.dead||e.spawnT>0)continue;
    const x=e.pos.x-p.pos.x,z=e.pos.z-p.pos.z,f=x*dx+z*dz;
    if(f>-.2&&f<l+e.r&&Math.abs(x*dz-z*dx)<larg+e.r)q.push([f,e]);
  }
  return {l:Math.min(l,alcance),q:q.sort((a,b)=>a[0]-b[0]).map(v=>v[1])};
}
function lncFaisca(e,raio=1.4,v=2){
  lamEstouro(e.pos.x,1.1,e.pos.z,lncCor,raio,.28,v);
  emit(e.pos.x,1.1,e.pos.z,lncClaro,9,{speed:5,up:2.6,life:.3,size:.28,grav:7});
}
function lncTraco(p,dx,dz,de,ate,larg,y=1.12,dura=.2){
  const x=p.pos.x,z=p.pos.z;lamRisco([x+dx*de,y,z+dz*de],[x+dx*ate,y,z+dz*ate],lncCor,larg,dura);
}
function lncBasico(p,o){
  const W=weaponOf(p),[dx,dz]=aimDir();
  if(o.passo<3){
    const {l,q}=lncLinha(p,dx,dz,W.reach+(o.passo===2?.5:0),.42);
    for(const e of q){hitWithWeapon(p,e,W.dmg*(o.passo===2?1.12:1),{knock:.55});lncFaisca(e);}
    lncTraco(p,dx,dz,1.2,l+.5,.3,o.passo===2?1.25:1.1);
    const x=p.pos.x+dx*l,z=p.pos.z+dz*l;emit(x,1.1,z,lncClaro,5,{speed:2,up:.8,life:.25,size:.26,grav:0});
    if(q.length){flashAt(q[0].pos.x,q[0].pos.z,0xffc24a,24);shake(.08+.02*q.length);pedraSom('lanca-golpe',{x,z,tom:o.passo===2?1.1:1});}
    return q.length;
  }
  // Giro: cada inimigo é atingido quando a haste passa por ele.
  const face=p.face,foi=new Set(),r=W.reach-.7,dura=(.78-o.toque)*o.dur;
  const g=pedraFx(p.pos,dura+.16,(m,k,dt)=>{
    if(p.obra!==o&&k<.7)return true;
    const giro=o.a.gira(o.fase),a=face+1.1+giro;m.position.set(p.pos.x,0,p.pos.z);
    lua.rotation.y=a-1.05;fio.rotation.y=a-.55;
    const u=lua.material.uniforms;u.uT.value=k*dura;u.uForca.value=1.05*Math.min(1,k*7)*(1-lamSuave(k,.76,1));u.uSome.value=lamSuave(k,.7,1)*.8;
    fio.children[0].material.opacity=.8*Math.min(1,k*8)*(1-lamSuave(k,.74,1));
    emit(p.pos.x+Math.sin(a)*r,1.05,p.pos.z+Math.cos(a)*r,lncClaro,1,{speed:.8,up:.5,life:.35,size:.3,grav:0});
    for(const e of enemies){
      if(e.dead||e.spawnT>0||foi.has(e)||d2(e.pos,p.pos)>(r+e.r)**2)continue;
      const falta=(((Math.atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z)-face-1.1)%TAU)+TAU)%TAU;
      if(falta>giro+.25)continue;
      foi.add(e);hitWithWeapon(p,e,W.dmg*1.5,{knock:1.3});lncFaisca(e,1.7,0);flashAt(e.pos.x,e.pos.z,0xffc24a,24);shake(.07);
      pedraSom('lanca-golpe',{x:e.pos.x,z:e.pos.z,tom:.86});
    }
  });
  const lua=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(lncCor),uForca:0,uSome:0},lamDupla),4,0,.62,0);lua.scale.set(r/2.72,.5,r/2.72);
  const fio=pedraJoint(g,0,1,0);arcRibbon(fio,r+.05,.07,1.9,0xfff2c0,0);
  lamOnda(p.pos.x,p.pos.z,lncCor,r*.9,.5);return 0;
}
const lncEspigao=()=>G('lncEspigao',()=>{const E=pedraEscultor();
  E.loft(0xFFD24A,[[0,-.1,0,.13,.13],[.02,.8,0,.1,.1],[.06,1.75,0,.004,.004]],5);E.loft(0xFFF6CC,[[0,-.05,.05,.06,.06],[.03,1.3,.03,.004,.004]],4);return E.finish();});
// Estandarte: fere quem entra no círculo e cura aos poucos quem luta dentro dele.
function lncEstandarte(p,o){
  const x=p.pos.x+o.dx*1.05,z=p.pos.z+o.dz*1.05,r=3,total=4.6;let pulso=.6,clarao=1;
  aoe(x,z,r,26,{knock:.9});for(const e of enemies)if(!e.dead&&e.spawnT<=0&&d2(e.pos,{x,z})<(r+e.r)**2)lncFaisca(e,1.7,0);
  const luz=pedraBrilho(1.1);luz.transparent=true;
  const g=pedraFx({x,z},total,(m,k,dt)=>{
    const s=k*total,nasce=lamSuave(s,0,.22),fim=lamSuave(k,.92,1),u=selo.material.uniforms;clarao*=Math.exp(-5*dt);
    u.uT.value=s;u.uAbre.value=nasce*1.05;u.uForca.value=(1+.4*clarao)*(1-fim);u.uProg.value=1-k;
    raios.forEach((f,i)=>{const v=f.material.uniforms;v.uT.value=s;v.uLarg.value=[1,.46,.17][i]*(.75+.5*clarao)*nasce*(1-.8*fim);v.uForca.value=[.3,.55,.95][i]*(1+.8*clarao)*(1-fim);});
    lanca.position.y=1.24-.5*fim+.5*(1-nasce);lanca.rotation.y+=dt*.5;
    espigoes.forEach(([c,em],i)=>{
      const v=clamp((s-em)/.16,0,1),e=1+2.7*(v-1)**3+1.7*(v-1)**2,bate=.12*clarao*Math.sin(i*2+s*20);
      c.scale.y=Math.max(.01,(.62+bate+.3*(i%2))*e*(1-fim));});
    luz.color.setScalar(.95+.7*clarao);luz.opacity=.9*(1-fim);
    if(Math.random()<dt*16){const a=rand(0,TAU),d=r*Math.sqrt(Math.random());emit(x+Math.cos(a)*d,.1,z+Math.sin(a)*d,lncClaro,1,{speed:.2,up:1.7,life:.9,size:.26,grav:-.6});}
    if(s>=pulso&&s<total-.2){
      pulso+=.6;clarao=1;aoe(x,z,r,6);lamOnda(x,z,lncCor,r,.45);flashAt(x,z,0xffc24a,16);pedraSom('lanca-pulso',{x,z});
      for(const q of players)if(!q.dead&&q.hp<q.maxHp&&d2(q.pos,{x,z})<r*r){q.hp=Math.min(q.maxHp,q.hp+1.2);emit(q.pos.x,1.2,q.pos.z,0x9dffb0,5,{speed:1,up:1.8,life:.5,size:.3,grav:-1});}
    }
  });
  const selo=lamChao(g,'selo',r,{uForca:0,uAbre:0,uProg:1,uCor:grimCor(lncCor)},.075),lanca=armasNovas.lancaSolta(g,1.1);
  const raios=[lncCor,0xffdf80,0xffffff].map((c,i)=>grimMalha(g,lamFita(),lamMat('risco',{uDe:new THREE.Vector3(0,-.2,0),uAte:new THREE.Vector3(0,7.5,0),uArco:new THREE.Vector3(),uLarg:0,uCabeca:3,uRabo:-2,uForca:0,uFeixe:0,uCor:grimCor(c)},lamDupla),5+i*.1));
  const espigoes=Array.from({length:14},(_,i)=>{
    const a=TAU*i/14,c=part(g,lncEspigao(),luz);c.position.set(Math.cos(a)*r*.96,0,Math.sin(a)*r*.96);c.rotation.set(.16*Math.sin(a),-a,-.16*Math.cos(a));c.castShadow=false;return [c,.04+.016*i];});
  lamEstouro(x,.4,z,lncCor,3,.42,1);lamOnda(x,z,lncCor,r*1.25,.5);emit(x,.4,z,lncClaro,26,{speed:6,up:4,life:.5,size:.34,grav:-5});
  flashAt(x,z,0xffc24a,46);shake(.2);pedraSom('lanca-estandarte',{x,z});
}
// Horizonte: a haste estica até a parede ou por nove metros e atravessa a fila inteira.
function lncHorizonte(p,o){
  const [dx,dz]=aimDir(),{l,q}=lncLinha(p,dx,dz,9,.62),x0=p.pos.x,z0=p.pos.z;
  for(const e of q){hurtEnemy(e,42,{knock:1.6});lncFaisca(e,2.1,0);flashAt(e.pos.x,e.pos.z,0xffc24a,26);}
  // O giro da haste acompanha o alcance real: contra a parede ela para antes.
  o.estica=clamp(l-2.2,.4,6.4);
  const g=pedraFx({x:0,z:0},.5,(m,k)=>{const some=(1-k)**1.6;fios.forEach((f,i)=>{const u=f.material.uniforms;u.uT.value=k*.5;u.uLarg.value=[.9,.34,.12][i]*(.3+.7*some);u.uForca.value=[.7,1.05,1.4][i]*some;});});
  const A=new THREE.Vector3(x0+dx*1.3,1.12,z0+dz*1.3),B=new THREE.Vector3(x0+dx*(l+.4),1.12,z0+dz*(l+.4));
  const fios=[lncCor,0xffdf80,0xffffff].map((c,i)=>grimMalha(g,lamFita(),lamMat('risco',{uDe:A,uAte:B,uArco:new THREE.Vector3(),uLarg:1,uCabeca:3,uRabo:-2,uForca:0,uFeixe:0,uCor:grimCor(c)},lamDupla),5+i*.1));
  for(let i=0;i<14;i++){const t=1.4+i/14*(l-1);emit(x0+dx*t,1.1,z0+dz*t,lncClaro,2,{speed:2,up:1.2,life:.45,size:.3,grav:-.5});}
  lamEstouro(B.x,1.12,B.z,lncCor,2.6,.42,1);lamOnda(x0,z0,lncCor,1.9,.4);flashAt((x0+B.x)/2,(z0+B.z)/2,0xffc24a,40);shake(.22);pedraSom('lanca-horizonte',{x:x0,z:z0});
}
function lncSalto(p,o){
  const de=p.pos.clone(),l=Math.min(6.2,Math.hypot(o.t.x-de.x,o.t.z-de.z)),{dx,dz,a}=o,sai=.16*a.dur,chega=.62*a.dur;
  p.invuln=Math.max(p.invuln,chega+.05);
  emit(de.x+dx*.9,.1,de.z+dz*.9,0xb8a48a,10,{speed:2.6,up:1.6,life:.4,size:.4,spread:.4});
  pedraFx(de,chega,(m,k)=>{
    if(p.obra!==o)return true;
    const u=clamp((k*chega-sai)/(chega-sai),0,1);
    p.pos.x=de.x+dx*l*u;p.pos.z=de.z+dz*l*u;collide(p.pos,p.r);
    if(u>0)emit(p.pos.x,1+Math.sin(u*Math.PI)*1.5,p.pos.z,lncClaro,2,{speed:.6,up:.2,life:.45,size:.32,grav:.5});
  });
}
function lncSaltoToque(p,o){
  const x=p.pos.x+o.dx*1.2,z=p.pos.z+o.dz*1.2,r=2.8;
  aoe(x,z,r,34,{knock:1.6});for(const e of enemies)if(!e.dead&&d2(e.pos,{x,z})<(r+e.r)**2)lncFaisca(e,1.6,0);
  // Aurora: meia coroa de raios que sobe do ponto do pouso.
  const g=pedraFx({x,z},.8,(m,k)=>{
    chao.material.uniforms.uAbre.value=1-(1-Math.min(1,k*7))**3;chao.material.uniforms.uAlfa.value=1-lamSuave(k,.6,1);
    feixes.forEach((f,i)=>{const u=f.material.uniforms,s=lamSuave(k,0,.12+.012*i);u.uT.value=k;u.uForca.value=1.1*s*(1-lamSuave(k,.35,1));u.uAte.value.setLength(.3+(2.9+.7*(i%2))*s);});
  });
  const chao=lamChao(g,'rachado',r*.8,{uAbre:0,uCalor:1,uAlfa:1},.065);
  const feixes=Array.from({length:11},(_,i)=>{const a=TAU*i/11;return grimMalha(g,lamFita(),lamMat('risco',{uDe:new THREE.Vector3(Math.cos(a)*.3,.1,Math.sin(a)*.3),uAte:new THREE.Vector3(Math.cos(a),.75,Math.sin(a)),uArco:new THREE.Vector3(),uLarg:.17,uCabeca:3,uRabo:-.1,uForca:0,uFeixe:0,uCor:grimCor(i%2?0xff9a2e:lncCor)},lamDupla),5);});
  lamEstouro(x,.35,z,lncCor,r*1.2,.4,1);lamOnda(x,z,lncCor,r*1.15,.45);emit(x,.3,z,lncClaro,24,{speed:6.5,up:4.5,life:.5,size:.34,grav:-8});
  flashAt(x,z,0xffb53a,46);shake(.24);pedraSom('lanca-queda',{x,z});
}
// Roda Solar: duas lanças de luz em cruz giram deitadas e avançam moendo o caminho.
function lncRoda(p,o){
  const [dx,dz]=aimDir(),total=1.75,r=1.65;let x=p.pos.x+dx*1.3,z=p.pos.z+dz*1.3,pulso=0,parou=false;
  const g=pedraFx({x,z},total,(m,k,dt)=>{
    const nasce=lamSuave(k,0,.1),fim=lamSuave(k,.88,1),v=6.4*(1-.55*k)*dt;
    if(!parou){if(blocked(x+dx*(v+.7),z+dz*(v+.7),.2))parou=true;else{x+=dx*v;z+=dz*v;}}
    m.position.set(x,0,z);giro.rotation.y+=dt*23;giro.scale.setScalar(Math.max(.01,(.35+.65*nasce)*(1-fim)));
    luas.forEach((l,i)=>{const u=l.material.uniforms;u.uT.value=k*total;u.uForca.value=.95*nasce*(1-fim);u.uSome.value=.15+.1*Math.sin(k*40+i);});
    halo.material.opacity=.7*(1-fim);const c=chao.material.uniforms;c.uK.value=.72;c.uForca.value=.8*nasce*(1-fim);
    const a=giro.rotation.y;emit(x+Math.sin(a)*r,.9,z+Math.cos(a)*r,lncClaro,2,{speed:1.6,up:1,life:.4,size:.3,grav:0});
    for(const e of enemies)if(!e.dead&&e.spawnT<=0&&!armaChefe(e)&&e.r<.9&&!parou&&d2(e.pos,{x,z})<(r+e.r)**2){e.pos.x+=dx*v*.8;e.pos.z+=dz*v*.8;collide(e.pos,e.r);}
    if((pulso-=dt)<=0&&k<.9){
      pulso=.21;let n=0;
      for(const e of enemies)if(!e.dead&&e.spawnT<=0&&d2(e.pos,{x,z})<(r+e.r)**2){n++;hurtEnemy(e,8,{knock:.1,from:{x,z}});if(n<4)lncFaisca(e,1.1,2);}
      if(n){flashAt(x,z,0xffc24a,20);shake(.05);pedraSom('lanca-golpe',{x,z,vol:.6,tom:1.25});}
    }
  });
  const chao=lamChao(g,'onda',r*1.5,{uK:.7,uForca:0,uCor:grimCor(lncCor)},.07),giro=pedraJoint(g,0,.95,0),halo=pedraGlow(g,0xffb52a,2.6,0,1,0);
  for(const a of [0,Math.PI/2]){const j=pedraJoint(giro,0,0,0);j.rotation.set(0,a,0);const h=pedraJoint(j,0,0,0);h.rotation.x=Math.PI/2;h.scale.setScalar(.92);const l=armasNovas.lancaSolta(h,0);l.position.y=-.34;}
  const luas=[0,1,2,3].map(i=>{const l=grimMalha(giro,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(i%2?0xff8a1e:lncCor),uForca:0,uSome:0},lamDupla),4,0,-.1,0);l.rotation.y=i*Math.PI/2-.9;l.scale.set(r/2.72,.5,r/2.72);return l;});
  pedraSom('lanca-roda',{x,z});flashAt(x,z,0xffc24a,26);
}
// Sete estocadas em leque. Cada uma mira de novo, então dá para varrer o grupo.
function lncSete(p,o){
  const total=7*.112*o.dur;let n=0;
  pedraFx(p.pos,total+.02,(m,k)=>{
    if(p.obra!==o)return true;
    while(n<7&&k*total>=n*.112*o.dur){
      const [ax,az]=aimDir(),a=Math.atan2(ax,az)+[0,.16,-.16,.08,-.24,.24,0][n],dx=Math.sin(a),dz=Math.cos(a),fim=n===6;
      const {l,q}=lncLinha(p,dx,dz,4.4,.5),y=1.1+.12*Math.sin(n*2.3);
      for(const e of q){hurtEnemy(e,fim?16:7.5,{knock:fim?1.6:.12});lncFaisca(e,fim?2:1.1,fim?0:2);}
      lncTraco(p,dx,dz,1,l+.5,fim?.46:.26,y,fim?.3:.2);
      if(q.length){flashAt(q[0].pos.x,q[0].pos.z,0xffc24a,fim?36:18);shake(fim?.16:.06);}
      pedraSom(q.length?'lanca-golpe':'lanca-vento',{x:p.pos.x,z:p.pos.z,tom:1+.07*n,vol:fim?1:.75});n++;
    }
  });
}
