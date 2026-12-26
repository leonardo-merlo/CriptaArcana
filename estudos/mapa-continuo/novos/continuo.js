/* ---------- mapa contínuo: salas vizinhas, passagens e troca de sala andando ---------- */
// Os mapas ficam em continuo-mapas.js. Cada um diz onde fica cada sala e os trechos do caminho entre elas, nas coordenadas do mapa.
// Os x e z são inteiros, porque o piso é uma grade de 1 em 1. As caixas de 32 por 20 das salas não podem se sobrepor.
const CT_OPOSTO={norte:'sul',sul:'norte',leste:'oeste',oeste:'leste'};
const ctAgora=()=>CT.salas.get(X.room);
const ctVale1=l=>!l.se||l.se();
const ctDe=i=>CT.mapa.ligas.filter(l=>(l.a===i||l.b===i)&&ctVale1(l));
const ctVizinhas=i=>ctDe(i).map(l=>l.a===i?l.b:l.a);
// Salas que aparecem quando se está na sala i: as vizinhas e as que ficam perto o bastante para a câmera alcançar. Sala de segredo ainda não achado não aparece.
const CT_VISTA=[20,18];
const ctVolta=i=>{
  const S=CT.mapa.salas,a=S[i],liga=ctVizinhas(i);
  return [i,...liga,...Object.keys(S).map(Number).filter(k=>k!==i&&!liga.includes(k)&&Math.abs(S[k].x-a.x)-32<CT_VISTA[0]&&Math.abs(S[k].z-a.z)-20<CT_VISTA[1]&&
    CT.mapa.ligas.every(l=>l.a!==k&&l.b!==k||ctVale1(l)))];
};
const ctLado=(def,v)=>v===def.a?def.ladoA:def.ladoB;
const ctPonta=(def,v)=>v===def.a?def.trechos[0]:def.trechos.at(-1);
// Solta o mapa montado. Com usadas, só as salas em que o grupo já esteve: as outras estão como no começo e continuam prontas.
function ctLimpa(usadas=false){
  for(const s of CT.salas.values()){s.g.removeFromParent();CT.guarda.set(s.i,s);}
  for(const [def,l] of CT.ligas){l.g.removeFromParent();CT.guardaLigas.set(def,l);}
  CT.salas.clear();CT.ligas.clear();CT.abertas.clear();CT.aberto=false;CT.espera=null;CT.parado.clear();CT.nObs=-1;CT.chave='';
  for(const s of [...CT.guarda.values()])if(!usadas||s.usada){ctJoga(s.g);CT.guarda.delete(s.i);}
  if(usadas)return;
  for(const l of CT.guardaLigas.values())ctJoga(l.g);CT.guardaLigas.clear();
  if(CT.longe){ctJoga(CT.longe.g);CT.longe=null;}
  CT.telas.push(...CT.pinturas.values());CT.pinturas.clear();
}
// Chamado antes de montar a primeira sala de um mapa.
function ctPrepara(){
  let mapa=pedraNoLab()||!ctNoJogo(pedraOnde())?null:CONTINUO[pedraOnde()]||null;
  if(typeof mapa==='function')mapa=mapa();
  if(mapa===CT.mapa)return;
  // Vindo de um lugar sem salas ligadas, como o acampamento, a construção dele sai da cena.
  if(mapa&&!CT.ligado&&X.decor)ctJoga(X.decor);
  ctLimpa();CT.pisoFixo??=MAP.g;
  CT.mapa=mapa;CT.ligado=!!mapa;
  if(mapa)mapa.prepara?.();
  else{MAP.g=CT.pisoFixo;MAP.spots=[];obstacles=[];X.decor=new THREE.Group();scene.add(X.decor);for(const p of players)p.alt=0;}
}

/* montar e soltar */
function ctJoga(g){
  g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.unica)o.geometry.dispose();});g.removeFromParent();
}
// Troca os nomes globais que as salas usam enquanto fn monta uma peça do mapa.
function ctDentro(s,fn){
  const antes={g:MAP.g,spots:MAP.spots,obs:obstacles,decor:X.decor,gates:X.gates,smith:X.smith,tela:pedraBase.tela,piso:pedraBase.piso};
  try{
    CT.montando=s;MAP.g=s.cel;MAP.spots=s.spots;obstacles=s.obs;X.decor=s.g;X.gates=[];X.smith=null;
    if(s.pintura){pedraBase.tela=s.pintura.tela;pedraBase.piso=s.pintura.piso;}
    fn();s.gates=X.gates;s.smith=X.smith;
  }finally{
    CT.montando=null;MAP.g=antes.g;MAP.spots=antes.spots;obstacles=antes.obs;X.decor=antes.decor;X.gates=antes.gates;X.smith=antes.smith;
    pedraBase.tela=antes.tela;pedraBase.piso=antes.piso;
  }
}
const ctCelas=()=>({x0:-16,z0:-10,w:32,h:20,c:new Uint8Array(640)});
// O que mudou na partida e altera a construção da sala.
const ctEstado=i=>CT.mapa.estado?.(i)??'';
// Trechos dos caminhos que atravessam a parede da sala, nas coordenadas dela.
const ctCorta=i=>CT.mapa.corta?Object.assign(ctDe(i).flatMap(l=>l.trechos),{alto:CT.mapa.corta}):null;
function ctCortado(s,x,y,z){
  if(!s?.corta)return false;
  const t=ctTrecho({trechos:s.corta},x+s.def.x,z+s.def.z);if(!t)return false;
  const h=y+s.def.y-ctAltura(t,x+s.def.x,z+s.def.z);return h>-.3&&h<s.corta.alto;
}
// Monta de novo uma sala que mudou, no mesmo lugar.
function ctRemonta(i){
  const s=CT.salas.get(i);if(!s)return;
  CT.salas.delete(i);ctJoga(s.g);ctConstroi(i);
  if(i===X.room)ctArruma(i);ctLuzes();ctGrade();
}
// Cada sala tem piso, obstáculos, luzes, grades e pintura do chão próprios.
function ctConstroi(i){
  let s=CT.guarda.get(i);CT.guarda.delete(i);
  if(s&&s.estado!==ctEstado(i)){ctJoga(s.g);s=null;}
  if(!s){
    s={i,estado:ctEstado(i),corta:ctCorta(i),def:CT.mapa.salas[i],g:new THREE.Group(),obs:[],spots:[],x:0,y:0,z:0,cel:ctCelas()};
    s.pintura=CT.pinturas.get(i);
    if(!s.pintura){
      s.pintura=CT.telas.pop()||(()=>{const t=canvasTex(2048,1280,()=>{});return {tela:t,piso:std(0xa8c7ce,{map:t,bumpMap:t,bumpScale:.052}),pisos:{}};})();
      s.pintura.estado=null;CT.pinturas.set(i,s.pintura);
    }
    s.pintado=s.pintura.estado===s.estado;s.pintura.estado=s.estado;
    ctDentro(s,()=>{
      const R=s.R=pedraObra(s.g,i+1);
      pedraSalas[i](R);pedraArranja(R,i);portasMonta(R,i);CT.mapa.emVolta?.(R,i);R.fecha();
    });
    ctLivre(s);
  }
  scene.add(s.g);CT.salas.set(i,s);ctPoe(s);return s;
}
// Piso que se alcança andando dentro da sala, com os obstáculos que ela tem agora.
function ctLivre(s){
  const antes=MAP.g,obs=obstacles;MAP.g=s.cel;obstacles=ctObs(s);
  try{s.livre=pedraAlcance({pos:{x:0,z:5},r:.55});}finally{MAP.g=antes;obstacles=obs;}
}
const ctObs=s=>s.obs.filter(o=>!o.se||o.se());
// Junta as peças paradas de um grupo em poucas malhas, uma por quadrado do chão, para a placa receber poucos pedidos e pular o que está fora da tela.
function ctJunta(g,lado=16){
  const pecas=g.children.filter(o=>o.isInstancedMesh&&o.material===pedraBase.peca);if(pecas.length<2)return;
  const lugares=new Map(),v=new THREE.Vector3(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),c=new THREE.Color();
  for(const o of pecas)for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);const k=[Math.floor(m.elements[12]/lado),Math.floor(m.elements[14]/lado),o.castShadow].join(),l=lugares.get(k)||lugares.set(k,{n:0,lista:[],sombra:o.castShadow}).get(k);
    l.n+=(o.geometry.index||o.geometry.attributes.position).count;l.lista.push([o,i]);
  }
  for(const {n,lista,sombra} of lugares.values()){
    const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let k=0;
    for(const [o,i] of lista){
      const {position:p,normal:q,color:t}=o.geometry.attributes,ix=o.geometry.index;
      o.getMatrixAt(i,m);nm.getNormalMatrix(m);if(o.instanceColor)o.getColorAt(i,c);else c.set(1,1,1);
      for(let e=0,f=(ix||p).count;e<f;e++,k+=3){
        const j=ix?ix.getX(e):e;
        v.fromBufferAttribute(p,j).applyMatrix4(m).toArray(P,k);v.fromBufferAttribute(q,j).applyMatrix3(nm).normalize().toArray(N,k);
        C[k]=c.r*(t?t.getX(j):1);C[k+1]=c.g*(t?t.getY(j):1);C[k+2]=c.b*(t?t.getZ(j):1);
      }
    }
    const b=new THREE.BufferGeometry();for(const [a,l] of [['position',P],['normal',N],['color',C]])b.setAttribute(a,new THREE.BufferAttribute(l,3));
    const u=new THREE.Mesh(b,pedraBase.peca);u.userData.unica=true;u.castShadow=sombra;u.receiveShadow=true;g.add(u);
  }
  for(const o of pecas){o.removeFromParent();o.dispose();}
}
// Uma passagem é uma peça à parte, desenhada nas coordenadas do mapa.
function ctMonta(def){
  const pronta=CT.guardaLigas.get(def);
  if(pronta){CT.guardaLigas.delete(def);scene.add(pronta.g);CT.ligas.set(def,pronta);ctPoe(pronta);return pronta;}
  const l={def,g:new THREE.Group(),obs:[],spots:[],cel:ctCelas(),grades:[],x:0,y:0,z:0};
  ctDentro(l,()=>{const R=l.R=pedraObra(l.g,50+CT.mapa.ligas.indexOf(def));R.semPiso=true;CT.mapa.caminho(R,def,l);R.fecha();});
  ctJunta(l.g);
  scene.add(l.g);CT.ligas.set(def,l);ctPoe(l);return l;
}
// Paisagem opcional do mapa inteiro, montada uma vez só, nas coordenadas do mapa.
function ctPaisagem(){
  if(!CT.mapa.longe||CT.longe)return;
  const l=CT.longe={def:{trechos:[]},g:new THREE.Group(),obs:[],spots:[],cel:ctCelas(),x:0,y:0,z:0};
  ctDentro(l,()=>{const R=l.R=pedraObra(l.g,99);R.semPiso=true;CT.mapa.longe(R);R.fecha();});scene.add(l.g);
}
// Leva a peça ao lugar dela para a base atual.
function ctPoe(s){
  const o=s.def.trechos?{x:0,y:0,z:0}:s.def,x=o.x-CT.base.x,y=o.y-CT.base.y,z=o.z-CT.base.z;
  for(const q of s.spots){q.x+=x-s.x;q.y+=y-s.y;q.z+=z-s.z;}
  Object.assign(s,{x,y,z});s.g.position.set(x,y,z);
}
// Próxima peça que falta em volta da sala i: primeiro as salas vizinhas, depois os caminhos que saem delas.
function ctFalta(i){
  const perto=ctVolta(i),v=perto.find(k=>!CT.salas.has(k));
  if(v!==undefined)return ()=>ctConstroi(v);
  const outra=perto.find(k=>k!==i&&CT.salas.get(k).estado!==ctEstado(k));if(outra!==undefined)return ()=>ctRemonta(outra);
  const l=CT.mapa.ligas.find(d=>ctVale1(d)&&!CT.ligas.has(d)&&(perto.includes(d.a)||perto.includes(d.b)));
  return l&&(()=>ctMonta(l));
}
// Traz para a cena, de uma vez, tudo o que já está pronto em volta. Assim os lados aparecem desde a chegada, também durante a luta.
function ctMostra(i){
  const perto=ctVolta(i);
  for(const k of perto)if(!CT.salas.has(k)&&CT.guarda.get(k)?.estado===ctEstado(k))ctConstroi(k);
  for(const d of CT.mapa.ligas)if(ctVale1(d)&&!CT.ligas.has(d)&&CT.guardaLigas.has(d)&&(perto.includes(d.a)||perto.includes(d.b)))ctMonta(d);
}
// Põe a sala i no zero e tira da cena o que ficou longe. As salas e os caminhos ficam guardados prontos, para aparecer sem espera.
function ctArruma(i){
  CT.base=CT.mapa.salas[i];
  const perto=ctVolta(i);
  for(const s of [...CT.salas.values()])if(!perto.includes(s.i)){
    s.g.removeFromParent();CT.salas.delete(s.i);CT.guarda.set(s.i,s);
  }
  for(const [def,l] of [...CT.ligas])if(!perto.includes(def.a)&&!perto.includes(def.b)){l.g.removeFromParent();CT.ligas.delete(def);CT.guardaLigas.set(def,l);}
  for(const s of [...CT.salas.values(),...CT.ligas.values(),...(CT.longe?[CT.longe]:[])])ctPoe(s);
  ctLuzes();
  const s=CT.salas.get(i);s.usada=true;X.decor=s.g;X.gates=s.gates;X.smith=s.smith;pedraSala=s.R;X.livre=s.livre;
}
function ctLuzes(){MAP.spots=[...CT.salas.values(),...CT.ligas.values()].flatMap(s=>s.spots);spotT=0;}
// Passagens que saem da sala atual e podem ser atravessadas agora.
// Sala de descanso nunca fecha, nem no instante em que se entra nela.
const ctCalma=()=>(X.cleared.has(X.room)||CT.mapa.salas[X.room].calma)&&!X.luta&&!X.resto&&!X.ev&&!X.passa;
function ctPodem(){
  if(!ctCalma())return [];
  const destinos=pedraDestinos(X.room);
  return ctDe(X.room).filter(def=>{
    const v=def.a===X.room?def.b:def.a;
    return CT.salas.has(v)&&CT.ligas.has(def)&&!destinos.find(d=>d.dest===v)?.trancada;
  });
}
// Obstáculo criado durante a luta, como a coluna que cai, passa a ser da sala.
function ctColhe(){
  if(CT.nObs>=0&&obstacles.length>CT.nObs){const s=CT.salas.get(CT.sala);s?.obs.push(...obstacles.slice(CT.nObs));}
  CT.nObs=-1;
}
// Piso e obstáculos de tudo o que está montado, em uma grade só. Passagem fechada não é piso.
function ctGrade(){
  ctColhe();
  const podem=ctPodem();CT.abertas=new Set(podem);CT.aberto=podem.length>0;CT.chave=ctChave(podem);CT.sala=X.room;
  // Só a sala atual e as vizinhas dela. As outras aparecem, mas ninguém chega nelas daqui.
  const lista=[X.room,...ctVizinhas(X.room)].map(k=>CT.salas.get(k)).filter(Boolean),B=CT.base,T=podem.flatMap(d=>d.trechos);
  const x0=Math.min(...lista.map(s=>s.x-16),...T.map(t=>t.x0-B.x))-3,z0=Math.min(...lista.map(s=>s.z-10),...T.map(t=>t.z0-B.z))-3,
    x1=Math.max(...lista.map(s=>s.x+16),...T.map(t=>t.x1-B.x))+3,z1=Math.max(...lista.map(s=>s.z+10),...T.map(t=>t.z1-B.z))+3;
  MAP.g={x0,z0,w:x1-x0,h:z1-z0,c:new Uint8Array((x1-x0)*(z1-z0))};
  for(const s of lista)for(let b=0;b<20;b++)for(let a=0;a<32;a++)if(s.cel.c[b*32+a]===1)setCell(a-16+s.x,b-10+s.z,1);
  for(const t of T)for(let i=t.x0;i<t.x1;i++)for(let j=t.z0;j<t.z1;j++)setCell(i-B.x,j-B.z,1);
  const longe=s=>ctObs(s).map(o=>({...o,x:o.x+s.x,z:o.z+s.z}));
  // Os da sala atual ficam por último, para achar os que nascerem depois.
  obstacles=[...lista.filter(s=>s.i!==X.room),...podem.map(d=>CT.ligas.get(d))].flatMap(longe).concat(ctObs(ctAgora()));
  CT.nObs=obstacles.length;
}
// Faz uma conta que só interessa à sala atual sem percorrer os móveis das vizinhas.
function ctSoPerto(fn){
  if(!CT.ligado)return fn();
  const todos=obstacles;obstacles=todos.filter(o=>Math.abs(o.x)<21+o.r&&Math.abs(o.z)<21+o.r);
  try{fn();}finally{obstacles=todos;}
}
const ctChave=podem=>podem.map(d=>CT.mapa.ligas.indexOf(d)).join();
// Monta o mapa inteiro de uma vez e desenha tudo um quadro, visto de cima, para a placa receber pinturas e peças agora e não no meio da partida.
function ctAdianta(){
  let novo=false;
  for(const i of Object.keys(CT.mapa.salas).map(Number))if(!CT.salas.has(i)){novo||=!CT.guarda.has(i);ctConstroi(i);}
  for(const def of CT.mapa.ligas)if(!CT.ligas.has(def)){novo||=!CT.guardaLigas.has(def);ctMonta(def);}
  if(novo){
    const xs=Object.values(CT.mapa.salas),m=xs.reduce((a,s)=>[a[0]+s.x/xs.length-0,a[1]+s.z/xs.length],[-CT.base.x,-CT.base.z]),cam=new THREE.OrthographicCamera(-140,140,140,-140,1,300);
    cam.position.set(m[0],150,m[1]);cam.up.set(0,0,-1);cam.lookAt(m[0],0,m[1]);
    renderer.render(scene,cam);
  }
  for(const [def,l] of [...CT.ligas]){l.g.removeFromParent();CT.ligas.delete(def);CT.guardaLigas.set(def,l);}
}
// Entrada direta em uma sala: começo da partida, retomada e troca de mapa.
function ctDecor(i){
  ctPrepara();ctLimpa(true);
  for(const t of torches)t.spot=null;
  setLighting(pedraLuzes[i],true);
  CT.base=CT.mapa.salas[i];
  ctPaisagem();
  ctAdianta();
  for(let f;f=ctFalta(i);)f();
  ctArruma(i);ctGrade();
  for(const p of players)p.alt=0;
}
// Um segredo descoberto muda o caminho da sala atual.
function ctRefaz(){const s=ctAgora();ctLivre(s);X.livre=s.livre;ctGrade();}
// Troca a sala atual sem ninguém sair do lugar na tela: tudo anda junto.
function ctTroca(i){
  ctColhe();
  const {x,y,z}=CT.salas.get(i);
  for(const p of players){
    p.pos.x-=x;p.pos.z-=z;p.alt=(p.alt||0)-y;p.aim.x-=x;p.aim.z-=z;p.bom=null;
    if(p.agX!==undefined){p.agX-=x;p.agZ-=z;}
    p.mesh.position.x-=x;p.mesh.position.y-=y;p.mesh.position.z-=z;
  }
  for(const q of parts){q.x-=x;q.y-=y;q.z-=z;q.ch-=y;}
  for(const f of fxs){f.o.position.x-=x;f.o.position.y-=y;f.o.position.z-=z;}
  for(const f of floats){f.x-=x;f.y-=y;f.z-=z;}
  for(const l of flashes){l.position.x-=x;l.position.y-=y;l.position.z-=z;}
  for(const t of torches){t.l.position.x-=x;t.l.position.y-=y;t.l.position.z-=z;}
  camTarget.x-=x;camTarget.y-=y;camTarget.z-=z;
  ctArruma(i);ctMostra(i);ctLuzes();setLighting(pedraLuzes[i]);ctGrade();CT.espera=null;
}
// Um ponto vale quando está no piso alcançável da sala dele ou em uma passagem aberta.
function ctVale(x,z){
  for(const s of CT.salas.values()){
    if(!ctCaixa(s,x,z))continue;
    const a=Math.round((x-s.x)/PEDRA_PASSO),b=Math.round((z-s.z)/PEDRA_PASSO);
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(s.livre[pedraNo(a+i,b+j)])return true;
  }
  for(const d of CT.abertas)if(ctTrecho(d,x+CT.base.x,z+CT.base.z,.9))return true;
  return false;
}
// Salas com piso mais estreito que a grade, como a ponte da Galeria. Quem está em uma passagem lateral não é puxado.
function ctLimita(){
  for(const s of CT.salas.values())if(s.def.limite)for(const a of s.i===X.room?[...players,...enemies]:players)
    if(Math.abs(a.pos.z-s.z)<10&&Math.abs(a.pos.x-s.x)<16&&![...CT.abertas].some(d=>ctTrecho(d,a.pos.x+CT.base.x,a.pos.z+CT.base.z)))a.mesh.position.x=a.pos.x=s.x+clamp(a.pos.x-s.x,-s.def.limite,s.def.limite);
}
function ctAnima(dt){
  if(!CT.ligado||!CT.salas.size)return false;
  for(const s of [...CT.salas.values(),...CT.ligas.values()]){
    // As falas da vizinha escrevem nas coordenadas dela. Faíscas e sons são levados para o lugar certo.
    CT.desl=s.x||s.z||s.y?s:null;
    try{s.R.tick(dt);}finally{CT.desl=null;}
  }
  return true;
}

// Blocos de pedra na cor pedida, sem a textura azulada da prisão. tom clareia ou escurece um bloco.
function ctBlocos(R,cor){
  const lista=[],c=new THREE.Color();
  return {bloco:(x,y,z,w,h,d,ry=0,tom=1)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(w,h,d);dummy.updateMatrix();lista.push([dummy.matrix.clone(),c.set(cor).multiplyScalar(tom*R.rnd(.86,1.08)).clone()]);},
    fecha(){
      if(!lista.length)return;
      const g=G('ct-bloco',()=>{const q=prisonKit.getObjectByName('ashlar1').geometry.clone();q.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(1),3));return q;});
      const m=new THREE.InstancedMesh(g,pedraBase.peca,lista.length);lista.forEach(([a,b],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,b);});m.castShadow=m.receiveShadow=true;R.g.add(m);
    }};
}

/* andar entre as salas */
const CT_DENTRO=1.7,CT_PRAZO=5;
// Quantos passos para dentro da sala, contados do fim do trecho que entra nela.
function ctFundo(def,v,p){
  if(!ctCaixa(CT.salas.get(v),p.pos.x,p.pos.z))return -1;
  const lado=ctLado(def,v),t=ctPonta(def,v),x=p.pos.x+CT.base.x,z=p.pos.z+CT.base.z;
  return lado==='norte'?z-t.z1:lado==='sul'?t.z0-z:lado==='oeste'?x-t.x1:t.x0-x;
}
const ctEntrou=(def,v,p)=>ctFundo(def,v,p)>=CT_DENTRO;
// Traz um jogador para um ponto livre perto de (x, z). Com v, só dentro da sala v.
function ctTraz(p,x,z,v){
  const s=v===undefined?null:CT.salas.get(v);let melhor=null,custo=1e9;
  for(let i=-7;i<8;i++)for(let j=-7;j<8;j++){
    const a=x+i*.6,b=z+j*.6,c=Math.hypot(i,j);
    if(c>=custo||s&&(s.def.limite&&Math.abs(a-s.x)>s.def.limite||!ctCaixa(s,a,b,.6))||!ctVale(a,b)||blocked(a,b,p.r)||players.some(q=>q!==p&&Math.hypot(q.pos.x-a,q.pos.z-b)<1.15))continue;
    custo=c;melhor=[a,b];
  }
  if(!melhor)return false;
  emit(p.pos.x,.8,p.pos.z,p.color,18,{speed:1.5,up:3,life:.5,size:.45,spread:.7});
  p.pos.set(melhor[0],0,melhor[1]);p.alt=chaoY(...melhor);p.kb.set(0,0,0);p.dash=p.leap=p.bom=null;p.invuln=Math.max(p.invuln,1);
  p.mesh.position.set(p.pos.x,p.alt,p.pos.z);
  ringFx(p.pos.x,p.pos.z,p.color,2.2);emit(p.pos.x,.4,p.pos.z,p.color,22,{speed:2,up:3.5,life:.7,size:.4,grav:-1,spread:.8});
  return true;
}
// Ponto onde se chega na sala v vindo pela passagem, em relação à sala atual.
function ctBoca(def,v){
  const t=ctPonta(def,v),lado=ctLado(def,v),k=2.2,x=(t.x0+t.x1)/2-CT.base.x,z=(t.z0+t.z1)/2-CT.base.z;
  return lado==='norte'?[x,t.z1-CT.base.z+k]:lado==='sul'?[x,t.z0-CT.base.z-k]:lado==='oeste'?[t.x1-CT.base.x+k,z]:[t.x0-CT.base.x-k,z];
}
function ctTick(dt){
  ctLimita();
  if(ctChave(ctPodem())!==CT.chave){
    // Uma luta nova na sala atual chama de volta quem estava na passagem ou na vizinha.
    if(!ctCalma())for(const p of players)if(!ctCaixa(ctAgora(),p.pos.x,p.pos.z)){
      const d=ctDe(X.room).sort((a,b)=>ctLonge(a,p)-ctLonge(b,p))[0];ctTraz(p,...ctBoca(d,X.room),X.room);
    }
    ctGrade();
  }
  if(!ctCalma()){CT.espera=null;return;}
  // Com a sala calma, monta o que falta em volta, uma peça por quadro.
  const falta=ctFalta(X.room);if(falta){falta();ctLuzes();ctGrade();return;}
  const vivos=pedraVivos();let alguem=false;
  if(!vivos.length||vivos.some(p=>p.leap))return;
  // Entre salas sem luta, a troca segue quem está andando. Quem parou há mais de 2 segundos não segura os outros.
  for(const p of vivos)p.ctQuieto=p.mx||p.mz?0:(p.ctQuieto||0)+dt;
  const ativos=vivos.filter(p=>p.ctQuieto<2);
  for(const def of CT.abertas){
    const v=def.a===X.room?def.b:def.a,dentro=vivos.filter(p=>ctEntrou(def,v,p));if(!dentro.length)continue;
    if(X.cleared.has(v)||CT.mapa.salas[v].calma){if(dentro.filter(p=>ativos.includes(p)).length*2>ativos.length){ctEntra(v);return;}continue;}
    // Sala com luta: espera o grupo por alguns segundos, depois chama quem ficou e fecha.
    alguem=true;
    if(CT.espera?.v!==v)CT.espera={v,t:CT_PRAZO};
    CT.espera.t-=dt;
    if(dentro.length===vivos.length||CT.espera.t<=0){
      for(const p of vivos)if(!dentro.includes(p))ctTraz(p,...ctBoca(def,v),v);
      ctEntra(v);pedraSom('grade',{x:0,z:9});return;
    }
  }
  if(!alguem)CT.espera=null;
}
function ctEntra(v){
  const d=pedraDestinos(X.room).find(q=>q.dest===v);
  // A troca segue as regras da saída da sala, como a ferreira que fica para trás.
  if(!esgotos&&X.room===2&&!X.saved&&d)X.refused=true;
  pedraEnter(v,false,true);
  // Quem ficou em uma passagem que não toca na sala nova estaria preso: ela acabou de fechar.
  for(const p of players)if(!ctVale(p.pos.x,p.pos.z)){
    const g=players.find(q=>q!==p&&ctCaixa(ctAgora(),q.pos.x,q.pos.z)&&ctVale(q.pos.x,q.pos.z));if(g)ctTraz(p,g.pos.x,g.pos.z,v);
  }
}
const ctLonge=(def,p)=>Math.min(...def.trechos.map(t=>{const x=p.pos.x+CT.base.x,z=p.pos.z+CT.base.z;return Math.hypot(x-clamp(x,t.x0,t.x1),z-clamp(z,t.z0,t.z1));}));
// Com as passagens abertas, quem anda não sai do alcance da câmera, e quem está parado longe é trazido para perto.
function ctGrupo(dt,vivos){
  const c=centroid(vivos),longe=p=>Math.hypot(p.pos.x-c.x,p.pos.z-c.z),anda=p=>p.mx||p.mz;
  // Quem anda e chegou ao limite: os parados longe dele são trazidos, para ninguém prender ninguém.
  const preso=vivos.filter(p=>anda(p)&&longe(p)>12.5).sort((a,b)=>longe(b)-longe(a))[0];
  for(const p of vivos){
    const d=longe(p);
    if(anda(p)){
      CT.parado.delete(p);
      if(d>13){p.pos.x=c.x+(p.pos.x-c.x)/d*13;p.pos.z=c.z+(p.pos.z-c.z)/d*13;collide(p.pos,p.r);}
      continue;
    }
    if(d<=13&&!(preso&&d2(p.pos,preso.pos)>169)){CT.parado.delete(p);continue;}
    const t=(CT.parado.get(p)||0)+dt;CT.parado.set(p,t);
    if(t<1.5)continue;
    CT.parado.delete(p);
    const guia=preso||vivos.filter(q=>q!==p).sort((a,b)=>d2(b.pos,p.pos)-d2(a.pos,p.pos))[0];
    const v=[...CT.salas.values()].find(s=>ctCaixa(s,guia.pos.x,guia.pos.z)&&!ctTrecho2(guia));
    ctTraz(p,guia.pos.x,guia.pos.z,v?.i);
  }
}
const ctTrecho2=p=>[...CT.abertas].some(d=>ctTrecho(d,p.pos.x+CT.base.x,p.pos.z+CT.base.z));
const ctFrase=()=>CT.ligado&&CT.espera?pedraRooms[CT.espera.v]+': a passagem fecha em '+Math.max(1,Math.ceil(CT.espera.t)):'';
// O nome da sala vizinha aparece na boca da passagem, como nas portas de hoje. x e z são da sala i.
function ctPortas(i){
  return CT.mapa.ligas.filter(l=>l.a===i||l.b===i).map(l=>{
    const lado=ctLado(l,i),[ux,uz]=PORTA_LADOS[lado],t=ctPonta(l,i),s=CT.mapa.salas[i],cx=(t.x0+t.x1)/2-s.x,cz=(t.z0+t.z1)/2-s.z;
    const [x,z]=ctBorda(l,i);
    return {dest:l.a===i?l.b:l.a,lado,ux,uz,x:ux?x-s.x:cx,z:uz?z-s.z:cz,bx:cx,bz:cz,abre:0,liga:l};
  });
}
// Onde o piso da sala v termina na passagem, no meio dela. É o lugar da grade.
function ctBorda(def,v){
  const t=ctPonta(def,v),lado=ctLado(def,v),[ux,uz]=PORTA_LADOS[lado],s=CT.mapa.salas[v];
  let x=ux?ux<0?t.x1:t.x0:(t.x0+t.x1)/2,z=uz?uz<0?t.z1:t.z0:(t.z0+t.z1)/2;
  while(CT.mapa.dentro(v,x-s.x,z-s.z)&&Math.abs(x-s.x)<16&&Math.abs(z-s.z)<10){x+=ux*.25;z+=uz*.25;}
  return [x,z];
}
// Grade nas duas pontas de um caminho. sobe(k) recebe de 0 (aberta) a 1 (fechada).
function ctPortoes(R,def,faz){
  for(const v of [def.a,def.b]){
    const [x,z]=ctBorda(def,v),t=ctPonta(def,v),lado=ctLado(def,v),largo=PORTA_LADOS[lado][0]?t.z1-t.z0:t.x1-t.x0,
      g=pedraJoint(R.g,x,CT.mapa.salas[v].y,z);g.rotation.y=PORTA_LADOS[lado][0]?Math.PI/2:0;
    const sobe=faz(g,largo),fecha=()=>X.room===v&&!CT.abertas.has(def);
    let k=fecha()?1:0;sobe(k);g.visible=k>0;
    R.fala(dt=>{const alvo=fecha()?1:0;if(k===alvo)return;k=clamp(k+(alvo?dt*4:-dt*1.6),0,1);g.visible=k>0;sobe(k);});
  }
}
