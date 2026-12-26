// Espada, escudo, adagas, cajado e grimório esculpidos no Blender. Golpes, alcance e tempos não mudam.
// Só na página de teste. O jogo principal continua com as formas feitas por código.
const armasTres=emTeste&&expedicao?await loadPreviewModel('__ARMAS_TRES__'):null;
function armaTres(nome){
  return armasTres&&(armasTres.getObjectByName(nome)||armasTres.getObjectByName(nome+'_luz'))?.geometry;
}
// A espada vem junto do corpo da Dara: aqui só a forma é trocada.
if(armasTres)travelerModel.getObjectByName('travelBlade').geometry=armaTres('espada');
