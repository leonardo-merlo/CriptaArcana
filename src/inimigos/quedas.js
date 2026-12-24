// Corpos no chão. A morte lógica continua em ia.js: ondas, recompensas e colisão não esperam o corpo.
// Cada modelo pode definir userData.queda=(e,t,q)=>{} e userData.quedaDur em segundos.
//   t    segundos desde a derrota
//   q.lx, q.lz   direção do empurrão no espaço local do modelo (z é a frente), já desviada de paredes e bordas
//   q.lado       -1 ou 1, lado para onde o corpo cede
//   q.de(obj,k,pos,rot)   mistura da última pose viva até pos [x,y,z] e rot [x,y,z] locais. null preserva o canal
// Opcionais:
//   q.curta      verdadeiro quando falta espaço na direção do golpe. Encolher as pernas
//   q.ajoelha    verdadeiro quando não cabe um corpo deitado para nenhum lado. Ceder no próprio lugar
//   q.livre(lx,lz,alcance)   confere piso livre a partir do modelo, em direção local
//   q.cabe(v)    encurta um ponto local até ele cair em piso livre
//   q.fundo(objetos)   menor altura do conjunto sobre o piso, em metros
//   q.toca(id,objetos,som,poeira,vol)   som e poeira uma única vez, quando o conjunto encosta no piso
const pedraCorpos=[], PEDRA_CORPOS=6, PEDRA_REPOUSO=4;
const quedaV=[...Array(12)].map(()=>new THREE.Vector3()), quedaQ=[...Array(6)].map(()=>new THREE.Quaternion());
const quedaM=[new THREE.Matrix4(),new THREE.Matrix4(),new THREE.Matrix4()];
const quedaUp=new THREE.Vector3(0,1,0);
const quedaPasso=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);

// Pontos extremos da malha. Bastam para apoiar o volume no piso sem percorrer todos os vértices.
function quedaPontos(geo,nome='',filtro=null){
  const chave='apoio'+nome;
  if(geo.userData[chave])return geo.userData[chave];
  const p=geo.attributes.position,escolhidos=new Set();
  for(let a=-2;a<=2;a++)for(let i=0;i<12;i++){
    const alto=Math.sin(a*Math.PI/4),raio=Math.cos(a*Math.PI/4),x=Math.cos(i*Math.PI/6)*raio,z=Math.sin(i*Math.PI/6)*raio;
    let melhor=-1,valor=-Infinity;
    for(let j=0;j<p.count;j++){
      if(filtro&&!filtro(p.getX(j),p.getY(j),p.getZ(j)))continue;
      const v=p.getX(j)*x+p.getY(j)*alto+p.getZ(j)*z;
      if(v>valor){valor=v;melhor=j;}
    }
    if(melhor>=0)escolhidos.add(melhor);
  }
  return geo.userData[chave]=[...escolhidos].map(j=>new THREE.Vector3().fromBufferAttribute(p,j));
}
function quedaFundo(objetos,ponto){
  let menor=Infinity;
  for(const alvo of [objetos].flat()){
    alvo.updateWorldMatrix(true,true);
    alvo.traverse(m=>{
      if(!m.isMesh||!m.visible||m.userData.semQueda)return;
      for(const p of quedaPontos(m.geometry)){
        const v=quedaV[11].copy(p).applyMatrix4(m.matrixWorld);
        if(v.y<menor){menor=v.y;ponto?.copy(v);}
      }
    });
  }
  return menor;
}
function quedaPoeira(x,z,forca=1){
  emit(x,.1,z,0x37322d,Math.round(9*forca),{speed:2.6*forca,up:.75,life:.62,size:.95,grav:.3,spread:.55});
  emit(x,.08,z,0x80694f,Math.round(4*forca),{speed:3.4,up:1.7,life:.36,size:.24,grav:-7,spread:.4});
}
function quedaChaoLivre(x,z,raio=.2){
  return !blocked(x,z,raio)&&!(expedicao&&!esgotos&&X?.room===1&&Math.abs(x)>3.85);
}
function quedaInicia(e){
  const root=e.mesh,ud=root.userData;
  if(ud.gait===undefined)walkModel(root,0,false);
  if(e.obscure)for(const {m} of e.mats){m.transparent=false;m.opacity=1;m.depthWrite=true;m.needsUpdate=true;}
  for(const o of e.mats){o.m.emissive.setHex(o.e);o.m.emissiveIntensity=o.i;}
  const inicio=new Map(),inclina=[root.rotation.x,root.rotation.z];
  root.traverse(o=>{if(o!==root)inicio.set(o,{p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});});
  const imp=e.impacto,recente=imp&&S.time-imp.t<.12,from=(P||players[0]).pos;
  let ux=recente?imp.x:e.pos.x-from.x,uz=recente?imp.z:e.pos.z-from.z;
  const l=Math.hypot(ux,uz);
  if(l>.01){ux/=l;uz/=l;}else{ux=-Math.sin(root.rotation.y);uz=-Math.cos(root.rotation.y);}
  const fica=isBoss(e)||e.type==='vexa'||e.type==='chaves'||e.type==='carrasco',s=root.scale.x||1;
  const forca=!recente||fica?0:Math.min(3.6,(1.5+.75*imp.k)*(e.T.ai==='brute'||e.type==='preso'?.6:1));
  const livre=(x,z,alcance)=>{
    for(let d=.45;d<alcance;d+=.35)if(!quedaChaoLivre(e.pos.x+x*d,e.pos.z+z*d))return false;
    return quedaChaoLivre(e.pos.x+x*alcance,e.pos.z+z*alcance);
  };
  const alcance=(1.5+forca*.16)*s,sorte=Math.random()<.5?-1:1;
  let curta=false,ajoelha=true;
  for(const graus of [0,25,-25,50,-50,75,-75,95,-95]){
    const g=graus*sorte*Math.PI/180,x=ux*Math.cos(g)+uz*Math.sin(g),z=uz*Math.cos(g)-ux*Math.sin(g);
    if(!livre(x,z,Math.abs(graus)>50?1.3*s:alcance))continue;
    curta=Math.abs(graus)>25;ajoelha=false;ux=x;uz=z;break;
  }
  const a=root.rotation.y,cos=Math.cos(a),sin=Math.sin(a),euler=new THREE.Euler(),quat=new THREE.Quaternion(),vec=new THREE.Vector3();
  const tocou=new Set(),ponto=new THREE.Vector3();
  const q={dx:ux,dz:uz,lx:ux*cos-uz*sin,lz:ux*sin+uz*cos,lado:sorte,inicio,curta:curta||ajoelha,ajoelha,
    livre:(lx,lz,d)=>livre(lx*cos+lz*sin,lz*cos-lx*sin,d),
    fundo:o=>quedaFundo(o),
    cabe(v){
      for(let i=0;i<4;i++){
        const l=Math.hypot(v.x,v.z);
        if(l<.3||q.livre(v.x/l,v.z/l,l+.3))break;
        v.x*=.78;v.z*=.78;
      }
      return v;
    },
    toca(id,objetos,som,poeira=1,vol=1){
      if(tocou.has(id)||quedaFundo(objetos,ponto)>.045)return false;
      tocou.add(id);
      if(poeira)quedaPoeira(ponto.x,ponto.z,poeira);
      if(som)pedraSom(som,{x:ponto.x,z:ponto.z,vol});
      return true;
    },
    de(o,k,pos,rot){
      const s=inicio.get(o);if(!s)return;
      if(pos)o.position.copy(s.p).lerp(vec.set(...pos),k);
      if(rot)o.quaternion.copy(s.q).slerp(quat.setFromEuler(euler.set(...rot)),k);
    }};
  if(Math.abs(q.lx)>.3)q.lado=Math.sign(q.lx);
  else if(!q.livre(sorte,0,1.2)&&q.livre(-sorte,0,1.2))q.lado=-sorte;
  const kb=e.kb.lengthSq()>.04&&!fica;
  pedraCorpos.push({e,root,q,t:0,dur:ud.quedaDur||.85,mapa:MAP,cores:e.mats.map(({m})=>[m,m.color.clone()]),fica,inclina,yaw:root.quaternion.clone(),
    vx:ajoelha?0:ux*forca+(kb?e.kb.x*.35:0),vz:ajoelha?0:uz*forca+(kb?e.kb.z*.35:0)});
  const comuns=pedraCorpos.filter(c=>!c.fica&&!c.sai);
  if(comuns.length>PEDRA_CORPOS)quedaSai(comuns[0],.55);
  return true;
}
// Queda de reserva para modelos sem gesto próprio: tomba sobre a base, na direção do golpe.
function quedaPadrao(c,t){
  const {root,q}=c,ang=1.5*Math.min(1,(t/(c.dur*.68))**2.1)-.07*Math.sin(Math.PI*clamp((t/c.dur-.68)/.32,0,1));
  root.position.y=0;
  root.quaternion.setFromAxisAngle(quedaV[0].set(q.dz,0,-q.dx).normalize(),ang).multiply(c.yaw);
  root.position.y=-Math.min(0,quedaFundo(root))*(root.parent?1:0);
  if(t>c.dur*.6)q.toca('corpo',root,'queda-corpo');
}
// A saída usa cópias dos materiais. O original pode ser de outro corpo ou de um efeito em cena.
function quedaCopia(c){
  c.copias=new Map();
  c.root.traverseVisible(o=>{
    if(!o.material||Array.isArray(o.material))return;
    let m=c.copias.get(o.material);
    if(!m){
      m=o.material.clone();m.onBeforeCompile=o.material.onBeforeCompile;
      m.transparent=true;m.userData.cheia=m.opacity;c.copias.set(o.material,m);
    }
  });
}
function quedaSai(c,duracao=1.2){
  if(c.sai)return;
  quedaCopia(c);
  c.sai={t:0,dur:duracao};c.trocas=[];
  c.root.updateWorldMatrix(true,true);
  c.root.traverseVisible(o=>{
    const m=c.copias.get(o.material);if(!m)return;
    c.trocas.push([o,o.material,o.renderOrder]);
    // As partes altas cobrem as de baixo: o corpo some como uma silhueta só.
    const alto=o.isMesh?quedaV[0].setFromMatrixPosition(o.matrixWorld).y:0;
    o.material=m;o.renderOrder=-alto*.01;
  });
}
function quedaTira(c){
  if(c.trocas)for(const [o,m,r] of c.trocas){o.material=m;o.renderOrder=r;}
  if(c.copias)for(const m of c.copias.values())m.dispose();
  c.root.removeFromParent();
}
function quedasTick(dt){
  for(let i=pedraCorpos.length-1;i>=0;i--){
    const c=pedraCorpos[i],{root}=c;
    if(c.mapa!==MAP){quedaTira(c);pedraCorpos.splice(i,1);continue;}
    c.t+=dt;
    const v=Math.hypot(c.vx,c.vz);
    if(v>.05){
      const novo=Math.max(0,v*Math.exp(-3.4*dt)-2.2*dt)/v,r=c.e.r*.85;
      c.vx*=novo;c.vz*=novo;
      const nx=root.position.x+c.vx*dt,nz=root.position.z+c.vz*dt;
      if(quedaChaoLivre(nx,root.position.z,r)&&!(expedicao&&!esgotos&&X.room===1&&Math.abs(nx)>3.65))root.position.x=nx;else c.vx=0;
      if(quedaChaoLivre(root.position.x,nz,r))root.position.z=nz;else c.vz=0;
    }
    if(c.t-dt<c.dur){
      const t=Math.min(c.t,c.dur),k=1-quedaPasso(t,.02,.2);
      if(root.userData.queda){
        if(c.t-dt<.2){root.rotation.x=c.inclina[0]*k;root.rotation.z=c.inclina[1]*k;}
        root.userData.queda(c.e,t,c.q);
      }else quedaPadrao(c,t);
    }
    // O corpo em repouso escurece um pouco para os inimigos de pé continuarem em destaque.
    if(!c.sai&&c.t>c.dur*.6&&c.t<c.dur+.8){
      // O couro do arqueiro já é escuro: ele clareia de leve para não sumir no piso.
      const tom=1+(root.userData.archer?.35:-.3)*quedaPasso(c.t,c.dur*.6,c.dur+.7);
      for(const [m,cor] of c.cores)m.color.copy(cor).multiplyScalar(tom);
    }
    if(!c.fica&&c.t>c.dur+PEDRA_REPOUSO)quedaSai(c);
    if(c.sai){
      c.sai.t+=dt;
      const k=1-quedaPasso(c.sai.t,0,c.sai.dur);
      for(const m of c.copias.values())m.opacity=m.userData.cheia*k;
      if(k<.5&&!c.semSombra){c.semSombra=true;root.traverse(o=>{o.castShadow=false;});}
      if(c.sai.t>=c.sai.dur){quedaTira(c);pedraCorpos.splice(i,1);}
    }
  }
}
// A primeira imagem translúcida de cada acabamento custa quase um segundo de compilação no vídeo integrado.
// Desenhar uma amostra invisível ao abrir a expedição tira esse tranco do combate. As amostras ficam na memória.
let quedaAmostras=null;
function quedaAquece(){
  const geo=guardModel?.getObjectByName('boot')?.geometry;
  if(quedaAmostras||!geo)return;
  quedaAmostras=new THREE.Group();quedaAmostras.position.y=-4;
  const metal=prisonFinish(.5),corda=new THREE.LineBasicMaterial({color:0xffdb90,transparent:true});
  metal.transparent=true;
  for(const o of [new THREE.Mesh(geo,metal),new THREE.Line(geo,corda)]){
    o.scale.setScalar(.001);o.frustumCulled=false;o.onAfterRender=()=>{o.visible=false;};
    quedaAmostras.add(o);
  }
  scene.add(quedaAmostras);
  // Medir os pontos de apoio agora, e não no primeiro golpe fatal.
  for(const root of [buildOrderGuard(),buildOrderArcher()]){
    root.traverse(m=>{if(m.isMesh&&!m.userData.semQueda)quedaPontos(m.geometry);});
    root.userData.apoios();root.dispatchEvent({type:'removed'});
  }
}
function quedasLimpar(){
  quedaAquece();
  pedraCorpos.forEach(quedaTira);
  pedraCorpos.length=0;
}

/* ---------- corpo humano articulado ---------- */
// Orientação com y no eixo do osso e z o mais perto possível da frente pedida.
function quedaBase(quat,eixo,frente){
  const y=quedaV[8].copy(eixo).normalize(),z=quedaV[9].copy(frente).addScaledVector(y,-frente.dot(y));
  if(z.lengthSq()<1e-5)z.set(.01,0,1).addScaledVector(y,-(.01*y.x+y.z));
  z.normalize();
  quedaM[0].makeBasis(quedaV[10].crossVectors(y,z),y,z);
  return quat.setFromRotationMatrix(quedaM[0]);
}
// Dobra entre dois ossos iguais ou não. Devolve a junta em saida e recua o alvo que não alcança.
function quedaJunta(saida,raiz,alvo,polo,a,b){
  const d=quedaV[8].subVectors(alvo,raiz);
  let l=d.length();
  const maximo=(a+b)*.995,minimo=Math.abs(a-b)+.04;
  if(l<1e-4){d.set(0,-1,0);l=1e-4;}else d.multiplyScalar(1/l);
  if(l>maximo||l<minimo){l=clamp(l,minimo,maximo);alvo.copy(raiz).addScaledVector(d,l);}
  const x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x));
  const p=quedaV[9].copy(polo).addScaledVector(d,-polo.dot(d));
  if(p.lengthSq()<1e-5)p.set(0,0,1).addScaledVector(d,-d.z);
  return saida.copy(raiz).addScaledVector(d,x).addScaledVector(p.normalize(),h);
}
const quedaJoelho=new THREE.Vector3(), quedaEixo=new THREE.Vector3(), quedaPe=new THREE.Vector3();
// Perna inteira por quadril e tornozelo. A bota e a joelheira giram com a canela.
function quedaPerna(leg,quadril,tornozelo,polo,ponta,assenta=0){
  const meia=leg.height*.505;
  for(let volta=0;volta<(assenta?3:1);volta++){
    quedaJunta(quedaJoelho,quadril,tornozelo,polo,meia,meia);
    if(assenta)quedaJoelho.y=Math.max(quedaJoelho.y,.1+.03*assenta);
    for(const [osso,cima,baixo] of [[leg.upper,quadril,quedaJoelho],[leg.shin,quedaJoelho,tornozelo]]){
      quedaEixo.subVectors(cima,baixo);
      osso.scale.y=quedaEixo.length()/leg.geoHeight;
      osso.position.copy(cima).add(baixo).multiplyScalar(.5);
      quedaBase(osso.quaternion,quedaEixo,polo);
    }
    let menor=Infinity;
    for(const {mesh,rest,knee} of leg.trim){
      if(knee){
        quedaEixo.subVectors(quadril,quedaJoelho).normalize().add(quedaPe.subVectors(quedaJoelho,tornozelo).normalize());
        quedaBase(mesh.quaternion,quedaEixo,polo);
        mesh.position.copy(rest).sub(leg.hip);mesh.position.y+=leg.height*.5;
        mesh.position.applyQuaternion(mesh.quaternion).add(quedaJoelho);
      }else{
        quedaBase(mesh.quaternion,quedaEixo.subVectors(quedaJoelho,tornozelo),ponta);
        mesh.position.copy(rest).sub(leg.foot).applyQuaternion(mesh.quaternion).add(tornozelo);
        for(const p of quedaPontos(mesh.geometry))menor=Math.min(menor,quedaPe.copy(p).applyQuaternion(mesh.quaternion).y+mesh.position.y);
      }
    }
    if(!assenta||!Number.isFinite(menor))break;
    tornozelo.y-=menor<0?menor:menor*assenta;
  }
}
// Braço rígido: ombro em sup, cotovelo em inf. Medidas ao longo de -y.
function quedaBraco(q,sup,inf,a,b,alvo,polo,k){
  const dono=sup.parent,ombro=quedaV[0].copy(sup.position).applyQuaternion(dono.quaternion).add(dono.position);
  const mao=quedaV[1].copy(alvo),cotovelo=quedaJunta(quedaV[2],ombro,mao,polo,a,b),frente=quedaV[3].copy(polo).negate();
  const cima=quedaBase(quedaQ[0],quedaV[4].subVectors(ombro,cotovelo),frente);
  const baixo=quedaBase(quedaQ[1],quedaV[4].subVectors(cotovelo,mao),frente);
  const local=quedaQ[2].copy(dono.quaternion).invert().multiply(cima);
  sup.quaternion.copy(q.inicio.get(sup).q).slerp(local,k);
  inf.quaternion.copy(q.inicio.get(inf).q).slerp(cima.invert().multiply(baixo),k);
}
// Peça que deixa a mão: parte da posição segurada e chega a um ponto do piso, no espaço do modelo.
function quedaSolta(q,root,obj,pos,quat,k,altura=0,assenta=0){
  const s=q.inicio.get(obj);
  obj.parent.updateWorldMatrix(true,false);root.updateWorldMatrix(true,false);
  const pai=quedaM[1].copy(root.matrixWorld).invert().multiply(obj.parent.matrixWorld);
  const p=quedaV[0].copy(s.p).applyMatrix4(pai),giro=quedaQ[3].setFromRotationMatrix(quedaM[2].extractRotation(pai));
  const r=quedaQ[4].copy(giro).multiply(s.q).slerp(quat,k);
  p.lerp(pos,k);p.y+=altura;
  let baixo=Infinity;
  for(const v of quedaPontos(obj.geometry))baixo=Math.min(baixo,quedaV[7].copy(v).multiply(obj.scale).applyQuaternion(r).y+p.y);
  p.y-=baixo<.004 ? baixo-.004 : (baixo-.004)*assenta;
  obj.position.copy(p.applyMatrix4(pai.invert()));
  obj.quaternion.copy(giro.invert().multiply(r));
}
/* Queda comum aos corpos de armadura e couro: contato, joelho cede, quadril e ombro batem, cabeça por último.
   cfg.tronco, origem (repouso do pivô do tronco) e pelve em metros do modelo
   cfg.nuvem(parte)   pontos de apoio do quadril e do ombro no espaço do tronco
   cfg.cabeca, dura (cabeça filha do tronco?), tempos [pausa,joelho,chão,cabeça,fim], ceu (quanto o peito vira para cima)
   cfg.depois(e,t,q,m)   braços e armas, com m.fase e a pose final calculada */
function quedaHumana(root,cfg){
  const origem=new THREE.Vector3(...cfg.origem),pelve=new THREE.Vector3(...cfg.pelve),[pausa,joelho,chao,topo]=cfg.tempos;
  const Q=new THREE.Quaternion(),P=new THREE.Vector3(),quadril=new THREE.Vector3(),pe=new THREE.Vector3(),polo=new THREE.Vector3(),ponta=new THREE.Vector3();
  const gira=(eixo,a)=>new THREE.Quaternion().setFromAxisAngle(eixo,a);
  const menor=(pontos,quat)=>{let y=Infinity;for(const p of pontos)y=Math.min(y,quedaV[7].copy(p).sub(pelve).applyQuaternion(quat).y);return y;};
  function prepara(e,q){
    const tr=q.inicio.get(cfg.tronco),m={};
    let x=q.lx,z=q.lz;
    if(q.ajoelha){x=.25*q.lado;z=.97;}
    else{
      // Um empurrão de frente ou de costas termina sobre o ombro, não chapado. Entre os dois ombros,
      // escolher o que deixa o corpo mais atravessado na tela, onde a silhueta é legível.
      const g=cfg.vira*Math.max(1-Math.abs(q.lx),.75*Math.abs(q.dz)),mundo=a=>Math.abs(q.dx*Math.cos(a)+q.dz*Math.sin(a));
      const s0=mundo(g)>=mundo(-g)?1:-1;
      for(const a of [g*s0,-g*s0,g*s0*.5,0]){
        const nx=q.lx*Math.cos(a)+q.lz*Math.sin(a),nz=q.lz*Math.cos(a)-q.lx*Math.sin(a);
        if(q.livre(nx,nz,q.curta?1.2:1.55)||!a){x=nx;z=nz;break;}
      }
    }
    if(Math.abs(x)>.15)q.lado=Math.sign(x);
    m.h=new THREE.Vector3(x,0,z).normalize();
    m.eixo=new THREE.Vector3(m.h.z,0,-m.h.x);
    m.q0=tr.q.clone();
    m.p0=pelve.clone().sub(origem).applyQuaternion(tr.q).add(tr.p);
    const baixo=cfg.nuvem('quadril'),alto=cfg.nuvem('ombro');
    m.nuvens=[baixo,alto];
    m.pernas=root.userData.gait.legs.map(leg=>{
      const bota=leg.trim.find(i=>!i.knee),s=q.inicio.get(bota.mesh).p;
      return {leg,cede:Math.sign(leg.hip.x)===q.lado,pe:s.clone().add(leg.foot).sub(bota.rest),quadril:leg.hip.clone().sub(pelve)};
    });
    const altura=m.pernas[0].leg.hip.y,osso=m.pernas[0].leg.height*.5,folga=altura-pelve.y;
    m.osso=osso;
    m.p1=m.p0.clone().addScaledVector(m.h,.07);
    m.q1=gira(m.eixo,.2).multiply(m.q0);
    m.p2=new THREE.Vector3(m.h.x*.16,osso*1.16-folga,m.h.z*.16+.04);
    m.q2=gira(m.eixo,.34).multiply(gira(quedaUp,.24*q.lado));
    if(q.ajoelha){
      m.pf=new THREE.Vector3(.03*q.lado,osso*.92-folga,.06);
      m.qf=gira(m.eixo,.74).multiply(gira(quedaUp,.2*q.lado));
    }else{
      const deita=gira(m.eixo,Math.PI/2),frente=new THREE.Vector3(0,0,1).applyQuaternion(deita);
      const quer=Math.abs(m.h.z)>.75?clamp(frente.y,-cfg.ceu[1],cfg.ceu[1]):Math.max(frente.y,cfg.ceu[0]);
      // Rolar sobre o próprio comprimento até o peito mostrar a inclinação pedida.
      let melhor=0,erro=9;
      for(let a=-1.4;a<=1.4;a+=.05){
        const y=quedaV[7].copy(frente).applyAxisAngle(m.h,a).y,d=Math.abs(y-quer)+Math.abs(a)*.05;
        if(d<erro){erro=d;melhor=a;}
      }
      deita.premultiply(gira(m.h,melhor));
      let a=-.6,b=.6;
      for(let i=0;i<14;i++){
        const c=(a+b)/2,teste=gira(m.eixo,c).multiply(deita);
        if(menor(baixo,teste)>menor(alto,teste))b=c;else a=c;
      }
      m.qf=gira(m.eixo,(a+b)/2).multiply(deita);
      m.pf=m.h.clone().multiplyScalar(q.curta?.2:.4);
      m.pf.y=-Math.min(menor(baixo,m.qf),menor(alto,m.qf));
    }
    m.frente=new THREE.Vector3(0,0,1).applyQuaternion(m.qf);
    m.solo=m.frente.clone().setY(0);
    const lateral=quedaV[7].set(1,0,0).applyQuaternion(m.qf).setY(0).multiplyScalar(q.lado);
    m.solo.addScaledVector(lateral,Math.max(0,.75-m.solo.length()));
    m.solo.addScaledVector(m.h,-m.solo.dot(m.h));
    if(m.solo.lengthSq()<.01)m.solo.copy(m.eixo);
    m.solo.normalize();
    // Cabeça: inclinar sobre o pescoço até encostar no piso.
    const c=cfg.cabeca,s=q.inicio.get(c);
    m.cabeca0=s.q.clone();
    m.pescoco=(cfg.dura?s.p.clone():cfg.pescoco.clone().sub(origem));
    m.pescoco0=cfg.dura?null:s.p.clone();
    const local=new THREE.Quaternion(),nuca=m.pescoco.clone().add(origem).sub(pelve).applyQuaternion(m.qf).add(m.pf);
    if(q.ajoelha)m.cabecaF=gira(m.eixo,.5).multiply(m.qf);
    else{
      let a=-.7,b=.5;
      const baixo=giro=>{local.copy(gira(m.eixo,giro)).multiply(m.qf);let y=9;for(const p of quedaPontos(c.geometry))y=Math.min(y,quedaV[7].copy(p).applyQuaternion(local).y);return y+nuca.y;};
      for(let i=0;i<14;i++){const g=(a+b)/2;if(baixo(g)>.012)a=g;else b=g;}
      m.cabecaF=gira(m.eixo,(a+b)/2).multiply(gira(m.h,.22*q.lado)).multiply(m.qf);
    }
    return m;
  }
  return (e,t,q)=>{
    const m=q.humano??=prepara(e,q);
    const cede=clamp((t-pausa)/(joelho-pausa),0,1),tomba=clamp((t-joelho*.78)/(chao-joelho*.78),0,1)**1.65;
    const solta=quedaPasso(t,0,pausa+.05),quique=clamp((t-chao)/.24,0,1);
    Q.copy(m.q0).slerp(m.q1,solta).slerp(m.q2,quedaPasso(cede,0,1)).slerp(m.qf,tomba);
    if(quique>0&&quique<1&&!q.ajoelha)Q.premultiply(gira(m.eixo,-.075*Math.sin(Math.PI*quique)*(1-quique*.5)));
    P.copy(m.p0).lerp(m.p1,solta).lerp(m.p2,cede**1.7).lerp(m.pf,tomba);
    const piso=-Math.min(menor(m.nuvens[0],Q),menor(m.nuvens[1],Q));
    P.y=q.ajoelha?Math.max(P.y,m.pf.y,piso):tomba>=1?piso:Math.max(P.y,piso);
    cfg.tronco.quaternion.copy(Q);
    cfg.tronco.position.copy(origem).sub(pelve).applyQuaternion(Q).add(P);

    for(const {leg,cede:primeiro,pe:partida,quadril:local} of m.pernas){
      quadril.copy(local).applyQuaternion(Q).add(P);
      const escorrega=quedaPasso(t,pausa+(primeiro?0:.1),joelho+(primeiro?-.02:.06)),deita=quedaPasso(t,joelho+(primeiro?.04:0),chao+(primeiro?.1:.2));
      pe.copy(partida);
      const atras=quedaV[6].set(quadril.x+Math.sign(leg.hip.x)*.05,.2,quadril.z-m.osso*.95);
      polo.set(Math.sign(leg.hip.x)*.12,-.12,1);ponta.set(0,0,1);
      if(primeiro||q.ajoelha)pe.lerp(atras,escorrega);
      else pe.y+=.05*Math.sin(Math.PI*escorrega);
      if(!q.ajoelha){
        const estica=(q.curta?(primeiro?.62:.8):(primeiro?.98:1.5))*m.osso;
        const final=quedaV[5].copy(quadril).addScaledVector(m.h,-estica).addScaledVector(m.solo,primeiro?-.02:.2);
        final.y=.16;
        pe.lerp(final,deita);
        polo.lerp(quedaV[7].copy(m.solo).setY(m.frente.y>.4?.35:.05),deita);
        ponta.lerp(quedaV[7].copy(m.solo).setY(m.frente.y*.8),deita);
      }
      quedaPerna(leg,quadril,pe,polo,ponta,Math.max(.01,q.ajoelha?escorrega:primeiro?Math.max(escorrega*.6,deita):deita));
    }
    // O pescoço segura até o ombro bater. A cabeça chega depois e assenta.
    const tarde=quedaPasso(t,chao*.8,topo),peso=quedaQ[5].copy(m.q0);
    if(cfg.dura)peso.multiply(m.cabeca0);else peso.copy(m.cabeca0);
    const chicote=gira(m.eixo,-.34*Math.sin(Math.PI*clamp((t-pausa)/(topo-pausa),0,1)));
    peso.premultiply(quedaQ[4].copy(m.q0).invert().premultiply(Q)).premultiply(chicote).slerp(m.cabecaF,tarde);
    if(tarde>=1)peso.premultiply(gira(m.eixo,-.09*Math.sin(Math.PI*clamp((t-topo)/.16,0,1))));
    if(cfg.dura)cfg.cabeca.quaternion.copy(Q).invert().multiply(peso);
    else{
      cfg.cabeca.quaternion.copy(peso);
      cfg.cabeca.position.copy(m.pescoco).applyQuaternion(Q).add(cfg.tronco.position)
        .lerp(m.pescoco0,1-quedaPasso(t,0,pausa+.08));
    }
    m.Q=Q;m.P=P;m.solta=solta;m.cede=cede;m.tomba=tomba;
    cfg.depois(e,t,q,m);
  };
}

/* ---------- entrada em cena ---------- */
let pedraSombraMapa;
// O inimigo sobe de uma poça de sombra como silhueta e ganha cor quando firma os pés.
function pedraEmerge(e,dt){
  const root=e.mesh,ud=root.userData,k=clamp(1-Math.max(0,e.spawnT)/.6,0,1);
  if(!e.emerge){
    const p=(nearestPlayer(e.pos.x,e.pos.z)||players[0]).pos,s=(e.r+.35)*2.5;
    e.face=root.rotation.y=Math.atan2(p.x-e.pos.x,p.z-e.pos.z);
    e.emerge=e.mats.map(({m})=>m.color.clone());
    pedraSombraMapa??=canvasTex(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64);
      for(const [r,a] of [[0,1],[.55,.96],[.78,.55],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    const mat=fadeMat(0x04030a,0);mat.map=pedraSombraMapa;
    const poca=pedraFx(e.pos,1.05,(g,f)=>{
      mat.opacity=.94*quedaPasso(f,0,.13)*(1-quedaPasso(f,.55,1));
      disco.scale.set(s*(.55+.45*quedaPasso(f,0,.25)),1,s*(.55+.45*quedaPasso(f,0,.25)));
    });
    const disco=new THREE.Mesh(flatPlane(),mat);disco.position.y=.03;poca.add(disco);
    pedraSom('sombra',{x:e.pos.x,z:e.pos.z,vol:.5});
  }
  const sobe=1-(1-clamp(k/.74,0,1))**2.4,cor=quedaPasso(k,.5,1);
  root.scale.setScalar(e.baseScale);
  walkModel(root,dt,false);
  ud.orderPose?.(e,dt);
  e.pos.y=-(e.T.h+.55)*(1-sobe);
  e.mats.forEach(({m},i)=>m.color.copy(e.emerge[i]).multiplyScalar(.015+.985*cor));
  if(Math.random()<dt*55*(1-k*.6)){
    const a=Math.random()*TAU,r=e.r+.25;
    emit(e.pos.x+Math.sin(a)*r,.1,e.pos.z+Math.cos(a)*r,0x4a4858,2,{speed:.7,up:2.1,life:.55,size:.8,grav:.4});
  }
  if(k>=.74&&!e.pisou){e.pisou=true;quedaPoeira(e.pos.x,e.pos.z,.9);}
  if(e.spawnT<=0){e.pos.y=0;e.mats.forEach(({m},i)=>m.color.copy(e.emerge[i]));}
}
