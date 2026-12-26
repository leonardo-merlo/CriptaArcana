/* ---------- acampamento: mapas, loja e prêmios, em números ---------- */
// Tudo aqui está em teste. Os números também estão na ficha do acampamento.
// Enquanto o Léo não aprova, só existe com &acampamento no endereço do testar.html.
const acaPede=n=>new URLSearchParams(location.search).has(n);
const acaNova=emTeste&&expedicao&&gelNova&&!lutaDireta&&acaPede('acampamento');
// Ferramentas da página de teste: ouro para gastar e botões que simulam a vitória.
const acaProva=acaNova&&acaPede('prova');
// fim = sala do chefe. depois = o que precisa estar vencido. lugar = onde o mapa fica na mesa de pedra.
const ACA_MAPAS=[
  {id:'prisao',nome:'Prisão de Pedra Negra',curto:'Prisão',fim:9,depois:[],lugar:[-1,.85],chama:0xb98cff,da:'da Prisão',
    premio:'Algema Partida',ganho:'Esquiva pronta 10% mais cedo',esquiva:.9,
    conto:['O Carcereiro caiu e a primeira chama está de volta. Passei anos batendo ferro para ele, com esta algema no pulso. Agora ela é de vocês.','Embaixo da prisão, nos esgotos, corre a única estrada que sai daqui. É lá que está a próxima.']},
  {id:'esgotos',nome:'Esgotos',curto:'Esgotos',fim:5,depois:['prisao'],lugar:[-.1,1.15],chama:0x54e8c4,da:'dos Esgotos',
    premio:'Escama da Vexa',ganho:'+10 de vida máxima',vida:10,
    conto:['Sem a Vexa, a água baixou e as estradas apareceram. A segunda chama já arde ao lado da mesa.','As outras foram para longe, uma para cada canto do mundo. Escolham por onde começar.']},
  {id:'geleira',nome:'Geleira',curto:'Geleira',fim:5,depois:['esgotos'],lugar:[-1.05,-.35],chama:0x5fd0ff,da:'da Geleira',
    premio:'Presa do Skarn',ganho:'+5% de dano',dano:.05,
    conto:['Skarn dormia em cima da chama azul. Era ela que mantinha o lago vivo embaixo do gelo.','Vejam como ela arde aqui. A noite ficou um pouco menos escura.']},
  {id:'deserto',nome:'Templo no Deserto',curto:'Deserto',fim:5,depois:['esgotos'],lugar:[1.05,.75],chama:0xffc43d,da:'do Deserto',
    premio:'Olho de Sekhet',ganho:'Poderes prontos 5% mais cedo',poder:.95,
    conto:['O faraó roubou a chama dourada para acordar um sol partido. Ela não obedeceu a ele.','Guardei o olho de cobre que vocês trouxeram. Ele ainda aponta para o Cume.']},
  {id:'floresta',nome:'Floresta Antiga',curto:'Floresta',fim:5,depois:['esgotos'],lugar:[1.12,-.3],chama:0x6fe08a,da:'da Floresta',
    premio:'Folha de Sylvara',ganho:'Cada sala vencida devolve 10 de vida',cura:10,
    conto:['Sylvara não era o monstro. Uma sombra morava no Coração dela, e vocês a soltaram.','A chama verde voltou e trouxe cheiro de folha. Fazia tempo que aqui só cheirava a carvão.']},
  {id:'lava',nome:'Cavernas de Lava',curto:'Lava',fim:5,depois:['esgotos'],lugar:[.42,-1.2],chama:0xff5a3c,da:'da Lava',
    premio:'Brasa Eterna',ganho:'Último golpe da sequência 10% mais forte',conto:['','']},
  {id:'cume',nome:'Cume',curto:'Cume',fim:5,depois:['geleira','deserto','floresta','lava'],lugar:[0,.05],conto:['','']}
];
const acaMapaDe=id=>ACA_MAPAS.find(m=>m.id===id);
const ACA_OURO={primeira:100,repete:50,prova:300};
// Cada compra vale para o grupo inteiro, inclusive para quem chegar depois.
const ACA_PRECO=[80,140,200];
const ACA_LOJA=[
  {id:'fio',nome:'Fio de aço',faz:n=>'+'+8*n+'% de dano',sem:'Dano normal'},
  {id:'couraca',nome:'Couraça',faz:n=>'+'+10*n+' de vida máxima',sem:'Vida normal'},
  {id:'luvas',nome:'Luvas de foco',faz:n=>'Poderes prontos '+6*n+'% mais cedo',sem:'Espera normal'}
];
// Mora na jornada, como os níveis: cair ou começar outra expedição não apaga.
if(acaNova&&!jornada.voltas){
  jornada.loja={};
  // Quem já tinha vencido um chefe antes de existir acampamento entra com o mapa dado por vencido.
  jornada.voltas=Object.fromEntries(ACA_MAPAS.filter(m=>jornada.vencidas[m.id]?.includes(m.fim)).map(m=>[m.id,1]));
  jorSalva();
}
const acaVenceu=id=>!!jornada.voltas?.[id];
const acaExiste=m=>m.id in PEDRA_REGIOES&&(m.id!=='deserto'||desNova);
// O fechamento é provisório: vale para os mapas que já existem e aparece de novo quando outro entrar.
const acaProntos=()=>ACA_MAPAS.filter(acaExiste),acaFalta=()=>acaProntos().filter(m=>!acaVenceu(m.id)).length;
const acaFecha=()=>!acaFalta()&&jornada.fim!==acaProntos().length;
const acaAberto=m=>acaExiste(m)&&m.depois.every(acaVenceu);
// O caminho sugerido: o primeiro aberto que ainda não foi vencido. Com tudo vencido, a Prisão.
const acaSugere=()=>ACA_MAPAS.find(m=>acaAberto(m)&&!acaVenceu(m.id))||ACA_MAPAS[0];
const acaDestino=()=>{const m=acaMapaDe(X?.acaDestino);return m&&acaAberto(m)?m:acaSugere();};
const acaNivel=id=>acaNova?Math.min(ACA_PRECO.length,jornada.loja?.[id]|0):0;
// Soma do que a loja e os prêmios dão. Refeita só quando algo muda.
let acaSoma=null;
function acaBonus(){
  if(!acaNova)return {dano:1,vida:0,poder:1,esquiva:1,cura:0};
  if(acaSoma)return acaSoma;
  const s={dano:1+.08*acaNivel('fio'),vida:10*acaNivel('couraca'),poder:1-.06*acaNivel('luvas'),esquiva:1,cura:0};
  for(const m of ACA_MAPAS)if(acaVenceu(m.id)){s.dano+=m.dano||0;s.vida+=m.vida||0;s.poder*=m.poder||1;s.esquiva*=m.esquiva||1;s.cura+=m.cura||0;}
  return acaSoma=s;
}
function acaCompra(id){
  const n=acaNivel(id),preco=ACA_PRECO[n];
  if(preco===undefined||S.gold<preco)return false;
  S.gold-=preco;jornada.loja[id]=n+1;acaSoma=null;jorSalva();pedraSalva(true);
  return true;
}
// A história de abertura aparece uma vez, para quem ainda não venceu nada.
const acaAbertura=()=>!jornada.abriu&&!Object.keys(jornada.voltas).length;
// Do zero mesmo: nível, cartas, loja e mapas. A campanha anterior fica guardada em uma cópia.
// A chama é ganha quando o chefe cai, antes da volta. Fica guardada na jornada, como os níveis.
const acaTemChama=id=>acaVenceu(id)||!!jornada.chamas?.[id];
const acaChamas=()=>acaProntos().filter(m=>acaTemChama(m.id)).length;
function acaGanhaChama(id){
  const nova=!acaTemChama(id);(jornada.chamas||={})[id]=1;jorSalva();
  X.chama={id,nova,t:0};
}
function acaZera(){
  try{
    for(const k of [JORNADA_SALVO,PEDRA_SALVO]){const v=localStorage.getItem(k);if(v)localStorage.setItem(k+'-anterior',v);}
  }catch{/* sem armazenamento */}
  for(const k in jornada)delete jornada[k];
  Object.assign(jornada,jorNova(),{loja:{},voltas:{}});acaSoma=null;S.gold=0;pedraApaga();jorSalva();
}
// O chefe caiu e o grupo atravessou a saída.
function acaVolta(id){
  const primeira=!acaVenceu(id),ouro=primeira?ACA_OURO.primeira:ACA_OURO.repete;
  jornada.voltas[id]=(jornada.voltas[id]|0)+1;acaSoma=null;S.gold+=ouro;X.acaDestino=null;
  jorSalva();pedraMuda('acampamento');
  X.acaConta={id,primeira,ouro,t:1.3};
}
function acaParte(){
  const m=acaDestino();X.acaDestino=null;
  // A Prisão começa de novo inteira: ferreira presa, eventos por fazer. As bênçãos dela saem antes, para não somarem a cada volta.
  if(m.id==='prisao'){
    for(const p of players)p.maxHp-=X.vida;
    X.vida=0;X.feitos.clear();X.selos.clear();Object.assign(X,{bencao:false,saved:false,refused:false,rest:false});
  }
  if(acaVenceu(m.id))X.semente=Math.floor(Math.random()*4294967296);
  pedraMuda(m.id);
}
