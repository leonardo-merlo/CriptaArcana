// Põe o cenário 3D da Floresta em uma página de campanha já montada. Lê a página, grava outra e não muda nenhum arquivo do jogo.
//   node estudos/entorno-3d/ligar-campanha.mjs pagina-da-campanha.html copia-com-cenario.html
import {readFileSync as le,writeFileSync as grava} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const A=n=>fileURLToPath(new URL(n,import.meta.url)),[origem,saida]=process.argv.slice(2);
if(origem!=='--planta'&&(!origem||!saida||resolve(origem)===resolve(saida)))throw Error('use: ligar-campanha.mjs origem.html saida.html, com nomes diferentes');
let h=le(origem==='--planta'?saida:origem,'utf8');
const nl=t=>t.replace(/\r\n/g,'\n'),conta=(t,de)=>t.split(de).length-1;
function troca(t,de,para){const n=conta(t,de);if(n!==1)throw Error(`esperava 1 e achei ${n} de: ${de.slice(0,90)}`);return t.replace(de,()=>para);}
if(h.includes('function flrVoltaHoje('))throw Error('esta página já tem o cenário 3D');

// O vale foi fotografado para uma planta, guardada por tudo.sh com --planta. Se as salas ou os caminhos mudaram de lugar, para aqui.
const planta=t=>['const FLR_FORMAS=[\n','CONTINUO.floresta={\n'].map(ini=>{const n=conta(t,ini);if(n!==1)throw Error(`esperava 1 e achei ${n} de: ${ini}`);
  const i=t.indexOf(ini),f=t.indexOf(ini.startsWith('const')?'\n];':'\n  ],',i);return t.slice(i,f).replace(/\/\/.*$/gm,'').replace(/\s+/g,'');}).join('|');
if(origem==='--planta'){grava(A('gerado/planta.txt'),planta(nl(h))+'\n');console.log('planta guardada');process.exit();}
const certa=le(A('gerado/planta.txt'),'utf8').trim(),agora=planta(nl(h));
if(agora!==certa)throw Error('a planta da Floresta desta página não é a do cenário. Rode tudo.sh sobre ela antes');

const b64=n=>le(A('gerado/'+n)).toString('base64');
let js=nl(le(A('entorno.js'),'utf8'));
// Se os dados não abrirem, o jogo segue com o fundo antigo.
js=troca(js,"florNova?await loadPreviewModel('__PECAS__'):null","florNova?await loadPreviewModel('__PECAS__').catch(()=>null):null");
js=troca(js,"i.src='data:image/jpeg;base64,__FOTO__';}):null","i.src='data:image/jpeg;base64,__FOTO__';}).catch(()=>null):null");
// Na prova a chave era a tecla O, que no jogo troca a arma do segundo jogador no teclado. Aqui é F9, e a escolha fica guardada.
js=js.slice(0,js.indexOf('function flrVolta(R){'))+`function flrVolta(R){
  if(!entGlb||!entFoto)return flrVoltaHoje(R);
  const hoje=pedraJoint(R.g,0,0,0),novo=pedraJoint(R.g,0,0,0),de=g=>Object.assign(Object.create(R),{g});
  flrVoltaHoje(de(hoje));const N=de(novo);entRelevo(N);entMata(N);entAgua(N);entPassaros(N);
  entAplica=()=>{novo.visible=ENT_LIGADO;hoje.visible=!ENT_LIGADO;};entAplica();
}
let entAplica=()=>{},ENT_LIGADO=true;
try{ENT_LIGADO=localStorage.getItem('cripta-cenario-3d')!=='nao';}catch{/* sem armazenamento: começa ligado */}
globalThis.entTroca=v=>{ENT_LIGADO=v??!ENT_LIGADO;entAplica();try{localStorage.setItem('cripta-cenario-3d',ENT_LIGADO?'sim':'nao');}catch{/* sem armazenamento */}return ENT_LIGADO;};
// F9 desliga e liga o cenário 3D da Floresta na hora.
addEventListener('keydown',e=>{if(e.code==='F9'&&!e.repeat){e.preventDefault();entTroca();}});
`;
js=js.replace('__DADOS__',()=>le(A('gerado/entorno.json'),'utf8')).replace('__PECAS__',()=>b64('entorno.glb')).replace('__FOTO__',()=>b64('vale.jpg'));
const quebra=h.includes('/* ---------- caminhos ---------- */\r\n')?'\r\n':'\n',marca=`/* ---------- caminhos ---------- */${quebra}function flrCaminho`;
h=troca(h,'function flrVolta(R){','function flrVoltaHoje(R){');h=troca(h,marca,js+marca);
grava(saida,h);console.log(saida,(h.length/1e6).toFixed(1)+' MB, com',(js.length/1e6).toFixed(1)+' MB de cenário. F9 liga e desliga.');
