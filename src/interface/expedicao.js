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
function pedraMini(){
  const {saidas,mapa:points}=pedraPlanta(),meio=(a,b)=>a[0]===b[0]||a[1]===b[1]?'':'H'+(a[0]+b[0])/2+'V'+b[1];
  const fios=saidas.flatMap((para,a)=>para.filter(b=>a<b?b!==7:!saidas[b].includes(a)).map(b=>{
    const [p,q]=[points[a],points[b]].sort((u,v)=>u[0]-v[0]);return 'M'+p+meio(p,q)+'L'+q;})).join('');
  return '<svg viewBox="0 24 162 135" width="155" style="display:block"><path d="'+fios+'" stroke="#a6885d" stroke-width="2" fill="none"/>'+
    (X.seen.has(6)?'<path d="M'+points[6]+'L'+points[7]+'" stroke="#84dccc" stroke-dasharray="4 3"/>':'')+
    points.map(([x,y],i)=>{
      if(i===7&&!X.seen.has(6))return '';
      const c=i===X.room?'#ffe097':X.cleared.has(i)?'#84dccc':'#99a4bb';
      return '<g transform="translate('+x+' '+y+')"><circle r="12" fill="#10192b" stroke="'+c+'" stroke-width="'+(i===X.room?3:1)+'"/><text y="4" font-size="11" fill="'+c+'" text-anchor="middle">'+(i===7&&!X.seen.has(i)?'?':i+1)+'</text></g>';
    }).join('')+'</svg>';
}

