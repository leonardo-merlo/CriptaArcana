/* ---------- lendários como objetos ---------- */
// Uma peça 3D por lendário, na ordem de pedraRelics. Aparece girando no menu e na coleta.
function pedraReliquia(i){
  const g=new THREE.Group();
  const m=(color,metal,rough,glow=0,forca=0)=>new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough,emissive:glow,emissiveIntensity:forca,flatShading:true});
  const p=(geo,mat,x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0)=>{const o=part(g,geo,mat,x,y,z);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.rotation.set(rx,ry,rz);return o;};
  if(i===0){ // algema partida, com a luz do lamento presa no centro
    const ferro=m(0x8d9aa8,.35,.42),ouro=m(0xe0b04c,.35,.35),luz=m(0x86ffe0,0,.3,0x3fe8bd,1.6);
    p(new THREE.TorusGeometry(.62,.15,8,22,TAU*.8),ferro,0,0,0,1,0,0,.95);
    p(new THREE.TorusGeometry(.62,.055,6,22,TAU*.8),ouro,0,0,.13,1,0,0,.95);
    p(new THREE.BoxGeometry(.3,.38,.34),ferro,-.62,-.02,0);p(new THREE.CylinderGeometry(.06,.06,.4,8),ouro,-.62,-.02,0,1,Math.PI/2);
    for(let k=0;k<3;k++)p(new THREE.TorusGeometry(.15,.05,6,12),ferro,-.86-.17*k,-.2-.2*k,0,[1,1.35,1],0,k%2?1.4:.2,.7);
    p(new THREE.OctahedronGeometry(.26,0),luz,0,0,0,[.8,1.35,.8]);
  }else if(i===1){ // coração de gelo lapidado em um anel de cristais
    const gelo=m(0x8fd8ff,.1,.12,0x2b8fe0,.75),claro=m(0xe8faff,.1,.1,0x8fdcff,.9);
    const f=new THREE.Shape();f.moveTo(0,-.72);f.lineTo(-.68,.06);f.lineTo(-.58,.5);f.lineTo(-.3,.62);f.lineTo(0,.36);f.lineTo(.3,.62);f.lineTo(.58,.5);f.lineTo(.68,.06);f.closePath();
    p(new THREE.ExtrudeGeometry(f,{depth:.1,bevelEnabled:true,bevelThickness:.24,bevelSize:.2,bevelSegments:1,bevelOffset:-.2}),gelo,0,0,-.05);
    p(new THREE.OctahedronGeometry(.2,0),claro,0,.02,.22,[1,1.5,.7]);
    for(let k=0;k<7;k++){const a=k/7*TAU;p(new THREE.OctahedronGeometry(.13,0),claro,Math.cos(a)*.98,Math.sin(a)*.9,0,[.55,1.5,.55],0,0,a-Math.PI/2);}
  }else if(i===2){ // viúva agarrada à ametista
    const corpo=m(0x2a1d3c,.55,.28,0x3a1460,.35),gema=m(0xc58aff,.1,.12,0x8a35ff,1.25),rubro=m(0xff4a5e,.1,.3,0xff2038,1.2);
    p(new THREE.OctahedronGeometry(.55,0),gema,0,-.34,-.12,[.9,1.3,.9]);
    p(new THREE.IcosahedronGeometry(.36,1),corpo,0,.42,.2,[1,1.15,.9]);p(new THREE.IcosahedronGeometry(.2,1),corpo,0,.02,.36);
    for(const s of [1,-1])p(new THREE.ConeGeometry(.12,.17,3),rubro,0,.42+s*.08,.52,[1,1,.4],0,0,s>0?Math.PI:0);
    for(const l of [-1,1])for(let k=0;k<4;k++){
      const a=[.95,.4,-.2,-.8][k],jx=l*(.62+.06*k),jy=.18+a*.62,joelho=new THREE.Vector3(jx,jy,.42);
      const osso=(de,ate,r)=>{const d=ate.clone().sub(de),o=p(new THREE.CylinderGeometry(r*.7,r,d.length(),5),corpo);o.position.copy(de).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());};
      osso(new THREE.Vector3(l*.1,.08,.34),joelho,.05);osso(joelho,new THREE.Vector3(l*(.5+.1*(k%2)),jy-.42*(k<2?-1:1)-.12,-.02),.04);
    }
  }else if(i===3){ // escudo rachado, remendado a ouro
    const aco=m(0x5f76a6,.3,.4),ouro=m(0xf0bd55,.35,.32),brasa=m(0xffcf6a,0,.4,0xffa51e,1.7);
    const f=new THREE.Shape();f.moveTo(0,.86);f.lineTo(.66,.66);f.lineTo(.62,-.12);f.lineTo(0,-.92);f.lineTo(-.62,-.12);f.lineTo(-.66,.66);f.closePath();
    const op={depth:.1,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:1};
    p(new THREE.ExtrudeGeometry(f,op),ouro,0,0,-.1);p(new THREE.ExtrudeGeometry(f,op),aco,0,.01,.02,[.82,.82,1]);
    p(new THREE.OctahedronGeometry(.2,0),brasa,0,.2,.22,[1,1.4,.6]);
    for(const [x,y,h,r] of [[.13,-.1,.42,.5],[.02,-.42,.34,-.4],[-.22,.42,.36,1.1],[.3,.46,.32,-.9]])p(new THREE.BoxGeometry(.045,h,.05),brasa,x,y,.19,1,0,0,r);
  }else{ // sino com o sol nascente gravado
    const ouro=m(0xf2be5a,.35,.3,0x6a3c00,.25),escuro=m(0x9a6a2a,.3,.45),sol=m(0xfff0b8,0,.3,0xffb63a,1.9);
    p(new THREE.LatheGeometry([[.02,.62],[.24,.6],[.36,.4],[.4,.05],[.5,-.32],[.72,-.55],[.7,-.64],[.52,-.6]].map(v=>new THREE.Vector2(...v)),16),ouro).material.side=THREE.DoubleSide;
    p(new THREE.TorusGeometry(.45,.045,6,20),escuro,0,-.16,0,1,Math.PI/2);p(new THREE.TorusGeometry(.17,.055,6,14),ouro,0,.76,0);
    p(new THREE.IcosahedronGeometry(.17,1),sol,0,-.72,0);
    for(let k=0;k<5;k++){const a=(k-2)*.5;p(new THREE.BoxGeometry(.035,.17,.04),sol,Math.sin(a)*.22,.08+Math.cos(a)*.22,.41,1,-.12,0,-a);}
    p(new THREE.SphereGeometry(.09,10,6,0,TAU,0,Math.PI/2),sol,0,.08,.39,1,-.12);
  }
  return g;
}
