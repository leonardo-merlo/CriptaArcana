// A espada da prévia usa o relógio da partida e o intervalo normal da arma.
function startTravelerCut(pl) {
  const step=S.clock<pl.chainUntil ? pl.nextSlash : 1;
  const heavy=step===3;
  const duration=basicCd(pl)*(heavy ? 1.5 : 1);
  pl.cut={step,heavy,side:step===2 ? -1 : 1,time:0,duration,
    impact:heavy ? .44 : .32,contact:false,hold:0};
  pl.nextSlash=heavy ? 1 : step+1;
  pl.chainUntil=S.clock+duration+.4;
}

function cancelTravelerCut(pl) {
  pl.chainUntil=0;
  pl.cut=null;
  pl.mesh.userData.trail.visible=false;
}

function advanceTravelerCut(pl,dt) {
  const cut=pl.cut;
  if(pl.dash || pl.leap || pl.charge || pl.shielding) return cancelTravelerCut(pl);
  if(!cut) return;
  cut.time+=dt/cut.duration;
  if(!cut.voiced && cut.time>=cut.impact*.55){
    cut.voiced=true;
    if(expedicao)pedraSom(cut.heavy?'corte-pesado':'corte-leve',{x:pl.pos.x,z:pl.pos.z,tom:cut.step===2?1.12:1});
  }
  if(!cut.contact && cut.time>=cut.impact){
    cut.contact=true;
    cut.striking=true;
    const weapon=weaponOf(pl);
    meleeWeapon(weapon.reach,.95,()=>weapon.dmg*(cut.heavy ? 1.5 : 1),{knock:cut.heavy ? 1.8 : .6});
    cut.striking=false;
    if(cut.target){
      // Segura só a pose; os controles, inimigos e relógio continuam ativos.
      cut.hold=Math.min(.13,(cut.heavy ? .06 : .035)/cut.duration);
      const {x,z}=cut.target.pos;
      cut.target=null;
      emit(x,1.12,z,0xffcf60,cut.heavy ? 16 : 9,{speed:4.8,up:2.6,life:.19,size:.31,grav:8});
      flashAt(x,z,0xffb34b,cut.heavy ? 39 : 23);
      shake(cut.heavy ? .16 : .075);
    }
  }
  if(cut.time>=1) pl.cut=null;
}

/* Poses do aventureiro. Cada pose é uma lista de canais, sempre em metros e radianos:
   p quadril · t tronco · l altura dos pés · a, b pés do lado da arma e do lado livre (x, z)
   m, o mão da arma e mão livre, no espaço do tronco · cm, co direção dos cotovelos
   g, e ponta da arma e ponta (ou frente do escudo) da mão livre, no espaço do herói
   f, ef face larga da lâmina (ou topo do escudo) · h cabeça (inclinação, giro) */
const TRAV={p:0,t:3,m:6,cm:9,g:12,f:15,o:18,co:21,e:24,ef:27,a:30,b:32,h:34,l:36}, TRAV_N=38;
function travPose(base,canais={}){
  const v=base?base.slice():new Float32Array(TRAV_N);
  for(const k in canais)v.set(canais[k],TRAV[k]);
  return v;
}
// Troca os lados do corpo inteiro. Vale para armas iguais nas duas mãos.
function travEspelho(v){
  const r=v.slice(),{p,t,m,cm,g,f,o,co,e,ef,a,b,h,l}=TRAV;
  r[p]*=-1;r[t+1]*=-1;r[t+2]*=-1;r[h+1]*=-1;
  for(const [u,w] of [[m,o],[cm,co],[g,e],[f,ef]])for(let i=0;i<3;i++){
    const s=i?1:-1;r[u+i]=s*v[w+i];r[w+i]=s*v[u+i];
  }
  r[a]=-v[b];r[a+1]=v[b+1];r[b]=-v[a];r[b+1]=v[a+1];r[l]=v[l+1];r[l+1]=v[l];
  return r;
}
// Curva suave que passa pelas poses sem ultrapassá-las. q=[[instante,pose],...]
function travCurva(q,k,out){
  let i=1;
  while(i<q.length-1&&k>q[i][0])i++;
  const [t0,a]=q[i-1],[t1,b]=q[i],before=q[i-2],after=q[i+1],h=t1-t0,u=clamp((k-t0)/h,0,1);
  const u2=u*u,u3=u2*u,slope=(x,y)=>x*y>0?2*x*y/(x+y):0;
  for(let j=0;j<TRAV_N;j++){
    const d=(b[j]-a[j])/h;
    const m0=before?slope((a[j]-before[1][j])/(t0-before[0]),d):0;
    const m1=after?slope(d,(after[1][j]-b[j])/(after[0]-t1)):0;
    out[j]=(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*b[j]+(u3-u2)*h*m1;
  }
  return out;
}
function travMistura(a,b,k,out){
  for(let j=0;j<TRAV_N;j++)out[j]=a[j]+(b[j]-a[j])*k;
  return out;
}
const travAngulo=a=>Math.atan2(Math.sin(a),Math.cos(a));

const travGuarda=travPose(null,{p:[.02,-.12,0],t:[.17,.42,0],m:[.45,.1,.1],cm:[.7,-.1,-1],g:[.52,-.24,.82],f:[0,1,.3],
  o:[-.27,.27,.33],co:[-1,-.5,-.3],e:[-.28,.16,1],ef:[0,1,0],a:[.12,-.27],b:[-.08,.24]});
const travCorrida=travPose(travGuarda,{p:[0,-.08,.02],t:[.17,.16,0],m:[.48,.04,-.12],g:[.72,-.1,-.62],f:[0,1,0],
  o:[-.3,.3,.27],e:[-.5,.16,.86]});
const travDefesa=travPose(travGuarda,{p:[0,-.23,-.03],t:[.24,.5,0],m:[.5,.17,-.16],g:[.5,.02,.86],
  o:[-.25,.44,.39],co:[-1,-.7,0],e:[0,.14,1],a:[.17,-.38],b:[-.1,.33],h:[.1,0]});
const travArranque=travPose(travGuarda,{p:[0,-.33,.14],t:[.98,.12,0],m:[.44,.2,-.34],cm:[.6,.6,-.6],g:[.4,.1,-.92],f:[0,1,0],
  o:[-.3,.2,.3],co:[-1,0,-.4],e:[-.3,.5,.8],a:[.02,-.66],b:[-.02,.4],h:[-.1,0],l:[.2,.05]});
// Ombro recua, a lâmina abre por fora, cruza a frente no contato e termina armada para o lado oposto.
const travCorte1=[
  [0,travPose(travGuarda,{p:[.05,-.13,-.07],t:[.08,.86,0],m:[.44,.42,-.3],cm:[1,.1,-.6],g:[.72,.36,-.6],f:[0,1,.25],o:[-.24,.36,.32]})],
  [.13,travPose(travGuarda,{p:[.06,-.15,-.09],t:[.05,.98,.04],m:[.42,.45,-.36],cm:[1,.1,-.6],g:[.6,.42,-.72],f:[0,1,.25],o:[-.24,.38,.33]})],
  [.23,travPose(travGuarda,{p:[.03,-.18,.06],t:[.16,.5,0],m:[.64,.4,.17],cm:[.6,-.6,-.5],g:[.97,.14,.12],f:[-.1,1,.05],o:[-.3,.32,.22],b:[-.08,.42]})],
  [.32,travPose(travGuarda,{p:[-.01,-.21,.17],t:[.27,-.06,0],m:[.2,.36,.6],cm:[.5,-.8,-.2],g:[.22,0,1],f:[0,1,.1],o:[-.4,.26,.1],b:[-.08,.46]})],
  [.44,travPose(travGuarda,{p:[-.05,-.2,.18],t:[.26,-.62,.05],m:[-.12,.28,.54],cm:[.6,-.8,0],g:[-.93,-.1,.42],f:[0,1,.1],o:[-.46,.2,-.06],b:[-.08,.46]})],
  [.6,travPose(travGuarda,{p:[-.05,-.17,.12],t:[.2,-.74,.05],m:[-.2,.28,.46],cm:[.6,-.8,0],g:[-1,-.04,-.05],f:[0,1,.1],o:[-.46,.22,-.08],b:[-.08,.42]})],
  [1,travPose(travGuarda,{p:[-.02,-.14,.05],t:[.17,-.42,.02],m:[-.12,.27,.42],cm:[.7,-.7,-.2],g:[-.85,.1,-.3],f:[0,1,.1],o:[-.44,.24,.03],b:[-.08,.34]})]];
const travCorte2=[
  [0,travPose(travGuarda,{p:[-.05,-.17,-.02],t:[.17,-.8,.03],m:[-.2,.2,.42],cm:[.7,-.7,-.1],g:[-.84,-.22,-.45],f:[.1,1,0],o:[-.46,.24,-.1],b:[-.08,.3]})],
  [.12,travPose(travGuarda,{p:[-.06,-.19,-.03],t:[.16,-.92,.04],m:[-.22,.17,.4],cm:[.7,-.7,-.1],g:[-.75,-.28,-.6],f:[.1,1,0],o:[-.46,.24,-.12],b:[-.08,.3]})],
  [.23,travPose(travGuarda,{p:[-.01,-.2,.08],t:[.22,-.46,0],m:[-.1,.28,.56],cm:[.6,-.8,0],g:[-.9,-.12,.42],f:[.1,1,0],o:[-.42,.3,.05],b:[-.08,.42]})],
  [.32,travPose(travGuarda,{p:[.03,-.2,.18],t:[.24,.1,0],m:[.22,.42,.58],cm:[.6,-.8,-.2],g:[-.12,.06,1],f:[.12,1,0],o:[-.36,.34,.2],b:[-.08,.47]})],
  [.44,travPose(travGuarda,{p:[.06,-.16,.15],t:[.1,.62,-.05],m:[.58,.52,.22],cm:[.5,-.8,-.4],g:[.92,.3,.36],f:[-.2,1,0],o:[-.26,.36,.32],b:[-.08,.45]})],
  [.6,travPose(travGuarda,{p:[.05,-.13,.08],t:[.06,.74,-.04],m:[.6,.56,.08],cm:[.5,-.8,-.4],g:[.95,.42,-.05],f:[-.3,1,0],o:[-.25,.36,.32],b:[-.08,.4]})],
  [1,travPose(travGuarda,{p:[.04,-.12,.02],t:[.08,.6,0],m:[.52,.5,-.02],cm:[.7,-.6,-.6],g:[.72,.66,-.1],f:[-.5,.7,0],o:[-.26,.34,.33],b:[-.08,.32]})]];
// O golpe pesado sobe com o corpo, cai com ele e crava a ponta perto do piso.
const travCorte3=[
  [0,travPose(travGuarda,{p:[.03,-.03,-.09],t:[-.16,.5,0],m:[.46,.86,-.02],cm:[.9,.1,-.5],g:[.5,.8,-.34],f:[.8,-.6,.1],o:[-.22,.5,.4],e:[-.2,.3,1],b:[-.08,.1]})],
  [.17,travPose(travGuarda,{p:[.02,.02,-.12],t:[-.3,.44,.02],m:[.42,.98,-.14],cm:[.9,.2,-.3],g:[.42,.5,-.76],f:[.8,-.6,.1],o:[-.2,.56,.42],e:[-.1,.4,1],b:[-.08,.14],h:[-.05,0],l:[0,0]})],
  [.25,travPose(travGuarda,{p:[0,-.05,.06],t:[.06,.2,0],m:[.36,1,.28],cm:[.8,.1,-.2],g:[.58,.76,.3],f:[.8,-.6,0],o:[-.32,.42,.3],b:[-.08,.5]})],
  [.32,travPose(travGuarda,{p:[0,-.26,.25],t:[.5,-.06,0],m:[.18,.56,.6],cm:[.8,-.3,-.2],g:[.1,.14,1],f:[.8,-.6,0],o:[-.46,.3,.02],b:[-.08,.56]})],
  [.42,travPose(travGuarda,{p:[-.02,-.33,.29],t:[.64,-.22,0],m:[.02,.22,.57],cm:[.8,-.4,-.2],g:[-.46,-.4,.8],f:[.8,-.6,0],o:[-.5,.26,-.12],b:[-.08,.56],h:[-.1,0]})],
  [.62,travPose(travGuarda,{p:[-.02,-.32,.27],t:[.6,-.2,0],m:[.02,.22,.55],cm:[.8,-.4,-.2],g:[-.5,-.4,.78],f:[.8,-.6,0],o:[-.5,.26,-.12],b:[-.08,.56],h:[-.1,0]})],
  [1,travPose(travGuarda,{p:[.01,-.17,.06],b:[-.08,.32]})]];
// Tempo em segundos. Os joelhos cedem, o tronco dobra e o ombro toca o piso antes da cabeça.
const travQueda=[
  [0,travPose(travGuarda,{p:[0,-.1,-.05],t:[-.2,.1,.08],m:[.56,.3,.14],o:[-.56,.34,.1],e:[-.7,.3,.6],a:[.08,-.16],b:[-.06,.02],h:[-.25,.2]})],
  [.24,travPose(travGuarda,{p:[0,-.27,.12],t:[.12,.05,.06],m:[.5,.08,.16],g:[.5,-.5,.7],o:[-.5,.12,.16],e:[-.8,.2,.5],a:[.08,-.16],b:[-.06,-.02],h:[.3,.1]})],
  [.43,travPose(travGuarda,{p:[.01,-.5,.26],t:[.38,0,.05],m:[.46,.02,.24],g:[.5,-.3,.8],o:[-.46,.06,.22],e:[-.8,.4,.4],a:[.06,-.16],b:[-.04,-.12],h:[.55,.05]})],
  [.62,travPose(travGuarda,{p:[.01,-.47,.27],t:[.5,0,.1],m:[.46,.04,.3],g:[.5,-.25,.82],o:[-.46,.06,.24],e:[-.7,.6,.4],a:[.06,-.18],b:[-.04,-.13],h:[.7,.05]})],
  [.88,travPose(travGuarda,{p:[.05,-.6,.38],t:[1.36,.1,.34],m:[.5,.56,.14],cm:[1,-.2,-.4],g:[.42,.03,.9],f:[0,1,0],o:[-.54,.3,.1],co:[-1,.2,-.5],e:[-.25,1,.1],ef:[0,0,1],a:[.06,-.34],b:[-.04,-.28],h:[-.25,.5],l:[.03,.05]})],
  [.96,travPose(travGuarda,{p:[.05,-.58,.39],t:[1.3,.1,.25],m:[.5,.6,.12],cm:[1,-.2,-.4],g:[.42,.05,.9],f:[0,1,0],o:[-.54,.3,.1],co:[-1,.2,-.5],e:[-.15,1,.1],ef:[0,0,1],a:[.08,-.38],b:[-.06,-.32],h:[-.2,.75],l:[.03,.06]})],
  [1.12,travPose(travGuarda,{p:[.05,-.605,.39],t:[1.45,.1,.2],m:[.5,.6,.1],cm:[1,-.2,-.4],g:[.42,.0,.9],f:[0,1,0],o:[-.54,.3,.08],co:[-1,.2,-.5],e:[-.05,1,.05],ef:[0,0,1],a:[.1,-.4],b:[-.08,-.34],h:[-.12,.95],l:[0,0]})]];

// Faixa que acompanha a ponta da arma pela própria curva da pose, igual em qualquer taxa de quadros.
const TRAV_FAIXA=22;
function travelerTrail(hero) {
  const geo=new THREE.BufferGeometry(), points=new THREE.BufferAttribute(new Float32Array((TRAV_FAIXA+1)*9),3);
  points.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',points);
  geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array((TRAV_FAIXA+1)*9),3));
  const indices=[];
  for(let i=1;i<=TRAV_FAIXA;i++)for(const c of [0,1]){
    const a=3*i+c;indices.push(a-3,a-2,a,a,a-2,a+1);
  }
  geo.setIndex(indices);
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  const mesh=new THREE.Mesh(geo,mat);
  mesh.frustumCulled=false;mesh.visible=false;hero.add(mesh);
  let tinta;
  return {mesh,
    // cor=[miolo, fio]. O fio fica quase branco e o rastro some para trás.
    pinta(cor){
      if(tinta===cor)return;tinta=cor;
      const c=geo.attributes.color;
      for(let i=0;i<=TRAV_FAIXA;i++){
        const k=i/TRAV_FAIXA,body=k*k,edge=k**1.4;
        c.setXYZ(3*i,0,0,0);
        c.setXYZ(3*i+1,...cor[0].map(v=>v*body));
        c.setXYZ(3*i+2,...cor[1].map(v=>v*edge));
      }
      c.needsUpdate=true;
    },
    ponto(i,hand,dir,length,width){
      const k=i/TRAV_FAIXA,w=width*2.6*k**1.5*Math.sqrt(1-k*.985);
      for(const [j,r] of [[0,length-w],[1,length-w*.13],[2,length]])
        points.setXYZ(3*i+j,hand.x+dir.x*r,hand.y+dir.y*r,hand.z+dir.z*r);
      points.needsUpdate=true;
    }};
}
const travAco=[[0,.4,.31],[.62,1.35,1.12]], travLilas=[[.36,.13,.72],[1.15,.85,1.4]];

function travelerPose(hero,torso,arm,elbow,free,offElbow,head,scarf,braid) {
  const V=()=>new THREE.Vector3(),trail=travelerTrail(hero),trailOff=travelerTrail(hero);
  const u=hero.userData,cur=new Float32Array(TRAV_N),from=new Float32Array(TRAV_N),alvo=new Float32Array(TRAV_N),
    fim=new Float32Array(TRAV_N),amostra=new Float32Array(TRAV_N);
  u.trail=trail.mesh;
  hero.rotation.order='YXZ';
  const dir=V(),pole=V(),hand=V(),bx=V(),by=V(),bz=V(),tip=V(),basis=new THREE.Matrix4();
  const wrist=new THREE.Quaternion(),turn=new THREE.Quaternion(),euler=new THREE.Euler();
  const hip=V(),ankle=V(),knee=V(),bend=V(),axis=V();
  const feet=[0,1].map(()=>({x:0,z:0,y:0,fx:0,fz:0,fy:0,t:1,swing:false}));
  const est={x:NaN,z:NaN,face:0,lag:0,run:0,vx:0,vz:0,sx:0,sz:0,dash:0,dashA:0,key:'',mix:1,mixT:.1,
    hurt:0,hx:0,hz:-1,absorb:0,energy:100,down:0,spin:0,landed:false};
  // Tecidos: a ponta atrasa em relação à raiz.
  const panos=[[scarf,1.64],[braid,1.05]].map(([mesh,size])=>{
    mesh.geometry=mesh.geometry.clone();
    const position=mesh.geometry.attributes.position;
    return {mesh,position,rest:position.array.slice(),size,pitch:0,yaw:0,vp:0,vy:0};
  });
  const rabo=u.rabo&&braid.position.clone().sub(head.position);
  // Manto de um ombro só: a frente e as costas pendem para o chão quando o braço levanta.
  let manto=null;
  if(u.manto){
    const mesh=u.manto;mesh.geometry=mesh.geometry.clone();
    const position=mesh.geometry.attributes.position;manto={mesh,position,rest:position.array.slice()};
  }
  function pende(){
    const a=manto.position.array,r=manto.rest;
    dir.set(0,-1,0).applyQuaternion(wrist.copy(manto.mesh.quaternion).invert());
    for(let i=0;i<a.length;i+=3){
      const k=.8*Math.max(0,.03-r[i+1])*Math.min(1,Math.abs(r[i+2])/.17);
      a[i]=r[i]+dir.x*k;a[i+1]=r[i+1]+(dir.y+1)*k;a[i+2]=r[i+2]+dir.z*k;
    }
    manto.position.needsUpdate=true;manto.mesh.geometry.computeVertexNormals();
  }
  u.limpa=()=>{
    for(const c of panos)c.mesh.geometry.dispose();
    manto?.mesh.geometry.dispose();
    trailOff.mesh.geometry.dispose();trailOff.mesh.material.dispose();
  };
  const read=(v,k,out)=>out.set(v[TRAV[k]],v[TRAV[k]+1],v[TRAV[k]+2]);

  // Ombro e cotovelo a partir da posição da mão, no espaço do tronco.
  const UPPER=.338,LOWER=.317;
  function reach(shoulder){
    dir.copy(hand).sub(shoulder);
    const length=clamp(dir.length(),.13,.648);
    dir.normalize();hand.copy(shoulder).addScaledVector(dir,length);
    return length;
  }
  function limb(upper,lower,v,k,poleKey){
    read(v,k,hand);read(v,poleKey,pole);
    const length=reach(upper.position);
    pole.addScaledVector(dir,-pole.dot(dir)).normalize();
    const c=clamp((UPPER*UPPER+length*length-LOWER*LOWER)/(2*UPPER*length),-1,1),s=Math.sqrt(1-c*c);
    by.copy(dir).multiplyScalar(-c).addScaledVector(pole,-s);
    bz.copy(pole).multiplyScalar(-1);bz.addScaledVector(by,-bz.dot(by)).normalize();
    bx.crossVectors(by,bz);
    upper.quaternion.setFromRotationMatrix(basis.makeBasis(bx,by,bz));
    lower.rotation.set(-Math.acos(clamp((length*length-UPPER*UPPER-LOWER*LOWER)/(2*UPPER*LOWER),-1,1)),0,0);
  }
  // Orienta o que está na mão por direção, sem depender da dobra do braço.
  function aimHeld(object,upper,lower,v,point,flat,shield){
    wrist.copy(torso.quaternion).multiply(upper.quaternion).multiply(lower.quaternion).invert();
    read(v,point,by);read(v,flat,bz);by.normalize();
    bz.addScaledVector(by,-bz.dot(by)).normalize();
    if(shield){bx.crossVectors(bz,by);basis.makeBasis(bx,bz,by);}
    else{bx.crossVectors(by,bz);basis.makeBasis(bx,by,bz);}
    object.quaternion.setFromRotationMatrix(basis).premultiply(wrist);
  }
  function ribbon(strip,act,phase,off){
    const span=act?.rastro,hands=act?.mao||'m';
    const on=span&&(hands==='ambas'||(hands==='o')===off)&&phase>span[0]&&phase<span[2];
    strip.mesh.visible=!!on;
    if(!on)return;
    const [start,end,last]=span,headK=Math.min(phase,end);
    strip.pinta(act.cor||travAco);
    strip.mesh.material.opacity=1-THREE.MathUtils.smoothstep(phase,end,last);
    const tail=Math.max(start,headK-(end-start)*.92);
    for(let i=0;i<=TRAV_FAIXA;i++){
      travCurva(act.q,tail+(headK-tail)*i/TRAV_FAIXA,amostra);
      read(amostra,off?'o':'m',hand);reach((off?free:arm).position);
      euler.set(amostra[3],amostra[4],amostra[5]);
      hand.applyEuler(euler);hand.x+=amostra[0];hand.y+=.8+amostra[1];hand.z+=amostra[2];
      read(amostra,off?'e':'g',tip).normalize();
      strip.ponto(i,hand,tip,act.alcance||1.6,act.largura||.5);
    }
  }
  // A mola vive no espaço do herói: o tronco gira por baixo do tecido e a ponta chega depois.
  function sway(c,pitch,yaw,dt,flutter,settle,twist,lean,turned){
    const stiff=95,damp=settle?15:11;
    c.yaw=clamp(c.yaw-turned*.8,-1.9,1.9);
    c.vp+=((pitch-c.pitch)*stiff-c.vp*damp)*dt;c.vy+=((yaw-c.yaw)*stiff-c.vy*damp)*dt;
    c.pitch+=c.vp*dt;c.yaw+=c.vy*dt;
    // Capa presa nos dois ombros: cai reta, abre com a corrida e deita sobre as costas na queda.
    if(u.capaLonga&&c===panos[0]){
      c.mesh.rotation.set(settle?c.pitch*(1-settle):clamp((c.pitch-.16)*.55-lean*.4,-.1,.5),(c.yaw-twist)*.22,0);
      const a=c.position.array,r=c.rest,by=clamp(-c.vp*.05,-.4,.4),bx=clamp(c.vy*.05,-.4,.4),time=S.clock*(4+4*est.run);
      for(let i=0;i<a.length;i+=3){
        const t=clamp(-r[i+1]/1.15,0,1),t2=t*t,w=(flutter*.7+.05*est.run)*t*(1-settle);
        a[i]=r[i]+bx*t2;a[i+1]=r[i+1]+(.1*est.run+.12*est.dash)*t2*(1-settle);
        a[i+2]=r[i+2]-(by*.6+.16*est.run+.3*est.dash)*t2*(1-settle)+w*Math.sin(5*t+r[i]*4-time)+settle*.09*t;
      }
      c.position.needsUpdate=true;c.mesh.geometry.computeVertexNormals();
      return;
    }
    c.mesh.rotation.set(c.pitch-lean,c.yaw-twist,0);
    const a=c.position.array,r=c.rest,by=clamp(-c.vp*.045,-.5,.5),bx=clamp(c.vy*.05,-.6,.6),time=S.clock*(6+3*est.run);
    for(let i=0;i<a.length;i+=3){
      const t=Math.min(1,Math.max(0,-r[i+2]/c.size)),t2=t*t,w=flutter*t;
      a[i]=r[i]+bx*t2+w*.8*Math.sin(5.5*t-time*.8);
      a[i+1]=r[i+1]*(1-.75*settle*t)+by*t2*(1-settle)+w*Math.sin(6.5*t-time);
    }
    c.position.needsUpdate=true;
  }

  function legs(pl,v,dt,fixed,moving,quick){
    const gait=u.gait;
    if(!gait)return;
    const yaw=hero.rotation.y,sin=Math.sin(yaw),cos=Math.cos(yaw),px=hero.position.x,pz=hero.position.z;
    gait.legs.forEach((leg,i)=>{
      const weapon=leg.hip.x>0,side=weapon?1:-1,f=feet[i],o=weapon?TRAV.a:TRAV.b,other=feet[1-i];
      const lx=leg.foot.x+v[o],lz=leg.foot.z+v[o+1],tx=px+cos*lx+sin*lz,tz=pz+cos*lz-sin*lx;
      let pitch=0,tilt=.62;
      if(est.reset){f.x=tx;f.z=tz;f.y=0;f.t=1;}
      if(fixed){
        // Corpo no ar ou no chão: os pés seguem o quadril.
        if(!f.held){f.held=true;const wx=f.x-px,wz=f.z-pz;f.lx=cos*wx-sin*wz;f.lz=sin*wx+cos*wz;}
        const k=1-Math.exp(-32*dt);
        f.lx+=(lx-f.lx)*k;f.lz+=(lz-f.lz)*k;f.y+=(v[TRAV.l+(weapon?0:1)]-f.y)*k;
        f.x=px+cos*f.lx+sin*f.lz;f.z=pz+cos*f.lz-sin*f.lx;f.t=1;
      }else if(moving){
        f.held=false;
        const phase=(gait.phase+leg.phase)%1,t=2*phase-1;
        if(f.swing&&!leg.swing)step(f,.55);
        f.swing=leg.swing;
        f.x=leg.world.x;f.z=leg.world.z;f.y=leg.world.y*1.35;f.t=1;
        if(leg.swing)pitch=Math.sin(Math.PI*t)*(.7-1.5*t);
      }else{
        const far=Math.hypot(tx-f.x,tz-f.z);
        if(f.held||f.swing){f.held=f.swing=false;f.t=0;f.fx=f.x;f.fz=f.z;f.fy=f.y;}
        else if(f.t>=1&&far>(quick?.06:.17)&&(other.t>=1||other.t>.55||far>.6)){f.t=0;f.fx=f.x;f.fz=f.z;f.fy=0;}
        if(f.t<1){
          f.t=Math.min(1,f.t+dt/(quick?.085:.15));
          const k=f.t*f.t*(3-2*f.t);
          f.x=f.fx+(tx-f.fx)*k;f.z=f.fz+(tz-f.fz)*k;
          f.y=f.fy*(1-k)+(quick?.07:.1)*Math.sin(Math.PI*f.t);
          pitch=.35*Math.sin(Math.PI*f.t)*(1-f.t);
          if(f.t>=1)step(f,quick?.45:.22);
        }else f.y=0;
        // A próxima passada começa de onde o pé está plantado.
        leg.world.set(f.x,f.y,f.z);leg.swing=false;
      }
      const out=side*(.12+.5*clamp((v[2]-lz+leg.hip.z)*1.6,0,1)),turned=moving?side*.06:out,ct=Math.cos(turned),st=Math.sin(turned);
      const twist=v[4]*.4,wx=f.x-px,wz=f.z-pz;
      hip.set(leg.hip.x*Math.cos(twist)+v[0],leg.hip.y+v[1],-leg.hip.x*Math.sin(twist)+v[2]);
      ankle.set(cos*wx-sin*wz,leg.foot.y+f.y,sin*wx+cos*wz);
      // A bota acompanha parte da canela. O calcanhar sobe quando o joelho avança.
      let roll=0;
      for(let pass=0;pass<2;pass++){
        axis.subVectors(ankle,hip);
        const length=Math.min(axis.length(),leg.height*1.07);
        axis.normalize();
        if(pass)ankle.copy(hip).addScaledVector(axis,length);
        bend.set(side*.2,0,1);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
        knee.copy(hip).lerp(ankle,.5).addScaledVector(bend,Math.sqrt(Math.max(0,(leg.height*.505)**2-(length*.5)**2)));
        if(pass)break;
        axis.subVectors(knee,ankle).normalize();
        const shin=Math.atan2(st*axis.x+ct*axis.z,axis.y),follow=fixed?.95:clamp(tilt+(Math.abs(shin)-.4)*.5,tilt,.92);
        roll=-Math.asin(clamp(ct*axis.x-st*axis.z,-1,1))*(fixed?.95:.7);
        pitch=clamp(pitch+(shin>0?shin*follow:shin*(fixed?.9:.4)),-.7,2.2);
        ankle.y+=pitch>0?.13*Math.sin(pitch):-.05*Math.sin(pitch);
      }
      poseSegment(leg.upper,knee,hip,leg.geoHeight);
      poseSegment(leg.shin,ankle,knee,leg.geoHeight);
      for(const {mesh,rest,knee:pad} of leg.trim){
        if(pad){
          mesh.position.copy(rest).add(knee).sub(leg.hip).y+=leg.height*.5;
          mesh.quaternion.copy(leg.upper.quaternion).slerp(leg.shin.quaternion,.5);
        }else{
          mesh.position.copy(rest).add(ankle).sub(leg.foot);
          mesh.rotation.set(pitch,turned,roll,'YXZ');
        }
      }
    });
  }
  function step(f,vol){
    if(expedicao)pedraSom(u.voz?u.voz+'-passo':'passo-pedra',{x:f.x,z:f.z,vol,tom:.94+.12*Math.random()});
  }

  // Escolhe a ação do quadro. Devolve {chave, mistura, q, fase, rastro}.
  const normal={},cuts=[travCorte1,travCorte2,travCorte3],janela=[[.13,.45,.7],[.12,.45,.7],[.19,.43,.74]];
  function choose(pl,out){
    const gear=u.gear,style=gear?pedraEstilo(pl):null;
    const base=style?.guarda||travGuarda,runPose=style?.corrida||travCorrida;
    if(pl.dash)return {chave:'esquiva',mistura:.045,pose:style?.arranque||travArranque};
    const power=gear&&pedraPose(pl);
    if(power)return power;
    const cut=pl.cut;
    if(cut){
      // A pose de contato é a mesma com preparação curta ou longa.
      const phase=cut.time<cut.impact?.32*cut.time/cut.impact:
        .32+.68*Math.max(0,cut.time-cut.impact-cut.hold)/(1-cut.impact-cut.hold);
      const i=cut.step-1;
      return {chave:cut,mistura:cut.heavy?.1:.055,q:cuts[i],fase:phase,rastro:janela[i],alcance:1.66,largura:cut.heavy?.58:.36};
    }
    if(pl.shielding)return {chave:'defesa',mistura:.09,pose:style?.defesa||travDefesa};
    normal.chave='livre';normal.mistura=.2;
    normal.pose=travMistura(base,runPose,est.run,out);
    return normal;
  }

  return (pl,moving,dt)=>{
    dt=Math.max(dt,1e-4);
    const smooth=THREE.MathUtils.smoothstep,x=hero.position.x,z=hero.position.z,face=pl.dead?hero.rotation.y:pl.face;
    if(!pl.dead)advanceTravelerCut(pl,dt);
    let dx=x-est.x,dz=z-est.z;
    est.reset=!(Math.hypot(dx,dz)<Math.max(.7,dt*45));
    if(est.reset){dx=dz=0;est.face=face;}
    // O corpo acompanha a direção em poucos quadros, sem salto. pl.face continua exata: é ela que decide golpe, defesa e projétil.
    const age=pl.cut||pl.windup||pl.obra||pl.slice||pl.gesture;
    est.giro=pl.dead||est.giro===undefined?face:est.giro+travAngulo(face-est.giro)*(1-Math.exp(-(age?60:pl.shielding?36:22)*dt));
    const giro=est.giro;
    est.x=x;est.z=z;

    if(pl.dash)est.dashA=Math.atan2(pl.dash.dx,pl.dash.dz);
    est.dash+=((pl.dash?1:0)-est.dash)*(1-Math.exp(-(pl.dash?55:15)*dt));
    if(!pl.dead)hero.rotation.y=giro+travAngulo(est.dashA-giro)*est.dash;
    const act=pl.dead?null:choose(pl,alvo);
    if(act?.giro)hero.rotation.y+=act.giro;
    const attacking=!!act?.q;
    est.lag=clamp(est.lag+travAngulo(giro-est.face),-1,1)*Math.exp(-(attacking||pl.shielding?26:11)*dt);
    const turned=est.reset?0:travAngulo(hero.rotation.y-(est.yaw??hero.rotation.y));
    est.face=giro;est.yaw=hero.rotation.y;

    const yaw=hero.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
    const quickV=1-Math.exp(-24*dt),slowV=1-Math.exp(-7*dt);
    est.vx+=(dx/dt-est.vx)*quickV;est.vz+=(dz/dt-est.vz)*quickV;
    est.sx+=(est.vx-est.sx)*slowV;est.sz+=(est.vz-est.sz)*slowV;
    const walking=(!!moving||Math.hypot(est.vx,est.vz)>1.2)&&!pl.dash&&!pl.leap&&!pl.charge&&!pl.dead;
    est.run+=((walking?1:0)-est.run)*(1-Math.exp(-(walking?16:11)*dt));
    const local=(wx,wz)=>[c*wx-s*wz,s*wx+c*wz];
    const [lvx,lvz]=local(est.vx,est.vz),[acx,acz]=local(est.vx-est.sx,est.vz-est.sz);

    // Transição a partir da pose em que o corpo está, nunca de uma pose neutra.
    let key,pose,mixT;
    if(pl.dead){
      if(est.key!=='queda')est.down=0;
      est.down+=dt;key='queda';mixT=.07;
      pose=travCurva(u.gear?pedraQueda(pl):travQueda,est.down,alvo);
      if(!est.landed&&est.down>.88){
        est.landed=true;
        if(expedicao)pedraSom(u.voz?u.voz+'-queda':'queda-corpo',{x,z});
        emit(x+.7*s,.12,z+.7*c,0x9a8f86,14,{speed:2.4,up:1,life:.5,size:.5,spread:.8});
      }
    }else{
      est.landed=false;key=act.chave;mixT=act.mistura;
      pose=act.q?travCurva(act.q,act.fase,alvo):act.pose;
    }
    if(key!==est.key){
      // Sair da esquiva ou da queda pede uma recuperação mais longa.
      est.mixT=key==='livre'&&est.key==='esquiva'?.16:mixT;
      from.set(cur);est.key=key;est.mix=est.reset?1:0;
    }
    est.mix=Math.min(1,est.mix+dt/est.mixT);
    travMistura(from,pose,est.mix*est.mix*(3-2*est.mix),cur);
    const v=fim;v.set(cur);
    const gait=u.gait,phase=gait?.phase||0,run=est.run*(pl.dead?0:1),breath=pl.dead?0:Math.sin(S.clock*2.5);

    // Respiração, passada, inclinação de partida e de freada.
    v[1]+=.011*breath-run*(.012+.034*Math.cos(2*TAU*(phase-.09)));
    v[3]+=.014*breath+clamp(.032*lvz+.046*acz,-.36,.42)*(1-est.dash);
    v[5]-=clamp(.024*lvx+.03*acx,-.3,.3)*(1-est.dash);
    v[4]+=run*.13*Math.sin(TAU*phase)-.7*est.lag;
    v[5]+=run*.045*Math.cos(TAU*phase);
    v[2]-=clamp(.012*acz,-.1,.1)*(1-est.dash);v[0]-=clamp(.012*acx,-.1,.1)*(1-est.dash);
    if(!attacking&&!pl.shielding){
      v[8]+=run*.1*Math.sin(TAU*phase);v[20]-=run*.09*Math.sin(TAU*phase);
      v[7]+=.012*breath;v[19]+=.01*Math.sin(S.clock*2.5-.6);
    }

    // Dano: o tronco cede para longe da origem e volta com a cabeça atrasada.
    if(pl.hurtV>est.hurt+.2){
      const origin=pl.hurtFrom||nearestEnemy(x,z,9)?.pos,ox=origin?x-origin.x:-Math.sin(face),oz=origin?z-origin.z:-Math.cos(face);
      const l=Math.hypot(ox,oz)||1;[est.hx,est.hz]=local(ox/l,oz/l);
    }
    est.hurt=pl.hurtV;
    if(pl.hurtV>0&&!pl.dead){
      const k=pl.hurtV,e=smooth(1-k,0,.12)*k*k*(3-2*k);
      v[0]+=.22*est.hx*e;v[1]-=.12*e;v[2]+=.22*est.hz*e;
      v[3]+=.82*est.hz*e;v[5]-=.75*est.hx*e;v[4]+=.3*est.hx*e;
      v[34]-=.9*est.hz*e*(1-k);
      v[6]+=.1*e;v[7]+=.12*e;v[18]-=.1*e;v[19]+=.12*e;
    }
    // Bloqueio: a queda brusca da energia revela o contato no escudo.
    const drain=est.energy-pl.energy-26*custoGuarda(pl)*dt;
    if(pl.shielding&&drain>1.5){
      est.absorb=1;
      const fx=x+.62*Math.sin(face),fz=z+.62*Math.cos(face);
      if(expedicao){
        emit(fx,1.2,fz,0xffc860,16,{speed:5.2,up:3.4,life:.22,size:.3,grav:9});
        flashAt(fx,fz,0xffb34b,20);
      }
    }
    est.energy=pl.energy;
    est.absorb*=Math.exp(-9*dt);
    if(est.absorb>.01){
      const e=est.absorb;
      v[2]-=.15*e;v[1]-=.05*e;v[3]-=.2*e;v[4]+=.14*e;v[20]-=.13*e;v[19]+=.05*e;
    }

    torso.position.set(v[0],.8+v[1],v[2]);
    torso.rotation.set(v[3],v[4],v[5]);
    const look=pl.dead?0:1;
    head.rotation.set(v[34]-.72*look*v[3],v[35]-look*(.86*v[4]+.25*est.lag),-.6*look*v[5]);
    torso.updateMatrix();
    limb(arm,elbow,v,'m','cm');limb(free,offElbow,v,'o','co');
    for(const [placa,braco,segue] of u.ombreiras||[]){
      by.set(0,-1,0);turn.setFromUnitVectors(by,dir.set(0,-1,0).applyQuaternion(braco.quaternion));
      placa.quaternion.identity().slerp(turn,segue);
      if(placa===manto?.mesh)pende();
    }
    aimHeld(u.wpn,arm,elbow,v,'g','f');
    const gear=u.gear;
    if(gear?.shield.visible)aimHeld(gear.shield,free,offElbow,v,'e','ef',true);
    if(gear?.left.visible)aimHeld(gear.left,free,offElbow,v,'e','ef');
    legs(pl,v,dt,!!pl.dash||pl.dead||!!act?.preso,walking&&Math.hypot(dx,dz)>dt*.3,attacking||pl.shielding);
    ribbon(trail,act,act?.fase,false);ribbon(trailOff,act,act?.fase,true);

    if(u.rabo)panos[1].mesh.position.copy(rabo).applyQuaternion(head.quaternion).add(head.position);
    // Lenço e trança apontam para trás do movimento.
    const speed=Math.min(1,Math.hypot(lvx,lvz)/7),behind=speed*clamp(Math.atan2(lvx,Math.abs(lvz)+.6),-1.1,1.1);
    const gust=.5+.5*Math.sin(S.clock*.9),down=pl.dead?smooth(est.down,.5,1):0;
    sway(panos[0],(.2+.07*breath*gust+.16*speed)*(1-down)+down*(-1.5),
      (.2+.14*Math.sin(S.clock*1.3)+behind)*(1-down)+down*.35,dt,(.05+.05*speed+.06*est.dash)*(1-down*.96),down,
      .85*v[4]*(1-down),.62*v[3]*(1-down),turned);
    if(u.crina)sway(panos[1],-.03+.03*breath-.16*speed+.12*down,.05*Math.sin(S.clock*1.3+1)+.3*behind,dt,.012,0,0,0,turned*.3);
    else sway(panos[1],(.05+.03*breath+.34*speed)*(1-down)+down*(-1.35),
      (-.18+.07*Math.sin(S.clock*1.3+1)+.7*behind)*(1-down)-down*.5,dt,.014*(1-down),down,
      .6*v[4]*(1-down),.35*v[3]*(1-down),turned*.6);
    if(gear)pedraGear(pl,est,v,dt);
  };
}
