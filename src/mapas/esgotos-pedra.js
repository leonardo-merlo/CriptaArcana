// Esgotos no padrão da expedição: a Cisterna dos Afogados. Vêm depois da prisão ou direto por ?sala&expedicao&esgotos.
// Reaproveita o motor da expedição e troca sala, ondas, luz e chefe. Modelos em inimigos/esgotos-modelos.js.
// Muda durante a partida: pedraRegiao, em esgotos-salas.js, troca as listas de salas.
let esgotos=false;
// A Geleira usa o mesmo motor: nela os dois ficam verdadeiros.
let geleira=false;
// E o Templo no Deserto também: nele geleira fica falso.
let deserto=false;
// E o acampamento: nele geleira e deserto ficam falsos.
let acampamento=false;
// E a Floresta Antiga.
let floresta=false;
const pedraOnde=()=>acampamento?'acampamento':floresta?'floresta':deserto?'deserto':geleira?'geleira':esgotos?'esgotos':'prisao';
// Canais e bocas de queda, em [x0,z0,x1,z1]. A água cobre as pernas e atrasa quem atravessa.
const ESG_CANAIS=cisNova?CIS_CANAIS:[-1,1].flatMap(s=>{const e=(a,b,c,d)=>s>0?[a,b,c,d]:[-c,b,-a,d];return [e(2.4,-3.6,9.4,-1.6),e(2.4,2.8,9.4,4.6),e(5.2,-9.2,8,-7.2)];});
// Na sala nova o barco ocupa o canto, então os ratos saem um pouco mais perto da queda.
const ESG_RX=cisNova?5.2:6.6,ESG_ONDAS=[['rato',-ESG_RX,-7.6],['rato',ESG_RX,-7.6],['rato',-5.5,-2.6]],ESG_LEVAS=[
  ESG_ONDAS,
  [['afogado',-6,-2.6],['afogado',6,-2.6],['rato',ESG_RX,-7.6],['rato',-ESG_RX,-7.6]],
  [['escafandro',0,-7.4],['afogado',6,3.6],['rato',-ESG_RX,-7.6],['rato',-5,-2.6]],
  [['vexa',0,-6.4]]
];
// Maré: baixa, aviso, cheia. Na cheia o piso inteiro fica raso e os canais, fundos.
const ESG_MARE={baixa:15,aviso:2.6,cheia:8,altura:.17};
// Sala da Vexa: a única quando o percurso inteiro está desligado.
const ESG_FIM=salasNovas?5:0;
let esgMare={fase:'baixa',t:ESG_MARE.baixa,nivel:0};
const esgCanal=(x,z,folga=0)=>(salasNovas&&X&&X.room!==ESG_FIM?SAL_CANAIS[X.room]:ESG_CANAIS).some(([a,b,c,d])=>x>a-folga&&x<c+folga&&z>b-folga&&z<d+folga);
// 0 seco, 1 raso da maré, 2 canal.
const esgAgua=(x,z)=>esgCanal(x,z,-.12)?2:salasNovas&&X&&X.room!==ESG_FIM?esgAguaSala(x,z):esgMare.nivel>.5&&!(cisNova&&cisIlha(x,z))?1:0;
// Onde a ninhada sai da água.
const ESG_BOCA=cisNova?CIS_QUEDA:{x:6.6,z:-7.7};
function esgRespinga(x,z,forca=1,som=true){
  emit(x,.15,z,0xbffff0,Math.round(10*forca),{speed:2.2*forca,up:3.6*forca,life:.5,size:.34,grav:-10,spread:.5});
  emit(x,.12,z,0x58c9ab,Math.round(6*forca),{speed:1.4*forca,up:1.6,life:.45,size:.55,grav:-6,spread:.5});
  const m=fadeMat(0xaefbe4,.6),g=pedraFx({x,z},.6,(o,k)=>{anel.scale.setScalar(.2+1.5*forca*(1-(1-k)**2));m.opacity=.6*(1-k);});
  const anel=part(g,ringGeo(),m,0,.13+(esgMare.nivel*ESG_MARE.altura),0);anel.castShadow=false;
  if(som)pedraSom('agua-salto',{x,z,vol:Math.min(1,.45*forca),tom:1.25-.25*Math.min(1.6,forca)});
}
// Luz desenhada na água para ler como líquido visto de cima.
function esgTextura(fundo,linha,k){
  return canvasTex(512,512,c=>{
    c.fillStyle=fundo;c.fillRect(0,0,512,512);
    const P=[];for(let i=0;i<9;i++)for(let j=0;j<9;j++){const x=(i+sr(.15,.85))*512/9,y=(j+sr(.15,.85))*512/9;for(const a of [-512,0,512])for(const b of [-512,0,512])if(x+a>-90&&x+a<602&&y+b>-90&&y+b<602)P.push([x+a,y+b]);}
    const im=c.getImageData(0,0,512,512),d=im.data,L=new THREE.Color(linha),l=[L.r,L.g,L.b].map(v=>Math.pow(v,1/2.2)*255);
    for(let y=0;y<512;y+=2)for(let x=0;x<512;x+=2){
      const wx=x+9*Math.sin(y*TAU/128)+5*Math.sin(y*TAU/51.2),wy=y+9*Math.sin(x*TAU/128+1)+5*Math.sin(x*TAU/64);let a=1e9,b=1e9;
      for(const [u,v] of P){const q=(u-wx)**2+(v-wy)**2;if(q<a){b=a;a=q;}else if(q<b)b=q;}
      const e=Math.sqrt(b)-Math.sqrt(a),w=(Math.max(0,1-e/7)**2+.16*Math.max(0,1-e/26))*k*(.35+.65*(.5+.5*Math.sin(x*TAU/256+2*Math.sin(y*TAU/256))));
      for(const ox of [0,1])for(const oy of [0,1]){const n=((y+oy)*512+x+ox)*4;for(let i=0;i<3;i++)d[n+i]+=(l[i]-d[n+i])*w;d[n+3]=255;}
    }
    c.putImageData(im,0,0);
  });
}
const esgGiro=(E,x,y,z,rx,ry,rz,s,fn)=>{
  const m=E.mark(),e=new THREE.Euler(rx,ry,rz,'YXZ'),v=new THREE.Vector3();fn(E);
  E.transform(m,(a,b,c)=>{v.set(a,b,c).multiplyScalar(s).applyEuler(e);return [v.x+x,v.y+y,v.z+z];});
};
function esgMateriais(){
  const mapa=pedraFixo('esg-agua',()=>esgTextura('#0c4a45','#7dffd0',.6));
  const canal=pedraFixo('esg-canal',()=>new THREE.MeshBasicMaterial({map:mapa,toneMapped:false}));
  const fora=pedraFixo('esg-fora',()=>{const t=mapa.clone();t.repeat.set(5,4);t.needsUpdate=true;return new THREE.MeshBasicMaterial({map:t,color:0x24403d,toneMapped:false});});
  const cheia=pedraFixo('esg-cheia',()=>{const t=mapa.clone();t.repeat.set(3,2.2);t.needsUpdate=true;return new THREE.MeshBasicMaterial({map:t,color:0xb8fff0,transparent:true,opacity:0,depthWrite:false,toneMapped:false});});
  const queda=pedraFixo('esg-queda',()=>new THREE.MeshBasicMaterial({toneMapped:false,map:canvasTex(128,256,c=>{
    c.fillStyle='#1f8f7c';c.fillRect(0,0,128,256);
    for(let i=0;i<90;i++){c.fillStyle=['#d8fff2b0','#7defd0a0','#0f5a50a0'][i%3];const x=sr(0,128),y=sr(0,256),h=sr(40,150);for(const o of [0,-256])c.fillRect(x,y+o,sr(1,6),h);}
  })}));
  return {mapa,canal,fora,cheia,queda};
}
function esgSala(R){
  const E=R.E,verde=0x35d6a4,cobre=0xb9683a;
  R.tinta=0xb4d0bf;
  R.contorno([[0,-10],[8.5,-10],[13.5,-6],[13.5,5],[9.5,10],[0,10]],{norte:6.4,vaos:[{s:0,r:2.7,h:1.7}],arestas:{0:{vaos:[{s:0,r:2.7,h:1.7}]},1:{vaos:[{s:0,r:1.5,h:1.4}]},2:{vaos:[{s:-1.2,r:1.4,h:1.3}]}}});
  R.arco(0,-10.35,2.7,1.7,{esp:1.8,larg:.95});pedraCaixa(R.P,0x0c1614,0,0,-12,7,6,.4,0);
  const plano=(mat,y,w,h,x=0,z=0)=>{const m=part(R.g,flatPlane(),mat,x,y,z);m.scale.set(w,1,h);m.castShadow=false;return m;};
  const {mapa,canal:agua,fora,cheia,queda}=esgMateriais();
  mapa.repeat.set(2.6,2);
  plano(fora,-.6,60,44);const canal=plano(agua,-.16,18.9,14.2,0,-2.3);
  // A lâmina da cheia segue o contorno da sala e só aparece quando a maré sobe.
  const forma=new THREE.Shape(R.volta.map(([x,z])=>new THREE.Vector2(x,-z))),geo=new THREE.ShapeGeometry(forma);
  geo.rotateX(-Math.PI/2);const p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+14)/28,(p.getZ(i)+10)/20);
  const lamina=part(R.g,geo,cheia);lamina.userData.unica=true;lamina.castShadow=false;lamina.renderOrder=1;
  R.fala(dt=>{
    const n=esgMare.nivel,onda=.012*Math.sin(S.clock*2.1);
    mapa.offset.x+=dt*(.012+.03*n);mapa.offset.y+=dt*.02;fora.map.offset.copy(mapa.offset);cheia.map.offset.set(-mapa.offset.y,mapa.offset.x*1.4);
    queda.map.offset.y+=dt*(.5+.8*n);
    canal.position.y=-.16+.12*n+onda;lamina.visible=n>.01;lamina.position.y=.02+ESG_MARE.altura*n+onda;cheia.opacity=.5*n;
    // O aviso da cheia: espuma e bolhas saem das bocas antes de a água cobrir o piso.
    const agita=esgMare.fase==='aviso'?1:n*.35;
    for(const s of [-1,1])if(Math.random()<dt*46*agita)emit(s*6.6+rand(-1.3,1.3),.12,rand(-9,-7.3),0xd6fff4,1,{speed:.8,up:2.4,life:.6,size:.42,grav:-5});
    if(Math.random()<dt*9)emit(rand(-12,12),rand(.2,1.5),rand(-9,8),0x8dffd8,1,{speed:.2,up:.5,life:2.4,size:.22,grav:-.05});
  });
  for(const [x0,z0,x1,z1] of ESG_CANAIS){
    R.furo([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
    for(let x=x0;x<x1-.1;x+=1.3){const w=Math.min(1.3,x1-x);for(const z of [z0-.2,z1+.2])R.bloco(x+w/2,-.04,z,w-.04,.22,.44,0,1.4);}
    for(let z=z0;z<z1-.1;z+=1.3){const w=Math.min(1.3,z1-z);for(const x of [x0-.2,x1+.2])R.bloco(x,-.04,z+w/2,.44,.22,w-.04,0,1.4);}
  }
  for(const s of [-1,1]){
    R.arco(s*6.6,-10.3,1.25,2.2,{esp:1.3,larg:.6});pedraCaixa(R.P,0x0b1412,s*6.6,2.1,-10.2,2.5,1.3,.4,0);
    const q=part(R.g,G('esg-queda',()=>new THREE.PlaneGeometry(1,1)),queda,s*6.6,1.35,-9.55);q.scale.set(1.9,3.2,1);q.rotation.x=-.12;q.castShadow=false;
    R.halo(s*6.6,.5,-8.3,3.4,verde,.45);
    E.tube(cobre,[[s*3.7,6,-9.5,.36],[s*3.7,3.4,-9.4,.36],[s*4.3,2.9,-9.3,.36],[s*4.9,2.9,-9.3,.36]],9);
    for(const y of [5.4,4,3.5])E.band(PC.latao,y,.44,.44,.16,s*3.7,-9.45);
    E.tube(cobre,[[s*13.1,2.1,-4.6,.4],[s*13.1,2.1,3.4,.4]],9);
    for(const z of [-3.6,-1,2.6])esgGiro(E,s*13.1,2.1,z,Math.PI/2,0,0,1,r=>r.band(PC.latao,-.1,.5,.5,.2));
    esgGiro(E,s*12.55,2.15,.6,0,-s*Math.PI/2,0,1,r=>{
      r.loft(PC.ferro,[[0,-.1,0,.1,.1],[0,.1,0,.1,.1]],6);
      for(let i=0;i<10;i++){const b=i*TAU/10,c=(i+1)*TAU/10;r.tube(0xc33b3b,[[.55*Math.cos(b),.55*Math.sin(b),.2,.08],[.55*Math.cos(c),.55*Math.sin(c),.2,.08]],5);if(i%2)r.tube(0xc33b3b,[[0,0,.15,.06],[.55*Math.cos(b),.55*Math.sin(b),.2,.06]],5);}
    });
    for(const [x,z,k] of [[11.6,-6.2,1.3],[12.4,3.9,1.1],[9.3,8.4,.95],[10.4,-7.4,.8]]){
      for(const [dx,dz,h] of [[0,0,1],[.55,.25,.65],[-.45,.4,.5],[.2,.6,.38]]){
        const u=s*(x+dx*k),v=z+dz*k,H=h*k*1.35;
        E.tube(0xcfe8d8,[[u,0,v,.13*k],[u+.05,H,v,.09*k]],6);
        E.loft(0x1e8f74,[[u,H-.05,v,.5*k*h+.12,.5*k*h+.12],[u,H+.2*k,v,.36*k*h+.08,.36*k*h+.08],[u,H+.32*k,v,.08,.08]],9);
        R.B.loft(0x8dffd8,[[u,H-.1,v,.36*k*h+.08,.36*k*h+.08],[u,H-.05,v,.4*k*h+.08,.4*k*h+.08]],9);
        for(let i=0;i<4;i++)R.B.oval(0xb8ffe6,u+.27*k*h*Math.sin(i*1.7),H+.16*k,v+.27*k*h*Math.cos(i*1.7),.06,.05,.06,5);
      }
      R.halo(s*x,.9,z,4.6*k,verde,.42);R.luz(s*x,1.7,z,26*k,verde);R.obs(s*x,z+.2,.75*k);
    }
    R.fogo(s*2.95,9.95,{alto:.55,luz:22,e:.85});R.obs(s*2.95,9.95,.6);
    R.torre(s*3.95,-6.1,3.2+(s>0?1.4:0),1.35);R.obs(s*3.95,-6.1,.95);
  }
  esgGiro(E,-10.6,.32,.6,0,.5,.16,1.15,q=>{
    for(const s of [-1,1])for(let i=0;i<3;i++)q.tube(i%2?PC.madeira:PC.madeiraC,[[0,.1+i*.24,-2,.05],[s*(.55+i*.14),.02+i*.26,-1,.12],[s*(.62+i*.16),i*.26,.3,.12],[s*(.45+i*.12),.05+i*.26,1.5,.1],[0,.2+i*.26,2.1,.05]],5);
    for(const z of [-.9,.6])pedraCaixa(q,PC.madeiraC,0,.45,z,1.6,.1,.4,.02);pedraCaixa(q,PC.madeiraE,0,-.1,0,.9,.16,3,0);
  });
  R.sombra(-10.6,.6,2.2,2.6);for(const [x,z] of [[-11.2,-.5],[-10.6,.6],[-10,1.7]])R.obs(x,z,.85);
  pedraMadeirame(R,11,.4,.3,1.1,PM.barril);pedraMadeirame(R,11.9,1.4,.3,.9,PM.barril);R.obs(11,.4,.7);R.obs(11.9,1.4,.6);
  R.entulho(-8.6,8.7,1,8);R.entulho(11.8,-2.6,.9,7);
  R.tomPiso='#a9d6bd';
  R.pinta(c=>{
    for(let i=0;i<260;i++){const x=R.rnd(-14,14),z=R.rnd(-10,10),r=R.rnd(.1,.7)*(Math.abs(x)>8||Math.abs(z)>6?1.6:.8);c.fillStyle=['#2f8a5a2e','#1d6a4a30','#7fc46a20'][i%3];c.beginPath();c.ellipse(x,z,r,r*.6,R.rnd(0,3),0,TAU);c.fill();}
    for(const [x,z,r] of [[-.4,-.4,1.5],[5.6,.6,1.3],[-6,.7,1.4],[1.2,6.6,1.2]]){c.fillStyle='#0f5a52a0';c.beginPath();c.ellipse(x,z,r,r*.55,.2,0,TAU);c.fill();c.strokeStyle='#a8ffe050';c.lineWidth=.05;c.beginPath();c.ellipse(x-.1,z-.05,r*.7,r*.34,.2,3,5.2);c.stroke();}
  });
  pedraMar(R,.35,44,30,0x1c7a62,.16);
}
function esgMareTick(dt){
  const m=esgMare,chefe=X.boss&&!X.boss.dead,k=chefe&&X.boss.phase>1?.62:1;
  // A maré só mexe na sala da Vexa.
  if(X.room===ESG_FIM&&(m.t-=dt)<=0){
    if(X.cleared.has(ESG_FIM)&&m.fase==='baixa')m.t=1;
    else{
      m.fase={baixa:'aviso',aviso:'cheia',cheia:'baixa'}[m.fase];m.t=ESG_MARE[m.fase]*(m.fase==='baixa'?k:1);
      if(m.fase==='aviso')pedraSom('mare-sobe',{x:0,z:-8});
    }
  }
  m.nivel+=((m.fase==='cheia'?1:0)-m.nivel)*(1-Math.exp(-(m.fase==='cheia'?2.4:1.5)*dt));
  const move=(a,quem,fundo)=>{
    const agua=esgAgua(a.pos.x,a.pos.z),alvo=agua===2?fundo:agua===1&&cisNova?fundo*.5:0;
    a.afunda=(a.afunda||0)+(alvo-(a.afunda||0))*(1-Math.exp(-11*dt));
    if(agua!==a.naAgua){if(a.naAgua!==undefined&&(agua===2||a.naAgua===2))esgRespinga(a.pos.x,a.pos.z,quem==='chefe'?1.7:.7);a.naAgua=agua;}
    const passo=Math.hypot(a.pos.x-(a.agX??a.pos.x),a.pos.z-(a.agZ??a.pos.z));a.agX=a.pos.x;a.agZ=a.pos.z;
    if(agua&&(a.agPasso=(a.agPasso||0)+passo)>.95){a.agPasso=0;emit(a.pos.x,.16,a.pos.z,0xbffff0,3,{speed:1.1,up:1.7,life:.32,size:.26,grav:-7,spread:.35});if(quem==='heroi')pedraSom('agua-passo',{x:a.pos.x,z:a.pos.z,vol:.5});}
    return agua;
  };
  for(const p of players){
    const agua=p.leap?0:move(p,'heroi',.42);
    // Só andar fica mais lento. A esquiva atravessa a água inteira.
    p.speedMul=agua===2?.62:agua===1?.84:1;
    if(!p.leap)p.mesh.position.y-=p.afunda||0;
  }
  for(const e of enemies)if(!e.dead&&e.spawnT<=0&&!(e.alto>0)&&!e.sob){move(e,e.type==='vexa'?'chefe':'lacaio',e.type==='rato'?.16:e.type==='vexa'?.3:.38);e.pos.y-=e.afunda;}
}
function esgTick(dt){
  if(acampamento)return acaTick(dt);
  if(floresta)return flrTick(dt);
  if(deserto)return desTick(dt);
  if(geleira)return gelTick(dt);
  // Cada partida começa na maré baixa.
  if(!X.mare)X.mare=esgMare={fase:'baixa',t:ESG_MARE.baixa,nivel:0};
  esgMareTick(dt);
  for(const p of players)pedraSegura(p);for(const e of enemies)if(!e.dead&&!e.sob)pedraSegura(e);
  if(salasNovas)salTick();
  const i=X.room,fim=i===ESG_FIM;
  if(X.cleared.has(i)||enemies.length||(X.wait-=dt)>0)return;
  const leva=(salasNovas?ESG_ROTEIRO[i]:ESG_LEVAS)[X.wave++];
  if(leva){
    const lista=leva.slice();
    // A mesma cura que a expedição dá entre as salas.
    if(X.wave>1)for(const p of players)if(!p.dead&&p.hp<p.maxHp){const cura=Math.min(pedraNivel().cura,p.maxHp-p.hp);p.hp+=cura;floatText(p.pos.x,2.7,p.pos.z,'+'+Math.ceil(cura),'#9dffc8');}
    if(pedraNivel().extra&&lista[0][0]!=='vexa'){const x=salasNovas?ESG_REFORCO[i]:5;lista.push(X.wave%2?['rato',x,3.6]:['afogado',-x,3.6]);};
    lista.forEach(([tipo,x,z],j)=>{const e=spawnEnemy(tipo,x,z);e.atk+=.3*j;if(tipo==='vexa'){X.boss=e;banner('Vexa','A Mãe dos Ratos');pedraSom('vexa-rugido',{x,z});}else esgRespinga(x,z,.9,!j);});
    if(lista[0][0]!=='vexa')pedraCompanhia(['rato',X.wave%2?'rato':'afogado']);
    // Cada leva comum chega com a água: quem lutar no seco ganha tempo.
    if(fim&&X.wave>1&&X.wave<4&&esgMare.fase==='baixa')esgMare.t=Math.min(esgMare.t,3);
    X.wait=1.2;return;
  }
  X.cleared.add(i);S.rooms=X.cleared.size;jorSalaVencida(i);
  if(!fim){
    S.gold+=ESG_PREMIO[i];for(const p of players)if(p.dead)revive(p,.35);
    pedraCura(pedraNivel().cura);banner(ESG_NOMES[i]+' livre','+'+ESG_PREMIO[i]+' ouro');pedraSom('grade',{x:0,z:0,vol:.6});return;
  }
  S.gold+=100;esgMare.fase='cheia';esgMare.t=0;
  for(const p of players)if(p.dead)revive(p,.35);
  banner('Vexa caiu',acaNova?'+100 ouro · O acampamento espera':'+100 ouro · A Geleira fica logo acima');pedraSom('vitoria');
}
const esgAcoes=()=>acampamento?acaAcoes():floresta?flrAcoes():deserto?desAcoes():geleira?gelAcoes():salasNovas?salAcoes():X.cleared.has(0)?[{key:'F',label:'Sair dos esgotos',run:()=>endGame(true)}]:[];
const esgMapa=()=>{
  if(acampamento)return acaMapaHUD();
  if(floresta)return flrMapa();
  if(deserto)return desMapa();
  if(geleira)return gelMapa();
  const plano=salasNovas?salMapa()+'<span>Ouro '+S.gold+(X.key?' · Chave da Cisterna':'')+'</span>':'';
  if(salasNovas&&X.room!==ESG_FIM)return '<b>Esgotos</b> '+S.rooms+' de 6'+plano;
  const {fase,t}=esgMare,cheia=fase==='cheia';
  return plano+'Esgotos<br><b style="color:'+(fase==='baixa'?'#8fb5aa':'#7dffd0')+'">'+(fase==='baixa'?'Maré baixa':cheia?'Maré cheia':'A maré está subindo')+'</b>　'+Math.ceil(Math.max(0,t))+' s<small>'+(cheia?'Piso raso, passos mais lentos':'Os canais atrasam quem atravessa')+'</small>';
};
// Trilha própria: cama grave, pulso leve e um sino raro. Nunca mais de quatro camadas, para os avisos se ouvirem.
const ESG_RAIZ=[0,0,-4,-4,-7,-7,-5,-5];
function esgTrilha({bpm,vol,baixo,tambor,forca,sino,coro=false}){
  return {bpm,vol,entra:1.4,sai:1.2,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,raiz=ESG_RAIZ[c],comp=60/bpm*4;
    if(!s&&c%2===0)i[coro?'coro':'manto']([raiz-12,raiz-5],t,comp*2,coro?.026:.04);
    if(baixo.includes(s))i.baixo(raiz-24,t,comp*.2,.2);
    if(tambor.includes(s))i.bate('tambor',t,s?forca*.65:forca,.8);
    if(sino.includes(c))pedraFrase(p,-12,n=>i.bate('sino',t,.2,n));
  }};
}
Object.assign(pedraEstados,{
  'esg-calma':esgTrilha({bpm:50,vol:.85,baixo:[],tambor:[],forca:0,sino:[2,3]}),
  'esg-luta':esgTrilha({bpm:72,vol:.8,baixo:[0,8],tambor:[0],forca:.3,sino:[6,7]}),
  'esg-vexa1':esgTrilha({bpm:80,vol:.85,baixo:[0,8],tambor:[0,8],forca:.42,sino:[6,7],coro:true}),
  'esg-vexa2':esgTrilha({bpm:92,vol:.85,baixo:[0,6,8],tambor:[0,6,8],forca:.46,sino:[2,3,6,7],coro:true})
});
