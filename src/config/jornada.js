/* ---------- jornada: experiência e nível do grupo ---------- */
// O nível é do grupo e as cartas são de cada personagem. Tudo fica em chave própria: a partida guardada não muda de formato.
// Só existe no testar.html enquanto o Léo não aprova.
const JORNADA_SALVO='cripta-arcana-jornada'+(emTeste?'-teste':''),JORNADA_VERSAO=1,JORNADA_TETO=20;
// Cada mapa vale 300 pontos na primeira vez: 180 divididos entre as salas de luta e 120 no chefe. Sala repetida paga um quarto.
const JORNADA_SALAS=180,JORNADA_CHEFE=120,JORNADA_REPETE=.25;
// O segundo nível custa a metade, para a primeira carta chegar cedo.
const jorCusto=n=>n===1?50:100;
// A entrada direta para um chefe não lê nem grava partida, então também fica sem níveis.
const jorLigada=()=>expedicao&&emTeste&&!pedraNoLab()&&!lutaDireta;
const jorNova=()=>({v:JORNADA_VERSAO,semente:Math.floor(Math.random()*4294967296),xp:0,vencidas:{},forca:{},cartas:{},inicio:null});
const jornada=(()=>{
  let texto=null;
  try{texto=localStorage.getItem(JORNADA_SALVO);}catch{return jorNova();}
  if(!texto)return jorNova();
  try{
    const j=JSON.parse(texto),obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
    if(j.v===JORNADA_VERSAO&&Number.isFinite(j.xp)&&j.xp>=0&&obj(j.vencidas)&&obj(j.forca)&&obj(j.cartas)
      &&Object.values(j.vencidas).every(Array.isArray)&&Object.values(j.cartas).every(Array.isArray))return Object.assign(jorNova(),j);
  }catch{/* texto quebrado: segue para a cópia */}
  try{localStorage.setItem(JORNADA_SALVO+'-copia',texto);}catch{/* sem armazenamento */}
  return jorNova();
})();
function jorSalva(){if(jorLigada())try{localStorage.setItem(JORNADA_SALVO,JSON.stringify(jornada));}catch{/* sem armazenamento: vale só nesta partida */}}
// Devolve [nível, pontos dentro do nível, custo do próximo].
function jorConta(xp=jornada.xp){
  let n=1;
  while(n<JORNADA_TETO&&xp>=jorCusto(n)){xp-=jorCusto(n);n++;}
  return [n,n<JORNADA_TETO?xp:0,jorCusto(n)];
}
const jorNivel=()=>jorLigada()?jorConta()[0]:1;

/* ---------- sala vencida ---------- */
// Chamada uma vez quando a última onda cai. Não depende de porta nem de troca de sala, então serve ao mapa contínuo.
// lutas = quantas salas de luta o mapa tem, sem a do chefe.
function jorVenceu(mapa,sala,lutas,chefe){
  if(!jorLigada())return;
  const feitas=jornada.vencidas[mapa]||=[],antes=jorNivel(),nova=!feitas.includes(sala);
  jornada.forca[mapa]??=antes;
  jornada.xp+=Math.round((chefe?JORNADA_CHEFE:JORNADA_SALAS/lutas)*(nova?1:JORNADA_REPETE));
  if(nova)feitas.push(sala);
  jorSalva();
  if(jorNivel()>antes)X.jorSobe=1.8;
}
// Tradução das salas de hoje para a chamada acima. Sala sem onda não paga.
function jorSalaVencida(i){
  const fim=esgotos?ESG_FIM:9,ondas=deserto?DES_ROTEIRO:geleira?GEL_ROTEIRO:esgotos?ESG_ROTEIRO:pedraWaves;
  if(ondas[i]?.length){
    jorVenceu(pedraOnde(),i,ondas.filter((o,k)=>o.length&&k!==fim).length,i===fim);
    if(acaNova&&i===fim)acaGanhaChama(pedraOnde());
    // Folha de Sylvara, prêmio da Floresta.
    if(acaBonus().cura)pedraCura(acaBonus().cura);
  }
}

/* ---------- inimigos ---------- */
// Mapa novo: os inimigos valem o nível do grupo, e a dificuldade é a de sempre.
// Da primeira sala vencida em diante a força do mapa fica presa naquele nível e só um terço do que o grupo subir é compensado.
const JORNADA_INIMIGO={vida:.025,dano:.012,compensa:.33};
function jorInimigo(tipo){
  const n=jorNivel(),base=Math.min(n,jornada.forca[pedraOnde()]??n);
  return 1+JORNADA_INIMIGO[tipo]*(base-1+JORNADA_INIMIGO.compensa*(n-base));
}

/* ---------- começo do mapa ---------- */
// Cair devolve o grupo ao começo deste mapa com o que tinha ao entrar nele. Nível e cartas ficam.
function jorComeco(){
  if(!jorLigada()||X.inicio)return;
  X.jorDePe=new Set();
  try{jornada.inicio=JSON.parse(localStorage.getItem(PEDRA_SALVO));}catch{jornada.inicio=null;}
  jorSalva();
}
function jorCaiu(){
  if(!jorLigada())return false;
  if(pedraSalvoAntes==='caiu')return true;
  let s=jornada.inicio;
  // Partida guardada antes de existir a jornada: o começo sai do que ela tem agora, com as salas do mapa zeradas.
  if(s?.semente!==X.semente||s.regiao!==pedraOnde()){
    s=pedraLeSalvo();if(!s)return false;
    Object.assign(s,{sala:0,calma:false,cleared:[],seen:[],feitos:[]});
    for(const k of ['key','saved','refused','rest','fresta','bauEsg'])s[k]=false;
  }
  try{localStorage.setItem(PEDRA_SALVO,JSON.stringify(s));pedraSalvoAntes='caiu';return true;}catch{return false;}
}
