// Sons gravados, embutidos no HTML pelo build a partir de assets/sons. Hoje só a voz do Skarn, feita da gravação real de um tigre.
// Origem e licença: docs/fichas/geleira.md. k.fita(nome) toca a gravação dentro de uma receita, como qualquer outro som.
const pedraFitas={};
const pedraFitasProntas=(async()=>{
  const ctx=new OfflineAudioContext(1,1,44100);
  // Os bytes saem do próprio arquivo, sem pedido de rede: funciona com o jogo aberto por file:///.
  await Promise.all(Object.entries(__GRAVACOES__).map(async([nome,lista])=>{
    try{pedraFitas[nome]=await Promise.all(lista.map(b=>ctx.decodeAudioData(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer)));}
    catch(e){console.warn('Gravação indisponível',nome,e);}
  }));
})().catch(e=>console.warn('Gravações indisponíveis',e));
