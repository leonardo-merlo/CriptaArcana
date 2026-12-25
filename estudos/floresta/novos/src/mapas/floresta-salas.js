// A Floresta Antiga: quinto mapa, pelas imagens planta-da-floresta-v1, outras-salas-floresta-v1 e coracao-de-sylvara-antes e depois.
// Usa o motor de região dos Esgotos, como o Deserto: esgotos fica verdadeiro e floresta diz qual região é. Peças em cenario/floresta.glb.
const flrGlb=florNova?await loadPreviewModel('__FLORESTA__'):null;
const FLR_NOMES=['Boca da Gruta','Bosque dos Javalis','Charco dos Cogumelos','Santuário Musgoso','Clareira do Druida','Coração de Sylvara'];
const FLR_FRASES=['Enfim, a luz do dia','Pegadas fundas na terra','Não respire perto dos chapéus','Uma destas árvores respira','A água aqui cura o cansaço','Ela dorme dentro da árvore'];
// Contorno: x, z, raio em x, raio em z e o quanto o canto é quadrado.
const FLR_FORMAS=[
  [[0,.8,11,6.9,2.3],[-3,-6.4,2.9,4,3.4]],
  [[0,0,13,7.6,2.6],[0,8,2.9,2.8,4],[-12.8,1,3.6,2.8,4],[12.6,-3,3.6,2.8,4]],
  [[0,0,12.2,7.6,2.6],[0,-7.4,2.9,3,4],[12.6,1,3.6,2.8,4]],
  [[0,0,11.4,8,2.4],[0,-7.6,2.9,2.8,4],[-12,1,4.2,2.8,4]],
  [[0,-.2,10.6,7.6,2.4],[-12,-1,4.2,2.8,4],[12,-1,4.2,2.8,4],[0,-7.6,2.9,2.8,4]],
  [[0,.3,15.1,8.5,2.8],[0,7.6,2.9,2.8,4],[10.6,-7,2.4,3,4]]
];
// Destino, onde o piso da sala acaba no caminho, e para que lado sai. O último número é a meia largura da abertura.
const FLR_PASSAGENS=[
  [[1,-3,-9.6,[0,-1],2.2]],
  [[0,0,9.6,[0,1],2.2],[2,-15.4,1,[-1,0],2.2],[3,15.4,-3,[1,0],2.2]],
  [[1,15.4,1,[1,0],2.2],[4,0,-9.6,[0,-1],2.2],[3,7,-6.7,[0,-1],1.9]],
  [[1,-15.4,1,[-1,0],2.2],[4,0,-9.6,[0,-1],2.2],[2,-7,-6.9,[0,-1],1.9]],
  [[2,-15.4,-1,[-1,0],2.2],[3,15.4,-1,[1,0],2.2],[5,0,-9.6,[0,-1],2.2]],
  [[4,0,9.6,[0,1],2.2],[-1,10.6,-9.6,[0,-1],2.2]]
];
// A Floresta divide no Bosque e junta na Clareira. Por isso tem caminhos e mapa próprios.
const FLR_CAMINHOS=[[1],[0,2,3],[1,4],[1,4],[2,3,5],[4]],FLR_LINHAS=[[0,1],[1,2],[1,3],[2,4],[3,4],[4,5]],FLR_PONTOS=[[80,128],[80,100],[30,78],[130,78],[80,56],[80,26]];
const flrDestinos=i=>[...FLR_CAMINHOS[i],...(X.fresta&&i===2?[3]:X.fresta&&i===3?[2]:[])];
const FLR_TRONCO={x:7,z:-4.6},FLR_BAU={x:7.4,z:1.4},FLR_CHAVE={x:0,z:-.6};
// Raízes vivas: x, z e giro. Os lugares deixam passagem pelas duas pontas.
const FLR_VIVAS={1:[[-3.6,.2,.35],[4.8,2.6,-.4]],3:[[-5,3.4,.5],[4.9,2.5,-.35]],5:[[-3.4,-1.6,.05],[-1,4.1,-.05],[5,1.6,.9],[-6.2,1.2,-.9],[3.6,-3.4,-.25]]};
const FLR_VIVA={aviso:1.15,alta:6,dano:14,meia:1.95,grossa:.72};
// Flores do sono: x, z e giro da haste.
const FLR_FLORES={1:[[8.3,-5.2,2.6]],2:[[-6.4,5.4,.4]],5:[[-12,-.6,.2],[12.2,.6,2.9],[6.2,6,2.9]]};
const FLR_FLOR={aviso:1.5,raio:2.9,nuvem:1.3,dorme:{facil:1,normal:1.5,dificil:2},protege:7,inimigo:2.6};
const FLR_TOCOS=[[-9.5,4.9],[9.9,4.9],[-8.8,-3.6],[7,-4.6]];
const flrPoe=(R,nome,lugares,op)=>cisPoe(R,'flr_'+nome,lugares,{...op,de:flrGlb});
const flrPeca=nome=>cisPeca('flr_'+nome,false,flrGlb);
function flrMonte(R){
  const m={},veias=new Set(['beira_veia','flor_sino']);
  return {por:(nome,x,y,z,ry=0,k=1)=>(m[nome]||=[]).push([x,y,z,ry,k]),fecha(){for(const n in m){flrPoe(R,n,m[n]);if(veias.has(n))flrPoe(R,n+'_luz',m[n],{luz:true});}}};
}
const flrGiro=([ux,uz])=>Math.atan2(-ux,-uz);
/* ---------- piso ---------- */
function flrPiso(R,pts,{cor='#6a5042',raxa=false,sol=[],portas=[]}={}){
  // Na boca dos caminhos a beira não escurece, para o piso seguir sem emenda.
  const {rnd}=R,abre=(x,z)=>portas.some(([,a,b,,m])=>Math.hypot(x-a,z-b)<m+1.6);
  R.pinta(c=>{
    c.fillStyle=cor;c.fillRect(-16,-10,32,20);c.lineJoin=c.lineCap='round';
    // Terra batida em placas miúdas, como na imagem. Cada placa tem um tom.
    const tons=['#6f5444','#66493c','#755a48','#604638','#6b5041'],musgo=['#64782e','#768a36','#576a2a','#859640'],manchas=[];
    for(let i=0;i<26;i++){const q=pts[Math.floor(rnd(0,pts.length))],k=i<17?rnd(.7,1):rnd(.1,.6);manchas.push([q[0]*k,q[1]*k,rnd(.9,2.3)*(i<17?1.25:.8)]);}
    for(let n=0;n<3400;n++){
      const cx=rnd(-16,16),cz=rnd(-10,10),r=rnd(.2,.52);let v=0;for(const [a,b,q] of manchas){const d=Math.hypot(cx-a,(cz-b)*1.5)/q;if(d<1)v=Math.max(v,1-d);}
      const m=v>0&&rnd()<v*1.9,a0=rnd(0,TAU);c.globalAlpha=m?.6:.5;c.fillStyle=m?musgo[Math.floor(rnd(0,4))]:tons[Math.floor(rnd(0,5))];
      c.beginPath();for(let k=0;k<5;k++){const a=a0+k*TAU/5+rnd(-.25,.25),q=r*rnd(.8,1.1);k?c.lineTo(cx+q*Math.cos(a),cz+q*.72*Math.sin(a)):c.moveTo(cx+q*Math.cos(a),cz+q*.72*Math.sin(a));}c.closePath();c.fill();
      if(n%3===0){c.globalAlpha=.16;c.strokeStyle='#241618';c.lineWidth=.035;c.stroke();}
    }
    c.globalAlpha=1;
    for(let i=0;i<70;i++){const x=rnd(-15,15),z=rnd(-10,10),r=rnd(.5,1.8);c.fillStyle=i%2?'rgba(170,116,72,.1)':'rgba(40,24,40,.11)';c.beginPath();c.ellipse(x,z,r,r*.5,rnd(-.3,.3),0,TAU);c.fill();}
    // Sombra úmida e musgo junto da beira.
    for(const [w,a] of [[3.6,.1],[2.1,.15],[1,.24]]){c.strokeStyle='rgba(38,40,24,'+a+')';c.lineWidth=w;c.beginPath();pts.forEach(([x,z],i)=>!i||abre(x,z)?c.moveTo(x,z):c.lineTo(x,z));c.stroke();}
    for(let i=0;i<320;i++){const [x,z]=pts[Math.floor(rnd(0,pts.length))],k=1-rnd()**2*.16;c.fillStyle=['rgba(126,142,46,.42)','rgba(84,104,36,.4)','rgba(160,172,66,.3)'][i%3];c.beginPath();c.ellipse(x*k,z*k,rnd(.14,.6),rnd(.08,.28),rnd(-.5,.5),0,TAU);c.fill();}
    // Manchas de sol que passam pela copa.
    for(const [x,z,r] of sol){const q=c.createRadialGradient(x,z,0,x,z,r);q.addColorStop(0,'rgba(255,206,122,.3)');q.addColorStop(.6,'rgba(250,190,104,.16)');q.addColorStop(1,'rgba(255,170,80,0)');c.fillStyle=q;c.fillRect(x-r,z-r,2*r,2*r);}
    const q=c.createLinearGradient(-15,-10,12,10);q.addColorStop(0,'rgba(255,214,130,.1)');q.addColorStop(.5,'rgba(60,50,60,0)');q.addColorStop(1,'rgba(24,28,58,.18)');c.fillStyle=q;c.fillRect(-16,-10,32,20);
    if(raxa)c.fillStyle='rgba(40,20,52,.16)',c.fillRect(-16,-10,32,20);
  });
}
/* ---------- paisagem ---------- */
const flrLonge=()=>pedraFixo('flr-longe',()=>new THREE.MeshBasicMaterial({vertexColors:true}));
// Peças da mata com a luz já pintada na cor: a placa de vídeo não refaz a conta das luzes em cada ponto.
function flrMata(R,nome,lugares){
  const m=new THREE.InstancedMesh(flrPeca(nome),flrLonge(),lugares.length);
  lugares.forEach(([x,y,z,ry,k,cor],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.setScalar(k);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,cor);});
  m.castShadow=m.receiveShadow=false;R.g.add(m);
}
const flrAguaMapa=()=>pedraFixo('flr-queda-mapa',()=>{const t=canvasTex(64,256,c=>{
  c.fillStyle='#3f93b8';c.fillRect(0,0,64,256);for(let i=0;i<70;i++){c.fillStyle=['rgba(210,246,255,.6)','rgba(120,204,232,.5)','rgba(28,92,132,.45)'][i%3];const h=sr(30,120),y=sr(0,256),x=sr(0,60),w=sr(1.5,6);c.fillRect(x,y,w,h);c.fillRect(x,y-256,w,h);}
});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;});
// Raios de sol que descem do alto, à esquerda.
function flrRaios(R,lista){
  const mat=pedraFixo('flr-raio',()=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,fog:false,map:canvasTex(64,128,c=>{
    const im=c.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const u=Math.sin(Math.PI*x/63)**1.6,v=Math.sin(Math.PI*Math.min(1,y/127*1.06))**.8*(1-.45*y/127),k=u*v*54,n=(y*64+x)*4;im.data[n]=k;im.data[n+1]=k*.86;im.data[n+2]=k*.46;im.data[n+3]=255;}c.putImageData(im,0,0);})}));
  for(const [x,z,w,L=13] of lista){const m=part(R.g,new THREE.PlaneGeometry(w,L),mat,x,3.4,z);m.rotation.set(-.35,0,.72,'YXZ');m.userData.unica=true;m.castShadow=false;m.renderOrder=4;}
}
/* ---------- beira, escadas e passagens ---------- */
const flrTerraMat=()=>pedraFixo('flr-terra',()=>new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:canvasTex(512,512,c=>{
  // Mesma terra em placas miúdas do piso das salas. Repete sem emenda.
  c.fillStyle='#6a5042';c.fillRect(0,0,512,512);
  for(let n=0;n<620;n++){
    const x=sr(0,512),y=sr(0,512),r=sr(18,46),a0=sr(0,TAU),P=Array.from({length:5},(_,k)=>{const a=a0+k*TAU/5+sr(-.25,.25),q=r*sr(.8,1.1);return [q*Math.cos(a),q*.8*Math.sin(a)];}),m=n%9===0;
    c.fillStyle=m?['#64782e','#768a36'][n%2]:['#6f5444','#66493c','#755a48','#604638','#6b5041'][n%5];
    for(const dx of [-512,0,512])for(const dy of [-512,0,512]){if(x+dx<-60||x+dx>572||y+dy<-60||y+dy>572)continue;c.globalAlpha=m?.5:.55;c.beginPath();P.forEach(([u,v],k)=>k?c.lineTo(x+dx+u,y+dy+v):c.moveTo(x+dx+u,y+dy+v));c.closePath();c.fill();if(n%3===0){c.globalAlpha=.16;c.strokeStyle='#241618';c.lineWidth=2.5;c.stroke();}}
  }
  c.globalAlpha=1;
})}));
function flrBase(R,i,{muro=false,veia=false,pula,sol=[],musgoso=1,raxa}={}){
  const pts=salCurva(FLR_FORMAS[i]),portas=FLR_PASSAGENS[i],{rnd}=R,M=flrMonte(R);
  R.tinta=0xe6e2cc;R.piso=ctPiso('flr-piso',()=>{const m=pedraBase.piso.clone();m.color.set(0xf0ead8);m.bumpScale=.02;return m;});
  R.contorno([[0,-10],[16,-10],[16,10],[0,10]],{paredes:false,escada:false,mascara:(x,z)=>salDentroDe(pts,x,z)});
  R.volta=pts;R.pisoPts=pts.map(([x,z])=>{const l=Math.hypot(x,z);return [x+x/l*.9,z+z/l*.9];});
  const T=salTrilho(pts),vao=(x,z,folga)=>portas.some(([,a,b,[ux,uz],meia])=>{const l=meia+folga,dx=x-a,dz=z-b;return Math.abs(dx*uz-dz*ux)<l&&dx*ux+dz*uz>-2.6;});
  // Pedras do barranco embaixo, em volta toda.
  for(let s=0;s<T.total;){const q=T.corda(s,2.1),frente=q.z>2;s+=rnd(1.9,2.4);if(q.z<-5&&Math.abs(q.nx)<.4)continue;
    M.por(rnd()<.5?'penhasco':'penhascoB',q.x+q.nx*(frente?1.5:1.3),(vao(q.x,q.z,.2)?-1.6:-.3)+rnd(-.35,.02),q.z+q.nz*(frente?1.5:1.3),rnd(0,6),rnd(.85,1.1));}
  let conta=0;
  for(let s=.4;s<T.total;){
    const passo=muro?1.72:2.35,q=T.corda(s,passo),frente=q.z>4&&q.nz>0,fundo=clamp((3-q.z)/11,0,1),k=muro?1:frente?rnd(.68,.82):.85+.3*fundo;s+=passo*(muro?1:k*1.02);
    if(vao(q.x,q.z,muro?.75:1.05)||pula?.(q))continue;
    const ry=Math.atan2(-q.nx,-q.nz);conta++;
    if(muro){M.por(frente||conta%4===0?'muro_baixo':'muro',q.x+q.nx*.5,-.02,q.z+q.nz*.5,ry,1);if(conta%3===0)M.por('planta',q.x-q.nx*.25,0,q.z-q.nz*.25,rnd(0,6),.6);if(!frente&&conta%2)M.por('rochaB',q.x+q.nx*1.9,-.4,q.z+q.nz*1.9,rnd(0,6),.9);}
    else{
      M.por(veia&&conta%2?'beira_veia':conta%2?'beiraA':'beiraB',q.x+q.nx*.62,-.08,q.z+q.nz*.62,ry+rnd(-.1,.1),k);
      if(fundo>.45)M.por(['rochaA','rochaB'][conta%2],q.x+q.nx*2,-.3,q.z+q.nz*2,rnd(0,6),.75+.35*fundo);
      const e=rnd();if(e<.62*musgoso)M.por(e<.2?'planta_flor':'planta',q.x+q.nx*(frente?1.35:-.15)+rnd(-.7,.7),frente?-.1:0,q.z+q.nz*(frente?1.35:-.15)+rnd(-.3,.3),rnd(-.5,.5),rnd(.75,1.1));
    }
    if(frente&&rnd()<.55)M.por('moita_musgo',q.x+q.nx*1.5,-.12,q.z+q.nz*1.5,rnd(0,6),rnd(1.2,1.8));
  }
  for(const [dest,a,b,L,meia] of portas){
    const [ux,uz]=L,ry=flrGiro(L);
    if(dest<0){
      // A saída para o mapa seguinte continua com marca no chão, no pé de uma escada.
      M.por('escada_sobe',a-ux*.2,-.03,b-uz*.2,ry,1.02);R.sombra(a-ux*.4,b-uz*.4,2.4,.9,.28);salPorta(R,{x:a,z:b,nx:ux,nz:uz,ry,toca:true},dest);
    }else if(meia<2){
      // A boca do tronco oco. As folhas saem quando alguém acha a passagem.
      M.por('tronco_oco',a,-.05,b-.15,ry,1.02);for(const s of [-1,1])R.obs(a+1.85*s,b,.45);
      const folhas=flrPoe(R,'planta',[[a-.1,0,b+.95,1,1.25],[a+.85,0,b+.8,3,1.1],[a-.9,0,b+.7,5,1.15]]);R.fala(()=>{folhas.visible=!X.fresta;});
      R.obs(a,b+.4,1.3);obstacles.at(-1).se=()=>!X.fresta;
    }
  }
  flrPiso(R,pts,{sol,raxa,portas});
  // Pólen dourado e folhas que descem devagar.
  R.fala(dt=>{if(pedraSala!==R)return;if(Math.random()<dt*7)emit(rand(-14,14),rand(.4,3.4),rand(-9,8),0xffe49a,1,{speed:.25,up:.08,life:3,size:rand(.07,.14),grav:-.02});if(Math.random()<dt*1.6)emit(rand(-14,14),4.5,rand(-9,8),Math.random()<.6?0x8fc04a:0xc8b84a,1,{speed:.5,up:-.3,life:3.4,size:.2,grav:-.5});});
  return {pts,T,M};
}
const flrObs=(R,x,z,r,k=1.6)=>{R.obs(x,z,r);R.sombra(x+r*.3,z+r*.25,r*k,r*k*.75,.45);};
function flrPoca(R,x,z,rx,rz){
  R.pinta(c=>{c.save();c.translate(x,z);c.beginPath();for(let i=0;i<=26;i++){const a=i*TAU/26,k=1+.13*Math.sin(a*3+x)+.07*Math.sin(a*5+z);c.lineTo(rx*k*Math.cos(a),rz*k*Math.sin(a));}c.closePath();c.fillStyle='#123a42';c.strokeStyle='#3a2a22';c.lineWidth=.3;c.stroke();c.fill();
    c.clip();const q=c.createLinearGradient(-rx,-rz,rx,rz);q.addColorStop(0,'rgba(96,170,176,.55)');q.addColorStop(.5,'rgba(20,70,80,.2)');q.addColorStop(1,'rgba(6,20,34,.5)');c.fillStyle=q;c.fillRect(-rx*1.3,-rz*1.3,rx*2.6,rz*2.6);
    for(let i=0;i<9;i++){const a=R.rnd(0,TAU),d=R.rnd(.2,.85),px=rx*d*Math.cos(a),pz=rz*d*Math.sin(a),r=R.rnd(.16,.3);c.fillStyle=i%2?'#6f9a38':'#4f7c32';c.beginPath();c.moveTo(px,pz);c.arc(px,pz,r,a,a+5.6);c.closePath();c.fill();}c.restore();});
}
/* ---------- raízes vivas ---------- */
// Chão rachado em volta da raiz que já subiu. Antes disso, quem avisa é a própria raiz: ela força a terra, treme e estala.
const flrFenda=()=>pedraFixo('flr-fenda-mapa',()=>canvasTex(192,192,c=>{
  c.translate(96,96);const q=c.createRadialGradient(0,0,4,0,0,94);q.addColorStop(0,'rgba(30,16,14,.85)');q.addColorStop(.55,'rgba(52,30,22,.5)');q.addColorStop(1,'rgba(52,30,22,0)');c.fillStyle=q;c.fillRect(-96,-96,192,192);c.lineCap='round';
  for(let i=0;i<9;i++){let a=i*TAU/9+.2*Math.sin(i*5),r=6;for(const [w,cor] of [[7,'#1a0d10'],[2.4,'#e23a86']]){c.strokeStyle=cor;c.lineWidth=w;c.beginPath();c.moveTo(0,0);for(let k=1;k<6;k++){const b=a+.35*Math.sin(i*3+k*2),d=r+k*14;c.lineTo(d*Math.cos(b),d*Math.sin(b));}c.stroke();}}
}));
function flrVivas(R,i){
  const v=FLR_VIVAS[i];
  v.forEach(([x,z,ry],n)=>{
    const g=pedraJoint(R.g,x,-1.6,z);g.rotation.y=ry;part(g,flrPeca('raiz_viva'),pedraBase.peca).receiveShadow=true;part(g,flrPeca('raiz_viva_luz'),pedraBase.brilho).castShadow=false;
    const f=part(R.g,flatPlane(),pedraFixo('flr-fenda',()=>new THREE.MeshBasicMaterial({map:flrFenda(),transparent:true,depthWrite:false})),x,.03,z);f.scale.set(5.4,1,2);f.rotation.y=ry;f.castShadow=false;f.renderOrder=1;
    R.fala(()=>{const q=X.vivas?.sala===i&&X.vivas.L[n];g.visible=!!q&&q.y>-1.55;f.visible=!!q&&(q.fase==='alta'||q.fase==='desce');if(q){g.position.y=q.y;g.rotation.z=q.fase==='treme'?.025*Math.sin(S.clock*46):0;}});
  });
}
const flrVivasDaSala=()=>{const v=FLR_VIVAS[X.room];if(!v)return null;return X.vivas?.sala===X.room?X.vivas:(X.vivas={sala:X.room,espera:4,vez:0,L:v.map(([x,z,ry])=>({x,z,ry,fase:'baixa',t:0,y:-1.6,obs:[]}))});};
// Distância até o eixo da raiz e de que lado o ponto está.
function flrNaViva(q,x,z){const c=Math.cos(q.ry),s=Math.sin(q.ry),dx=x-q.x,dz=z-q.z,u=dx*c-dz*s,w=dx*s+dz*c,t=clamp(u,-FLR_VIVA.meia,FLR_VIVA.meia);return {d:Math.hypot(u-t,w),nx:s*Math.sign(w||1),nz:c*Math.sign(w||1)};}
// Os caminhos dos inimigos guardam o piso livre. Refaz só os pontos em volta da raiz.
function flrRefazPiso(q){
  const T=X.trilhas;if(!T||T.sala!==pedraSala)return;const n=Math.ceil(3.6/PEDRA_PASSO),a=Math.round(q.x/PEDRA_PASSO),b=Math.round(q.z/PEDRA_PASSO);
  for(const r in T.piso)for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)if(Math.abs(a+i)<=80&&Math.abs(b+j)<=80)T.piso[r][pedraNo(a+i,b+j)]=blocked((a+i)*PEDRA_PASSO,(b+j)*PEDRA_PASSO,+r)?0:1;
  T.de.clear();
}
const flrSobe=q=>{q.fase='treme';q.t=FLR_VIVA.aviso;pedraSom('raiz-treme',{x:q.x,z:q.z});};
function flrDesce(q,quebra){
  if(q.fase==='treme'){q.fase='baixa';return;}if(q.fase!=='alta')return;
  q.fase='desce';q.t=.5;for(const o of q.obs){const k=obstacles.indexOf(o);if(k>=0)obstacles.splice(k,1);}q.obs=[];flrRefazPiso(q);
  pedraSom(quebra?'raiz-quebra':'raiz-desce',{x:q.x,z:q.z});if(quebra){shake(.2);flrFolhas(q.x,q.z,12,1);}for(const u of [-1.4,0,1.4])flrTerra(q.x+u*Math.cos(q.ry),q.z-u*Math.sin(q.ry),quebra?12:5,quebra?1.4:.7);
}
// Batida forte perto de uma raiz viva: a corrida do Javali e a linha de Sylvara partem a parede.
function flrBateu(x,z){const V=X.vivas;if(V?.sala!==X.room)return;for(const q of V.L)if(q.fase==='alta'&&flrNaViva(q,x,z).d<1.9)flrDesce(q,true);}
// Sylvara ergue duas raízes de uma vez, longe dela. No Difícil, três.
function flrErgue(e){
  const V=flrVivasDaSala();if(!V)return;const n=pedraAjustes.nivel==='dificil'?3:2;let k=0;
  for(const q of V.L.slice().sort(()=>Math.random()-.5))if(k<n&&q.fase==='baixa'&&flrNaViva(q,e.pos.x,e.pos.z).d>2.6){flrSobe(q);q.t+=k*.25;k++;}
}
function flrVivasTick(dt){
  const V=flrVivasDaSala();if(!V)return;const i=X.room,luta=!X.cleared.has(i)&&enemies.length>0;
  if(i!==5&&luta&&X.wave>0&&V.L.every(q=>q.fase==='baixa')&&(V.espera-=dt)<=0){V.espera=rand(4,6);flrSobe(V.L[V.vez=(V.vez+1)%V.L.length]);}
  for(const q of V.L){
    if(!luta&&(q.fase==='alta'||q.fase==='treme'))flrDesce(q);
    const alvo={baixa:-1.6,treme:-.95,alta:0,desce:-1.6}[q.fase];q.y+=(alvo-q.y)*(1-Math.exp(-(q.fase==='alta'?16:q.fase==='treme'?5:6)*dt));
    if(q.fase==='treme'&&Math.random()<dt*16){const u=rand(-2,2);flrTerra(q.x+u*Math.cos(q.ry),q.z-u*Math.sin(q.ry),2,.6);}
    if(q.fase==='baixa'||(q.t-=dt)>0)continue;
    if(q.fase==='desce'){q.fase='baixa';continue;}
    if(q.fase==='alta'){flrDesce(q);continue;}
    // Com alguém grande em cima ela desiste, para não prender o chefe nem o Ent.
    if(enemies.some(a=>!a.dead&&a.r>.8&&flrNaViva(q,a.pos.x,a.pos.z).d<a.r+.5)){q.fase='baixa';continue;}
    q.fase='alta';q.t=FLR_VIVA.alta;pedraSom('raiz-sobe',{x:q.x,z:q.z});shake(.16);
    for(const u of [-1.6,-.8,0,.8,1.6]){const o={x:q.x+u*Math.cos(q.ry),z:q.z-u*Math.sin(q.ry),r:FLR_VIVA.grossa};flrTerra(o.x,o.z,6,1.2);q.obs.push(o);}
    // Quem estava em cima é jogado para o lado, nunca fica preso dentro. O lado precisa estar livre.
    for(const a of [...players,...enemies])if(!a.dead){
      const h=flrNaViva(q,a.pos.x,a.pos.z),m=FLR_VIVA.grossa+a.r+.12;if(h.d>=m)continue;
      const poe=s=>[a.pos.x+h.nx*s*(s>0?m-h.d:m+h.d),a.pos.z+h.nz*s*(s>0?m-h.d:m+h.d)],[x,z]=blocked(...poe(1),a.r)?poe(-1):poe(1);
      if(!a.leap){a.pos.x=x;a.pos.z=z;}if(players.includes(a))desFere(a,FLR_VIVA.dano,'Raiz','#ff9ccc');else hurtEnemy(a,18,{from:q,knock:1});
    }
    obstacles.push(...q.obs);flrRefazPiso(q);
  }
}
/* ---------- flor do sono ---------- */
function flrFlores(R,i){
  FLR_FLORES[i].forEach(([x,z,ry],n)=>{
    const g=pedraJoint(R.g,x,0,z);g.rotation.y=ry;g.scale.setScalar(1.12);part(g,flrPeca('flor_haste'),pedraBase.peca);
    const s=pedraJoint(g,.5,1.28,.06);part(s,flrPeca('flor_sino'),pedraFixo('flr-sino',()=>new THREE.MeshBasicMaterial({vertexColors:true,color:0xdfe6f4})));part(s,flrPeca('flor_sino_luz'),pedraBase.brilho).castShadow=false;
    const h=R.halo(x+.5*Math.cos(ry),1,z-.5*Math.sin(ry)+.3,2.4,0xcfe0ff,.12);R.obs(x,z,.42);R.sombra(x+.2,z+.15,.9,.6,.4);
    R.fala(()=>{const q=X.flores?.sala===i&&X.flores.L[n],a=q?q.abre:0;s.scale.set(1+.55*a,1+.12*a,1+.55*a);s.rotation.z=.07*Math.sin(S.clock*1.4+x)+(q&&q.fase==='abre'?.12*Math.sin(S.clock*30)*a:0)+.5*a;h.k=.12+.75*a;h.tam=2.4+2.2*a;});
  });
}
function flrAdormece(p){
  if(p.dead||p.invuln>0||p.leap||p.sono>0||S.time<(p.desperto||0))return;
  p.sono=FLR_FLOR.dorme[pedraAjustes.nivel]||1.5;p.sonoVida=p.hp;p.shielding=false;floatText(p.pos.x,2.8,p.pos.z,'Sono','#cfe0ff','big');pedraSom('sono-cai',{x:p.pos.x,z:p.pos.z});
}
function flrAcorda(p){p.sono=0;p.desperto=S.time+FLR_FLOR.protege;p.mesh.rotation.x=0;floatText(p.pos.x,2.8,p.pos.z,'Acordou','#ffffff');}
// Quem dorme não anda, não bate e não esquiva. Qualquer golpe acorda. A leitura do controle passa por aqui em jogadores.js.
const flrControle=(p,I)=>p.sono>0?{...I,mx:0,mz:0,fire:false,shield:false,q:false,e:false,r:false,dash:false}:I;
function flrSonoTick(dt){
  for(const p of players)if(p.sono>0){
    if(p.dead||p.hp<p.sonoVida-.5||(p.sono-=dt)<=0){flrAcorda(p);continue;}
    p.sonoVida=Math.max(p.sonoVida,p.hp);p.mesh.rotation.x=.24+.05*Math.sin(S.clock*2.2);if(Math.random()<dt*3)floatText(p.pos.x+rand(-.2,.4),2.5,p.pos.z,'z','#dfe8ff');
  }
  for(const e of enemies)if(e.sonado){if(e.dead||e.hp<e.sonado){if(!e.dead)e.st.stun=Math.min(e.st.stun,.25);e.sonado=0;}else if(e.st.stun<=0)e.sonado=0;else if(Math.random()<dt*2)floatText(e.pos.x,e.T.h+.3,e.pos.z,'z','#dfe8ff');}
}
function flrFloresTick(dt){
  const v=FLR_FLORES[X.room];if(!v)return;
  const F=X.flores?.sala===X.room?X.flores:(X.flores={sala:X.room,espera:5,L:v.map(([x,z])=>({x,z,fase:'fechada',t:0,abre:0}))});
  const luta=!X.cleared.has(X.room)&&enemies.length>0&&X.wave>0&&(X.room!==5||!X.boss||X.boss.levantou);
  if(luta&&F.L.every(q=>q.fase==='fechada')&&(F.espera-=dt)<=0){
    // Abre a mais perto de um jogador na maior parte das vezes.
    const perto=q=>Math.min(...pedraVivos().map(p=>Math.hypot(p.pos.x-q.x,p.pos.z-q.z)),99),L=F.L.slice().sort((a,b)=>perto(a)-perto(b)),q=Math.random()<.7?L[0]:L[Math.floor(Math.random()*L.length)];
    F.espera=rand(6,9);q.fase='abre';q.t=FLR_FLOR.aviso*(pedraNivel().marca?1.15:1);pedraSom('flor-abre',{x:q.x,z:q.z});
  }
  for(const q of F.L){
    const alvo=q.fase==='fechada'?0:1;q.abre+=(alvo-q.abre)*(1-Math.exp(-(alvo?3.2:2)*dt));if(q.fase==='fechada')continue;
    const r=FLR_FLOR.raio;q.t-=dt;
    if(q.fase==='abre'){
      if(!luta){q.fase='fechada';continue;}
      // O pólen escapa do sino que incha. O alcance não é desenhado no chão.
      if(Math.random()<dt*30){const a=rand(0,TAU);emit(q.x+.5*Math.cos(a),rand(.9,1.6),q.z+.5*Math.sin(a),0xe6eeff,1,{speed:.35,up:.3,life:.6,size:.2,grav:0});}
      if(q.t<=0){q.fase='solta';q.t=FLR_FLOR.nuvem;pedraSom('flor-solta',{x:q.x,z:q.z});ringFx(q.x,q.z,0xdfe8ff,r,.35);for(let k=0;k<34;k++){const a=rand(0,TAU),d=r*Math.sqrt(Math.random());emit(q.x+d*Math.cos(a),rand(.2,1.3),q.z+d*Math.sin(a),k%3?0xdfe6ff:0xfff2b8,1,{speed:.4,up:.35,life:rand(.8,1.4),size:rand(.22,.5),grav:-.05});}}
      continue;
    }
    if(Math.random()<dt*26){const a=rand(0,TAU),d=r*Math.sqrt(Math.random());emit(q.x+d*Math.cos(a),rand(.2,1),q.z+d*Math.sin(a),0xdfe6ff,1,{speed:.2,up:.2,life:.7,size:.34,grav:0});}
    for(const p of players)if(Math.hypot(p.pos.x-q.x,p.pos.z-q.z)<r)flrAdormece(p);
    for(const e of enemies)if(!e.dead&&!e.sonado&&!e.dorme&&e!==X.boss&&e.spawnT<=0&&S.time>(e.desperto||0)&&Math.hypot(e.pos.x-q.x,e.pos.z-q.z)<r){if(e.acao)clearTechnique(e);e.st.stun=Math.max(e.st.stun,FLR_FLOR.inimigo);e.sonado=e.hp;e.desperto=S.time+FLR_FLOR.protege;}
    if(q.t<=0)q.fase='fechada';
  }
}
/* ---------- as salas ---------- */
function flrBoca(R){
  const {M}=flrBase(R,0,{pula:q=>q.z<-1&&q.x>.4&&q.x<10,sol:[[-3.4,-6.4,2.1],[-1,1.6,2.4],[3.4,5.2,1.8],[-6,4.4,1.7]]});
  M.por('gruta',4.6,-.05,-5.2,-.22,.98);M.por('copas',6.9,7.2,-7.2,1,1.15);for(const [x,z,r] of [[2.1,-4.2,1],[1.4,-5.4,1.1],[7,-4.7,1.1],[8.6,-3.4,1.2],[4.6,-6.4,1.9],[9.4,-1.6,.8]])R.obs(x,z,r);
  R.pinta(c=>{const q=c.createRadialGradient(4.5,-5,.3,4.4,-4.4,3.2);q.addColorStop(0,'rgba(10,8,18,.8)');q.addColorStop(1,'rgba(10,8,18,0)');c.fillStyle=q;c.fillRect(0,-9,9,8);});
  M.por('fogueira',-4.6,0,1.9,.3,1);flrObs(R,-4.6,1.9,1,1.5);M.por('mochila',-7.6,0,-.6,.5,1.05);flrObs(R,-7.6,-.6,.75);
  M.por('menir',7.4,0,2.7,-.35,1.12);for(const [x,z,r] of [[7.4,2.7,.95],[6.5,3.3,.6],[8.4,2.9,.7]])flrObs(R,x,z,r,1.5);
  for(const [x,z,k] of [[-6.6,-3.4,.9],[1,-3.2,.8],[8.6,.4,1]])M.por('planta_flor',x,0,z,z,k);for(const [x,z,k] of [[9.4,4,1.1],[-9.6,2.6,1],[-5.2,6.2,.8]])M.por('planta',x,0,z,x,k);
  flrRaios(R,[[-9,-8,2],[-5.6,-8.4,1.3],[-1.4,-9,1.7]]);M.fecha();
}
function flrBosque(R){
  const {M}=flrBase(R,1,{pula:q=>q.z<-5&&q.x>-1&&q.x<7,sol:[[0,6.6,2],[-3,-2,2.2],[4,-1,1.7],[-12,.8,1.8]]});
  M.por('tronco_fundo',2.8,-.1,-9.8,.2,1.02);M.por('copas',2.8,7.9,-10.2,.4,1.7);for(const x of [.4,1.8,3.2,4.8])R.obs(x,-8.1,1.15);
  M.por('toco_raiz',-5.8,-.05,-5,.35,1.12);for(const [x,z,r] of [[-6.6,-5.1,1.15],[-5,-5.1,1.15],[-5.7,-4,1]])flrObs(R,x,z,r,1.4);
  M.por('toco_raiz',9.2,-.05,3.4,-.85,1.12);for(const [x,z,r] of [[9.6,2.8,1.15],[9.6,4.2,1.1],[8.6,3.6,1]])flrObs(R,x,z,r,1.4);
  for(const [x,z,ry,k] of [[-10.6,4,-.25,.9],[-10.4,-2.9,.3,.85]])M.por('raizes_chao',x,-.02,z,ry,k);
  flrVivas(R,1);flrFlores(R,1);
  // Pegadas de javali que cruzam a clareira.
  R.pinta(c=>{for(const [x,z] of [[-3.6,4.4],[-2.7,3.6],[-1.4,2.4],[-.4,1.3],[.4,.1],[1.4,-1.1],[2.1,-2.2],[3.6,.2],[4.4,-.3]]){c.save();c.translate(x,z);c.rotate(.75);c.fillStyle='rgba(44,24,20,.62)';for(const s of [-1,1]){c.beginPath();c.ellipse(s*.12,0,.09,.24,s*.16,0,TAU);c.fill();}c.fillStyle='rgba(190,130,86,.3)';c.fillRect(-.2,.25,.4,.05);c.restore();}});
  for(const [x,z] of [[-7.6,6],[6.8,6],[7,-6.2]])M.por('planta_flor',x,0,z,x,.95);flrRaios(R,[[-9,-9,2.2],[-4.6,-9.4,1.4]]);M.fecha();
}
function flrCharco(R){
  const {M}=flrBase(R,2,{veia:true,sol:[[0,-6.4,2],[1.6,1,2.2],[11.4,1.6,1.8]]});
  for(const q of [[-8.8,-3.2,2.3,1.3],[-9.6,3.4,1.7,1.5],[8.4,5,2,1.1],[8.6,-1.7,1.7,.85]])flrPoca(R,...q);
  M.por('cogumeloA',-8.6,-.05,-5.4,.2,1.05);for(const [x,z,r] of [[-8.6,-5.4,.9],[-7,-4.8,.5]])flrObs(R,x,z,r,2);
  M.por('cogumeloB',-11,-.05,1.2,.5,1.05);flrObs(R,-10.9,1.2,.8,2);M.por('cogumeloB',11,-.05,-3.4,-.4,1.1);flrObs(R,10.9,-3.4,.8,2);
  flrFlores(R,2);for(const [x,z,k] of [[4.4,-6.2,1],[-3.8,-6.6,.9],[3,6.6,.9],[10.2,3.9,.9]])M.por('planta',x,0,z,x,k);
  const chave=pedraJoint(R.g,FLR_CHAVE.x,1.2,FLR_CHAVE.z);part(chave,cisPeca('chave',false,salGlb),pedraBase.peca).scale.setScalar(1.1);const brilho=R.halo(FLR_CHAVE.x,1.2,FLR_CHAVE.z,3,0xffe08a,0);
  R.fala(()=>{chave.visible=X.cleared.has(2)&&!X.key;brilho.k=chave.visible?.5:0;chave.rotation.y=S.clock*1.6;chave.position.y=1.2+.12*Math.sin(S.clock*2.4);});
  R.fala(dt=>{if(pedraSala===R&&Math.random()<dt*4)flrEsporo(rand(-11,11),rand(-6,6),1,.2);});flrRaios(R,[[-6.4,-9,1.9],[3.6,-9.4,1.3]]);M.fecha();
}
function flrSantuario(R){
  const {M}=flrBase(R,3,{muro:true,sol:[[0,4.4,2.2],[-4.4,-2,2],[5,.6,1.6]]});
  M.por('altar',0,-.02,-.5,0,.88);flrObs(R,0,-.5,1.8,1.35);
  for(const [x,z] of [[-3.7,-6],[3.7,-6]]){M.por('coluna',x,0,z,0,1);flrObs(R,x,z,.75);}
  for(const [x,z,ry] of [[-7.6,4.6,.3],[4.4,6.2,1],[8.4,4.2,2]]){M.por('coluna_toco',x,0,z,ry,1);flrObs(R,x,z,.75);}
  M.por('cervo',8,-.05,-3.4,-.55,1.04);flrObs(R,8,-3.4,1.25);
  flrVivas(R,3);const bau=pedraJoint(R.g,FLR_BAU.x+1.6,0,FLR_BAU.z-.4);bau.rotation.y=-.9;part(bau,G('sal-bau',()=>{const E=pedraEscultor();PM.bau(E,true);return E.finish();}),pedraBase.peca).scale.setScalar(1.05);
  flrObs(R,FLR_BAU.x+1.6,FLR_BAU.z-.4,.9);const b=R.halo(FLR_BAU.x+1.6,.95,FLR_BAU.z-.1,2.6,0xffc050,.25);R.fala(()=>{b.k=X.bauEsg?0:X.cleared.has(3)?.5:.2;});
  for(const [x,z,k] of [[-5.2,-6,.9],[6.4,-5.6,.9],[-9,-2.6,.8],[2,7,.8]])M.por(z<-5?'planta_flor':'planta',x,0,z,x,k);
  flrRaios(R,[[-7.4,-9,1.9],[-3,-9.6,1.2]]);M.fecha();
}
function flrClareira(R){
  const {M}=flrBase(R,4,{sol:[[-10,-.8,2],[10,-.8,2],[0,5.4,2.4],[-4,1.8,1.6]]});
  M.por('fonte',0,0,-1.5,0,.95);for(const [x,z,r] of [[0,-1.5,2.2],[-1.2,-1.5,1.5],[1.2,-1.5,1.5]])R.obs(x,z,r);R.sombra(.4,-1,3,2.6,.42);
  const agua=part(R.g,new THREE.CircleGeometry(1.95,28).rotateX(-Math.PI/2),pedraFixo('flr-fonte',()=>new THREE.MeshBasicMaterial({map:canvasTex(256,256,c=>{const q=c.createRadialGradient(128,128,8,128,128,128);q.addColorStop(0,'#c8f8ff');q.addColorStop(.25,'#5fd0ea');q.addColorStop(.65,'#2f98c4');q.addColorStop(1,'#1a6390');c.fillStyle=q;c.fillRect(0,0,256,256);for(let i=1;i<7;i++){c.strokeStyle='rgba(220,250,255,'+(.5-.06*i)+')';c.lineWidth=3;c.beginPath();c.ellipse(128,122,i*19+sr(-3,3),i*17,0,0,TAU);c.stroke();}})})),0,.42,-1.5);agua.userData.unica=true;agua.castShadow=false;
  const queda=part(R.g,new THREE.CylinderGeometry(.3,.42,1.05,10,1,true,-1,2),pedraFixo('flr-bica',()=>new THREE.MeshBasicMaterial({map:flrAguaMapa(),color:0xd4f6ff,side:THREE.DoubleSide})),0,.94,-2.3);queda.userData.unica=true;queda.castShadow=false;
  R.fala(dt=>{agua.scale.setScalar(1+.012*Math.sin(S.clock*2.2));if(pedraSala===R&&Math.random()<dt*16)emit(rand(-.4,.4),.5,-1.8+rand(-.2,.3),0xdffaff,1,{speed:.8,up:1.2,life:.5,size:.16,grav:-4});});
  R.halo(0,1,-1.2,5,0x7fdcff,.26);R.luz(0,1.4,-.6,12,0x7fdcff);
  for(const [x,z] of [[-5.4,-4.4],[5.4,-4.4],[-3.2,5.7],[3.2,5.7]]){M.por('lampiao',x,0,z,x,1);flrObs(R,x,z,.55);desFogo(R,x,.62,z,.72,11);}
  for(const s of [-1,1]){M.por('banco',s*6.9,0,3.2,-s*.95,1);for(const u of [-1.4,-.5,.5,1.4])R.obs(s*(6.9+.35*Math.abs(u))+u*.55,3.2+s*u*.8,.55);R.sombra(s*7.1,3.4,1.9,1.6,.4);}
  for(const [x,z] of [[-3.4,-6],[3.4,-6],[-5.6,6],[5.6,6],[-9,3.4],[9,3.4]])M.por('planta_flor',x,0,z,x,.95);
  flrRaios(R,[[-8,-9,2.1],[-3.4,-9.6,1.4]]);M.fecha();
}
// O Coração muda na segunda fase: a árvore adoece de um lado, a terra racha, um toco se parte e a luz esfria.
const FLR_CEU=[0xd2e6c2,0x3c4c40,1.12,0xffe4a8,1.95,0x0b2730],FLR_CEU_FRIO=[0xb2bedc,0x40304c,1,0xe0d8ff,1.6,0x0d1c30];
function flrCoracao(R){
  const {M}=flrBase(R,5,{veia:true,pula:q=>q.z<-5.6&&q.x>-7&&q.x<8,sol:[[-3,1,2.6],[-6,-2,1.8],[2,4,1.8]]}),Z=-8.2;
  M.por('arvore_oca',0,-.05,Z,0,.92);const antes=flrPoe(R,'veias_antes_luz',[[0,-.05,Z,0,.92]],{luz:true}),depois=flrPoe(R,'veias_depois_luz',[[0,-.05,Z,0,.92]],{luz:true});
  for(const s of [-1,1])for(const [x,z,r] of [[3.2,-7.4,1.1],[4.6,-7.2,.95],[5.7,-7.6,1],[7,-8.4,.9]])if(s<0||x<7)R.obs(s*x,z,r);for(const x of [-1.8,0,1.8])R.obs(x,-9.4,1.3);R.sombra(0,-7.2,3.6,1.9,.55);
  // Ela dorme no oco, de olhos fechados, até a hora de acordar.
  if(!X.cleared.has(5)&&!X.boss){const d=pedraActor('driade');d.position.set(0,0,-8);R.g.add(d);R.fala(dt=>{d.visible=!X.boss;if(d.visible)d.userData.dorme(dt);});}
  FLR_TOCOS.forEach(([x,z],n)=>{if(n)M.por('toco',x,-.03,z,n*1.3,1);flrObs(R,x,z,1.45,1.5);});
  const [tx,tz]=FLR_TOCOS[0],inteiro=flrPoe(R,'toco',[[tx,-.03,tz,.4,1]]),partido=flrPoe(R,'toco_quebrado',[[tx,-.03,tz,0,1]]);
  const racha=part(R.g,flatPlane(),pedraFixo('flr-racha',()=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(1024,640,c=>{
    c.scale(32,32);c.lineCap=c.lineJoin='round';const risco=(x,z,a,l,w)=>{const P=[[x,z]];for(let k=0;k<l;k++){a+=sr(-.35,.35);const b=a+sr(-1,1);x+=.5*Math.cos(b);z+=.36*Math.sin(b);P.push([x,z]);if(w>.1&&sr(0,1)<.3)risco(x,z,a+sr(-1.1,1.1),Math.ceil(l/3),w*.6);}
      for(const [e,cor] of [[2.4,'rgba(26,10,26,.75)'],[1,'#b0246c'],[.35,'#ff7ab8']]){c.strokeStyle=cor;c.lineWidth=w*e*.5;c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();}};
    for(const [x,z,a,l] of [[6.5,8,.4,11],[9,14.5,-.3,12],[17,11.5,.3,12],[23,8,2.6,10],[20,15.4,-.3,11],[14,7.5,.6,9]])risco(x,z,a,l,.16);})})),0,.028,0);racha.scale.set(32,1,20);racha.castShadow=false;racha.renderOrder=1;
  let frio=null;
  R.fala(dt=>{const f=X.coracao||{},c=!!f.racha;antes.visible=!c;depois.visible=racha.visible=c;inteiro.visible=!f.toco;partido.visible=!!f.toco;if(c!==frio&&pedraSala===R){frio=c;setLighting(c?FLR_CEU_FRIO:FLR_CEU);}
    if(c&&pedraSala===R&&Math.random()<dt*5)emit(rand(-13,13),4.4,rand(-8,7),0xf2dcf0,1,{speed:.6,up:-.2,life:3.2,size:.2,grav:-.6});});
  flrVivas(R,5);flrFlores(R,5);for(const [x,z,k] of [[-7.8,-6.2,1],[7.6,-6.9,.8],[-12.2,2.8,1],[12.4,3.4,1],[-4,7,.9],[4,7,.9]])M.por('planta_flor',x,0,z,x,k);
  flrRaios(R,[[-10,-9,2.2],[-6.4,-9.6,1.5]]);M.fecha();
}
// Ondas: tipo, x e z.
const FLR_ROTEIRO=[
  [[['javali',-2.6,-4.4],['javali',3,-1.8]]],
  [[['javali',-3,-5.4],['javali',4,-4.6],['vagalume',.4,-6]],[['javali',-7.4,-1.6],['javali',7,-1],['vagalume',-1.6,-5.8],['vagalume',5.4,-5.4]]],
  [[['cogumelo',-4.4,-3.4],['cogumelo',4,-3.6],['vagalume',0,-5.8]],[['cogumelo',-5.4,.6],['cogumelo',5.6,1.6],['javali',0,-5.4],['vagalume',4,-5.6]]],
  [[['ent',-5,-3.4],['vagalume',3,-4.4]],[['ent',5.4,-1.4],['cogumelo',-5.4,.2],['javali',0,-5.6]]],
  [],
  // Uma onda enquanto ela dorme no oco, e então ela acorda.
  [[['javali',-6,-1.6],['javali',5.6,-1],['vagalume',-3,-4.4],['vagalume',3,-4.4]],[['driade',0,-4.4]]]
];
const FLR_REFORCO=[[0,-4.6],[0,-4],[0,-3],[-3.6,-4.4],[0,3],[0,-3]],FLR_PREMIO=[25,35,40,40,0,140];
PEDRA_REGIOES.floresta=[
  FLR_NOMES,FLR_ROTEIRO,[flrBoca,flrBosque,flrCharco,flrSantuario,flrClareira,flrCoracao],
  FLR_NOMES.map((_,i)=>i===2?[0xc4dcd0,0x38483e,1.08,0xffdca0,1.75,0x0a232c]:FLR_CEU),
  FLR_NOMES.map(()=>({vento:.3,agua:.1,tocha:0,fundo:.2,ev:[]})),
  FLR_NOMES.map(()=>'ponte')
];
function flrVence(i){
  X.cleared.add(i);S.rooms=X.cleared.size;S.gold+=FLR_PREMIO[i];jorSalaVencida(i);
  for(const p of players)if(p.dead)revive(p,.35);
}
function flrTick(dt){
  const i=X.room,fim=i===ESG_FIM;
  // Sala sem luta já entra vencida, para o caminho não fechar com alguém ainda nele.
  if(!FLR_ROTEIRO[i].length&&!X.cleared.has(i)){flrVence(i);if(CT.ligado)ctGrade();}
  for(const p of players){pedraSegura(p);p.speedMul=1;}for(const e of enemies)if(!e.dead&&!e.sob)pedraSegura(e);
  flrVivasTick(dt);flrFloresTick(dt);flrSonoTick(dt);flrAguaMapa().offset.y+=dt*.55;
  if(i===2&&X.cleared.has(2)&&!X.key&&players.some(p=>!p.dead&&d2(p.pos,FLR_CHAVE)<2.2)){X.key=true;pedraSom('chaves');pedraAviso('Chave do Coração','A passagem da Clareira para o Coração abriu');}
  if(X.cleared.has(i)||enemies.length||(X.wait-=dt)>0)return;
  const leva=FLR_ROTEIRO[i][X.wave++];
  if(leva){
    if(X.wave>1)for(const p of players)if(!p.dead&&p.hp<p.maxHp){const cura=Math.min(pedraNivel().cura,p.maxHp-p.hp);p.hp+=cura;floatText(p.pos.x,2.7,p.pos.z,'+'+Math.ceil(cura),'#9dffc8');}
    const chefe=leva[0][0]==='driade',lista=leva.slice();if(pedraNivel().extra&&!chefe)lista.push([X.wave%2?'vagalume':'javali',...FLR_REFORCO[i]]);
    // Quem desce da Clareira entra pelo norte, e a onda nasce do outro lado da sala.
    const norte=!chefe&&centroid(pedraVivos()).z<-3;
    lista.forEach(([tipo,x,z],j)=>{if(norte&&!blocked(x,3.2-z*.35,1.1))z=3.2-z*.35;const e=spawnEnemy(tipo,x,z);e.atk+=.3*j;if(!chefe){flrFolhas(x,z,14,1.4);flrTerra(x,z,8);}if(!j&&!chefe)pedraSom('mata-mexe',{x,z});});
    if(chefe){X.boss=enemies.at(-1);X.boss.spawnT=0;X.boss.mesh.scale.setScalar(X.boss.baseScale);X.coracao={};banner('Sylvara','O Coração da Floresta');}else pedraCompanhia(['javali','vagalume']);
    X.wait=1.2;return;
  }
  flrVence(i);
  if(FLR_ROTEIRO[i].length){pedraCura(pedraNivel().cura);banner(FLR_NOMES[i]+(fim?' em paz':' livre'),'+'+FLR_PREMIO[i]+' ouro');pedraSom(fim?'vitoria':'grade',{x:0,z:0,vol:.6});}
}
const flrAcoes=()=>{
  const lista=[],i=X.room;if(!X.cleared.has(i))return lista;
  if(i===2&&!X.fresta&&pedraPertoDe(FLR_TRONCO,3))lista.push({key:'H',label:'Afastar as folhas do tronco oco',run(){X.fresta=true;ctRefaz();shake(.2);flrFolhas(FLR_TRONCO.x,FLR_TRONCO.z,24,1.2);pedraAviso('Passagem secreta','Uma trilha escondida até o Santuário Musgoso');}});
  if(i===3&&!X.bauEsg&&pedraPertoDe(FLR_BAU,2.6))lista.push({key:'T',label:'Abrir o baú',run(){
    X.bauEsg=true;pedraOuro(90,FLR_BAU.x,FLR_BAU.z+.6);for(const p of players)if(!p.dead)p.hp=p.maxHp;pedraSom('moeda');pedraAviso('Oferenda do Santuário','90 de ouro e vida cheia');
  }});
  return lista;
};
const flrMapa=()=>'<b>Floresta Antiga</b> '+S.rooms+' de 6'+salMapa(FLR_PONTOS,FLR_LINHAS,[2,3])+'<span>Ouro '+S.gold+(X.key?' · Chave do Coração':'')+'</span>';
if(florNova&&new URLSearchParams(location.search).has('floresta'))pedraRegiao('floresta');
// Entrada direta: o Coração com o que o grupo do Skarn leva. A onda antes da chefe fica de fora.
function flrLutaSylvara(){
  gelLutaSkarn();X.percorridas=28;X.coracao={};
}
