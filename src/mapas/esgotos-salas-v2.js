// Versão 2 das cinco salas: muralha curva, piso de pedra irregular e água maior. &salas=v1 mostra a anterior.
const SAL_PORTA=[0,8,2.6,2.2,12],salDois=l=>[-1,1].map(s=>[s*l[0],...l.slice(1)]);
// Cada sala é a soma de formas arredondadas: x, z, raio em x, raio em z e o quanto o canto é quadrado.
const SAL_FORMAS=[
  [[0,-.4,9.6,9.4],SAL_PORTA],
  [[0,0,14.6,9.3,7],[0,0,15.4,6.2,8],SAL_PORTA],
  [[0,-5,5.4,5],...salDois([7.5,-1.4,5.8,5.3]),...salDois([4.7,4.7,4.7,4]),[0,0,6,6],SAL_PORTA],
  [[.8,-5.6,4.3,4.4],[-6.7,-4.3,5,4.2],[7.7,-2.9,5.1,4.6],[-7.5,4.5,4.8,3.9],[7.4,4.7,4.6,3.8],[0,.4,6.2,6],SAL_PORTA],
  [[0,-5.4,4.9,4.6],...salDois([7.9,-2.3,5.3,5]),[0,3,12.7,5.7,7],[0,0,6,6],SAL_PORTA]
];
// Trevo raso da Cisterna Antiga. A volta seca tem de dois a três metros.
const SAL_TREVO={x:0,z:-1.2,formas:[[0,-3.5,3.6,2.8],...salDois([5.6,-1.2,4.6,3.1]),[0,1.3,4,2.7]]};
const SAL_CANAIS_V2=[[-14.3,-3.7,-7,3],[-3.4,-3.7,3.4,3],[7,-3.7,14.3,3]];
function salCurva(formas,n=360,cx=0,cz=0){
  return Array.from({length:n},(_,i)=>{
    const t=i*TAU/n,c=Math.cos(t),s=Math.sin(t);let r=20;
    while(r>.5&&!formas.some(([x,z,a,b,q=2])=>Math.abs((cx+r*c-x)/a)**q+Math.abs((cz+r*s-z)/b)**q<1))r-=.03;
    return [cx+r*c,clamp(cz+r*s,-10,10)];
  });
}
const salDentroDe=(pts,x,z,cx=0,cz=0)=>{const [a,b]=pts[Math.round(((Math.atan2(z-cz,x-cx)+TAU)%TAU)/TAU*pts.length)%pts.length];return Math.hypot(x-cx,z-cz)<Math.hypot(a-cx,b-cz)-.1;};
const SAL_TREVO_PTS=salasV2?salCurva(SAL_TREVO.formas,96,SAL_TREVO.x,SAL_TREVO.z):[];
if(salasV2)SAL_CANAIS[1]=SAL_CANAIS_V2;

// Anda pela curva em comprimento de arco. A normal aponta para fora da sala.
function salTrilho(pts){
  const n=pts.length,soma=[0];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];soma.push(soma[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
  const total=soma[n];
  const ponto=s=>{s=(s%total+total)%total;let i=0,j=n;while(j-i>1){const m=i+j>>1;if(soma[m]<=s)i=m;else j=m;}const a=pts[i],b=pts[(i+1)%n],k=(s-soma[i])/(soma[i+1]-soma[i]||1);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};
  const corda=(s,w)=>{const a=ponto(s),b=ponto(s+w),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return {x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,nx:dz/L,nz:-dx/L,L,ry:Math.atan2(-dz,dx)};};
  return {total,ponto,corda};
}
const SAL_TOPO=0xfff0cf,SAL_MURO=0xc3cdc6,SAL_LIMO=0x9db183;
const salAlto=(x,z)=>1.5+3.9*Math.pow(clamp((5-z)/15,0,1),.72);
function salMuralha(R,pts,alto=salAlto){
  const T=salTrilho(pts),{rnd}=R,passo=.8,porta=q=>q.z>9.3&&Math.abs(q.x)<2.5;
  const capa=(q,y,w,esp)=>{R.tinta=SAL_TOPO;R.bloco(q.x+q.nx*(esp/2+.04),y+rnd(-.03,.05),q.z+q.nz*(esp/2+.04),w-.07,.36,esp+.34,q.ry,rnd(1.5,1.95));R.tinta=SAL_MURO;};
  R.tinta=SAL_MURO;
  for(let k=0;k<9;k++)for(let s=rnd(0,1);s<T.total;){
    const w=rnd(.95,1.6),q=T.corda(s,w);s+=w;
    if(porta(q)||q.L<.3)continue;
    const l=q.L+.06,frente=q.nz>.3||q.z>7.5;
    if(frente){
      if(k>4)continue;
      R.tinta=rnd()<.2?SAL_LIMO:SAL_MURO;
      if(!k){R.bloco(q.x+q.nx*.46,.16,q.z+q.nz*.46,l,.6,.9,q.ry,1.15);capa(q,.6,l,.9);}
      else R.bloco(q.x+q.nx*(.44+rnd(-.05,.05)),-.5-(k-1)*.9,q.z+q.nz*.44,l,.88,1,q.ry,1.25);
      continue;
    }
    const topo=alto(q.x,q.z),y=k*passo;if(y+passo*.55>topo)continue;
    R.tinta=rnd()<.2?SAL_LIMO:SAL_MURO;const sal=rnd(-.06,.06);
    R.bloco(q.x+q.nx*(.55+sal),y+passo/2,q.z+q.nz*(.55+sal),l,passo-.04,1,q.ry,rnd(.9,1.12));
    if(!k)R.bloco(q.x+q.nx*.05,.14,q.z+q.nz*.05,l,.32,.4,q.ry,.95);
    if(y+passo*1.55>topo)capa(q,y+passo+.14,l,1);
  }
  // Pilar em cada quina para dentro, onde duas curvas se encontram.
  let antes=-9;
  for(let s=0;s<T.total;s+=.2){
    const a=T.corda(s-1.1,1),b=T.corda(s+.1,1);
    if(a.nx*b.nz-a.nz*b.nx>-.62||s-antes<1.6)continue;
    antes=s;const [x,z]=T.ponto(s+.1),l=Math.hypot(x,z),baixo=z>5;
    if(z>9||Math.abs(x)<3&&z>7)continue;
    const u=x+x/l*.45,v=z+z/l*.45;R.torre(u,v,baixo?1:salAlto(x,z)+.55,1.3,baixo?-3:0,1.15);
    R.tinta=SAL_TOPO;R.bloco(u,(baixo?1:salAlto(x,z)+.55)+.62,v,1.2,.12,1.2,0,1.7);R.tinta=SAL_MURO;
  }
  for(const q of [-1,1])for(let y=0;y<4;y++)R.bloco(q*1.1,-.75-y*.95,10.25,2.2,.92,.7,0,.9);
  return T;
}
// Pedras irregulares com musgo nas juntas. aneis põe as fiadas em volta de um centro.
function salPiso(R,pts,aneis){
  const {rnd}=R;
  R.pinta(c=>{
    c.fillStyle='#27331f';c.fillRect(-16,-10,32,20);
    for(let i=0;i<260;i++){c.fillStyle=['#5f7a2f66','#3f5a2866','#11181266'][i%3];c.beginPath();c.arc(rnd(-15,15),rnd(-10,10),rnd(.2,.8),0,TAU);c.fill();}
    const tons=['#8b948f','#7d8782','#979a90','#747f7c','#88877a','#7f8b8a','#9a9f98'];c.lineJoin='round';
    const pedra=v=>{
      const mx=v.reduce((s,q)=>s+q[0],0)/4,mz=v.reduce((s,q)=>s+q[1],0)/4,f=[];
      // Cantos gastos: cada quina vira dois pontos.
      v.forEach((q,i)=>{const a=v[(i+3)%4],b=v[(i+1)%4],k=rnd(.1,.24),e=q=>[mx+(q[0]-mx)*.94,mz+(q[1]-mz)*.94];f.push(e([q[0]+(a[0]-q[0])*k,q[1]+(a[1]-q[1])*k]),e([q[0]+(b[0]-q[0])*k,q[1]+(b[1]-q[1])*k]));});
      const via=(dx=0,dz=0)=>{c.beginPath();f.forEach(([x,z],i)=>i?c.lineTo(x+dx,z+dz):c.moveTo(x+dx,z+dz));c.closePath();};
      c.fillStyle='#0d1411';via(.03,.045);c.fill();
      c.fillStyle=tons[Math.floor(rnd(0,tons.length))];via();c.fill();
      c.fillStyle='rgba('+(rnd()<.5?'255,250,225,':'10,20,20,')+rnd(0,.16)+')';via();c.fill();
      c.strokeStyle='rgba(255,248,220,.2)';c.lineWidth=.035;c.beginPath();c.moveTo(...f[7]);c.lineTo(...f[0]);c.lineTo(...f[1]);c.lineTo(...f[2]);c.stroke();
      if(rnd()<.24){c.strokeStyle='#1c261f99';c.lineWidth=.03;c.beginPath();c.moveTo(...f[Math.floor(rnd(0,4))]);c.lineTo(mx+rnd(-.15,.15),mz+rnd(-.12,.12));c.lineTo(...f[4+Math.floor(rnd(0,4))]);c.stroke();}
      if(rnd()<.3){c.fillStyle='#6d862f55';c.beginPath();c.ellipse(...f[Math.floor(rnd(0,8))],rnd(.1,.3),rnd(.06,.16),rnd(0,3),0,TAU);c.fill();}
    };
    if(aneis){
      const [a,b]=aneis;for(let r=0,k=0;r<21;k++){
        const h=k?rnd(.85,1.05):.95,n=k?Math.max(6,Math.round(TAU*(r+h/2)/1.15)):4,g=rnd(0,TAU),t=i=>g+(i+.18*Math.sin(i*7.3+k))*TAU/n,P=(q,s)=>[a+q*Math.cos(s),b+q*Math.sin(s)];
        for(let i=0;i<n;i++)pedra([P(r,t(i)),P(r,t(i+1)),P(r+h,t(i+1)),P(r+h,t(i))]);r+=h;
      }
    }else{
      const onda=(x,j)=>-10.4+j*.88+.13*Math.sin(x*1.1+j*2.7)+.08*Math.sin(x*2.9+j);
      for(let j=0;j<24;j++)for(let x=-16.5+rnd(0,.8),e=0;x<16;){const w=rnd(.75,1.45),d=rnd(-.16,.16);pedra([[x+e,onda(x,j)],[x+w+d,onda(x+w,j)],[x+w-d,onda(x+w,j+1)],[x-e,onda(x,j+1)]]);x+=w;e=d;}
    }
    c.fillStyle='rgba(18,26,24,.2)';c.fillRect(-16,-10,32,20);
    // Sombra e limo encostados na muralha.
    const via=()=>{c.beginPath();pts.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.closePath();};
    for(const w of [3.4,2.3,1.4,.7]){c.strokeStyle='rgba(5,11,11,.17)';c.lineWidth=w;via();c.stroke();}
    for(let i=0;i<900;i++){const [x,z]=pts[Math.floor(rnd(0,pts.length))],k=1-Math.pow(rnd(),2)*.2;c.fillStyle=['#7f963a55','#5a742f55','#3c522a66'][i%3];c.beginPath();c.ellipse(x*k,z*k,rnd(.04,.26),rnd(.03,.13),rnd(0,3),0,TAU);c.fill();}
  });
}
function salBaseV2(R,i,{aneis,escada=true,alto}={}){
  const mats=esgMateriais(),pts=salCurva(SAL_FORMAS[i]);
  R.contorno([[0,-10],[16,-10],[16,10],[0,10]],{paredes:false,escada,mascara:(x,z)=>salDentroDe(pts,x,z)});
  R.volta=pts;R.pisoPts=pts.map(([x,z])=>{const l=Math.hypot(x,z);return [x+x/l*.35,z+z/l*.35];});
  const T=salMuralha(R,pts,alto);salPiso(R,pts,aneis);
  mats.mapa.repeat.set(3,2.4);mats.fora.color.set(0x0e1c1a);
  const fora=part(R.g,flatPlane(),mats.fora,0,-4.2,0);fora.scale.set(70,1,52);fora.visible=!CT.montando;fora.castShadow=false;
  R.fala(dt=>{mats.mapa.offset.x+=dt*.014;mats.mapa.offset.y+=dt*.02;mats.fora.map.offset.copy(mats.mapa.offset);mats.queda.map.offset.y+=dt*.6;
    if(Math.random()<dt*7)emit(rand(-11,11),rand(.2,1.5),rand(-8,8),0x8dffd8,1,{speed:.2,up:.5,life:2.4,size:.2,grav:-.05});});
  // Lugar na muralha pelo ângulo visto do centro, -90 é o norte. ry vira a peça para dentro.
  const parede=(g,recuo=.15)=>{
    const n=pts.length,k=Math.round(((g/360)%1+1)%1*n),a=pts[(k-3+n)%n],b=pts[(k+3)%n],[x,z]=pts[k%n],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
    return {x:x-nx*recuo,z:z-nz*recuo,nx,nz,ry:Math.atan2(-nx,-nz)};
  };
  // Limo escorrendo do topo da muralha.
  const limo=[];for(let s=0;s<T.total;s+=R.rnd(2.2,3.6)){const q=T.corda(s,1);if(q.nz<.1&&q.z<3)limo.push([q.x-q.nx*.08,salAlto(q.x,q.z)-.15,q.z-q.nz*.08,Math.atan2(-q.nx,-q.nz),R.rnd(.85,1.25)]);}
  salMusgo(R,limo);
  return {mats,pts,T,parede};
}
// Raízes que descem do topo e se abrem pela muralha.
function salRaizes(R,T,passo,k=1){
  for(let s=0;s<T.total;s+=R.rnd(passo*.6,passo*1.4)){
    const q=T.corda(s,.6);if(q.nz>.15||q.z>-.5||salAlto(q.x,q.z)<3.2)continue;
    const h=salAlto(q.x,q.z)+.1,tx=-q.nz,tz=q.nx,v=[];let d=R.rnd(-.3,.3);const fim=R.rnd(0,h*.45),n=6;
    for(let i=0;i<=n;i++){const y=h+(fim-h)*i/n,f=.12+.16*Math.sin(i*1.7+s);v.push([q.x-q.nx*f+tx*d,y,q.z-q.nz*f+tz*d,(.13-.1*i/n)*k]);d+=R.rnd(-.28,.28);}
    R.E.tube([0x55402f,0x43322a,0x625038][Math.floor(R.rnd(0,3))],v,5);
  }
}
function salArcoCego(R,q,raio=.95,hj=1.35){
  R.arco(q.x,q.z,raio,hj,{ry:q.ry,esp:.6,larg:.42});
  const m=part(R.g,G('sal-porta',()=>new THREE.PlaneGeometry(1,1)),pedraFixo('cis-escuro',()=>new THREE.MeshBasicMaterial({color:0x04100f})),q.x-q.nx*.06,(hj+raio*.8)/2,q.z-q.nz*.06);
  m.rotation.y=q.ry;m.scale.set(raio*1.8,hj+raio*.8,1);m.castShadow=false;
}
function salJanela(R,nome,q,y,k,luz=.34){
  salPoe(R,nome,[[q.x,y,q.z,q.ry,k]]);salPoe(R,nome+'_luz',[[q.x,y,q.z,q.ry,k]],{luz:true});
  R.halo(q.x-q.nx*.6,y+.8,q.z-q.nz*.6,3.4*k,0x5fe8cc,luz);
}
// Lugar de cada porta no contorno curvo. Quem abre, mostra o nome e troca de sala é portas-pedra.js.
function salPorta(R,q,dest){
  const ux=q.sul?0:q.nx,uz=q.sul?1:q.nz,lado=q.sul?'sul':Math.abs(uz)>Math.abs(ux)?'norte':ux<0?'oeste':'leste';
  (R.portasFixas||=[]).push({dest,lado,ux,uz,x:q.x-ux*1.1,z:q.z-uz*(q.sul?1.6:1.1),pronta:true});
  if(!q.sul&&!q.segredo&&!q.toca&&!CT.montando)salArcoCego(R,q,1.2,1.65);
}
function salBeira(R,pts){
  R.tinta=SAL_TOPO;const T=salTrilho(pts);
  for(let s=0;s<T.total-.3;){const w=Math.min(R.rnd(.85,1.25),T.total-s),q=T.corda(s,w);s+=w;R.bloco(q.x+q.nx*.2,.04,q.z+q.nz*.2,q.L+.05,.22,.52,q.ry,1.35);}
  R.tinta=SAL_MURO;
}

function salBocaV2(R){
  const {parede,T}=salBaseV2(R,0,{aneis:[0,-.6],escada:false});
  const n=parede(-90);salPoe(R,'claraboia',[[0,3.4,n.z,0,1.25]]);salPoe(R,'claraboia_luz',[[0,3.4,n.z,0,1.25]],{luz:true});R.halo(0,3.5,n.z+.5,6,0x7ff5da,.32);
  salFeixe(R,[0,3.4,n.z+.1],[0,-.6],1.6,3.3,.055);
  for(const s of [-1,1])for(const g of [42,-8,-52]){const q=parede(s>0?g:180-g,-.4),b=q.z>5;R.torre(q.x,q.z,b?1:salAlto(q.x,q.z)+.45,1.5,b?-3:0,1.15);R.tinta=SAL_TOPO;R.bloco(q.x,(b?1:salAlto(q.x,q.z)+.45)+.62,q.z,1.4,.12,1.4,0,1.7);R.tinta=SAL_MURO;}
  salPoe(R,'escada_ferro',[[0,-.1,10.35]]);
  salArcoCego(R,parede(206,.1));salPorta(R,parede(-26,.1),1);
  salRaizes(R,T,1.7,.8);
  salCogumelos(R,[[-6.6,-5.2,.95],CT.montando?[5.2,-7,.8]:[6.9,-5,.8],[-8.2,2.8,.75],[7.9,3.3,.95]]);
  for(const [x,z] of [[-6,-6.3],[6,-6.2],[-8.3,1],[8.3,.6]])R.entulho(x,z,1,11);
}
function salGaleriaV2(R){
  const {mats,parede}=salBaseV2(R,1);
  salAgua(R,[[-14.9,-4],[14.9,-4],[14.9,3.3],[-14.9,3.3]],-.35,mats.canal);
  for(const [x0,z0,x1,z1] of SAL_CANAIS[1]){
    R.furo([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);R.tinta=SAL_TOPO;
    for(let x=x0;x<x1-.1;x+=1.2){const w=Math.min(1.2,x1-x);for(const z of [z0-.2,z1+.2])R.bloco(x+w/2,.02,z,w-.04,.26,.5,0,1.35);R.tinta=SAL_MURO;R.bloco(x+w/2,-.35,z0-.1,w-.03,.5,.3,0,1);R.tinta=SAL_TOPO;}
    R.tinta=SAL_MURO;
  }
  salPoe(R,'ponte',[-1,1].map(s=>[s*5.2,-.03,-.35,0,1.2]));for(const s of [-1,1])for(const q of [-1,1])for(const z of [-4.05,3.35])R.obs(s*5.2+q*1.8,z,.48);
  const xs=[-8.2,0,8.2];salPorta(R,parede(-90,.1),2);salPorta(R,{x:0,z:10,sul:true},0);salPoe(R,'ralo',[-8.2,8.2].map(x=>[x,.05,-8.95,0,1.15]));
  for(const x of xs){R.halo(x,.4,-8,3,0x3fe0bc,.2);R.luz(x,1.1,-6.8,13,0x4fe8c4);}
  salPoe(R,'cano_alto',[[-12.5,0,-7.7,.15,1.05]]);salPoe(R,'cano_alto',[[12.5,0,-7.7,-.15,1.05]],{espelho:true});
  salPoe(R,'cano_s',[[-3,0,-9]]);salPoe(R,'cano_s',[[4.7,0,-9]],{espelho:true});
  for(const [x,z,r] of [[-12.5,-7.1,.95],[12.5,-7.1,.95],[-3,-8.3,.9],[4.7,-8.3,.9]])R.obs(x,z,r);
  const barco=pedraJoint(R.g,-11,-.3,1.2),casco=part(barco,cisPeca('barco'),pedraBase.peca);barco.rotation.y=.9;casco.receiveShadow=true;R.obs(-11.3,1.1,1);R.obs(-10.1,1.9,.7);
  R.fala(()=>{barco.position.y=-.3+.03*Math.sin(S.clock*1.5);barco.rotation.z=.04*Math.sin(S.clock*1.1);});
  cisPoe(R,'barris',[[12.4,0,5.4,.4,1]]);R.obs(12.4,5.5,1.15);R.sombra(12.4,5.5,1.8,1.4);pedraMadeirame(R,10.4,6.9,.4,.95,PM.caixote);R.obs(10.4,6.9,.75);
  if(!CT.montando){pedraMadeirame(R,1.9,-8.1,.4,.8,PM.caixote);R.obs(1.9,-8.1,.7);}for(const [x,z] of [[-5.7,-8.2],[6.6,-8.2],[11,8],[-12.6,6.6]])R.entulho(x,z,.7,8);
  salCogumelos(R,[[-10.6,-7.8,.85],[10.7,-7.8,.8],[-13.7,4.4,.8],[14,4,.7]].slice(0,2));salCogumelos(R,[[-13.2,6.6,.7],[13.9,3.9,.6]]);
  cisPoe(R,'nenufar',[[-12.6,-.24,-2,1,1.3],[1.8,-.24,1.6,2,1.1],[-1.9,-.24,-2.2,.4,1.3],[10,-.24,1.4,3,1.3],[12.4,-.24,-2,1,1]],{sombra:false});
  salPoe(R,'toca',[[parede(163).x+.1,-.25,ESG_FRESTA.z,Math.PI/2,.8]]);salPorta(R,{...parede(163),segredo:true},3);
}
function salAntigaV2(R){
  salPorta(R,{x:0,z:10,sul:true},1);
  const {mats,parede,T}=salBaseV2(R,2),v=SAL_TREVO_PTS;
  R.furo(v);salAgua(R,v.map(([x,z])=>[x*1.03,SAL_TREVO.z+(z-SAL_TREVO.z)*1.04]),-.16,mats.canal);salBeira(R,v);
  const n=parede(-90);salJanela(R,'janela_quadrada',{...n,x:0,ry:0,nx:0,nz:-1},3.7,1.15,.3);
  salFeixe(R,[0,3.6,n.z+.1],[0,-6.8],1.1,1.6,.05);
  // Desenho da grade da janela no piso.
  R.pinta(c=>{c.fillStyle='rgba(255,246,205,.42)';for(let i=-2;i<3;i++)for(let j=0;j<4;j++){c.beginPath();c.rect(i*.48-.19+j*.05,-8.9+j*.5,.38,.38);c.fill();}});
  const cols=salDois([5.3,-6.5]);salPoe(R,'coluna',cols.map(([x,z],i)=>[x,0,z,i,1]));for(const [x,z] of cols)R.obs(x,z,.85);
  const baixas=salDois([12.2,1.9]);salPoe(R,'coluna',baixas.map(([x,z],i)=>[x,0,z,i,.62]));for(const [x,z] of baixas)R.obs(x,z,.6);
  const cai=G('cis-queda',()=>{const g=new THREE.PlaneGeometry(1,1,4,6),q=g.attributes.position;for(let i=0;i<q.count;i++){const t=.5-q.getY(i);q.setZ(i,.75*Math.sqrt(t)+.1*Math.cos(q.getX(i)*7));q.setX(i,q.getX(i)*(1+.25*t));}g.computeVertexNormals();return g;});
  for(const s of [-1,1]){
    const q=parede(s>0?-15:195,.1),g=pedraJoint(R.g,q.x,0,q.z);g.rotation.y=q.ry;const m=part(g,cai,mats.queda,0,1.2,.1);m.scale.set(1.1,2.6,1.2);m.castShadow=false;
    R.bloco(q.x,2.6,q.z,1.2,.34,1.2,q.ry,1.4);R.halo(q.x-s*.9,.4,q.z+.3,2.8,0x3fd8b4,.34);R.luz(q.x-s*1.6,1.6,q.z+1,10,0x4fe8c4);
    salAgua(R,s>0?[[9.6,-2.7],[q.x-.3,q.z-.5],[q.x-.3,q.z+.7],[9.6,-1.2]]:[[q.x+.3,q.z-.5],[-9.6,-2.7],[-9.6,-1.2],[q.x+.3,q.z+.7]],.03,mats.canal);
    salPorta(R,parede(s>0?-39:219,.1),s>0?4:3);
    R.fogo(s*3.4,8.3,{alto:.5,luz:20,e:.75});R.obs(s*3.4,8.3,.6);
  }
  salRaizes(R,T,3.4,.6);
  salCogumelos(R,[[-7.6,6.2,.85],[7.6,6.2,.8],...CT.montando?[[-9.2,3,.75],[9.2,3,.7]]:[[-11.2,-4.6,.75],[11.2,-4.6,.7]]]);
  cisPoe(R,'nenufar',[[-5.6,-.05,-.4,1,1.3],[5.2,-.05,-2.4,2,1.2],[.8,-.05,1.6,0,1.1],[-1.4,-.05,-4.2,2,1]],{sombra:false});
}
function salNinhoV2(R){
  const {parede,T}=salBaseV2(R,3);
  // Três tocas fundas, com ombreira de pedra caída e escuro lá dentro.
  const tocas=[-83,-146,-22].map(g=>parede(g,.35));
  salPoe(R,'toca',tocas.map((q,i)=>[q.x,-.1,q.z,q.ry,i?1.5:1.7]));
  for(const q of tocas){R.sombra(q.x-q.nx*1.2,q.z-q.nz*1.2,2.6,2,.85);R.entulho(q.x-q.nx*1.5+q.nz*1.8,q.z-q.nz*1.5-q.nx*1.8,.8,8);}
  salPorta(R,{...tocas[0],toca:true},5);salPorta(R,{...tocas[1],segredo:true},1);salPorta(R,{x:0,z:10,sul:true},2);
  salRaizes(R,T,.62,1.25);
  const raiz=[-104,-62,-126,-42].map((g,i)=>{const q=parede(g,.1);return [q.x,-.2,q.z,q.ry,1.05];});cisPoe(R,'raizA',raiz.filter((_,i)=>i%2),{tom:0xb0a090});cisPoe(R,'raizB',raiz.filter((_,i)=>!(i%2)),{tom:0xb0a090});
  const lixo=[[-9.4,-1.7,.3,1.4],[10.6,.2,2.4,1.35],CT.montando?[-10.4,2,1.2,1.3]:[-9.6,5.2,1.2,1.5],[4.8,-6.4,3.4,1.25],[-3.2,-7.4,4.4,1],[-6.2,6.9,5.2,1.2],[9.6,4.6,.8,1.4],[8,-5.7,2.2,1.1]];
  salPoe(R,'ninhada',lixo.map(([x,z,ry,k])=>[x,0,z,ry,k]));for(const [x,z,,k] of lixo){R.obs(x,z,.85*k);R.sombra(x,z,1.8*k,1.4*k);}
  cisPoe(R,'barris',[[7.2,0,6.6,2,1]]);R.obs(7.2,6.6,1.1);pedraMadeirame(R,-6.9,-1.1,.5,1,PM.caixote);R.obs(-6.9,-1.1,.8);
  const t=parede(-46,.2);salPoe(R,'trapo',[[t.x,3.3,t.z,t.ry,1.3]]);
  salCogumelos(R,[[-2.9,-5.7,.75],[-9.7,-5,.7],[6,7.5,.6]]);
  for(const [x,z,k,n] of [[-5.8,-3.4,1,11],[5.4,-3.6,.8,8],[-8.4,3,.9,9],[10.2,2.6,.9,9],[-4.4,7.6,.8,7],[3.2,-7.8,.7,7]])R.entulho(x,z,k,n);
  R.pinta(c=>{for(let i=0;i<520;i++){c.fillStyle=['#5b443377','#3a2c2277','#c9c0a050'][i%3];const t=R.rnd(0,TAU),r=6.5+R.rnd(-2.5,5);c.save();c.translate(r*Math.cos(t),r*.8*Math.sin(t));c.rotate(R.rnd(0,3));c.fillRect(0,0,R.rnd(.15,.7),.055);c.restore();}});
  R.luz(0,3,2,26,0xffb070);
  const chave=pedraJoint(R.g,0,1.2,-1);part(chave,cisPeca('chave',false,salGlb),pedraBase.peca).scale.setScalar(1.1);
  const brilho=R.halo(0,1.2,-1,3,0xffc45e,0);X.chaveG=chave;
  R.fala(()=>{chave.visible=X.cleared.has(3)&&!X.key;brilho.k=chave.visible?.5:0;chave.rotation.y=S.clock*1.6;chave.position.y=1.2+.12*Math.sin(S.clock*2.4);});
}
function salCapelaV2(R){
  const {parede,T}=salBaseV2(R,4);
  salPoe(R,'estatua',[[0,.1,-8.9,0,1.42]]);salPoe(R,'altar',[[0,0,-8,0,1.12]]);
  for(const x of [-2.6,-1.3,0,1.3,2.6])R.obs(x,-7.4-.12*x*x,1);R.obs(0,-6.6,1);
  R.halo(0,1.2,-7.2,3,0x3fd8a4,.1);R.luz(0,4.4,-5.4,17,0x9fe8d0);
  for(const s of [-1,1]){R.chama(s*1.96,2.2,-6.54,.3);R.luz(s*1.96,2.4,-6.2,8,0xffb060,true);}
  for(const g of [-133,-47,-155,-25]){const q=parede(g,.1);salJanela(R,'janela',q,1.5,1.12);R.luz(q.x-q.nx*1.6,2.2,q.z-q.nz*1.6,11,0x4fe8cc);
    R.pinta(c=>{const x=q.x-q.nx*2.4,z=q.z-q.nz*2.4,f=c.createRadialGradient(x,z,0,x,z,1.7);f.addColorStop(0,'rgba(110,255,220,.34)');f.addColorStop(1,'rgba(110,255,220,0)');c.fillStyle=f;c.fillRect(x-2,z-2,4,4);});}
  const cols=salDois([4.9,-6.2]);salPoe(R,'coluna',cols.map(([x,z],i)=>[x,0,z,i,1]));for(const [x,z] of cols)R.obs(x,z,.85);
  const bancos=[];for(const s of [-1,1])for(const [i,z] of [-.6,1.9,4.4].entries())bancos.push([s*5.8,0,z,Math.PI+s*(.24+.03*i),1.25]);
  salPoe(R,'banco',bancos.slice(0,5));salPoe(R,'banco_quebrado',[bancos[5]]);
  for(const [x,,z,ry] of bancos)for(const t of [-1.6,-.55,.55,1.6])R.obs(x+t*Math.cos(ry),z-t*Math.sin(ry),.6);
  salPorta(R,parede(186,.1),5);salPorta(R,{x:0,z:10,sul:true},2);
  salRaizes(R,T,3,.6);
  salCogumelos(R,[[-11.7,3,.85],[11.9,2.4,.85],[-10.4,7,.75],[10.5,7,.75]]);
  R.pinta(c=>{for(const [x,z,r,a] of [[0,-3.6,2.6,.34],[.2,-.4,2.3,.26],[-.1,2.8,2.1,.18],[0,5.8,1.8,.1]]){const q=c.createRadialGradient(x,z,0,x,z,r);q.addColorStop(0,'rgba(90,235,190,'+a+')');q.addColorStop(1,'rgba(90,235,190,0)');c.fillStyle=q;c.fillRect(x-r,z-r,2*r,2*r);}});
  const bau=pedraJoint(R.g,ESG_BAU.x,0,ESG_BAU.z);bau.rotation.y=-.5;part(bau,G('sal-bau',()=>{const E=pedraEscultor();PM.bau(E,true);return E.finish();}),pedraBase.peca).scale.setScalar(1.15);
  R.obs(ESG_BAU.x,ESG_BAU.z,.95);R.sombra(ESG_BAU.x,ESG_BAU.z,1.5,1.1);
  const b=R.halo(ESG_BAU.x,.95,ESG_BAU.z+.3,2.6,0xffa030,.25);R.fala(()=>{b.k=X.bauEsg?0:X.cleared.has(4)?.5:.2;});
}
if(salasV2){
  const [,,salas,luzes]=PEDRA_REGIOES.esgotos;
  salas.splice(0,5,salBocaV2,salGaleriaV2,salAntigaV2,salNinhoV2,salCapelaV2);
  luzes.splice(0,5,...Array.from({length:5},()=>[0xdcdcd0,0x46524c,1.25,0xffeccc,2.2,0x010303]));
  if(esgotos)pedraRegiao('esgotos');
}
