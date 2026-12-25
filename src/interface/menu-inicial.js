/* ---------- a Prisão de Pedra Negra no menu inicial ---------- */
// Primeiro passo da união: o menu leva à expedição e ela volta para cá. Para desfazer, tire este arquivo de ordem.json e o botão #prisao da página.
{
  const salva=pedraLeSalvo(),n=salva&&pedraVencidas(salva);
  if(n)$('#prisao small').textContent='Continuar em '+pedraSalasDe(salva)[salva.sala]+' · '+n+(n>1?' salas vencidas':' sala vencida');
  $('#prisao').onclick=()=>location.assign(location.pathname+'?sala&expedicao');
  // Os Esgotos também abrem direto, sem passar pela prisão. A Geleira espera o ok do Léo.
  $('#prisao').insertAdjacentHTML('afterend','<button class="btn" id="esgotos"><b>Esgotos</b><small>Seis salas até a Vexa</small></button>');
  $('#esgotos').onclick=()=>location.assign(location.pathname+'?sala&expedicao&esgotos');
  if(emTeste){
    const aca=pedraLeSalvo(ACA_SALVO),em=aca&&acaMapaDe(aca.regiao);
    $('#prisao').insertAdjacentHTML('beforebegin','<button class="btn" id="acampamento"><b>Acampamento</b><small>'+(em?'Continuar em '+em.curto:aca?'Continuar no acampamento':'Em teste · a ferreira, o treino e a escolha do mapa')+'</small></button>');
    $('#acampamento').onclick=()=>location.assign(location.pathname+'?sala&expedicao&acampamento');
    $('#prisao small').insertAdjacentText('beforeend',' · sete inimigos novos em teste');
    $('#esgotos').insertAdjacentHTML('afterend','<button class="btn" id="geleira"><b>Geleira</b><small>Em teste · seis salas e o chefe Skarn</small></button>');
    $('#geleira').onclick=()=>location.assign(location.pathname+'?sala&expedicao&geleira');
    $('#geleira').insertAdjacentHTML('afterend','<button class="btn" id="skarn"><b>Skarn</b><small>Em teste · direto na luta com o chefe</small></button>');
    $('#skarn').onclick=()=>location.assign(location.pathname+'?sala&expedicao&geleira&skarn');
    $('#skarn').insertAdjacentHTML('afterend','<button class="btn" id="deserto"><b>Templo no Deserto</b><small>Em teste · seis salas e o chefe Sekhet</small></button>');
    $('#deserto').onclick=()=>location.assign(location.pathname+'?sala&expedicao&deserto');
    $('#deserto').insertAdjacentHTML('afterend','<button class="btn" id="sekhet"><b>Sekhet</b><small>Em teste · direto na luta com o chefe</small></button>');
    $('#sekhet').onclick=()=>location.assign(location.pathname+'?sala&expedicao&deserto&sekhet');
  }
}
// Quem volta pela seta do navegador encontra a página congelada, com o texto antigo.
if(!salaTeste)addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
