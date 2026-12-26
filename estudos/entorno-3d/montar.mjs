// Gera floresta-nova.html desta pasta: a página da Floresta de hoje com o entorno novo no lugar do antigo. Não muda nenhum arquivo do jogo.
//   node estudos/entorno-3d/montar.mjs [página de origem] [página de saída]
import {readFileSync as le,writeFileSync as grava} from 'node:fs';
import {fileURLToPath} from 'node:url';
const A=n=>fileURLToPath(new URL(n,import.meta.url)),origem=process.argv[2]||A('../floresta/floresta.html'),saida=process.argv[3]||A('floresta-nova.html');
let h=le(origem,'utf8');
const troca=(de,para)=>{const n=h.split(de).length-1;if(n!==1)throw Error(`esperava 1 e achei ${n} de: ${de}`);h=h.replace(de,()=>para);};
const b64=n=>le(A('gerado/'+n)).toString('base64');
const js=le(A('entorno.js'),'utf8').replace('__DADOS__',()=>le(A('gerado/entorno.json'),'utf8')).replace('__PECAS__',()=>b64('entorno.glb')).replace('__FOTO__',()=>b64('vale.jpg'));
troca('function flrVolta(R){','function flrVoltaHoje(R){');
troca('/* ---------- caminhos ---------- */\nfunction flrCaminho',js+'/* ---------- caminhos ---------- */\nfunction flrCaminho');
h=h.replace(/<title>[^<]*/,'<title>Cripta Arcana · Floresta com entorno 3D');
grava(saida,h);console.log(saida,(h.length/1e6).toFixed(1)+' MB','entorno',(js.length/1e6).toFixed(1)+' MB');
