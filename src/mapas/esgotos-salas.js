// Os Esgotos inteiros: as cinco salas antes da Vexa, pelas imagens outras-salas-v2 e planta-dos-esgotos-v2.
// Peças em assets/modelos-low-poly/cenario/esgotos-salas.glb. Abre com &salas=novas até o ok do Léo.
const ESG_NOMES=['Boca do Ralo','Galeria do Canal','Cisterna Antiga','Ninho dos Ratos','Capela do Lodo','Cisterna dos Afogados'];
const ESG_FRASES=['Desça sem fazer barulho','As pontes são o caminho seco','Lute em volta do tanque','Eles saem das tocas','Alguém ainda reza aqui','A água sobe e desce'];
// Caminhos da planta. A passagem secreta liga a Galeria ao Ninho e a cisterna da Vexa pede a chave.
const ESG_CAMINHOS=[[1],[0,2],[1,3,4],[2,5],[2,5],[]];
const ESG_ROTEIRO=[
  [[['rato',-4.6,-4.4],['rato',4.6,-4.4]],[['rato',0,-6.4],['rato',-5.6,-1],['rato',5.6,-1]]],
  [[['afogado',0,-1.2],['rato',-9.5,-5],['rato',9.5,-5]],[['escafandro',0,-5.6],['rato',-7.8,-.9],['rato',9.5,0]]],
  [[['afogado',-2,-1.6],['afogado',2,-1.6]],[['afogado',0,-2.6],['rato',-8.4,-4.6],['rato',8.4,-4.6],['rato',0,-7.6]]],
  [[['rato',-8.6,-4.6],['rato',8.6,-4.6],['rato',0,-7.8]],[['rato',-6,2.2],['rato',6,2.2],['rato',-8.6,-4.6],['rato',8.6,-4.6]],[['afogado',0,-7],['rato',-8.6,-4.6],['rato',8.6,-4.6],['rato',6,2.2]]],
  [[['afogado',-3,-3.2],['afogado',3,-3.2]],[['escafandro',0,-3.6],['afogado',-9.6,-1.6],['rato',10.2,1]]],
  // As outras salas já ensinaram os três inimigos. Aqui uma onda mostra a maré e a Vexa vem em seguida.
  [[['afogado',6,-2.6],['rato',-ESG_RX,-7.6],['rato',ESG_RX,-7.6]],[['vexa',0,-6.4]]]
];
// No Difícil cada onda ganha um inimigo, sempre em piso livre.
const ESG_REFORCO=[5,5,5,4,10,5];
if(salasV2)for(const [t,b] of [[-8.6,-7],[8.6,7]])for(const o of ESG_ROTEIRO[3].flat())if(o[1]===t){o[1]=b;o[2]=-4.2;}
const ESG_PREMIO=[15,25,30,30,30,100];
const ESG_BAU={x:10.9,z:-1.9},ESG_FRESTA={x:-12.4,z:4.4};
const salGlb=salasNovas?await loadPreviewModel('__ESG_SALAS__'):null;
// Canais fundos de cada sala, em [x0,z0,x1,z1]. As pontes da Galeria ficam entre eles.
const SAL_CANAIS=[[],[[-13,-2.3,-6.9,2.3],[-3.5,-2.3,3.5,2.3],[6.9,-2.3,13,2.3]],[],[],[],[]];
// Tanque raso da Cisterna Antiga: molha até a canela e tem volta seca dos quatro lados.
const SAL_TANQUE={x:0,z:-1.1};
const salTanque=(k=1)=>Array.from({length:36},(_,i)=>{const t=i*TAU/36,r=k*(1-.085*Math.cos(4*t));return [SAL_TANQUE.x+6.1*r*Math.cos(t),SAL_TANQUE.z+4*r*Math.sin(t)];});
const salNoTanque=(x,z)=>{const a=(x-SAL_TANQUE.x)/6.1,b=(z-SAL_TANQUE.z)/4;return Math.hypot(a,b)<1-.085*Math.cos(4*Math.atan2(b,a));};
const esgAguaSala=(x,z)=>X?.room===2&&(salasV2?salDentroDe(SAL_TREVO_PTS,x,z,SAL_TREVO.x,SAL_TREVO.z):salNoTanque(x,z))?1:0;

// A luz da sala clareia as pedras do Blender. O tom iguala as peças às paredes.
const SAL_TOM={banco:0xc8b8a8,banco_quebrado:0xc8b8a8,ninhada:0xb8aca0,trapo:0xffffff,escada_ferro:0xd0c0b8,cano_alto:0xb8aca4,cano_s:0xb8aca4,estatua:0xf0ffe6,toca:0x9c9c94};
const salPoe=(R,nome,lugares,op)=>cisPoe(R,nome,lugares,{tom:op?.luz?undefined:SAL_TOM[nome]||0x99a39c,...op,de:salGlb});
function salCogumelos(R,lista){
  const v=lista.map(([x,z,k],i)=>[x,0,z,i*1.3,k]);
  cisPoe(R,'cogumelos',v);cisPoe(R,'cogumelos_luz',v,{luz:true});
  v.forEach(([x,,z,,k],i)=>{R.halo(x,.75*k,z,2.8*k,0x2fd0b0,.3);R.obs(x,z+.1,.6*k);if(i%2===0)R.luz(x,1.5,z,9*k,0x35d6b4);});
}
// Folha de água recortada pelo contorno ou por uma forma própria.
function salAgua(R,pts,y,mat){
  const g=new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z))));g.rotateX(-Math.PI/2);
  const q=g.attributes.position,u=g.attributes.uv;for(let i=0;i<q.count;i++)u.setXY(i,(q.getX(i)+14)/28,(q.getZ(i)+10)/20);
  const m=part(R.g,g,mat,0,y,0);m.userData.unica=true;m.castShadow=false;return m;
}
// Feixe de luz que desce de uma janela até o piso.
function salFeixe(R,[x,y,z],[a,c],r0,r1,k=.3){
  const mat=pedraFixo('sal-feixe',()=>new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,fog:false}));
  const P=[],C=[],n=18;
  for(const [e,f] of [[1,.1],[.9,.1],[.8,.11],[.7,.12],[.6,.12],[.5,.13],[.4,.13],[.3,.13]])for(let i=0;i<n;i++){
    const p=[i,i+1].map(j=>{const t=j*TAU/n;return [[x+e*r0*Math.cos(t),y+e*r0*Math.sin(t)*.9,z],[a+e*r1*Math.cos(t),.04,c-e*r1*Math.sin(t)*.8]];});
    for(const [q,l] of [[p[0][0],1],[p[1][0],1],[p[1][1],0],[p[0][0],1],[p[1][1],0],[p[0][1],0]]){P.push(...q);const v=k*f*(l?1:.16);C.push(.45*v,v,.86*v);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=part(R.g,g,mat);m.userData.unica=true;m.castShadow=false;m.renderOrder=3;
  R.pinta(ctx=>{const q=ctx.createRadialGradient(a,c,0,a,c,r1*1.25);q.addColorStop(0,'rgba(150,255,225,.34)');q.addColorStop(.6,'rgba(110,235,205,.16)');q.addColorStop(1,'rgba(90,220,190,0)');ctx.fillStyle=q;ctx.fillRect(a-r1*1.3,c-r1*1.3,r1*2.6,r1*2.6);});
  R.halo(a,.4,c,r1*2.4,0x46d8b8,.16);R.luz(a,3.4,c,22,0x7ff0d4);
}
// O que as cinco têm em comum: tom da pedra, limo, poças e a água escura em volta.
function salBase(R,contorno,op){
  const mats=esgMateriais();R.tinta=0xc4cdc3;R.tomPiso='#cbd0bd';
  R.contorno(contorno,op);mats.mapa.repeat.set(3,2.4);mats.fora.color.set(0x0e1c1a);
  const fora=part(R.g,flatPlane(),mats.fora,0,-4.2,0);fora.scale.set(70,1,52);fora.castShadow=false;
  R.pinta(c=>{for(let i=0;i<300;i++){const x=R.rnd(-14,14),z=R.rnd(-10,10),r=R.rnd(.08,.5)*(Math.hypot(x,z)>7?1.7:.55);c.fillStyle=['#4d7a2e30','#2a5a3a34','#7f9a3522'][i%3];c.beginPath();c.ellipse(x,z,r,r*.6,R.rnd(0,3),0,TAU);c.fill();}});
  R.fala(dt=>{mats.mapa.offset.x+=dt*.014;mats.mapa.offset.y+=dt*.02;mats.fora.map.offset.copy(mats.mapa.offset);mats.queda.map.offset.y+=dt*.6;
    if(Math.random()<dt*7)emit(rand(-11,11),rand(.2,1.5),rand(-8,8),0x8dffd8,1,{speed:.2,up:.5,life:2.4,size:.2,grav:-.05});});
  pedraMar(R,.3,44,30,0x1c6a5a,.1);
  return mats;
}
const salMusgo=(R,lista)=>cisPoe(R,'musgo',lista,{sombra:false,tom:0x9aa892});

function salBoca(R){
  salBase(R,[[0,-9.5],[4.4,-9],[8.4,-5.8],[9.8,-.4],[8.8,5],[5.4,10],[0,10]],{norte:6.4,escada:false,lado:z=>1.4+3.9*Math.pow(Math.max(0,(5-z)/14),.75)});
  salPoe(R,'claraboia',[[0,3.35,-9.1]]);salPoe(R,'claraboia_luz',[[0,3.35,-9.1]],{luz:true});R.halo(0,3.4,-8.6,5.4,0x7ff5da,.34);
  salFeixe(R,[0,3.35,-9],[0,-.6],1.3,3.1,.062);
  R.pinta(c=>{c.lineWidth=.07;for(const [r,a] of [[3.4,'#0f1a18a0'],[2.3,'#0f1a1890'],[1.1,'#0f1a1890']]){c.strokeStyle=a;c.beginPath();c.arc(0,-.6,r,0,TAU);c.stroke();}for(let i=0;i<12;i++){const t=i*TAU/12;c.beginPath();c.moveTo(1.1*Math.cos(t),-.6+1.1*Math.sin(t));c.lineTo(3.4*Math.cos(t),-.6+3.4*Math.sin(t));c.stroke();}});
  for(const s of [-1,1]){R.arco(s*9.55,-2.4,.95,1.3,{ry:-s*(Math.PI/2-.25),esp:.7,larg:.45});const m=part(R.g,flatPlane(),pedraFixo('cis-escuro',()=>new THREE.MeshBasicMaterial({color:0x04100f})),s*9.6,1.15,-2.4);m.rotation.set(0,-s*(Math.PI/2-.25),0,'YXZ');m.rotateX(Math.PI/2);m.scale.set(1.9,1,2.3);m.castShadow=false;}
  R.entulho(-8,-3.2,.7,9);R.entulho(7.8,-2.9,.7,9);
  salPoe(R,'escada_ferro',[[0,-.1,10.35]]);
  cisPoe(R,'raizA',[[-6,-.4,-7.5,.74,.9]]);cisPoe(R,'raizB',[[6.1,-.4,-7.45,-.74,.9]]);
  salCogumelos(R,[[-7.2,-4.6,.9],[7.4,-4.4,.75],[-8.2,2.8,.7],[7.8,3.4,.95]]);
  R.entulho(-6.4,-5.6,.9,8);R.entulho(6.2,-5.8,.8,7);R.entulho(-6.9,5.4,.6,5);
  salMusgo(R,[[-2.6,6.5,-9.3,.1,1.2],[2.8,6.5,-9.3,-.1,1],[-9.5,2.6,-2.6,Math.PI/2-.3,1.1],[9.5,2.6,-2.6,-Math.PI/2+.3,1]]);
}
function salGaleria(R){
  const mats=salBase(R,[[0,-9],[12.6,-9],[14.4,-6.6],[14.4,6.4],[11.6,10],[0,10]],{norte:5.6});
  const canais=SAL_CANAIS[1];
  salAgua(R,[[-14.2,-2.6],[14.2,-2.6],[14.2,2.6],[-14.2,2.6]],-.2,mats.canal);
  for(const [x0,z0,x1,z1] of canais){
    R.furo([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
    for(let x=x0;x<x1-.1;x+=1.3){const w=Math.min(1.3,x1-x);for(const z of [z0-.2,z1+.2])R.bloco(x+w/2,.01,z,w-.04,.24,.46,0,1.4);}
    for(let z=z0;z<z1-.1;z+=1.25){const w=Math.min(1.25,z1-z);for(const x of [x0-.16,x1+.16])R.bloco(x,-.02,z+w/2,.34,.2,w-.04,0,1.2);}
  }
  salPoe(R,'ponte',[-1,1].map(s=>[s*5.2,-.03,0]));for(const s of [-1,1])for(const q of [-1,1])for(const z of [-3.1,3.1])R.obs(s*5.2+q*1.5,z,.42);
  salPoe(R,'ralo',[-8.2,0,8.2].map(x=>[x,.1,-8.75]));
  for(const x of [-8.2,0,8.2]){R.halo(x,.5,-7.8,3,0x3fe0bc,.26);R.luz(x,1.2,-6.6,12,0x4fe8c4);}
  salPoe(R,'cano_alto',[[-12.3,0,-7.6,.15,1]]);salPoe(R,'cano_alto',[[12.3,0,-7.6,-.15,1]],{espelho:true});
  salPoe(R,'cano_s',[[-3,0,-8.9]]);salPoe(R,'cano_s',[[4.6,0,-8.9]],{espelho:true});
  for(const [x,z,r] of [[-12.3,-7,.95],[12.3,-7,.95],[-3,-8.2,.9],[4.6,-8.2,.9]])R.obs(x,z,r);
  const barco=pedraJoint(R.g,-10.4,-.22,.5),casco=part(barco,cisPeca('barco'),pedraBase.peca);barco.rotation.y=.9;casco.scale.setScalar(.8);casco.receiveShadow=true;R.obs(-10.6,.4,.9);R.obs(-9.6,1.1,.6);
  R.fala(()=>{barco.position.y=-.2+.03*Math.sin(S.clock*1.5);barco.rotation.z=.04*Math.sin(S.clock*1.1);});
  cisPoe(R,'barris',[[11.9,0,5.6,.4,.95]]);R.obs(11.9,5.7,1.1);R.sombra(11.9,5.7,1.7,1.4);
  pedraMadeirame(R,1.9,-8,.4,.75,PM.caixote);R.obs(1.9,-8,.7);R.entulho(-5.6,-8.1,.6,7);R.entulho(6.4,-8.1,.5,6);R.entulho(10.2,8.2,.7,6);
  salCogumelos(R,[[-10.6,-7.6,.8],[10.7,-7.6,.75],[-13.2,3.6,.8],[13.3,3.5,.7]]);
  cisPoe(R,'nenufar',[[-11.8,-.1,-1.2,1,1.2],[1.6,-.1,1.2,2,1],[-1.8,-.1,-1.3,.4,1.2],[9.8,-.1,1.1,3,1.2]],{sombra:false});
  salMusgo(R,[[-5.6,5.7,-8.9,0,1.2],[2.3,5.7,-8.9,0,1],[7.4,5.7,-8.9,0,1.1],[-14.2,2.6,-1,Math.PI/2,1.1],[14.2,2.6,-1,-Math.PI/2,1]]);
  // A grade solta que esconde a passagem para o Ninho.
  salPoe(R,'toca',[[-14.1,-.25,ESG_FRESTA.z,Math.PI/2,.72]]);
}
function salAntiga(R){
  const mats=salBase(R,[[0,-10],[4.2,-10],[5.8,-7.8],[10,-8],[12,-4.6],[11,-1.6],[12.8,1.4],[11.4,5.4],[7.4,6.6],[5.8,10],[0,10]],{norte:6.4});
  R.furo(salTanque());salAgua(R,salTanque(1.03),-.1,mats.canal);
  const v=salTanque(1.045);v.forEach(([x,z],i)=>{const [u,w]=v[(i+1)%v.length];R.bloco((x+u)/2,.03,(z+w)/2,Math.hypot(u-x,w-z)+.03,.22,.5,Math.atan2(-(w-z),u-x),1.45);});
  salPoe(R,'janela_quadrada',[[0,3.4,-9.75]]);salPoe(R,'janela_quadrada_luz',[[0,3.4,-9.75]],{luz:true});R.halo(0,3.5,-9.2,4.2,0xa8f5dc,.35);
  salFeixe(R,[0,3.4,-9.5],[0,-6.6],1,1.5,.05);
  const cols=[-1,1].flatMap(s=>[[s*5.5,-7.4],[s*10.3,-1.6]]);
  salPoe(R,'coluna',cols.map(([x,z],i)=>[x,0,z,i,.95]));for(const [x,z] of cols)R.obs(x,z,.85);
  const cai=G('cis-queda',()=>{const g=new THREE.PlaneGeometry(1,1,4,6),q=g.attributes.position;for(let i=0;i<q.count;i++){const t=.5-q.getY(i);q.setZ(i,.75*Math.sqrt(t)+.1*Math.cos(q.getX(i)*7));q.setX(i,q.getX(i)*(1+.25*t));}g.computeVertexNormals();return g;});
  for(const s of [-1,1]){
    // A bica fica no muro e a água corre por uma calha até o tanque.
    const g=pedraJoint(R.g,s*11.1,0,-4.1);g.rotation.y=-s*1.2;const q=part(g,cai,mats.queda,0,1.1,.1);q.scale.set(.9,2.3,1);q.castShadow=false;
    R.bloco(s*11.2,2.35,-4.15,.9,.3,1.1,-s*1.2,1.2);R.halo(s*10.4,.4,-3.7,2.4,0x3fd8b4,.34);
    salAgua(R,s>0?[[5.8,-3.1],[10.6,-4.2],[10.6,-3.3],[5.8,-2.2]]:[[-10.6,-4.2],[-5.8,-3.1],[-5.8,-2.2],[-10.6,-3.3]],.025,mats.canal);
  }
  salCogumelos(R,[[-10.9,3.2,.85],[10.9,3.4,.8],[-8.4,-6.8,.8],[8.5,-6.8,.7]]);
  cisPoe(R,'nenufar',[[-2.6,-.03,-.4,1,1.3],[2.4,-.03,-2,2,1.1],[.6,-.03,.7,0,1]],{sombra:false});
  salMusgo(R,[[-2.6,6.6,-9.9,0,1.1],[2.7,6.6,-9.9,0,1.2],[-7.8,3.9,-7.9,0,1.1],[7.9,3.9,-7.9,0,1]]);
  for(const s of [-1,1]){R.fogo(s*2.95,9.95,{alto:.55,luz:22,e:.8});R.obs(s*2.95,9.95,.6);}
}
function salNinho(R){
  salBase(R,[[0,-10],[3.4,-9.8],[4.8,-6.8],[8.8,-8],[11.8,-4.6],[9.8,-.6],[12.4,2.4],[10.4,7],[6,6.4],[4.6,10],[0,10]],{norte:5.4,torres:false,lado:z=>1.3+3*Math.pow(Math.max(0,(5-z)/14),.8)});
  R.tomPiso='#b7b09a';
  // As tocas ficam onde os ratos nascem: norte, noroeste, nordeste e leste.
  const tocas=[[0,0,-9.7,0,1.15],[-10.1,0,-6.2,.86,1],[10.1,0,-6.2,-.86,1],[-11.4,0,3.6,1.9,.85],[11.4,0,3.6,-1.9,.85]];
  salPoe(R,'toca',tocas);for(const [x,,z] of tocas)R.sombra(x*.92,z*.92,2,1.4,.7);
  cisPoe(R,'raizA',[[-3.9,-.5,-8.3,1.1,.85],[8,-.6,-7.4,-.3,.8]]);cisPoe(R,'raizB',[[4,-.5,-8.3,-1.1,.85],[-7.6,-.6,-7.3,.3,.8]]);
  const lixo=[[-7.4,-.9,.3,1.55],[8.2,.4,2.4,1.45],[-7.2,5,1.2,1.4],[7,-5.4,3.4,1.4],[-3.7,-6.8,4.4,1.05],[-9.8,1.6,5.2,1.1],[4.7,-7.2,.8,.95],[-5.4,8.2,2.2,.95]];
  salPoe(R,'ninhada',lixo.map(([x,z,ry,k])=>[x,0,z,ry,k]));for(const [x,z,,k] of lixo){R.obs(x,z,.85*k);R.sombra(x,z,1.8*k,1.4*k);}
  cisPoe(R,'barris',[[8.6,0,5,2,.95]]);R.obs(8.6,5,1.05);
  salPoe(R,'banco_quebrado',[[4.2,0,7.9,2.2,.9],[-9.6,0,-3.4,1.1,.9]]);R.obs(4,8,.7);
  cisPoe(R,'raizA',[[-10.6,-1.3,-2.4,1.1,.8],[11,-1.3,-2.6,-1.1,.8]],{tom:0x9a8f84});cisPoe(R,'raizB',[[-11.1,-2,1,2,.75],[11.2,-2,1,-2,.75]],{tom:0x9a8f84});
  for(const [x,z,k,n] of [[-5.6,-3.8,1,10],[5.2,-3.2,.8,8],[-8.8,3.4,.9,9],[9.6,2.6,.9,9],[-4.6,6.8,.8,7],[5.8,4.6,.7,6]])R.entulho(x,z,k,n);
  salPoe(R,'trapo',[[5.6,3.2,-6.9,-.3,1.1]]);
  salCogumelos(R,[[-2.6,-8.3,.65],[-9.6,-.8,.7],[7.2,5.6,.6]]);
  R.entulho(-9,-3.2,1,8);R.entulho(3.2,-7,.7,6);R.entulho(9.3,-2.6,.8,6);
  R.pinta(c=>{for(let i=0;i<240;i++){c.fillStyle=['#5b443366','#3a2c2266','#b9b08e40'][i%3];const t=R.rnd(0,TAU),r=6+R.rnd(-1.5,5);c.save();c.translate(r*Math.cos(t),r*.8*Math.sin(t));c.rotate(R.rnd(0,3));c.fillRect(0,0,R.rnd(.15,.6),.05);c.restore();}});
  R.luz(0,2.6,2.6,20,0xffa860);
  const chave=pedraJoint(R.g,0,1.2,-1);part(chave,cisPeca('chave',false,salGlb),pedraBase.peca).scale.setScalar(1.1);
  const brilho=R.halo(0,1.2,-1,3,0xffc45e,0);X.chaveG=chave;
  R.fala(()=>{chave.visible=X.cleared.has(3)&&!X.key;brilho.k=chave.visible?.5:0;chave.rotation.y=S.clock*1.6;chave.position.y=1.2+.12*Math.sin(S.clock*2.4);});
}
function salCapela(R){
  salBase(R,[[0,-10],[3.8,-10],[6.6,-8.2],[7.4,-5.2],[11.4,-5],[13.2,-1.4],[12.8,3.4],[10.8,7],[8,10],[0,10]],{norte:7.2,lado:z=>1.3+3.9*Math.pow(Math.max(0,(5-z)/14),.7)});
  salPoe(R,'estatua',[[0,.1,-8.9,0,1.42]]);salPoe(R,'altar',[[0,0,-8,0,1.12]]);
  for(const x of [-2.6,-1.3,0,1.3,2.6])R.obs(x,-7.4+.12*x*x*-1,1);R.obs(0,-6.6,1);
  R.halo(0,1.2,-7.2,3,0x3fd8a4,.1);R.luz(0,4.4,-5.4,17,0x9fe8d0);
  for(const s of [-1,1]){R.chama(s*1.96,2.2,-6.54,.3);R.luz(s*1.96,2.4,-6.2,8,0xffb060,true);}
  const jan=[[-5.3,1.6,-8.9,.58,1.05],[5.3,1.6,-8.9,-.58,1.05],[-9.4,1.2,-4.95,.05,1],[9.4,1.2,-4.95,-.05,1]];
  salPoe(R,'janela',jan);salPoe(R,'janela_luz',jan,{luz:true});for(const [x,y,z] of jan){R.halo(x*.96,y+1,z+.8,3.6,0x4fe8cc,.34);R.luz(x*.92,2.2,z+1.6,12,0x4fe8cc);}
  const cols=[[-7,-5.2],[7,-5.2]];salPoe(R,'coluna',cols.map(([x,z],i)=>[x,0,z,i,1]));for(const [x,z] of cols)R.obs(x,z,.85);
  // Três fileiras de cada lado, com corredor livre no meio e por fora.
  const bancos=[];for(const s of [-1,1])for(const [i,z] of [-.6,1.9,4.4].entries())bancos.push([s*5.6,0,z,Math.PI+s*(.2+.03*i),1.22]);
  salPoe(R,'banco',bancos.slice(0,5));salPoe(R,'banco_quebrado',[bancos[5]]);
  for(const [x,,z,ry] of bancos)for(const t of [-1.6,-.55,.55,1.6])R.obs(x+t*Math.cos(ry),z-t*Math.sin(ry),.6);
  salCogumelos(R,[[-11.6,1.6,.9],[11.7,2.4,.85],[-9.4,6.4,.7],[9.5,6.4,.75]]);
  salMusgo(R,[[-2.7,7.3,-9.9,0,1.2],[2.7,7.3,-9.9,0,1.1],[-12.9,2.9,-1.6,Math.PI/2,1.1],[12.9,2.9,-1.6,-Math.PI/2,1]]);
  R.pinta(c=>{for(const [x,z,r,a] of [[0,-3.6,2.6,.3],[.2,-.4,2.3,.22],[-.1,2.8,2.1,.15],[0,5.8,1.8,.08]]){const q=c.createRadialGradient(x,z,0,x,z,r);q.addColorStop(0,'rgba(90,235,190,'+a+')');q.addColorStop(1,'rgba(90,235,190,0)');c.fillStyle=q;c.fillRect(x-r,z-r,2*r,2*r);}});
  const bau=pedraJoint(R.g,ESG_BAU.x,0,ESG_BAU.z);bau.rotation.y=-.5;part(bau,G('sal-bau',()=>{const E=pedraEscultor();PM.bau(E,true);return E.finish();}),pedraBase.peca).scale.setScalar(1.15);
  R.obs(ESG_BAU.x,ESG_BAU.z,.95);R.sombra(ESG_BAU.x,ESG_BAU.z,1.5,1.1);
  const b=R.halo(ESG_BAU.x,.95,ESG_BAU.z+.3,2.6,0xffa030,.25);R.fala(()=>{b.k=X.bauEsg?0:X.cleared.has(4)?.5:.2;});
}
// A chave aparece no chão quando o Ninho cai e é pega ao encostar.
function salTick(){
  if(X.room===3&&X.cleared.has(3)&&!X.key&&pedraPertoDe({x:0,z:-1},1.5)){
    X.key=true;emit(0,1.2,-1,0xffd98a,26,{speed:3,up:3,life:.9,size:.5,grav:-3,spread:.6});pedraSom('lendario',{x:0,z:-1,vol:.7});pedraAviso('Chave da Cisterna','A porta da Vexa agora abre');
  }
}
const salDestinos=i=>[...ESG_CAMINHOS[i],...(X.fresta&&i===1?[3]:X.fresta&&i===3?[1]:[])];
function salAcoes(){
  const i=X.room,lista=[],add=(key,label,run)=>lista.push({key,label,run});
  if(!X.cleared.has(i))return lista;
  if(i===ESG_FIM&&!emTeste)return [{key:'F',label:'Sair dos esgotos',run:()=>endGame(true)}];
  if(i===1&&!X.fresta&&pedraPertoDe(ESG_FRESTA,3))add('H','Puxar a grade solta',()=>{X.fresta=true;if(emTeste)pedraDecor(1);shake(.3);pedraSom('grade',{x:ESG_FRESTA.x,z:ESG_FRESTA.z});salPoeira(ESG_FRESTA);pedraAviso('Passagem secreta','Um atalho até o Ninho dos Ratos');});
  if(i===4&&!X.bauEsg&&pedraPertoDe(ESG_BAU,2.6))add('T','Abrir o baú',()=>{
    X.bauEsg=true;pedraOuro(60,ESG_BAU.x,ESG_BAU.z+1);for(const p of players)if(!p.dead)p.hp=p.maxHp;pedraSom('moeda');pedraAviso('Oferenda do lodo','60 de ouro e vida cheia');
  });
  if(emTeste)return lista;
  salDestinos(i).forEach((d,j)=>{if(d===ESG_FIM&&!X.key)return;add('FVBC'[j],(i===1&&d===3||i===3&&d===1?'Atalho · ':'')+ESG_NOMES[d],()=>pedraEnter(d));});
  return lista;
}
const salPoeira=({x,z})=>emit(x+.6,1,z,0x9aa79c,24,{speed:2,up:2,life:.8,size:.6,grav:-4,spread:.8});
const SAL_PONTOS=[[80,128],[80,100],[80,68],[26,68],[134,68],[80,28]];
function salMapa(){
  const P=SAL_PONTOS,L=[[0,1],[1,2],[2,3],[2,4],[3,5],[4,5]],visto=i=>X.seen.has(i);
  return '<svg viewBox="6 10 148 132" width="150" style="display:block">'+L.map(([a,b])=>'<path d="M'+P[a]+'L'+P[b]+'" stroke="#a6885d" stroke-width="2" opacity="'+(visto(a)||visto(b)?1:.35)+'"/>').join('')+
    (X.fresta?'<path d="M'+P[1]+'L'+P[3]+'" stroke="#84dccc" stroke-dasharray="4 3"/>':'')+
    P.map(([x,y],i)=>{const c=i===X.room?'#ffe097':X.cleared.has(i)?'#84dccc':'#99a4bb';return '<g transform="translate('+x+' '+y+')"><circle r="12" fill="#10192b" stroke="'+c+'" stroke-width="'+(i===X.room?3:1)+'"/><text y="4" font-size="11" fill="'+c+'" text-anchor="middle">'+(i+1)+'</text></g>';}).join('')+'</svg>';
}
/* ---------- da prisão para os esgotos, na mesma partida ---------- */
const PEDRA_LISTAS=[pedraRooms,pedraWaves,pedraSalas,pedraLuzes,pedraAmbientes,pedraTrilhaSala];
const PEDRA_REGIOES={prisao:PEDRA_LISTAS.map(l=>l.slice()),esgotos:[
  ESG_NOMES,ESG_ROTEIRO,[salBoca,salGaleria,salAntiga,salNinho,salCapela,cisSala],
  ESG_NOMES.map(()=>[0xcdcdc6,0x343a38,1.02,0xf1e8da,1.6,0x020607]),
  [.35,.7,.6,.2,.25,.85].map(agua=>({vento:.07,agua,tocha:.12,fundo:.5,ev:[['amb-gota',1.2,4,.7,-9,6],['amb-gota',3,8,.6,9,-1],['amb-corrente',14,26,.2]]})),
  ESG_NOMES.map(()=>'ponte')
]};
// Troca o conteúdo das listas no lugar, porque o motor guarda referência a elas.
function pedraRegiao(nome){
  geleira=nome==='geleira'&&salasNovas;esgotos=geleira||nome==='esgotos'&&salasNovas;
  const novas=PEDRA_REGIOES[pedraOnde()];
  PEDRA_LISTAS.forEach((l,i)=>l.splice(0,l.length,...novas[i]));
}
// O grupo segue com armas, lendários, selos e ouro, e chega descansado. As salas recomeçam do zero.
function pedraDesce(){pedraMuda('esgotos');}
function pedraMuda(nome){
  X.percorridas=(X.percorridas||0)+S.rooms;S.rooms=0;
  pedraRegiao(nome);
  Object.assign(X,{cleared:new Set(),seen:new Set(),ondas:pedraSorteiaOndas(X.semente),key:false,boss:null,mare:null,fresta:false,bauEsg:false,luta:null,ev:null,resto:null});
  for(const p of players){if(p.dead)revive(p,1);p.hp=p.maxHp;p.mana=100;}
  pedraEnter(0);
}
if(salasNovas&&new URLSearchParams(location.search).has('esgotos'))pedraRegiao('esgotos');
