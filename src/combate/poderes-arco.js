// Arco Lunar: combo e poderes 25 a 29. Dano, área e tempo ficam aqui.
const arcLuz=0xaebcff,arcBranco=0xf0f2ff;
function arcFlecha(p,dx,dz,dmg,{vel=25,alcance=weaponOf(p).reach,fura=0,forte=false,basico=true,desvio=0}={}){
  const a=Math.atan2(dx,dz)+desvio,W=weaponOf(p);dx=Math.sin(a);dz=Math.cos(a);
  shoot({x:p.pos.x+dx*.45,z:p.pos.z+dz*.45,dx,dz,speed:vel,dmg,life:alcance/vel,pierce:fura,knock:forte?1:.25,
    weaponCrit:W,size:forte?.24:.15,color:arcBranco,trail:arcLuz,pl:p,basic:basico});
  const s=projs.at(-1),m=s.m;s.arcoLunar=true;
  m.geometry=G('safiraVazia',()=>new THREE.BufferGeometry());m.scale.setScalar(1);m.rotation.y=a;
  // Sai na altura do arco e desce de leve. A colisão continua na linha do chão.
  const corpo=pedraJoint(m,0,.38,0);armasNovas.flechaSolta(corpo,forte?1.35:1);
  const luz=lamMat('risco',{uDe:new THREE.Vector3(0,0,forte?-3.4:-2),uAte:new THREE.Vector3(0,0,.55),uArco:new THREE.Vector3(),uLarg:forte?.26:.12,uCabeca:3,uRabo:.05,uForca:1.15,uFeixe:0,uCor:grimCor(arcLuz)},lamDupla);
  grimMalha(corpo,lamFita(),luz,5);pedraGlow(corpo,0xcfd8ff,forte?1.1:.55,0,0,.5);
  s.onEnd=o=>{
    luz.dispose();lamEstouro(o.x,1.2,o.z,arcLuz,forte?1.7:.95,.26,forte?0:2);emit(o.x,1,o.z,0xdfe6ff,forte?12:6,{speed:3.6,up:2.2,life:.3,size:.28,grav:5});
    // Toque curto no alvo, mais fraco na parede. No fim do alcance a flecha some em silêncio.
    if(o.life>0)pedraSom('arco-impacto',{x:o.x,z:o.z,vol:o.pierce<0?1:.5,tom:o.pierce<0?1:1.25});
  };
  return s;
}
function arcSolta(p,forte){
  const x=p.pos.x+Math.sin(p.face)*.9,z=p.pos.z+Math.cos(p.face)*.9;
  emit(x,1.35,z,0xdfe6ff,forte?14:6,{speed:forte?4:2.4,up:1.2,life:.22,size:.3,grav:0});flashAt(x,z,0xaebcff,forte?26:11);
  pedraSom('arco-solta',{x:p.pos.x,z:p.pos.z,tom:forte?.78:1});
}
function arcBasico(p,o){
  const W=weaponOf(p),[dx,dz]=aimDir();
  if(o.passo===1)arcFlecha(p,dx,dz,W.dmg);
  if(o.passo===2)for(const s of [-1,1])arcFlecha(p,dx,dz,W.dmg*.72,{desvio:s*.075});
  if(o.passo===3){arcFlecha(p,dx,dz,W.dmg*2.1,{vel:32,alcance:W.reach*1.25,fura:4,forte:true});lamOnda(p.pos.x,p.pos.z,arcLuz,1.3,.3);shake(.06);}
  arcSolta(p,o.passo===3);return 0;
}
// Chuva de Estrelas: flechas caem inclinadas do fundo da sala, para a câmera alta ver cada uma.
function arcChuva(p,o){
  const t=clampAim(8.5),r=2.75,total=2.25,n=34,sorte=grimSorteio(Math.floor(S.time*60)%997+1),quedas=[];
  let pulso=.42;
  const g=pedraFx(t,total,(m,k,dt)=>{
    const s=k*total,u=selo.material.uniforms;
    u.uT.value=s*2;u.uAbre.value=lamSuave(s,0,.25)*1.05;u.uForca.value=.95*(1-lamSuave(k,.88,1));u.uProg.value=k;
    for(const q of quedas){
      const v=(s-q.em)/.2;q.f.visible=v>0&&v<1;
      if(q.f.visible)q.f.position.set(q.x-1.9*(1-v),7*(1-v)+.5,q.z-2.6*(1-v));
      if(v>=1&&!q.caiu){
        q.caiu=true;const x=t.x+q.x,z=t.z+q.z;
        lamRisco([x-1,3.4,z-1.35],[x,.1,z],arcLuz,.26,.26);lamEstouro(x,.25,z,arcLuz,1.05,.24,2);
        emit(x,.2,z,0xdfe6ff,4,{speed:2.4,up:2.4,life:.35,size:.26,grav:-6});
        if(q.i%4===0)pedraSom('arco-estrela',{x,z,tom:.9+.09*(q.i%5)});
      }
    }
    if(s>=pulso&&s<2.1){pulso+=.27;aoe(t.x,t.z,r,9);flashAt(t.x,t.z,0xaebcff,16);}
  });
  const selo=lamChao(g,'selo',r,{uForca:0,uAbre:0,uProg:0,uCor:grimCor(arcLuz)},.075);
  for(let i=0;i<n;i++){
    const a=i*2.4,d=r*.92*Math.sqrt((i+.5)/n),f=pedraJoint(g,0,0,0);f.visible=false;
    f.lookAt(t.x+1.9,-7,t.z+2.6);armasNovas.flechaSolta(f,1.15);
    pedraPart(f,'gem',0xcdd6ff,0,0,-1,.17,.17,3.4,0,true).castShadow=false;
    quedas.push({i,f,x:Math.cos(a)*d+sorte(-.2,.2),z:Math.sin(a)*d+sorte(-.2,.2),em:.2+i*(total-.5)/n});
  }
  arcSolta(p,true);const c=[p.pos.x-.1,2.2,p.pos.z];lamRisco(c,[c[0]+(t.x-c[0])*.4,8,c[2]+(t.z-c[2])*.4],arcLuz,.22,.35);
}
// Flecha da Lua: o feixe para na primeira parede.
function arcLua(p,o){
  const [dx,dz]=aimDir(),x0=p.pos.x,z0=p.pos.z;let l=1;
  while(l<24&&!blocked(x0+dx*(l+.25),z0+dz*(l+.25),.1))l+=.25;
  for(const e of enemies){
    if(e.dead||e.spawnT>0)continue;
    const ex=e.pos.x-x0,ez=e.pos.z-z0,f=ex*dx+ez*dz;
    if(f<0||f>l+e.r||Math.abs(ex*dz-ez*dx)>.85+e.r)continue;
    hurtEnemy(e,46*(p.traco?.longe&&f>5.5?p.traco.longe:1),{knock:1.4});lamEstouro(e.pos.x,1.1,e.pos.z,arcLuz,2.2,.36,0);
    emit(e.pos.x,1.1,e.pos.z,0xe6eaff,12,{speed:5.5,up:3,life:.4,size:.34});
  }
  const A=[x0+dx*.9,1.35,z0+dz*.9],B=[x0+dx*l,1.2,z0+dz*l];
  const g=pedraFx({x:0,z:0},.62,(m,k)=>{
    const some=(1-k)**1.5;
    raios.forEach((r,i)=>{const u=r.material.uniforms;u.uT.value=k*.62;u.uLarg.value=[1.05,.42,.15][i]*(.35+.65*some)*(1+.12*Math.sin(k*60));u.uForca.value=[.75,1.1,1.5][i]*some;});
    for(let i=0;i<2;i++){const t=Math.random()*l;emit(x0+dx*t,1.2+rand(-.3,.3),z0+dz*t,0xdfe6ff,1,{speed:.9,up:1,life:.6,size:.3,grav:-.5});}
  });
  // Cabeça e rabo fora da faixa: a fita fica cheia de ponta a ponta.
  const raios=[arcLuz,0xd6dcff,0xffffff].map((c,i)=>grimMalha(g,lamFita(),lamMat('risco',{uDe:new THREE.Vector3(...A),uAte:new THREE.Vector3(...B),uArco:new THREE.Vector3(),uLarg:1,uCabeca:3,uRabo:-2,uForca:0,uFeixe:0,uCor:grimCor(c)},lamDupla),5+i*.1));
  lamEstouro(B[0],1.2,B[2],arcLuz,2.6,.42,1);lamOnda(x0,z0,arcLuz,1.8,.4);
  for(let i=1;i<=3;i++)flashAt(x0+dx*l*i/3,z0+dz*l*i/3,0xaebcff,34);
  arcSolta(p,true);shake(.2);pedraSom('arco-lua',{x:x0,z:z0});
}
// Laço Lunar: três fios presos ao chão seguram o alvo. O chefe resiste, mas fica lento.
function arcLaco(p,o){
  const e=o.alvo?.dead?null:o.alvo;arcSolta(p,false);
  if(!e)return;
  const chefe=armaChefe(e),dura=chefe?1.4:2.4,x=e.pos.x,z=e.pos.z;
  lamRisco([p.pos.x,1.35,p.pos.z],[x,1.1,z],arcLuz,.2,.3);hurtEnemy(e,16);armaPrende(e,dura);applyStatus(e,'chill',dura+1);
  lamEstouro(x,1.1,z,arcLuz,1.8,.34,0);flashAt(x,z,0xaebcff,28);pedraSom('arco-laco',{x,z});
  const g=pedraFx(e.pos,dura,(m,k)=>{
    if(e.dead)return true;
    const s=k*dura,nasce=lamSuave(s,0,.16),fim=lamSuave(k,.9,1);m.position.set(e.pos.x,0,e.pos.z);
    if(!chefe&&s<dura-.1){e.pos.x+=(x-e.pos.x)*.3;e.pos.z+=(z-e.pos.z)*.3;}
    const u=selo.material.uniforms;u.uT.value=s*2;u.uAbre.value=nasce*1.05;u.uForca.value=1-fim;u.uProg.value=1-k;
    fios.forEach((f,i)=>{const v=f.material.uniforms;v.uT.value=s;v.uCabeca.value=nasce*1.4;v.uForca.value=(1.1+.3*Math.sin(s*14+i*2))*(1-fim);v.uDe.value.set(x+raio*Math.cos(i*TAU/3+.5)-e.pos.x,.08,z+raio*Math.sin(i*TAU/3+.5)-e.pos.z);});
    aro.rotation.y=s*2.6;aro.position.y=alto*.5+.08*Math.sin(s*5);aro.scale.setScalar(1.7-.7*nasce);for(const c of aro.children)c.material.opacity=nasce*(1-fim);
  });
  const raio=1.35+e.r,alto=Math.min(2.6,e.T.h),selo=lamChao(g,'selo',raio,{uForca:0,uAbre:0,uProg:1,uCor:grimCor(arcLuz)},.075);
  const fios=[0,1,2].map(()=>grimMalha(g,lamFita(),lamMat('risco',{uDe:new THREE.Vector3(),uAte:new THREE.Vector3(0,alto*.5,0),uArco:new THREE.Vector3(0,.12,0),uLarg:.1,uCabeca:0,uRabo:-2,uForca:0,uFeixe:0,uCor:grimCor(arcLuz)},lamDupla),5));
  const aro=pedraJoint(g,0,alto*.5,0);arcRibbon(aro,e.r+.42,.1,5.2,arcLuz);arcRibbon(aro,e.r+.44,.03,4.9,0xffffff);
}
function arcSalto(p,o){
  const de=p.pos.clone(),voo=.5;p.invuln=Math.max(p.invuln,.46);
  pedraFx(de,voo,(m,k)=>{
    if(p.obra!==o)return true;
    const u=1-(1-clamp((k-.12)/.88,0,1))**1.7;p.pos.x=de.x-o.dx*3.9*u;p.pos.z=de.z-o.dz*3.9*u;collide(p.pos,p.r);
    if(k<.8)emit(p.pos.x,.9+Math.sin(k*Math.PI),p.pos.z,0xcfd8ff,1,{speed:.6,up:.2,life:.4,size:.3,grav:1});
  });
  // Um arco de lua fica onde o salto começou.
  const g=pedraFx(de,.42,(m,k)=>{const u=l.material.uniforms;u.uT.value=k*.4;u.uForca.value=1.1*Math.sin(Math.PI*Math.min(1,k+.2));u.uSome.value=.7*k*k;});
  g.rotation.y=Math.atan2(o.dx,o.dz);const l=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(arcLuz),uForca:0,uSome:0},lamDupla),4,0,.35,-1);l.scale.setScalar(.7);
  emit(de.x,.15,de.z,0xa59a90,10,{speed:2.4,up:1.4,life:.45,size:.45,spread:.5});pedraSom('esquiva',{x:de.x,z:de.z,tom:1.2});
}
function arcLeque(p){
  const [dx,dz]=aimDir();
  for(let i=-2;i<=2;i++)arcFlecha(p,dx,dz,13,{desvio:i*.17,basico:false,alcance:10});
  arcSolta(p,true);
}
// Eclipse: quem atira para dentro do círculo vê a flecha bater na borda e voltar ao alvo mais próximo.
const arcSol={cor:0x8f7bff};
function arcEclipse(p,o){
  const t=clampAim(8),r=3.5,total=5.2;let pulso=.6;
  const g=pedraFx(t,total,(m,k)=>{
    const s=k*total,nasce=lamSuave(s,0,.35),fim=lamSuave(k,.92,1),u=selo.material.uniforms;
    u.uT.value=s;u.uAbre.value=nasce*1.05;u.uForca.value=.9*(1-fim);u.uProg.value=1-k;
    const a=astro.material.uniforms;a.uT.value=s*.6;a.uForca.value=nasce*(1-fim);astro.scale.setScalar(1.55*(.5+.5*nasce)*(1+.03*Math.sin(s*5)));astro.position.y=3.5+.12*Math.sin(s*1.7);
    borda.material.uniforms.uForca.value=(.55+.25*Math.sin(s*6)+clarao)*nasce*(1-fim);clarao*=.86;
    for(const q of projs){
      if(q.owner!=='p'||!q.arcoLunar)continue;
      const x=q.x-t.x,z=q.z-t.z,d=Math.hypot(x,z),fora=q.vx*x+q.vz*z>0;
      if(d<r-.1&&!q.eclipse){q.eclipse={n:3};q.bounce=Math.max(q.bounce,2);}
      if(q.eclipse&&q.eclipse.n>0&&d>r-.35&&fora){
        q.eclipse.n--;q.hit.clear();q.dmg*=.85;q.life=Math.max(q.life,.45);
        const e=nearestEnemy(t.x,t.z,r),v=Math.hypot(q.vx,q.vz);let nx=-x/d,nz=-z/d;
        if(e){const l=Math.hypot(e.pos.x-q.x,e.pos.z-q.z)||1;nx=(e.pos.x-q.x)/l;nz=(e.pos.z-q.z)/l;}
        q.vx=nx*v;q.vz=nz*v;clarao=.9;
        lamEstouro(q.x,1,q.z,arcSol.cor,1.1,.24,2);pedraSom('arco-ricochete',{x:q.x,z:q.z,tom:1+.12*(3-q.eclipse.n)});
      }
      if(q.eclipse)q.m.rotation.y=Math.atan2(q.vx,q.vz);
    }
    if(s>=pulso){pulso+=.6;aoe(t.x,t.z,r,5);}
  });
  let clarao=0;
  const selo=lamChao(g,'selo',r,{uForca:0,uAbre:0,uProg:1,uCor:grimCor(arcSol.cor)},.075),borda=lamChao(g,'onda',r*1.04,{uK:1,uForca:0,uCor:grimCor(arcLuz)},.07);
  const astro=grimMalha(g,G('arcAstro',()=>new THREE.PlaneGeometry(1,1)),grimMat('nucleo',{uTam:1.05,uForca:0}),6,0,3.5,0);
  arcSolta(p,true);pedraSom('arco-eclipse',{x:t.x,z:t.z});
}
