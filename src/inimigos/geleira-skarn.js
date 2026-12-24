// Skarn, chefe da Geleira, pela imagem skarn-v1. Corpo de criaturas/skarn.glb.
// Fica com meio corpo para fora de um buraco no gelo. Não anda: mergulha, e a sombra sob o gelo mostra para onde vai.
// Na segunda fase o gelo parte. A esquiva atravessa as fendas e quem cai volta à última placa firme.
const gelGlbSkarn=gelNova?await loadPreviewModel('__GEL_SKARN__'):null;
const SKARN={vida:1300,garra:4.9,mordida:[.8,6.3,2],sopro:9.2,cauda:6.4,surge:3.1,fase2:.55,queda:{facil:.05,normal:.07,dificil:.1}};
const SK_CANAIS=['y','z','inc','gira','rola','pe','pY','ne','cab','cabY','q','ax','ay','az','ag','bx','by','bz','bg'];
const skPose=(m,de)=>Object.assign({y:0,z:0,inc:.1,gira:0,rola:0,pe:.04,pY:0,ne:.04,cab:.12,cabY:0,q:.04,ax:-1.5,ay:.5,az:1.2,ag:0,bx:1.5,by:.5,bz:1.2,bg:0},de,m);
function skLinha(alvo,quadros,t){
  let i=0;while(i<quadros.length-1&&t>=quadros[i+1][0])i++;
  const [t0,a]=quadros[i],p=quadros[i+1];
  if(!p){Object.assign(alvo,a);return;}
  let k=clamp((t-t0)/(p[0]-t0),0,1);k=p[2]?p[2](k):k*k*(3-2*k);
  for(const c of SK_CANAIS)alvo[c]=a[c]+(p[1][c]-a[c])*k;
}
// Troca os lados de uma pose, para a garra esquerda usar o mesmo desenho da direita.
const skVira=(p,s)=>s<0?p:{...p,gira:-p.gira,rola:-p.rola,pY:-p.pY,cabY:-p.cabY,ax:-p.bx,ay:p.by,az:p.bz,ag:p.bg,bx:-p.ax,by:p.ay,bz:p.az,bg:p.ag};
// Cauda: ponto da raiz e, por segmento, guinada e subida. Direção de repouso para trás.
const SK_CAUDA={
  dentro:{p:[0,-4.6,-1.2],g:()=>0,s:()=>0},
  arco:{p:[2.5,-1.2,-.7],g:i=>1.15+.1*i,s:i=>[1.05,.72,.34,0,-.34,-.72,-1.05,-1.2,-1.2,-1.2,-1.2][i]},
  enrola:{p:[0,.62,-.75],g:i=>-.95+.62*i,s:i=>i<2?-.06:0},
  varre:{p:[0,-2.75,-1],g:()=>0,s:i=>[1.3,1.2,1,.45,-.12,-.1,-.04,0,0,.05,.12][i]}
};
PEDRA_ATORES.skarn=()=>{
  const b=esgBonecoGlb('skarn',gelGlbSkarn,.66),{root,salto,o,ossos}=b,V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),C=BONECO_CURVA;
  root.userData.reage=true;
  const base=skPose({}),
    recuaG=skPose({inc:-.06,gira:-.55,rola:.12,pe:-.05,pY:-.3,cab:.2,cabY:.6,q:.3,ax:-2.5,ay:3.3,az:-.2,ag:-1.5}),
    cortaG=skPose({inc:.42,gira:.6,rola:-.1,pe:.2,pY:.35,cab:.3,cabY:-.4,q:.45,ax:.5,ay:.75,az:3,ag:.15}),
    ergue=skPose({y:.35,inc:-.24,pe:-.18,ne:-.05,cab:-.05,q:.65,ax:-1.6,ay:4.4,az:.7,ag:-2,bx:1.6,by:4.4,bz:.7,bg:-2}),
    esmaga=skPose({y:-.1,inc:.62,pe:.3,ne:.05,cab:.35,q:.4,ax:-1.05,ay:.42,az:3,bx:1.05,by:.42,bz:3}),
    recuaM=skPose({z:-.35,inc:-.3,pe:-.12,ne:-.35,cab:.16,q:.75}),
    morde=skPose({y:-.2,z:1.1,inc:.98,pe:.34,ne:.16,cab:.55,q:.02,ax:-1.7,ay:.45,az:2,bx:1.7,by:.45,bz:2}),
    puxa=skPose({y:.15,inc:-.26,pe:-.28,ne:-.3,cab:-.28,q:.12}),
    sopra=skPose({y:-.05,inc:.36,pe:.2,ne:.1,cab:.42,q:.95,ax:-1.7,az:1.6,bx:1.7,bz:1.6}),
    ruge=skPose({y:.3,inc:-.12,pe:-.2,ne:-.2,cab:-.62,q:.95,ax:-2.2,ay:1.5,az:.9,ag:-.5,bx:2.2,by:1.5,bz:.9,bg:-.5}),
    enrola=skPose({inc:.2,gira:-.4,pY:-.3,cab:.2,cabY:-.7,q:.3}),
    cansa=skPose({y:-.35,inc:.52,pe:.25,ne:.2,cab:.75,q:.35,ax:-1.75,az:1.9,bx:1.75,bz:1.9}),
    tonta=skPose({inc:.25,rola:.1,cab:.6,q:.5}),
    fundo=skPose({y:-5.6,inc:.2,cab:.7}),
    surge=skPose({y:.6,inc:-.2,pe:-.2,ne:-.15,cab:-.35,q:.95,ax:-2.1,ay:2.9,az:1.1,ag:-1.2,bx:2.1,by:2.9,bz:1.1,bg:-1.2});
  const P=skPose({}),alvo=skPose({}),cauda=[...Array(11)].map((_,i)=>o['c'+(i+1)]),passo=ossos.c1[3]-ossos.c2[3],GC=cauda.map(()=>({g:0,s:0})),raiz=V().set(0,-4.6,-1.2);
  const bracos=['A','B'].map(l=>{const p=n=>V().set(...ossos[n+l].slice(1)),a=p('braco'),c=p('ante'),d=p('mao'),r1=c.clone().sub(a),r2=d.clone().sub(c),reto=d.clone().sub(a).normalize();
    return {l,a:o['braco'+l],c:o['ante'+l],d:o['mao'+l],L:r1.length(),M:r2.length(),d1:r1.clone().normalize(),d2:r2.clone().normalize(),polo:r1.clone().addScaledVector(reto,-r1.dot(reto)).normalize()};});
  const T=V(),u=V(),perp=V(),D=V(),q1=Q(),q2=Q(),q3=Q(),qa=Q(),eul=new THREE.Euler(),inv=new THREE.Matrix4();
  // A água escura do buraco e a borda de gelo partido andam com ele.
  const agua=new THREE.Group();root.add(agua);
  {
    const f=(r,n,cor,y,q)=>{const s=new THREE.Shape();for(let i=0;i<n;i++){const a=TAU*i/n,k=r*(1+q*Math.sin(i*2.7)+q*.6*Math.sin(i*5.3));s[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k);}const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:cor}));m.rotation.x=-Math.PI/2;m.position.y=y;agua.add(m);};
    f(2.15,17,0x9fe4ff,.03,.09);f(1.95,17,0x0a1c46,.036,.09);
    const gelo=std(0xa9dcf6,{flatShading:true,roughness:.5});
    for(let i=0;i<9;i++){const a=TAU*i/9+.2*Math.sin(i*4),m=new THREE.Mesh(G('sk-bloco',()=>new THREE.DodecahedronGeometry(1)),gelo),k=.24+.13*Math.abs(Math.sin(i*3.1));m.position.set(Math.cos(a)*2.05,.04,Math.sin(a)*2.05);m.scale.set(k*1.5,k*.7,k);m.rotation.set(.2,a*2,.15);m.castShadow=true;agua.add(m);}
  }
  function aplica(dt,taxa,modo,{guina=0,mole=0,rapida=6}={}){
    const h=1-Math.exp(-taxa*dt);for(const c of SK_CANAIS)P[c]+=(alvo[c]-P[c])*h;
    salto.position.set(0,.88+P.y,P.z);agua.position.y=0;
    o.bacia.rotation.set(P.inc*.6,P.gira,P.rola,'YXZ');o.torso.rotation.set(P.inc*.4,0,0);o.peito.rotation.set(P.pe,P.pY,-P.rola*.5,'YXZ');
    o.pesc.rotation.set(P.ne,P.cabY*.35,0,'YXZ');o.nuca.rotation.set(P.ne*.5,P.cabY*.3,0,'YXZ');
    o.cabeca.rotation.set(P.cab-P.inc-P.pe-P.ne*1.5,P.cabY*.35,0,'YXZ');o.queixo.rotation.x=P.q;
    salto.updateMatrixWorld(true);
    for(const m of bracos){
      const k=m.l==='A'?'a':'b';
      T.set(P[k+'x'],P[k+'y']-.88,P[k+'z']);T.applyMatrix4(salto.matrixWorld).applyMatrix4(inv.copy(m.a.parent.matrixWorld).invert());
      u.copy(T).sub(m.a.position);const d=clamp(u.length(),Math.abs(m.L-m.M)+.05,(m.L+m.M)*.995);u.normalize();
      perp.copy(m.polo).addScaledVector(u,-m.polo.dot(u)).normalize();
      const cs=clamp((m.L*m.L+d*d-m.M*m.M)/(2*m.L*d),-1,1);D.copy(u).multiplyScalar(cs).addScaledVector(perp,Math.sqrt(1-cs*cs));
      m.a.quaternion.copy(q1.setFromUnitVectors(m.d1,D));u.multiplyScalar(d).addScaledVector(D,-m.L).normalize();
      m.c.quaternion.copy(q2.setFromUnitVectors(m.d2,u).premultiply(q3.copy(q1).invert()));
      // A palma fica voltada para o chão, seja qual for a posição do braço.
      m.a.parent.getWorldQuaternion(qa).multiply(m.a.quaternion).multiply(m.c.quaternion).invert();root.getWorldQuaternion(q3);
      m.d.quaternion.copy(qa.multiply(q3)).multiply(q2.setFromEuler(eul.set(P[k+'g'],P.gira*.6,0,'YXZ')));
    }
    const c=SK_CAUDA[modo],f=1-Math.exp(-rapida*dt);raiz.lerp(u.set(c.p[0],c.p[1]-P.y*(modo==='enrola'?0:.0),c.p[2]),f);
    cauda.forEach((j,i)=>{
      const v=GC[i],atraso=Math.exp(-i*mole);v.g+=(c.g(i)+guina-v.g)*(1-Math.exp(-rapida*(guina?1.6*atraso:1)*dt));v.s+=(c.s(i)-v.s)*f;
      if(!i)j.position.set(raiz.x,raiz.y-.88,raiz.z);
      const onda=modo==='arco'?.09*Math.sin(S.clock*1.6-i*.7):0;
      q2.setFromEuler(eul.set(v.s+onda,v.g+onda*.6,0,'YXZ'));if(i)j.quaternion.copy(q1.copy(qa).invert().multiply(q2));else j.quaternion.copy(q2);qa.copy(q2);
    });
  }
  root.userData.boca=s=>{o.queixo.getWorldPosition(s);s.x+=Math.sin(root.rotation.y+P.gira+P.cabY)*1.1;s.z+=Math.cos(root.rotation.y+P.gira+P.cabY)*1.1;return s;};
  root.userData.orderPose=(e,dt)=>{
    giganteFirme(e);
    const a=e.acao,k=a&&!a.bateu?clamp(a.t/a.etapa.aviso,0,1):1,p=a?.pos||0,s=a?.lado||-1;let taxa=7,modo='arco',op={};
    if(e.st.stun>0){Object.assign(alvo,tonta);alvo.cabY=.3*Math.sin(S.clock*4);}
    else if(!a){Object.assign(alvo,base);alvo.y=.05*Math.sin(S.clock*1.5);alvo.gira=.07*Math.sin(S.clock*.8);alvo.cabY=.12*Math.sin(S.clock*.63);alvo.inc+=.03*Math.sin(S.clock*1.5+1);}
    else{taxa=a.bateu?24:12;
      switch(a.nome){
        case 'sk-garra':{const r=skVira(recuaG,s),g=skVira(cortaG,s);a.bateu?skLinha(alvo,[[0,g],[.3,g],[1,base]],p):skLinha(alvo,[[0,base],[.52,r,C.solta],[.84,r],[1,g,C.cai]],k);}break;
        case 'sk-esmaga':if(a.i)skLinha(alvo,[[0,esmaga],[.5,esmaga],[1.1,base]],a.bateu?p:0);else a.bateu?Object.assign(alvo,esmaga):skLinha(alvo,[[0,base],[.5,ergue,C.solta],[.86,ergue],[1,esmaga,C.cai]],k);break;
        case 'sk-mordida':a.bateu?skLinha(alvo,[[0,morde],[.3,morde],[1,base]],p):skLinha(alvo,[[0,base],[.5,recuaM,C.solta],[.85,recuaM],[1,morde,C.cai]],k);break;
        case 'sk-sopro':if(!a.bateu)skLinha(alvo,[[0,base],[.55,puxa,C.solta],[1,puxa]],k);else if(a.feixe!=null){Object.assign(alvo,sopra);alvo.gira=a.feixe*.55;alvo.cabY=a.feixe*.45;alvo.cab+=.02*Math.sin(S.clock*40);}else skLinha(alvo,[[0,sopra],[.6,base]],p);break;
        case 'sk-chuva':case 'sk-quebra':a.i===0&&!a.bateu?skLinha(alvo,[[0,base],[.4,ruge,C.solta],[1,ruge]],k):Object.assign(alvo,a.i<a.etapas.length-1?ruge:base);if(a.nome==='sk-quebra'){if(a.i)skLinha(alvo,[[0,ergue],[.7,ergue],[1,esmaga,C.cai]],k);}else alvo.cabY=.1*Math.sin(S.clock*29);break;
        case 'sk-cauda':modo='varre';if(!a.bateu){skLinha(alvo,[[0,base],[.7,skVira(enrola,s),C.solta],[1,skVira(enrola,s)]],k);op={guina:-1.75*s*bonecoSuave(k,.1,.7),rapida:7};}else{Object.assign(alvo,skVira(enrola,-s));op={guina:-1.75*s+3.5*s*(1-(1-clamp(p/.34,0,1))**2),mole:.05,rapida:26};if(p>.6)modo='arco',op={};}break;
        case 'sk-mergulho':case 'sk-chega':
          if(a.nome==='sk-mergulho'&&!a.i&&!a.bateu){skLinha(alvo,[[0,base],[.35,ergue,C.solta],[.5,ergue],[1,fundo,C.cai]],k);taxa=30;modo='dentro';}
          else if(!a.bateu){Object.assign(P,fundo);Object.assign(alvo,fundo);modo='dentro';op.rapida=60;}
          else{skLinha(alvo,[[0,surge],[.55,surge],[1.3,base]],p);taxa=15;}break;
        case 'cansaco':Object.assign(alvo,cansa);alvo.pe+=.06*Math.sin(S.clock*6);break;
      }
    }
    const g=bonecoSuave(e.recoil||0,0,.3);e.recoil=Math.max(0,(e.recoil||0)-dt);
    if(g>.01&&(!a||a.nome==='cansaco')){alvo.cab-=.14*g;alvo.pe-=.08*g;}
    if(e.pousa)modo='enrola',op={rapida:99};
    aplica(dt,taxa,modo,op);root.visible=!e.sob;
    // A brasa do peito abre quando ele puxa o ar e quase apaga quando cansa.
    const cansado=a?.nome==='cansaco';b.mat.userData.luz.value=cansado?.45+.2*Math.sin(S.clock*7):a&&!a.bateu?1.1+1.3*k:e.phase>1?1.5:1;
  };
  Object.assign(P,base);aplica(1,99,'arco',{rapida:99});
  root.userData.quedaDur=3;let sons=0;
  const morre=skPose({y:-.5,z:.5,inc:1.02,gira:.12,rola:.16,pe:.36,pY:.15,ne:.3,cab:1.15,cabY:.35,q:.4,ax:-2.1,ay:.35,az:2.2,bx:1.9,by:.35,bz:2.5});
  root.userData.queda=(e,t)=>{
    root.visible=true;skLinha(alvo,[[0,P],[.55,ruge,C.solta],[1.35,ruge],[1.95,morre,C.cai],[3,morre]],t);if(t<1.35)alvo.cabY+=.09*Math.sin(t*38);
    aplica(1/60,16,t<1.6?'arco':'dentro',{rapida:3});b.mat.userData.luz.value=Math.max(.03,2.2*(1-bonecoSuave(t,1.2,2.5)));
    const {x,z}=root.position;
    if(sons<1){sons=1;pedraSom('skarn-agonia',{x,z});}
    if(sons<2&&t>1.86){sons=2;const f=root.rotation.y;pedraSom('skarn-esmaga',{x,z,tom:.8});gelLascas(x+Math.sin(f)*2.6,z+Math.cos(f)*2.6,3,.55);}
  };
  return root;
};
/* ---------- peças do cenário da luta ---------- */
// Só dentro da lâmina de gelo, longe da borda e das ruínas.
function skCabe(x,z){const u=x/9.4,v=(z+.9)/4.1,l=Math.hypot(u,v);return l>1?{x:x/l,z:-.9+(z+.9)/l}:{x,z};}
const skMancha=()=>G('sk-mancha',()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.55,'rgba(255,255,255,.75)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);});
// Corpo comprido visto através do gelo. onde() diz a cabeça, o resto segue o caminho dela.
function skSombra(onde,vive){
  const mat=new THREE.MeshBasicMaterial({color:0x071238,map:skMancha(),transparent:true,opacity:0,depthWrite:false}),rastro=[],n=13;let some=0;
  return pedraFx({x:0,z:0},999,(g,k,dt)=>{
    const viva=vive();some=viva?Math.min(1,some+dt*2):some-dt*3;if(some<=0&&!viva)return true;
    const p=onde();if(!rastro.length||Math.hypot(p.x-rastro[0].x,p.z-rastro[0].z)>.3){rastro.unshift({x:p.x,z:p.z});rastro.length=Math.min(rastro.length,n*2+2);}
    while(g.children.length<n){const m=new THREE.Mesh(flatPlane(),mat);m.renderOrder=2;g.add(m);}
    mat.opacity=.62*some;
    g.children.forEach((m,i)=>{const q=i?rastro[Math.min(rastro.length-1,i*2)]:p,r=(i===0?2.5:i<3?3.2:3.1*(1-i/n)+.5);m.position.set(q.x,.034+i*.0006,q.z);m.scale.set(r,1,r);});
  });
}
// Estacas de gelo que rompem o chão em sequência ao longo da racha.
function skEstacas(pts,dura=1.1){
  const mat=std(0x9adcff,{flatShading:true,roughness:.35,emissive:0x1c5c9a,emissiveIntensity:.5}),m=new THREE.InstancedMesh(G('sk-estaca',()=>new THREE.ConeGeometry(.34,1,5).translate(0,.5,0)),mat,pts.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();
  m.castShadow=true;m.frustumCulled=false;
  pedraFx({x:0,z:0},dura,(g,k)=>{
    const t=k*dura;pts.forEach((p,i)=>{const u=t-(p.de||0),h=u<0?0:Math.min(1,u/.09)*(1-clamp((u-.45)/.45,0,1));m.setMatrixAt(i,M.compose(v.set(p.x,-.05,p.z),q.setFromEuler(E.set(p.a||0,i*1.7,p.b||0)),s.set(p.k,Math.max(.001,h*p.k*1.7),p.k)));});
    m.instanceMatrix.needsUpdate=true;if(k>=1)m.dispose();
  }).add(m);
}
// Fendas da segunda fase, pelas rachas já desenhadas no gelo da Coroa.
const SK_FENDAS=[[[-10.4,-1.7],[-5.6,.4],[-2.4,3.2],[2.6,2.6],[6.2,3.4],[10.2,2.4]],[[-6.7,-5.2],[-5.6,.4],[-2.4,-4],[2.4,-3],[7,-1.6],[10.6,-.5]],[[2.4,-3],[4.6,-6.2]],[[7,-1.6],[6.2,3.4]]],SK_LARGO=.52;
function skNaFenda(x,z,folga=0){
  for(const l of SK_FENDAS)for(let i=1;i<l.length;i++){
    const [a,b]=l[i-1],[c,d]=l[i],vx=c-a,vz=d-b,t=clamp(((x-a)*vx+(z-b)*vz)/(vx*vx+vz*vz),0,1);
    if((x-a-vx*t)**2+(z-b-vz*t)**2<(SK_LARGO+folga)**2)return true;
  }
  return false;
}
function skAbreFendas(e){
  const faz=(larg,cor,y)=>{
    const v=[],pt=(a,b,t,s,n)=>{const vx=b[0]-a[0],vz=b[1]-a[1],L=Math.hypot(vx,vz),q=larg*(1+.22*Math.sin(n*3.7+s)+.12*Math.sin(n*7.9));return [a[0]+vx*t-vz/L*q*s,y,a[1]+vz*t+vx/L*q*s];};
    for(const l of SK_FENDAS)for(let i=1;i<l.length;i++){const N=8;for(let j=0;j<N;j++){const [a,b,c,d]=[pt(l[i-1],l[i],j/N,1,i*8+j),pt(l[i-1],l[i],j/N,-1,i*8+j),pt(l[i-1],l[i],(j+1)/N,1,i*8+j+1),pt(l[i-1],l[i],(j+1)/N,-1,i*8+j+1)];v.push(...a,...c,...b,...b,...c,...d);}
      for(const [x,z] of [l[i-1],l[i]])for(let j=0;j<7;j++){const A=TAU*j/7,B=TAU*(j+1)/7;v.push(x,y,z,x+Math.cos(B)*larg,y,z+Math.sin(B)*larg,x+Math.cos(A)*larg,y,z+Math.sin(A)*larg);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:cor,side:THREE.DoubleSide,transparent:true,opacity:0}));
  };
  const camadas=[faz(SK_LARGO+.2,0xa6e8ff,.02),faz(SK_LARGO,0x2f79c4,.026),faz(SK_LARGO-.13,0x081a44,.03)];let abre=0;
  const vive=()=>!e.dead&&enemies.includes(e)&&e.phase>1;
  const g=pedraFx({x:0,z:0},9999,(o,k,dt)=>{
    abre=clamp(abre+(vive()?dt*2.4:-dt*1.1),0,1);if(!abre&&!vive()){e.fendas=false;camadas.forEach(m=>m.geometry.dispose());return true;}
    camadas.forEach((m,i)=>{m.material.opacity=abre*(i===0?.75+.2*Math.sin(S.clock*2.2):1);});
    e.fendas=abre>.95&&vive();
    if(Math.random()<dt*7){const l=SK_FENDAS[Math.floor(Math.random()*SK_FENDAS.length)],i=1+Math.floor(Math.random()*(l.length-1)),t=Math.random();emit(l[i-1][0]+(l[i][0]-l[i-1][0])*t,.1,l[i-1][1]+(l[i][1]-l[i-1][1])*t,0xd6f4ff,1,{speed:.3,up:.9,life:.9,size:.5,grav:.2});}
  });
  g.add(...camadas);
  for(const l of SK_FENDAS)for(let i=1;i<l.length;i++)for(let j=0;j<4;j++){const t=(j+.5)/4;emit(l[i-1][0]+(l[i][0]-l[i-1][0])*t,.2,l[i-1][1]+(l[i][1]-l[i-1][1])*t,j%2?0xcdf0ff:0x7cc8f4,7,{speed:2.6,up:5,life:.7,size:.4,grav:-11});}
}
// Quem para em cima da fenda cai, perde um pouco de vida e volta à última placa firme.
function skCaiNaFenda(p,dt){
  p.semGelo=Math.max(0,(p.semGelo||0)-dt);
  if(p.dead||p.dash||p.leap||p.charge)return;
  if(!skNaFenda(p.pos.x,p.pos.z,.3)){(p.placa||={}).x=p.pos.x;p.placa.z=p.pos.z;return;}
  if(p.semGelo>0||!skNaFenda(p.pos.x,p.pos.z,-.1))return;
  esgRespinga(p.pos.x,p.pos.z,1.3);
  const q=p.placa;if(q){p.pos.x=q.x;p.pos.z=q.z;}p.kb.set(0,0,0);p.iv.set(0,0,0);p.bom=null;
  const dano=Math.min(Math.round(p.maxHp*SKARN.queda[pedraAjustes.nivel]),Math.max(0,p.hp-1));p.hp-=dano;p.hurtV=1;p.invuln=Math.max(p.invuln,.9);p.semGelo=.9;p.slowT=0;
  floatText(p.pos.x,2.8,p.pos.z,'Água gelada -'+dano,'#a8e6ff');pedraSom('ferido',{x:p.pos.x,z:p.pos.z});
}
// Corpo do sopro: três cones de vento que giram e acompanham a boca.
function skNevasca(e,a){
  const boca=new THREE.Vector3(),mats=[[.3,0xcdeeff],[.26,0x7fccff],[.5,0xf4fbff]].map(([o,c])=>{const m=fadeMat(c,o);m.side=THREE.DoubleSide;m.userData.o=o;return m;});let some=0;
  const g=pedraFx({x:0,z:0},9,(o,k,dt)=>{
    const vivo=!e.dead&&e.acao===a&&a.feixe!=null;some=clamp(some+(vivo?dt*7:-dt*5),0,1);if(!vivo&&some<=0)return true;
    if(vivo){e.mesh.userData.boca(boca);o.position.copy(boca);const f=a.face+a.feixe,L=Math.max(1,SKARN.sopro-Math.hypot(boca.x-e.pos.x,boca.z-e.pos.z));o.rotation.set(Math.atan2(boca.y-.5,L),f,0,'YXZ');o.scale.z=L*(.4+.6*some);}
    o.children.forEach((c,i)=>{c.rotation.z+=dt*(i?-7:9);c.material.opacity=c.material.userData.o*some*(.8+.2*Math.sin(S.clock*31+i*2));});
  });
  mats.forEach((m,i)=>{const r=[1.55,1.05,.45][i],c=new THREE.Mesh(G('sk-cone'+i,()=>new THREE.CylinderGeometry(.16,r,1,9,1,true).rotateX(-Math.PI/2).translate(0,0,.5)),m);c.renderOrder=4+i;g.add(c);});
}
/* ---------- golpes ---------- */
const skFio=(e,face,ini,fim,larg)=>{const f=giganteFaixa(face,ini,fim,larg);return {...f,dx:Math.sin(face)*f.meio,dz:Math.cos(face)*f.meio};};
const skVivos=()=>players.filter(p=>!p.dead);
Object.assign(GIGANTE_GOLPES,{
  'sk-garra'(e){
    const face=e.face,lado=e.lado=-(e.lado||-1),area=attackSector(0,SKARN.garra,face,2.35);
    giganteAcao(e,'sk-garra',[{aviso:1,forca:.95,areas:[area],bate(){giganteRastro(e,area,-lado);const [x,z]=giganteFrente(e,face,3.3);gelLascas(x,z,1.2,.24);esgSom(e,'skarn-corta');}}],{lado,recupera:.95,folga:.4});
    giganteSom(e,'skarn-rosna',{x:e.pos.x,z:e.pos.z});
  },
  // As duas garras partem o gelo e as rachas correm até longe, uma depois da outra.
  'sk-esmaga'(e){
    const face=e.face,dois=e.phase>1,[x,z]=giganteFrente(e,face,3.1),raios=(dois?[-.78,-.39,0,.39,.78]:[-.5,0,.5]).map(d=>face+d),fios=raios.map(f=>skFio(e,f,3.4,10.4,1.25));
    giganteAcao(e,'sk-esmaga',[
      {aviso:1.2,forca:1.2,x,z,areas:[{inner:0,outer:2.45,width:TAU,angle:0}],bate(a){a.firme=true;gelLascas(x,z,2.4,.42);esgSom(e,'skarn-esmaga');esgSom(e,'skarn-brada',{tom:.94});}},
      {aviso:.55,forca:.8,x:e.pos.x,z:e.pos.z,areas:fios,antes(k){if(Math.random()<.7)for(const f of raios){const d=3.4+7*k,[a,b]=giganteFrente(e,f,d);emit(a,.1,b,0xaeeaff,1,{speed:.8,up:1.6,life:.3,size:.36,grav:-5});}},
        bate(){skEstacas(raios.flatMap(f=>Array.from({length:9},(_,i)=>{const [a,b]=giganteFrente(e,f,3.7+i*.8);return {x:a+rand(-.25,.25),z:b+rand(-.25,.25),k:rand(.75,1.25),de:i*.014,a:rand(-.25,.25),b:rand(-.25,.25)};})));esgSom(e,'skarn-racha');shake(.25);}}
    ],{recupera:1.15,folga:.45});
    giganteSom(e,'skarn-puxa',{x:e.pos.x,z:e.pos.z});
  },
  'sk-mordida'(e){
    const face=e.face,[i,f,l]=SKARN.mordida,area=giganteFaixa(face,i,f,l),[x,z]=giganteFrente(e,face,area.meio);
    giganteAcao(e,'sk-mordida',[{aviso:.92,forca:1.15,x,z,areas:[area],bate(){const [a,b]=giganteFrente(e,face,5);gelNeveSolta(a,b,16);shake(.22);esgSom(e,'skarn-morde');}}],{recupera:1,folga:.4});
    giganteSom(e,'skarn-rosna',{x:e.pos.x,z:e.pos.z,tom:1.2});
  },
  // O sopro varre de um lado ao outro. Atravessar com a esquiva é mais seguro que correr na frente dele.
  'sk-sopro'(e){
    const face=e.face,lado=e.lado=-(e.lado||-1),voltas=e.phase>1&&!pedraNivel().marca?2:1,dura=1.05,abre=.92,ferido=new Map(),boca=new THREE.Vector3();e.soprou=S.time;
    const et={aviso:1.3,areas:[attackSector(0,SKARN.sopro,face,2*abre+.3)],
      antes(k,dt){if(k>.92)et.areas=[];if(Math.random()<dt*50){e.mesh.userData.boca(boca);emit(boca.x+rand(-1.3,1.3),boca.y+rand(-.8,.8),boca.z+rand(-1.3,1.3),0xc9efff,1,{speed:.4,up:.2,life:.3,size:.42,grav:0});}},
      bate(a){a.firme=true;a.feixe=-lado*abre;a.sopro=0;esgSom(e,'skarn-sopro');skNevasca(e,a);},
      durante(dt,a){
        if(a.feixe==null)return true;a.sopro+=dt;const v=Math.min(voltas-1e-4,a.sopro/dura),ida=Math.floor(v),u=v-ida;a.feixe=lado*abre*(ida%2?1-2*u:2*u-1);
        if(a.sopro>=voltas*dura){a.feixe=null;a.pos=0;return true;}
        const f=face+a.feixe,L=giganteLivre(e.pos.x,e.pos.z,Math.sin(f),Math.cos(f),SKARN.sopro,.05);e.mesh.userData.boca(boca);
        for(let i=0;i<(X.low?5:11);i++){const d=rand(1.2,L),k=d/SKARN.sopro,l=rand(-1,1)*(.25+1.25*k),x=e.pos.x+Math.sin(f)*d+Math.cos(f)*l,z=e.pos.z+Math.cos(f)*d-Math.sin(f)*l;emit(x,Math.max(.25,boca.y*(1-k*1.6))+rand(-.2,.5),z,i%3?0xe6f6ff:0x86d2ff,1,{speed:1.6,up:.6,life:.34,size:.7+1.3*k,grav:-1});}
        eachPlayer(p=>{
          const dx=p.pos.x-e.pos.x,dz=p.pos.z-e.pos.z,l=Math.hypot(dx,dz);
          if(l>L+.3||Math.abs(pedraVolta(f,Math.atan2(dx,dz)))>.13+.5/Math.max(1,l)||S.time-(ferido.get(p)??-9)<.6)return;
          if(hurtPlayer(Math.round(e.T.dmg*.85),e)===true){ferido.set(p,S.time);p.slowT=Math.max(p.slowT,1.1);p.slowK=Math.min(p.slowK,.6);}
        });
        return false;
      }};
    giganteAcao(e,'sk-sopro',[et],{lado,recupera:.9,folga:.45});giganteSom(e,'skarn-puxa',{x:e.pos.x,z:e.pos.z,tom:1.25});
  },
  // O rugido solta os pingentes. A sombra de cada um cresce no chão antes da queda.
  'sk-chuva'(e){
    e.choveu=S.time;const n=e.phase>1?4:3,etapas=[{aviso:1.05,areas:[],bate(){mira(1);shake(.3);}}];
    const mira=i=>{
      const et=etapas[i];if(!et)return;
      const pts=skVivos().map(p=>{const q=pedraPreve(p,et.aviso/tempoNow());return {x:q.x,z:q.z};});if(e.phase>1&&pts.length<3)for(let j=0;j<2;j++){const q=pts[0],a=Math.random()*TAU,r=rand(2.6,3.6);if(q)pts.push({x:q.x+Math.cos(a)*r,z:q.z+Math.sin(a)*r});}
      et.areas=pts.map(q=>({inner:0,outer:1.45,width:TAU,angle:0,dx:q.x,dz:q.z}));et.pts=pts;
      const a=e.acao,negro=fadeMat(0x05102e,.5);negro.map=skMancha();negro.blending=THREE.NormalBlending;negro.depthWrite=false;
      const gelo=std(0xa8e2ff,{flatShading:true,emissive:0x2468a8,emissiveIntensity:.4});
      const g=pedraFx({x:0,z:0},9,()=>{if(e.dead||e.acao!==a||a.i>i||a.i===i&&a.bateu)return true;const k=a.i<i?0:a.t/et.aviso;g.children.forEach(m=>{if(m.userData.pingo){m.position.y=.6+9*(1-k*k);m.rotation.y=k*4;}else{const r=.7+2.6*k;m.scale.set(r,1,r);}});negro.opacity=.2+.5*k;});
      for(const q of pts){const s=new THREE.Mesh(flatPlane(),negro);s.position.set(q.x,.05,q.z);const m=new THREE.Mesh(G('sk-pingo',()=>new THREE.ConeGeometry(.42,2.2,6).rotateX(Math.PI).translate(0,.5,0)),gelo);m.userData.pingo=true;m.castShadow=true;m.position.set(q.x,9.6,q.z);g.add(s,m);}
    };
    for(let i=1;i<=n;i++)etapas.push({aviso:.86,forca:.8,x:0,z:0,areas:[],pausa:.04,bate(){for(const q of this.pts||[]){gelLascas(q.x,q.z,1.2,.14);pedraSom('skarn-pingo',{x:q.x,z:q.z});}mira(i+1);}});
    giganteAcao(e,'sk-chuva',etapas,{firme:true,recupera:.6,folga:.4});esgSom(e,'skarn-rugido');
  },
  // Resposta a quem fica nas costas: a cauda sai da água e varre meia volta. À frente dele é seguro.
  'sk-cauda'(e){
    const face=e.face,lado=e.lado=-(e.lado||-1),area=attackSector(0,SKARN.cauda,face+Math.PI,3.7);
    giganteAcao(e,'sk-cauda',[{aviso:1,forca:.9,areas:[area],bate(){giganteRastro(e,area,lado,.34);gelNeveSolta(e.pos.x-Math.sin(face)*3.4,e.pos.z-Math.cos(face)*3.4,22);esgSom(e,'skarn-corta',{tom:.7});shake(.22);}}],{lado,recupera:1,folga:.4});
    giganteSom(e,'skarn-puxa',{x:e.pos.x,z:e.pos.z,tom:.85});
  },
  // Mergulha e persegue por baixo. A sombra para quando escolhe o ponto. Às vezes para, borbulha e volta a andar.
  'sk-mergulho'(e){
    const ini={x:e.pos.x,z:e.pos.z},s={...ini},r0=e.T.r,n=pedraNivel(),engana=Math.random()<n.finta*(e.phase>1?2:1.3),alvos=skVivos(),caca=alvos[Math.floor(Math.random()*alvos.length)]||players[0];let parou=false;e.mergulhou=S.time;
    const volta={aviso:engana?3:2.1,forca:1.15,...ini,areas:[attackSector(0,SKARN.surge,0,TAU)],antes(k,dt,a){
      const falta=volta.aviso*(1-k),falsa=engana&&k>.44&&k<.58,trava=falta<.5;
      if(!trava&&!falsa){
        const p=caca.dead?skVivos()[0]||caca:caca,q=skCabe(...(q=>[q.x,q.z])(pedraPreve(p,falta))),dx=q.x-s.x,dz=q.z-s.z,l=Math.hypot(dx,dz),v=Math.min(l,(n.marca?4.8:8.5)*dt);
        if(l>.02){s.x+=dx/l*v;s.z+=dz/l*v;}
      }
      volta.x=e.pos.x=s.x;volta.z=e.pos.z=s.z;if(a.marca)a.marca.position.set(s.x,.075,s.z);
      if(trava||falsa){if(!parou){parou=true;pedraSom('skarn-trinca',{x:s.x,z:s.z,tom:falsa?1.25:1});}if(Math.random()<dt*60)emit(s.x+rand(-1.8,1.8),.1,s.z+rand(-1.8,1.8),0xd4f4ff,1,{speed:.6,up:2.6,life:.4,size:.46,grav:-6});}else parou=false;
    },bate(){skSurge(e,r0);}};
    giganteAcao(e,'sk-mergulho',[{aviso:.95,areas:[],bate(){
      gelLascas(ini.x,ini.z,2,.3);esgRespinga(ini.x,ini.z,2.6);e.sob=true;e.r=.05;e.inv=9;e.mesh.visible=false;e.bom=null;esgSom(e,'skarn-mergulha');
      skSombra(()=>s,()=>e.sob&&!e.dead&&enemies.includes(e));
    }},volta],{firme:true,recupera:1.35,folga:.35});
  },
  'sk-chega'(e){
    const r0=e.T.r,p={x:e.pos.x,z:e.pos.z};e.sob=true;e.r=.05;e.inv=9;e.mesh.visible=false;let t=0;
    skSombra(()=>{const q=Math.max(0,1-t/2.1);return {x:p.x+7*q*Math.cos(q*5),z:p.z+3.4*q*Math.sin(q*5)};},()=>e.sob&&enemies.includes(e));
    giganteAcao(e,'sk-chega',[{aviso:2.6,forca:.6,...p,areas:[attackSector(0,SKARN.surge,0,TAU)],antes(k,dt){t+=dt;if(k>.78&&Math.random()<dt*70)emit(p.x+rand(-1.8,1.8),.1,p.z+rand(-1.8,1.8),0xd4f4ff,1,{speed:.6,up:2.6,life:.4,size:.46,grav:-6});if(k>.78&&!e.trincou){e.trincou=true;pedraSom('skarn-trinca',p);}},bate(){skSurge(e,r0);}}],{firme:true,recupera:1.7,folga:.3});
  },
  'sk-quebra'(e){
    e.phase=2;e.golpes=0;e.hist=[];banner('II · Gelo Partido','Fique nas placas. A esquiva atravessa as fendas');
    giganteAcao(e,'sk-quebra',[{aviso:1.3,areas:[],bate(){shake(.3);}},{aviso:.9,areas:[],bate(){
      gelLascas(...giganteFrente(e,e.face,3),3,.6);esgSom(e,'skarn-esmaga');pedraSom('skarn-racha',{x:0,z:0,vol:1.2,tom:.7});for(const p of players)p.semGelo=1.5;skAbreFendas(e);
    }}],{firme:true,recupera:1,folga:.4});esgSom(e,'skarn-desperta',{tom:1.08});
  }
});
function skSurge(e,r0){
  e.sob=false;e.r=r0;e.inv=0;const {x,z}=e.pos;e.mesh.visible=true;e.face=Math.atan2(P.pos.x-x,P.pos.z-z);e.mesh.rotation.y=e.face;if(e.acao)e.acao.face=e.face;
  gelLascas(x,z,3,.5);esgRespinga(x,z,3);giganteOnda(x,z,.8,SKARN.surge);
  skEstacas(Array.from({length:12},(_,i)=>{const a=TAU*i/12;return {x:x+Math.cos(a)*2.5,z:z+Math.sin(a)*2.5,k:rand(.8,1.3),a:Math.sin(a)*.5,b:-Math.cos(a)*.5};}));esgSom(e,e.trincou&&!e.acordou?'skarn-desperta':'skarn-brada');e.acordou=true;
}
for(const n of ['sk-garra','sk-esmaga','sk-mordida','sk-sopro'])GIG_MIRA.add(n);
for(const n of ['sk-chuva','sk-mergulho','sk-chega','sk-quebra'])GIG_FIRMES.add(n);
function skOpcoes(e,c){
  const h=e.hist||=[],d=c.dist,dois=e.phase>1,L=[],op=(n,peso,min,max,ok=true)=>{if(ok&&d>=min&&d<=max&&!(h[0]===n&&h[1]===n)&&e.finta!==n)L.push([n,peso*(h[0]===n?.3:h[1]===n?.65:1)]);};
  if(e.golpes>=(e.folego??=pedraNivel().marca?4:4+Math.floor(Math.random()*3))){e.folego=null;return [['cansaco',1]];}
  op('sk-garra',3.2,0,4.9);op('sk-mordida',2.8,2,6.2);op('sk-esmaga',2.4,1.5,9);
  op('sk-sopro',2.4,2.6,9,S.time-(e.soprou??-9)>6.5);op('sk-chuva',2,3,99,S.time-(e.choveu??-9)>9);
  op('sk-mergulho',d>6.2?6:1.5,0,99,S.time-(e.mergulhou??-3)>(dois?5:7)||d>9.5);
  return L;
}
function gelSkarn(e,dt,c){
  const a=e.acao;e.kb.set(0,0,0);
  if(!e.chegou){e.chegou=true;e.spawnT=0;e.mesh.scale.setScalar(e.baseScale);GIGANTE_GOLPES['sk-chega'](e);return;}
  if(!e.sob)for(const p of players){
    // O corpo no buraco não deixa ninguém passar por cima dele.
    const dx=p.pos.x-e.pos.x,dz=p.pos.z-e.pos.z,l=Math.hypot(dx,dz)||1,m=e.r+p.r;if(!p.dead&&!p.leap&&l<m){p.pos.x=e.pos.x+dx/l*m;p.pos.z=e.pos.z+dz/l*m;collide(p.pos,p.r);}
  }
  if(e.phase===1&&e.hp<e.maxHp*SKARN.fase2&&!e.sob&&!(a?.nome==='sk-sopro'&&a.bateu)){GIGANTE_GOLPES['sk-quebra'](e);return;}
  if(!e.sob)giganteCostas(e,dt,c);
  if(a){e.face=a.face;return;}
  e.face=Math.atan2(c.ux,c.uz);
  if(e.nasCostas>pedraNivel().costas&&!(e.virada>0)&&c.dist<6&&e.st.stun<=0){
    e.nasCostas=0;e.virada=rand(4,7);e.face=e.mesh.rotation.y;e.emendas=9;GIGANTE_GOLPES['sk-cauda'](e);e.emendas=0;
    const r=e.acao;r.segura=0;r.finta=r.emenda=false;giganteApressa(r,.75);e.golpes=(e.golpes||0)+1;return;
  }
  e.atk-=dt*c.slow;
  const torto=Math.abs(pedraVolta(e.mesh.rotation.y,e.face))>.5,L=e.atk>0||torto?[]:skOpcoes(e,c);if(!L.length)return;
  let n=Math.random()*L.reduce((s,o)=>s+o[1],0),i=0;while(i<L.length-1&&(n-=L[i][1])>0)i++;
  const nome=L[i][0];e.hist.unshift(nome);e.hist.length=Math.min(e.hist.length,6);e.finta=null;
  if(nome!=='cansaco'){e.golpes=(e.golpes||0)+1;if(pedraNivel().antecipa)c=pedraAlvo(e);}
  GIGANTE_GOLPES[nome](e,nome==='cansaco'?undefined:c);
}
// Antes de ele aparecer, a sombra ronda sob o gelo.
function skRonda(){
  if(X.ronda?.parent||X.wave>1)return;let t=Math.random()*9;
  X.ronda=skSombra(()=>{t+=1/60;return {x:7.6*Math.sin(t*.42),z:-.6+3.4*Math.sin(t*.84+.6)};},()=>X.room===5&&X.wave<2&&!X.cleared.has(5));
}
Object.assign(pedraReceitas,{
  // A voz: grave no peito, com grito por cima. Desperta e agonia são longas, brada é o urro curto do golpe forte.
  'skarn-desperta':[3.4,.95,{v:2,pri:5,duck:.5,eco:.8},k=>{k.brado(3.3,1,{tons:[74,92,150,176,168,132,88,62],boca:[[300,760,2300],[420,980,2500],[760,1320,2700],[840,1420,2800],[760,1260,2700],[560,1020,2500],[380,820,2300]],forca:[0,.3,.85,1,.95,.8,.45,.16,0],aspero:.11,grito:.42,ar:.6,peito:.8});}],
  'skarn-rugido':[2.5,.95,{v:3,pri:5,duck:.42,eco:.7},k=>{k.brado(2.4,1,{tons:[92,140,182,170,126,84,66],boca:[[360,860,2400],[720,1280,2700],[860,1460,2850],[720,1220,2650],[480,940,2400],[340,800,2200]],forca:[0,.75,1,.9,.6,.26,0],aspero:.11,grito:.42,ar:.55,peito:.7});}],
  'skarn-brada':[1.25,.95,{v:3,pri:5,min:.25,duck:.3,eco:.55},k=>{k.brado(1.2,1,{tons:[118,188,170,108,78],boca:[[460,980,2500],[860,1440,2850],[700,1200,2650],[420,880,2300]],forca:[0,.95,1,.6,.22,0],aspero:.13,grito:.48,ar:.55,peito:.6});}],
  'skarn-agonia':[3.3,.95,{v:1,pri:5,duck:.5,eco:.9},k=>{k.brado(1.75,1,{tons:[120,206,188,142,112],boca:[[460,1000,2500],[880,1500,2900],[780,1320,2750],[600,1080,2500]],forca:[0,.9,1,.85,.5,0],aspero:.14,grito:.55,ar:.55,peito:.6});k.brado(1.75,.6,{em:1.5,tons:[104,112,84,62,52],boca:[[480,940,2400],[420,860,2300],[340,760,2100],[290,700,2000]],forca:[0,.8,.6,.3,.12,0],aspero:.09,grito:.12,ar:.9,peito:.8});}],
  'skarn-rosna':[1.05,1,{v:3,pri:4,min:.2,eco:.4},k=>{k.brado(1,.8,{tons:[84,96,118,138,120],boca:[[340,820,2300],[380,900,2400],[520,1080,2500],[600,1160,2600]],forca:[0,.6,.85,1,.55,0],aspero:.12,grito:.2,ar:.7,peito:.4});}],
  'skarn-puxa':[1.2,.8,{v:2,pri:4,min:.2,eco:.4},k=>{k.rui(1.1,.8,{de:300,ate:2400,q:1.1,at:.8});k.ton(130,1,.24,{ate:196,tipo:'triangle',at:.6});k.graos(7,.9,em=>k.modos(2100+900*k.sorte(),'osso',.05,.14,{em:.15+em}),1);}],
  'skarn-corta':[.6,.9,{v:2,pri:4,eco:.3},k=>{k.rui(.34,.95,{de:500,ate:1900,q:.9,at:.06});k.modos(1500,'osso',.16,.4,{em:.1});k.baque(110,.2,.7,{ate:44,em:.08});}],
  'skarn-morde':[.45,1,{v:2,pri:4,eco:.3},k=>{k.baque(120,.18,1,{ate:42});k.modos(760,'osso',.1,.6,{em:.01});k.rui(.07,.9,{de:2300,q:.8});}],
  'skarn-esmaga':[1.2,1,{v:2,pri:5,eco:.5},k=>{k.baque(96,.45,1.1,{ate:34});k.rui(.5,.8,{de:1500,ate:240,q:.7});k.graos(9,.5,em=>k.modos(1300+1500*k.sorte(),'osso',.08,.24,{em:.05+em}),1);}],
  'skarn-racha':[1,.9,{v:2,pri:4,eco:.5},k=>{k.graos(14,.55,em=>k.modos(1700+1700*k.sorte(),'osso',.09,.3,{em}),1);k.rui(.6,.7,{de:3800,ate:900,q:.8});k.baque(140,.2,.6,{ate:52,em:.03});}],
  'skarn-trinca':[.7,.9,{v:3,pri:5,min:.1,eco:.4},k=>{k.graos(6,.3,em=>k.modos(2400+800*k.sorte(),'osso',.07,.5,{em}),1);k.ton(88,.6,.35,{ate:120,tipo:'triangle',at:.1});}],
  'skarn-sopro':[1.9,.9,{v:1,pri:5,eco:.5},k=>{k.rui(1.8,.95,{de:1200,ate:2600,q:.6,at:.12});k.rui(1.6,.5,{de:4200,ate:5600,q:1.2,at:.2});k.brado(1.7,.42,{tons:[104,132,126,96],boca:[[520,1080,2500],[680,1260,2700],[620,1180,2600],[440,940,2400]],forca:[0,.8,1,.8,.4,0],aspero:.1,grito:.2,ar:.9,peito:.6});}],
  'skarn-mergulha':[1.1,.9,{v:1,pri:4,eco:.5},k=>{k.baque(110,.3,.9,{ate:40});k.rui(.9,.8,{de:2200,ate:300,q:.7,at:.03});k.graos(8,.8,em=>k.ton(260+300*k.sorte(),.06,.2,{ate:700,em:.2+em,at:.01}));}],
  'skarn-pingo':[.5,.7,{v:4,pri:3,min:.05,eco:.3},k=>{k.modos(1900+500*k.sorte(),'osso',.18,.5,{});k.baque(150,.12,.6,{ate:60});k.rui(.2,.5,{de:4200,ate:1500,q:.9});}]
});
if(gelNova){
  AI.skarn=gelSkarn;
  ETYPES.skarn={ai:'skarn',hp:SKARN.vida,speed:0,r:1.45,dmg:17,h:4.2,color:0x7fc8ff,nome:'Skarn, o Senhor do Gelo',build:()=>pedraActor('skarn')};
}
