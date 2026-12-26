/* ---------- o que muda na prisão de uma partida para outra ---------- */
// A semente escolhe a planta, que liga as salas, e o arranjo de móveis de cada sala de luta.
// Só entram peças que as dez salas já usam. X.molde 0 é a prisão fixa de antes, usada no laboratório e nas partidas guardadas naquela época.
const PEDRA_MOLDE=1;
// saidas: para onde cada sala leva, na ordem das teclas. mapa: o lugar de cada sala no desenho do canto.
// Em toda planta, o caminho mais curto até a Arena tem quatro salas de luta antes dela, e a chave está no Tribunal.
const pedraPlantas=[
  {saidas:[[1],[2,5,6,0],[3,4,1],[8,2],[8,2],[1],[1,7],[6],[9,3,4,2],[]],
    mapa:[[20,95],[53,95],[95,95],[95,54],[95,136],[53,54],[53,136],[20,136],[139,95],[139,54]]},
  // A Forja e a Capela vêm antes das Celas, e o Mercado fica depois da Capela.
  {saidas:[[1],[4,5,0],[3,4,5],[8,2],[2,1],[2,6,1],[5,7],[6],[9,3],[]],
    mapa:[[20,95],[50,95],[110,95],[110,54],[80,54],[80,136],[50,136],[20,136],[141,54],[141,95]]},
  // Uma volta: Mercado, Capela e Forja dão a volta por trás e saem nas Celas.
  {saidas:[[1],[2,6,0],[3,4,1],[8,2],[2,5],[4,6],[5,1,7],[6],[9,3],[]],
    mapa:[[20,54],[50,54],[80,54],[110,54],[80,136],[50,136],[50,95],[20,95],[141,54],[141,95]]},
  // A Galeria se divide entre Celas e Forja, e os dois lados se encontram no Ossário.
  {saidas:[[1],[2,4,0],[3,5,1],[8,2,4],[3,1],[2,6],[5,7],[6],[9,3],[]],
    mapa:[[20,95],[50,95],[80,95],[110,54],[50,54],[80,136],[50,136],[20,136],[141,54],[141,95]]}
];
const pedraPlanta=()=>pedraPlantas[X.molde?Math.floor(pedraDado(X.semente,'planta')()*pedraPlantas.length):0];

// Peças de cobertura no meio do piso. Todas são baixas, para não esconder quem luta atrás delas.
const pedraCobre={
  pilar(R,x,z){
    R.bloco(x,.16,z,1.5,.32,1.5,0,1.35);R.bloco(x,.72,z,1.1,.8,1.1,0,1.5);R.bloco(x+.1,1.32,z-.05,.95,.42,.9,.35,1.75);
    R.entulho(x,z+.5,1.15,6);R.sombra(x,z,1.5,1.3);R.obs(x,z,.85);
  },
  carga(R,x,z,s=1){
    pedraMadeirame(R,x-.35*s,z,.25*s,1.2,PM.caixote);pedraMadeirame(R,x+.72*s,z+.25,0,.95,PM.barril);
    R.obs(x-.35*s,z,.8);R.obs(x+.72*s,z+.25,.6);
  },
  barris(R,x,z,s=1){
    pedraMadeirame(R,x,z,0,1.1,PM.barril);pedraMadeirame(R,x+.95*s,z+.2,.4,.9,PM.barril);
    R.obs(x,z,.65);R.obs(x+.95*s,z+.2,.55);
  },
  banco(R,x,z,s=1){pedraMadeirame(R,x,z,.12*s,1,E=>PM.banco(E,2.4));R.obs(x-.6,z,.6);R.obs(x+.6,z,.6);},
  fogo(R,x,z){R.fogo(x,z,{alto:.6,luz:0,e:.85});R.obs(x,z,.8);}
};
// Cada linha é [peça, x, z]. A lista vazia é a sala como ela já era. O sorteio também pode virar o arranjo da esquerda para a direita.
const pedraArranjos={
  0:[[],[['pilar',-3.4,-.6],['pilar',3.4,-.6]],[['carga',-7.4,.6],['barris',3,-1.4]],[['barris',-3.2,1.2],['carga',7,.8],['pilar',.4,1.6]]],
  2:[[],[['banco',-3.6,1.7],['banco',3.6,1.7]],[['carga',-3.4,-1.2],['barris',6.4,1.2]],[['pilar',-6,.4],['pilar',6,.4]]],
  3:[[],[['pilar',-4.4,.6],['pilar',4.4,.6]],[['pilar',-3.4,-3.4],['fogo',4.6,1.4]],[['fogo',-3.6,1.6],['fogo',3.6,1.6]]],
  4:[[],[['carga',-7.8,0],['barris',7.4,0]],[['pilar',-2.6,0],['pilar',2.6,0]],[['barris',-2.8,0],['pilar',8,0]]],
  7:[[],[['pilar',-3.2,0],['pilar',3.2,0]],[['barris',-3.6,1.2],['carga',3.4,-.2]],[['fogo',-3.4,.6],['fogo',3.4,.6]]],
  8:[[],[['pilar',-3.4,.2],['pilar',3.4,.2]],[['banco',-3.8,1.6],['banco',3.8,1.6],['pilar',0,1]],[['fogo',-6.6,1.2],['carga',3.4,-.4]]]
};
function pedraArranjo(i){
  const lista=pedraArranjos[i];if(esgotos||!X.molde||!lista)return [];
  const dado=pedraDado(X.semente,'arranjo'+i),s=dado()<.5?-1:1;
  return pedraEscolhe(dado,lista).map(([nome,x,z])=>[nome,x*s,z,s]);
}
// Passos de cada ponto do piso até um jogador, para um corpo de raio r. Refeito quando ele anda, no máximo três vezes por segundo.
function pedraRumo(p,r){
  if(X.trilhas?.sala!==pedraSala)X.trilhas={sala:pedraSala,piso:{},de:new Map()};
  const T=X.trilhas,chave=p.slot+'/'+r,a=Math.round(p.pos.x/PEDRA_PASSO),b=Math.round(p.pos.z/PEDRA_PASSO),velha=T.de.get(chave);
  if(velha&&(velha.a===a&&velha.b===b||S.time-velha.t<.3))return velha.passos;
  const piso=T.piso[r]??=Uint8Array.from({length:161*161},(_,n)=>blocked((Math.floor(n/161)-80)*PEDRA_PASSO,(n%161-80)*PEDRA_PASSO,r)?0:1);
  const passos=velha?.passos||new Uint16Array(161*161),fila=[];passos.fill(65535);
  // O jogador pode estar num canto onde o inimigo não cabe. Vale chegar perto.
  for(let i=-5;i<6;i++)for(let j=-5;j<6;j++)if(i*i+j*j<26&&Math.abs(a+i)<=80&&Math.abs(b+j)<=80){const n=pedraNo(a+i,b+j);if(piso[n]){passos[n]=0;fila.push(n);}}
  for(const n of fila){
    const x=Math.floor(n/161),z=n%161;
    for(const [c,d] of [[1,0],[-1,0],[0,1],[0,-1]])if(x+c>=0&&x+c<161&&z+d>=0&&z+d<161){
      const m=n+c*161+d;if(piso[m]&&passos[m]===65535){passos[m]=passos[n]+1;fila.push(m);}
    }
  }
  T.de.set(chave,{a,b,t:S.time,passos});return passos;
}
// Com o caminho livre, o inimigo anda reto até o jogador. Com um móvel no meio, segue a trilha e dá a volta.
function pedraContorna(e,ux,uz){
  const p=P,{x,z}=e.pos,dx=p.pos.x-x,dz=p.pos.z-z,dist=Math.hypot(dx,dz);
  if(dist<1.5||(ux*dx+uz*dz)/dist<.7)return [ux,uz];
  let reto=true;for(let l=.4;l<dist-.9&&reto;l+=.4)reto=!blocked(x+ux*l,z+uz*l,e.r*.95);
  if(reto)return [ux,uz];
  const passos=pedraRumo(p,e.r>.75?1:e.r>.5?.7:.5);let melhor=null,custo=65535;
  for(let k=0;k<24;k++){
    const g=k*TAU/24,a=ux*Math.cos(g)-uz*Math.sin(g),b=ux*Math.sin(g)+uz*Math.cos(g),i=Math.round((x+a*.9)/PEDRA_PASSO),j=Math.round((z+b*.9)/PEDRA_PASSO);
    if(Math.abs(i)>80||Math.abs(j)>80||blocked(x+a*.45,z+b*.45,e.r*.9))continue;
    const c=passos[pedraNo(i,j)]-.5*Math.cos(g);if(c<custo){custo=c;melhor=[a,b];}
  }
  return melhor||[ux,uz];
}
function pedraArranja(R,i){for(const [nome,x,z,s] of pedraArranjo(i))pedraCobre[nome](R,x,z,s);}
