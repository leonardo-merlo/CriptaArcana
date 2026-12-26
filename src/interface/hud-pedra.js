/* ---------- canto esquerdo da expedição ---------- */
// Um painel por jogador. A estrutura só é refeita quando o grupo, a arma ou os poderes mudam.
let hudMarca='',hudPecas=[],hudPasso=0;
// O ícone cinza da recarga sai pronto daqui. Com o filtro no estilo, o navegador refazia o cinza a cada repintura.
const hudCinza=new Map();
function hudApaga(img,id){
  if(!hudCinza.has(id))hudCinza.set(id,(async()=>{
    const f=new Image();f.src=pedraIcones[id];await f.decode();
    const c=document.createElement('canvas');c.width=f.naturalWidth;c.height=f.naturalHeight;
    const g=c.getContext('2d');g.filter='grayscale(1) brightness(.38)';g.drawImage(f,0,0);
    const pronto=new Image();pronto.src=c.toDataURL();await pronto.decode();return pronto.src;
  })());
  hudCinza.get(id).then(async src=>{img.src=src;await img.decode();img.style.filter='none';}).catch(()=>{});
}
function hudMonta(){
  const quatro=players.length>1;
  $('#pedraBar').className=quatro?'quatro':'';
  $('#pedraBar').innerHTML=players.map(p=>{
    const teclas=pmTeclas(p);
    return '<div class="hj'+(quatro?' peq':'')+'" style="--pc:'+p.css+'"><div class="face"><img alt="Jogador '+(p.slot+1)+'" src="'+palcoFoto('rosto',p.corpo||'',p.weapon.type,p.slot)+'"></div><div class="meio"><div class="pods">'+
      pedraSlots.map((k,j)=>{const id=pedraIndex(p,k);return '<div class="pod" title="'+pedraNames[id]+'"><img alt="'+pedraNames[id]+'" src="'+pedraIcones[id]+'"><img alt="" class="cheio" src="'+pedraIcones[id]+'"><kbd>'+teclas[j]+'</kbd></div>';}).join('')+
      '</div><div class="b vida"><i></i><span></span></div><div class="b folego"><i></i></div>'+(p.weapon.type==='cajado'?'<div class="b mana"><i></i></div>':'')+'</div></div>';
  }).join('');
  hudPecas=[...$('#pedraBar').children].map(el=>({el,pods:[...el.querySelectorAll('.pod')],vida:el.querySelector('.vida i'),texto:el.querySelector('.vida span'),
    folego:el.querySelector('.folego i'),mana:el.querySelector('.mana i'),visto:{}}));
  if(emTeste)hudPecas.forEach((h,n)=>h.pods.forEach((pod,j)=>hudApaga(pod.firstElementChild,pedraIndex(players[n],pedraSlots[j]))));
}
function pedraHUD(){
  const i=X.room,write=(id,s)=>{const el=$(id);if(el.lastMarkup!==s){el.lastMarkup=s;el.innerHTML=s;}};
  const marca=players.map(p=>[p.slot,p.input,p.corpo,p.weapon.type,p.pd.page.join('')].join()).join('|');
  if(marca!==hudMarca){hudMonta();hudMarca=marca;}
  // A recarga enche em passos de um décimo de segundo, todas juntas. Repintar os ícones em todo quadro custava quase tanto quanto desenhar a cena.
  const passo=Math.floor(S.clock*10),anda=!emTeste||passo!==hudPasso;hudPasso=passo;
  players.forEach((p,n)=>{
    const h=hudPecas[n],poe=(k,v,faz)=>{if(h.visto[k]!==v){h.visto[k]=v;faz(v);}};
    const largura=(k,el,v)=>poe(k,Math.round(clamp(v,0,100)*2)/2,x=>{el.style.width=x+'%';});
    largura('vida',h.vida,100*p.hp/p.maxHp);largura('folego',h.folego,p.energy);if(h.mana)largura('mana',h.mana,p.mana);
    poe('texto',p.dead?X.arena?'Caiu · volta já':'Caído · fiquem perto':Math.ceil(Math.max(0,p.hp))+' / '+Math.round(p.maxHp)+(p.barrier>0?'  +'+Math.ceil(p.barrier):''),x=>{h.texto.textContent=x;});
    poe('caido',p.dead,x=>h.el.classList.toggle('caido',x));
    poe('fraco',!p.dead&&p.hp<p.maxHp*.3,x=>h.el.classList.toggle('fraco',x));
    pedraSlots.forEach((k,j)=>{
      const id=pedraIndex(p,k),falta=p.pd.ready[id]-S.time,pod=h.pods[j];
      poe('espera'+j,falta>0,x=>pod.classList.toggle('espera',x));
      if(falta>0&&anda)poe('p'+j,Math.round(100*(1-falta/crtRecarga(p,id))),x=>pod.style.setProperty('--p',x+'%'));
      poe('fechado'+j,crtFechado(p,id),x=>pod.classList.toggle('fechado',x));
      poe('seco'+j,id>=10&&id<15&&p.mana<arcaneCost[id-10],x=>pod.classList.toggle('seco',x));
    });
  });
  const a=pedraActions(),b=X.boss,manete=pedraTemManete(),vez=Math.min(X.escolha||0,a.length-1);
  if(b&&!b.dead){
    $('#bossbox').classList.remove('hide');
    $('#bossname').textContent=b.T.nome||'Carcereiro';
    $('#bosshp').style.width=Math.max(0,b.hp/b.maxHp*100)+'%';
  }else $('#bossbox').classList.add('hide');
  write('#pedraRoute','<b>'+(acampamento?'':(i+1)+' · ')+pedraRooms[i]+'</b><span>'+(a.length?a.map((v,j)=>(j&&'TGH'.includes(a[j-1].key)&&!'TGH'.includes(v.key)?'<br>':'')+'<em class="'+(manete&&j===vez?'vez':'')+'">'+v.key+' · '+v.label+'</em>').join('　')+(manete?'<small>▼ escolhe · Y confirma</small>':''):
    pedraObjetivo()||(X.cleared.has(i)?CT.ligado?portasDaSala().some(q=>q.liga)?'O caminho está aberto':'Atravesse a porta iluminada':'Atravesse uma porta iluminada':(i===9||esgotos)&&b?(b.T.nome||'Carcereiro')+'　'+['','I','II','III'][b.phase]:'Onda '+Math.min(X.ondas[i].length,X.wave||1)+' de '+X.ondas[i].length))+'</span>');
  portasHUD();
  write('#pedraMap',esgotos?esgMapa():'<b>Pedra Negra</b> '+S.rooms+' de 10'+pedraMini()+'<span>Ouro '+S.gold+(X.selos.size?' · Selos '+X.selos.size+' de '+pedraSelos:'')+(X.key?' · Chave da arena':'')+'</span>'+
    '<small>'+[...X.relics].map(k=>pedraRelics[k]).join('<br>')+'</small>'+crtNivelHUD());
}
