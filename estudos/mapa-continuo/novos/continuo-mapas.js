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
function ctDesCaminho(R,def){
  const {rnd}=R,M=desMonte(R),laje=!def.areia,K=ctBlocos(R,0xc98f68);
  for(const t of def.trechos){
    // Chão: areia ondulada que acompanha a altura. Embaixo dos degraus ela fica escondida.
    const W=t.x1-t.x0+1.6,H=t.z1-t.z0+(def.areia?1:1.6),nx=Math.round(W*2),nz=Math.round(H*2),g=new THREE.PlaneGeometry(W,H,nx,nz).rotateX(-Math.PI/2).translate((t.x0+t.x1)/2,0,(t.z0+t.z1)/2),p=g.attributes.position,u=g.attributes.uv,cor=[];
    const [eixo,de,ate,y2,deg]=t.sobe||[];
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),z=p.getZ(k),fora=Math.hypot(x-clamp(x,t.x0,t.x1),z-clamp(z,t.z0,t.z1)),c=deg&&((eixo==='x'?x:z)-de)/(ate-de),y=deg?c<=0?t.y:c>=1?y2:t.y+(y2-t.y)*c-.12:ctAltura(t,x,z);
      p.setY(k,y-.035-fora*.35);u.setXY(k,x/5,z/5);cor.push(...Array(3).fill(1-.35*Math.min(1,fora)));
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));g.computeVertexNormals();
    const m=part(R.g,g,desAreia());m.userData.unica=true;m.castShadow=false;m.receiveShadow=true;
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
