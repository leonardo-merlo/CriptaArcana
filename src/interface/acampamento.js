/* ---------- telas do acampamento: ferreira, mesa do mapa e volta ---------- */
// Usam a caixa da pausa, com a mesma navegação: mouse, setas e Enter, ou direcional e A na manete.
// Desenhos provisórios: a interface ainda não tem imagem aprovada.
const ACA_SIMBOLO={
  fio:'<path d="M74 10l14 4-3 15-40 40-13-13zM26 56l18 18M34 66L16 84" stroke-width="7"/>',
  couraca:'<path d="M28 14l22 8 22-8 14 18-10 12v28L50 88 24 72V44L14 32z" fill="none" stroke-width="7"/><path d="M50 24v60M26 52h48" stroke-width="5"/>',
  luvas:'<path d="M30 88V56L20 40l8-6 10 12V16h10v24h4V12h10v28h4V18h10v40L64 74v14z" fill="none" stroke-width="6"/>'
};
function acaAbre(tela){if(S.mode==='play'){for(const p of players)p.shielding=false;pedraMenuAbre(tela);}}
const acaTopo=(t,s)=>'<i class="aca-fundo"></i><header><h1>'+t+'</h1><p>'+s+'</p></header>',acaOuro=()=>'<div class="aca-ouro">Ouro <b>'+S.gold+'</b></div>';
function acaPaginaLoja(){
  return acaTopo('Ferreira','Cada melhoria vale para o grupo inteiro.')+acaOuro()+'<div class="aca-loja">'+ACA_LOJA.map(l=>{
    const n=acaNivel(l.id),preco=ACA_PRECO[n],fim=preco===undefined,pode=!fim&&S.gold>=preco;
    return '<section><i class="foto"><svg viewBox="0 0 100 100">'+ACA_SIMBOLO[l.id]+'</svg></i><h2>'+l.nome+'</h2><div class="pinos">'+ACA_PRECO.map((_,i)=>'<u class="'+(i<n?'on':'')+'"></u>').join('')+'</div><p>'+(n?l.faz(n):l.sem)+'</p><p class="vem">'+(fim?'Não dá para melhorar mais':'Passa para: '+l.faz(n+1))+'</p>'+
      pmFio('aca-compra',fim?'Completa':pode?'Comprar · '+preco+' ouro':'Faltam '+(preco-S.gold)+' de ouro','data-v="'+l.id+'" class="'+(pode?'ouro inicial':'seco')+'"')+'</section>';
  }).join('')+'</div>'+acaPremios()+'<nav>'+pmFio('continua','Voltar')+'</nav>';
}
function acaPremios(){
  const L=ACA_MAPAS.filter(m=>acaVenceu(m.id)&&m.premio);
  return '<div class="aca-premios"><h3>Prêmios do grupo</h3>'+(L.length?L.map(m=>'<span><b>'+m.premio+'</b>'+m.ganho+'</span>').join(''):'<p>Cada mapa vencido deixa um prêmio aqui.</p>')+'</div>';
}
// O mapa repete o desenho da mesa de pedra: cada lugar no ponto em que está esculpido.
function acaPaginaMapa(){
  const alvo=acaDestino(),em=m=>[640+m.lugar[0]*330,340+m.lugar[1]*146],linha=ACA_MAPAS.flatMap(m=>m.depois.filter(d=>m.id!=='cume').map(d=>[em(acaMapaDe(d)),em(m)]));
  return acaTopo('Para onde vamos?',acaFalta()?'Vençam os cinco mapas. A Lava e o Cume chegam depois.':'Todos vencidos. Voltem a qualquer um quando quiserem.')+
    '<svg class="aca-mar" viewBox="0 0 1280 720"><ellipse cx="640" cy="342" rx="560" ry="238"/><ellipse class="dentro" cx="640" cy="342" rx="538" ry="220"/>'+linha.map(([a,b])=>'<path d="M'+a+'Q'+((a[0]+b[0])/2+(b[1]<240&&b[0]>640?120:0))+' '+((a[1]+b[1])/2-26)+' '+b+'"/>').join('')+'</svg><div class="aca-lugares">'+ACA_MAPAS.map(m=>{
      const [x,y]=em(m),aberto=acaAberto(m),venceu=acaVenceu(m.id),falta=m.depois.filter(d=>!acaVenceu(d));
      const nota=!acaExiste(m)?'Em breve':venceu?'Vencido':aberto?'Aberto':m.id==='cume'?'Faltam '+falta.length+' chamas':'Vença antes: '+falta.map(d=>acaMapaDe(d).curto).join(', ');
      return '<button data-a="aca-vai" data-v="'+m.id+'" style="left:'+x+'px;top:'+y+'px;--c:#'+(m.chama||0xe8dcc4).toString(16).padStart(6,'0')+'" class="lugar'+(aberto?'':' fechado')+(venceu?' venceu':'')+(m===alvo?' escolhido inicial':'')+'"><b>'+m.curto+'</b><small>'+nota+'</small></button>';
    }).join('')+'</div><div class="aca-alvo"><b>'+alvo.nome+'</b><span>'+(acaVenceu(alvo.id)?'Vencer de novo dá '+ACA_OURO.repete+' de ouro.':'Prêmio: '+ACA_OURO.primeira+' de ouro e '+alvo.premio+'. '+alvo.ganho+'.')+'</span></div><nav>'+pmFio('continua','Pronto','class="ouro"')+'</nav>'+
    (acaProva?'<div class="aca-prova"><small>Só nesta página de teste. Simular a vitória em:</small>'+ACA_MAPAS.filter(acaExiste).map(m=>pmFio('aca-finge',m.curto,'data-v="'+m.id+'"')).join('')+'</div>':'');
}
function acaPaginaConto(){
  const v=X.acaConta,m=acaMapaDe(v.id);
  return acaTopo(m.nome,v.primeira?'Mapa vencido':'Vencido outra vez')+'<div class="aca-conto">'+(v.primeira?'<blockquote><cite>A ferreira</cite>'+m.conto.map(t=>'<p>'+t+'</p>').join('')+'</blockquote>':'<blockquote><cite>A ferreira</cite><p>De volta inteiros. Sentem perto do fogo.</p></blockquote>')+
    '<div class="ganhos"><span><b>+'+v.ouro+' de ouro</b>Gaste na forja</span>'+(v.primeira?'<span><b>'+m.premio+'</b>'+m.ganho+', para o grupo inteiro</span>'+(m.chama?'<span style="--c:#'+m.chama.toString(16).padStart(6,'0')+'" class="chama"><b>Uma chama voltou</b>Ela arde ao lado da mesa</span>':''):'')+'</div></div><nav>'+pmFio('continua','Continuar','class="ouro"')+'</nav>';
}
// Abertura curta. Qualquer botão de confirmar ou voltar pula.
function acaPaginaAbertura(){
  return acaTopo('A última fogueira','Começo da campanha')+'<div class="aca-conto"><blockquote><p>A noite chegou e não foi mais embora. As chamas que seguravam a escuridão foram roubadas, e cada uma ganhou um guardião.</p><p>Sobrou esta fogueira, no alto do morro. É dela que vocês partem, e é para ela que trazem cada chama de volta.</p><p>A primeira está na prisão de Pedra Negra, nas mãos do Carcereiro.</p></blockquote>'+
    '<div class="ganhos"><span><b>A ferreira</b>Troca ouro por melhorias para o grupo</span><span><b>A mesa de pedra</b>Mostra para onde ir</span><span><b>A escada ao norte</b>Leva ao mapa escolhido</span></div></div><nav>'+pmFio('continua','Começar','class="ouro"')+'</nav>';
}
// Fim provisório, enquanto a Lava e o Cume não existem.
function acaPaginaFim(){
  return acaTopo('Cinco chamas acesas','Fim desta parte da história')+'<div class="aca-conto"><blockquote><cite>A ferreira</cite><p>Cinco chamas ardem de novo em volta da mesa. Quando chegaram, isto aqui era só cinza.</p><p>Falta uma, nas Cavernas de Lava, e a estrada até lá segue fechada. Descansem. Quando ela abrir, eu chamo vocês.</p></blockquote>'+
    '<div class="ganhos"><span><b>'+acaProntos().length+' mapas vencidos</b>Todos continuam abertos</span><span><b>Nível '+jorNivel()+'</b>O do grupo</span><span><b>'+fmtTime(S.time)+'</b>De jornada, com '+S.kills+' inimigos derrotados</span></div></div><nav>'+pmFio('continua','Continuar no acampamento','class="ouro"')+'</nav>';
}
/* ---------- a chama ganha do chefe ---------- */
// Começa quando o título da vitória some, e as cartas do nível esperam a vez.
const ACA_CHAMA_T={espera:1.7,dura:4.2};
function acaChamaTick(dt){
  let el=$('#acaChama');const c=X.chama;
  if(!c){if(el&&!el.hidden)el.hidden=true;return;}
  if(X.passa||acampamento){X.chama=null;return;}
  const antes=c.t;c.t+=dt;
  if(X.jorSobe>0)X.jorSobe=Math.max(X.jorSobe,ACA_CHAMA_T.espera+ACA_CHAMA_T.dura-c.t+.4);
  if(antes<ACA_CHAMA_T.espera&&c.t>=ACA_CHAMA_T.espera){
    const m=acaMapaDe(c.id);
    if(!el){$('#hud').insertAdjacentHTML('beforeend','<div id="acaChama" hidden></div>');el=$('#acaChama');}
    el.style.setProperty('--c','#'+m.chama.toString(16).padStart(6,'0'));
    el.innerHTML='<i></i><b>Chama '+m.da+'</b><span>'+(c.nova?'Uma chama voltou · '+acaChamas()+' de '+acaProntos().length:'Ela já arde no acampamento')+'</span>';
    el.hidden=true;void el.offsetWidth;el.hidden=false;pedraSom('lendario');
    for(const p of pedraVivos()){ringFx(p.pos.x,p.pos.z,m.chama,2.6,.8);emit(p.pos.x,1,p.pos.z,m.chama,26,{speed:2.6,up:4,life:1.1,size:.4,grav:-1.5});}
  }
  if(c.t>ACA_CHAMA_T.espera+ACA_CHAMA_T.dura)X.chama=null;
}
const ACA_TELAS={'aca-loja':acaPaginaLoja,'aca-mapa':acaPaginaMapa,'aca-conto':acaPaginaConto,'aca-fim':acaPaginaFim,'aca-abertura':acaPaginaAbertura};
// Devolve true quando o botão era do acampamento.
function acaFaz(b){
  const {a,v}=b.dataset;
  if(a==='aca-compra'){
    if(acaCompra(v)){acaLigaBonus();pedraSom('moeda');pedraSom('machado-impacto',{x:ACA_BIGORNA.x,z:ACA_BIGORNA.z,vol:.4});}else pedraSom('interacao');
    pmPinta();return true;
  }
  if(a==='aca-vai'){
    const m=acaMapaDe(v);pedraSom('interacao');if(acaAberto(m)){X.acaDestino=v;pmEstado.pintada=null;}pmPinta();return true;
  }
  if(a==='aca-finge'&&acaProva){
    const m=acaMapaDe(v),L=jornada.vencidas[v]||=[];if(!L.includes(m.fim))L.push(m.fim);
    pedraMenuFecha();acaVolta(v);return true;
  }
  return false;
}
