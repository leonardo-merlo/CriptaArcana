/* ---------- mapa contínuo: salas vizinhas, passagens e troca de sala andando ---------- */
// Cada mapa diz onde fica cada sala e o caminho entre elas, nas coordenadas do mapa.
// Os passos x e z das salas são inteiros, porque o piso é uma grade de 1 em 1. As caixas de 32 por 20 não podem se sobrepor.
// liga: retângulo por onde se anda, altura do piso em cada ponto, e quem desenha (a sala `a`, no próprio sistema dela).
const CT_ESCADA={pe:-12.15,degrau:.5,sobe:.24,n:13};
const CONTINUO={prisao:{
  salas:{0:{x:0,y:0,z:0},1:{x:0,y:3.12,z:-29,limite:3.65}},
  ligas:[{a:0,b:1,x0:-3,x1:3,z0:-19,z1:-10,ladoA:'norte',
    altura:(x,z)=>{const i=Math.floor((CT_ESCADA.pe-z)/CT_ESCADA.degrau);return i<0?0:i>=CT_ESCADA.n?3.12:.105+i*CT_ESCADA.sobe;},
    monta:ctEscadaPrisao}]
}};
const CT_OPOSTO={norte:'sul',sul:'norte',leste:'oeste',oeste:'leste'};
const ctAgora=()=>CT.salas.get(X.room);
const ctVizinhas=i=>CT.mapa.ligas.filter(l=>l.a===i||l.b===i).map(l=>l.a===i?l.b:l.a);
function ctPrepara(){CT.mapa=CONTINUO[pedraOnde()]||null;CT.ligado=!!CT.mapa&&!pedraNoLab();}

/* montar e soltar salas */
// Cada sala tem piso, obstáculos, luzes, grades e pintura do chão próprios. Os nomes globais apontam para ela só enquanto é montada.
function ctConstroi(i){
  const def=CT.mapa.salas[i],s={i,def,g:new THREE.Group(),obs:[],spots:[],x:0,y:0,z:0};
  const antes={g:MAP.g,spots:MAP.spots,obs:obstacles,decor:X.decor,gates:X.gates,smith:X.smith,tela:pedraBase.tela,piso:pedraBase.piso};
  s.pintura=CT.telas.pop()||(()=>{const t=canvasTex(2048,1280,()=>{});return {tela:t,piso:std(0xa8c7ce,{map:t,bumpMap:t,bumpScale:.052})};})();
  s.cel={x0:-16,z0:-10,w:32,h:20,c:new Uint8Array(640)};
  try{
    CT.montando=s;MAP.g=s.cel;MAP.spots=s.spots;obstacles=s.obs;X.decor=s.g;X.gates=[];X.smith=null;
    Object.assign(pedraBase,s.pintura);
    const R=pedraObra(s.g,i+1);
    pedraSalas[i](R);pedraArranja(R,i);portasMonta(R,i);
    for(const l of CT.mapa.ligas)if(l.a===i)l.monta(R,l);
    R.fecha();s.R=R;s.gates=X.gates;s.smith=X.smith;
    s.livre=pedraAlcance({pos:{x:0,z:5},r:.55});
  }finally{
    CT.montando=null;MAP.g=antes.g;MAP.spots=antes.spots;obstacles=antes.obs;X.decor=antes.decor;X.gates=antes.gates;X.smith=antes.smith;
    pedraBase.tela=antes.tela;pedraBase.piso=antes.piso;
  }
  scene.add(s.g);CT.salas.set(i,s);return s;
}
function ctSolta(s){
  s.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.unica)o.geometry.dispose();});
  s.g.removeFromParent();CT.telas.push(s.pintura);CT.salas.delete(s.i);
}
function ctPoe(s,x,y,z){
  for(const q of s.spots){q.x+=x-s.x;q.y+=y-s.y;q.z+=z-s.z;}
  Object.assign(s,{x,y,z});s.g.position.set(x,y,z);
}
// Põe a sala i no zero, junta as vizinhas em volta e solta as que ficaram longe.
function ctArruma(i){
  const base=CT.mapa.salas[i],perto=[i,...ctVizinhas(i)];
  for(const s of [...CT.salas.values()])if(!perto.includes(s.i))ctSolta(s);
  for(const [k,s] of CT.salas){const d=CT.mapa.salas[k];ctPoe(s,d.x-base.x,d.y-base.y,d.z-base.z);}
  CT.ligas=CT.mapa.ligas.filter(l=>CT.salas.has(l.a)&&CT.salas.has(l.b)).map(def=>({def,x:-base.x,y:-base.y,z:-base.z}));
  MAP.spots=[...CT.salas.values()].flatMap(s=>s.spots);spotT=0;
  const s=CT.salas.get(i);X.decor=s.g;X.gates=s.gates;X.smith=s.smith;pedraSala=s.R;
}
// Piso e obstáculos de tudo o que está montado, em uma grade só. Passagem fechada não é piso.
function ctGrade(aberto){
  CT.aberto=aberto;
  const lista=[...CT.salas.values()];
  const x0=Math.min(...lista.map(s=>s.x-16))-3,z0=Math.min(...lista.map(s=>s.z-10))-3,
    x1=Math.max(...lista.map(s=>s.x+16))+3,z1=Math.max(...lista.map(s=>s.z+10))+3;
  MAP.g={x0,z0,w:x1-x0,h:z1-z0,c:new Uint8Array((x1-x0)*(z1-z0))};
  for(const s of lista)for(let b=0;b<20;b++)for(let a=0;a<32;a++)if(s.cel.c[b*32+a]===1)setCell(a-16+s.x,b-10+s.z,1);
  if(aberto)for(const l of CT.ligas)for(let i=l.def.x0;i<l.def.x1;i++)for(let j=l.def.z0;j<l.def.z1;j++)setCell(i+l.x,j+l.z,1);
  obstacles=lista.flatMap(s=>s.x||s.z?s.obs.map(o=>({...o,x:o.x+s.x,z:o.z+s.z})):s.obs);
}
// Entrada direta em uma sala: começo da partida e retomada.
function ctDecor(i){
  for(const s of [...CT.salas.values()])ctSolta(s);
  for(const t of torches)t.spot=null;
  setLighting(pedraLuzes[i],true);
  ctConstroi(i);for(const v of ctVizinhas(i))ctConstroi(v);
  ctArruma(i);ctGrade(false);CT.espera=null;
  for(const p of players)p.alt=0;
}
// Troca a sala atual sem ninguém sair do lugar na tela: tudo anda junto.
function ctTroca(i){
  const s=CT.salas.get(i),{x,y,z}=s;
  for(const p of players){
    p.pos.x-=x;p.pos.z-=z;p.alt=(p.alt||0)-y;p.aim.x-=x;p.aim.z-=z;p.bom=null;
    p.mesh.position.x-=x;p.mesh.position.y-=y;p.mesh.position.z-=z;
  }
  for(const q of parts){q.x-=x;q.y-=y;q.z-=z;q.ch-=y;}
  for(const f of fxs){f.o.position.x-=x;f.o.position.y-=y;f.o.position.z-=z;}
  for(const f of floats){f.x-=x;f.y-=y;f.z-=z;}
  for(const l of flashes){l.position.x-=x;l.position.y-=y;l.position.z-=z;}
  for(const t of torches){t.l.position.x-=x;t.l.position.y-=y;t.l.position.z-=z;}
  camTarget.x-=x;camTarget.y-=y;camTarget.z-=z;
  ctArruma(i);
  // Só falta algo quando o mapa tem mais salas adiante. Uma por vez, em ctTick.
  CT.fila=ctVizinhas(i).filter(v=>!CT.salas.has(v));
  setLighting(pedraLuzes[i]);ctGrade(false);CT.espera=null;
}
// Um ponto vale quando está no piso alcançável da sala dele ou em uma passagem aberta.
function ctVale(x,z){
  for(const s of CT.salas.values()){
    if(!ctCaixa(s,x,z))continue;
    const a=Math.round((x-s.x)/PEDRA_PASSO),b=Math.round((z-s.z)/PEDRA_PASSO);
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(s.livre[pedraNo(a+i,b+j)])return true;
  }
  return CT.aberto&&CT.ligas.some(l=>ctNaLiga(l,x,z,.9));
}
// Salas com piso mais estreito que a grade, como a ponte da Galeria.
function ctLimita(){
  for(const s of CT.salas.values())if(s.def.limite)for(const a of s.i===X.room?[...players,...enemies]:players)
    if(Math.abs(a.pos.z-s.z)<10)a.mesh.position.x=a.pos.x=s.x+clamp(a.pos.x-s.x,-s.def.limite,s.def.limite);
}
function ctAnima(dt){
  if(!CT.ligado||!CT.salas.size)return false;
  for(const s of CT.salas.values()){
    // As falas da vizinha escrevem nas coordenadas dela. Faíscas e sons são levados para o lugar certo.
    CT.desl=s.x||s.z?s:null;
    try{s.R.tick(dt);}finally{CT.desl=null;}
  }
  return true;
}

/* andar entre as salas */
const CT_DENTRO=1.7,CT_PRAZO=5;
// Quantos passos para dentro da sala, contados da boca da passagem.
function ctFundo(l,v,p){
  const lado=l.def.a===v?l.def.ladoA:CT_OPOSTO[l.def.ladoA],s=CT.salas.get(v),x=p.pos.x-s.x,z=p.pos.z-s.z;
  if(!ctCaixa(s,p.pos.x,p.pos.z))return -1;
  return lado==='norte'?z+10:lado==='sul'?10-z:lado==='oeste'?x+16:16-x;
}
const ctLigaDe=v=>CT.ligas.find(l=>l.def.a===v&&l.def.b===X.room||l.def.b===v&&l.def.a===X.room);
const ctEntrou=(l,v,p)=>ctFundo(l,v,p)>=CT_DENTRO;
// Traz um jogador para um ponto livre perto de (x, z), na sala v.
function ctTraz(p,x,z,v){
  const s=CT.salas.get(v);let melhor=null,custo=1e9;
  for(let i=-6;i<7;i++)for(let j=-6;j<7;j++){
    const a=x+i*.6,b=z+j*.6,c=Math.hypot(i,j);
    if(c>=custo||s.def.limite&&Math.abs(a-s.x)>s.def.limite||!ctCaixa(s,a,b,.6)||!ctVale(a,b)||blocked(a,b,p.r)||players.some(q=>q!==p&&Math.hypot(q.pos.x-a,q.pos.z-b)<1.15))continue;
    custo=c;melhor=[a,b];
  }
  if(!melhor)return false;
  emit(p.pos.x,.8,p.pos.z,p.color,18,{speed:1.5,up:3,life:.5,size:.45,spread:.7});
  p.pos.set(melhor[0],0,melhor[1]);p.alt=chaoY(...melhor);p.kb.set(0,0,0);p.dash=p.leap=p.bom=null;p.invuln=Math.max(p.invuln,1);
  p.mesh.position.set(p.pos.x,p.alt,p.pos.z);
  ringFx(p.pos.x,p.pos.z,p.color,2.2);emit(p.pos.x,.4,p.pos.z,p.color,22,{speed:2,up:3.5,life:.7,size:.4,grav:-1,spread:.8});
  return true;
}
// Ponto onde se chega na sala v vindo pela passagem.
function ctBoca(l,v){
  const s=CT.salas.get(v),lado=l.def.a===v?l.def.ladoA:CT_OPOSTO[l.def.ladoA],k=2.6;
  const cx=l.x+(l.def.x0+l.def.x1)/2,cz=l.z+(l.def.z0+l.def.z1)/2;
  return lado==='norte'?[cx,s.z-10+k]:lado==='sul'?[cx,s.z+10-k]:lado==='oeste'?[s.x-16+k,cz]:[s.x+16-k,cz];
}
const ctCalma=()=>X.cleared.has(X.room)&&!X.luta&&!X.resto&&!X.ev;
function ctTick(dt){
  ctLimita();
  const calma=ctCalma();
  if(calma!==CT.aberto){
    // Uma luta nova na sala atual chama de volta quem estava na passagem ou na vizinha.
    if(!calma)for(const p of players)if(!ctCaixa(ctAgora(),p.pos.x,p.pos.z)){
      const l=[...CT.ligas].sort((a,b)=>ctLonge(a,p)-ctLonge(b,p))[0];ctTraz(p,...ctBoca(l,X.room),X.room);
    }
    ctGrade(calma);
  }
  if(!calma){CT.espera=null;return;}
  if(CT.fila?.length){ctConstroi(CT.fila.shift());ctArruma(X.room);ctGrade(true);return;}
  const vivos=pedraVivos();let alguem=false;
  if(!vivos.length||vivos.some(p=>p.leap))return;
  for(const v of ctVizinhas(X.room)){
    const l=ctLigaDe(v);if(!l)continue;
    const dentro=vivos.filter(p=>ctEntrou(l,v,p));if(!dentro.length)continue;
    if(X.cleared.has(v)){if(dentro.length*2>vivos.length){pedraEnter(v,false,true);return;}continue;}
    // Sala com luta: espera o grupo por alguns segundos, depois chama quem ficou e fecha.
    alguem=true;
    if(CT.espera?.v!==v)CT.espera={v,t:CT_PRAZO};
    CT.espera.t-=dt;
    if(dentro.length===vivos.length||CT.espera.t<=0){
      for(const p of vivos)if(!dentro.includes(p))ctTraz(p,...ctBoca(l,v),v);
      pedraEnter(v,false,true);pedraSom('grade',{x:0,z:9});return;
    }
  }
  if(!alguem)CT.espera=null;
}
const ctLonge=(l,p)=>Math.hypot(l.x+(l.def.x0+l.def.x1)/2-p.pos.x,l.z+(l.def.z0+l.def.z1)/2-p.pos.z);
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
    const v=[...CT.salas.values()].find(s=>ctCaixa(s,guia.pos.x,guia.pos.z));
    if(v)ctTraz(p,guia.pos.x,guia.pos.z,v.i);
    // O guia está na escada: quem ficou aparece no pé da passagem, já perto dele.
    else{const l=[...CT.ligas].sort((a,b)=>ctLonge(a,guia)-ctLonge(b,guia))[0];if(l)ctTraz(p,...ctBoca(l,X.room),X.room);}
  }
}
function ctFrase(){
  if(!CT.ligado)return '';
  if(CT.espera)return pedraRooms[CT.espera.v]+': a passagem fecha em '+Math.max(1,Math.ceil(CT.espera.t));
  if(ctCalma()&&Object.keys(CT.mapa.salas).every(i=>X.cleared.has(+i)))return 'Fim da prova · ande à vontade entre as duas salas';
  return '';
}
// O nome da sala vizinha aparece na boca da passagem, como nas portas de hoje.
function ctPortas(i){
  return CT.mapa.ligas.filter(l=>l.a===i||l.b===i).map(l=>{
    const lado=l.a===i?l.ladoA:CT_OPOSTO[l.ladoA],[ux,uz]=PORTA_LADOS[lado],s=CT.mapa.salas[i],cx=(l.x0+l.x1)/2-s.x,cz=(l.z0+l.z1)/2-s.z;
    return {dest:l.a===i?l.b:l.a,lado,ux,uz,x:ux?ux*16:cx,z:uz?uz*10:cz,bx:cx,bz:cz,abre:0};
  });
}

/* escada da Portaria para a Galeria, nas coordenadas da Portaria */
function ctEscadaPrisao(R,l){
  const {pe,degrau,sobe,n}=CT_ESCADA,topo=pe-n*degrau;
  pedraCaixa(R.P,PC.pedraE,0,-.2,-11.3,7.4,.2,2.6,0);
  R.escada(0,pe,-1,n,5.2,degrau,sobe);
  for(const s of [-1,1]){
    R.muro([s*3.05,-10.9],[s*3.05,topo-.2],{h:(x,z)=>Math.max(0,(pe-z)/degrau*sobe)+1.15,base:-2.6,esp:.8,sobra:0,fora:[s,0],plinto:false});
    R.torre(s*3.55,topo-.3,4.2,1.1,-3);
  }
  // Grade baixa que sobe do chão no alto da escada. Baixa para não cobrir quem luta perto dela.
  const g=pedraJoint(R.g,0,3.12,topo-.25);
  pedraEsculpida(g,'ct-grade',pedraBase.peca,E=>{
    for(let i=-6;i<=6;i++){E.loft(0x2b2935,[[i*.42,0,0,.085,.085],[i*.42,1.25,0,.085,.085],[i*.42,1.6,0,.01,.01]],4);E.oval(PC.latao,i*.42,1,.12,.07,.07,.05,4);}
    for(const y of [.35,.95])pedraCaixa(E,0x35323f,0,y,.02,5.5,.16,.18,.02);
  });
  const fecha=()=>!CT.aberto&&X.room===l.b;
  g.position.y=fecha()?3.12:1.3;
  R.fala(dt=>{
    const alvo=fecha()?3.12:1.3,d=alvo-g.position.y;
    g.position.y+=clamp(d,-dt*3,dt*6);g.visible=g.position.y>1.32;
  });
}
