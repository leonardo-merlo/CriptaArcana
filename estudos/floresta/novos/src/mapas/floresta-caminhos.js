/* ---------- Floresta Antiga no mapa contínuo: lugar das salas, caminhos e mata em volta ---------- */
// Usa a base de continuo.js. Cada lance tem oito degraus e sobe 2,4. As alturas são as da ficha.
const FLR_LANCE=4.8;
CONTINUO.floresta={
  salas:{0:{x:0,y:0,z:0},1:{x:-3,y:1.8,z:-28},2:{x:-43,y:.6,z:-28},3:{x:37,y:4.2,z:-32},4:{x:-3,y:6.6,z:-60,calma:true},5:{x:-3,y:9,z:-88}},
  ligas:[
    {a:0,b:1,ladoA:'norte',ladoB:'sul',trechos:[{x0:-5,x1:-1,z0:-20,z1:-8,y:0,sobe:['z',-10.5,-17.5,1.8,0]}]},
    {a:1,b:2,ladoA:'oeste',ladoB:'leste',trechos:[{x0:-29,x1:-17,z0:-29,z1:-25,y:.6,sobe:['x',-26.6,-19.4,1.8,0]}]},
    {a:1,b:3,ladoA:'leste',ladoB:'oeste',pedra:true,trechos:[{x0:11,x1:23,z0:-33,z1:-29,y:1.8,sobe:['x',14.6,14.6+FLR_LANCE,4.2,8]}]},
    {a:2,b:4,ladoA:'norte',ladoB:'oeste',trechos:[{x0:-45,x1:-41,z0:-47,z1:-36,y:.6,sobe:['z',-39.4,-39.4-FLR_LANCE,3,8]},{x0:-45,x1:-41,z0:-63,z1:-47,y:3,sobe:['z',-48.4,-48.4-FLR_LANCE,5.4,8]},{x0:-45,x1:-17,z0:-63,z1:-59,y:5.4,sobe:['x',-38,-25,6.6,0]}],fogos:[[-46.6,-46],[-46.4,-64.4],[-30,-64.6]]},
    {a:3,b:4,ladoA:'norte',ladoB:'leste',pedra:true,trechos:[{x0:35,x1:39,z0:-63,z1:-40,y:4.2,sobe:['z',-44,-44-FLR_LANCE,6.6,8]},{x0:11,x1:39,z0:-63,z1:-59,y:6.6}],fogos:[[40.4,-64.4],[25,-64.6]]},
    {a:4,b:5,ladoA:'norte',ladoB:'sul',trechos:[{x0:-5,x1:-1,z0:-80,z1:-68,y:6.6,sobe:['z',-71.4,-71.4-FLR_LANCE,9,8]}]},
    // A trilha do tronco oco passa por trás do Bosque. Tem a largura dos outros caminhos, e curvas (x, z, raio e altura) põe um barranco redondo por dentro de cada quina, para o herói deslizar em vez de parar no canto.
    {a:2,b:3,ladoA:'norte',ladoB:'norte',segredo:true,se:()=>!!X.fresta,curvas:[[-31,-38,3,.6],[25,-38,3,4.2]],trechos:[{x0:-38,x1:-34,z0:-42,z1:-34,y:.6},{x0:-38,x1:-31,z0:-45,z1:-38,y:.6},{x0:-38,x1:32,z0:-45,z1:-41,y:.6,sobe:['x',-26,20,4.2,0]},{x0:25,x1:32,z0:-45,z1:-38,y:4.2},{x0:28,x1:32,z0:-42,z1:-38,y:4.2}]}
  ],
  dentro:(i,x,z)=>salDentroDe(flrPts(i),x,z),
  caminho:flrCaminho,longe:flrVolta
};
const flrCurvas=[],flrPts=i=>flrCurvas[i]??=salCurva(FLR_FORMAS[i]);
let flrCampo=null;
// Um campo só para o mapa inteiro. Em cada ponto: D, a distância até o piso mais perto; F, a altura desse piso; H, o chão da mata.
function flrFazCampo(){
  const M=CONTINUO.floresta,passo=1.25,X0=-80,Z0=-122,nx=126,nz=120,n=(nx+1)*(nz+1),H=new Float32Array(n),D=new Float32Array(n),F=new Float32Array(n);
  const salas=Object.entries(M.salas).map(([i,s])=>({...s,pts:flrPts(+i)})),trechos=M.ligas.flatMap(l=>l.trechos.map(t=>[t,l.segredo?1.6:2.4]));
  const onda=(x,z)=>.9*Math.sin(x*.31+1)*Math.cos(z*.27+.6)+.5*Math.sin(x*.7-z*.5);
  for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){
    const x=X0+a*passo,z=Z0+b*passo,q=b*(nx+1)+a;let d=1e9,s=0,sy=0;
    const junta=(e,y,raio)=>{if(e<d)d=e;const w=1/(Math.max(0,e)+raio)**3;s+=w;sy+=w*y;};
    for(const [t] of trechos){const cx=clamp(x,t.x0,t.x1),cz=clamp(z,t.z0,t.z1);junta(Math.hypot(x-cx,z-cz),ctAltura(t,cx,cz),1);}
    for(const v of salas){
      const px=x-v.x,pz=z-v.z;let e=1e9;
      if(Math.abs(px)<40&&Math.abs(pz)<34){for(let i=0,j=v.pts.length-1;i<v.pts.length;j=i++){const [g,h]=v.pts[j],[c,f]=v.pts[i],l=(c-g)**2+(f-h)**2||1,t=clamp(((px-g)*(c-g)+(pz-h)*(f-h))/l,0,1);e=Math.min(e,Math.hypot(px-g-(c-g)*t,pz-h-(f-h)*t));}if(salDentroDe(v.pts,px,pz))e=-e;junta(e,v.y,1);}
    }
    D[q]=d;F[q]=s?sy/s:0;
    // A trilha escondida corre no meio da mata, por isso o chão chega mais perto dela.
    H[q]=F[q]-6.2+onda(x,z);
  }
  flrCampo={passo,X0,Z0,nx,nz,H,D,F,em(V,x,z){const a=clamp((x-X0)/passo,0,nx-.001),b=clamp((z-Z0)/passo,0,nz-.001),i=a|0,j=b|0,u=a-i,v=b-j,q=j*(nx+1)+i;return (V[q]*(1-u)+V[q+1]*u)*(1-v)+(V[q+nx+1]*(1-u)+V[q+nx+2]*u)*v;}};
  // As árvores do mapa inteiro, sempre as mesmas. Perto da frente de um piso só entram copas baixas, para não cobrir quem anda.
  const rnd=pedraSorte(511),lista=flrCampo.arvores=[];
  // Cachoeiras atrás das salas. Nada cresce na frente delas.
  const quedas=flrCampo.quedas=Object.values(M.salas).flatMap(s=>[[-13,-17],[13.5,-17.5],[20,-15],[-21,-14]].map(([a,b])=>[s.x+a,s.z+b])).filter(([x,z],k,L)=>flrCampo.em(D,x,z)>3&&[1,2,3,4].every(k=>flrCampo.em(D,x,z+k)>1.4)&&!L.slice(0,k).some(q=>Math.hypot(q[0]-x,q[1]-z)<6));
  const casas=new Map(),perto=(x,z)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of casas.get(Math.floor(x/3)+i+','+(Math.floor(z/3)+j))||[])if(Math.hypot(q[0]-x,q[1]-z)<2.9)return true;return false;};
  for(let t=0;t<9000;t++){
    const x=X0+rnd()*nx*passo,z=Z0+rnd()*nz*passo,d=flrCampo.em(D,x,z);if(d<2.7||d>24||perto(x,z)||quedas.some(q=>Math.abs(q[0]-x)<2.3&&z>q[1]-1.2&&z<q[1]+6))continue;
    const frente=[2,4,6,8,10,12].some(k=>flrCampo.em(D,x,z-k)<.4),q=rnd(),k=.8+.6*rnd(),y=flrCampo.em(H,x,z),f=flrCampo.em(F,x,z);
    const nome=frente?'copas':q<.12?'arvoreA':q<.26?'arvoreB':'copas';
    const c=casas,chave=Math.floor(x/3)+','+Math.floor(z/3);if(!c.has(chave))c.set(chave,[]);c.get(chave).push([x,z]);
    lista.push({nome,x,z,y:nome==='copas'?frente?Math.min(y+1.2+rnd()*1.4,f-3.1):y+3.2:y,ry:rnd()*6,k:frente?Math.min(k,1.1):k+.3,d,luz:.4+.22*rnd()});
  }
}
// A mata do mapa inteiro, montada uma vez só. Vai em pedaços, para a câmera desenhar só os que vê.
function flrVolta(R){
  if(!flrCampo)flrFazCampo();
  const {passo,X0,Z0,nx,nz,H,D,em,arvores,quedas}=flrCampo,c=new THREE.Color(),claro=new THREE.Color(0x27503f),escuro=new THREE.Color(0x122c33),fundo=new THREE.Color(0x0c2530),azul=new THREE.Color(0x4a7f9c),sol=new THREE.Color(0xf2dcc0),NA=14,NB=12;
  for(let B=0;B<nz;B+=NB)for(let A=0;A<nx;A+=NA){
    const pos=[],cor=[],idx=[],de=new Map(),ponto=(a,b)=>{
      const q=b*(nx+1)+a;if(de.has(q))return de.get(q);
      const k=clamp(.5+(H[q]-H[Math.min(nz,b+1)*(nx+1)+Math.min(nx,a+1)])*.6,0,1),d=Math.max(0,D[q]),n=pos.length/3;
      c.copy(escuro).lerp(claro,k*.8).multiplyScalar(.45+.55*THREE.MathUtils.smoothstep(d,.4,5)).lerp(fundo,THREE.MathUtils.smoothstep(d,7,20)*.85);
      pos.push(X0+a*passo,H[q],Z0+b*passo);cor.push(c.r,c.g,c.b);de.set(q,n);return n;
    };
    let perto=false;
    for(let b=B;b<Math.min(nz,B+NB);b++)for(let a=A;a<Math.min(nx,A+NA);a++){
      const d=D[b*(nx+1)+a];if(d<26)perto=true;if(d<-3)continue;
      const p=ponto(a,b),r=ponto(a+1,b),s=ponto(a,b+1),t=ponto(a+1,b+1);idx.push(p,s,r,r,s,t);
    }
    // Pedaço longe de tudo não aparece na câmera.
    if(!perto||!idx.length)continue;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));g.setIndex(idx);
    const m=part(R.g,g,flrLonge());m.userData.unica=true;m.castShadow=m.receiveShadow=false;
    const lotes={},dentro=(x,z)=>x>=X0+A*passo&&x<X0+(A+NA)*passo&&z>=Z0+B*passo&&z<Z0+(B+NB)*passo;
    for(const v of arvores)if(dentro(v.x,v.z))(lotes[v.nome]||=[]).push([v.x,v.y,v.z,v.ry,v.k,new THREE.Color().copy(sol).lerp(azul,clamp(.56+v.d*.03,0,.95)).multiplyScalar(v.luz)]);
    for(const n in lotes)flrMata(R,n,lotes[n]);
  }
  const agua=pedraFixo('flr-queda',()=>new THREE.MeshBasicMaterial({map:flrAguaMapa(),side:THREE.DoubleSide,color:0x7fb0c0}));
  // Cada queda sai de um paredão e some em pedras no pé.
  const pedra=new THREE.Color(0x587a86),pes=[];
  for(const [x,z] of quedas){
    for(const [a,b,h,k] of [[-1.3,-2.1,3.4,3],[1.3,-2.2,3.8,3],[0,-2.6,1.2,3.4]])pes.push([x+a,em(H,x,z)+h,z+b,x+a,k,pedra]);
    const y=em(H,x,z),v=[],u=[],f=[];[[y+7,-1],[y+6.9,-.6],[y+3.6,-.35],[y-.4,0]].forEach(([h,dz],n)=>{for(const s of [-1,1]){v.push(x+s*.6,h,z+dz);u.push(s/2+.5,n*.55);}if(n)f.push(2*n-2,2*n-1,2*n,2*n-1,2*n+1,2*n);});
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.setIndex(f);const o=part(R.g,q,agua);o.userData.unica=true;o.castShadow=o.receiveShadow=false;
  }  if(pes.length)flrMata(R,'penhasco',pes);
}
/* ---------- caminhos ---------- */
function flrCaminho(R,def){
  const {rnd}=R,M=flrMonte(R),estreito=def.segredo;
  for(const t of def.trechos){
    // Terra batida que acompanha a altura. Embaixo dos degraus ela desce e fica escondida.
    const [eixo,de,ate,y2,deg]=t.sobe||[],W=t.x1-t.x0+1.4,H=t.z1-t.z0+1.4,nx=Math.round(W*2),nz=Math.round(H*2),g=new THREE.PlaneGeometry(W,H,nx,nz).rotateX(-Math.PI/2).translate((t.x0+t.x1)/2,0,(t.z0+t.z1)/2),p=g.attributes.position,u=g.attributes.uv,cor=[];
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),z=p.getZ(k),cx=clamp(x,t.x0,t.x1),cz=clamp(z,t.z0,t.z1),fora=Math.hypot(x-cx,z-cz),c=deg&&((eixo==='x'?x:z)-de)/(ate-de),y=deg?c<=0?t.y:c>=1?y2:t.y+(y2-t.y)*c-.5:ctAltura(t,cx,cz);
      p.setY(k,y-.03-fora*.4);u.setXY(k,x/5,z/5);const v=1.05-.4*Math.min(1,fora)+.08*Math.sin(x*1.7)*Math.cos(z*1.3);cor.push(v,v,v);
    }
    // Por trás do barranco da curva não há terra.
    if(def.curvas){const q=g.index.array,I=[],fora=k=>def.curvas.some(([a,b,r])=>{const u=(p.getX(k)-a)*(a<0?-1:1),v=b-p.getZ(k),d=Math.hypot(u,v);return d<r-.7||(u<.3||v<.3)&&d<r+.2;});for(let k=0;k<q.length;k+=3)if(!(fora(q[k])&&fora(q[k+1])&&fora(q[k+2])))I.push(q[k],q[k+1],q[k+2]);g.setIndex(I);}
    g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));g.computeVertexNormals();
    const m=part(R.g,g,flrTerraMat());m.userData.unica=true;m.castShadow=false;m.receiveShadow=true;
    if(deg){
      const s=Math.sign(ate-de),L=eixo==='x'?[s,0]:[0,s],x=eixo==='x'?de:(t.x0+t.x1)/2,z=eixo==='x'?(t.z0+t.z1)/2:de;
      M.por(def.pedra?'escada_pedra_sobe':'escada_sobe',x,t.y-.01,z,flrGiro(L),1);
    }
    // Pedra que segura o caminho por baixo, só onde a câmera vê.
    const comprido=t.x1-t.x0>t.z1-t.z0;
    if(!estreito)for(let k=0;k<(comprido?t.x1-t.x0:t.z1-t.z0);k+=2.1)for(const s of [-1,1]){
      const x=comprido?t.x0+k+.9:s<0?t.x0-.7:t.x1+.7,z=comprido?s<0?t.z0-.7:t.z1+.7:t.z0+k+.9;
      if(comprido&&s<0||def.trechos.some(q=>q!==t&&ctTrecho({trechos:[q]},x,z,.6))||[def.a,def.b].some(v=>{const w=CT.mapa.salas[v];return CT.mapa.dentro(v,(x-w.x)*.9,(z-w.z)*.9);}))continue;
      const y=ctAltura(t,clamp(x,t.x0,t.x1),clamp(z,t.z0,t.z1));M.por(rnd()<.5?'penhasco':'penhascoB',x,y-.75+rnd(-.2,.05),z,rnd(0,6),rnd(.7,.9));
    }
  }
  // Raízes trançadas na beira. Nos degraus o corrimão da própria escada faz esse papel.
  let conta=0;
  for(const {x,z,nx,nz,t,y,w} of ctBeiras(def,estreito?1.9:2.3)){
    if(def.curvas?.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.3))continue;
    const [eixo,de,ate,,deg]=t.sobe||[],k=deg?((eixo==='x'?x:z)-de)/(ate-de):-9,lado=eixo==='x'?nz:nx;
    if(deg&&lado&&k>-.22&&k<1.25)continue;
    const frente=nz>0,ry=Math.atan2(-nx,-nz);conta++;
    if(estreito){M.por(['planta','moita_musgo','planta_flor','rochaB'][Math.floor(rnd(0,4))],x+nx*.75,y-.12,z+nz*.75,rnd(0,6),frente?.8:1.1);if(!frente&&conta%5===0)M.por('cogumeloB',x+nx*1.5,y-.2,z+nz*1.5,rnd(0,6),.6);continue;}
    M.por(conta%2?'beiraA':'beiraB',x+nx*.35,y-.1,z+nz*.35,ry,(frente?.72:.84)*w/2.3);
    if(!frente&&rnd()<.6)M.por('rochaB',x+nx*1.7,y-.6,z+nz*1.7,rnd(0,6),rnd(.7,.95));
    if(rnd()<.5)M.por(rnd()<.4?'planta_flor':'planta',x+nx*(frente?1:.05),y-(frente?.12:0),z+nz*(frente?1:.05),rnd(0,6),rnd(.65,.95));
  }
  for(const [x,z,r,y] of def.curvas||[]){
    R.obs(x,z,r);const s=x<0?-1:1;
    for(let k=0;k<4;k++){const a=(k+.5)*Math.PI/8,u=s*Math.cos(a),v=-Math.sin(a);M.por(k%2?'beiraA':'beiraB',x+u*(r-.35),y-.1,z+v*(r-.35),Math.atan2(u,v),.6);}
    for(const [a,b,k] of [[.9,-1,.95],[1.7,-.5,.7],[.4,-1.9,.7]])M.por('rochaB',x+s*a,y-.35,z+b,a*7,k);
    for(const [a,b,k] of [[1.5,-.3,.8],[.3,-1.6,.8]])M.por('penhasco',x+s*a,y-.95,z+b,a*4,k);
    for(const [a,b] of [[1.5,-1.4],[.5,-.3],[2.1,-.1]])M.por('moita_musgo',x+s*a,y-.1,z+b,b*5,1.2);
  }
  for(const [x,z] of def.fogos||[]){const t=def.trechos.reduce((m,q)=>{const e=Math.hypot(x-clamp(x,q.x0,q.x1),z-clamp(z,q.z0,q.z1));return !m||e<m[0]?[e,q]:m;},null)[1],y=ctAltura(t,clamp(x,t.x0,t.x1),clamp(z,t.z0,t.z1));M.por('rochaB',x,y-1,z,x,1);M.por('lampiao',x,y+.05,z,x,1);desFogo(R,x,y+.67,z,.7,12);}
  M.fecha();
  // Uma raiz viva sobe do chão e fecha o caminho durante a luta, ou enquanto falta a chave.
  ctPortoes(R,def,(g,largo)=>{
    const m=pedraJoint(g,0,0,0),k=largo/4.1;m.scale.set(k,Math.max(.8,k),Math.max(.8,k));part(m,flrPeca('raiz_viva'),pedraBase.peca).receiveShadow=true;part(m,flrPeca('raiz_viva_luz'),pedraBase.brilho).castShadow=false;
    return v=>{m.position.y=-1.7*(1-v);};
  });
}
