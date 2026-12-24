/* ---------- ajustes da expedição ---------- */
// Guardados à parte: a campanha tem salvamento e dificuldade próprios.
const PEDRA_AJUSTES='cripta-arcana-pedra';
const pedraAjustes=Object.assign({nivel:'normal',musica:.7,ambiente:.8,efeitos:.9},
  (()=>{try{return JSON.parse(localStorage.getItem(PEDRA_AJUSTES)||'{}');}catch{return {};}})());
function pedraGuarda(k,v){pedraAjustes[k]=v;try{localStorage.setItem(PEDRA_AJUSTES,JSON.stringify(pedraAjustes));}catch{/* sem armazenamento: vale só nesta partida */}}
// marca = área do golpe no chão · mira = quanto do preparo o chefe ainda corrige a direção
// segura = golpe retido no alto, em segundos · finta e cadeia = chance por golpe · costas = tempo tolerado atrás do chefe
// passo = velocidade ao andar · antecipa = quanto miram para onde o jogador vai · giro = correção no preparo, em radianos por segundo
// trava = segundos finais em que a direção já não muda · aviso = preparo mínimo · pausa = espera entre golpes
// golpes = quantos inimigos comuns preparam golpe ao mesmo tempo. Cada jogador a mais libera mais um
// chefe = vida dos chefes · juntos = botes de rato ao mesmo tempo, além do primeiro
const PEDRA_NIVEIS={
  facil:{n:'Fácil',d:'O chão mostra onde cada golpe cai. Inimigos mais lentos e cura maior entre as salas.',
    hp:1.1,dmg:1.2,tempo:1,cura:18,extra:0,marca:true,mira:0,segura:0,finta:0,cadeia:.15,costas:9,
    passo:1,antecipa:0,giro:0,trava:9,aviso:.55,pausa:1,chefe:1.1,juntos:1,golpes:99},
  normal:{n:'Normal',d:'Sem marca no chão: leia o gesto e o som. Os inimigos miram para onde você vai: só andar em volta não basta.',
    hp:1.45,dmg:1.8,tempo:1.2,cura:12,extra:0,marca:false,mira:.5,segura:.45,finta:.16,cadeia:.4,costas:.9,
    passo:1.2,antecipa:.7,giro:5,trava:.32,aviso:.5,pausa:.9,chefe:1.35,juntos:1,golpes:2},
  dificil:{n:'Difícil',d:'Inimigos rápidos, golpes que tiram muita vida e chefes que quase não param. Use a esquiva e a guarda.',
    hp:1.75,dmg:2.4,tempo:1.42,cura:6,extra:1,marca:false,mira:.7,segura:.6,finta:.26,cadeia:.62,costas:.45,
    passo:1.35,antecipa:.95,giro:7,trava:.24,aviso:.42,pausa:.7,chefe:1.6,juntos:2,golpes:2}
};
const pedraNivel=()=>PEDRA_NIVEIS[pedraAjustes.nivel]||PEDRA_NIVEIS.normal;
// A marca some da tela, mas a área do dano continua a mesma.
const pedraMarca=()=>!expedicao||pedraNivel().marca;
