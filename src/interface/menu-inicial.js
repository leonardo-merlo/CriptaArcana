/* ---------- a Prisão de Pedra Negra no menu inicial ---------- */
// Primeiro passo da união: o menu leva à expedição e ela volta para cá. Para desfazer, tire este arquivo de ordem.json e o botão #prisao da página.
{
  const salva=pedraLeSalvo(),n=salva&&pedraVencidas(salva);
  if(n)$('#prisao small').textContent='Continuar em '+pedraSalasDe(salva)[salva.sala]+' · '+n+(n>1?' salas vencidas':' sala vencida');
  $('#prisao').onclick=()=>location.assign(location.pathname+'?sala&expedicao');
  // No testar.html os Esgotos também abrem direto, sem passar pela prisão.
  if(emTeste){
    $('#prisao').insertAdjacentHTML('afterend','<button class="btn" id="esgotos"><b>Esgotos</b><small>Em teste · seis salas até a Vexa</small></button>');
    $('#esgotos').insertAdjacentHTML('afterend','<button class="btn" id="geleira"><b>Geleira</b><small>Em teste · seis salas, ainda sem o chefe</small></button>');
    $('#geleira').onclick=()=>location.assign(location.pathname+'?sala&expedicao&geleira');
    $('#esgotos').onclick=()=>location.assign(location.pathname+'?sala&expedicao&esgotos');
  }
}
// Quem volta pela seta do navegador encontra a página congelada, com o texto antigo.
if(!salaTeste)addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
