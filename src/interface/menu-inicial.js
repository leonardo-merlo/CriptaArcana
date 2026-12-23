/* ---------- a Prisão de Pedra Negra no menu inicial ---------- */
// Primeiro passo da união: o menu leva à expedição e ela volta para cá. Para desfazer, tire este arquivo de ordem.json e o botão #prisao da página.
{
  const salva=pedraLeSalvo(),n=salva?.cleared.length;
  if(n)$('#prisao small').textContent='Continuar em '+pedraRooms[salva.sala]+' · '+n+(n>1?' salas vencidas':' sala vencida');
  $('#prisao').onclick=()=>location.assign(location.pathname+'?sala&expedicao');
}
// Quem volta pela seta do navegador encontra a página congelada, com o texto antigo.
if(!salaTeste)addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
