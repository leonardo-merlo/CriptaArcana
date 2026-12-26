// Efeitos locais usam o relógio de simulação e são descartados ao cruzar uma sala.
let pedraGlowTexture;
function pedraGlow(parent,color,size,x=0,y=0,z=0){
  pedraGlowTexture??=canvasTex(96,96,c=>{
    const r=c.createRadialGradient(48,48,0,48,48,48);
    for(const [p,a] of [[0,1],[.14,.7],[.38,.31],[.7,.08],[1,0]])r.addColorStop(p,'rgba(255,255,255,'+a+')');
    c.fillStyle=r;c.fillRect(0,0,96,96);
  });
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pedraGlowTexture,color,blending:THREE.AdditiveBlending,
    transparent:true,depthWrite:false,toneMapped:false}));
  s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);return s;
}
function pedraFx(origin,duration,animate){
  // Na escada ou na sala vizinha, um apoio leva o efeito inteiro à altura do piso.
  const alto=chaoY(origin.x,origin.z),apoio=alto?pedraJoint(scene,0,alto,0):null,g=pedraJoint(apoio||scene,origin.x,0,origin.z);
  g.userData.apoio=apoio;
  X.effects.push({g,duration,animate,age:0,dono:P});
  return g;
}
function pedraFxEnd(f){
  f.g.removeFromParent();f.g.userData.apoio?.removeFromParent();
  f.g.traverse(o=>{
    if(o.material?.transparent||o.material?.isMeshStandardMaterial)o.material.dispose();
  });
}
function pedraFxTick(dt){
  lamAquece();
  // O efeito age em nome de quem o lançou, mesmo depois da vez dele.
  const antes=P;
  for(let i=X.effects.length-1;i>=0;i--){
    const f=X.effects[i];f.age+=dt;P=players.includes(f.dono)?f.dono:players[0];
    const end=f.animate(f.g,Math.min(1,f.age/f.duration),dt);
    if(end===true||f.age>=f.duration){pedraFxEnd(f);X.effects.splice(i,1);}
  }
  P=antes;
}
function arcRibbon(parent,r,width,span,c,opacity=.85){
  const geo=G('prArc'+[r,width,span].join('/'),()=>{
    const g=new THREE.RingGeometry(r-width,r,42,1,-Math.PI/2-span/2,span);
    g.rotateX(-Math.PI/2);return g;
  });
  const mat=fadeMat(c,opacity);mat.side=THREE.DoubleSide;mat.blending=THREE.AdditiveBlending;
  return part(parent,geo,mat);
}
function bladeTrace(p,side,color,r=2){
  const face=p.face;
  const g=pedraFx(p.pos,.22,(m,k)=>{
    m.rotation.y=face+side*(.93-1.86*k);
    m.rotation.z=side*.32;m.position.y=.87;
    for(const o of m.children)o.material.opacity=Math.sin(Math.PI*k);
  });
  arcRibbon(g,r,.14,1.65,color);
  arcRibbon(g,r+.02,.041,1.42,0xffffff);
}
function burstStone(t,c,r){
  ringFx(t.x,t.z,c,r,.35);
  emit(t.x,.42,t.z,c,27,{speed:4,up:4,life:.48,grav:8,size:.58,spread:.74});
}
// Cópia espectral do herói na pose do instante em que nasce.
function spiritDouble(parent){return lamSombra(parent);}
