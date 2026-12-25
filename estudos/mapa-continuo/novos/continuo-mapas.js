/* ---------- mapa contínuo: os mapas ---------- */
const CONTINUO={};
// Todos os pontos da beira de um caminho que não dão para outro trecho nem para uma sala. n aponta para fora.
function ctBeiras(def,passo){
  const lista=[],M=CT.mapa,naSala=(x,z)=>[def.a,def.b].some(v=>{const s=M.salas[v];return Math.abs(x-s.x)<16&&Math.abs(z-s.z)<10&&M.dentro(v,(x-s.x)*.97,(z-s.z)*.97);});
  for(const t of def.trechos)for(const [nx,nz] of [[0,-1],[0,1],[-1,0],[1,0]]){
    const a=nx?t.z0:t.x0,b=nx?t.z1:t.x1,n=Math.max(1,Math.round((b-a)/passo)),w=(b-a)/n;
    for(let k=0;k<n;k++){
      const u=a+(k+.5)*w,x=nx?nx<0?t.x0:t.x1:u,z=nz?nz<0?t.z0:t.z1:u;
      if(def.trechos.some(q=>q!==t&&x+nx*.4>q.x0-.1&&x+nx*.4<q.x1+.1&&z+nz*.4>q.z0-.1&&z+nz*.4<q.z1+.1)||naSala(x+nx*.3,z+nz*.3))continue;
      // As pontas abertas para a sala não levam muro.
      const fim=[def.a,def.b].some(v=>{const [ux,uz]=PORTA_LADOS[ctLado(def,v)];return t===ctPonta(def,v)&&nx===-ux&&nz===-uz;});
      if(!fim)lista.push({x,z,nx,nz,w,t,y:ctAltura(t,x,z)});
    }
  }
  return lista;
}

// Um caminho por linhas: sai da porta de a, vira em cada valor de voltas (x e z alternados) e chega na porta de b.
// Porta: lado e centro da abertura, nas coordenadas da sala. Centro inteiro dá caminho de 4 de largura e centro com meio dá 3.
const CT_LETRA={N:'norte',S:'sul',O:'oeste',L:'leste'};
function ctLiga(dentro,salas,a,portaA,b,portaB,voltas=[],mais={}){
  const porta=(i,p)=>{
    const lado=CT_LETRA[p[0]],[ux,uz]=PORTA_LADOS[lado],c=+p.slice(1),s=salas[i];let d=ux?16:10;
    while(!dentro(i,ux?d:c,uz?uz*d:c))d-=.25;
    d=Math.floor(d-1.5);return ux?{lado,eixo:'x',c:s.z+c,ini:s.x+ux*d}:{lado,eixo:'z',c:s.x+c,ini:s.z+uz*d};
  };
  const A=porta(a,portaA),B=porta(b,portaB),meia=c=>c%1?1.5:2,pernas=[];
  // A última volta é a própria porta de b, e pode ficar de fora da lista.
  if((voltas.length%2===1)===(A.eixo===B.eixo))voltas=[...voltas,B.c];
  if((voltas.length?voltas.at(-1):A.c)!==B.c)throw Error('Portas desalinhadas entre '+a+' e '+b);
  // Cada perna tem o eixo em que anda, o centro no outro eixo e os dois extremos.
  const centros=[A.c,...voltas,B.c];let eixo=A.eixo;
  for(let k=0;k<=voltas.length;k++){
    const ultimo=k===voltas.length,c=k?centros[k]:A.c,de=k?centros[k-1]:A.ini,ate=ultimo?B.ini:centros[k+1];
    pernas.push({eixo,c:ultimo&&k?B.c:c,de,ate,m0:k?meia(centros[k-1]):0,m1:ultimo?0:meia(centros[k+1])});eixo=eixo==='x'?'z':'x';
  }
  if(pernas.at(-1).eixo!==B.eixo)throw Error('Caminho torto entre '+a+' e '+b);
  const ya=salas[a].y,yb=salas[b].y,dy=yb-ya,n=Math.round(Math.abs(dy)/.24),fundo=n*.5;
  // A escada fica no meio da perna que tem mais espaço fora das salas.
  const fora=pernas.map(p=>{let lo=Math.min(p.de,p.ate)+(p.de<p.ate?p.m0:p.m1),hi=Math.max(p.de,p.ate)-(p.de<p.ate?p.m1:p.m0);
    for(const i of [a,b]){const s=salas[i],q=p.eixo==='x'?s.x:s.z,r=p.eixo==='x'?16:10,o=p.eixo==='x'?s.z:s.x,w=p.eixo==='x'?10:16;if(Math.abs(p.c-o)>w)continue;if(q<(p.de+p.ate)/2)lo=Math.max(lo,q+r);else hi=Math.min(hi,q-r);}
    return [lo,hi];}),onde=fora.reduce((m,q,k)=>q[1]-q[0]>fora[m][1]-fora[m][0]?k:m,0);
  if(fora[onde][1]-fora[onde][0]<fundo)throw Error('Sem espaço para a escada entre '+a+' e '+b);
  const trechos=pernas.map((p,k)=>{
    const s=Math.sign(p.ate-p.de)||1,m=meia(p.c),i0=p.de-s*p.m0,i1=p.ate+s*p.m1,lo=Math.min(i0,i1),hi=Math.max(i0,i1),y=k<onde?ya:k>onde?yb:Math.min(ya,yb);
    const t=p.eixo==='x'?{x0:lo,x1:hi,z0:p.c-m,z1:p.c+m,y}:{x0:p.c-m,x1:p.c+m,z0:lo,z1:hi,y};
    if(k===onde&&n){const meio=(fora[k][0]+fora[k][1])/2,sobe=dy>0?s:-s;t.sobe=[p.eixo,meio-sobe*fundo/2,meio+sobe*fundo/2,Math.max(ya,yb),n];}
    return t;
  });
  return {a,b,ladoA:A.lado,ladoB:B.lado,trechos,...mais};
}

/* ---------- Templo no Deserto ---------- */
// As alturas são as da ficha. Entre as salas de cima e o Santuário o caminho dá a volta por trás do Pórtico, como na planta.
CONTINUO.deserto={
  salas:{0:{x:0,y:0,z:0},1:{x:0,y:1.2,z:-28},2:{x:0,y:3,z:-54,calma:true},3:{x:-34,y:4.2,z:-54},4:{x:34,y:1.8,z:-54},5:{x:0,y:6,z:-84}},
  ligas:[
    {a:0,b:1,ladoA:'norte',ladoB:'sul',areia:true,trechos:[{x0:-2,x1:2,z0:-20,z1:-8,y:0,sobe:['z',-10.2,-17.8,1.2,0]}]},
    {a:1,b:2,ladoA:'norte',ladoB:'sul',areia:true,trechos:[{x0:-3,x1:3,z0:-46,z1:-36,y:1.2,sobe:['z',-39.5,-42.5,3,6]}]},
    {a:2,b:3,ladoA:'oeste',ladoB:'leste',trechos:[{x0:-23,x1:-12,z0:-55,z1:-51,y:3,sobe:['x',-16,-18,4.2,4]}]},
    {a:2,b:4,ladoA:'leste',ladoB:'oeste',trechos:[{x0:12,x1:23,z0:-55,z1:-51,y:1.8,sobe:['x',18,16,3,4]}]},
    {a:3,b:5,ladoA:'norte',ladoB:'sul',trechos:[{x0:-36,x1:-32,z0:-72,z1:-62,y:4.2,sobe:['z',-64.5,-67.5,6,6]},{x0:-36,x1:-7,z0:-72,z1:-68,y:6},{x0:-11,x1:-7,z0:-77,z1:-68,y:6}],fogos:[[-37.1,-73.1],[-21,-73.2],[-6,-67]]},
    {a:4,b:5,ladoA:'norte',ladoB:'sul',trechos:[{x0:32,x1:36,z0:-72,z1:-62,y:1.8,sobe:['z',-64.3,-67.8,3.9,7]},{x0:7,x1:36,z0:-72,z1:-68,y:3.9,sobe:['x',30,26.5,6,7]},{x0:7,x1:11,z0:-77,z1:-68,y:6}],fogos:[[37.1,-73.1],[21,-73.2],[6,-67]]},
    {a:1,b:4,ladoA:'leste',ladoB:'sul',areia:true,segredo:true,se:()=>!!X.fresta,trechos:[{x0:12,x1:35,z0:-31,z1:-28,y:1.2,sobe:['x',20,21,1.8,2]},{x0:33,x1:35,z0:-46,z1:-28,y:1.8}],fogos:[[36,-27.2]]}
  ],
  dentro:(i,x,z)=>salDentroDe(ctDesPts(i),x,z),
  caminho:ctDesCaminho,longe:ctDesDunas
};
const ctDesCurvas=[],ctDesPts=i=>ctDesCurvas[i]??=salCurva(DES_FORMAS[i]);
let ctDesCampo=null;
// Um só tapete de dunas para o mapa inteiro: em cada ponto, a altura das salas e caminhos próximos, com a duna subindo longe deles.
function ctDesFaz(){
  const M=CONTINUO.deserto,passo=.8,X0=-64,Z0=-114,nx=160,nz=176,n=(nx+1)*(nz+1),H=new Float32Array(n),D=new Float32Array(n),I=new Float32Array(n);
  const salas=Object.entries(M.salas).map(([i,s])=>({...s,i:+i,pts:ctDesPts(+i)})),trechos=M.ligas.flatMap(l=>l.trechos.map(t=>({t,i:l.a>1||l.b>2&&!l.segredo?1:0})));
  for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){
    const x=X0+a*passo,z=Z0+b*passo,q=b*(nx+1)+a;let d=1e9,s=0,sy=0,si=0;
    const junta=(e,y,dentro)=>{d=Math.min(d,e);const w=1/(Math.max(0,e)+.35)**3;s+=w;sy+=w*y;si+=w*dentro;};
    for(const {t,i} of trechos){const cx=clamp(x,t.x0,t.x1),cz=clamp(z,t.z0,t.z1),e=Math.hypot(x-cx,z-cz)-.5;if(e<26)junta(e,ctAltura(t,cx,cz),i);}
    for(const v of salas){const fora=Math.hypot(Math.max(0,Math.abs(x-v.x)-16),Math.max(0,Math.abs(z-v.z)-10));if(fora<Math.min(26,d+9))junta(desFora(v.pts,[],x-v.x,z-v.z),v.y,v.i>2?1:0);}
    if(!s){s=1;d=30;}
    const k=THREE.MathUtils.smoothstep(d,.4,7.5);
    D[q]=d;I[q]=si/s;H[q]=sy/s+(d<.2?-1.5:-1.05+k*desRuido(x+17,z+9)*1.15);
  }
  ctDesCampo={passo,X0,Z0,nx,nz,H,D,I,em(V,x,z){const a=clamp((x-X0)/passo,0,nx-.001),b=clamp((z-Z0)/passo,0,nz-.001),i=a|0,j=b|0,u=a-i,v=b-j,q=j*(nx+1)+i;return (V[q]*(1-u)+V[q+1]*u)*(1-v)+(V[q+nx+1]*(1-u)+V[q+nx+2]*u)*v;}};
}
function ctDesDunas(R){
  if(!ctDesCampo)ctDesFaz();
  const {passo,X0,Z0,nx,nz,H,D,I,em}=ctDesCampo,c=new THREE.Color(),nv=new THREE.Vector3();let pos,cor,idx,de;
  const claro=new THREE.Color(0xb07c5a),escuro=new THREE.Color(0x5b3a4c),fim=[new THREE.Color(0x35203c),new THREE.Color(0x211631)],f=new THREE.Color(),sol=new THREE.Vector3(8,22,10).normalize();
  // A luz do céu e do sol já fica pintada, para a placa de vídeo não refazer a conta das tochas em cada ponto.
  const luz=[1,4].map(k=>{const [ceu,terra,forca,sc,sf]=PEDRA_REGIOES.deserto[3][k];return {ceu:new THREE.Color(ceu),terra:new THREE.Color(terra),forca,sc:new THREE.Color(sc),sf};});
  const ponto=(a,b)=>{
    const q=b*(nx+1)+a;if(de.has(q))return de.get(q);
    const x=X0+a*passo,z=Z0+b*passo,y=H[q],d=Math.max(0,D[q]),hx=H[b*(nx+1)+Math.min(nx,a+1)]-H[b*(nx+1)+Math.max(0,a-1)],hz=H[Math.min(nz,b+1)*(nx+1)+a]-H[Math.max(0,b-1)*(nx+1)+a],k=THREE.MathUtils.smoothstep(-(hx*.75+hz*.375)/passo+.45,0,1),g=I[q];
    nv.set(-hx,2*passo,-hz).normalize();
    c.copy(escuro).lerp(claro,k).multiplyScalar(.55+.45*THREE.MathUtils.smoothstep(d,.2,2.4)).lerp(f.copy(fim[0]).lerp(fim[1],g),THREE.MathUtils.smoothstep(d,1.6,14)*.86);
    const h=.5+.5*nv.y,l=Math.max(0,nv.dot(sol)),brilho=e=>{let t=0;luz.forEach((L,j)=>{t+=(j?g:1-g)*((L.terra[e]+(L.ceu[e]-L.terra[e])*h)*L.forca+L.sc[e]*l*L.sf)/Math.PI;});return t;};
    const n=pos.length/3;pos.push(x,y,z);cor.push(c.r*brilho('r'),c.g*brilho('g'),c.b*brilho('b'));de.set(q,n);return n;
  };
  // Em pedaços, para a câmera desenhar só os que vê.
  for(let B=0;B<nz;B+=22)for(let A=0;A<nx;A+=32){
    pos=[];cor=[];idx=[];de=new Map();
    for(let b=B;b<Math.min(nz,B+22);b++)for(let a=A;a<Math.min(nx,A+32);a++){
      // Embaixo das salas não há o que ver.
      const q=b*(nx+1)+a;if(D[q]<-1.6&&D[q+1]<-1.6&&D[q+nx+1]<-1.6&&D[q+nx+2]<-1.6)continue;
      const p=ponto(a,b),r=ponto(a+1,b),s=ponto(a,b+1),t=ponto(a+1,b+1);idx.push(p,s,r,r,s,t);
    }
    if(!idx.length)continue;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));g.setIndex(idx);
    const m=part(R.g,g,pedraFixo('des-longe',()=>new THREE.MeshBasicMaterial({vertexColors:true})));m.userData.unica=true;m.castShadow=m.receiveShadow=false;
    // Ruínas e rochas meio soterradas. As altas só ficam onde não cobrem quem anda.
    const {rnd}=R,feitas=[],lotes={},aqui=new THREE.Group();R.g.add(aqui);
    for(let t=0;t<60&&feitas.length<7;t++){
      const x=X0+(A+rnd(1,31))*passo,z=Z0+(B+rnd(1,21))*passo,d=em(D,x,z);
      if(d<3||d>15||feitas.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.6))continue;feitas.push([x,z]);
      const q=rnd(),y=em(H,x,z),frente=[3,5,7].some(k=>em(D,x,z-k)<.5),poe=(n,a,k)=>(lotes[n]||=[]).push([x,a,z,rnd(0,6),k]);
      if(q<.5)poe(q<.25?'rochaA':'beiraA',y-.35,frente?rnd(.5,.8):rnd(.8,1.7));
      else if(q<.68)poe(frente?'coluna_toco':'coluna_media',y-(frente?.4:rnd(.4,1.5)),1);
      else if(q<.84)poe('muro_baixo',y-.2,1.1);
      else poe('pedrinhas',y,1.4);
    }
    for(const n in lotes)desPoe({g:aqui},n,lotes[n],{tom:0x86688a});
    ctJunta(aqui,false);
  }
}
// Chão contínuo de um trecho, com degraus de pedra e corrimão baixo onde ele sobe.
function ctChao(R,t,mat,K,estreito){
  const {rnd}=R;
  // Chão ondulado que acompanha a altura. Embaixo dos degraus ela fica escondida.
  const W=t.x1-t.x0+1.6,H=t.z1-t.z0+(estreito?1:1.6),nx=Math.round(W*2),nz=Math.round(H*2),g=new THREE.PlaneGeometry(W,H,nx,nz).rotateX(-Math.PI/2).translate((t.x0+t.x1)/2,0,(t.z0+t.z1)/2),p=g.attributes.position,u=g.attributes.uv,cor=[];
  const [eixo,de,ate,y2,deg]=t.sobe||[];
  for(let k=0;k<p.count;k++){
    const x=p.getX(k),z=p.getZ(k),fora=Math.hypot(x-clamp(x,t.x0,t.x1),z-clamp(z,t.z0,t.z1)),c=deg&&((eixo==='x'?x:z)-de)/(ate-de),y=deg?c<=0?t.y:c>=1?y2:t.y+(y2-t.y)*c-.12:ctAltura(t,x,z);
    p.setY(k,y-.035-fora*.35);u.setXY(k,x/5,z/5);cor.push(...Array(3).fill(1-.35*Math.min(1,fora)));
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));g.computeVertexNormals();
  const m=part(R.g,g,mat);m.userData.unica=true;m.castShadow=false;m.receiveShadow=true;
  if(deg){
    const passo=(ate-de)/deg,alto=(y2-t.y)/deg,L=eixo==='x'?t.z1-t.z0:t.x1-t.x0,A=eixo==='x'?t.z0:t.x0;
    for(let k=0;k<deg;k++){
      const y=t.y+(k+1)*alto;
      for(let v=0;v<L-.1;){const w=Math.min(L-v,rnd(1.1,1.9)),q=L-v-w<.6?L-v:w,c=de+(k+.5)*passo,e=A+v+q/2;v+=q;
        if(eixo==='x')K.bloco(c,y-.3,e,Math.abs(passo)+.1,.6,q-.03,0,1.08);else K.bloco(e,y-.3,c,q-.03,.6,Math.abs(passo)+.1,0,1.08);}
    }
    // Corrimão baixo de pedra dos dois lados.
    for(const s of [-1,1])for(const [k,q] of [[-.1,0],[.5,.5],[1.1,1]]){const c=de+(ate-de)*k,y=t.y+(y2-t.y)*q,e=s<0?A-.45:A+L+.45,[x,z]=eixo==='x'?[c,e]:[e,c];K.bloco(x,y+.05,z,.85,1.15,.85,0,1.1);K.bloco(x,y+.72,z,1.02,.24,1.02,0,1.3);}
  }
}
function ctDesCaminho(R,def){
  const {rnd}=R,M=desMonte(R),laje=!def.areia,K=ctBlocos(R,0xc98f68);
  for(const t of def.trechos){
    ctChao(R,t,desAreia(),K,def.areia);
    const [eixo,de,ate,,deg]=t.sobe||[];
    if(laje||!deg&&!t.sobe)for(let z=t.z0+.1;z<t.z1-.3;){
      const h=rnd(.85,1.25);
      for(let x=t.x0+rnd(0,.5);x<t.x1-.4;){
        const w=Math.min(rnd(1.1,2.1),t.x1-x),c=x+w/2,e=z+h/2,k=t.sobe?((eixo==='x'?c:e)-de)/(ate-de):0;x+=w;
        if(rnd()<(laje?.12:.55)||z+h>t.z1+.2||deg&&k>-.18&&k<1.18)continue;
        const y=ctAltura(t,c,e);K.bloco(c,y-.07+rnd(-.02,.012),e,w-.05,.16,h-.05,rnd(-.03,.03),.8);
      }
      z+=h;
    }
  }
  // Beira: rocha do lado de fora do templo, muro do lado de dentro. Na frente só peça baixa, para não cobrir quem anda.
  for(const {x,z,nx,nz,y,w} of ctBeiras(def,1.6)){
    const frente=nz>0,ry=nx?Math.PI/2:0;
    if(laje){
      if(frente){M.por('muro_baixo',x+nx*.55,y-.02,z+nz*.55,ry,w/1.7);if(rnd()<.3)M.por('beiraB',x+nx*1.5,y-.6,z+nz*1.5,rnd(0,6),.8);}
      else if(nx)M.por(rnd()<.35?'muroA':'muro_baixo',x+nx*.55,y-.05,z,ry,w/1.75);
      else{M.por(rnd()<.55?'muroA':rnd()<.5?'muroB':'muro_baixo',x,y-.05,z+nz*.55,0,w/1.75);if(rnd()<.3)M.por('duna_baixa',x,y-.05,z+.5,rnd(-.3,.3),.6);}
    }else if(frente)M.por(rnd()<.5?'beiraA':'beiraB',x+nx*.8,y-.25,z+nz*.8,rnd(0,6),rnd(.65,.9));
    else M.por(['rochaC','rochaA','beiraA'][Math.floor(rnd(0,3))],x+nx*1.05,y-.25,z+nz*1.05,rnd(0,6),rnd(.6,.85));
  }
  for(const [x,z] of def.fogos||[]){const t=def.trechos.reduce((m,q)=>{const e=Math.hypot(x-clamp(x,q.x0,q.x1),z-clamp(z,q.z0,q.z1));return !m||e<m[0]?[e,q]:m;},null)[1],y=ctAltura(t,clamp(x,t.x0,t.x1),clamp(z,t.z0,t.z1));M.por('braseiro_alto',x,y-.3,z,0,1);desFogo(R,x,y+1.45,z,.95,18);}
  M.fecha();K.fecha();
  // Lanças que saem do piso, como as da Galeria, fecham a passagem.
  ctPortoes(R,def,(g,largo)=>{
    const n=Math.round(largo/1.15),L=Array.from({length:n},(_,k)=>{const m=part(g,cisPeca('lancas',false,desGlb),pedraBase.peca,(k-(n-1)/2)*largo/n,0,0);m.scale.set(.72,.92,.42);return m;});
    return k=>{for(const m of L)m.position.y=-1.95*(1-k);};
  });
}

/* ---------- Prisão de Pedra Negra ---------- */
// Contorno de cada sala: metade direita, do norte ao sul. É o mesmo de salas-pedra.js.
const PRI_CONTORNOS=[[[9,-10],[13.5,-7],[13.5,5.5],[10,10]],[[4.5,-10],[4.5,10]],[[14,-10],[14,6],[11,10]],[[5,-10],[12.5,-5.5],[13.5,0],[13.5,5],[10,10]],[[13,-10],[14.5,-7.5],[14.5,6],[12,10]],
  [[4.6,-10],[11.5,-5.6],[12,0],[11.5,5],[7.5,10]],[[9,-10],[13,-7],[13,5.5],[10,10]],[[6,-10],[11.5,-6.5],[12.5,0],[12.5,5.5],[9.5,10]],[[12,-10],[14.5,-7.5],[14.5,6],[11.5,10]],[[13,-10],[16,-7],[16,7],[13,10]]];
function priDentro(i,x,z){
  const c=PRI_CONTORNOS[i];x=Math.abs(x);if(Math.abs(z)>10)return false;
  for(let k=0;k<c.length-1;k++){const [a,b]=c[k],[d,e]=c[k+1];if(z>=b&&z<=e)return x<=a+(d-a)*(z-b)/(e-b);}
  return false;
}
// Lugar das luzes: as quinas de fora das curvas e o meio dos caminhos longos.
function ctQuinas(def,fogo){
  const T=def.trechos;
  T.forEach((t,i)=>{
    const q=T[i+1],cx=(t.x0+t.x1)/2,cz=(t.z0+t.z1)/2;
    if(q){
      const X0=Math.max(t.x0,q.x0),X1=Math.min(t.x1,q.x1),Z0=Math.max(t.z0,q.z0),Z1=Math.min(t.z1,q.z1),v=t.x1-t.x0>t.z1-t.z0?t:q,u=v===t?q:t,
        sx=(X0+X1)/2>(v.x0+v.x1)/2?1:-1,sz=(Z0+Z1)/2>(u.z0+u.z1)/2?1:-1;
      fogo(sx>0?X1+.75:X0-.75,sz>0?Z1+.75:Z0-.75,ctAltura(t,(X0+X1)/2,(Z0+Z1)/2));
    }
    if(t.x1-t.x0>24)fogo(cx,t.z0-.8,ctAltura(t,cx,t.z0));else if(t.z1-t.z0>24)fogo(t.x0-.8,cz,ctAltura(t,t.x0,cz));
  });
}
// Uma disposição para cada planta de pedraPlantas: x, z e altura de cada sala, e os caminhos.
// Os degraus têm .24, como na escada da Portaria. O Cofre só se liga depois que a fresta do Mercado é achada.
const PRI_COFRE={segredo:true,se:()=>X.seen.has(7)};
const PRI_PLANTAS=[
  {salas:[[0,0,0],[0,-29,3.12],[0,-60,4.56],[-38,-66,3.36],[38,-66,5.76],[-38,-29,2.16],[38,-29,2.16],[76,-36,.24],[0,-92,6.96],[38,-93,5.04]],
    ligas:[[0,'N0',1,'S0'],[1,'N0',2,'S0'],[1,'O3.5',5,'S0',[-19.5,-14.5,-38]],[1,'L3.5',6,'S0',[19.5,-14.5,38]],[2,'O2.5',3,'L8.5'],[2,'L6.5',4,'S0',[38]],
      [3,'L-5.5',8,'S-6.5',[-19.5,-77.5,-6.5]],[4,'O2.5',8,'S6.5',[19.5,-77.5,6.5]],[6,'L1.5',7,'O8.5',[],PRI_COFRE],[8,'L-1',9,'O0']]},
  {salas:[[0,0,0],[0,-29,3.12],[38,-60,5.76],[38,-92,4.56],[0,-60,4.56],[38,-34,2.16],[38,0,.96],[76,-7,-.96],[0,-90,6.24],[-38,-92,5.04]],
    ligas:[[0,'N0',1,'S0'],[1,'N0',4,'S0'],[1,'L3.5',5,'O8.5'],[4,'L2.5',2,'O2.5'],[5,'L8.5',2,'L6.5',[57.5]],[5,'S0',6,'O8.5',[-16.5,19.5]],
      [2,'L-5.5',3,'S0',[57.5,-78.5,38]],[3,'O8.5',8,'L6.5'],[6,'L1.5',7,'O8.5',[],PRI_COFRE],[8,'S-6.5',9,'S0',[-75.5,-38]]]},
  {salas:[[0,0,0],[0,-29,3.12],[0,-61,4.56],[-38,-67,3.36],[38,-100,6],[38,-70,3.6],[38,-41,2.16],[76,-48,.24],[0,-100,6.96],[38,-124,5.04]],
    ligas:[[0,'N0',1,'S0'],[1,'N0',2,'S0'],[1,'L3.5',6,'S0',[38]],[2,'O2.5',3,'L8.5'],[2,'L-5.5',4,'S0',[19.5,-84.5,38]],[4,'L2.5',5,'L8.5',[57.5]],[6,'O8.5',5,'O8.5',[19.5]],
      [3,'L-5.5',8,'S-6.5',[-19.5,-80.5,-6.5]],[6,'L1.5',7,'O8.5',[],PRI_COFRE],[8,'L-1.5',9,'O0',[19.5]]]},
  {salas:[[0,0,0],[0,-29,3.12],[0,-60,4.56],[-38,-66,3.36],[-38,-28,2.16],[38,-62,5.76],[38,-34,3.6],[76,-41,1.68],[0,-92,6.96],[38,-93,5.04]],
    ligas:[[0,'N0',1,'S0'],[1,'N0',2,'S0'],[1,'O3.5',4,'L2.5'],[2,'O2.5',3,'L8.5'],[2,'L6.5',5,'O8.5'],[4,'O2.5',3,'O8.5',[-57.5]],[5,'S0',6,'O8.5',[-47.5,19.5]],
      [3,'L-5.5',8,'S-6.5',[-19.5,-77.5,-6.5]],[6,'L1.5',7,'O8.5',[],PRI_COFRE],[8,'L-1',9,'O0']]}
];
const priMapas=[];
function priMapa(k){
  if(priMapas[k])return priMapas[k];
  const P=PRI_PLANTAS[k],salas=Object.fromEntries(P.salas.map(([x,z,y],i)=>[i,{x,y,z}]));
  salas[1].limite=3.65;for(const i of [5,6])salas[i].calma=true;
  return priMapas[k]={salas,ligas:P.ligas.map(l=>ctLiga(priDentro,salas,...l)),dentro:priDentro,caminho:priCaminho,corta:2.9,
    // O que muda a construção de uma sala depois de pronta: a ferreira livre apaga uma fileira da Forja, e a fresta abre a parede do Mercado.
    estado:i=>i===4?''+!!X.saved:i===6?''+X.seen.has(7):''};
}
CONTINUO.prisao=()=>priMapa(pedraPlantas.indexOf(pedraPlanta()));
// muro, topo e piso são tons por cima da pedra da sala. luz faz a luz de cada quina. tapa enfeita a mureta.
const PRI_ESTILO={luz:(R,x,z,y)=>R.fogo(x,z,{y,alto:.75,luz:30,e:.9}),arco:true};
const priCaminho=(R,def)=>ctCorredor(R,def,PRI_ESTILO);
function ctCorredor(R,def,estilo){
  const {rnd}=R,cor=R.tinta,{muro=cor,topo=cor,piso:chao=cor}=estilo;R.tinta=chao;
  for(const t of def.trechos){
    const [eixo,de,ate,y2,n]=t.sobe||[];
    // As lajes cobrem o caminho até a escada e depois dela.
    let planos=[t];
    if(n){const lo=Math.min(de,ate),hi=Math.max(de,ate);planos=eixo==='x'?[{...t,x1:lo},{...t,x0:hi}]:[{...t,z1:lo},{...t,z0:hi}];}
    for(const q of planos)for(let z=q.z0,fila=0;z<q.z1-.05;z+=1,fila++){
      const f=Math.min(1,q.z1-z);
      for(let x=q.x0-(fila%2?.7:0);x<q.x1-.05;){
        const a=Math.max(x,q.x0);let b=Math.min(x+rnd(1.2,1.9),q.x1);if(q.x1-b<.4)b=q.x1;x=b;if(b-a<.1)continue;
        const c=(a+b)/2,e=z+f/2,y=ctAltura(t,c,e);R.fundo=y;R.bloco(c,y-.21+rnd(-.02,.01),e,b-a-.04,.42,f-.04,0,1.02);
      }
    }
    if(n){
      const passo=(ate-de)/n,alto=(y2-t.y)/n,L=eixo==='x'?t.z1-t.z0:t.x1-t.x0,A=eixo==='x'?t.z0:t.x0,M=A+L/2;
      const degrau=(c,y,fundo)=>{R.fundo=y;if(eixo==='x')R.bloco(c,y-.4,M,fundo,.8,L,0,1.12);else R.bloco(M,y-.4,c,L,.8,fundo,0,1.12);};
      for(let k=0;k<n;k++)degrau(de+(k+.5)*passo,t.y+(k+1)*alto,Math.abs(passo)+.03);
    }
  }
  // Mureta em toda a beira. Atrás ela sobe um pouco. Na frente é baixa e mostra a base descendo no escuro.
  let k=0;
  for(const {x,z,nx,nz,y,w} of ctBeiras(def,1.45)){
    R.tinta=muro;
    const frente=nz>0,h=frente?.5:nx?.85:1.15,a=x+nx*.42,b=z+nz*.42,ry=nx?Math.PI/2:0,pilar=k++%5===2;R.fundo=y;
    R.bloco(a,y+h/2-.2,b,w-.03,h+.4,.8,ry,1.05);estilo.tapa?.(R,a,b,nx,nz,y,h,k);
    if(!frente){R.tinta=topo;R.bloco(a,y+h+.1,b,w+.02,.22,1,ry,1.22);R.tinta=muro;}
    if(frente||nx)for(let q=0;q<3;q++)R.bloco(a,y-.9-q*.95,b,w-.03,.93,.85,ry,.9);
    if(pilar){R.bloco(a,y+h/2,b,1.05,h+.5,1.05,0,1.1);R.tinta=topo;R.bloco(a,y+h+.34,b,1.3,.24,1.3,0,1.25);}
  }
  ctQuinas(def,(x,z,y)=>{R.fundo=y;estilo.luz(R,x,z,y);});
  // Arco onde a parede é alta. Na parede baixa do sul, dois marcos.
  for(const v of [def.a,def.b]){
    const lado=ctLado(def,v),[ux,uz]=PORTA_LADOS[lado],s=CT.mapa.salas[v],t=ctPonta(def,v),[x,z]=ctBorda(def,v),m=(ux?t.z1-t.z0:t.x1-t.x0)/2,cz=z-s.z;R.fundo=s.y;
    if(lado==='norte'||estilo.arco&&v===1&&uz)continue;
    if(uz||cz>5.5||estilo.arco&&v===1)for(const q of [-1,1]){const a=x+(uz?q*(m+.55):ux*.5),b=z+(ux?q*(m+.55):.5);R.bloco(a,s.y+.4,b,1,1.6,1,0,1.15);R.bloco(a,s.y+1.3,b,1.25,.24,1.25,0,1.3);}
    else if(estilo.arco&&v!==9)R.arco(x+ux*.45,z,m+.05,1.35,{ry:-ux*(Math.PI/2-.12),y:s.y,esp:1.1,larg:.55,tom:1.25});
  }
  R.fundo=0;R.tinta=cor;
  ctPortoes(R,def,(g,largo)=>{
    const n=Math.round(largo/.42);
    pedraEsculpida(g,'ct-grade-'+n,pedraBase.peca,E=>{
      for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.42;E.loft(0x2b2935,[[x,0,0,.085,.085],[x,1.25,0,.085,.085],[x,1.6,0,.01,.01]],4);E.oval(PC.latao,x,1,.12,.07,.07,.05,4);}
      for(const y of [.35,.95])pedraCaixa(E,0x35323f,0,y,.02,n*.42,.16,.18,.02);
    });
    const y=g.position.y;return k=>{g.position.y=y-1.75*(1-k);};
  });
}

/* ---------- Esgotos ---------- */
// Cada sala fica um pouco mais funda que a anterior, até a cisterna da Vexa. Só a Capela sobe.
const esgDentroCt=(i,x,z)=>{if(Math.abs(z)>=10)return false;if(i<5)return salDentroDe(esgCurvas[i]??=salCurva(SAL_FORMAS[i]),x,z);const c=CIS_CONTORNO,a=Math.abs(x);
  for(let k=1;k<c.length-1;k++){const [p,b]=c[k],[q,e]=c[k+1];if(z>=b&&z<=e&&e>b)return a<p+(q-p)*(z-b)/(e-b);}return false;};
const esgCurvas=[];
CONTINUO.esgotos=(()=>{
  let mapa=null;return ()=>{
    if(mapa)return mapa;
    const salas={0:{x:0,y:0,z:0},1:{x:0,y:-.96,z:-32},2:{x:0,y:-1.92,z:-60},3:{x:-34,y:-2.88,z:-82},4:{x:34,y:-.96,z:-82},5:{x:0,y:-3.84,z:-110}},L=(...a)=>ctLiga(esgDentroCt,salas,...a);
    return mapa={salas,dentro:esgDentroCt,caminho:(R,def)=>ctCorredor(R,def,ESG_ESTILO),longe:esgFundo,corta:99,
      // A grade solta da Galeria abre a muralha dela e a do Ninho.
      estado:i=>i===1||i===3?''+!!X.fresta:'',
      ligas:[L(0,'L-4',1,'S0',[14,-16,0]),L(1,'N0',2,'S0'),L(2,'O-5.5',3,'S0'),L(2,'L-5.5',4,'S0'),L(3,'N1',5,'S-6.5',[-95.5,-6.5]),L(4,'O-1.5',5,'S6.5'),
        L(1,'O4.5',3,'S-8.5',[],{segredo:true,se:()=>!!X.fresta})]};
  };
})();
const ESG_ESTILO={muro:SAL_MURO,topo:SAL_TOPO,piso:0xfff0d2,
  luz(R,x,z,y){
    R.tinta=SAL_MURO;R.bloco(x,y+.1,z,1.15,.9,1.15,0,1.1);R.tinta=SAL_TOPO;R.bloco(x,y+.62,z,1.35,.2,1.35,0,1.3);
    const v=[[x,y+.7,z,R.rnd(0,6),.95]];cisPoe(R,'cogumelos',v);cisPoe(R,'cogumelos_luz',v,{luz:true});R.halo(x,y+1.4,z,3,0x2fd0b0,.36);R.luz(x,y+2,z,17,0x35d6b4);
  },
  // Limo escorrendo por fora da mureta da frente e por cima da de trás.
  tapa(R,x,z,nx,nz,y,h,k){if(k%3===0&&!nx)cisPoe(R,'musgo',[[x,y+h+(nz>0?.04:.2),z+(nz>0?.5:.56),0,.85]],{sombra:false,tom:0x9aa892});}
};
// Uma só água escura embaixo de tudo, em vez de uma folha por sala.
function esgFundo(R){
  const fora=pedraFixo('esg-fundo',()=>{const m=esgMateriais().fora.clone();m.color.set(0x24504a);return m;}),g=new THREE.PlaneGeometry(170,190).rotateX(-Math.PI/2),u=g.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2.4,u.getY(i)*3.6);
  const m=part(R.g,g,fora,0,-7.4,-60);m.userData.unica=true;m.castShadow=false;
}

/* ---------- Geleira ---------- */
// A montanha sobe do Acampamento até a Coroa. O Lago fica em uma bacia mais baixa.
const gelCurvas=[],gelDentroCt=(i,x,z)=>salDentroDe(gelCurvas[i]??=salCurva(GEL_FORMAS[i]),x,z);
CONTINUO.geleira=(()=>{
  let mapa=null;return ()=>{
    if(mapa)return mapa;
    const salas={0:{x:0,y:0,z:0},1:{x:0,y:1.2,z:-30},2:{x:0,y:2.64,z:-60,calma:true},3:{x:-38,y:4.08,z:-59},4:{x:38,y:1.2,z:-59},5:{x:0,y:5.52,z:-90}},L=(...a)=>ctLiga(gelDentroCt,salas,...a);
    return mapa={salas,dentro:gelDentroCt,caminho:gelCaminho,corta:99,estado:i=>i===1||i===3?''+!!X.fresta:'',
      longe(R){const m=part(R.g,flatPlane(),pedraFixo('gel-abismo',()=>new THREE.MeshBasicMaterial({color:0x07122b,fog:false})),0,-6,-50);m.scale.set(190,1,190);m.castShadow=false;},
      ligas:[L(0,'N0',1,'S0'),L(1,'N0',2,'S0'),L(2,'O1',3,'L0'),L(2,'L1',4,'O0'),L(3,'N-3',5,'S-9',[-74,-9]),L(4,'N0',5,'S9',[-74,9]),
        L(1,'O-1.5',3,'S-1.5',[],{segredo:true,se:()=>!!X.fresta})]};
  };
})();
function gelCaminho(R,def){
  const {rnd}=R,M=gelMonte(R),K=ctBlocos(R,0x8d95b8),neve=pedraFixo('ct-neve',()=>{const m=gelNeve().clone();m.vertexColors=true;m.color.set(0xd4e0e6);return m;});
  for(const t of def.trechos){
    ctChao(R,t,neve,K);
    // Neve fofa e pedrinhas soltas, rentes ao chão.
    for(let k=0,n=(t.x1-t.x0)*(t.z1-t.z0)/16;k<n;k++){const x=rnd(t.x0+.4,t.x1-.4),z=rnd(t.z0+.4,t.z1-.4);if(!t.sobe)M.por('pedrinhas',x,t.y-.02,z,rnd(0,6),.5);}
  }
  for(const {x,z,nx,nz,y,w} of ctBeiras(def,1.5)){
    if(nz>0){M.por(rnd()<.5?'beiraA':'beiraB',x,y-rnd(.2,.4),z+.75,rnd(-.4,.4),rnd(.65,.85));M.por('beiraA',x,y-1.5,z+1,rnd(0,6),.95);continue;}
    const k=nz?rnd(.7,.95):rnd(.5,.66);
    M.por(['rochaA','rochaB','rochaC','rochaD'][Math.floor(rnd(0,nz?4:3))],x+nx*(.55+.45*k),y-.2,z+nz*(.55+.45*k),rnd(0,6),k);
    // Ao norte, o barranco fica atrás das pedras e a câmera nunca o vê.
    if(!nz)M.por('beiraA',x+nx*1.5,y-1,z,rnd(0,6),1);
    if(nz&&rnd()<.16)M.por('cristalB',x,y,z-2.2,rnd(-.6,.6),rnd(.9,1.2));
    if(nz&&rnd()<.14)M.por('pinheiro',x,y,z-2.6,rnd(0,6),rnd(.8,1));
  }
  // O gelo aceso mostra as curvas do caminho.
  ctQuinas(def,(x,z,y)=>{M.por('cristalA',x,y-.1,z,rnd(-.5,.5),1.1);M.por('cristalB',x+.5,y-.1,z-.5,rnd(0,6),.8);R.halo(x,y+1,z,3.4,0x62d4ff,.34);R.luz(x,y+1.7,z,18,0x7fd8ff);});
  M.fecha();K.fecha();
  // Barranco abaixo do piso e pedrinhas não fazem sombra que apareça.
  for(const o of R.g.children)if(o.isInstancedMesh&&['beiraA','beiraB','pedrinhas'].some(n=>o.geometry===cisPeca(n,false,gelGlb)))o.castShadow=false;
  // Pontas de gelo fecham a passagem.
  ctPortoes(R,def,(g,largo)=>{
    const n=Math.round(largo/.8),L=Array.from({length:n},(_,k)=>{const m=part(g,cisPeca('cristalB',false,gelGlb),pedraBase.peca,(k-(n-1)/2)*largo/n,0,0);m.rotation.y=k*1.7;m.scale.setScalar(.8);return m;});
    return k=>{for(const m of L)m.position.y=-1.9*(1-k);};
  });
}
