/* ---------- tela de cartas ---------- */
// Usa a mesma janela da pausa. Cada jogador tem a sua coluna e todos escolhem ao mesmo tempo.
const crtVagas={},crtTela={t:0,aviso:0};
// Imagens das cartas do personagem, de assets/icones/carta-<nome>.webp. A que faltar usa o símbolo provisório.
const CARTAS_ICONES=__CARTAS_ICONES__;
const CARTAS_SIMBOLO={
  rastro:'<path d="M50 12c4 16 22 22 22 44a22 22 0 0 1-44 0c0-12 7-17 10-27 5 5 7 9 7 14 5-8 7-18 5-31z"/><path d="M14 90h72" stroke-width="6"/>',
  dupla:'<path d="M18 26l26 24-26 24M50 26l26 24-26 24" fill="none" stroke-width="11"/>',
  empurra:'<circle cx="50" cy="50" r="11"/><path d="M50 27V9M50 73v18M27 50H9M73 50h18M34 34L21 21M66 34l13-13M34 66L21 79M66 66l13 13" stroke-width="8"/>',
  escudo:'<path d="M50 10l32 11v25c0 22-14 36-32 44-18-8-32-22-32-44V21z" fill="none" stroke-width="7"/><path d="M50 30v40M33 40l34 20M67 40L33 60" stroke-width="6"/>',
  colhe:'<path d="M50 84C20 62 14 46 20 33c6-12 23-12 30 2 7-14 24-14 30-2 6 13 0 29-30 51z"/><path d="M50 41v24M38 53h24" stroke="#16254a" stroke-width="7"/>',
  levanta:'<path d="M50 88V34M28 54l22-24 22 24" fill="none" stroke-width="11"/><path d="M26 14l8 9M50 7v12M74 14l-8 9" stroke-width="6"/>',
  vida:'<path d="M50 86C19 63 12 46 19 32c7-13 24-12 31 2 7-14 24-15 31-2 7 14 0 31-31 54z"/>',
  golpe:'<path d="M74 10l14 4-3 15-40 40-13-13zM26 56l18 18M34 66L16 84" stroke-width="7"/>'
};
function crtImagem(c){
  const {tipo,id}=crtParte(c);
  const foto=id<0?CARTAS_ICONES[tipo]:pedraIcones[id];
  return foto?'<img alt="" src="'+foto+'">':'<span class="simb"><svg viewBox="0 0 100 100">'+CARTAS_SIMBOLO[tipo]+'</svg></span>';
}
const crtVaga=p=>crtVagas[p.slot]||=(crtVagas[p.slot]={i:0,pronto:false,tomou:null});
const crtFila=p=>crtOferta(p).concat(crtFaltam(p)>1?['tudo']:[],['depois']);
function crtAbre(){
  if(!jorLigada()||S.mode!=='play'||!players.some(crtFaltam))return;
  for(const k in crtVagas)delete crtVagas[k];
  // Quem estava batendo no botão não escolhe sem querer: meio segundo de espera.
  crtTela.trava=performance.now()+650;
  pedraMenuAbre('cartas');pedraSom('lendario');
}
function crtAcaba(){
  if(!players.every(p=>crtVaga(p).pronto||!crtFaltam(p)))return pmPinta();
  pedraMenuFecha();
}
function crtMove(p,d){const v=crtVaga(p),n=crtFila(p).length;if(v.pronto||!crtFaltam(p))return;v.i=(v.i+d+n)%n;pedraSom('interacao');pmPinta();}
function crtPega(p,i=crtVaga(p).i){
  const v=crtVaga(p);if(performance.now()<crtTela.trava||v.pronto||!crtFaltam(p))return;
  const c=crtFila(p)[i];if(!c)return;
  if(c==='depois')v.pronto=true;
  else if(c==='tudo')while(crtFaltam(p)){const o=crtOferta(p);if(!o.length)break;v.tomou=o.find(crtMuda)||o[0];crtGanha(p,v.tomou);}
  else{crtGanha(p,c);v.tomou=c;}
  if(!crtOferta(p).length)v.pronto=true;
  v.i=0;pedraSom('interacao');crtAcaba();
}
function crtPagina(){
  const n=players.length,[nivel]=jorConta(),dica=p=>p.input==='kb'?(players.some(q=>q.input==='kb2')?'A, D e Espaço':'Setas e Enter, ou mouse'):p.input==='kb2'?'Setas e Enter':'Direcional e A';
  return '<header><h1>Nível '+nivel+'</h1><p>'+(n>1?'Cada um escolhe uma carta.':'Escolha uma carta.')+'</p></header><div class="crt n'+n+'">'+players.map(p=>{
    const v=crtVaga(p),falta=crtFaltam(p),fila=crtFila(p),cab='<div class="dono"><img alt="" src="'+palcoFoto('rosto',p.corpo||'',p.weapon.type,p.slot)+'"><div><b>'+(n>1?'Jogador '+(p.slot+1)+' · ':'')+pedraNomeCorpo(p).replace(' · em teste','')+'</b><small>'+
      (falta>1?'Faltam '+falta+' · ':'')+dica(p)+'</small></div></div>';
    if(v.pronto||!falta)return '<section class="feito" style="'+pmCor(p)+'">'+cab+'<div class="ok">'+(v.tomou&&!falta?crtCarta(v.tomou,'tomada',p):'')+'<b>'+(falta?'Fica para depois':'Pronto')+'</b><small>'+(falta?'As cartas esperam na pausa.':n>1?'Esperando o grupo.':'')+'</small></div></section>';
    return '<section style="'+pmCor(p)+'">'+cab+'<div class="tres">'+fila.map((c,i)=>c==='tudo'||c==='depois'?'':'<button data-a="carta" data-s="'+p.slot+'" data-c="'+i+'" class="carta'+(v.i===i?' foco':'')+(crtMuda(c)?' muda':'')+'">'+crtMiolo(c,p)+'</button>').join('')+
      '</div><div class="fim">'+fila.map((c,i)=>c==='tudo'||c==='depois'?'<button data-a="carta" data-s="'+p.slot+'" data-c="'+i+'" class="'+(v.i===i?'foco':'')+'">'+(c==='tudo'?'Escolher por mim':'Depois')+'</button>':'').join('')+'</div></section>';
  }).join('')+'</div>'+(n<4?'<p class="entra">'+pmComoEntra()+' para entrar</p>':'');
}
// Carta de poder de outra arma diz de qual arma é.
const crtMiolo=(c,p)=>{const {id}=crtParte(c),t=id<0?'':crtArma(id);
  return '<i class="foto">'+crtImagem(c)+'</i><span>'+(t&&t!==p.weapon.type?'<em>'+ARSENAL[t].base.n+'</em>':'')+'<b>'+crtNome(c)+'</b><small>'+crtFrase(c)+'</small></span>';};
const crtCarta=(c,classe,p)=>'<div class="carta '+classe+'">'+crtMiolo(c,p)+'</div>';
function crtManetes(){
  if(pmEstado.marca!==pmMarca()){pmPinta();}
  for(const k in padState){
    const st=padState[k],b=st.pressed,p=players.find(q=>q.input===+k);
    if(!p){if(b.has(0)||b.has(9)){const n=pedraEntra(+k);if(n)pedraRelembra(n);b.clear();return pmPinta();}continue;}
    const d=b.has(15)||b.has(13)||st.flickNew===1||st.flickYNew===1?1:b.has(14)||b.has(12)||st.flickNew===-1||st.flickYNew===-1?-1:0;
    if(d)crtMove(p,d);
    if(b.has(0)){b.clear();crtPega(p);}
    if(pmEstado.tela!=='cartas')return;
  }
}
// Com um só no teclado, setas, W A S D, Espaço e Enter são dele. Com dois, as setas e o Enter são do segundo.
function crtTecla(e){
  const c=e.code,um=players.find(q=>q.input==='kb'),dois=players.find(q=>q.input==='kb2');
  const seta={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[c],letra={KeyA:-1,KeyW:-1,KeyD:1,KeyS:1}[c];
  if(seta||letra||c==='Space'||c==='Enter'||c==='NumpadEnter')e.preventDefault();
  if(seta&&(dois||um))return crtMove(dois||um,seta);
  if(letra&&um)return crtMove(um,letra);
  if(e.repeat)return;
  if(c==='Space'&&um)return crtPega(um);
  if((c==='Enter'||c==='NumpadEnter')&&(dois||um))return crtPega(dois||um);
  if(c==='Period'&&!dois){const n=pedraEntra('kb2');if(n)pedraRelembra(n);return pmPinta();}
  // Esc guarda para depois a escolha de todo mundo. Serve também se uma manete sumir.
  if(c==='Escape'||c==='KeyP'){for(const p of players)crtVaga(p).pronto=true;crtAcaba();}
}

/* ---------- pausa e canto da tela ---------- */
const crtBotaoPausa=()=>{const n=jorLigada()?players.reduce((s,p)=>s+crtFaltam(p),0):0;return n?pmFio('cartas','Escolher cartas · '+n,'class="ouro"'):'';};
// O que o jogador já escolheu para cada poder, em palavras curtas.
const CARTAS_CURTO={eco:'repete',atras:'vai para trás',gelo:'deixa lento',volta:'volta ao derrotar',forte:'mais forte',cedo:'pronto antes'};
const crtSelos=(p,id)=>{const s=crtDe(p).map(crtParte).filter(c=>c.id===id&&CARTAS_CURTO[c.tipo]).map(c=>CARTAS_CURTO[c.tipo]);return s.length?'<em class="selo">'+s.join(' · ')+'</em>':'';};
function crtPessoaisPausa(p){
  const t=[...new Set(crtDe(p).filter(c=>c in CARTAS_PESSOAIS))];
  return t.length?'<div class="pess">'+t.map(c=>'<i class="foto" title="'+crtNome(c)+': '+crtFrase(c)+'">'+crtImagem(c)+'</i>').join('')+'</div>':'';
}
const crtAjuste=()=>emTeste?'<h3>Em teste</h3><div class="dif junto">'+pmFio('rapido','Modo rápido: '+(leveLigado()?'ligado':'desligado'),'class="'+(leveLigado()?'ouro':'')+'"')+
  (jorLigada()?pmFio('dois','Começar com dois poderes: '+(crtDois()?'ligado':'desligado'),'class="'+(crtDois()?'ouro':'')+'"'):'')+'</div>':'';
function crtNivelHUD(){
  if(!jorLigada())return '';
  const [n,tem,custo]=jorConta(),falta=players.some(crtFaltam);
  return '<div class="jor-n"><b>Nível '+n+'</b><i><u style="width:'+(n<JORNADA_TETO?Math.round(100*tem/custo):100)+'%"></u></i>'+(falta?'<small>Há cartas na pausa</small>':'')+'</div>';
}
// Devolve true quando o botão era da jornada.
function crtFaz(b){
  const {a,s,c}=b.dataset;
  if(a==='carta'){const p=players.find(q=>q.slot===+s);if(p)crtPega(p,+c);return true;}
  if(a==='cartas'){pedraMenuFecha();crtAbre();return true;}
  if(a==='dois'){
    pedraGuarda('doisPoderes',!pedraAjustes.doisPoderes);for(const p of players)p.pd.page.fill(0);
    hudMarca='';pedraSom('interacao');pmPinta();return true;
  }
  return false;
}
