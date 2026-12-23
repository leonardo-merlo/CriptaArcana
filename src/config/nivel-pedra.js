/* ---------- ajustes da expedição ---------- */
// Guardados à parte: a campanha tem salvamento e dificuldade próprios.
const PEDRA_AJUSTES='cripta-arcana-pedra';
const pedraAjustes=Object.assign({nivel:'normal',musica:.7,ambiente:.8,efeitos:.9},
  (()=>{try{return JSON.parse(localStorage.getItem(PEDRA_AJUSTES)||'{}');}catch{return {};}})());
function pedraGuarda(k,v){pedraAjustes[k]=v;try{localStorage.setItem(PEDRA_AJUSTES,JSON.stringify(pedraAjustes));}catch{/* sem armazenamento: vale só nesta partida */}}
// marca = área do golpe no chão · mira = quanto do preparo o chefe ainda corrige a direção
// segura = golpe retido no alto, em segundos · finta e cadeia = chance por golpe · costas = tempo tolerado atrás do chefe
const PEDRA_NIVEIS={
  facil:{n:'Fácil',d:'O chão mostra onde cada golpe cai. Inimigos mais lentos e cura maior entre as salas.',
    hp:1.1,dmg:1.2,tempo:1,cura:18,extra:0,marca:true,mira:0,segura:0,finta:0,cadeia:.15,costas:9},
  normal:{n:'Normal',d:'Sem marca no chão: leia o gesto e o som. Chefes atrasam golpes, fingem e respondem a quem fica nas costas.',
    hp:1.3,dmg:1.7,tempo:1.14,cura:12,extra:0,marca:false,mira:.5,segura:.45,finta:.16,cadeia:.4,costas:.9},
  dificil:{n:'Difícil',d:'Mais inimigos por onda, golpes mais fortes e chefes que quase não param.',
    hp:1.55,dmg:2.2,tempo:1.28,cura:6,extra:1,marca:false,mira:.62,segura:.6,finta:.26,cadeia:.62,costas:.45}
};
const pedraNivel=()=>PEDRA_NIVEIS[pedraAjustes.nivel]||PEDRA_NIVEIS.normal;
// A marca some da tela, mas a área do dano continua a mesma.
const pedraMarca=()=>!expedicao||pedraNivel().marca;
