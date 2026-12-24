/* ---------- cartas da jornada ---------- */
// Uma carta é um texto: 'eco:0' melhora o poder 0, 'abre:32' libera o poder 32 e 'rastro' é do personagem.
// muda = altera o jeito de jogar. Toda escolha tem pelo menos uma dessas e no máximo uma das simples.
const CARTAS_PODER={
  eco:{muda:true,d:'Este poder acontece duas vezes.',ids:[0,4,10,11,12,13,14,21,23,25,26,31,33,38]},
  atras:{muda:true,d:'Este poder também sai para trás de você.',ids:[0,14,21,23,26,28,31,33,38]},
  gelo:{muda:true,d:'Este poder deixa os inimigos lentos.',ids:[0,3,4,5,9,12,14,21,25,26,30,31,33,34,37,38,39]},
  volta:{muda:true,d:'Derrotou alguém com este poder? Use de novo na hora.',ids:[3,4,5,6,8,20,22,24,32,34,35,36,38,39]},
  forte:{d:'Este poder bate muito mais forte.',ids:[0,3,4,5,6,8,9,10,11,12,13,14,20,21,22,23,24,25,26,28,30,31,32,33,34,35,36,37,38,39]},
  cedo:{d:'Este poder fica pronto bem mais cedo.',ids:[1,2,6,7,8,11,13,20,24,27,28,29,30,35,36]}
};
// vezes = quantas vezes a carta pode ser escolhida pelo mesmo personagem.
const CARTAS_PESSOAIS={
  rastro:{muda:true,n:'Rastro de Brasas',d:'Sua esquiva deixa fogo no chão.'},
  dupla:{muda:true,n:'Pés Ligeiros',d:'Você pode esquivar duas vezes seguidas.'},
  empurra:{muda:true,n:'Golpe do Trovão',d:'O último golpe da sequência empurra todos em volta.',serve:t=>t!=='cajado'},
  escudo:{muda:true,n:'Guarda de Gelo',d:'Quem bate na sua defesa fica congelado.'},
  colhe:{muda:true,n:'Fome de Batalha',d:'Cada inimigo que você derrota devolve vida.'},
  levanta:{muda:true,n:'Última Chama',d:'Uma vez por mapa, você cai e se levanta sozinho.'},
  vida:{n:'Coração de Ferro',d:'Você aguenta mais golpes.',vezes:3},
  golpe:{n:'Mão Pesada',d:'Seu golpe comum bate mais forte.',vezes:3}
};
// Os números de cada carta ficam aqui. O jogador lê só a frase.
const CARTAS_FORCA={eco:.55,atras:1,gelo:2.2,forte:1.4,cedo:.65,colhe:4,vida:14,golpe:.1,levanta:.4};
const crtParte=c=>{const [tipo,id]=c.split(':');return {tipo,id:id===undefined?-1:+id};};
const crtMuda=c=>{const {tipo}=crtParte(c);return tipo==='abre'||!!(CARTAS_PODER[tipo]||CARTAS_PESSOAIS[tipo]).muda;};
const crtNome=c=>{const {tipo,id}=crtParte(c);return id<0?CARTAS_PESSOAIS[tipo].n:pedraNames[id];};
const crtFrase=c=>{const {tipo,id}=crtParte(c);return id<0?CARTAS_PESSOAIS[tipo].d:tipo==='abre'?'Poder novo. '+pedraInfo[id]+'.':CARTAS_PODER[tipo].d;};

/* ---------- de quem são ---------- */
// A chave é do personagem. Dois jogadores com o mesmo personagem têm coleções separadas: toran e toran#2.
function crtLiga(p){
  const corpo=p.corpo||'dara';
  if(p.jor?.corpo===corpo)return p.jor;
  const usadas=players.filter(q=>q!==p).map(q=>q.jor?.chave);let chave=corpo;
  for(let n=2;usadas.includes(chave);n++)chave=corpo+'#'+n;
  p.jor={corpo,chave,duplaT:0,fogo:0};
  crtAplica(p);return p.jor;
}
const crtDe=p=>jorLigada()?jornada.cartas[crtLiga(p).chave]||[]:[];
const crtTem=(p,c)=>crtDe(p).includes(c);
const crtQuantas=(p,c)=>crtDe(p).filter(x=>x===c).length;
const crtFaltam=p=>Math.max(0,jorNivel()-1-crtDe(p).length);
// Pode ser chamada de novo a qualquer hora: só acrescenta a diferença de vida.
function crtAplica(p){
  const vida=CARTAS_FORCA.vida*crtQuantas(p,'vida'),antes=p.jorVida||0;
  if(vida!==antes){const k=p.hp/p.maxHp;p.maxHp+=vida-antes;p.jorVida=vida;p.hp=p.dead?0:k*p.maxHp;}
}
function crtGanha(p,c){
  (jornada.cartas[crtLiga(p).chave]||=[]).push(c);
  crtAplica(p);jorSalva();hudMarca='';
}

/* ---------- começar com dois poderes, em teste ---------- */
// Desligada de início: nos ajustes da pausa. As cartas "Poder novo" liberam os outros três de cada arma.
const crtDois=()=>jorLigada()&&!!pedraAjustes.doisPoderes;
function crtAbertos(p,arma=p.weapon.type){
  const base=pedraPrimeiro(pedraTypes.indexOf(arma)),todos=[0,1,2,3,4].map(i=>base+i);
  return crtDois()?todos.filter((id,i)=>i<2||crtTem(p,'abre:'+id)):todos;
}
const crtFechado=(p,id)=>crtDois()&&!crtAbertos(p).includes(id);

const crtArma=id=>pedraTypes[(id>19?id-5:id)/5|0];

/* ---------- as três da vez ---------- */
// O sorteio sai da jornada, do personagem, da arma e de quantas cartas ele já tem. Recarregar a página mostra as mesmas três.
function crtOferta(p){
  const tem=crtDe(p),arma=p.weapon.type,abertos=crtAbertos(p),dado=mkRng(pedraSemear(jornada.semente+crtLiga(p).chave+arma+tem.length));
  dado();dado();
  const base=pedraPrimeiro(pedraTypes.indexOf(arma)),pessoal=[],abre=[];
  const dosPoderes=ids=>Object.entries(CARTAS_PODER).flatMap(([tipo,c])=>c.ids.filter(id=>ids.includes(id)&&!tem.includes(tipo+':'+id)).map(id=>tipo+':'+id)),poder=dosPoderes(abertos);
  for(const [tipo,c] of Object.entries(CARTAS_PESSOAIS))if((c.serve?.(arma)??true)&&crtQuantas(p,tipo)<(c.vezes||1))pessoal.push(tipo);
  for(let i=0;i<5;i++)if(!abertos.includes(base+i))abre.push('abre:'+(base+i));
  // Quem usa sempre a mesma arma esgota as cartas que mudam o jogo perto do nível 12. Aí entram as das outras armas que ele carrega.
  if([...poder,...pessoal].filter(crtMuda).length<2)for(const t of new Set(p.weapons.map(w=>w.type)))
    if(t!==arma&&pedraTypes.includes(t))poder.push(...dosPoderes(crtAbertos(p,t)).filter(crtMuda));
  const oferta=[],usa=(lista,serve=()=>true)=>{
    // Nunca duas do mesmo poder nem duas com o mesmo efeito, enquanto houver outra.
    const novas=lista.filter(c=>!oferta.includes(c)&&serve(c)),boas=novas.filter(c=>oferta.every(o=>{const a=crtParte(o),b=crtParte(c);return a.tipo!==b.tipo&&(a.id<0||a.id!==b.id);}));
    const de=boas.length?boas:novas;if(de.length)oferta.push(de[Math.floor(dado()*de.length)]);
  };
  if(abre.length)usa(abre);
  usa(poder,crtMuda);
  if(oferta.length<2||dado()<.5)usa(pessoal,crtMuda);
  const simples=()=>oferta.some(c=>!crtMuda(c));
  while(oferta.length<3){
    const antes=oferta.length;
    usa(dado()<.5?poder:pessoal,c=>!simples()||crtMuda(c));
    if(oferta.length===antes)usa([...poder,...pessoal],c=>!simples()||crtMuda(c));
    if(oferta.length===antes)usa([...poder,...pessoal]);
    if(oferta.length===antes)break;
  }
  return oferta;
}
function pedraSemear(texto){let h=2166136261;for(const c of texto)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h;}
