/* ---------- golpes do Esqueleto, do Corrompido e do Necromante ---------- */
// Referência: docs/referencias/inimigos-v1.png. Formas facetadas com a luz pintada nos vértices.
const lacaioTinta=()=>lacaioTinta.m??=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide});
function lacaioMalha(chave,fn){
  return G(chave,()=>{
    const pos=[],cor=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Color(),luz=new THREE.Vector3(-.35,.8,.48).normalize();
    fn((p,q,r,tom,claro=tom)=>{
      a.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);b.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);
      const k=Math.abs(a.cross(b).normalize().dot(luz));
      for(const v of [p,q,r]){pos.push(v[0],v[1],v[2]);c.set(v[3]?claro:tom).multiplyScalar(.42+.78*k);cor.push(c.r,c.g,c.b);}
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));
    return g;
  });
}
// Cristal com base larga, ombro e ponta. dx e dz inclinam a ponta para fora.
function lacaioCristal(tri,x,z,raio,alt,dx,dz,giro,tom,claro){
  const n=5,anel=(r,h)=>Array.from({length:n},(_,i)=>{const a=giro+TAU*i/n;return [x+dx*h/alt+r*Math.cos(a),h-.12,z+dz*h/alt+r*Math.sin(a)];});
  const base=anel(raio*.72,0),ombro=anel(raio,alt*.62),ponta=[x+dx,alt-.12,z+dz,1];
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    tri(base[i],ombro[i],base[j],tom);tri(base[j],ombro[i],ombro[j],tom);tri(ombro[i],ponta,ombro[j],tom,claro);
  }
}
const lacaioCristais=anel=>lacaioMalha('lacaioCristais'+anel,tri=>{
  const n=[5,8,9][anel],raio=[.25,.95,1.7][anel],alt=[1.15,.92,.5][anel];
  for(let i=0;i<n;i++){
    const a=TAU*(i+(anel%2)*.5)/n+Math.sin(i*7.3+anel)*.24,r=raio*(1+.16*Math.sin(i*4.1)),h=alt*(1+.32*Math.sin(i*5.7+anel*2));
    lacaioCristal(tri,Math.sin(a)*r,Math.cos(a)*r,.13+.05*Math.sin(i*3.1),h,Math.sin(a)*h*(.38+anel*.16),Math.cos(a)*h*(.38+anel*.16),i*1.7,i%3?0x7a2fd0:0x9b4cf0,0xf3d2ff);
  }
});
// Lajes arrancadas do piso, inclinadas para fora.
const lacaioLajes=()=>lacaioMalha('lacaioLajes',tri=>{
  for(let i=0;i<12;i++){
    const a=TAU*i/12+Math.sin(i*9.1)*.2,r=1.62+.3*Math.sin(i*5.3),s=.2+.11*Math.abs(Math.sin(i*3.7)),h=.17+.16*Math.abs(Math.sin(i*6.1));
    const em=(u,v,y)=>[Math.sin(a)*(r+v)+Math.cos(a)*u,y,Math.cos(a)*(r+v)-Math.sin(a)*u];
    const p=[em(-s,-s,h),em(s*.8,-s*.9,h*1.12),em(s,s*.7,.03),em(-s*.7,s,.01)],q=[em(-s,-s*.8,-.06),em(s*.8,-s*.7,-.06)],tom=i%2?0x3d4966:0x4d5876;
    tri(p[0],p[1],p[2],tom);tri(p[0],p[2],p[3],tom);tri(q[0],q[1],p[1],0x252c44);tri(q[0],p[1],p[0],0x252c44);
  }
});
// Fendas de luz que afinam até a borda da área de dano.
const lacaioFendas=()=>G('lacaioFendas',()=>{
  const pos=[];
  for(let i=0;i<11;i++){
    let a=TAU*i/11+Math.sin(i*8.3)*.2,r=.12,x=Math.sin(a)*r,z=Math.cos(a)*r,w=.085;
    const fim=.72+.28*Math.abs(Math.sin(i*4.7));
    for(let k=0;k<4;k++){
      const b=a+(k%2?1:-1)*(.1+.08*Math.sin(i+k*3)),s=(fim-.12)/4,nx=x+Math.sin(b)*s,nz=z+Math.cos(b)*s,nw=k===3?0:w*.68;
      const cx=Math.cos(b),cz=-Math.sin(b);
      pos.push(x-cx*w,0,z-cz*w,x+cx*w,0,z+cz*w,nx+cx*nw,0,nz+cz*nw,x-cx*w,0,z-cz*w,nx+cx*nw,0,nz+cz*nw,nx-cx*nw,0,nz-cz*nw);
      x=nx;z=nz;w=nw;a=b;
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));return g;
});
function lacaioChao(g,cor,opacidade,r,y=.06){
  const m=part(g,lacaioFendas(),fadeMat(cor,opacidade),0,y,0);
  m.material.side=THREE.DoubleSide;m.material.blending=THREE.AdditiveBlending;m.castShadow=false;m.scale.setScalar(r);
  return m;
}
const lacaioSalta=k=>k<1?1-Math.pow(1-k,3)*(1-k*1.6):1;

// Punho do Corrompido: cristais rompem o piso do centro para a borda e recolhem.
function lacaioImpacto(x,z,r){
  const dura=1.15,g=pedraFx({x,z},dura,(m,k)=>{
    const t=k*dura;
    m.userData.anel.forEach((c,i)=>{
      const sobe=lacaioSalta(clamp((t-i*.045)/.13,0,1)),desce=clamp((t-.55-(2-i)*.07)/.36,0,1);
      c.scale.y=Math.max(.001,sobe);c.position.y=-1.5*desce*desce;
    });
    m.userData.laje.position.y=-.32*Math.pow(clamp((t-.7)/.45,0,1),2);
    m.userData.luz.material.opacity=.68*Math.pow(1-k,1.6);
    m.userData.halo.material.opacity=.6*Math.pow(1-k,2.4);
  });
  const q=r/2.6;
  Object.assign(g.userData,{
    anel:[0,1,2].map(i=>{const c=part(g,lacaioCristais(i),lacaioTinta());c.castShadow=false;c.scale.set(q,.001,q);return c;}),
    laje:part(g,lacaioLajes(),lacaioTinta()),luz:lacaioChao(g,0xa64bff,.68,r),halo:lacaioChao(g,0x7b35ff,.6,r*1.04,.05)});
  g.userData.laje.castShadow=false;g.userData.laje.scale.set(q,1,q);g.rotation.y=x*1.7+z*2.3;
  emit(x,.35,z,0xd9a0ff,26,{speed:6,up:6,life:.55,grav:12,size:.42,spread:.9});
  emit(x,.12,z,0x59607c,16,{speed:4.4,up:1.2,life:.6,grav:1,size:.9,spread:1.6});
}
// Invocação: a luz corre pelas fendas durante o aviso e abre o piso na chegada do servo.
function lacaioInvocaAviso(e,x,z,r){
  const g=pedraFx({x,z},1,(m,k,dt)=>{
    if(e.dead||e.st.stun>0)return true;
    m.userData.luz.material.opacity=.15+.75*k*k;m.userData.luz.scale.setScalar(r*(.35+.65*k));
    m.userData.pinga=(m.userData.pinga||0)+dt;
    if(m.userData.pinga>.05){
      m.userData.pinga=0;const a=k*17,d=r*(1-.75*k);
      emit(x+Math.sin(a)*d,.15,z+Math.cos(a)*d,0xb45cff,2,{speed:.3,up:2.6,life:.5,grav:-1,size:.5,spread:.2});
    }
  });
  g.userData.luz=lacaioChao(g,0xb765ff,.15,r);g.rotation.y=x+z;
}
function lacaioInvoca(x,z,r){
  const dura=.95,g=pedraFx({x,z},dura,(m,k)=>{
    m.userData.laje.position.y=-.34*Math.pow(clamp((k-.5)/.5,0,1),2);
    m.userData.luz.material.opacity=.75*Math.pow(1-k,1.5);
  });
  Object.assign(g.userData,{laje:part(g,lacaioLajes(),lacaioTinta()),luz:lacaioChao(g,0xa95cff,.75,r)});
  g.userData.laje.castShadow=false;g.userData.laje.scale.set(r/2.6,1,r/2.6);g.rotation.y=x+z;
  pedraSom('invoca-abre',{x,z});
  emit(x,.2,z,0xb968ff,24,{speed:1.6,up:4.6,life:.7,grav:-1,size:.6,spread:1.1});
}
// Sabre do Esqueleto: lâmina de jade que engrossa na frente e some atrás.
const lacaioFoice=(r,w)=>G('lacaioFoice'+r+'/'+w,()=>{
  const pos=[],n=22,ponto=i=>{
    const u=i/n,a=-1.5+1.5*u,l=w*Math.pow(u,.75)*Math.min(1,(1-u)*7);
    return [[Math.sin(a)*(r-l),0,Math.cos(a)*(r-l)],[Math.sin(a)*r,0,Math.cos(a)*r]];
  };
  for(let i=0;i<n;i++){const [a,b]=ponto(i),[c,d]=ponto(i+1);pos.push(...a,...b,...d,...a,...d,...c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));return g;
});
function lacaioCorte(x,z,face){
  const g=pedraFx({x,z},.24,(m,k)=>{
    m.rotation.y=face-.75+1.9*(1-Math.pow(1-k,2));
    for(const o of m.children)o.material.opacity=o.userData.cheio*Math.min(1,k*9)*Math.pow(1-k,.8);
  });
  g.position.y=.82;g.rotation.order='YXZ';g.rotation.z=.2;g.rotation.y=face-.75;
  for(const [r,w,cor,cheio] of [[2.16,.62,0x23b98c,.62],[2.17,.3,0x6dffc6,.85],[2.18,.08,0xffffff,1]]){
    const m=part(g,lacaioFoice(r,w),fadeMat(cor,0));
    m.material.side=THREE.DoubleSide;m.material.blending=THREE.AdditiveBlending;m.castShadow=false;m.userData.cheio=cheio;
  }
}
