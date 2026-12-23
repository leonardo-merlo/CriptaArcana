// Silhuetas dos poderes de combate v2.
const pedraPathsSvg=[
'M5 46Q51 38 53 7Q68 51 5 46Z','M21 36L10 29V13H22M43 36L54 29V13H42M32 13L45 22V40L32 55L19 40V22Z','M9 25H41Q62 25 46 50M23 11L9 25L23 39','M6 20H34V9L58 32L34 55V44H12M4 32H29','M32 58L24 43V16H40V43ZM13 16H51M32 16V4',
'M8 10H52L12 32H52L10 55','M6 17L25 32L6 47M30 17L49 32L30 47','M6 43L15 16L21 31M58 43L49 16L43 31M16 54L32 12L48 54Z','M19 53V43A20 20 0 1 1 45 43V53ZM21 32H27M37 32H43M32 46V53','M6 32A26 26 0 1 0 58 32A26 26 0 1 0 6 32M12 34L49 19L24 46Z',
'M13 35Q-2 14 20 16Q34 -2 45 17Q65 17 52 34M32 19L21 38H36L27 57','M31 5L43 22L32 55L20 22ZM23 46L6 22L15 50M42 46L56 22L49 50','M9 38A16 16 0 1 0 39 48L57 7L24 23ZM9 24L29 7','M52 53C2 66 0 5 34 7S62 49 34 45S30 17 40 30','M6 53Q50 63 27 33L13 22L31 24L20 8L47 18L57 36L41 31Q55 58 6 53Z',
'M8 56L50 7H57V15L16 56M9 32L32 55M9 17L18 8L27 17L18 26Z','M32 5V59M8 18L56 46M8 46L56 18M23 9L32 18L41 9','M20 9H44L20 55H44ZM8 15L19 32L8 49M56 15L45 32L56 49','M32 6L54 14Q54 44 32 57Q10 44 10 14ZM32 19L40 30L32 41L24 30Z','M10 46Q17 39 17 26A15 15 0 0 1 47 26Q47 39 54 46ZM27 53H37M32 5V11'];
const pedraInfo=[
  'Onda frontal de energia','Intercepte projéteis por 3,2 s','Defenda com o botão direito em até 1,15 s para retaliar',
  'Avance seis passos com o leão','Espada de luz sobre o selo após 0,64 s',
  'Ataque até três inimigos próximos','Surja atrás do alvo','Duas sombras acompanham seus cortes por 5 s',
  'A explosão cresce com o dano recebido pelo alvo','Seis lâminas varrem uma órbita móvel',
  'Nuvem com quatro descargas','Cristais imobilizam os inimigos','Impacto e brasas por 2 s',
  'Atraia o grupo até a implosão','Dragão atravessa uma faixa sinuosa',
  'O terceiro corte da espada prende o alvo','O cajado congela o piso ao acertar',
  'A sombra repete o terceiro golpe das adagas','Devolva dano ao bloquear','Uma badalada reforça a Tempestade Arcana'
];
function pedraIcon(i){
  const color=['#82efd3','#d5aaff','#84ccff','#ffc76f'][Math.floor(i/5)];
  return '<svg viewBox="0 0 64 64" width="23" fill="none" stroke="'+color+'" stroke-width="4" stroke-linejoin="round"><path d="'+pedraPathsSvg[i]+'"/></svg>';
}
function pedraSheet(p){
  const base=pedraTypes.indexOf(p.weapon.type)*5;
  const row=i=>'<div class="spw">'+pedraIcon(i)+'<div><b>'+(pedraNames[i]||pedraRelics[i-15])+'</b><small>'+pedraInfo[i]+(i<15?' · '+pedraCooldown[i]+' s':'')+'</small></div></div>';
  return '<div class="sheet" style="--pc:#86eadc"><h3>'+weaponOf(p).n+'</h3><p>Z · trocar arma　 X · girar poderes</p>'+
    [0,1,2,3,4].map(j=>row(base+j)).join('')+'<h4>Lendários</h4>'+
    ([...X.relics].map(j=>row(j+15)).join('')||'Nenhum coletado')+'</div>';
}
function pedraMini(){
  const points=[[20,95],[53,95],[95,95],[95,54],[95,136],[53,54],[53,136],[20,136],[139,95],[139,54]];
  return '<svg viewBox="0 24 162 135" width="155" style="display:block"><path d="M20 95H139V54M53 54V136M95 95V54H118V136H95V95M118 95H139" stroke="#a6885d" stroke-width="2" fill="none"/>'+
    (X.seen.has(6)?'<path d="M20 136H53" stroke="#84dccc" stroke-dasharray="4 3"/>':'')+
    points.map(([x,y],i)=>{
      if(i===7&&!X.seen.has(6))return '';
      const c=i===X.room?'#ffe097':X.cleared.has(i)?'#84dccc':'#99a4bb';
      return '<g transform="translate('+x+' '+y+')"><circle r="12" fill="#10192b" stroke="'+c+'" stroke-width="'+(i===X.room?3:1)+'"/><text y="4" font-size="11" fill="'+c+'" text-anchor="middle">'+(i===7&&!X.seen.has(i)?'?':i+1)+'</text></g>';
    }).join('')+'</svg>';
}

