// A Geleira: terceiro mapa, a céu aberto, pelas imagens planta-da-geleira-v3 e outras-salas-geleira-v3.
// Mesmos caminhos dos Esgotos (segredo entre 1 e 3, chave na 3, baú na 4, chefe na 5), então usa o mesmo motor
// de região: esgotos fica verdadeiro e geleira diz qual das duas é. Peças em cenario/geleira.glb.
const gelGlb=gelNova?await loadPreviewModel('__GELEIRA__'):null;
const GEL_NOMES=['Acampamento Abandonado','Encosta dos Lobos','Refúgio dos Peregrinos','Cemitério dos Mamutes','Lago Congelado','Coroa de Gelo'];
const GEL_FRASES=['Alguém partiu com pressa','Eles caçam em matilha','A fonte que o gelo não alcança','Gigantes dormem na neve','Um lago inteiro virou espelho','Algo se mexe sob o gelo'];
// Contorno de cada sala, na mesma escrita de SAL_FORMAS: x, z, raio em x, raio em z e o quanto o canto é quadrado.
const GEL_FORMAS=[
  [[0,.8,10.8,6.7,2.4],[0,-5.6,2.9,4.2]],
  [[0,0,14,7.4,3],[0,-7.6,2.8,2.4,4],[0,7.8,2.8,2.4,4]],
  [[0,-.6,9.8,7.6,2.2],[-9.6,1,4.4,2.7,4],[9.6,1,4.4,2.7,4],[0,7,2.8,2.7,4]],
  [[-3,-1.2,10,6.6,2.4],[4,2,9,5.8,2.3],[11,.4,3.6,2.7,4],[-3,-7.4,2.8,2.6,4],[-2,7.4,1.7,2.4,4]],
  [[.8,.2,12.6,8,2.3],[-10.6,.4,3.8,2.7,4],[0,-7.8,2.8,2.2,4]],
  [[0,-.8,15,8,2.6],[-9,7,2.8,3,4],[9,7,2.8,3,4],[6,-8,2.8,2,4]]
];
// Passagens: destino, ponto na beira e lado. Todas têm 3,6 m livres, menos a fenda secreta.
const GEL_PASSAGENS=[
  [[1,0,-9.2,'norte']],
  [[0,0,9.6,'sul'],[2,0,-9.6,'norte'],[3,-13.6,-1.5,'oeste',true]],
  [[1,0,9.6,'sul'],[3,-13.6,1,'oeste'],[4,13.6,1,'leste']],
  [[2,14.2,.4,'leste'],[5,-3,-9.6,'norte'],[1,-2,9.4,'sul',true]],
  [[2,-14,.4,'oeste'],[5,0,-9.6,'norte']],
  [[3,-9,9.6,'sul'],[4,9,9.6,'sul'],[-1,6,-9.6,'norte']]
];
const GEL_LADO={norte:[0,-1],sul:[0,1],oeste:[-1,0],leste:[1,0]};
const gelPoe=(R,nome,lugares,op)=>cisPoe(R,nome,lugares,{...op,de:gelGlb});
// Lista de lugares por peça, para cada tipo sair em uma chamada de desenho.
function gelMonte(R){
  const m={};
  return {por:(nome,x,y,z,ry=0,k=1)=>(m[nome]||=[]).push([x,y,z,ry,k]),fecha(){for(const n in m)gelPoe(R,n,m[n]);}};
}
const gelNeve=()=>pedraFixo('gel-neve',()=>new THREE.MeshLambertMaterial({map:canvasTex(256,256,c=>{
  c.fillStyle='#8da2d8';c.fillRect(0,0,256,256);
  for(let i=0;i<150;i++){c.fillStyle=['#a9bee6a0','#7f96c670','#c4d5f290'][i%3];c.beginPath();c.ellipse(sr(0,256),sr(0,256),sr(6,34),sr(4,16),sr(0,3),0,TAU);c.fill();}
})}));
// Neve pisada em tom médio: placas largas, brilho nas bordas e montes claros junto das rochas.
function gelPiso(R,pts,portas,trilhas){
  const {rnd}=R;
  R.pinta(c=>{
    c.fillStyle='#aeb2e4';c.fillRect(-16,-10,32,20);c.lineJoin='round';
    const onda=(x,j)=>-10.6+j*1.05+.2*Math.sin(x*.9+j*2.3)+.12*Math.sin(x*2.3+j);
    for(let j=0;j<21;j++)for(let x=-16.5+rnd(0,1);x<16;){
      const w=rnd(1,2),d=rnd(-.25,.25),v=[[x,onda(x,j)],[x+w*.5,onda(x+w*.5,j)-.06],[x+w+d,onda(x+w,j)],[x+w-d,onda(x+w,j+1)],[x+w*.4,onda(x+w*.4,j+1)+.08],[x,onda(x,j+1)]];
      c.beginPath();v.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();
      c.fillStyle=['#bdb6e6','#b7b0e0','#c4bdea','#b2abdc','#c9c3ec'][Math.floor(rnd(0,5))];c.fill();
      c.strokeStyle='rgba(84,92,164,.2)';c.lineWidth=.045;c.stroke();
      c.strokeStyle='rgba(236,238,255,.2)';c.lineWidth=.04;c.beginPath();c.moveTo(...v[5]);c.lineTo(...v[0]);c.lineTo(...v[1]);c.lineTo(...v[2]);c.stroke();x+=w;
    }
    for(let i=0;i<150;i++){const x=rnd(-15,15),z=rnd(-10,10),r=rnd(.3,1.5);c.fillStyle=i%3?'rgba(218,222,255,.26)':'rgba(92,98,170,.16)';c.beginPath();c.ellipse(x,z,r,r*.45,rnd(-.4,.4),0,TAU);c.fill();}
    // Trilha pisada até cada passagem, com pegadas.
    for(const v of trilhas||[])gelPegadas(c,v,rnd);
    for(const [,x,z,,segredo] of trilhas?[]:portas){
      if(segredo)continue;
      const n=Math.hypot(x,z);c.strokeStyle='rgba(150,142,208,.2)';c.lineCap='round';
      for(const w of [2.6,1.7]){c.lineWidth=w;c.beginPath();c.moveTo(x*.18,1+(z-1)*.12);c.quadraticCurveTo(x*.4,z*.6,x,z);c.stroke();}
      for(let t=.12;t<1;t+=.42/n){const u=2*(1-t)*t,q=(a,b,k)=>a*(1-t)**2+b*u+k*t*t,a=q(0,x*.35,x)+rnd(-.5,.5),b=q(1,z*.6,z)+rnd(-.3,.3);c.fillStyle='rgba(66,90,150,.42)';c.beginPath();c.ellipse(a,b,.09,.15,Math.atan2(x,-z),0,TAU);c.fill();}
    }
    // Neve fofa na beira.
    for(const [w,a] of [[4.2,.1],[3,.14],[2,.2],[1.1,.3]]){c.strokeStyle='rgba(232,234,255,'+a+')';c.lineWidth=w;c.beginPath();pts.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.closePath();c.stroke();}
    for(let i=0;i<420;i++){const [x,z]=pts[Math.floor(rnd(0,pts.length))],k=1-rnd()**2*.22;c.fillStyle=i%2?'rgba(240,240,255,.42)':'rgba(138,142,208,.22)';c.beginPath();c.ellipse(x*k,z*k,rnd(.1,.7),rnd(.06,.25),rnd(-.5,.5),0,TAU);c.fill();}
  });
}
// Pontos a cada passo ao longo de uma linha: x, z e a direção.
function gelLinha(v,passo){
  const r=[];let sobra=0;
  for(let i=1;i<v.length;i++){const [a,b]=v[i-1],[c,d]=v[i],l=Math.hypot(c-a,d-b);for(let s=sobra;s<l;s+=passo)r.push([a+(c-a)*s/l,b+(d-b)*s/l,Math.atan2(c-a,-(d-b))]);sobra=(passo-(l-sobra)%passo)%passo;}
  return r;
}
// Trilha de lobo: patas em pares, com almofada e quatro dedos.
function gelPegadas(c,v,rnd){
  c.lineCap='round';c.lineJoin='round';
  for(const [w,a] of [[2.8,.12],[1.6,.14]]){c.strokeStyle='rgba(150,142,208,'+a+')';c.lineWidth=w;c.beginPath();v.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke();}
  gelLinha(v,.62).forEach(([x,z,g],i)=>{
    c.save();c.translate(x,z);c.rotate(g+rnd(-.2,.2));c.translate(i%2?.2:-.2,0);
    c.fillStyle='rgba(52,64,128,.62)';c.beginPath();c.ellipse(0,.05,.12,.1,0,0,TAU);c.fill();
    for(const [a,b] of [[-.12,-.09],[-.045,-.15],[.045,-.15],[.12,-.09]]){c.beginPath();c.ellipse(a,b,.036,.055,0,0,TAU);c.fill();}
    c.restore();
  });
}
// Rochas na beira, corredor de neve em cada passagem e a neve que cai.
function gelBase(R,i,{gelo=.12,mata=0,pula,trilhas}={}){
  const pts=salCurva(GEL_FORMAS[i]),portas=GEL_PASSAGENS[i],{rnd}=R,M=gelMonte(R);
  R.contorno([[0,-10],[16,-10],[16,10],[0,10]],{paredes:false,escada:false,mascara:(x,z)=>salDentroDe(pts,x,z)});
  R.volta=pts;R.pisoPts=pts.map(([x,z])=>{const l=Math.hypot(x,z);return [x+x/l*.8,z+z/l*.8];});
  const T=salTrilho(pts),vao=(x,z,folga)=>portas.some(([,a,b,lado,segredo])=>{const [ux,uz]=GEL_LADO[lado],l=(segredo?CT.montando?1.7:1:CT.montando?2.3:1.9)+folga,dx=x-a,dz=z-b;return Math.abs(dx*uz-dz*ux)<l&&dx*ux+dz*uz>-2.2;});
  for(let s=0;s<T.total;){
    const q=T.corda(s,1.2),frente=q.z>4.4&&q.nz>-.2,fundo=clamp((1-q.z)/9,0,1),k=frente?rnd(.6,1.2):rnd(.7,.95)+.45*fundo;s+=(frente?1.8:1.6)*k;
    if(vao(q.x,q.z,.75)||pula?.(q))continue;
    const x=q.x+q.nx*(frente?.75:.95*k),z=q.z+q.nz*(frente?.75:.95*k);
    M.por(frente?(rnd()<.5?'beiraA':'beiraB'):fundo>.45?['rochaA','rochaB','rochaD'][Math.floor(rnd(0,3))]:rnd()<.55?'rochaC':'rochaA',x,frente?rnd(-.4,-.05):-.15,z,rnd(-.5,.5)+(frente?0:Math.atan2(-q.nx,-q.nz)*.6),k);
    if(!frente&&rnd()<gelo+.1*fundo)M.por(rnd()<.5?'cristalA':'cristalB',q.x+q.nx*2.2+rnd(-.4,.4),0,q.z+q.nz*2.2,rnd(-.6,.6),rnd(.9,1.35));
    if(!frente&&rnd()<mata)M.por('pinheiro',q.x+q.nx*2.5,.1,q.z+q.nz*2.5,rnd(0,6),rnd(.8,1.1));
    // Embaixo das rochas do fundo a encosta continua, para a beira não flutuar.
    if(!frente&&Math.abs(q.nx)>.35)M.por('beiraA',q.x+q.nx*2,-.7,q.z+q.nz*2,rnd(0,6),1.05);
    if(!frente&&rnd()<.4)M.por('neve',q.x-q.nx*.15,-.06,q.z-q.nz*.15,Math.atan2(-q.nz,q.nx)+Math.PI/2,rnd(.6,1));
  }
  // Corredor: faixa de neve que segue para fora e some no escuro.
  for(const [dest,a,b,lado,segredo] of portas){
    const [ux,uz]=GEL_LADO[lado],l=segredo?1:2.15,L=CT.montando&&dest>=0?.1:6.5,g=new THREE.PlaneGeometry(1,1,1,8);
    const p=g.attributes.position,cor=[];for(let k=0;k<p.count;k++){const v=(.5-p.getY(k))*L-.8,u=p.getX(k)*2*l,y=lado==='sul'?-.05*Math.max(0,v)**1.6:.02*Math.max(0,v)**1.7;p.setXYZ(k,a+ux*v+uz*u,-.015+y,b+uz*v-ux*u);cor.push(...Array(3).fill(lado==='sul'?Math.max(.03,1-Math.max(0,v)*.19):clamp(1.15-Math.max(0,v)*.2,.03,1)));}
    g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));g.computeVertexNormals();
    const u=g.attributes.uv;for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/5,p.getZ(k)/5);
    const mat=pedraFixo('gel-trilha',()=>{const m=gelNeve().clone();m.vertexColors=true;m.side=THREE.DoubleSide;return m;}),m=part(R.g,g,mat);m.userData.unica=true;m.castShadow=false;m.receiveShadow=true;
    for(const s of [-1,1])for(let k=0;k<(CT.montando&&dest>=0?0:4);k++){const v=.2+k*1.35,e=l+.75;M.por(lado==='sul'?'beiraB':k?'rochaC':'rochaA',a+ux*v+uz*s*e,lado==='sul'?-.35-.35*k:-.2,b+uz*v-ux*s*e,rnd(0,6),lado==='sul'?.8:.62);}
    const q={x:a,z:b,nx:ux,nz:uz,ry:Math.atan2(-ux,-uz),toca:true,segredo:!!segredo};salPorta(R,lado==='sul'?{...q,sul:true}:q,dest);
    // A fenda secreta começa soterrada. Só abre pela Encosta dos Lobos.
    if(segredo&&!X.fresta){M.por('neve',a-ux*.9,-.05,b-uz*.9,ux?1.57:0,1.25);M.por('neve',a,.1,b,ux?1.4:.2,1.4);M.por('cristalB',a+ux*.9,0,b+uz*.9,.4,1);R.obs(a-ux*.6,b-uz*.6,1.1);}
    if(lado==='sul'){const f=R.portasFixas.at(-1);f.x=a;f.z=b-1.4;}
  }
  const fundo=part(R.g,flatPlane(),pedraFixo('gel-abismo',()=>new THREE.MeshBasicMaterial({color:0x07122b,fog:false})),0,-6,0);fundo.scale.set(90,1,70);fundo.visible=!CT.montando;fundo.castShadow=false;
  gelPiso(R,pts,portas,trilhas);
  R.fala(dt=>{if(Math.random()<dt*26)emit(rand(-17,13),rand(3,8),rand(-10,9),0xe8f3ff,1,{speed:.4,up:-1.1,life:3.2,size:rand(.1,.2),grav:-.12});});
  const parede=(g,recuo=.15)=>{const n=pts.length,k=Math.round(((g/360)%1+1)%1*n)%n,a=pts[(k-3+n)%n],b=pts[(k+3)%n],[x,z]=pts[k],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;return {x:x-nx*recuo,z:z-nz*recuo,nx,nz,ry:Math.atan2(-nx,-nz)};};
  return {pts,T,M,parede};
}
const gelObs=(R,x,z,r,k=1.7)=>{R.obs(x,z,r);R.sombra(x,z,r*k,r*k*.75,.42);};
function gelFogueira(R,x,z,k=1){
  gelPoe(R,'fogueira',[[x,0,z,.4,k]]);gelPoe(R,'fogueira_luz',[[x,0,z,.4,k]],{luz:true});gelObs(R,x,z,1.05*k,1.4);
  R.chama(x,.3*k,z,1.5*k,.7);R.halo(x,.8*k,z+.1,5*k,0xff8a34,.3);R.luz(x,1.5,z+.2,30*k,0xff8a3c,true);
  R.pinta(c=>{const q=c.createRadialGradient(x,z,.5,x,z,5.2*k);q.addColorStop(0,'rgba(255,168,96,.5)');q.addColorStop(.45,'rgba(240,150,120,.2)');q.addColorStop(1,'rgba(220,150,150,0)');c.fillStyle=q;c.fillRect(x-6,z-6,12,12);});
  R.fala(dt=>{if(Math.random()<dt*7)emit(x+rand(-.3,.3),.8,z,0xffa040,1,{speed:.4,up:2.2,life:.9,size:.12,grav:.4});});
}
function gelAcampamento(R){
  const {M}=gelBase(R,0,{mata:.1});
  gelFogueira(R,.2,-.6);
  M.por('tenda',-5.2,0,-3,.5,1.3);for(const [x,z] of [[-6.1,-3.6],[-5.2,-3],[-4.4,-2.5]])gelObs(R,x,z,1.35);
  M.por('tenda_baixa',-7.2,0,1.6,.8,1.25);for(const [x,z] of [[-7.8,1.3],[-6.7,1.8]])gelObs(R,x,z,1.15);
  M.por('bandeira',-7.6,0,-3.9,.1,1.12);R.obs(-7.6,-3.9,.5);
  M.por('treno',6.1,.02,.4,-.5,1.12);for(const [x,z] of [[5.1,0],[6.2,.5],[7.2,1]])gelObs(R,x,z,.8);
  M.por('barril',-7.2,0,-1.4,0,1);gelObs(R,-7.2,-1.4,.55);M.por('caixotes',-3.5,0,-4.7,.3,.85);gelObs(R,-3.2,-4.7,.7);M.por('caixote',-4.3,0,4.2,.5,1);gelObs(R,-4.3,4.2,.6);
  M.por('pinheiro_vento',5.4,0,-5.6,.1,1.15);R.obs(5.4,-5.6,.6);M.por('pinheiro',8.6,0,-3.4,1,1);R.obs(8.6,-3.4,.7);M.por('pinheiro',-4.9,0,-7.2,2,1.1);
  for(const [x,z,k] of [[-9.2,-.6,.95],[8.9,2.4,1],[3.6,5.9,1.05],[-5.8,5.6,.9],[4,-4.1,.7]])M.por('arbusto',x,0,z,x,k*1.5);
  for(const [x,z,k] of [[-2.7,-5.9,1],[3.1,-6.3,.9],[7.6,4.4,1],[-9.1,3.7,.9],[1.9,3.2,.45],[-2.6,2.3,.4]])M.por('pedrinhas',x,0,z,z,k);
  M.fecha();
}
// Dois patamares separados por uma fileira baixa de rocha. A rampa fica à direita e passa quatro lado a lado.
const GEL_DEGRAUS=[[[-13,1.6],[-9.4,1.1],[-5.2,.4],[-1.4,.15],[1.7,-.35]],[[6.5,1],[9.6,.55],[13.4,-.1]]];
function gelEncosta(R){
  const {M}=gelBase(R,1,{mata:.05,gelo:.05,pula:q=>q.x<-11.6&&Math.abs(q.z)<5.6,trilhas:[[[0,9.6],[.6,5.4],[3.9,.5],[6.6,-2.2],[8.7,-3.4]],[[3.9,.5],[2.6,-3],[.4,-6],[0,-9.6]]]}),{rnd}=R;
  R.pinta(c=>{
    // Sombra ao pé do degrau e neve clara em cima dele: é o que faz o patamar de cima parecer mais alto.
    c.lineCap='butt';c.lineJoin='round';
    for(const v of GEL_DEGRAUS)for(const [dz,w,cor] of [[1.35,1.5,'rgba(62,70,142,.16)'],[1,.9,'rgba(50,58,128,.24)'],[-1.15,1.5,'rgba(236,238,255,.26)'],[-.85,.8,'rgba(244,246,255,.34)']]){c.strokeStyle=cor;c.lineWidth=w;c.beginPath();v.forEach(([x,z],i)=>i?c.lineTo(x,z+dz):c.moveTo(x,z+dz));c.stroke();}
  });
  for(const v of GEL_DEGRAUS)gelLinha(v,1.42).forEach(([x,z],i,L)=>{
    const k=(i===0||i===L.length-1?.86:rnd(.95,1.15));M.por(i%2?'degrauA':'degrauB',x,-.05,z,rnd(-.25,.25),k);M.por('neve',x,-.04,z-.72,rnd(-.15,.15),.72);R.obs(x,z,.92*k);R.obs(x+.7,z-.05,.72*k);R.sombra(x,z+.5,1.3,.8,.4);
  });
  // Fenda de gelo do lado oeste: beira baixa, vão escuro e a parede do outro lado.
  for(let z=-5.4;z<5.7;z+=1.55){
    const seg=Math.abs(z+1.5)<1.7,lado=-14.4+.1*z*z*.18;
    if(!seg)M.por(rnd()<.5?'rochaC':'beiraB',lado-.2,-.2,z,rnd(-.4,.4),rnd(.62,.8));
    if(!seg)M.por('gelo_parede',lado-1.15,.1,z+.3,-1.2,rnd(.8,1.05));
    if(!seg){M.por(rnd()<.5?'rochaB':'rochaA',lado-4,-.5,z-.4,rnd(0,6),rnd(.8,1.05));M.por('beiraA',lado-4.4,-1,z+.2,rnd(0,6),1.1);M.por('gelo_parede',lado-2.9,.3,z,1.3,rnd(.8,1.05));}
  }
  M.por('toca',9.6,0,-5.2,-.36,1.1);for(const [x,z,r] of [[7.3,-5,1],[8.4,-5.6,1.2],[9.8,-5.4,1.5],[11.6,-5,1.4],[12.6,-4.1,1]])R.obs(x,z,r);R.sombra(9.4,-3.6,2.4,1.1,.4);
  R.halo(9.2,.5,-3.8,2.2,0xff9a5a,.12);R.luz(9,1.1,-2.9,6,0xffa468);
  for(const [x,z,ry,k,r] of [[-9,-5.2,.1,1.15,.6],[6.6,-7.3,-.15,1,.5],[-9.3,4,.25,.95,.6],[10.4,4.3,-.1,1.1,.65]]){M.por('pinheiro_vento',x,0,z,ry,k);gelObs(R,x,z,r,1.8);}
  for(const [x,z,k] of [[-3.8,-6.2,1.3],[-7,-3.6,1.35],[-1.2,-1.1,1.2],[6.4,-4.1,1.1],[-4.3,5.9,1.5],[7.6,4.9,1.4]])M.por('arbusto',x,0,z,x,k);
  for(const [x,z,k] of [[-4.6,-2.4,1.15],[-3.2,2.3,.7],[-6.6,3.4,.7],[4.2,6.2,1.1],[8.6,3.2,1],[5.4,-4.9,.7],[10.8,-2.6,.6]])M.por('pedrinhas',x,0,z,z,k);
  M.por('rochaC',8.9,0,4.9,.4,.55);gelObs(R,8.9,4.9,.75);
  M.por('cristalA',3.9,-.1,-7.6,.3,1);M.por('cristalB',4.7,0,-7,1,1);gelObs(R,4.2,-7.2,.9);
  for(const [x,y,z,k] of [[-9.6,-1.4,8.6,1.05],[-8,-1.5,9,.8],[7.6,-1.7,9.2,.95]])M.por('cristalA',x,y,z,x,k);
  for(const [x,z,ry] of [[12.4,6.9,.5],[13.4,5.9,.7],[-5.6,8.6,-.1]])M.por('gelo_parede',x,-.2,z,ry,.8);
  M.fecha();
}
// Fonte quente: água turquesa, ondas que se abrem, queda d'água da bica e vapor.
const gelAgua=()=>pedraFixo('gel-agua',()=>new THREE.MeshBasicMaterial({map:canvasTex(256,256,c=>{
  const q=c.createRadialGradient(118,120,8,128,128,128);q.addColorStop(0,'#4fc3c6');q.addColorStop(.4,'#2ba3b0');q.addColorStop(.8,'#176f84');q.addColorStop(1,'#115468');c.fillStyle=q;c.fillRect(0,0,256,256);
  for(let i=0;i<46;i++){c.strokeStyle=i%3?'rgba(170,240,240,.16)':'rgba(10,74,98,.25)';c.lineWidth=sr(1,3);c.beginPath();c.ellipse(128+sr(-12,12),128+sr(-12,12),sr(14,124),sr(12,120),0,sr(0,6),sr(6.4,8));c.stroke();}
})}));
const gelQueda=()=>pedraFixo('gel-queda',()=>{const m=canvasTex(64,128,c=>{
  c.fillStyle='#58cbe6';c.fillRect(0,0,64,128);for(let i=0;i<40;i++){c.fillStyle=['#c9f7ff','#8be4f4','#2f9fc4'][i%3];const x=sr(0,62),h=sr(20,70),y=sr(0,128);for(const d of [0,-128])c.fillRect(x,y+d,sr(1,4),h);}
});m.wrapS=m.wrapT=THREE.RepeatWrapping;return new THREE.MeshBasicMaterial({map:m,side:THREE.DoubleSide,transparent:true,opacity:.88});});
function gelFonte(R,x,z){
  gelPoe(R,'fonte',[[x,0,z,0,1]]);
  const a=part(R.g,new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),gelAgua(),x,.27,z);a.scale.set(2.45,1,2);a.castShadow=false;
  const ondas=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.93,1,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xd6fffb,transparent:true,depthWrite:false}));m.position.set(x-.75,.29,z-.55);m.userData.unica=true;R.g.add(m);return m;});
  // A queda sai do alto da bica e faz a curva até a água.
  const g=new THREE.PlaneGeometry(1,1,3,8),p=g.attributes.position;
  for(let k=0;k<p.count;k++){const v=.5-p.getY(k),u=p.getX(k);p.setXYZ(k,x-1.75+1.05*Math.sqrt(v)+u*.12,1.62-1.35*v*v,z-1.45+.75*Math.sqrt(v)+u*(.62+.2*v));}
  g.computeVertexNormals();const q=part(R.g,g,gelQueda());q.userData.unica=true;q.castShadow=false;
  R.halo(x,.5,z,5.4,0x46e0e6,.07);R.luz(x,1.1,z+.2,15,0x5fe6ea);
  R.pinta(c=>{const f=c.createRadialGradient(x,z,1.6,x,z,4.6);f.addColorStop(0,'rgba(110,232,236,.5)');f.addColorStop(1,'rgba(110,232,236,0)');c.fillStyle=f;c.fillRect(x-5,z-5,10,10);});
  let tempo=0;
  R.fala(dt=>{
    tempo+=dt;gelQueda().map.offset.y=tempo*1.3%1;a.rotation.y=.05*Math.sin(tempo*.5);
    ondas.forEach((m,i)=>{const k=(tempo*.33+i/3)%1;m.scale.set(.2+1.35*k,1,.2+1.1*k);m.material.opacity=.5*(1-k)*Math.min(1,k*6);});
    if(Math.random()<dt*9)emit(x+rand(-1.3,1.5),.4,z+rand(-1,1),0xc4e6ee,1,{speed:.15,up:.95,life:2.6,size:rand(.35,.65),grav:.1});
    if(Math.random()<dt*14)emit(x-.7+rand(-.2,.2),.34,z-.7+rand(-.2,.2),0xe6ffff,1,{speed:.9,up:1.1,life:.35,size:.1,grav:-4});
  });
}
// Três velas em cima de um altar. Só algumas acendem luz de verdade, para o computador não sofrer.
function gelVelas(R,x,y,z,ry,k,luz){
  for(const [dx,dz,h] of [[0,0,.5],[-.26,.08,.3],[.25,.1,.34]])R.chama(x+(dx*Math.cos(ry)+dz*Math.sin(ry))*k,y+h*k,z+(dz*Math.cos(ry)-dx*Math.sin(ry))*k,.2*k,0);
  R.halo(x,y+.45,z+.15,2.1,0xffa04a,.34);if(luz)R.luz(x,y+.9,z+.4,luz,0xffa04e,true);
  R.pinta(c=>{const q=c.createRadialGradient(x,z+.3,.2,x,z+.3,2.7);q.addColorStop(0,'rgba(255,176,104,.5)');q.addColorStop(1,'rgba(240,160,130,0)');c.fillStyle=q;c.fillRect(x-3,z-3,6,6.6);});
}
function gelRefugio(R){
  const {M}=gelBase(R,2,{gelo:0,pula:q=>q.z<-1.6&&Math.abs(q.x)<9.6});
  M.por('gruta',0,-.1,-3.1,0,1);for(let a=.12;a<3.1;a+=.17)R.obs(8.7*Math.cos(a),-3.1-4.7*Math.sin(a),1.15);
  R.pinta(c=>{const q=c.createRadialGradient(0,-8.4,1,0,-8.4,7);q.addColorStop(0,'rgba(24,24,62,.62)');q.addColorStop(1,'rgba(24,24,62,0)');c.fillStyle=q;c.fillRect(-10,-10,20,9);});
  gelFonte(R,.7,-2.3);for(const [x,z,r] of [[.7,-2.3,2.3],[-.6,-2.3,1.75],[2,-2.3,1.75]])R.obs(x,z,r);
  M.por('bica',-1.75,0,-4.3,.2,1.05);R.obs(-1.9,-4.3,1.1);M.por('coluna',-2.9,-.1,-6.2,.1,1.05);
  M.por('coluna',4.5,0,-5,-.1,1.2);gelObs(R,4.5,-5,.8);
  for(const [nome,x,z,ry,k,y,luz] of [['altar',-6,-3.5,.35,1.15,1.18,11],['altar',3.1,-5.5,-.15,1,1.03,0],['altar_baixo',7,-1.9,-.45,1.1,.47,9],['altar_baixo',-7.3,3.7,.6,1,.43,9],['altar_baixo',3.7,5.7,-.7,.8,.34,8]]){M.por(nome,x,0,z,ry,k);gelObs(R,x,z,.85*k,1.5);gelVelas(R,x,y,z,ry,k,luz);}
  for(const [nome,x,z,ry] of [['banco',-4.1,-1.1,.5],['banco',-5.2,4.9,-.45],['banco_manto',5.7,4.3,.62]]){M.por(nome,x,0,z,ry,1.1);const c=Math.cos(ry),d=Math.sin(ry);for(const u of [-.7,0,.7])R.obs(x+u*c,z-u*d,.5);R.sombra(x,z,1.5,.8,.4);}
  M.por('estandarte',-4.5,3.35,-6,.35,1.15);M.por('estandarte',6.35,3.1,-4.35,-.5,1.1);
  M.por('arbusto',-3.7,0,6,1,1.4);M.por('pedrinhas',-3.4,0,-4.2,0,.8);M.por('pedrinhas',6.9,0,2.7,1,.8);
  M.fecha();
}
function gelCemiterio(R){
  const {M}=gelBase(R,3,{gelo:.12}),{rnd}=R;
  R.pinta(c=>{for(const [x,z,r,k] of [[-7.2,-3.6,3.4,.42],[-8,3.4,3,.3],[7.6,-3.4,3.2,.3],[3,-.6,1.9,.3],[6.2,5,2,.3]]){const q=c.createRadialGradient(x,z,.4,x,z,r);q.addColorStop(0,'rgba(58,62,128,'+k+')');q.addColorStop(1,'rgba(58,62,128,0)');c.fillStyle=q;c.fillRect(x-r,z-r,2*r,2*r);}});
  M.por('cranio',-8.2,-.1,-4.5,.62,1.25);for(const [x,z,r] of [[-8.6,-5,1.5],[-7.4,-3.4,1.2],[-6.3,-1.9,.8],[-4.4,-1.6,.7],[-3.2,-2.9,.6]])gelObs(R,x,z,r,1.4);
  // Duas caixas de costelas: a da esquerda se abre para dentro da sala, a do fundo vem ao encontro dela.
  for(const [x,z,ry,k] of [[-10.9,.7,.12,1.3],[-10.2,2.1,.05,1.45],[-9.2,3.4,-.02,1.35],[-7.8,4.6,-.1,1.15]]){M.por('costela',x,0,z,ry,k);gelObs(R,x,z,.5);}
  for(const [x,z,ry,k] of [[5.9,-5.6,3.3,1.2],[7.5,-4.8,3.22,1.4],[8.7,-3.6,3.14,1.3],[9.4,-2.3,3.05,1.1]]){M.por('costela',x,0,z,ry,k);gelObs(R,x,z,.5);}
  for(const [x,z,ry,k] of [[3.7,-1.9,3.2,1.25],[4.8,-1.1,3.1,1.35],[5.6,-.1,3,1.2]]){M.por('costela_curta',x,0,z,ry,k);gelObs(R,x,z,.45);}
  M.por('espinha',2.9,0,.5,-.45,.95);for(const u of [-1,0,1])R.obs(2.9+u,.5+u*.45,.6);
  M.por('vertebras',6.3,0,4.7,.2,1.2);for(const [x,z] of [[5.7,4.7],[7,4.9]])gelObs(R,x,z,.85);
  M.por('costela_curta',-4.4,0,6,.4,.8);gelObs(R,-4.4,6,.45);
  for(const [x,z,ry,k] of [[-11.4,-3.9,.1,.9],[10.3,-4.6,-.05,.95],[-6.6,5.9,.05,.8],[8.9,4.6,-.1,.85]]){M.por('bandeira',x,0,z,ry,k);R.obs(x,z,.45);}
  M.por('cristalA',-6,0,-7.9,.2,1.15);M.por('cristalB',-12.6,0,-2.2,1,1.2);M.por('cristalB',11.9,0,-3.6,.4,1);
  for(const [x,z,k] of [[1.6,-6.2,1.2],[1.4,6.3,1.3],[-10.8,.2,1.1],[8.4,1.9,1]])M.por('arbusto',x,0,z,x,k);
  for(const [x,z,k] of [[-5.4,.3,.6],[1,3.2,.6],[3.6,6.2,.9],[-1,-5.4,.6],[9.6,.4,.6]])M.por('pedrinhas',x,0,z,z,k);
  const chave=pedraJoint(R.g,GEL_CHAVE.x,1.2,GEL_CHAVE.z);part(chave,cisPeca('chave',false,salGlb),pedraBase.peca).scale.setScalar(1.1);
  const brilho=R.halo(GEL_CHAVE.x,1.2,GEL_CHAVE.z,3,0xffc45e,0);
  R.fala(()=>{chave.visible=X.cleared.has(3)&&!X.key;brilho.k=chave.visible?.5:0;chave.rotation.y=S.clock*1.6;chave.position.y=1.2+.12*Math.sin(S.clock*2.4);});
  M.fecha();
}
// Lâmina de gelo pintada no piso: fundo escuro, placas, rachaduras claras e beira de neve. dentro(x,z) diz onde escorrega.
const GEL_LAMINA={4:[1.2,.3,9.7,6,.09,1],5:[0,-.6,11.2,6.3,.06,4]};
const gelRaio=(L,a)=>1+L[4]*(Math.sin(3*a+L[5])+.6*Math.sin(5*a+L[5]*2)+.4*Math.sin(8*a));
const gelNoGelo=(i,x,z)=>{const L=GEL_LAMINA[i];if(!L)return false;const u=(x-L[0])/L[2],v=(z-L[1])/L[3];return Math.hypot(u,v)<gelRaio(L,Math.atan2(v,u))-.03;};
function gelLamina(R,i,nos){
  const L=GEL_LAMINA[i],{rnd}=R,volta=k=>Array.from({length:72},(_,j)=>{const a=TAU*j/72,r=gelRaio(L,a)*k;return [L[0]+L[2]*r*Math.cos(a),L[1]+L[3]*r*Math.sin(a)];}),traca=(c,v)=>{c.beginPath();v.forEach((p,j)=>j?c.lineTo(...p):c.moveTo(...p));};
  const rachas=[];
  for(const [a,b] of nos){const v=[a],n=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.7));for(let k=1;k<n;k++)v.push([a[0]+(b[0]-a[0])*k/n+rnd(-.24,.24),a[1]+(b[1]-a[1])*k/n+rnd(-.2,.2)]);v.push(b);rachas.push([v,1]);
    for(let k=1;k<n;k++)if(rnd()<.42){let [x,z]=v[k],g=rnd(0,TAU);const r=[[x,z]];for(let q=0;q<4;q++){g+=rnd(-.5,.5);x+=Math.cos(g)*rnd(.3,.6);z+=Math.sin(g)*rnd(.25,.5);r.push([x,z]);}rachas.push([r,.4]);}}
  R.pinta(c=>{
    c.lineJoin='round';c.lineCap='round';
    for(const [k,cor] of [[1.13,'rgba(228,234,255,.35)'],[1.07,'rgba(222,238,255,.7)'],[1.025,'#a9dcf2']]){traca(c,volta(k));c.closePath();c.fillStyle=cor;c.fill();}
    c.save();traca(c,volta(1));c.closePath();c.clip();
    const q=c.createRadialGradient(L[0],L[1],1,L[0],L[1],L[2]*1.05);q.addColorStop(0,'#3f7c9f');q.addColorStop(.6,'#4a8fae');q.addColorStop(.88,'#6fb4c8');q.addColorStop(1,'#a4dbe6');c.fillStyle=q;c.fillRect(-16,-10,32,20);
    for(let k=0;k<110;k++){c.fillStyle=k%3?'rgba(150,222,246,.09)':'rgba(16,48,112,.14)';c.beginPath();c.ellipse(L[0]+rnd(-L[2],L[2]),L[1]+rnd(-L[3],L[3]),rnd(.5,2.6),rnd(.2,.8),rnd(-.3,.3),0,TAU);c.fill();}
    // Reflexos compridos, sempre na mesma direção, dão o brilho de espelho.
    for(let k=0;k<16;k++){const x=L[0]+rnd(-L[2],L[2]),z=L[1]+rnd(-L[3],L[3]),w=rnd(.1,.4),l=rnd(1,2.6);c.fillStyle='rgba(214,246,255,.1)';c.beginPath();c.moveTo(x,z);c.lineTo(x+w,z);c.lineTo(x+w-l*.5,z+l);c.lineTo(x-l*.5,z+l);c.fill();}
    for(const [v,k] of rachas)for(const [w,cor] of [[.34,'rgba(90,226,255,'+.16*k+')'],[.13,'rgba(150,240,255,'+.42*k+')'],[.045,'rgba(236,254,255,'+.95*k+')']]){c.lineWidth=w;c.strokeStyle=cor;traca(c,v);c.stroke();}
    c.restore();
    for(let k=0;k<130;k++){const a=rnd(0,TAU),r=gelRaio(L,a)*rnd(.95,1.05);c.fillStyle=k%2?'rgba(240,246,255,.5)':'rgba(206,226,255,.35)';c.beginPath();c.ellipse(L[0]+L[2]*r*Math.cos(a),L[1]+L[3]*r*Math.sin(a),rnd(.15,.7),rnd(.06,.22),rnd(-.4,.4),0,TAU);c.fill();}
  });
}
const GEL_BAU={x:9.9,z:-1.5},GEL_CHAVE={x:-3.6,z:1.4};
function gelLago(R){
  const {M}=gelBase(R,4,{gelo:.2});
  gelLamina(R,4,[[[-7.6,-1],[-2.6,-.6]],[[-2.6,-.6],[.9,2]],[[.9,2],[-.3,6.4]],[[.9,2],[5.4,.6]],[[5.4,.6],[10.4,1.8]],[[-2.6,-.6],[-1.2,-5.6]],[[5.4,.6],[7.4,-4]],[[-2.6,-.6],[-5.4,3.8]],[[.9,2],[3.8,5.8]]]);
  M.por('ilha',4.3,-.05,-2.4,.1,1);for(const [x,z,r] of [[4.3,-2.5,1.7],[5.6,-2.1,1],[3,-2.1,1],[4.4,-1.6,.9]])R.obs(x,z,r);R.sombra(4.3,-2,2.9,1.7,.42);
  M.por('arbusto',3.4,.6,-1.6,1,.8);M.por('arbusto',5.4,.5,-1.7,2,.7);
  for(const [x,z,ry,k] of [[-4.6,-4.1,.1,1.25],[-6.6,-2.6,.4,.8],[-4.4,2,.2,.75]])M.por('placa_neve',x,-.06,z,ry,k);
  M.por('barco',5.9,-.12,3.4,.42,1.35);for(const u of [-1.7,-.6,.6,1.7])R.obs(5.9+u*.91,3.4-u*.41,.85);R.sombra(5.9,3.5,2.7,1.3,.45);
  M.por('estaca',9.7,0,2.6,0,1.1);R.obs(9.7,2.6,.35);M.por('rolo_corda',8.9,.02,4,0,1.1);
  gelCordas(R,[[8.35,.95,2.4],[9.7,.95,2.6]]);
  for(const [nome,x,z,ry,k] of [['cristal_grande',-8,-6.6,.3,.72],['cristal_grande',7.4,-7.2,-.3,.8],['cristal_grande',12.9,-1.6,-.6,.85],['cristalB',-9.8,-4.9,.6,1.1],['cristalB',10.3,-5.4,1,1.2]]){M.por(nome,x,-.1,z,ry,k);gelObs(R,x,z,nome==='cristalB'?.7:1.25,1.4);}
  for(const [x,z,ry,k] of [[-8.6,4.3,.2,1],[-6.9,5.9,-.1,.85]]){M.por('pinheiro_vento',x,0,z,ry,k);gelObs(R,x,z,.55,1.8);}
  for(const [x,z,k] of [[-9.4,2.6,1.1],[9.3,5.4,1.1],[-2.4,-6.7,1]])M.por('arbusto',x,0,z,x,k);
  M.por('cristalA',1.6,-1.5,8.7,.3,.9);
  const bau=pedraJoint(R.g,GEL_BAU.x,0,GEL_BAU.z);bau.rotation.y=-.7;part(bau,G('sal-bau',()=>{const E=pedraEscultor();PM.bau(E,true);return E.finish();}),pedraBase.peca).scale.setScalar(1.05);
  R.obs(GEL_BAU.x,GEL_BAU.z,.9);R.sombra(GEL_BAU.x,GEL_BAU.z,1.4,1);
  const b=R.halo(GEL_BAU.x,.95,GEL_BAU.z+.3,2.6,0xffa030,.25);R.fala(()=>{b.k=X.bauEsg?0:X.cleared.has(4)?.5:.2;});
  R.luz(1,2.4,.5,12,0x62d4ff);M.fecha();
}
// Corda frouxa entre pontos [x, y, z], com um material só.
function gelCordas(R,...linhas){
  const mat=pedraFixo('gel-corda',()=>new THREE.MeshLambertMaterial({color:0xa98858}));
  for(const v of linhas)for(let i=1;i<v.length;i++){
    const a=new THREE.Vector3(...v[i-1]),b=new THREE.Vector3(...v[i]),m=a.clone().lerp(b,.5);m.y-=.28*a.distanceTo(b)/1.8;
    const t=part(R.g,new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,m,b),8,.045,5),mat);t.userData.unica=true;t.castShadow=false;
  }
}
// Placas de ardósia: chão firme nos quatro cantos da arena. Na segunda fase do Skarn elas não quebram.
const GEL_ARDOSIA=[[-10.6,-4.2,2.9,1.7],[10.6,-4.2,2.9,1.7],[-12,1.9,2.5,1.9],[12,1.9,2.5,1.9]];
function gelCoroa(R){
  const {M}=gelBase(R,5,{gelo:.55,mata:.03,pula:q=>q.z<-5&&Math.abs(q.x+1.4)<3.4}),{rnd}=R;
  gelLamina(R,5,[[[-10,-1.6],[-5.6,.4]],[[-5.6,.4],[-6.6,-5]],[[-5.6,.4],[-2.4,3.2]],[[-2.4,3.2],[-5.2,5]],[[-2.4,3.2],[2.6,2.6]],[[2.6,2.6],[6.2,3.4]],[[6.2,3.4],[10,2.4]],[[2.6,2.6],[3,5.6]],[[2.4,-3],[7,-1.6]],[[7,-1.6],[10.4,-.6]],[[2.4,-3],[-2.4,-4]],[[2.4,-3],[4.6,-6]],[[7,-1.6],[6.2,3.4]],[[-5.6,.4],[-2.4,-4]]]);
  R.pinta(c=>{
    for(const [x,z,rx,rz] of GEL_ARDOSIA){
      const v=Array.from({length:11},(_,i)=>{const a=TAU*i/11,k=rnd(.86,1.08);return [x+rx*k*Math.cos(a),z+rz*k*Math.sin(a)];}),f=(d,cor)=>{c.beginPath();v.forEach(([a,b],i)=>i?c.lineTo(a,b+d):c.moveTo(a,b+d));c.closePath();c.fillStyle=cor;c.fill();};
      f(.5,'rgba(18,30,76,.45)');f(.3,'#39405f');f(0,'#6b7090');c.save();c.clip();
      c.lineWidth=.07;for(let k=0;k<4;k++){const a=TAU*k/4+rnd(-.4,.4),l=rx*1.2;c.strokeStyle='rgba(38,42,72,.65)';c.beginPath();c.moveTo(x+rnd(-.5,.5),z+rnd(-.4,.4));c.lineTo(x+Math.cos(a)*l*.5+rnd(-.3,.3),z+Math.sin(a)*l*.4);c.lineTo(x+Math.cos(a+.3)*l,z+Math.sin(a+.3)*l);c.stroke();}
      for(let k=0;k<26;k++){c.fillStyle=k%2?'rgba(150,158,192,.16)':'rgba(40,44,78,.16)';c.beginPath();c.ellipse(x+rnd(-rx,rx),z+rnd(-rz,rz),rnd(.2,.9),rnd(.1,.4),0,0,TAU);c.fill();}
      c.restore();for(let k=0;k<9;k++){const [a,b]=v[Math.floor(rnd(0,11))];if(Math.hypot(a/15,b/8)<Math.hypot(x/15,z/8))continue;c.fillStyle='rgba(222,230,255,.75)';c.beginPath();c.ellipse(a,b,rnd(.4,1),rnd(.15,.35),rnd(-.4,.4),0,TAU);c.fill();}
    }
  });
  // O antigo guardião, com a última chama nas mãos.
  M.por('guardiao',-1.4,-.05,-8,0,1.05);for(const x of [-3.9,-2.7,-1.4,-.1,1.1])gelObs(R,x,-7.9,1.15,1.3);
  R.chama(-1.4,2.15,-7.15,.55,0);R.halo(-1.4,2.4,-7,3,0xff9a3c,.45);R.luz(-1.4,2.2,-6,24,0xffa04a,true);
  for(const [x,k] of [[-2.3,.4],[-1.4,.55],[-.6,.42]])R.chama(x,.1,-6.75,k,0);
  R.pinta(c=>{const q=c.createRadialGradient(-1.4,-6.4,.2,-1.4,-6,3.6);q.addColorStop(0,'rgba(255,176,96,.55)');q.addColorStop(1,'rgba(255,150,90,0)');c.fillStyle=q;c.fillRect(-6,-10,9,9);});
  M.por('arco',-7.6,-.1,-7.8,.2,1.15);for(const x of [-8.9,-6.3])gelObs(R,x,-7.6,.7);M.por('porta_ruina',10.2,-.1,-7.3,-.3,1.1);gelObs(R,10.2,-7.2,1.5,1.2);M.por('coluna',12.2,-.2,-6.4,-.2,.95);gelObs(R,12.2,-6.4,.7);
  for(const [x,z,ry,k] of [[-5.3,-7.2,.05,.9],[13.4,-4.6,-.15,.9]]){M.por('bandeira',x,0,z,ry,k);R.obs(x,z,.45);}
  for(const [x,z,ry,k] of [[-14.6,-2,.7,.9],[-13.2,-5.4,.5,.8],[14.6,-1.6,-.7,.9],[-15.2,1.2,.9,.8],[15.2,1.6,-.9,.85],[3.6,-8.4,-.1,.55]])M.por('cristal_grande',x,-.2,z,ry,k);
  for(const s of [-1,1]){
    gelFogueira(R,s*5.6,5.9,.62);M.por('picareta',s*12.4,0,5.2,s>0?.4:2.6,1.1);M.por('rolo_corda',s*12.9,.03,4.7,0,1);
    // Estacas com corda dos dois lados da trilha que sobe.
    for(const u of [-1,1]){const v=[[s*9+u*2.35,6.3],[s*9+u*2.35,8.2],[s*9+u*2.35,10.1]];for(const [x,z] of v)M.por('estaca',x,-.05,z,x,1);R.obs(v[0][0],6.3,.4);gelCordas(R,v.map(([x,z])=>[x,.86,z]));}
  }
  for(const u of [-1,1]){const v=[[6+u*2.4,-7.5],[6+u*2.4,-9.4],[6+u*2.4,-11.3]];for(const [x,z] of v)M.por('estaca',x,-.05,z,x,1);R.obs(v[0][0],-7.5,.4);gelCordas(R,v.map(([x,z])=>[x,.86,z]));}
  for(const [x,z,ry,k] of [[-11.2,-7.2,.1,1],[2.9,-7.6,-.1,.85],[14.2,-6.6,-.2,1]])M.por('pinheiro_vento',x,0,z,ry,k);
  M.por('cristalA',-3.4,-.3,7.6,.3,.9);M.por('cristalA',3.2,-.3,7.6,1.3,1);M.por('gelo_parede',0,-.4,8.8,0,1.1);
  R.luz(0,3,1,16,0x62d4ff);M.fecha();
}
const GEL_ROTEIRO=[
  [[['lobo',-3.6,-3],['lobo',4.2,-3]]],
  [[['lobo',8.6,-2.7],['lobo',-6.5,-3.4]],[['lobo',8.6,-2.7],['espirito',7,-1.8],['lobo',-7.5,3.3]]],
  [],
  [[['estilhaco',2,3.6],['estilhaco',8.4,.4],['lobo',.5,-4.6]],[['yeti',7.6,2.2],['estilhaco',-1,-5]]],
  [[['espirito',7.6,-4.6],['lobo',-6.2,-3.4],['lobo',-5.6,3.4]],[['espirito',-4,-4.6],['estilhaco',7.8,.4],['estilhaco',1.4,-5],['lobo',9,1.2]]],
  // Uma onda curta com a sombra rondando sob o gelo, e então ele.
  [[['lobo',-8,-3],['lobo',8,-3],['espirito',3,-5]],[['skarn',0,-1.4]]]
];
// No Difícil cada onda ganha um inimigo leve, neste ponto.
const GEL_REFORCO=[[7.4,2.6],[4.5,-4.6],[0,3],[-1.6,-3.6],[-4.6,.4],[0,-3.6]];
const GEL_PREMIO=[15,25,0,30,30,100];
PEDRA_REGIOES.geleira=[
  GEL_NOMES,GEL_ROTEIRO,[gelAcampamento,gelEncosta,gelRefugio,gelCemiterio,gelLago,gelCoroa],
  GEL_NOMES.map(()=>[0xc6d4ff,0x34487e,1.15,0xf0f0ff,1.9,0x040c1e]),
  GEL_NOMES.map(()=>({vento:.34,agua:0,tocha:.08,fundo:.3,ev:[]})),
  GEL_NOMES.map(()=>'ponte')
];
// O gelo usa o mesmo escorregão da campanha antiga, com freio extra ao soltar o comando.
function gelEscorrega(p,noGelo,dt){
  if(!noGelo){p.gelV=0;return;}
  p.iceT=.1;const v=p.iv.length();if(v<(p.gelV||0)-1e-4)p.iv.multiplyScalar(Math.exp(-2*dt));p.gelV=p.iv.length();
}
function gelTick(dt){
  const i=X.room,fim=i===ESG_FIM;
  for(const p of players){pedraSegura(p);p.speedMul=1;gelEscorrega(p,gelNoGelo(i,p.pos.x,p.pos.z),dt);}for(const e of enemies)if(!e.dead&&!e.sob)pedraSegura(e);
  if(fim&&!X.cleared.has(i))skRonda();
  if(fim&&X.boss?.fendas)for(const p of players)skCaiNaFenda(p,dt);
  if(i===3&&X.cleared.has(3)&&!X.key&&players.some(p=>!p.dead&&d2(p.pos,GEL_CHAVE)<2.2)){X.key=true;pedraSom('chaves');pedraAviso('Chave da Coroa','A passagem para a Coroa de Gelo abriu');}
  if(X.cleared.has(i)||enemies.length||(X.wait-=dt)>0)return;
  const leva=GEL_ROTEIRO[i][X.wave++];
  if(leva){
    if(X.wave>1)for(const p of players)if(!p.dead&&p.hp<p.maxHp){const cura=Math.min(pedraNivel().cura,p.maxHp-p.hp);p.hp+=cura;floatText(p.pos.x,2.7,p.pos.z,'+'+Math.ceil(cura),'#9dffc8');}
    if(leva.some(([t])=>t==='lobo'))pedraSom('lobo-uiva',{x:0,z:-9});
    const chefe=leva[0][0]==='skarn',lista=leva.slice();if(pedraNivel().extra&&!chefe)lista.push([X.wave%2?'estilhaco':'lobo',...GEL_REFORCO[i]]);
    lista.forEach(([tipo,x,z],j)=>{const e=spawnEnemy(tipo,x,z);e.atk+=.3*j;emit(x,.3,z,0xe8f3ff,16,{speed:2.4,up:3,life:.6,size:.34,grav:-8});});
    if(chefe){X.boss=enemies.at(-1);banner('Skarn','O Senhor do Gelo');}else pedraCompanhia(['lobo','estilhaco']);
    X.wait=1.2;return;
  }
  X.cleared.add(i);S.rooms=X.cleared.size;S.gold+=GEL_PREMIO[i];jorSalaVencida(i);
  for(const p of players)if(p.dead)revive(p,.35);
  if(GEL_ROTEIRO[i].length){pedraCura(pedraNivel().cura);banner(GEL_NOMES[i]+(fim?' vencida':' livre'),'+'+GEL_PREMIO[i]+' ouro');pedraSom(fim?'vitoria':'grade',{x:0,z:0,vol:.6});}
}
const gelAcoes=()=>{
  const lista=[],i=X.room;if(!X.cleared.has(i))return lista;
  if(i===1&&!X.fresta&&pedraPertoDe({x:-12,z:-1.5},3))lista.push({key:'H',label:'Abrir a fenda na neve',run(){X.fresta=true;if(CT.ligado)ctRemonta(1);else{pedraDecor(1);X.livre=pedraAlcance(players.find(p=>!p.dead));}shake(.3);pedraAviso('Passagem secreta','Um atalho até o Cemitério dos Mamutes');}});
  if(i===4&&!X.bauEsg&&pedraPertoDe(GEL_BAU,2.6))lista.push({key:'T',label:'Abrir o baú',run(){
    X.bauEsg=true;pedraOuro(60,GEL_BAU.x-.6,GEL_BAU.z+1);for(const p of players)if(!p.dead)p.hp=p.maxHp;pedraSom('moeda');pedraAviso('Provisões do barco','60 de ouro e vida cheia');
  }});
  return lista;
};
const gelMapa=()=>'<b>Geleira</b> '+S.rooms+' de 6'+salMapa()+'<span>Ouro '+S.gold+(X.key?' · Chave da Coroa':'')+'</span>';
if(gelNova&&new URLSearchParams(location.search).has('geleira'))pedraRegiao('geleira');
// Entrada direta: a Coroa de Gelo com o que um grupo traz de quem veio andando desde a prisão.
// São os lendários do caminho e o do Mercado, uma têmpera em cada arma e os 20 de vida de um dos segredos. A onda antes do chefe fica de fora.
function gelLutaSkarn(){
  Object.assign(X,{percorridas:16,cleared:new Set([0,1,2,3,4]),seen:new Set([0,1,2,3,4]),relics:new Set([0,1,3,4]),key:true,vida:20,tempera:1});
  S.rooms=X.cleared.size;S.gold=60;
  for(const p of players){p.maxHp+=20;p.hp=p.maxHp;p.mana=100;p.pd.tempera=Object.fromEntries(pedraTypes.map(t=>[t,1]));}
  pedraEnter(5);X.wave=1;X.wait=2.5;
}
