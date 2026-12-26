// O que muda nos arquivos do jogo para ligar a arena. [arquivo, [de, para, vezes]...]
export const NOVOS=[['mapas/arena.js','combate/acampamento-efeitos.js']];
export const LIGACOES=[
  ['mapas/acampamento.js',
    ['const acaFoco=c=>acampamento?','const acaFoco=c=>acampamento&&!X?.arena?'],
    ['acaZoom=()=>acampamento?.8:1','acaZoom=()=>acampamento&&!X?.arena?.8:1'],
    ["const acaMapaHUD=()=>'<b>","const acaMapaHUD=()=>X.arena?arnHUD():'<b>"]],
  ['interface/hud-pedra.js',["p.dead?'Caído · fiquem perto'","p.dead?X.arena?'Caiu · volta já':'Caído · fiquem perto'"]]
];
