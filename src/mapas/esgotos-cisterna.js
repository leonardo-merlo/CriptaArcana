// A Cisterna dos Afogados refeita pelas imagens cisterna-mare-baixa-v2 e cisterna-mare-alta-v2.
// Peças em assets/modelos-low-poly/cenario/cisterna.glb.
const cisNova=expedicao;
// As cinco salas anteriores à da Vexa.
const salasNovas=cisNova;
// Até o ok do Léo, a Geleira só existe no testar.html.
const gelNova=emTeste&&expedicao;
// O Templo no Deserto também.
// E a Floresta Antiga.
const florNova=emTeste&&expedicao;
const desNova=emTeste&&expedicao;
// Versão 2 das cinco salas. &salas=v1 mostra a versão anterior.
const salasV2=salasNovas&&new URLSearchParams(location.search).get('salas')!=='v1';
const cisGlb=cisNova?await loadPreviewModel('__ESG_CISTERNA__'):null;
const cisLados=e=>[-1,1].flatMap(s=>e((a,b,c,d)=>s>0?[a,b,c,d]:[-c,b,-a,d]));
// Dois canais compridos por lado, o tanque de cada queda do norte e o de cada queda lateral.
const CIS_CANAIS=cisLados(e=>[e(6.7,-4.6,8,6.2),e(9.7,-4.6,11.2,5.4),e(4.1,-9.6,6.7,-8.1),e(12.2,-1.1,13.5,2.1)]);
// Ilhas que ficam secas na maré alta: x, z, raio em x e raio em z.
const CIS_ILHAS=[[0,.5,4.3,3.1],[9.3,-6.9,2.5,1.75]];
const cisIlha=(x,z,folga=0)=>CIS_ILHAS.some(([a,b,p,q])=>((x-a)/(p+folga))**2+((z-b)/(q+folga))**2<1);
const CIS_QUEDA={x:5.4,z:-8.8},CIS_CONTORNO=[[0,-10],[8.8,-10],[13.6,-5.6],[13.6,5],[9.6,10],[0,10]];
// Geometria de uma peça do glb, com faces soltas. espelho troca o lado e corrige o sentido das faces.
function cisPeca(nome,espelho=false,glb=cisGlb){
  return G('cis-'+nome+(espelho?'-e':''),()=>{
    const o=glb.getObjectByName(nome),s=o.geometry.index?o.geometry.toNonIndexed():o.geometry,g=new THREE.BufferGeometry(),{position:p,normal:n,color:c}=s.attributes;
    const P=[],N=[],C=[];
    for(let i=0;i<p.count;i+=3){
      // A casca de fora do túnel fica atrás do muro e só apareceria por cima dele.
      if(nome==='tunel'&&Math.min(p.getZ(i),p.getZ(i+1),p.getZ(i+2))<-4.6)continue;
      if(nome==='tunel'&&Math.max(p.getZ(i),p.getZ(i+1),p.getZ(i+2))<-.6&&(Math.max(p.getY(i),p.getY(i+1),p.getY(i+2))>4.35||p.getX(i)*n.getX(i)+(p.getY(i)-1.55)*n.getY(i)>.2))continue;
      for(const k of espelho?[0,2,1]:[0,1,2]){const j=i+k,x=espelho?-1:1;P.push(x*p.getX(j),p.getY(j),p.getZ(j));N.push(x*n.getX(j),n.getY(j),n.getZ(j));C.push(c.getX(j),c.getY(j),c.getZ(j));}
    }
    for(const [a,l] of [['position',P],['normal',N],['color',C]])g.setAttribute(a,new THREE.Float32BufferAttribute(l,3));
    return g;
  });
}
// lugares: [x,y,z,ry=0,escala=1,rx=0]. Peças repetidas saem em uma chamada de desenho só.
function cisPoe(R,nome,lugares,{luz=false,espelho=false,sombra=true,tom,de}={}){
  if(CT.montando?.corta)lugares=lugares.filter(([x,y,z])=>!ctCortado(CT.montando,x,y,z));
  const m=new THREE.InstancedMesh(cisPeca(nome,espelho,de),luz?pedraBase.brilho:pedraBase.peca,lugares.length);
  lugares.forEach(([x,y,z,ry=0,s=1,rx=0],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,0,'YXZ');dummy.scale.setScalar(s);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(tom)m.setColorAt(i,new THREE.Color(tom));});
  dummy.rotation.order='XYZ';m.castShadow=sombra&&!luz;m.receiveShadow=!luz;m.frustumCulled=!!CT.montando;R.g.add(m);return m;
}
// Borda quebrada em degraus, como pedra gasta, a partir da elipse da ilha.
const cisBorda=([a,b,p,q],k=1)=>Array.from({length:30},(_,i)=>{const t=i*TAU/30,r=k*(1+.045*Math.sin(i*2.4)+.03*Math.sin(i*5.1));return [a+p*r*Math.cos(t),b+q*r*Math.sin(t)];});
function cisSala(R){
  const lado=z=>1.15+3.2*Math.pow(Math.max(0,(5-z)/15),.8),{canal:matCanal,fora,cheia,queda,mapa}=esgMateriais();fora.color.set(0x0e1c1a);
  R.tinta=0xc9cfc6;
  R.contorno(CIS_CONTORNO,{norte:6.2,vaos:[{s:0,r:2.95,h:1.55}],lado});
  const plano=(mat,y,w,h,x=0,z=0)=>{const m=part(R.g,flatPlane(),mat,x,y,z);m.scale.set(w,1,h);m.castShadow=false;return m;};
  mapa.repeat.set(3,2.4);plano(fora,-4.2,70,52).visible=!CT.montando;
  // A folha de água segue o contorno da sala, para não aparecer do lado de fora dos cantos.
  const folha=furos=>{
    const f=new THREE.Shape(R.volta.map(([x,z])=>new THREE.Vector2(x,-z)));for(const i of furos)f.holes.push(new THREE.Path(cisBorda(i).map(([x,z])=>new THREE.Vector2(x,-z))));
    const g=new THREE.ShapeGeometry(f);g.rotateX(-Math.PI/2);const q=g.attributes.position,u=g.attributes.uv;for(let i=0;i<q.count;i++)u.setXY(i,(q.getX(i)+14)/28,(q.getZ(i)+10)/20);return g;
  };
  const canal=part(R.g,folha([]),matCanal,0,-.2,0);canal.userData.unica=true;canal.castShadow=false;
  // Água da maré alta: segue o contorno e deixa as ilhas de fora.
  const lamina=part(R.g,folha(CIS_ILHAS),cheia);lamina.userData.unica=true;lamina.castShadow=false;lamina.renderOrder=1;
  // Espuma na beira das ilhas e das paredes.
  const espuma=pedraFixo('cis-espuma',()=>new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
  const fita=(dentro,fim)=>{const P=[],C=[],n=dentro.length;for(let i=0;i<n;i++){const j=(i+1)%n,[a,b,c,d]=[dentro[i],dentro[j],fim[j],fim[i]];for(const [q,v] of [[a,1],[c,0],[b,1],[a,1],[d,0],[c,0]]){P.push(q[0],0,q[1]);C.push(.4*v,.78*v,.68*v);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=part(R.g,g,espuma);m.userData.unica=true;m.castShadow=false;m.renderOrder=2;m.material.side=THREE.DoubleSide;return m;};
  const fitas=[...CIS_ILHAS.map(i=>fita(cisBorda(i),cisBorda([i[0],i[1],i[2]+.2,i[3]+.2]))),fita(R.volta,R.volta.map(([x,z])=>[x*.983,z*.978]))];
  for(const [x0,z0,x1,z1] of CIS_CANAIS){
    R.furo([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
    for(let x=x0;x<x1-.1;x+=1.3){const w=Math.min(1.3,x1-x);for(const z of [z0-.18,z1+.18])R.bloco(x+w/2,.005,z,w-.04,.18,.4,0,1.4);}
    for(let z=z0;z<z1-.1;z+=1.25){const w=Math.min(1.25,z1-z);for(const x of [x0-.18,x1+.18])R.bloco(x,.005,z+w/2,.4,.18,w-.04,0,1.4);}
  }
  // Beira das ilhas: pedras quase rentes ao piso, para ler a ilha sem criar degrau.
  for(const i of CIS_ILHAS){const v=cisBorda(i,.985);v.forEach(([x,z],k)=>{const [u,w]=v[(k+1)%v.length];R.bloco((x+u)/2,0,(z+w)/2,Math.hypot(u-x,w-z)+.03,.14,.34,Math.atan2(-(w-z),u-x),1.3);});}
  cisPoe(R,'tunel',[[0,0,-10.35]]);
  // Água do túnel: escurece para o fundo até sumir.
  const fundoAgua=pedraFixo('cis-tunel-agua',()=>{const m=matCanal.clone();m.vertexColors=true;return m;}),calha=new THREE.PlaneGeometry(5.3,7,1,14);calha.rotateX(-Math.PI/2);
  {const q=calha.attributes.position,u=calha.attributes.uv,C=[];for(let i=0;i<q.count;i++){const v=Math.pow(clamp((q.getZ(i)-.2)/3.3,0,1),1.2);C.push(v,v,v);u.setXY(i,q.getX(i)/27,q.getZ(i)/19.4);}calha.setAttribute('color',new THREE.Float32BufferAttribute(C,3));}
  const tunelAgua=part(R.g,calha,fundoAgua,0,-.12,-13.75);tunelAgua.userData.unica=true;tunelAgua.castShadow=false;
  R.halo(0,1.1,-12.2,6,0x1f9c84,.55,3.4);R.luz(0,1.8,-12.6,22,0x35d6a4);
  // Quedas: duas ao norte e uma de cada lado.
  const cai=G('cis-queda',()=>{const g=new THREE.PlaneGeometry(1,1,4,6),q=g.attributes.position;for(let i=0;i<q.count;i++){const t=.5-q.getY(i);q.setZ(i,.75*Math.sqrt(t)+.1*Math.cos(q.getX(i)*7));q.setX(i,q.getX(i)*(1+.25*t));}g.computeVertexNormals();return g;}),quedas=[];
  const bocas=[...[-1,1].map(s=>[s*CIS_QUEDA.x,0,-9.6,0,1.05]),[-13.15,-.65,.5,Math.PI/2,.98],[13.15,-.65,.5,-Math.PI/2,.98]];
  cisPoe(R,'boca',bocas);
  bocas.forEach(([x,y,z,ry,s],i)=>{
    const g=pedraJoint(R.g,x,0,z);g.rotation.y=ry;const alto=i<2?1.75:1.1,q=part(g,cai,queda,0,alto/2-.05,.32);q.scale.set(1.45,alto+.25,1);q.castShadow=false;quedas.push(q);
    R.halo(x+Math.sin(ry)*1.1,.35,z+Math.cos(ry)*1.1,2.8,0x3fd8b4,.34);R.luz(x+Math.sin(ry)*1.4,1.6,z+Math.cos(ry)*1.9,9,0x4fe8c4);
  });
  // Cantos do norte: canos com pátina e registro vermelho.
  cisPoe(R,'canos',[[-11.9,0,-7.7,0,1.08]],{tom:0xb4b4b4});cisPoe(R,'canos',[[11.9,0,-7.7,0,1.08]],{espelho:true,tom:0xb4b4b4});
  const rodas=[-1,1].map(s=>{const g=pedraJoint(R.g,s*10.75,2.15,-6.15);g.rotation.y=-s*.74;const m=part(g,cisPeca('registro'),pedraBase.peca);m.receiveShadow=true;m.scale.setScalar(.95);return m;});
  for(const s of [-1,1]){R.obs(s*12.9,-4.9,.75);R.obs(s*11.3,-7.4,.7);}
  // Barco que boia quando a água sobe.
  const barco=pedraJoint(R.g,-8.5,0,-6.65),casco=part(barco,cisPeca('barco'),pedraBase.peca);barco.rotation.y=1.22;casco.receiveShadow=true;casco.scale.setScalar(1.05);
  R.sombra(-8.5,-6.6,2.5,1.3);for(const [x,z] of [[-9.8,-6.2],[-8.5,-6.65],[-7.3,-7.1]])R.obs(x,z,.85);
  cisPoe(R,'barris',[[9.6,0,-7.75]]);R.sombra(9.6,-7.7,1.7,1.4);R.obs(9.6,-7.7,1.15);
  // Cogumelos na beira, sempre fora do caminho.
  const cogus=[-1,1].flatMap(s=>[[3.75,-9.1,.62],[7.6,-9.1,.8],[12.55,-2.9,.85],[12.7,3.6,.8],[10.9,7.3,1]].map(([x,z,k],i)=>[s*x,0,z,s*i*1.3,k]));
  cisPoe(R,'cogumelos',cogus);cisPoe(R,'cogumelos_luz',cogus,{luz:true});
  cogus.forEach(([x,,z,,k],i)=>{R.halo(x,.75*k,z,2.8*k,0x2fd0b0,.3);R.obs(x,z+.1,.62*k);if(i%5>1)R.luz(x,1.5,z,8*k,0x35d6b4);});
  cisPoe(R,'raizA',[[-7.5,1.15,-9.98,0,1],[7.7,1.15,-9.98,.05,.95]]);cisPoe(R,'raizB',[[-3.55,1.2,-9.3,.1,.95]]);
  // Musgo nas quinas: alto do muro do norte, laterais e parapeito do sul.
  const musgos=[[-6.2,6.35,-10,0,1.15],[4,6.35,-10,0,1],[8.1,6.35,-10,0,1.1]];
  for(const s of [-1,1]){for(const [z,k] of [[-4.3,1.1],[-1.9,.9],[3.2,1]])musgos.push([s*13.5,lado(z)+.32,z,-s*Math.PI/2,k]);for(const [x,k] of [[4.3,1.1],[6.4,.9],[8.6,1.15]])musgos.push([s*x,.52,10.98,0,k]);musgos.push([s*12.2,.52,8.2,s*.85,1.1]);}
  cisPoe(R,'musgo',musgos,{sombra:false,tom:0x9aa892});
  // Lado de fora do sul: grades, cracas e argolas de amarrar.
  if(!CT.montando)cisPoe(R,'boca',[-1,1].flatMap(s=>[[s*7.3,-4.35,10.75,0,.95],[s*12.5,-4.2,8.1,s*.88,.9]]));
  if(!CT.montando)for(const [x,y,z,ry] of [-1,1].flatMap(s=>[[s*7.3,-1.95,11.03,0],[s*12.5,-1.9,8.36,s*.88]])){const m=part(R.g,G('cis-escuro',()=>new THREE.CircleGeometry(.98,14)),pedraFixo('cis-escuro',()=>new THREE.MeshBasicMaterial({color:0x04100f})),x,y,z);m.rotation.y=ry;m.castShadow=false;}
  if(!CT.montando)cisPoe(R,'cracas',[-1,1].flatMap(s=>[[s*5.5,-2.2,11,0,1.3],[s*9.3,-1.6,10.95,.2,1.1],[s*11.3,-2,9.6,s*.88,1.4]]));cisPoe(R,'argola',[[-3.9,-1.3,11],[3.9,-1.3,11]]);
  const folhas=cisPoe(R,'nenufar',cisLados(()=>[]).concat([-1,1].flatMap(s=>[[s*7.2,-.1,2.2,1,1.2],[s*7.3,-.1,-2.6,2,1],[s*10.3,-.1,-3.4,3,1.3],[s*10.6,-.1,1.4,.4,1]])),{sombra:false});
  for(const s of [-1,1]){R.fogo(s*2.95,9.95,{alto:.55,luz:26,e:.85});R.obs(s*2.95,9.95,.6);R.entulho(s*11.6,6.6,.8,6);R.entulho(s*3.6,-9.4,.45,4);}
  R.fala(dt=>{
    const n=esgMare.nivel,t=S.clock,onda=.012*Math.sin(t*2.1);
    mapa.offset.x+=dt*(.012+.03*n);mapa.offset.y+=dt*.02;fora.map.offset.copy(mapa.offset);cheia.map.offset.set(-mapa.offset.y,mapa.offset.x*1.4);queda.map.offset.y+=dt*(.5+.8*n);
    canal.position.y=-.2+.16*n+onda;folhas.position.y=.16*n+onda;lamina.visible=n>.01;lamina.position.y=.03+.02*n;cheia.opacity=.86*n;
    espuma.opacity=n*(.6+.2*Math.sin(t*2.6));for(const f of fitas){f.visible=n>.01;f.position.y=.055+.02*n;}
    for(const [i,q] of quedas.entries())q.scale.x=1.45*(1+.22*n)+.03*Math.sin(t*9+i);
    barco.position.y=.2*n+.05*n*Math.sin(t*1.5);barco.rotation.z=.05*n*Math.sin(t*1.1);casco.rotation.z=.09*(1-n);
    // O registro gira enquanto a água muda: é o primeiro aviso da maré.
    const gira=esgMare.fase==='aviso'?3:esgMare.fase==='cheia'&&n<.96?2:esgMare.fase==='baixa'&&n>.04?-2.4:0;rodas.forEach((m,i)=>m.rotation.z+=dt*gira*(i?1:-1));
    const agita=esgMare.fase==='aviso'?1:n*.35;
    for(const [x0,z0,x1,z1] of CIS_CANAIS)if(Math.random()<dt*14*agita)emit(rand(x0,x1),.12,rand(z0,z1),0xd6fff4,1,{speed:.8,up:2.2,life:.6,size:.4,grav:-5});
    if(Math.random()<dt*9)emit(rand(-12,12),rand(.2,1.5),rand(-9,8),0x8dffd8,1,{speed:.2,up:.5,life:2.4,size:.2,grav:-.05});
  });
  R.tomPiso='#d6cdba';
  R.pinta(c=>{
    for(let i=0;i<340;i++){const x=R.rnd(-14,14),z=R.rnd(-10,10),beira=Math.abs(x)>6||Math.abs(z)>6.5,r=R.rnd(.08,.5)*(beira?1.7:.55);c.fillStyle=['#4d7a2e30','#2a5a3a34','#7f9a3522'][i%3];c.beginPath();c.ellipse(x,z,r,r*.6,R.rnd(0,3),0,TAU);c.fill();}
    for(const [a,b,p,q] of CIS_ILHAS){c.fillStyle='#d8ded426';c.beginPath();c.ellipse(a,b,p,q,0,0,TAU);c.fill();}
  });
  pedraMar(R,.3,44,30,0x1c6a5a,.1);
}
