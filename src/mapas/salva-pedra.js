/* ---------- salvar e retomar a expedição ---------- */
// Uma partida por navegador, em chave própria. O progresso da campanha fica em outra chave e não é lido nem gravado aqui.
// Grava ao entrar em cada sala e, com a sala calma, quando algo muda. Quem sai no meio da luta volta à entrada da sala.
// Cair ou escapar apaga a partida.
// O testar.html guarda em outra chave, para não misturar com a partida do jogo aprovado.
const ACA_SALVO='cripta-arcana-expedicao'+(emTeste?'-teste':'')+'-acampamento';
const PEDRA_SALVO=emTeste&&new URLSearchParams(location.search).has('acampamento')?ACA_SALVO:'cripta-arcana-expedicao'+(emTeste?'-teste':''),PEDRA_SALVO_VERSAO=1;
const PEDRA_CONJUNTOS=['cleared','seen','relics','feitos','selos'],PEDRA_CONTAS=['tempera','frascos','baus','vida'],PEDRA_MARCAS=['bencao','key','saved','refused','rest','fresta','bauEsg'];
// O laboratório monta salas de estudo e nunca grava.
// As entradas diretas para o Skarn e o Sekhet, só no testar.html, não leem, não gravam e não apagam a partida guardada.
const lutaDireta=emTeste&&salaTeste&&['skarn','sekhet','sylvara'].find(n=>new URLSearchParams(location.search).has(n));
const pedraNoLab=()=>document.body.classList.contains('lab-mode'),pedraSalvaLigado=()=>expedicao&&!pedraNoLab()&&!lutaDireta;
let pedraSalvoAntes='';
function pedraSalva(calma){
  if(!pedraSalvaLigado()||!X||X.inicio||S.mode==='end')return;
  const grupo=[0,1,2,3].map(i=>{
    const p=players.find(q=>q.slot===i);
    return p?{corpo:p.corpo||'',arma:p.weapon.type,vida:p.dead?.35:p.hp/p.maxHp,mana:Math.round(p.mana),pagina:p.pd.page,tempera:p.pd.tempera||{}}:X.grupo?.[i]||null;
  });
  const s={v:PEDRA_SALVO_VERSAO,semente:X.semente,molde:X.molde,regiao:pedraOnde(),percorridas:X.percorridas||0,sala:X.room,calma,ouro:S.gold,abates:S.kills,grupo};
  for(const k of PEDRA_CONJUNTOS)s[k]=[...X[k]];
  for(const k of PEDRA_CONTAS)s[k]=X[k];
  for(const k of PEDRA_MARCAS)s[k]=!!X[k];
  const texto=JSON.stringify(s);if(texto===pedraSalvoAntes)return;
  s.tempo=Math.round(S.time);
  try{localStorage.setItem(PEDRA_SALVO,JSON.stringify(s));pedraSalvoAntes=texto;}catch{/* sem armazenamento: a partida segue sem salvar */}
}
function pedraApaga(){pedraSalvoAntes='';if(pedraSalvaLigado())try{localStorage.removeItem(PEDRA_SALVO);}catch{/* sem armazenamento */}}
function pedraSalvaTick(dt){
  if((X.salvaT=(X.salvaT??1)-dt)>0)return;
  X.salvaT=1;
  if(X.cleared.has(X.room)&&!X.luta&&!X.ev&&!X.resto&&!enemies.some(e=>!e.dead&&!e.treino))pedraSalva(true);
}
// Devolve a partida guardada ou null. O menu inicial também lê, para mostrar onde ela parou. O que não dá para ler vai para uma cópia, sem ser jogado fora.
function pedraLeSalvo(chave=PEDRA_SALVO){
  if(pedraNoLab()||lutaDireta)return null;
  let texto=null;
  try{texto=localStorage.getItem(chave);}catch{return null;}
  if(!texto)return null;
  try{
    const s=JSON.parse(texto),num=v=>Number.isFinite(v)&&v>=0;
    if(s.v===PEDRA_SALVO_VERSAO&&pedraSalasDe(s)[s.sala]&&num(s.semente)&&num(s.ouro)&&num(s.abates)&&num(s.tempo)&&Array.isArray(s.grupo)&&s.grupo[0]
      &&PEDRA_CONJUNTOS.every(k=>Array.isArray(s[k]))&&PEDRA_CONTAS.every(k=>num(s[k])))return s;
  }catch{/* texto quebrado: segue para a cópia */}
  try{localStorage.setItem(chave+'-copia',texto);}catch{/* sem armazenamento */}
  return null;
}
// O acampamento nasce vencido e não conta como sala.
const pedraVencidas=s=>(s.regiao==='acampamento'?0:s.cleared.length)+(s.percorridas||0);
const pedraSalasDe=s=>PEDRA_REGIOES[salasNovas&&s.regiao in PEDRA_REGIOES&&(gelNova||s.regiao!=='geleira')&&(desNova||s.regiao!=='deserto')&&(florNova||s.regiao!=='floresta')&&(acaNova||s.regiao!=='acampamento')?s.regiao:'prisao'][0];
function pedraRetoma(){
  const s=X.retoma;X.retoma=null;pedraRegiao(s.regiao);X.percorridas=s.percorridas||0;
  // Partida guardada antes de as salas mudarem continua na prisão em que começou.
  X.molde=s.molde===PEDRA_MOLDE?PEDRA_MOLDE:0;
  X.semente=s.semente;X.ondas=pedraSorteiaOndas(s.semente);
  for(const k of PEDRA_CONJUNTOS)X[k]=new Set(s[k]);
  for(const k of [...PEDRA_CONTAS,...PEDRA_MARCAS])X[k]=s[k];
  S.gold=s.ouro;S.kills=s.abates;S.time=s.tempo;S.rooms=X.cleared.size;
  X.grupo=s.grupo.slice();
  for(const p of players){p.maxHp+=X.vida;p.hp=p.maxHp;pedraDevolve(p);}
  pedraEnter(s.sala,s.calma);
}
// Quem volta ao grupo recupera a vida, a mana e a têmpera que tinha, mesmo entrando depois.
function pedraDevolve(p){
  const g=X.grupo?.[p.slot];if(!g)return;
  X.grupo[p.slot]=null;
  p.hp=clamp(Math.round(p.maxHp*(+g.vida||.35)),1,p.maxHp);p.mana=clamp(+g.mana||0,0,100);
  if(Array.isArray(g.pagina)&&g.pagina.length===p.pd.page.length)p.pd.page=g.pagina.map(n=>(n|0)%5);
  p.pd.tempera={...g.tempera};
}
