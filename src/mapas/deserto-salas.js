// O Templo no Deserto: quarto mapa, pelas imagens planta-do-deserto-v1, outras-salas-deserto-v1 e santuario-de-sekhet-antes e depois.
// Usa o motor de região dos Esgotos, como a Geleira: esgotos fica verdadeiro e deserto diz qual região é. Peças em cenario/deserto.glb.
const desGlb=desNova?await loadPreviewModel('__DESERTO__'):null;
const DES_NOMES=['Vale das Dunas','Mar de Dunas','Pórtico do Sol','Galeria das Lanças','Câmara dos Sarcófagos','Santuário de Sekhet'];
const DES_FRASES=['O vento apagou as pegadas','A areia engole quem para','A água ainda é fresca aqui','Escute o piso antes de pisar','Nem todos estão vazios','O faraó dorme no trono'];
// Contorno: x, z, raio em x, raio em z e o quanto o canto é quadrado.
const DES_FORMAS=[
  [[0,.8,10.6,6.7,2.3],[0,-5.6,2.9,4.2]],
  [[0,0,13.6,7.4,2.6],[-4,-1.4,10,6.8,2.4],[0,-7.6,2.8,2.4,4],[0,7.8,2.8,2.4,4]],
  [[0,-.6,10,7.4,2.3],[-9.6,1,4.4,2.7,4],[9.6,1,4.4,2.7,4],[0,7,2.8,2.7,4]],
  [[0,.4,8.8,8,3.4],[9.6,.5,3.6,2.7,4],[0,-7.6,2.8,2.4,4]],
  [[0,0,10,7.8,3],[-9.6,.6,3.8,2.7,4],[0,-7.6,2.8,2.4,4],[0,7.4,1.7,2.4,4]],
  [[0,-.8,15,8,2.7],[-9,7,2.8,3,4],[9,7,2.8,3,4],[6,-8,2.6,2,4]]
];
const DES_PASSAGENS=[
  [[1,0,-9.2,'norte']],
  [[0,0,9.6,'sul'],[2,0,-9.6,'norte'],[4,13.4,-1.2,'leste',true]],
  [[1,0,9.6,'sul'],[3,-13.6,1,'oeste'],[4,13.6,1,'leste']],
  [[2,12.8,.5,'leste'],[5,0,-9.6,'norte']],
  [[2,-13,.6,'oeste'],[5,0,-9.6,'norte'],[1,0,9.4,'sul',true]],
  [[3,-9,9.6,'sul'],[4,9,9.6,'sul'],[-1,6,-9.6,'norte']]
];
// Aqui o segredo liga o Mar de Dunas à Câmara dos Sarcófagos.
const desDestinos=i=>[...ESG_CAMINHOS[i],...(X.fresta&&i===1?[4]:X.fresta&&i===4?[1]:[])];
const DES_ESCADA={x:11.6,z:-1.2},DES_BAU={x:6.9,z:4.1},DES_CHAVE={x:0,z:2.4};
// Areia movediça: x, z e raio. Puxa para o meio e, no meio, machuca.
const DES_POCOS={1:[[-3.6,-3.5,1.9],[4.6,-1.7,2],[-.9,3.1,1.8]],5:[[-12,-4.3,1.75],[12,-4.3,1.75]]};
// Placas de lanças: x, z e o grupo. Cada grupo sobe junto.
const DES_PLACAS={3:[[-3.1,-3.7,0],[3.1,-3.7,1],[-3.4,-.1,1],[3.4,-.1,0],[-3.7,3.6,0],[3.7,3.6,1]],5:[[-7.9,.3,0],[7.9,.3,1]]};
const DES_COLUNAS=[[-8.6,-4.4],[8.6,-4.4],[-10.4,4],[10.4,4]];
const desPocos=()=>X.room===5&&!X.santuario?.poco?[]:DES_POCOS[X.room]||[];
const desPoe=(R,nome,lugares,op)=>cisPoe(R,nome,lugares,{...op,de:desGlb});
function desMonte(R){
  const m={};
  return {por:(nome,x,y,z,ry=0,k=1)=>(m[nome]||=[]).push([x,y,z,ry,k]),fecha(){for(const n in m)desPoe(R,n,m[n]);}};
}
const desAreia=()=>pedraFixo('des-areia',()=>new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:canvasTex(256,256,c=>{
  c.fillStyle='#b98a5e';c.fillRect(0,0,256,256);
  for(let i=0;i<120;i++){c.fillStyle=['#d0a06ca0','#a5764f70','#dcae7890'][i%3];c.beginPath();c.ellipse(sr(0,256),sr(0,256),sr(10,44),sr(2,7),sr(-.3,.3),0,TAU);c.fill();}
})}));
// Lajes grandes, irregulares e gastas. dentro diz onde a laje aparece; fora dela fica a areia.
function desLajes(c,rnd,dentro,tons){
  for(let j=0,z=-10.4;z<10.4;j++){
    const h=rnd(.85,1.25);
    for(let x=-16.5+rnd(0,1.4);x<16.5;){
      const w=rnd(1.1,2.5),cx=x+w/2,cz=z+h/2,k=dentro(cx,cz);
      if(k>0){
        const e=.035,v=[[x+e,z+e+rnd(0,.05)],[x+w-e,z+e+rnd(0,.05)],[x+w-e-rnd(0,.05),z+h-e],[x+e+rnd(0,.05),z+h-e]];
        c.globalAlpha=Math.min(1,k);c.beginPath();v.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=tons[Math.floor(rnd(0,tons.length))];c.fill();
        c.strokeStyle='rgba(62,34,48,.62)';c.lineWidth=.06;c.stroke();
        c.strokeStyle='rgba(255,214,166,.2)';c.lineWidth=.045;c.beginPath();c.moveTo(v[3][0]+.03,v[3][1]-.05);c.lineTo(v[0][0]+.03,v[0][1]+.05);c.lineTo(v[1][0]-.05,v[1][1]+.05);c.stroke();
        for(let i=0;i<5;i++){c.fillStyle=i%2?'rgba(214,150,112,.12)':'rgba(48,26,44,.12)';c.beginPath();c.ellipse(rnd(x+.2,x+w-.2),rnd(z+.15,z+h-.15),rnd(.1,.5),rnd(.05,.22),rnd(-.4,.4),0,TAU);c.fill();}
        if(rnd()<.2){c.strokeStyle='rgba(50,28,42,.5)';c.lineWidth=.035;c.beginPath();c.moveTo(x+rnd(.1,w*.4),z+e);c.lineTo(cx+rnd(-.2,.2),cz);c.lineTo(x+rnd(w*.5,w),z+h-e);c.stroke();}
        c.globalAlpha=1;
      }
      x+=w;
    }
    z+=h;
  }
}
function desPiso(R,pts,portas,{laje,trilha}){
  const {rnd}=R;
  R.pinta(c=>{
    c.fillStyle=laje?'#a87c5c':'#bd8c5e';c.fillRect(-16,-10,32,20);c.lineJoin=c.lineCap='round';
    // Ondas do vento na areia: faixa clara em cima, sombra embaixo.
    for(let i=0;i<(laje?70:230);i++){
      const x=rnd(-16,16),z=rnd(-10,10),l=rnd(1,3.6),q=rnd(.1,.42);
      for(const [d,cor] of [[0,'rgba(232,184,124,.3)'],[.09,'rgba(118,68,66,.2)']]){c.strokeStyle=cor;c.lineWidth=rnd(.05,.13);c.beginPath();c.moveTo(x-l/2,z+d+q*.5);c.quadraticCurveTo(x,z+d-q,x+l/2,z+d+q*.3);c.stroke();}
    }
    for(let i=0;i<60;i++){const x=rnd(-15,15),z=rnd(-10,10),r=rnd(.6,2);c.fillStyle=i%2?'rgba(236,190,130,.13)':'rgba(120,66,74,.1)';c.beginPath();c.ellipse(x,z,r,r*.42,rnd(-.3,.3),0,TAU);c.fill();}
    if(laje)desLajes(c,rnd,(x,z)=>salDentroDe(pts,x*1.05,z*1.06)?1:rnd()<.45?.6:0,['#8d6458','#875e54','#936a5c','#7f584f','#996f5e']);
    else if(trilha)desLajes(c,rnd,(x,z)=>{const d=trilha(x,z);return d<1.5?1:d<2.7&&rnd()<.4?.75:0;},['#a07465','#986c5e','#a87c6a','#93685c']);
    // Areia que o vento juntou na beira.
    for(const [w,a] of laje?[[3,.1],[1.9,.16],[1,.3]]:[[4,.08],[2.4,.13],[1.1,.22]]){c.strokeStyle='rgba(214,160,100,'+a+')';c.lineWidth=w;c.beginPath();pts.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.closePath();c.stroke();}
    for(let i=0;i<460;i++){const [x,z]=pts[Math.floor(rnd(0,pts.length))],k=1-rnd()**2*.2;c.fillStyle=i%2?'rgba(222,170,108,.4)':'rgba(116,66,66,.18)';c.beginPath();c.ellipse(x*k,z*k,rnd(.15,1),rnd(.06,.28),rnd(-.5,.5),0,TAU);c.fill();}
    // Sombra comprida do fim da tarde, da esquerda do fundo para a direita da frente.
    const q=c.createLinearGradient(-15,-10,10,10);q.addColorStop(0,'rgba(74,38,84,.2)');q.addColorStop(.5,'rgba(120,60,80,0)');q.addColorStop(1,'rgba(255,190,110,.1)');c.fillStyle=q;c.fillRect(-16,-10,32,20);
  });
}
// Paisagem em volta: um só tapete de dunas, mais baixo que o piso, com ruínas repetidas. Escurece com a distância e não faz sombra.
const desRuido=(x,z)=>{
  const a=x*.62+z*.35+1.3*Math.sin(z*.23+x*.05),b=x*.27-z*.71+1.7*Math.sin(x*.19);
  // Crista fina de um lado e costas longas do outro, como duna de vento.
  const crista=t=>{const f=t/TAU-Math.floor(t/TAU);return f<.72?(f/.72)**1.6:1-((f-.72)/.28)**.8;};
  return crista(a)*1.15+crista(b*.8+2)*.75;
};
// O quanto um ponto está fora da sala e dos caminhos. Negativo é dentro.
function desFora(pts,portas,x,z){
  let d=1e9;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[j],[c,e]=pts[i],l=(c-a)**2+(e-b)**2||1,t=clamp(((x-a)*(c-a)+(z-b)*(e-b))/l,0,1);d=Math.min(d,Math.hypot(x-a-(c-a)*t,z-b-(e-b)*t));}
  if(salDentroDe(pts,x,z))d=-d;
  for(const [,a,b,lado,segredo] of portas){const [ux,uz]=GEL_LADO[lado],t=clamp((x-a)*ux+(z-b)*uz,-1,6.5);d=Math.min(d,Math.hypot(x-a-ux*t,z-b-uz*t)-(segredo?1.6:2.7));}
  return d;
}
function desPaisagem(R,i,pts,portas,M){
  const X0=-37,Z0=-31,W=74,H=54,nx=92,nz=68,pos=[],cor=[],idx=[],c=new THREE.Color(),claro=new THREE.Color(0xb07c5a),escuro=new THREE.Color(0x5b3a4c),longe=new THREE.Color(i>2?0x211631:0x35203c);
  const alto=(x,z)=>{const d=desFora(pts,portas,x,z),k=THREE.MathUtils.smoothstep(d,.4,6.5);return d<.2?-1.5:-1.05+k*(desRuido(x+i*17,z+i*9)*1.35-(z>4?.13*(z-4):0)+(z<-9?.09*(-9-z):0));};
  for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){
    const x=X0+a*W/nx,z=Z0+b*H/nz,y=alto(x,z),d=Math.max(0,desFora(pts,portas,x,z)),k=THREE.MathUtils.smoothstep((y-alto(x+.6,z+.3))*2+.45,0,1);
    pos.push(x,y,z);c.copy(escuro).lerp(claro,k).multiplyScalar(.55+.45*THREE.MathUtils.smoothstep(d,.2,2.4)).lerp(longe,THREE.MathUtils.smoothstep(d,1.2,13)*.9);cor.push(c.r,c.g,c.b);
    if(a<nx&&b<nz){const q=b*(nx+1)+a;idx.push(q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));g.setIndex(idx);g.computeVertexNormals();
  // O fundo ocupa quase a tela toda. A luz do céu e do sol já fica pintada nele, para a placa de vídeo não refazer a conta das tochas em cada ponto.
  const [ceu,terra,forca,solCor,solForca]=PEDRA_REGIOES.deserto[3][i],hc=new THREE.Color(ceu),hg=new THREE.Color(terra),sc=new THREE.Color(solCor),nor=g.attributes.normal,sl=new THREE.Vector3(8,22,10).normalize();
  for(let q=0;q<nor.count;q++){const h=.5+.5*nor.getY(q),l=Math.max(0,nor.getX(q)*sl.x+nor.getY(q)*sl.y+nor.getZ(q)*sl.z)*solForca;['r','g','b'].forEach((e,k)=>{cor[q*3+k]*=((hg[e]+(hc[e]-hg[e])*h)*forca+sc[e]*l)/Math.PI;});}
  g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));
  const m=part(R.g,g,pedraFixo('des-longe',()=>new THREE.MeshBasicMaterial({vertexColors:true})));m.userData.unica=true;m.castShadow=m.receiveShadow=false;
  // Ruínas e rochas meio soterradas, com as peças que a sala já usa.
  const {rnd}=R,feitas=[],lotes={},M2={por:(n,x,y,z,ry,k)=>(lotes[n]||=[]).push([x,y,z,ry,k])};for(let t=0;t<260&&feitas.length<26;t++){
    const x=rnd(-27,27),z=rnd(-24,17),d=desFora(pts,portas,x,z);if(d<3.4||d>15||feitas.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.6))continue;feitas.push([x,z]);
    const q=rnd(),frente=z>4,y=alto(x,z);
    if(q<.5)M2.por(q<.25?'rochaA':'beiraA',x,y-.35,z,rnd(0,6),frente?rnd(.6,.9):rnd(.8,1.7));
    else if(q<.68)M2.por(frente?'coluna_toco':'coluna_media',x,y-(frente?.2:rnd(.4,1.5)),z,rnd(0,6),1);
    else if(q<.84)M2.por('muro_baixo',x,y-.2,z,rnd(0,6),1.1);
    else M2.por('pedrinhas',x,y,z,rnd(0,6),1.4);
  }
  for(const n in lotes)desPoe(R,n,lotes[n],{tom:0x86688a});
}
const desAlto=(x,z)=>clamp((3-z)/11,0,1);
function desBase(R,i,{muro=false,laje=false,trilha,pula,paineis=[]}={}){
  const pts=salCurva(DES_FORMAS[i]),portas=DES_PASSAGENS[i],{rnd}=R,M=desMonte(R);
  R.tinta=0xffc79a;R.piso=ctPiso('des-piso',()=>{const m=pedraBase.piso.clone();m.color.set(0xf2e6da);m.bumpScale=.03;return m;});
  R.contorno([[0,-10],[16,-10],[16,10],[0,10]],{paredes:false,escada:false,mascara:(x,z)=>salDentroDe(pts,x,z)});
  R.volta=pts;R.pisoPts=pts.map(([x,z])=>{const l=Math.hypot(x,z);return [x+x/l*.8,z+z/l*.8];});
  const T=salTrilho(pts),vao=(x,z,folga)=>portas.some(([,a,b,lado,segredo])=>{const [ux,uz]=GEL_LADO[lado],l=(segredo?1:CT.montando?2.3:1.9)+folga,dx=x-a,dz=z-b;return Math.abs(dx*uz-dz*ux)<l&&dx*ux+dz*uz>-2.2;});
  let conta=0;
  for(let s=0;s<T.total;){
    const q=T.corda(s,muro?1.65:1.2),frente=q.z>4.2&&q.nz>-.2,fundo=desAlto(q.x,q.z),k=muro?1:frente?rnd(.6,1.1):rnd(.7,.95)+.35*fundo;s+=muro?1.62:(frente?1.7:1.6)*k;
    if(vao(q.x,q.z,muro?.8:.75)||pula?.(q))continue;
    const ry=Math.atan2(-q.nx,-q.nz);
    if(muro&&!frente){
      const nome=fundo<.3?'muroA':paineis.length&&conta++%2?paineis[(conta>>1)%paineis.length]:fundo<.65?'muroB':'muroC';
      M.por(nome,q.x+q.nx*.55,-.05,q.z+q.nz*.55,ry,1);
      if(rnd()<.35)M.por(rnd()<.5?'duna_baixa':'duna',q.x-q.nx*.1,-.05,q.z-q.nz*.1,ry,rnd(.5,.75));
      if(rnd()<.25)M.por('pedrinhas',q.x-q.nx*.3,0,q.z-q.nz*.3,rnd(0,6),rnd(.7,1.1));
      if(Math.abs(q.nx)>.35)M.por('beiraA',q.x+q.nx*1.9,-.7,q.z+q.nz*1.9,rnd(0,6),1);
      continue;
    }
    if(muro){M.por('muro_baixo',q.x+q.nx*.5,0,q.z+q.nz*.5,ry,1);if(rnd()<.3)M.por('beiraB',q.x+q.nx*1.3,-.6,q.z+q.nz*1.3,rnd(0,6),.8);continue;}
    const x=q.x+q.nx*(frente?.75:.95*k),z=q.z+q.nz*(frente?.75:.95*k);
    M.por(frente?(rnd()<.5?'beiraA':'beiraB'):fundo>.6?['rochaA','rochaB','rochaD'][Math.floor(rnd(0,3))]:rnd()<.55?'rochaC':'rochaA',x,frente?rnd(-.4,-.05):-.15,z,rnd(-.5,.5)+(frente?0:ry*.6),k);
    if(!frente&&Math.abs(q.nx)>.35)M.por('beiraA',q.x+q.nx*2,-.7,q.z+q.nz*2,rnd(0,6),1.05);
    if(!frente&&rnd()<.45)M.por(rnd()<.5?'duna':'duna_baixa',q.x-q.nx*.1,-.06,q.z-q.nz*.1,ry,rnd(.6,1));
  }
  for(const [dest,a,b,lado,segredo] of portas){
    if(CT.montando&&dest>=0){
      if(segredo){const [ux,uz]=GEL_LADO[lado],x=a-ux*1.2,z=b-uz*1.2,m=desPoe(R,'areia_monte',[[x,-.05,z,ux?.5:0,1]]);R.fala(()=>{m.visible=!X.fresta;});for(const k of [-.9,0,.9])R.obs(x+uz*k,z+ux*k,1.1);for(const o of obstacles.slice(-3))o.se=()=>!X.fresta;}
      continue;
    }
    const [ux,uz]=GEL_LADO[lado],l=segredo?1:2.15,L=5.5,g=new THREE.PlaneGeometry(1,1,1,8);
    const p=g.attributes.position,cor=[];for(let k=0;k<p.count;k++){const v=(.5-p.getY(k))*L-.8,u=p.getX(k)*2*l,y=lado==='sul'?-.05*Math.max(0,v)**1.6:.02*Math.max(0,v)**1.7;p.setXYZ(k,a+ux*v+uz*u,-.02+y,b+uz*v-ux*u);cor.push(...Array(3).fill(clamp(1.1-Math.max(0,v)*.2,.05,1)));}
    g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));g.computeVertexNormals();
    const u=g.attributes.uv;for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/5,p.getZ(k)/5);
    const m=part(R.g,g,desAreia());m.userData.unica=true;m.castShadow=false;m.receiveShadow=true;
    for(const s of [-1,1])for(let k=0;k<3;k++){const v=.2+k*1.35,e=l+.75,sul=lado==='sul';M.por(sul?'beiraB':muro?'muroA':k?'rochaC':'rochaA',a+ux*v+uz*s*e,sul?-.35-.35*k:-.2,b+uz*v-ux*s*e,muro&&!sul?ux?0:1.571:rnd(0,6),sul?.8:muro?.8:.62);}
    const q={x:a,z:b,nx:ux,nz:uz,ry:Math.atan2(-ux,-uz),toca:true,segredo:!!segredo};salPorta(R,lado==='sul'?{...q,sul:true}:q,dest);
    // A escada secreta começa soterrada. Só abre pelo Mar de Dunas.
    if(segredo&&!X.fresta){M.por('areia_monte',a-ux*1.2,-.05,b-uz*1.2,ux?.5:0,1);R.obs(a-ux*1.2,b-uz*1.2,1.2);}
    if(lado==='sul'){const f=R.portasFixas.at(-1);f.x=a;f.z=b-1.4;}
  }
  if(!CT.montando)desPaisagem(R,i,pts,portas,M);
  desPiso(R,pts,portas,{laje,trilha});
  // Poeira dourada que cruza a sala com o vento.
  R.fala(dt=>{if(Math.random()<dt*(muro?6:15))emit(rand(-16,12),rand(.3,3),rand(-9,9),0xf0c088,1,{speed:muro?.3:1.3,up:.1,life:2.6,size:rand(.08,.2),grav:-.05});});
  const parede=(g,recuo=.15)=>{const n=pts.length,k=Math.round(((g/360)%1+1)%1*n)%n,a=pts[(k-3+n)%n],b=pts[(k+3)%n],[x,z]=pts[k],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;return {x:x-nx*recuo,z:z-nz*recuo,nx,nz,ry:Math.atan2(-nx,-nz)};};
  return {pts,T,M,parede};
}
const desObs=(R,x,z,r,k=1.7)=>{R.obs(x,z,r);R.sombra(x+r*.35,z+r*.2,r*k,r*k*.75,.45);};
// Fogo na bacia de um braseiro: chama, brilho e a luz quente pintada no piso.
function desFogo(R,x,y,z,k=1,luz=16){
  R.chama(x,y,z,k,.6);R.halo(x,y+.4,z+.1,3.6*k,0xff9440,.3);if(luz)R.luz(x,y+.8,z+.3,luz,0xff9a48,true);
  R.pinta(c=>{const r=4*k,q=c.createRadialGradient(x,z+.4,.3,x,z+.4,r);q.addColorStop(0,'rgba(255,172,84,.42)');q.addColorStop(1,'rgba(240,140,80,0)');c.fillStyle=q;c.fillRect(x-r,z-r,2*r,2*r+1);});
}
// Raio de sol largo que entra pelo teto, com o clarão no piso.
function desFeixe(R,[x,y,z],[a,c],r0,r1,k=.2){
  const mat=pedraFixo('des-feixe',()=>new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,fog:false})),P=[],C=[],n=14;
  for(const e of [1,.85,.7,.55,.4])for(let i=0;i<n;i++){
    const p=[i,i+1].map(j=>{const t=j*TAU/n;return [[x+e*r0*Math.cos(t),y+e*r0*Math.sin(t)*.7,z],[a+e*r1*Math.cos(t),.05,c-e*r1*Math.sin(t)*.75]];});
    for(const [q,l] of [[p[0][0],1],[p[1][0],1],[p[1][1],0],[p[0][0],1],[p[1][1],0],[p[0][1],0]]){P.push(...q);const v=k*.1*(l?1:.2);C.push(v,.68*v,.34*v);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=part(R.g,g,mat);m.userData.unica=true;m.castShadow=false;m.renderOrder=3;
  R.pinta(q=>{const f=q.createRadialGradient(a,c,0,a,c,r1*1.2);f.addColorStop(0,'rgba(255,206,130,.4)');f.addColorStop(.7,'rgba(250,176,100,.2)');f.addColorStop(1,'rgba(240,160,90,0)');q.fillStyle=f;q.fillRect(a-r1*1.3,c-r1*1.3,r1*2.6,r1*2.6);});
}
// Sol de cobre embutido no piso.
function desSolPiso(R,x,z,r,raio){
  R.pinta(c=>{
    c.save();c.translate(x,z);c.lineJoin='round';const cheio=(v,cor)=>{c.beginPath();v.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=cor;c.fill();c.strokeStyle='rgba(70,34,40,.8)';c.lineWidth=.07;c.stroke();};
    const anel=(a,b,cor)=>{c.beginPath();c.arc(0,0,a,0,TAU);c.arc(0,0,b,0,TAU,true);c.fillStyle=cor;c.fill();c.strokeStyle='rgba(70,34,40,.75)';c.lineWidth=.06;c.stroke();};
    anel(r*1.55,r*1.44,'#b3744a');
    for(let i=0;i<8;i++){const a=i*TAU/8,l=i%2?raio*.98:raio,p=(d,e)=>[d*Math.cos(a)-e*Math.sin(a),d*Math.sin(a)+e*Math.cos(a)];cheio([p(r*1.12,-.42),p(l,0),p(r*1.12,.42)],'#a8693f');cheio([p(r*1.18,-.3),p(l*.94,0),p(r*1.18,0)],'#c98a52');}
    c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#a9714a';c.fill();anel(r,r*.86,'#c98a52');anel(r*.8,r*.74,'#8e5636');
    for(let i=0;i<30;i++){const a=R.rnd(0,TAU),d=R.rnd(0,r*.7);c.fillStyle=i%2?'rgba(232,164,102,.2)':'rgba(84,44,44,.18)';c.beginPath();c.ellipse(d*Math.cos(a),d*Math.sin(a),R.rnd(.1,.5),R.rnd(.06,.25),a,0,TAU);c.fill();}
    c.restore();
  });
}
/* ---------- areia movediça e lanças ---------- */
const desPocoMapa=()=>pedraFixo('des-poco-mapa',()=>(canvasTex(256,256,c=>{
    c.translate(128,128);const q=c.createRadialGradient(0,0,6,0,0,126);q.addColorStop(0,'#1b0d12');q.addColorStop(.2,'#3b2222');q.addColorStop(.62,'#8a5a3e');q.addColorStop(.86,'#b98754');q.addColorStop(1,'rgba(196,146,92,0)');c.fillStyle=q;c.beginPath();c.arc(0,0,127,0,TAU);c.fill();
    c.lineCap='round';for(let b=0;b<9;b++)for(let k=0;k<44;k++){const t=k/44,a=b*TAU/9+t*5.4,d=116*(1-t)**1.15+5;c.strokeStyle=b%3===0?'rgba(206,154,100,'+.3*(1-t)+')':b%3===1?'rgba(70,38,34,'+(.12+.34*t)+')':'rgba(160,106,66,.3)';c.lineWidth=1.5+7*(1-t);c.beginPath();c.moveTo(d*Math.cos(a),d*Math.sin(a));const e=a+5.4/44,f=116*(1-t-1/44)**1.15+5||5;c.lineTo(f*Math.cos(e),f*Math.sin(e));c.stroke();}
  })));
function desPoco(R,x,z,r,visivel=()=>true){
  const mat=pedraFixo('des-poco',()=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xc4937a,map:desPocoMapa()}));
  const m=part(R.g,flatPlane(),mat,x,.025,z);m.scale.set(r*2.5,1,r*2.5);m.castShadow=false;m.renderOrder=1;
  R.fala(dt=>{m.visible=visivel();if(!m.visible)return;m.rotation.y+=dt*1.1;if(Math.random()<dt*5){const a=rand(0,TAU);emit(x+r*Math.cos(a),.1,z+r*Math.sin(a),0xd9a766,1,{speed:.3,up:.4,life:.6,size:.16,grav:-1.5});}});
}
// Dano de armadilha: não usa a defesa, porque vem do piso.
function desFere(p,dano,texto,cor){
  if(p.dead||p.invuln>0||p.leap||S.mode!=='play')return false;
  const d=Math.min(Math.round(dano*({facil:.6,normal:1,dificil:1.35}[pedraAjustes.nivel]||1)),Math.max(0,p.hp-1));
  p.hp-=d;p.hurtV=1;p.invuln=Math.max(p.invuln,.7);floatText(p.pos.x,2.8,p.pos.z,texto+' -'+d,cor);pedraSom('ferido',{x:p.pos.x,z:p.pos.z});return true;
}
function desPocosTick(dt){
  const L=desPocos();
  for(const p of players){
    p.speedMul=1;if(p.dead||p.leap)continue;
    let preso=false;
    for(const [x,z,r] of L){
      const dx=x-p.pos.x,dz=z-p.pos.z,d=Math.hypot(dx,dz);if(d>r)continue;
      preso=true;const k=1-d/r;
      // A esquiva atravessa. Andando, os pés afundam e a areia puxa para o meio.
      // Depois de ferir, ela solta por um instante, para ninguém ficar preso.
      p.areiaF=Math.max(0,(p.areiaF||0)-dt);
      if(!p.dash&&!p.charge){p.speedMul=p.areiaF?.85:.68-.2*k;const f=p.areiaF?0:(.5+.8*k)*dt;if(d>.15&&!blocked(p.pos.x+dx/d*f,p.pos.z+dz/d*f,p.r*.8)){p.pos.x+=dx/d*f;p.pos.z+=dz/d*f;}}
      p.mesh.position.y-=.5*Math.min(1,k*1.6);
      if(d<r*.42){p.areiaT=(p.areiaT||0)+dt;if(p.areiaT>.8){p.areiaT=0;p.areiaF=1.6;desFere(p,7,'Areia',  '#ffcf8a');}}else p.areiaT=0;
      if((p.areiaS=(p.areiaS||0)-dt)<=0){p.areiaS=.55;pedraSom('areia-puxa',{x,z,vol:.6});emit(p.pos.x,.1,p.pos.z,0xd9a766,5,{speed:1,up:1.4,life:.4,size:.22,grav:-6});}
    }
    if(!preso)p.areiaS=p.areiaT=0;
  }
  // Os bichos do deserto conhecem a areia. A múmia, pesada, também afunda.
  for(const e of enemies)if(!e.dead&&e.type==='mumia'&&!e.acao)for(const [x,z,r] of L){const d=Math.hypot(x-e.pos.x,z-e.pos.z);if(d<r){e.slowT=Math.max(e.slowT||0,.2);break;}}
}
// Cada grupo de lanças: espera, avisa com as pontas aparecendo e um clique, sobe e desce.
const DES_LANCA={aviso:.8,alto:.9,dano:20,meia:1.22};
function desPlacas(R,i,k=1){
  const L=DES_PLACAS[i];desPoe(R,'placa',L.map(([x,z])=>[x,-.02,z,0,k]));
  const pontas=L.map(([x,z,g])=>{const m=part(R.g,cisPeca('lancas',false,desGlb),pedraBase.peca,x,-2.1,z);m.scale.setScalar(k);return {m,x,z,g};});
  R.fala(()=>{for(const q of pontas){const e=X.lancas?.sala===i?X.lancas[q.g]:null;q.m.position.y=e?e.y:-2.1;q.m.visible=q.m.position.y>-2;}});
}
function desLancasTick(dt){
  const L=DES_PLACAS[X.room];if(!L)return;
  const E=X.lancas?.sala===X.room?X.lancas:(X.lancas=Object.assign([0,1].map(()=>({fase:'baixa',t:0,y:-2.1})),{sala:X.room,vez:0,espera:2.4}));
  const ligada=!X.cleared.has(X.room)&&(X.room===3?X.wave>0&&enemies.length:X.boss&&!X.boss.dead&&X.boss.levantou);
  if(ligada&&E.every(e=>e.fase==='baixa')&&(E.espera-=dt)<=0){const e=E[E.vez^=1];e.fase='aviso';e.t=DES_LANCA.aviso;const m=L.filter(q=>q[2]===E.vez);for(const [x,z] of m)pedraSom('lanca-clique',{x,z});}
  E.forEach((e,g)=>{
    const alvo={baixa:-2.1,aviso:-1.72+.05*Math.sin(S.clock*40),alta:.02}[e.fase];e.y+=(alvo-e.y)*(1-Math.exp(-(e.fase==='alta'?34:e.fase==='aviso'?9:6)*dt));
    if(e.fase==='baixa'||(e.t-=dt)>0)return;
    if(e.fase==='aviso'){
      e.fase='alta';e.feriu=new Set();e.t=X.room===5&&X.boss?.phase>1?3.2:DES_LANCA.alto;
      for(const [x,z,q] of L)if(q===g){
        pedraSom('lanca-sobe',{x,z});emit(x,.2,z,0xffd9a0,10,{speed:2,up:3,life:.35,size:.18,grav:-9});
        const em=a=>Math.abs(a.pos.x-x)<DES_LANCA.meia&&Math.abs(a.pos.z-z)<DES_LANCA.meia;
        for(const p of players)if(em(p)){e.feriu.add(p);desFere(p,DES_LANCA.dano,'Lanças','#ffd28a');}
        for(const a of enemies)if(!a.dead&&a!==X.boss&&em(a))hurtEnemy(a,30,{from:{x,z},knock:2});
      }
    }else{e.fase='baixa';E.espera=X.room===5?rand(3.4,5):rand(1.1,1.8);}
  });
  // Lança alta é parede: empurra para fora quem encostar.
  E.forEach((e,g)=>{if(e.fase==='alta')for(const [x,z,q] of L)if(q===g)for(const a of players)if(!a.dead&&!a.leap){
    const dx=a.pos.x-x,dz=a.pos.z-z,m=DES_LANCA.meia+.25;if(Math.abs(dx)<m&&Math.abs(dz)<m){if(Math.abs(dx)>Math.abs(dz))a.pos.x=x+Math.sign(dx||1)*m;else a.pos.z=z+Math.sign(dz||1)*m;if(!e.feriu.has(a)){e.feriu.add(a);desFere(a,DES_LANCA.dano*.6,'Lanças','#ffd28a');}}
  }});
}
/* ---------- as salas ---------- */
const desAte=v=>(x,z)=>{let d=99;for(let i=1;i<v.length;i++){const [a,b]=v[i-1],[c,e]=v[i],l=(c-a)**2+(e-b)**2,t=clamp(((x-a)*(c-a)+(z-b)*(e-b))/l,0,1);d=Math.min(d,Math.hypot(x-a-(c-a)*t,z-b-(e-b)*t));}return d;};
function desVale(R){
  const {M}=desBase(R,0,{trilha:desAte([[0,-9.6],[-.4,-3],[-1.6,.6],[1.6,5.8]])});
  M.por('duna_alta',-3.6,-.1,-7,.2,1.1);M.por('duna_alta',7.4,-.1,-4.2,-.3,1);gelObs(R,7.6,-4.4,1.6,1.2);
  M.por('tenda',-4.6,0,-2.7,.3,1.18);for(const [x,z] of [[-7,-2.2],[-6.1,-3.3],[-4.8,-3.9],[-3.4,-4],[-7.6,-1]])desObs(R,x,z,.9,1.3);R.sombra(-4.4,-2,2.8,1.5,.5);R.obs(-3.6,-1.9,.6);
  M.por('vaso',-6.4,0,1.1,.4,1.05);desObs(R,-6.4,1.1,.8);
  M.por('ossada',-4.2,0,4.7,-.5,1.1);for(const u of [-1.4,-.4,.6])R.obs(-4.2+u*.95,4.7+u*.5,.5);
  M.por('cabeca',5.4,-.1,1,-.35,1.32);for(const [x,z,r] of [[5.2,.8,1.5],[6.9,.3,1.6],[4.6,2.2,.9]])desObs(R,x,z,r,1.4);
  M.por('duna',2.9,-.05,-4.8,.4,.9);M.por('duna_baixa',-1.6,-.04,6,.2,1);
  for(const [x,z,k] of [[3,-3.1,.9],[7.8,4,1],[-8.6,3.2,.9],[2.4,3.9,.5],[-1.8,-5.8,.7]])M.por('pedrinhas',x,0,z,z,k);
  R.luz(-4.4,2.2,-1.6,12,0xff9a50);M.fecha();
}
function desMar(R){
  const {M}=desBase(R,1,{pula:q=>q.x>11.4&&Math.abs(q.z+1.2)<2.4,trilha:desAte([[0,9.6],[1.6,5.4],[1.6,.4],[.4,-3.6],[0,-9.6]])});
  for(const [x,z,r] of DES_POCOS[1])desPoco(R,x,z,r);
  M.por('obelisco',-9.2,-.1,-4.3,.2,1.12);desObs(R,-9.2,-4.3,1.15,1.9);
  M.por('barco',-8.4,-.1,3.1,-.12,1.12);for(const u of [-2,-.8,.4,1.6])desObs(R,-8.4+u,3.1+u*.12,.95,1.4);
  // A escada secreta fica à vista, com o vão cheio de areia.
  if(CT.montando){const m=desPoe(R,'escada_soterrada',[[12.9,-.15,-1.2,-1.45,1.05]]);R.fala(()=>{m.visible=!X.fresta;});}else M.por('escada_soterrada',12.9,-.15,-1.2,-1.45,1.05);for(const z of [-3,.7])desObs(R,12.6,z,.8);
  for(const [x,z,ry,k] of [[8.6,3.2,.2,1.05],[-6.4,-1.2,.3,.8],[8.4,-5.2,-.2,1]]){M.por('duna_alta',x,-.12,z,ry,k*.7);desObs(R,x,z+.1,1.15*k,1.3);}
  for(const [x,z,ry,k] of [[1.4,-5.4,.2,1],[-4.8,5.6,.3,1.1],[4.9,5.2,-.2,1.1],[-1.3,-.4,.1,.9],[8.1,.9,.3,.9]])M.por('duna_baixa',x,-.06,z,ry,k);
  for(const [x,z,k] of [[-6.2,-5.4,1],[-3.9,2.4,.6],[6.9,-3.9,.7],[3.4,3.3,.55],[10.2,2.2,.9],[2.1,-2.7,.45]])M.por('pedrinhas',x,0,z,z,k);
  M.fecha();
}
function desPortico(R){
  const {M}=desBase(R,2,{laje:true,pula:q=>q.z<-4.4&&Math.abs(q.x)<6.2}),{rnd}=R;
  M.por('fachada',0,-.05,-7.3,0,1.08);for(let x=-3.8;x<4;x+=.9)R.obs(x,-7.2,1.05);R.sombra(0,-6,4.6,1.4,.45);R.luz(0,2.4,-5,13,0xffb04a);R.halo(0,2,-6.9,4,0xffc45e,.2);
  for(const s of [-1,1]){
    M.por('muroC',s*4.6,-.05,-7,-s*.12,1.05);M.por('muroB',s*6.1,-.05,-6.5,-s*.35,1.05);R.obs(s*4.6,-7,1);R.obs(s*6,-6.5,1);M.por('estandarte',s*4.6,3.1,-6.35,-s*.12,1.05);
    M.por('braseiro',s*3.1,0,-4.2,s*.2,1);desObs(R,s*3.1,-4.2,.6);desFogo(R,s*3.1,.55,-4.2,.85,12);
    M.por('braseiro',s*3.1,.1,6.6,0,1.15);desObs(R,s*3.1,6.6,.7);desFogo(R,s*3.1,.75,6.6,.95,12);
    M.por('banco',s*5.4,0,4.4,s*.5,1.05);for(const u of [-.8,0,.8])R.obs(s*5.4+u*.88,4.4-u*s*.48,.5);R.sombra(s*5.4,4.5,1.6,.9,.42);
  }
  for(const [x,z,ry,k] of [[-7,-4.6,.3,1.15],[-7.9,-1.9,2,.95],[-8,5,1,.95],[8,5,4,.95]]){M.por('palmeira',x,0,z,ry,k);desObs(R,x,z,.5,2.6);}
  for(const [x,z,k] of [[6.3,-5,1],[-6.1,-2.6,.9],[-7,5.6,1],[7.1,5.7,.9]])M.por('moita',x,0,z,x,k);
  M.por('coluna',7.4,-.05,-3.6,.3,.92);desObs(R,7.4,-3.6,1.05);
  // Poço de água fresca.
  desPoe(R,'borda_fonte',[[0,0,.2,0,1]]);const agua=part(R.g,new THREE.CircleGeometry(1,26).rotateX(-Math.PI/2),pedraFixo('des-agua',()=>new THREE.MeshBasicMaterial({map:canvasTex(256,256,c=>{
    const q=c.createRadialGradient(118,120,8,128,128,128);q.addColorStop(0,'#5cc4e6');q.addColorStop(.5,'#2b8fc0');q.addColorStop(1,'#175a8c');c.fillStyle=q;c.fillRect(0,0,256,256);
    for(let i=0;i<34;i++){c.strokeStyle=i%3?'rgba(196,240,255,.32)':'rgba(14,64,110,.3)';c.lineWidth=sr(1.5,3.5);c.beginPath();const x=sr(20,236),y=sr(20,236),r=sr(12,34);for(let k=0;k<7;k++){const a=k*TAU/6,l=r*sr(.75,1.2);k?c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a)):c.moveTo(x+l,y);}c.stroke();}
  })})),0,.24,.2);agua.userData.unica=true;agua.scale.set(1.95,1,1.55);agua.castShadow=false;let t=0;
  R.fala(dt=>{t+=dt;agua.rotation.y=.08*Math.sin(t*.4);if(Math.random()<dt*3)emit(rand(-1.3,1.3),.35,rand(-.8,1.2),0xd8f6ff,1,{speed:.1,up:.3,life:.9,size:.12,grav:0});});
  for(const [x,r] of [[0,1.75],[-.9,1.4],[.9,1.4]])R.obs(x,.2,r);R.sombra(.3,.5,2.8,2.2,.4);R.luz(0,1.3,.6,9,0x6fc8f0);M.fecha();
}
function desGaleria(R){
  const {M}=desBase(R,3,{muro:true,laje:true,paineis:['painel_ave','painel_ave_e']});
  desPlacas(R,3,1);
  for(const s of [-1,1]){
    M.por('estatua',s*6.6,0,-2,s>0?-.5:.5,1.02);desObs(R,s*6.6,-2,1.05);
    M.por('coluna_media',s*4.6,-.05,-6,0,1.12);desObs(R,s*4.6,-6,.85);
  }
  for(const [x,z] of [[-7.4,-4.6],[-7.4,3.4],[6.8,5.2]]){M.por('coluna_media',x,-.05,z,x,1);desObs(R,x,z,.8);}
  for(const [x,z,ry,k] of [[-6.4,.9,1.4,.7],[6.4,3.9,1.2,.6],[-2,-6.6,.2,.6],[-5.2,6.4,.2,.8]])M.por('duna_baixa',x,-.05,z,ry,k);
  M.por('vaso_azul',-6.6,0,5.6,0,.9);desObs(R,-6.6,5.6,.6);
  for(const [x,z] of [[-6.3,-4.9],[6.3,-4.7]]){M.por('braseiro',x,0,z,.2,.95);desObs(R,x,z,.6);desFogo(R,x,.5,z,.8,15);}
  const chave=pedraJoint(R.g,DES_CHAVE.x,1.2,DES_CHAVE.z);part(chave,cisPeca('chave',false,salGlb),pedraBase.peca).scale.setScalar(1.1);
  const brilho=R.halo(DES_CHAVE.x,1.2,DES_CHAVE.z,3,0xffc45e,0);
  R.fala(()=>{chave.visible=X.cleared.has(3)&&!X.key;brilho.k=chave.visible?.5:0;chave.rotation.y=S.clock*1.6;chave.position.y=1.2+.12*Math.sin(S.clock*2.4);});
  R.luz(0,3,2.6,14,0xffa860);M.fecha();
}
function desCamara(R){
  const {M}=desBase(R,4,{muro:true,laje:true,paineis:['painel_papiro']});
  desSolPiso(R,0,.3,1.6,4.1);
  for(const [x,z,ry] of [[-7.1,-3.9,.75],[-5,-5.7,.4],[5,-5.7,-.4],[7.1,-3.9,-.75]]){M.por('sarcofago',x,0,z,ry,1.08);desObs(R,x,z,.95);}
  M.por('sarcofago_aberto',8.7,0,-1.6,-1.05,1.08);desObs(R,8.7,-1.6,.9);
  M.por('vaso_azul',-8,0,-1.9,0,1.05);desObs(R,-8,-1.9,.65);M.por('moedas',-7.2,0,-1.5,0,.8);
  M.por('tesouro',-6.6,0,4.3,.4,1.15);desObs(R,-6.6,4.3,.95);M.por('moedas',-5.6,0,4.9,1,.9);M.por('vaso',-7.9,0,3.2,.3,.8);desObs(R,-7.9,3.2,.6);
  M.por('moedas',DES_BAU.x-1.2,0,DES_BAU.z+.7,2,.9);
  for(const [x,z] of [[8.4,2.6],[-3.1,-6.8],[3.1,-6.8]]){M.por('coluna_media',x,-.05,z,x,1);desObs(R,x,z,.8);}
  for(const [x,z] of [[-3.4,6],[3.4,6]]){M.por('braseiro',x,0,z,.2,.95);desObs(R,x,z,.6);desFogo(R,x,.5,z,.8,13);}
  const bau=pedraJoint(R.g,DES_BAU.x,0,DES_BAU.z);bau.rotation.y=-.5;part(bau,G('sal-bau',()=>{const E=pedraEscultor();PM.bau(E,true);return E.finish();}),pedraBase.peca).scale.setScalar(1.05);
  desObs(R,DES_BAU.x,DES_BAU.z,.9);const b=R.halo(DES_BAU.x,.95,DES_BAU.z+.3,2.6,0xffa030,.25);R.fala(()=>{b.k=X.bauEsg?0:X.cleared.has(4)?.5:.2;});
  R.luz(0,2.8,.4,14,0xffb45a);M.fecha();
}
// O santuário muda na segunda fase: o trono racha, uma coluna cai e a areia abre nos cantos do fundo.
function desSantuario(R){
  const {M}=desBase(R,5,{muro:true,laje:true,paineis:['painel_ave','painel_papiro','painel_ave_e'],pula:q=>q.z<-6.2&&Math.abs(q.x+.4)<3.4}),fase=X.santuario||{};
  desSolPiso(R,0,.9,2.15,5.2);desFeixe(R,[-5.6,6.4,-9.4],[-1.4,.4],1.2,3.1,fase.poco?.12:.085);desFeixe(R,[-4.4,6.4,-9.4],[-4.8,-2.6],.7,1.5,.07);
  desPlacas(R,5,1.02);
  const inteiro=desPoe(R,'trono',[[0,-.05,-8.2,0,.98]]),partido=desPoe(R,'trono_quebrado',[[0,-.05,-8.2,0,.98]]);
  for(const [x,z,r] of [[-2,-6.9,1.1],[2,-6.9,1.1],[0,-7.6,2],[-1,-6.4,1],[1,-6.4,1],[-2.7,-8,1.1],[2.7,-8,1.1]])R.obs(x,z,r);R.sombra(0,-5.6,3.4,1.2,.5);
  for(const s of [-1,1])M.por('painel_asas',s*3.6,-.05,-9.1,0,1.02);
  M.por('muro_porta',6,-.1,-9.7,0,.98);desPoe(R,'fundo',[[6,-.1,-10.2,0,1]]);R.halo(6,1.5,-10,4.4,0xffc070,.25);R.luz(6,1.8,-8.2,14,0xffbf70);
  R.pinta(c=>{const q=c.createRadialGradient(6,-9.4,.4,6,-9,4.4);q.addColorStop(0,'rgba(255,214,140,.6)');q.addColorStop(1,'rgba(255,180,100,0)');c.fillStyle=q;c.fillRect(1,-10,10,7);});
  // Ele dorme no trono até a hora de levantar.
  if(!X.cleared.has(5)&&!X.boss){const d=pedraActor('farao');d.position.set(0,.47,-8.15);R.g.add(d);R.fala(dt=>{d.visible=!X.boss;if(d.visible)d.userData.dorme(dt);});}
  DES_COLUNAS.forEach(([x,z],i)=>{if(i!==2)M.por('coluna',x,-.05,z,x,1.05);desObs(R,x,z,1.2,1.9);});
  // A coluna da frente à esquerda é a que cai.
  const [cx,cz]=DES_COLUNAS[2],pe=desPoe(R,'coluna',[[cx,-.05,cz,1,1.05]]),toco=desPoe(R,'coluna_toco',[[cx,-.05,cz,1,1.05]]),caida=pedraJoint(R.g,cx+1,0,cz+.5);
  const tronco=part(caida,cisPeca('coluna_caida',false,desGlb),pedraBase.peca);tronco.rotation.y=-.16;
  R.fala(()=>{const f=X.santuario||{},c=!!f.coluna;inteiro.visible=!f.trono;partido.visible=!!f.trono;pe.visible=!c;toco.visible=caida.visible=c;});
  if(fase.coluna)for(const [x,z] of DES_TRONCO)desObs(R,x,z,.75);
  for(const [x,z,r] of DES_POCOS[5])desPoco(R,x,z,r,()=>!!X.santuario?.poco);
  for(const s of [-1,1]){M.por('braseiro_alto',s*5.4,0,7.3,0,1);desObs(R,s*5.4,7.3,.9);desFogo(R,s*5.4,1.75,7.3,1.1,20);}
  for(const [x,z,ry,k] of [[-6.4,-6.4,.2,.9],[4.1,-6.6,-.2,.7],[-12.7,1.4,1.4,.8],[13,1.6,1.7,.8],[-2,6.4,.1,.8]])M.por('duna_baixa',x,-.05,z,ry,k);
  for(const [x,z,k] of [[-4.6,-6.6,1.2],[3.5,-6.1,.8],[-12.6,-.6,1],[12.8,.2,.9],[2.4,6.7,.8]])M.por('pedrinhas',x,0,z,z,k);
  M.fecha();
}
const DES_TRONCO=[[-9.2,4.7],[-8,4.9],[-6.9,5.1]];
const DES_ROTEIRO=[
  [[['escaravelho',-3.2,-4.4],['escaravelho',0,-5.6],['escaravelho',3.4,-4.4]]],
  [[['escaravelho',7,-3.6],['escaravelho',-6.6,-3.6],['mumia',.6,-5.6]],[['escorpiao',7.6,2.2],['escaravelho',-6.8,.4],['escaravelho',2.6,-5.4],['mumia',-1.4,-5.8]]],
  [],
  [[['mumia',-4.8,-3.4],['sacerdote',0,-5.8],['escaravelho',5,-3.4]],[['escorpiao',0,-5.6],['mumia',5.4,1.2],['mumia',-5.6,1.4]]],
  [[['mumia',-5.6,-3],['mumia',5.6,-3],['sacerdote',0,-5]],[['mumia',7,-.6],['escorpiao',-5.6,1.8],['sacerdote',.4,-5.2],['escaravelho',3.4,4]]],
  // Uma onda enquanto o faraó dorme no trono, e então ele levanta.
  [[['escaravelho',-7,-2],['escaravelho',7,-2],['sacerdote',-3.2,-3.4],['mumia',4,-3]],[['farao',0,-4.4]]]
];
const DES_REFORCO=[[5.4,-3.6],[6.4,4.6],[0,3],[-5.4,-1.2],[-3.4,3.6],[0,-3.4]];
const DES_PREMIO=[20,30,0,35,35,120];
PEDRA_REGIOES.deserto=[
  DES_NOMES,DES_ROTEIRO,[desVale,desMar,desPortico,desGaleria,desCamara,desSantuario],
  [0,0,0,1,1,1].map(dentro=>dentro?[0xffd6b4,0x5a3a5c,1.02,0xffd9a4,1.75,0x24162c]:[0xffdcb4,0x64405e,1.1,0xffe0b0,2,0x3a2236]),
  DES_NOMES.map(()=>({vento:.3,agua:0,tocha:.1,fundo:.3,ev:[]})),
  DES_NOMES.map(()=>'ponte')
];
function desTick(dt){
  const i=X.room,fim=i===ESG_FIM;
  for(const p of players)pedraSegura(p);for(const e of enemies)if(!e.dead&&!e.sob)pedraSegura(e);
  desPocosTick(dt);desLancasTick(dt);
  if(i===3&&X.cleared.has(3)&&!X.key&&players.some(p=>!p.dead&&d2(p.pos,DES_CHAVE)<2.2)){X.key=true;pedraSom('chaves');pedraAviso('Chave do Santuário','A passagem para o Santuário de Sekhet abriu');}
  if(X.cleared.has(i)||enemies.length||(X.wait-=dt)>0)return;
  const leva=DES_ROTEIRO[i][X.wave++];
  if(leva){
    if(X.wave>1)for(const p of players)if(!p.dead&&p.hp<p.maxHp){const cura=Math.min(pedraNivel().cura,p.maxHp-p.hp);p.hp+=cura;floatText(p.pos.x,2.7,p.pos.z,'+'+Math.ceil(cura),'#9dffc8');}
    const chefe=leva[0][0]==='farao',lista=leva.slice();if(pedraNivel().extra&&!chefe)lista.push([X.wave%2?'escaravelho':'mumia',...DES_REFORCO[i]]);
    lista.forEach(([tipo,x,z],j)=>{const e=spawnEnemy(tipo,x,z);e.atk+=.3*j;emit(x,.3,z,0xd9a766,18,{speed:2.2,up:3.2,life:.7,size:.34,grav:-8});if(!j&&!chefe)pedraSom('areia-sai',{x,z});});
    if(chefe){X.boss=enemies.at(-1);X.boss.spawnT=0;X.boss.mesh.scale.setScalar(X.boss.baseScale);banner('Sekhet','O Faraó do Sol Partido');}else pedraCompanhia(['escaravelho','mumia']);
    X.wait=1.2;return;
  }
  X.cleared.add(i);S.rooms=X.cleared.size;S.gold+=DES_PREMIO[i];jorSalaVencida(i);
  for(const p of players)if(p.dead)revive(p,.35);
  if(DES_ROTEIRO[i].length){pedraCura(pedraNivel().cura);banner(DES_NOMES[i]+(fim?' vencido':' livre'),'+'+DES_PREMIO[i]+' ouro');pedraSom(fim?'vitoria':'grade',{x:0,z:0,vol:.6});}
}
const desAcoes=()=>{
  const lista=[],i=X.room;if(!X.cleared.has(i))return lista;
  if(i===1&&!X.fresta&&pedraPertoDe(DES_ESCADA,3))lista.push({key:'H',label:'Cavar a escada soterrada',run(){X.fresta=true;if(CT.ligado)ctRefaz();else{pedraDecor(1);X.livre=pedraAlcance(players.find(p=>!p.dead));}shake(.3);pedraAviso('Passagem secreta','Uma escada até a Câmara dos Sarcófagos');}});
  if(i===4&&!X.bauEsg&&pedraPertoDe(DES_BAU,2.6))lista.push({key:'T',label:'Abrir o baú',run(){
    X.bauEsg=true;pedraOuro(80,DES_BAU.x-.6,DES_BAU.z+1);for(const p of players)if(!p.dead)p.hp=p.maxHp;pedraSom('moeda');pedraAviso('Tesouro do faraó','80 de ouro e vida cheia');
  }});
  return lista;
};
const desMapa=()=>'<b>Templo no Deserto</b> '+S.rooms+' de 6'+salMapa()+'<span>Ouro '+S.gold+(X.key?' · Chave do Santuário':'')+'</span>';
if(desNova&&new URLSearchParams(location.search).has('deserto'))pedraRegiao('deserto');
// Entrada direta: o Santuário com o que o grupo do Skarn leva. A onda antes do chefe fica de fora.
function desLutaSekhet(){
  gelLutaSkarn();X.percorridas=22;
}
