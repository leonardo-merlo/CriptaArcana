// Prévia local ?sala. Mantém a grade e a câmera da campanha.
const salaPedraNegra = {
  rooms: [{id:'forja', t:'start', n:'Pedra Negra', x:-16,z:-10,w:32,h:20,
    light:[0xa6c9ed,0x283849,0.68,0xb3d6ff,1.4,0x03060b]}],
  cors: []
};
if (salaTeste) addEventListener('keydown', e => {
  if (expedicao || !['KeyG','KeyH'].includes(e.code) || e.repeat || S.mode !== 'play' || enemies.length >= 5) return;
  const p = players[0].pos;
  if(e.code==='KeyH') spawnEnemy('pr_besteiro',p.x>0 ? -8 : 8,p.z>0 ? -6 : 6);
  else spawnEnemy('pr_guarda', p.x > 0 ? -5 : 5, -7);
});

// Ler o GLB só na prévia. As cópias usam a mesma geometria e a mesma textura.
async function loadPreviewModel(data) {
  return (await mobLoader.parseAsync(Uint8Array.from(atob(data), c=>c.charCodeAt(0)).buffer,'')).scene;
}
const [prisonKit, travelerModel, guardModel, archerModel, armasModel, toranModel, liraModel, grumModel, kaelModel, brasaModel, nixModel] = salaTeste
  ? await Promise.all([loadPreviewModel('__PRISON_KIT__'),loadPreviewModel('__ADVENTURER__'),
    loadPreviewModel('__GUARD__'),loadPreviewModel('__ARCHER__'),loadPreviewModel('__ARMAS__'),loadPreviewModel('__TORAN__'),loadPreviewModel('__LIRA__'),loadPreviewModel('__GRUM__'),loadPreviewModel('__KAEL__'),loadPreviewModel('__BRASA__'),loadPreviewModel('__NIX__')])
  : Array(11).fill(null);
if(travelerModel) prepareTraveler(travelerModel);

function montarPedraNegra() {
  mini.style.display='none';
  // A prévia é solo. O menu recarrega a página com as configurações da campanha.
  // No testar.html elas ficam acesas em zero: mudar o número de luzes refazia todos os materiais quando alguém entrava ou saía.
  if(!emTeste)for (const light of pLights.slice(1)) light.visible=false;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:17,bottom:-17});
  sun.shadow.camera.updateProjectionMatrix();
  const batches=new Map();
  function put(name,x,y,z,w=1,h=w,d=w,angle=0){
    if(!batches.has(name)) batches.set(name,[]);
    batches.get(name).push([x,y,z,0,w,h,d,0,angle]);
  }
  const block=(x,y,z,w,h,d,angle=0)=>put('ashlar'+Math.floor(sr(0,3)),x,y,z,w,h,d,angle);
  // Ruído em várias escalas, compartilhado pelas pedras e pelo piso.
  const grit=canvasTex(256,256,c=>{
    c.fillStyle='#dbdbdb'; c.fillRect(0,0,256,256);
    for(const size of [32,12,5,2,1]){
      for(let i=0;i<120000/(size*size);i++){
        c.fillStyle=sr(0,1)<.5?'#ffffff14':'#00000012';
        c.fillRect(sr(0,256),sr(0,256),size,size*.72);
      }
    }
  });
  // Uneven slate with clipped corners, wear, edge shadows and the seal in one draw.
  const drawSlate=c=>{
    c.scale(64,64);
    c.fillStyle='#222936'; c.fillRect(0,0,32,20);
    for(let j=0;j<20;){
      const height=sr(.61,1.14);
      c.save(); c.translate(0,j); c.scale(1,height);
      let x=-sr(0,1.8);
      while(x<32){
        const w=sr(.68,1.85);
        c.beginPath();
        c.moveTo(x+sr(.04,.21),.02); c.lineTo(x+w-.12,.02);
        c.lineTo(x+w-.015,sr(.05,.24)); c.lineTo(x+w-.015,sr(.76,.96));
        c.lineTo(x+w-sr(.04,.24),.98); c.lineTo(x+.08,.98);
        c.lineTo(x+.015,.9); c.lineTo(x+.015,.12); c.closePath();
        c.fillStyle='hsl('+sr(198,213)+',13%,'+sr(34,43)+'%)'; c.fill();
        c.lineWidth=.034; c.strokeStyle='#acb8b940'; c.stroke();
        c.strokeStyle='#d2cdba80'; c.beginPath(); c.moveTo(x+.13,.04);
        c.lineTo(x+w-.14,.04); c.stroke();
        if(sr(0,1)<.26){
          c.beginPath(); c.moveTo(x+.2,0); c.lineTo(x+.41,.29);
          c.lineTo(x+.35,.37); c.lineTo(x+.53,.61);
          c.strokeStyle='#171d28aa'; c.lineWidth=.022; c.stroke();
        }
        x+=w;
      }
      c.restore(); j+=height;
    }
    for(let i=0;i<32000;i++){
      c.fillStyle=i%2?'#f3dbc415':'#08122720';
      c.fillRect(sr(0,32),sr(0,20),sr(.01,.12),sr(.01,.055));
    }
  };
  const drawSeal=c=>{
    c.strokeStyle='#cc9953bc';
    for(const r of [1.2,1.35,4.2,4.35,5.3,5.4]){
      c.beginPath(); c.arc(0,0,r,0,TAU); c.lineWidth=.055; c.stroke();
    }
    for(let i=0;i<32;i++){
      c.rotate(TAU/32);
      c.beginPath(); c.moveTo(-.18,4.6); c.lineTo(.18,4.91); c.lineTo(0,5.15);
      c.moveTo(0,4.47); c.lineTo(0,5.15);
      if(i%3) { c.moveTo(-.2,5); c.lineTo(.18,4.6); }
      c.stroke();
      if(i%4===0){
        c.beginPath(); c.moveTo(-.38,1.3); c.lineTo(0,4.14); c.lineTo(.38,1.3); c.stroke();
        c.beginPath(); c.moveTo(-.22,5.36); c.lineTo(0,5.93); c.lineTo(.22,5.36); c.stroke();
      }
    }
  };
  if(expedicao)return pedraFundar(grit,drawSlate,drawSeal);
  const floor = canvasTex(2048,1280,c => {
    drawSlate(c);c.translate(16,10);drawSeal(c);
    for(const width of [16,10,16,10]){
      const edge=c.createLinearGradient(-width,0,-width+2.8,0);
      edge.addColorStop(0,'#050915c0'); edge.addColorStop(1,'#05091500');
      c.fillStyle=edge; c.fillRect(-width,-16,2.8,32);
      c.rotate(Math.PI/2);
    }
    c.globalCompositeOperation='overlay'; c.globalAlpha=.36;
    for(let x=-16;x<16;x+=4) for(let y=-10;y<10;y+=4) c.drawImage(grit.image,x,y,4,4);
    c.globalCompositeOperation='source-over'; c.globalAlpha=1;
    for(const s of [-1,1]) for(const [x,z] of [[13,-8.6],[14.2,-8.4],[14,8],[15,4],[15,-5]]){
      const shadow=c.createRadialGradient(x*s,z,.2,x*s,z,1.6);
      shadow.addColorStop(0,'#06080bd9'); shadow.addColorStop(1,'#06080b00');
      c.fillStyle=shadow; c.fillRect(x*s-2,z-2,4,4);
    }
  });
  const slab=rAdd(new THREE.Mesh(flatPlane(),std(0xa8c7ce,{map:floor,bumpMap:floor,bumpScale:.052})),false);
  slab.scale.set(32,1,20); slab.receiveShadow=true;
  for(let j=0;j<7;j++){
    for(let i=-8;i<8;i++){
      if(i!==-1 && i!==0) block(2*i+1,j*.7+.35,-10.6+sr(-.09,.09),1.97,.68,1);
      if(j<4 && i!==-1 && i!==0) block(2*i+1,-j*.7-.35,9.6,1.97,.68,1);
    }
    for(const s of [-1,1]) for(let i=-5;i<5;i++)
      block(16.45*s,j*.7-2.45,2*i+1,1,.68,1.97);
  }
  for(let i=0;i<15;i++){
    if(i<10) block(0,-.12-i*.21,10.2+i*.46,4,.24,.5);
    block(0,i*.19,-10.25-i*.46,4,.24,.5);
    for(const s of [-1,1]) block(2.25*s,i*.19+.32,-10.25-i*.46,.5,.96,.5);
  }
  const pillar=(x,z,h)=>put('pier',x,0,z,1,h/5,1);
  const flames=[];
  const glow=canvasTex(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'#fff9ba'); g.addColorStop(.2,'#ff951883'); g.addColorStop(1,'#fd560000');
    c.fillStyle=g; c.fillRect(0,0,96,96);
  });
  const halo=new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,depthWrite:false});
  slab.material.addEventListener('dispose',()=>{glow.dispose(); halo.dispose();});
  const mist=canvasTex(256,256,c=>{
    const g=c.createRadialGradient(128,128,0,128,128,126);
    g.addColorStop(0,'#487fa3'); g.addColorStop(.55,'#183653'); g.addColorStop(1,'#03060b');
    c.fillStyle=g; c.fillRect(0,0,256,256);
  });
  for(const s of [-1,1]){
    const depth=rAdd(new THREE.Mesh(flatPlane(),new THREE.MeshBasicMaterial({map:mist,toneMapped:false})),false);
    depth.position.set(s*18,-6,-5); depth.scale.set(15,1,35);
  }
  function fire(x,z,base=0){
    put('brazier',x,base,z,.87);
    const flame=part(roomGroup,G('labFire',()=>new THREE.OctahedronGeometry(.32)),BM(0xffd274),x,base+1.9,z);
    flame.castShadow=false; flames.push(flame);
    const sprite=new THREE.Sprite(halo); sprite.position.set(x,base+1.98,z); sprite.scale.setScalar(3.15);
    roomGroup.add(sprite);
    if(!base) MAP.spots.push({x,y:1.8,z,base:34,color:0xff851e,flame:true});
  }
  const rubble=[];
  for(const s of [-1,1]){
    // Destroços junto às paredes, sem ocupar o caminho central.
    for(let i=0;i<64;i++){
      const size=sr(.09,.39);
      rubble.push([s*sr(14.85,15.98),size*.18,sr(-9,9),sr(0,6),size,size*.62,size*.82]);
    }
    for(let i=0;i<16;i++){
      if(i>=2) block(s*(i+.5),.12,9.92,.97,.26,.46);
      if(i>=2) block(s*(i+.5),.19,-9.83,.97,.38,.54);
    }
    for(const z of [-8,0,8]){
      for(let j=0;j<5;j++) block(20*s,1-j*1.6,z,1.45,1.59,1.45);
      block(20*s,1.5,z,1.85,.5,1.85);
      for(let j=0;j<3;j++) block(18.2*s,-.85-j*1.6,z,2.6,1.58,.8);
    }
    for(const x of [2.6,6,12,15.7]) pillar(s*x,-10,5.3);
    for(const z of [-5,4,9.6]) pillar(16*s,z,3);
    for(const x of [2.6,12]) fire(x*s,-9.17);
    for(const z of [-5,4]) fire(15.12*s,z+.87);
    put('pennant',4.3*s,.28,-9.84,1.12);
    for(const [x,z,name] of [[13,-8.6,'barrel_small'],[14.2,-8.4,'box_small'],[14,8,'barrel_small']]){
      const prop=place(name,s*x,0,z,1.3,1.3,1.3,s*.3);
      for(const m of prop.children){
        m.material=m.material.clone();
        m.material.color.multiplyScalar(.26);
      }
      addObs(s*x,z,.64);
    }
  }
  inst(new THREE.IcosahedronGeometry(.58),std(0x646871),rubble,false);
  for(const x of [-9,9]) put('gate',x,0,-9.77);
  const links=[];
  for(const s of [-1,1]){
    const z=s===1?-2:2.9;
    put('cage',s*18.23,.42,z,1.17);
    for(let j=0;j<7;j++) links.push([s*18.23,2.92+j*.27,z,j%2*1.4,1,1.27,1]);
    const ember=new THREE.Sprite(halo);
    ember.position.set(s*18.23,1.35,z); ember.scale.setScalar(2.45); roomGroup.add(ember);
    // A muralha externa fica atrás das jaulas.
    for(let j=0;j<10;j++) block(20*s,2.12,-9+j*1.9,1.6,.65,1.91);
    for(const x of [3,11.8]) put('pier',x*s,-3.62,9.91,.82,.92,.82);
    fire(3*s,9.91,1);
  }
  for(const s of [-1,1]) for(let i=0;i<22;i++){
    links.push([s*(6.1+i*.31),.08,-8.85+1.25*Math.sin(i*.22),0,1.4,1,1,i%2*1.35]);
    links.push([s*20,-.5-2*Math.sin(i*Math.PI/21),i*.38,Math.PI/2,1.6,1,1,i%2*1.25]);
  }
  for(const s of [-1,1]) for(let i=0;i<41;i++)
    links.push([s*(3+i*.3),.07-2.7*Math.sin(i*Math.PI/40),10.2,0,1.45,1,1,i%2*1.25]);
  inst(new THREE.TorusGeometry(.17,.05,3,7),std(0x433e40),links,false);
  const material=new THREE.MeshLambertMaterial({vertexColors:true,map:grit});
  for(const [name,list] of batches){
    const geo=prisonKit.getObjectByName(name).geometry;
    // Projetar a textura pela face dominante, inclusive nas laterais.
    if(!geo.attributes.uv){
      const {position:p,normal:n}=geo.attributes, uv=[];
      for(let i=0;i<p.count;i++){
        const side=Math.abs(n.getX(i))>.7, top=Math.abs(n.getY(i))>.7;
        uv.push(side?p.getZ(i):p.getX(i),top?p.getZ(i):p.getY(i));
      }
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    }
    inst(geo,material,list);
  }
  ticks.push(()=>flames.forEach((f,i)=>{
    f.scale.y=1.65+.39*Math.sin(S.clock*13+i);
    f.rotation.z=.23*Math.cos(S.clock*9+i);
  }));
}

