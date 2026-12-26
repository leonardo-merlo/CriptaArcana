/* ---------- acampamento: o lugar entre um mapa e outro ---------- */
// Pela imagem acampamento-v1. Uma região de uma sala só, sem luta, que nasce vencida. Usa o motor de região dos Esgotos, como a Geleira.
// Tudo no nível do piso: o grupo entra e sai pela escada ao norte.
const acaGlb=acaNova?await loadPreviewModel('__ACAMPAMENTO__'):null;
// Geometria de uma peça do Blender, com chave própria para não trocar com a de outro mapa que tenha o mesmo nome.
function cisPecaDe(prefixo,nome,glb,espelho=false){
  return G(prefixo+nome+(espelho?'-e':''),()=>{
    const o=glb.getObjectByName(nome),s=o.geometry.index?o.geometry.toNonIndexed():o.geometry,{position:p,normal:n,color:c}=s.attributes,g=new THREE.BufferGeometry(),P=[],N=[],C=[],x=espelho?-1:1;
    for(let i=0;i<p.count;i+=3)for(const k of espelho?[0,2,1]:[0,1,2]){const j=i+k;P.push(x*p.getX(j),p.getY(j),p.getZ(j));N.push(x*n.getX(j),n.getY(j),n.getZ(j));C.push(c.getX(j),c.getY(j),c.getZ(j));}
    for(const [a,l] of [['position',P],['normal',N],['color',C]])g.setAttribute(a,new THREE.Float32BufferAttribute(l,3));
    return g;
  });
}
const acaPeca=nome=>cisPecaDe('aca-',nome,acaGlb);
const ACA_FOGO={x:0,z:3},ACA_MESA={x:0,z:-4.6},ACA_FORJA={x:-10.8,z:-2.7},ACA_BIGORNA={x:-7.7,z:.35},ACA_FERREIRA={x:-7.95,z:-.75,ry:.16},ACA_TREINO={x:9.6,z:.9,ry:-.72},ACA_ESCADA={x:0,z:-8.7};
// Peças baixas: a sombra delas não aparece e custaria desenhar tudo outra vez.
const ACA_RASO=new Set(['capim','flor_roxa','flor_branca','rocha_c','piso_mesa','corda','escada','murete_c']);
const ACA_FORMA=[[0,0,14.8,8.5,2.5],[0,-7.5,3,2.3,4]];
// Pedestais em volta da mesa, um para cada chama.
const ACA_PEDESTAIS=[['prisao',-4.15,-4.55],['esgotos',4.15,-4.55],['geleira',-3.05,-6],['deserto',3.05,-6],['floresta',-3.05,-3.1],['lava',3.05,-3.1]];
const ACA_ALVOS=[['treino_palha',7.6,-.3,-.5],['treino_aco',10.5,-1.3,-.35],['treino_palha',10.3,2.5,-.6],['treino_alvo',12.6,.2,-1]];

/* ---------- alvos do treino ---------- */
// São inimigos para o combate, então todo golpe e todo poder vale neles. Não atacam, não andam e nunca caem.
const ACA_ALVO_VIDA=1e6;
if(acaNova){
  const material=()=>pedraFixo('aca-treino',()=>Object.assign(prisonFinish(.66),{color:new THREE.Color(0xbcc6d6)}));
  const monta=nome=>()=>{const g=new THREE.Group(),eixo=pedraJoint(g,0,.1,0);part(eixo,acaPeca(nome),material(),0,-.1,0);g.userData.eixo=eixo;return g;};
  for(const [id,nome,r,h] of [['treino_palha','boneco_palha',.55,2.5],['treino_aco','boneco_aco',.55,2.5],['treino_alvo','alvo',.75,2.3]])
    ETYPES[id]={ai:'treino',hp:ACA_ALVO_VIDA,speed:0,r,dmg:0,h,color:0xd9b06a,build:monta(nome),nome:'Treino'};
  AI.treino=(e,dt)=>acaBalanca(e,dt);
}
// O boneco cede para longe do golpe e volta como mola. Parado o ataque, diz quanto foi o dano da sequência.
function acaBalanca(e,dt){
  const q=e.treino,levou=e.maxHp-e.hp;
  if(levou>0){
    e.hp=e.maxHp;q.soma+=levou;q.de??=S.time;q.ultimo=S.time;
    const p=P&&!P.dead?P.pos:ACA_FOGO,x=e.pos.x-p.x,z=e.pos.z-p.z,l=Math.hypot(x,z)||1,f=Math.min(3.4,1.3+levou*.035);
    q.vx+=z/l*f;q.vz-=x/l*f;
    if(e.type!=='treino_aco')emit(e.pos.x,1.4,e.pos.z,0xe6c470,Math.min(10,3+Math.round(levou/8)),{speed:1.8,up:1.6,life:.6,size:.2,grav:-5});
  }
  if(q.soma&&S.time-q.ultimo>1.5){
    const t=q.ultimo-q.de;floatText(e.pos.x,e.T.h+.7,e.pos.z,q.soma+' de dano'+(t>.4?' em '+t.toFixed(1).replace('.',',')+' s':''),'#ffe2a0','big');
    q.soma=0;q.de=null;
  }
}
function acaTreinoTick(dt){
  for(const e of enemies)if(e.treino){
    const q=e.treino,d=Math.min(dt,1/30);
    q.vx+=(-90*q.x-7*q.vx)*d;q.vz+=(-90*q.z-7*q.vz)*d;q.x+=q.vx*d;q.z+=q.vz*d;
    e.pos.set(q.casa[0],0,q.casa[1]);e.kb.set(0,0,0);e.face=q.casa[2];e.mesh.rotation.set(0,q.casa[2],0);
    // A mola vive no espaço da sala. Aqui ela vira para o do boneco.
    const c=Math.cos(q.casa[2]),s=Math.sin(q.casa[2]);e.mesh.userData.eixo.rotation.set(clamp(q.x*c-q.z*s,-.5,.5),0,clamp(q.x*s+q.z*c,-.5,.5));
  }
}
function acaLimpa(){for(let i=enemies.length-1;i>=0;i--)if(enemies[i].treino){scene.remove(enemies[i].mesh);enemies[i].bar.remove();enemies.splice(i,1);}}

/* ---------- paisagem ---------- */
// Ruído suave de grade, igual em toda montagem.
const acaRuido=(x,z)=>{const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);},a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return (h(a,b)*(1-s)+h(a+1,b)*s)*(1-t)+(h(a,b+1)*(1-s)+h(a+1,b+1)*s)*t;};
// O rio, do pé da montanha até sumir atrás das árvores.
const ACA_RIO=[[1,-36],[4,-30],[2.5,-25.5],[6.5,-22],[11,-20.5],[14,-17.5],[20,-16.5],[30,-16]];
const acaRioLonge=(x,z)=>{let d=99;for(let i=1;i<ACA_RIO.length;i++){const [a,b]=ACA_RIO[i-1],[c,e]=ACA_RIO[i],t=clamp(((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2),0,1);d=Math.min(d,Math.hypot(x-a-(c-a)*t,z-b-(e-b)*t));}return d;};
function acaAltura(pts,x,z){
  const d=desFora(pts,[],x,z);if(d<-.4)return -1.6;
  // Vala da escada, para os degraus aparecerem descendo.
  if(Math.abs(x)<4&&z<-9.2&&z>-17)return Math.min(-1.2-(-9.2-z)*.62,-3.6);
  const k=THREE.MathUtils.smoothstep(d,.2,20),copa=THREE.MathUtils.smoothstep(d,4,8)*THREE.MathUtils.smoothstep(acaRioLonge(x,z),.9,2.6);
  let y=-.12-.5*THREE.MathUtils.smoothstep(d,0,2.5)-10.5*k+copa*(2.1*acaRuido(x*.62,z*.62)+.8*acaRuido(x*1.5+9,z*1.5));
  // Montanha ao fundo, à direita.
  const m=Math.hypot((x-25)*.8,z+45);if(m<24)y+=(24-m)*.75*(.78+.44*acaRuido(x*.28+3,z*.28));
  return y;
}
function acaPaisagem(R,pts){
  const X0=-48,Z0=-50,W=96,H=70,nx=128,nz=94,pos=[],cor=[],c=new THREE.Color(),P=[],D=[];
  const relva=new THREE.Color(0x3c5236),mata=new THREE.Color(0x1f4142),copaCor=new THREE.Color(0x35605a),pedra=new THREE.Color(0x6a5c94),neve=new THREE.Color(0xa79fd0),longe=new THREE.Color(0x11163a);
  for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){const x=X0+a*W/nx+((b%2)-.5)*.3,z=Z0+b*H/nz;P.push([x,acaAltura(pts,x,z),z]);D.push(desFora(pts,[],x,z));}
  // Faces chapadas com a luz da noite já pintada, para a placa de vídeo não refazer conta nenhuma.
  const sol=new THREE.Vector3(-.45,.8,.4).normalize(),u=new THREE.Vector3(),v=new THREE.Vector3(),n=new THREE.Vector3();
  for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){
    const q=b*(nx+1)+a;if(D[q]<-2.5&&D[q+nx+2]<-2.5)continue;
    for(const t of [[q,q+nx+1,q+1],[q+1,q+nx+1,q+nx+2]]){
      const [A,B,C]=t.map(i=>P[i]),d=(D[t[0]]+D[t[1]]+D[t[2]])/3,x=(A[0]+B[0]+C[0])/3,y=(A[1]+B[1]+C[1])/3,z=(A[2]+B[2]+C[2])/3;
      u.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);v.set(C[0]-A[0],C[1]-A[1],C[2]-A[2]);n.crossVectors(u,v).normalize();
      const luz=.42+.75*Math.max(0,n.dot(sol)),m=24-Math.hypot((x-25)*.8,z+45),g=acaRuido(x*1.7,z*1.7);
      c.copy(mata).lerp(copaCor,clamp(acaRuido(x*.62,z*.62)*1.5-.45,0,1)*(.6+.4*g));
      if(m>5)c.lerp(pedra,THREE.MathUtils.smoothstep(m,5,8)).lerp(neve,THREE.MathUtils.smoothstep(m,14,19)*(g>.45?.7:.15));
      c.lerp(relva,1-THREE.MathUtils.smoothstep(d,.8,3.6));c.multiplyScalar(luz*(m>5?.42:.34));
      c.lerp(longe,THREE.MathUtils.smoothstep(d,6,34)*.62);
      // Brilho da fogueira que ainda alcança a beira.
      const f=Math.max(0,1-Math.hypot(x,z-3)/19)*.1;c.r+=f*.35;c.g+=f*.2;c.b+=f*.05;
      for(const p of [A,B,C])pos.push(...p),cor.push(c.r,c.g,c.b);
    }
  }
  // Rio e luzes da vila no mesmo desenho.
  const tira=(x0,z0,x1,z1,l0,l1,y,rgb)=>{const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz)||1,ox=-dz/L,oz=dx/L,Q=[[x0+ox*l0,y,z0+oz*l0],[x0-ox*l0,y,z0-oz*l0],[x1+ox*l1,y,z1+oz*l1],[x1-ox*l1,y,z1-oz*l1]];for(const i of [0,2,1,1,2,3])pos.push(...Q[i]),cor.push(...rgb);};
  const fina=Array.from({length:(ACA_RIO.length-1)*5+1},(_,i)=>{const t=i/5,k=Math.min(ACA_RIO.length-2,Math.floor(t)),f=t-k,w=j=>ACA_RIO[clamp(j,0,ACA_RIO.length-1)],h=e=>{const [a,b,q,r]=[w(k-1)[e],w(k)[e],w(k+1)[e],w(k+2)[e]];return .5*(2*b+(q-a)*f+(2*a-5*b+4*q-r)*f*f+(3*b-a-3*q+r)*f**3);};return [h(0),h(1)];});
  const alto=(x,z)=>Math.max(...[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]].map(([a,b])=>acaAltura(pts,x+a,z+b)))+.12;
  // Cada ponto do rio tem uma altura só e uma margem só, para os pedaços se encontrarem sem degrau.
  const nivel=fina.map(([a,b])=>alto(a,b)),liso=nivel.map((_,i)=>Math.max(...nivel.slice(Math.max(0,i-2),i+3)));
  const lado=fina.map((_,i)=>{const [a,b]=fina[Math.max(0,i-1)],[e,f]=fina[Math.min(fina.length-1,i+1)],l=Math.hypot(e-a,f-b)||1;return [-(f-b)/l,(e-a)/l];});
  for(const [w,sobe,rgb] of [[.95,0,[.014,.04,.15]],[.55,.05,[.03,.11,.34]],[.16,.1,[.13,.32,.62]]])for(let i=1;i<fina.length;i++){
    const Q=[i-1,i].flatMap(j=>[1,-1].map(s=>[fina[j][0]+s*w*lado[j][0],liso[j]+sobe,fina[j][1]+s*w*lado[j][1]]));
    for(const q of [0,2,1,1,2,3])pos.push(...Q[q]),cor.push(...rgb);
  }
  for(const [x,z] of [[-.4,-23],[.3,-23.6],[-1.2,-22.6],[.5,-22.4],[9.5,-23.4],[10.3,-23.8],[-.6,-24.6]]){const y=alto(x,z)+.35;tira(x-.16,z,x+.16,z,.13,.13,y,[1,.62,.2]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));
  const m=part(R.g,g,pedraFixo('aca-longe',()=>new THREE.MeshBasicMaterial({vertexColors:true})));m.userData.unica=true;m.castShadow=m.receiveShadow=false;
}

/* ---------- piso ---------- */
function acaPiso(R,pts){
  const {rnd}=R,{x:tx,z:tz}=ACA_TREINO;
  R.pinta(c=>{
    c.lineJoin=c.lineCap='round';
    const mancha=(x,z,a,b,cor,g=0)=>{c.fillStyle=cor;c.beginPath();c.ellipse(x,z,a,b,g,0,TAU);c.fill();};
    c.fillStyle='#54683a';c.fillRect(-16,-10,32,20);
    for(let i=0;i<420;i++)mancha(rnd(-16,16),rnd(-10,10),rnd(.2,1.1),rnd(.08,.4),['rgba(116,138,66,.35)','rgba(48,74,46,.4)','rgba(78,92,48,.4)'][i%3],rnd(-.5,.5));
    // Terra batida: do fogo até a forja, a mesa, a escada e o treino.
    const trilha=[[0,3,6.6,4.2],[0,-3.2,6,4.4],[0,-8.2,3.1,2.4],[-7.6,-.2,5.4,4.1],[5.4,2,4,2.6],[0,7,2.4,2]];
    for(const [k,cor] of [[1.1,'rgba(98,84,56,.55)'],[1,'#8d6b4e']])for(const [x,z,a,b] of trilha){c.fillStyle=cor;c.beginPath();for(let i=0;i<=40;i++){const t=i*TAU/40,q=k*(1+.06*Math.sin(t*5+x)+.05*Math.sin(t*9+z));i?c.lineTo(x+a*q*Math.cos(t),z+b*q*Math.sin(t)):c.moveTo(x+a*q,z);}c.fill();}
    for(let i=0;i<330;i++){const [x,z,a,b]=trilha[i%trilha.length],t=rnd(0,TAU),d=Math.sqrt(rnd());mancha(x+a*d*Math.cos(t),z+b*d*Math.sin(t),rnd(.15,.9),rnd(.07,.35),i%2?'rgba(172,136,96,.22)':'rgba(70,48,44,.2)',rnd(-.4,.4));}
    // Areia do treino.
    c.save();c.translate(tx,tz);c.rotate(-ACA_TREINO.ry);
    c.fillStyle='#b08a5c';c.beginPath();c.ellipse(0,0,4.35,3.95,0,0,TAU);c.fill();c.strokeStyle='rgba(88,66,46,.6)';c.lineWidth=.16;c.stroke();
    for(let i=0;i<150;i++){const t=rnd(0,TAU),d=Math.sqrt(rnd())*.94;mancha(4.2*d*Math.cos(t),3.8*d*Math.sin(t),rnd(.15,.9),rnd(.06,.3),i%2?'rgba(214,176,120,.3)':'rgba(110,76,56,.22)',rnd(-.5,.5));}
    c.restore();
    // Lajes soltas, gastas e com grama nas juntas.
    const laje=(x,z,w,h,g,f)=>{c.save();c.translate(x,z);c.rotate(g);const v=Array.from({length:7},(_,i)=>{const t=i*TAU/7+rnd(-.2,.2),q=rnd(.86,1.05);return [w*q*Math.cos(t),h*q*Math.sin(t)];}),pinta=(k,dy,cor)=>{c.fillStyle=cor;c.beginPath();v.forEach(([a,b],i)=>i?c.lineTo(a*k,b*k+dy):c.moveTo(a*k,b*k+dy));c.closePath();c.fill();};
      pinta(1.07,.05,'rgba(44,34,44,.6)');pinta(1,0,['#7c7488','#858094','#746b7e','#8e8898'][f%4]);pinta(.86,-.03,'rgba(172,166,184,.16)');c.restore();};
    let f=0;const longe=[];
    const poe=(x,z,k=1)=>{if(Math.hypot(x-ACA_FOGO.x,z-ACA_FOGO.z)<1.7||Math.hypot(x,z+4.6)<3.5||((x-tx)/4.8)**2+((z-tz)/4.7)**2<1||longe.some(([a,b])=>Math.hypot(a-x,b-z)<.95*k))return;longe.push([x,z]);laje(x,z,rnd(.5,.78)*k,rnd(.36,.52)*k,rnd(-.3,.3),f++);};
    for(let i=0;i<60;i++)poe(rnd(-2.6,2.6),rnd(4.8,9.4));
    for(let i=0;i<80;i++)poe(rnd(-12,-4.6),rnd(-1.4,3.4));
    for(let i=0;i<60;i++){const t=rnd(0,TAU),d=rnd(3.7,5.4);poe(d*Math.cos(t)*1.12,-4.6+d*Math.sin(t)*.9);}
    for(let i=0;i<34;i++)poe(rnd(3.4,6.4),rnd(2.2,6.6));for(let i=0;i<30;i++)poe(rnd(-2.8,2.8),rnd(-9.8,-7.6),1.1);for(let i=0;i<34;i++)poe(rnd(-12,12),rnd(-7,7.6),.85);
    // A noite pesa nas beiras e o fogo aquece o meio.
    const q=c.createRadialGradient(0,1.5,3,0,1,16);q.addColorStop(0,'rgba(24,20,66,0)');q.addColorStop(1,'rgba(20,20,70,.42)');c.fillStyle=q;c.fillRect(-16,-10,32,20);
    for(const [x,z,r,a] of [[ACA_FOGO.x,ACA_FOGO.z,6.4,.5],[-10.4,-.6,3.6,.42],[-3.2,-9.2,2.4,.3],[3.2,-9.2,2.4,.3]]){const g=c.createRadialGradient(x,z,.3,x,z,r);g.addColorStop(0,'rgba(255,170,84,'+a+')');g.addColorStop(1,'rgba(240,130,70,0)');c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r);}
  });
}

/* ---------- chama colorida dos pedestais ---------- */
const acaChamaGeo=()=>G('aca-chama',()=>new THREE.LatheGeometry([[0,0],[.2,.05],[.3,.22],[.27,.42],[.16,.68],[.07,.9],[0,1.12]].map(([x,y])=>new THREE.Vector2(x,y)),9));
function acaChama(R,x,y,z,cor){
  const g=pedraJoint(R.g,x,y,z),c=new THREE.Color(cor),nivel=[[1,c.clone().multiplyScalar(.75),.55],[.68,c.clone().lerp(new THREE.Color(0xffffff),.25),.8],[.38,c.clone().lerp(new THREE.Color(0xffffff),.8),1]].map(([k,q,a],i)=>{
    const m=part(g,acaChamaGeo(),pedraFixo('aca-chama-'+cor+i,()=>new THREE.MeshBasicMaterial({color:q,transparent:true,opacity:a,depthWrite:false,toneMapped:false})),0,.02,i*.02);m.castShadow=false;m.renderOrder=3+i;m.scale.setScalar(k);return [m,k];});
  R.halo(x,y+.5,z+.1,3.2,cor,.55);R.pinta(q=>{const s='#'+c.getHexString(),f=q.createRadialGradient(x,z+.5,.3,x,z+.5,2.3);f.addColorStop(0,s+'66');f.addColorStop(1,s+'00');q.fillStyle=f;q.fillRect(x-2.4,z-2,4.8,4.8);});
  R.fala(dt=>{nivel.forEach(([m,k],i)=>{const t=S.clock*(7+i*2)+x;m.scale.set(k*(1+.08*Math.sin(t)),k*(1+.16*Math.sin(t*1.3+1)),k*(1+.08*Math.cos(t)));m.rotation.y+=dt*1.6;});
    if(Math.random()<dt*7)emit(x+rand(-.15,.15),y+.5,z,cor,1,{speed:.3,up:1.7,life:.7,size:.2,grav:.4});});
}

/* ---------- a sala ---------- */
function acaSala(R){
  const pts=salCurva(ACA_FORMA),T=salTrilho(pts),{rnd}=R,m={},por=(nome,x,y,z,ry=0,k=1,rx=0)=>(m[nome]||=[]).push([x,y,z,ry,k,rx]);
  const fecha=(lotes,op={})=>{for(const nome in lotes){
    const L=lotes[nome],luz=nome.endsWith('_luz'),i=new THREE.InstancedMesh(acaPeca(nome),luz?pedraBase.brilho:op.mat||pedraBase.peca,L.length);
    L.forEach(([x,y,z,ry,k,rx=0],n)=>{dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,0,'YXZ');dummy.scale.setScalar(k);dummy.updateMatrix();i.setMatrixAt(n,dummy.matrix);if(op.tom)i.setColorAt(n,new THREE.Color(op.tom));});
    dummy.rotation.order='XYZ';i.castShadow=!luz&&op.sombra!==false&&!ACA_RASO.has(nome);i.receiveShadow=!luz;i.frustumCulled=false;R.g.add(i);}};
  X.cleared.add(0);S.rooms=0;
  R.tinta=0xd8d2e6;R.piso=pedraFixo('aca-piso',()=>{const q=pedraBase.piso.clone();q.color.set(0xf4eef2);q.bumpMap=null;return q;});
  R.contorno([[0,-10],[16,-10],[16,10],[0,10]],{paredes:false,escada:false,mascara:(x,z)=>salDentroDe(pts,x,z)});
  R.volta=pts;R.pisoPts=pts.map(([x,z])=>{const l=Math.hypot(x,z);return [x+x/l*.7,z+z/l*.7];});
  acaPiso(R,pts);acaPaisagem(R,pts);

  // Muros caídos em volta. Altos só no fundo. Na frente ninguém passa e nada cobre o piso.
  const pula=(x,z)=>z<-7.6&&Math.abs(x)<3.9||z<-5.6&&(Math.abs(x+6.6)<2.4||Math.abs(x-8.2)<2.1)||x<-9&&z<-1&&z>-6;
  for(let s=0,i=0;s<T.total-.6;i++){
    const q=T.corda(s,1.9),ry=Math.atan2(-q.nx,-q.nz),fundo=q.z<-2.5,frente=q.z>4.6;s+=1.98;
    if(pula(q.x,q.z))continue;
    const x=q.x+q.nx*.35,z=q.z+q.nz*.35,v=i%5;
    if(fundo)por(v===1?'muro_hera':v===3?'rocha_b':v%2?'murete_a':'murete_b',x,-.04,z,ry+(v===3?rnd(0,6):0),v===3?1.25:1);
    else if(frente)por(v===0||v===3?'murete_c':v===2?'rocha_a':'murete_a',x,v===1||v===4?-.16:-.05,z,ry+(v===2?rnd(0,6):0),v===2?1.15:1);
    else por(v===0?'rocha_b':v===2?'murete_b':v===4?'rocha_b':'murete_a',x,-.05,z,v&&v<4?ry:rnd(0,6),v&&v<4?1:1.2);
    if(rnd()<.8)por('rocha_'+(rnd()<.4?'a':'c'),x+q.nx*rnd(.6,1.4)+rnd(-.5,.5),-.28,z+q.nz*rnd(.6,1.4),rnd(0,6),rnd(.8,1.5));
    if(rnd()<.45)por('rocha_c',q.x-q.nx*rnd(.5,.9),0,q.z-q.nz*rnd(.5,.9),rnd(0,6),rnd(.5,.9));
    if(rnd()<.75)por('capim',q.x-q.nx*rnd(.4,1.3),0,q.z-q.nz*rnd(.4,1.3),rnd(0,6),rnd(.7,1.1));
  }
  for(let a=0;a<T.total;a+=.7){const q=T.corda(a,.7);if(!(q.z<-7.8&&Math.abs(q.x)<2.5))R.obs(q.x+q.nx*.25,q.z+q.nz*.25,.6);}
  // O vão que a imagem deixou no muro da frente fica fechado por estas pedras.
  for(const [n,x,z,ry,k] of [['rocha_b',-.9,8.75,.4,1],['rocha_a',.7,8.85,2,1.1],['rocha_c',1.8,8.6,1,1.2],['rocha_a',-2.3,8.7,4,.95]])por(n,x,-.12,z,ry,k);

  // Fundo: arcos, escada larga e lanternas.
  por('arco_grande',-6.6,-.05,-8,.2,1);por('arco_pequeno',8.2,-.05,-7.7,-.24,1);for(const x of [-8.3,-4.9])R.obs(x,-7.8,.9);for(const x of [6.7,9.6])R.obs(x,-7.6,.8);
  por('escada',0,.02,-9.6,0,1);for(const s of [-1,1]){por('pilar',s*3.25,0,-9.05,0,1);por('pilar_luz',s*3.25,0,-9.05,0,1);desObs(R,s*3.25,-9,.75);R.halo(s*3.25,3.3,-8.9,2.8,0xffb04a,.6);R.luz(s*3.1,3,-8,13,0xffa850,false);}

  // Mesa do mapa e os quatro pedestais.
  const {x:mx,z:mz}=ACA_MESA;por('piso_mesa',mx,.01,mz,0,1.12);por('mesa',mx,0,mz,0,1);R.obs(mx,mz,2.15);R.sombra(mx,mz+.5,3.1,2.6,.5);
  for(const [id,x,z] of ACA_PEDESTAIS){por('pedestal',x,0,z,0,1.05);desObs(R,x,z,.62);if(acaTemChama(id))acaChama(R,x,1,z,acaMapaDe(id).chama);}
  // Um brilho pequeno em cima do destino escolhido, no desenho da mesa.
  const marca=pedraJoint(R.g,mx,1.05,mz),pino=part(marca,G('aca-pino',()=>new THREE.ConeGeometry(.16,.42,6).rotateX(Math.PI)),pedraFixo('aca-pino',()=>new THREE.MeshBasicMaterial({color:0xffe27a,toneMapped:false})));pino.castShadow=false;
  R.fala(()=>{const [x,z]=acaDestino().lugar;marca.position.set(mx+x,1.5+.09*Math.sin(S.clock*3),mz+z);pino.rotation.y=S.clock*1.4;});

  // Fogueira e troncos.
  const {x:fx,z:fz}=ACA_FOGO;por('fogueira',fx,0,fz,.3,1.08);por('caldo_luz',fx,0,fz,.3,1.08);R.obs(fx,fz,1.1);R.sombra(fx,fz,1.9,1.5,.4);
  R.chama(fx,.5,fz+.45,1.35,.9);R.luz(fx,1.7,fz+.4,42,0xff9340,false);
  for(const [a,d] of [[.72,2.95],[2.42,2.95],[3.86,2.75],[5.56,2.75]]){const x=fx+d*Math.cos(a),z=fz+d*Math.sin(a)*.92,ry=Math.PI/2-a;por('tronco',x,0,z,ry,1);R.sombra(x,z+.1,1.1,.7,.45);for(const e of [-.45,.45])R.obs(x+e*Math.cos(ry),z-e*Math.sin(ry),.38);}
  R.fala(dt=>{if(Math.random()<dt*5)emit(fx+rand(-.4,.4),1,fz,0xffb45a,1,{speed:.5,up:3,life:1.5,size:.13,grav:.5});});

  // Forja.
  const {x:ox,z:oz}=ACA_FORJA;por('forja',ox,0,oz,.12,1.04);por('forja_luz',ox,0,oz,.12,1.04);R.sombra(ox,oz,3.2,2.3,.55);for(const [a,b,r] of [[-1.7,-.6,1.4],[-.2,-1,1.5],[1.5,-1.1,1.2],[-2.4,1.5,.5],[2.6,1.5,.4]])R.obs(ox+a,oz+b,r);
  R.luz(ox+.1,1.7,oz+1.2,34,0xff8636,false);R.halo(ox-.1,1.1,oz+.2,2.8,0xff8a30,.55);
  R.fala(dt=>{if(Math.random()<dt*3.4)emit(ox-.5+rand(-.15,.15),4.7,oz-1.1,0x8d86a6,1,{speed:.25,up:1.1,life:2.6,size:.9,grav:.1});});
  const {x:bx,z:bz}=ACA_BIGORNA;por('bigorna',bx,0,bz,.16,1.05);desObs(R,bx,bz,.62);
  for(const [n,x,z,ry,k,r] of [['tina',-10.7,2.7,0,1.1,.85],['armas',-5.6,-3.3,.12,1,.75],['barril',-12.9,.9,0,1.05,.55],['barril',-12.4,1.9,1,.9,.5],['barril',-4.7,-7.5,.3,.95,.5],['caixote',6.1,-6.9,.4,1,.6],['caixote',-13,-.2,.2,.8,.5]]){por(n,x,0,z,ry,k);desObs(R,x,z,r);}
  por('tina_luz',-10.7,0,2.7,0,1.1);por('corda',-9.3,0,3.5,.5,1);
  R.obs(-6.2,-3.3,.5);R.obs(-5,-3.3,.5);

  // Treino: a corda abre do lado da fogueira.
  const {x:tx,z:tz,ry:tr}=ACA_TREINO,co=Math.cos(tr),se=Math.sin(tr);por('cerca',tx,0,tz,tr,1);
  for(let a=-1.5;a<3.52;a+=.17){const x=4.1*Math.cos(a),z=-3.7*Math.sin(a);R.obs(tx+x*co+z*se,tz-x*se+z*co,.32);}
  por('flechas',13.2,0,2.2,0,1);desObs(R,13.2,2.2,.45);
  acaLimpa();
  for(const [tipo,x,z,ry] of ACA_ALVOS){const e=spawnEnemy(tipo,x,z);e.spawnT=0;e.mesh.scale.setScalar(e.baseScale);e.hp=e.maxHp=ACA_ALVO_VIDA;e.bar.style.display='none';e.face=ry;e.treino={casa:[x,z,ry],x:0,z:0,vx:0,vz:0,soma:0,de:null,ultimo:0};R.obs(x,z,.3);R.sombra(x+.1,z+.1,.95,.7,.5);}

  // Árvores e plantas. As grandes ficam no fundo, onde não cobrem ninguém.
  for(const [x,z,ry,k] of [[-14.2,-7.2,.4,1.5],[14.6,-5.6,2,1.4]])por('arvore',x,-.3,z,ry,k);
  for(const [x,z,k] of [[-15.6,5.4,1.6],[-13.4,8.4,1.7],[-10.6,9.7,1.4],[11.4,9.4,1.4],[14.2,7.4,1.7],[16,4.2,1.5],[-11.4,-8.3,1.4],[4.8,-9,1],[11.6,-7.6,1.2],[-15.8,-1.5,1.4],[15.9,-1,1.4]])por('arbusto',x,-.35,z,rnd(0,6),k);
  for(const [x,z,k] of [[-13.1,4.6,1],[-13.5,5.3,.8],[-5.4,8,1],[-6,7.7,.8],[5.2,-7.6,.9],[13.9,-3.6,1],[6.4,7.6,.8]])por('flor_roxa',x,0,z,x,k);
  for(const [x,z,k] of [[-6.8,7.4,1.2],[-3.7,8,1],[4.4,7.7,1.2],[8.6,7,1],[-12.4,3.6,1]])por('flor_branca',x,0,z,x,k);
  fecha(m);
  const mata={},feitas=[];
  for(let t=0;t<240&&feitas.length<13;t++){const x=rnd(-30,30),z=rnd(-24,13),d=desFora(pts,[],x,z);if(d<4.5||d>14||z<-8&&(Math.abs(x)<6.5||x>0&&x<21)||acaRioLonge(x,z)<3||z>-4&&Math.abs(x)<19||feitas.some(([a,b])=>Math.hypot(a-x,b-z)<4))continue;feitas.push([x,z]);(mata.arvore||=[]).push([x,acaAltura(pts,x,z)-1.6,z,rnd(0,6),rnd(1.1,1.7)]);}
  // Ao longe a árvore é só um vulto: sem conta de luz, desenha bem mais rápido.
  fecha(mata,{mat:pedraFixo('aca-mata',()=>new THREE.MeshBasicMaterial({vertexColors:true})),tom:0x2a3a55,sombra:false});

  acaFerreira(R);
  (R.portasFixas||=[]).push({dest:-1,lado:'norte',ux:0,uz:-1,x:ACA_ESCADA.x,z:ACA_ESCADA.z,pronta:true});
}
// Ela bate três vezes, olha o ferro e recomeça. Quando alguém chega perto, para e olha para a pessoa.
function acaFerreira(R){
  const {x,z,ry}=ACA_FERREIRA,f=ferreiraMonta(R,x,z,ry),k=1.18;f.g.scale.setScalar(k);desObs(R,x,z,.6);
  const mao=part(f.martelo,acaPeca('martelo'),pedraBase.peca);mao.rotation.set(Math.PI/2,0,0);mao.position.set(0,0,.1);
  // A tenaz fica apoiada na bigorna: assim o ferro quente nunca atravessa a peça enquanto o corpo respira.
  const pinca=pedraJoint(R.g,ACA_BIGORNA.x+.44,1.13,ACA_BIGORNA.z-.62);for(const n of ['tenaz','tenaz_luz']){const q=part(pinca,acaPeca(n),n==='tenaz'?pedraBase.peca:pedraFixo('aca-ferro',()=>{const m=pedraBase.brilho.clone();m.color.set(0xff9250);return m;}));q.castShadow=false;}
  pinca.rotation.set(0,-.62,0);
  let t=0,olha=0,sobe=0,pausa=0;const {x:bx,z:bz}=ACA_BIGORNA;
  R.fala(dt=>{
    const p=players.filter(q=>!q.dead).sort((a,b)=>d2(a.pos,ACA_FERREIRA)-d2(b.pos,ACA_FERREIRA))[0],perto=p&&d2(p.pos,ACA_FERREIRA)<9.5;
    let alvo=0;if(perto){alvo=Math.atan2(p.pos.x-x,p.pos.z-z)-ry;alvo=Math.atan2(Math.sin(alvo),Math.cos(alvo));}
    olha+=(clamp(alvo,-1.1,1.1)-olha)*(1-Math.exp(-6*dt));
    if(pausa>0)pausa-=dt;
    const batendo=!(perto&&t%1<.05)&&pausa<=0;
    if(batendo){
      const antes=t;t+=dt*.8;
      if(antes%1<.62&&t%1>=.62){emit(bx,1.16,bz,0xffc45a,10,{speed:2.4,up:2.6,life:.45,size:.17,grav:-7});pedraSom('amb-bigorna',{x:bx,z:bz,vol:.3,tom:.96+.08*Math.random()});}
      if(Math.floor(antes)<Math.floor(t)&&Math.floor(t)%3===0)pausa=2.6;
    }
    const q=batendo?ferreiraCurva(t%1):0;sobe+=(q-sobe)*(1-Math.exp(-30*dt));
    ferreiraPose(f,sobe,perto?olha||.01:0);
  });
}

/* ---------- regras ---------- */
// A câmera chega mais perto e não acompanha o grupo até a beira, para o acampamento ficar sempre no quadro.
const acaFoco=c=>acampamento&&!X?.arena?{x:clamp(c.x,-6.5,6.5),z:clamp(c.z,-3.4,.6)}:c,acaZoom=()=>acampamento&&!X?.arena?.8:1;
const ACA_FRASES=['O fogo está aceso'];
if(acaNova)PEDRA_REGIOES.acampamento=[['Acampamento'],[[]],[acaSala],[[0xa6b4e6,0x4a4450,1.5,0xb9c4ff,1.5,0x11163a]],[{vento:.14,forno:.22,tocha:.55,agua:0,fundo:.05,ev:[]}],['ponte']];
function acaTick(dt){
  for(const p of players){pedraSegura(p);p.mana=Math.min(100,p.mana+25*dt);}
  acaTreinoTick(dt);
  if(!X.passa&&acaAbertura()&&(X.abreT=(X.abreT??.8)-dt)<=0)acaAbre('aca-abertura');
  else if(X.acaConta&&!X.passa&&(X.acaConta.t-=dt)<=0)acaAbre('aca-conto');
  else if(!X.acaConta&&!X.passa&&acaFecha())acaAbre('aca-fim');
}
function acaAcoes(){
  const L=[];
  if(pedraPertoDe(ACA_BIGORNA,2.9))L.push({key:'T',label:'Falar com a ferreira',run:()=>acaAbre('aca-loja')});
  if(pedraPertoDe(ACA_MESA,4.4))L.push({key:'T',label:'Escolher o destino',run:()=>acaAbre('aca-mapa')});
  if(pedraPertoDe(ACA_FOGO,2.9)&&players.some(p=>!p.dead&&p.hp<p.maxHp-.5))L.push({key:'T',label:'Descansar',run(){for(const p of players)if(!p.dead)p.hp=p.maxHp;pedraSom('fonte',{...ACA_FOGO,vol:.6});ringFx(ACA_FOGO.x,ACA_FOGO.z,0xffb45a,4);}});
  return L.slice(0,1);
}
const acaObjetivo=()=>'Escolha o destino na mesa e desça a escada';
const acaSaidas=()=>[{dest:-1,nome:acaDestino().nome,lado:'norte',run:acaParte}];
const acaChamasHUD=()=>'<div class="aca-chamas">'+ACA_PEDESTAIS.map(([id])=>'<i title="'+acaMapaDe(id).nome+'" class="'+(acaTemChama(id)?'acesa':'')+'" style="--c:#'+acaMapaDe(id).chama.toString(16).padStart(6,'0')+'"></i>').join('')+'</div>';
const acaMapaHUD=()=>X.arena?arnHUD():'<b>Acampamento</b>'+acaChamasHUD()+'<span>Ouro '+S.gold+'</span>'+crtNivelHUD();
if(acaNova&&!['esgotos','geleira','deserto','floresta'].some(acaPede))pedraRegiao('acampamento');
