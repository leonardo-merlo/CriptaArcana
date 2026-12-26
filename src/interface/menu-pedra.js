/* ---------- menu da expedição: pausa, ajustes e escolha ---------- */
// Desenho aprovado em docs/referencias/menu-v2.html. A caixa tem 1280 x 720 e cresce com a tela.
// Os elementos com data-3d são janelas: palcoDesenha pinta cada um na tela do jogo, por baixo da página.
const pedraIcones=__PEDRA_ICONES__;
const pmEstado={tela:null,aba:'lendarios',campo:[0,0,0,0],t:0};
const palco={cena:null,cam:null,fundo:null,pano:null,bonecos:[],reliquias:[],fotos:new Map(),vistas:[]};
document.body.insertAdjacentHTML('beforeend','<div id="pm" class="hide"><div class="pm-caixa"></div></div>');
const pmEscala=()=>document.documentElement.style.setProperty('--pk',Math.min(innerWidth/1280,innerHeight/720));
addEventListener('resize',pmEscala);pmEscala();

/* ---------- elenco ---------- */
function pedraPersonagens(){
  return [{id:'',nome:'Dara'},...Object.entries(pedraElenco.TRACOS).map(([id,t])=>({id,nome:t.nome}))];
}
const pedraNomeCorpo=p=>(pedraPersonagens().find(c=>c.id===(p.corpo||''))||pedraPersonagens()[0]).nome;
const pedraMonta=id=>pedraElenco.cria(id);
function pedraTrocaCorpo(p,id){
  if((p.corpo||'')===id||!pedraPersonagens().some(c=>c.id===id))return;
  const velho=p.mesh,novo=pedraMonta(id),vida=p.hp/p.maxHp;
  p.corpo=id;p.mesh=novo;novo.add(p.shield);novo.position.copy(velho.position);novo.rotation.y=p.face;
  scene.add(novo);velho.userData.limpa?.();scene.remove(velho);
  p.windup=p.slice=p.cut=p.gesture=p.solta=null;
  setWeapon(p);pedraVeste(p);
  pedraElenco.aplica(p);
  p.hp=vida*p.maxHp;
}
// Lembra a última escolha de cada vaga neste navegador. Numa partida retomada vale o que a vaga tinha nela.
function pedraLembra(){
  const e=[];for(const p of players)e[p.slot]={corpo:p.corpo||'',arma:p.weapon.type};
  pedraGuarda('escolhas',[0,1,2,3].map(i=>e[i]||pedraAjustes.escolhas?.[i]||null));
}
function pedraRelembra(p){
  const e=X.grupo?.[p.slot]||X.retoma?.grupo[p.slot]||pedraAjustes.escolhas?.[p.slot];
  if(!e)return;
  pedraTrocaCorpo(p,e.corpo||'');
  const w=p.weapons.find(a=>a.type===e.arma);if(w&&w!==p.weapon)pedraVez(p,()=>equipWeapon(p,w));
  pedraDevolve(p);
}

/* ---------- palco 3D ---------- */
function palcoMonta(){
  if(palco.cena)return;
  const c=palco.cena=new THREE.Scene();
  c.add(new THREE.HemisphereLight(0xbfd2ff,0x3a2a30,1.5));
  for(const [cor,forca,x,y,z] of [[0xffe2b8,2.6,2.5,4,5],[0x6fa4ff,2.2,-4,3,-3]]){
    const l=new THREE.DirectionalLight(cor,forca);l.position.set(x,y,z);c.add(l);
  }
  palco.cam=new THREE.PerspectiveCamera(26,1,.1,40);
  palco.sombra=new THREE.MeshBasicMaterial({color:0x4a609a});
  palco.pano=document.createElement('canvas');palco.pano.width=640;palco.pano.height=360;
  const t=new THREE.CanvasTexture(palco.pano);t.colorSpace=THREE.SRGBColorSpace;
  palco.fundo=new THREE.Scene();palco.fundo.background=t;
}
// Cópia de vitrine de um jogador. Herda o estado dele, mas posa por conta própria e nunca luta.
function palcoBoneco(vaga,corpo,arma,dono=players[0]){
  let b=palco.bonecos[vaga];
  if(b&&b.corpo===corpo&&Object.getPrototypeOf(b)===dono){
    if(b.weapon.type!==arma){b.weapon=dono.weapons.find(w=>w.type===arma);setWeapon(b);b.novo=true;}
    return b;
  }
  if(b){b.mesh.userData.limpa?.();b.mesh.removeFromParent();}
  b=palco.bonecos[vaga]=Object.create(dono);
  Object.assign(b,{corpo,mesh:pedraMonta(corpo),weapon:dono.weapons.find(w=>w.type===arma),pos:new THREE.Vector3(),kb:new THREE.Vector3(),
    cd:{basic:0,q:0,e:0,r:0,dash:0},dead:false,dash:null,leap:null,charge:null,cut:null,obra:null,shielding:false,hurtV:0,face:0,novo:true});
  palco.cena.add(b.mesh);setWeapon(b);
  pedraTinge(b.mesh,vaga<4?vaga:0);
  return b;
}
// De lado, o cachecol aparece. Cajado e arco viram para o outro lado para o livro e a corda não cobrirem o rosto.
const palcoFace=b=>['cajado','arco'].includes(b.weapon.type)?-.32:.42;
function palcoPosa(b,dt,face){
  const relogio=S.clock;S.clock=pmEstado.t+b.slot*1.7;b.face=face;b.mesh.rotation.y=face;
  try{
    // A primeira pose parte de um salto. Alguns passos assentam braços e tecido.
    for(let n=b.novo?24:1;n>0;n--){walkModel(b.mesh,b.novo?.04:dt,true);b.mesh.userData.animateTraveler?.(b,0,b.novo?.04:dt);}
    // Um vento leve de lado: o cachecol abre e mostra a cor do jogador.
    const pano=!b.corpo&&b.mesh.getObjectByName('scarf'),t=S.clock;
    if(pano)pano.rotation.set(-.12+.05*Math.sin(t*1.7),Math.sign(palcoFace(b))*(.75+.1*Math.sin(t*1.1)),0);
  }finally{S.clock=relogio;b.novo=false;}
}
function palcoPinta(x,y,w,h,objeto,troca){
  for(const o of palco.cena.children)if(!o.isLight)o.visible=o===objeto;
  palco.cam.aspect=w/h;palco.cam.updateProjectionMatrix();
  renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.setScissorTest(true);
  renderer.clearDepth();palco.cena.overrideMaterial=troca||null;
  renderer.render(palco.cena,palco.cam);palco.cena.overrideMaterial=null;
}
const PALCO_VISTAS={ // altura da câmera, distância e altura do alvo
  corpo:[1.75,6.3,1.12],grupo:[1.9,7.9,1.28],carta:[1.8,6.2,1.2],rosto:[1.6,2.7,1.36],arma:[1.7,4.6,1.12]
};
function palcoMira(v){const [y,z,alvo]=PALCO_VISTAS[v];palco.cam.position.set(0,y,z);palco.cam.lookAt(0,alvo,0);}
function palcoLimpo(faz){
  const auto=renderer.autoClear,sombra=renderer.shadowMap.autoUpdate;
  renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;
  try{return faz();}finally{
    renderer.autoClear=auto;renderer.shadowMap.autoUpdate=sombra;
    renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);
  }
}
// Retrato guardado como imagem: o rosto do canto esquerdo e as miniaturas da escolha.
// É pintado na própria tela do jogo e copiado antes de o quadro seguinte cobrir.
function palcoFoto(vista,corpo,arma,cor=0){
  const chave=[vista,corpo,arma,cor].join();
  if(palco.fotos.has(chave))return palco.fotos.get(chave);
  palcoMonta();
  const b=palcoBoneco(4,corpo,arma),lado=128,k=renderer.getPixelRatio();
  pedraTinge(b.mesh,cor);b.novo=true;palcoPosa(b,.02,palcoFace(b));palcoMira(vista);
  palcoLimpo(()=>{palco.cena.background=new THREE.Color(0x24396a);palcoPinta(0,0,lado,lado,b.mesh);palco.cena.background=null;});
  const c=document.createElement('canvas');c.width=c.height=lado;
  c.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-lado*k,lado*k,lado*k,0,0,lado,lado);
  const url=c.toDataURL('image/webp',.9);palco.fotos.set(chave,url);
  return url;
}
// O jogo parado vira fundo desfocado. Fica pronto uma vez, na abertura do menu.
function palcoFundo(){
  renderer.render(scene,camera);
  const g=palco.pano.getContext('2d'),{width:w,height:h}=palco.pano;
  g.filter='blur(7px)';g.drawImage(renderer.domElement,-12,-12,w+24,h+24);g.filter='none';
  const v=g.createRadialGradient(w/2,h*.52,0,w/2,h*.52,w*.5);
  v.addColorStop(0,'rgba(24,46,92,.62)');v.addColorStop(1,'rgba(6,10,22,.95)');
  g.fillStyle=v;g.fillRect(0,0,w,h);palco.fundo.background.needsUpdate=true;
}
// Devolve true quando o menu cobre a cena e o jogo não precisa ser desenhado.
function palcoDesenha(dt){
  if(!pmEstado.tela)return false;
  pmEstado.t+=dt;
  palcoLimpo(()=>{
    renderer.clear();renderer.render(palco.fundo,palco.cam);
    for(const el of palco.vistas){
      const r=el.getBoundingClientRect(),[tipo,n]=el.dataset['3d'].split(':');
      if(!r.width||r.bottom<0||r.top>innerHeight)continue;
      const y=innerHeight-r.bottom;
      if(tipo==='rel'){
        const i=+n,g=palco.reliquias[i]||=palco.cena.add(pedraReliquia(i)).children.at(-1),tem=X.relics.has(i);
        g.rotation.y=tem?.75*Math.sin(pmEstado.t*.8+i):.35;g.position.y=tem?.05*Math.sin(pmEstado.t*1.6+i):0;
        palco.cam.position.set(0,.25,5.4);palco.cam.lookAt(0,0,0);
        palcoPinta(r.left,y,r.width,r.height,g,tem?null:palco.sombra);
      }else{
        const p=players.find(q=>q.slot===+n);if(!p)continue;
        const b=palcoBoneco(p.slot,p.corpo||'',p.weapon.type,p);
        palcoPosa(b,dt,palcoFace(b)+.14*Math.sin(pmEstado.t*.45+p.slot));palcoMira(tipo);
        palcoPinta(r.left,y,r.width,r.height,b.mesh);
      }
    }
  });
  return true;
}

/* ---------- páginas ---------- */
const pmCor=p=>'--pc:'+PEDRA_CSS[p.slot];
const pmControle=p=>p.input==='kb'?'Teclado e mouse':p.input==='kb2'?'Teclado, setas':'Manete '+(p.input+1);
const pmComoEntra=()=>'Aperte A na manete'+(!players.some(p=>p.input==='kb2')?' ou . no teclado':'');
const pmFio=(a,rotulo,extra='')=>'<button data-a="'+a+'" '+extra+'>'+rotulo+'</button>';
const pmTeclas=p=>p.input==='kb'?['Q','E','R']:p.input==='kb2'?['K','L','Ç']:['X','Y','B'];
function pmPoderes(p){
  const i=pedraTypes.indexOf(p.weapon.type),base=pedraPrimeiro(i),pag=p.pd.page[i],tecla=pmTeclas(p),gira=p.input==='kb'?'X':p.input==='kb2'?'I':'LB',arma=ARSENAL[p.weapon.type].base;
  return '<h2>'+arma.n+'</h2><p class="d">'+(arma.d||'')+'</p><ul>'+[0,1,2,3,4].map(j=>{
    const id=base+j,vez=(j-pag+5)%5;
    return '<li class="'+(vez<3?'':'fora')+'"><div class="mol"><img alt="" src="'+pedraIcones[id]+'"></div><div><b>'+pedraNames[id]+'</b><small>'+pedraInfo[id]+
      (id>=10&&id<15?' · '+arcaneCost[id-10]+' de mana':'')+'</small>'+crtSelos(p,id)+'</div><kbd>'+(crtFechado(p,id)?'fechado':tecla[crtDois()?pedraSlots.findIndex(k=>pedraIndex(p,k)===id):vez]||gira)+'</kbd></li>';
  }).join('')+'</ul><p class="d troca-dica">'+(p.input==='kb'?'<kbd>Z</kbd> troca a arma · <kbd>X</kbd> gira os poderes':p.input==='kb2'?'<kbd>O</kbd> troca a arma · <kbd>I</kbd> gira os poderes':'<kbd>◄ ►</kbd> troca a arma · <kbd>LB</kbd> ou <kbd>▲</kbd> gira os poderes')+'</p>';
}
function pmLendarios(p){
  return '<h2>Lendários</h2><div class="rel">'+pedraRelics.map((nome,i)=>{
    const tem=X.relics.has(i);
    return '<div class="'+(tem?'':'falta')+'"><span data-3d="rel:'+i+'"></span><b>'+(tem?nome:'Ainda perdido')+'</b><small>'+(tem?pedraInfo[15+i]:'')+'</small></div>';
  }).join('')+'</div><div class="jor">'+(acampamento?'<span>Mapas vencidos <b>'+ACA_MAPAS.filter(m=>acaVenceu(m.id)).length+' de '+acaProntos().length:'<span>Salas <b>'+S.rooms+' de '+pedraRooms.length)+'</b></span><span>Ouro <b>'+S.gold+'</b></span><span>Tempo <b>'+fmtTime(S.time)+'</b></span></div>'+crtPessoaisPausa(p);
}
const pmPorcento=v=>v?Math.round(v*100)+'%':'desligado';
const pmNiveis=()=>'<div class="dif">'+Object.entries(PEDRA_NIVEIS).map(([id,n])=>pmFio('nivel',n.n,'data-v="'+id+'" class="'+(pedraNivel()===n?'ouro':'')+'"')).join('')+'</div>';
function pmAjustes(){
  return '<h2>Ajustes</h2>'+[['musica','Música'],['ambiente','Ambiente'],['efeitos','Efeitos']].map(([k,n])=>
    '<label>'+n+'<input type="range" min="0" max="1" step="0.05" data-som="'+k+'" value="'+pedraAjustes[k]+'" style="--v:'+pedraAjustes[k]*100+'%"><em>'+pmPorcento(pedraAjustes[k])+'</em></label>').join('')+
    '<h3>Dificuldade</h3>'+pmNiveis()+'<p class="d">'+pedraNivel().d+'</p>'+
    (X.inicio?'':'<p class="d">Vida e quantidade de inimigos mudam a partir da próxima onda.</p>')+crtAjuste();
}
function pmVagas(){
  return [0,1,2,3].map(i=>{
    const p=players.find(q=>q.slot===i);
    if(!p)return '<div class="vaga" style="--pc:'+PEDRA_CSS[i]+'"><i>+</i><div><b>Jogador '+(i+1)+'</b><small>'+pmComoEntra()+'</small></div></div>';
    return '<button class="vaga on" data-a="escolha" style="'+pmCor(p)+'"><img alt="" src="'+palcoFoto('rosto',p.corpo||'',p.weapon.type,p.slot)+'"><div><b>Jogador '+(i+1)+(p.dead?' · caído':'')+'</b><small>'+pmControle(p)+'</small></div></button>';
  }).join('');
}
function pmPausa(){
  // Os dois do meio ficam à frente. A ordem na tela é 3, 1, 2, 4.
  const fila=players.length<3?players:[2,0,1,3].map(i=>players[i]).filter(Boolean),foco=players.find(p=>p.slot===pmEstado.foco)||players[0];
  return '<header><h1>Pausado</h1><p>Respire. A jornada espera.</p></header><aside class="esq">'+pmPoderes(foco)+
    '</aside><div class="palco n'+players.length+'">'+fila.map(p=>'<div class="her" style="'+pmCor(p)+'"><span data-3d="'+(players.length>1?'grupo':'corpo')+':'+p.slot+'"></span></div>').join('')+
    '</div><aside class="dir">'+(pmEstado.aba==='ajustes'?pmAjustes():pmLendarios(foco))+'</aside><footer>'+pmVagas()+'</footer><nav>'+
    crtBotaoPausa()+pmFio('continua','Continuar','class="ouro"')+pmFio('aba',pmEstado.aba==='ajustes'?'Lendários':'Ajustes')+pmFio('sai','Sair para o menu')+'</nav>';
}
// Na campanha também dá para recomeçar quando só o nível ficou guardado.
const pmTemNova=()=>X.inicio&&!!(X.retoma||acaNova&&(jornada.xp||Object.keys(jornada.voltas).length));
function pmEscolha(){
  const linha=(p,campo,rotulo,valor)=>'<div class="troca'+(pmEstado.campo[p.slot]===campo?' foco':'')+'">'+pmFio('passo','‹','data-s="'+p.slot+'" data-c="'+campo+'" data-d="-1" aria-label="'+rotulo+' anterior"')+
    '<div><small>'+rotulo+'</small><b>'+valor+'</b></div>'+pmFio('passo','›','data-s="'+p.slot+'" data-c="'+campo+'" data-d="1" aria-label="Próximo: '+rotulo+'"')+'</div>';
  const cartas=[0,1,2,3].map(i=>{
    const p=players.find(q=>q.slot===i);
    if(!p)return '<div class="cj livre" style="--pc:'+PEDRA_CSS[i]+'"><i>+</i><b>Jogador '+(i+1)+'</b><small>'+pmComoEntra()+' para entrar</small></div>';
    const manetes=Object.keys(padState),livre=manetes.some(k=>!players.some(q=>q.input===+k));
    const botao=i?pmFio('tira','Sair','data-s="'+i+'"'):p.input!=='kb'?pmFio('controle','Usar teclado'):manetes.length?pmFio('controle',livre?'Usar manete':'Só manetes'):'<small class="sem-manete">Para jogar com manete, aperte L1 nela</small>';
    return '<div class="cj" style="'+pmCor(p)+'"><div class="foto"><span data-3d="carta:'+i+'"></span><b class="q">Jogador '+(i+1)+' · '+pmControle(p)+'</b>'+botao+'</div>'+
      linha(p,0,'Personagem',pedraNomeCorpo(p))+linha(p,1,'Arma',ARSENAL[p.weapon.type].base.n)+'</div>';
  }).join('');
  const mini=(img,nome,p)=>'<div class="it" style="'+(p?pmCor(p):'')+'"><span><img alt="" src="'+img+'"></span>'+nome+'</div>';
  return '<header><h1>Escolha</h1><p>Qualquer personagem usa qualquer arma.</p></header><div class="esc">'+cartas+
    '</div><div class="fila" style="top:482px"><h3>Elenco</h3><div class="itens">'+pedraPersonagens().map(c=>mini(palcoFoto('rosto',c.id,'sword'),c.nome,players.find(p=>(p.corpo||'')===c.id))).join('')+
    '</div></div><div class="fila" style="top:592px"><h3>Armas</h3><div class="itens">'+pedraTypes.map(t=>mini(palcoFoto('arma','',t),ARSENAL[t].base.n,players.find(p=>p.weapon.type===t))).join('')+
    '</div></div><div class="pm-nivel"><h3>Dificuldade</h3>'+pmNiveis()+'<p class="d">'+pedraNivel().d+'</p></div><nav class="fim">'+
    (pmTemNova()?pmFio('nova',(players[0].input==='kb'?'':'Y · ')+(X.descarta?acaNova?'Confirmar: nível, loja e mapas do zero':'Confirmar e perder a anterior':acaNova?'Nova campanha':'Nova expedição')):'')+(X.inicio&&X.retoma?pmFio('continua','Continuar · '+pedraSalasDe(X.retoma)[X.retoma.sala]+', '+pedraVencidas(X.retoma)+(X.retoma.percorridas||pedraVencidas(X.retoma)>1?' salas vencidas':' sala vencida'),'class="ouro"'):
      pmFio('continua',X.inicio?'Começar':'Voltar','class="ouro"'))+'</nav>';
}
function pmPinta(){
  if(!pmEstado.tela)return;
  const caixa=$('#pm .pm-caixa'),antes=pmEstado.pintada===pmEstado.tela&&document.activeElement?.closest?.('#pm')?[...caixa.querySelectorAll('button,input')].indexOf(document.activeElement):-1;
  caixa.innerHTML=ACA_TELAS[pmEstado.tela]?ACA_TELAS[pmEstado.tela]():pmEstado.tela==='cartas'?crtPagina():pmEstado.tela==='escolha'?pmEscolha():pmPausa();
  palco.vistas=[...caixa.querySelectorAll('[data-3d]')];
  const alvos=caixa.querySelectorAll('button,input');
  (antes>=0&&alvos.length?alvos[Math.min(antes,alvos.length-1)]:caixa.querySelector('.inicial')||caixa.querySelector('nav .ouro')||caixa.querySelector('nav button'))?.focus({preventScroll:true});
  pmEstado.marca=pmMarca();pmEstado.pintada=pmEstado.tela;
}
// Muda quando alguém entra, sai ou conecta uma manete com o menu aberto.
const pmMarca=()=>players.map(p=>p.slot+':'+p.input).join()+'|'+Object.keys(padState).join();
function pedraMenuAbre(tela='pausa'){
  if(S.mode!=='play')return;
  palcoMonta();palcoFundo();
  S.mode='pause';mouseL=mouseR=false;for(const k in keys)keys[k]=false;kbQueue.length=0;
  pmEstado.tela=tela;pmEstado.pintada=null;pmEstado.aba='lendarios';pmEstado.foco=0;
  $('#pm').classList.remove('hide');$('#hud').classList.add('hide');pmPinta();
}
function pedraMenuFecha(){
  if(!pmEstado.tela)return;
  if(pmEstado.tela==='aca-conto')X.acaConta=null;
  if(pmEstado.tela==='aca-abertura'){jornada.abriu=1;jorSalva();}
  if(pmEstado.tela==='aca-fim'){jornada.fim=acaProntos().length;jorSalva();}
  if(pmEstado.tela==='escolha'){
    pedraLembra();
    if(!X.inicio){pmEstado.tela='pausa';pmPinta();return;}
    X.inicio=false;S.mode='play';if(X.retoma)pedraRetoma();else if(lutaDireta)({skarn:gelLutaSkarn,sekhet:desLutaSekhet,sylvara:flrLutaSylvara})[lutaDireta]();else{pedraEnter(0);jorComeco();}
  }
  S.mode='play';pmEstado.tela=null;palco.vistas=[];document.activeElement?.blur?.();
  $('#pm').classList.add('hide');$('#hud').classList.remove('hide');
}
function pmPasso(p,campo,d){
  if(!p)return;
  pmEstado.campo[p.slot]=campo;
  if(campo)pedraArma(p,d);
  else{const l=pedraPersonagens(),i=l.findIndex(c=>c.id===(p.corpo||''));pedraTrocaCorpo(p,l[(i+d+l.length)%l.length].id);pedraSom('interacao');}
}
function pmFaz(b){
  if(crtFaz(b)||acaFaz(b))return;
  const {a,v,s,c,d}=b.dataset,p=players.find(q=>q.slot===+s);
  if(a==='continua')return pedraMenuFecha();
  if(a==='sai')return toMenu();
  // Começar outra apaga a guardada, por isso pede dois toques.
  if(a==='nova'){if(X.descarta){X.retoma=null;if(acaNova)acaZera();return pedraMenuFecha();}X.descarta=true;}else X.descarta=false;
  if(a==='aba')pmEstado.aba=pmEstado.aba==='ajustes'?'lendarios':'ajustes';
  if(a==='nivel')pedraGuarda('nivel',v);
  if(a==='rapido')leveTroca();
  if(a==='escolha')pmEstado.tela='escolha';
  if(a==='controle')pedraTrocaControle();
  if(a==='tira'&&p)pedraSai(p);
  if(a==='passo')pmPasso(p,+c,+d);
  else pedraSom('interacao');
  pmPinta();
}
function pmSom(el){
  const k=el.dataset.som,v=+el.value;
  pedraGuarda(k,v);pedraVolumes();
  el.style.setProperty('--v',v*100+'%');el.nextElementSibling.textContent=pmPorcento(v);
}
// Vai ao botão mais próximo na direção pedida. Serve ao teclado e à manete.
function pmMove(dx,dy){
  const atual=document.activeElement,todos=[...document.querySelectorAll('#pm button,#pm input')];
  if(!todos.includes(atual)){todos[0]?.focus();return;}
  if(dx&&atual.dataset.som){atual.value=+atual.value+dx*.05;pmSom(atual);return;}
  const meio=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},[x,y]=meio(atual);
  let melhor=null,custo=Infinity;
  for(const e of todos){
    if(e===atual)continue;
    const [ex,ey]=meio(e),longe=(ex-x)*dx+(ey-y)*dy,lado=Math.abs((ex-x)*dy)+Math.abs((ey-y)*dx);
    if(longe>4&&longe+2.2*lado<custo){custo=longe+2.2*lado;melhor=e;}
  }
  melhor?.focus();
}
function pmVolta(){if(!(pmEstado.tela==='escolha'&&X.inicio))pedraMenuFecha();}
// Cada manete cuida da própria carta na escolha. Na pausa, qualquer uma navega.
function pedraMenuManetes(){
  if(!pmEstado.tela)return;
  if(pmEstado.tela==='cartas')return crtManetes();
  if(pmEstado.marca!==pmMarca())pmPinta();
  for(const k in padState){
    const st=padState[k],b=st.pressed,p=players.find(q=>q.input===+k);
    const dx=b.has(15)||st.flickNew===1?1:b.has(14)||st.flickNew===-1?-1:0,dy=b.has(13)||st.flickYNew===1?1:b.has(12)||st.flickYNew===-1?-1:0;
    if(!p){if(b.has(0)||b.has(9)){const n=pedraEntra(+k);if(n)pedraRelembra(n);b.clear();pmPinta();return;}continue;}
    if(b.has(9)){b.clear();pedraMenuFecha();return;}
    if(pmEstado.tela==='escolha'){
      if(dx){pmPasso(p,pmEstado.campo[p.slot],dx);pmPinta();return;}
      if(dy){pmEstado.campo[p.slot]^=1;pmPinta();return;}
      if(b.has(1)){b.clear();if(p.slot)pedraSai(p);else pmVolta();pmPinta();return;}
      if(b.has(0)&&!p.slot){b.clear();pedraMenuFecha();return;}
      if(b.has(3)&&!p.slot&&pmTemNova()){b.clear();pmFaz(document.querySelector('#pm [data-a=nova]'));return;}
      continue;
    }
    if(p.slot!==pmEstado.foco&&(dx||dy)){pmEstado.foco=p.slot;pmPinta();}
    if(dx||dy){pmMove(dx,dy);return;}
    if(b.has(1)||b.has(8)){b.clear();pmVolta();return;}
    if(b.has(0)){b.clear();const el=document.activeElement?.closest?.('#pm button');if(el)pmFaz(el);return;}
  }
}
$('#pm').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pmFaz(b);});
$('#pm').addEventListener('input',e=>{if(e.target.dataset.som)pmSom(e.target);});
$('#pm').addEventListener('change',e=>{if(e.target.dataset.som==='efeitos')pedraSom('interacao');});
addEventListener('keydown',e=>{
  if(!pmEstado.tela)return;
  const passo={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];
  e.stopImmediatePropagation();
  if(pmEstado.tela==='cartas')return crtTecla(e);
  if(passo){
    e.preventDefault();
    // Com dois no teclado, as setas são do segundo e o primeiro usa W A S D.
    const p=pmEstado.tela==='escolha'&&(players.find(q=>q.input==='kb2')||players.find(q=>q.input==='kb'));
    if(!p)return pmMove(...passo);
    if(passo[0])pmPasso(p,pmEstado.campo[p.slot],passo[0]);else pmEstado.campo[p.slot]^=1;
    return pmPinta();
  }
  if(e.repeat)return;
  const dois=players.some(q=>q.input==='kb2'),letra={KeyA:[0,-1],KeyD:[0,1],KeyW:[1,0],KeyS:[1,0]}[e.code],um=players.find(q=>q.input==='kb');
  if(pmEstado.tela==='escolha'&&dois&&letra&&um){if(letra[0])pmEstado.campo[um.slot]^=1;else pmPasso(um,pmEstado.campo[um.slot],letra[1]);return pmPinta();}
  if(e.code==='Period'&&!dois){const n=pedraEntra('kb2');if(n)pedraRelembra(n);return pmPinta();}
  if(e.code==='Enter'&&pmEstado.tela==='escolha'){e.preventDefault();return pedraMenuFecha();}
  if(['Escape','KeyP','Tab'].includes(e.code)){e.preventDefault();pmVolta();}
  if(e.code==='KeyM'){pedraMusicaAlterna();pmPinta();}
},true);
