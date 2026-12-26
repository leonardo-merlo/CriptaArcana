// Liga o acabamento do Skarn nas fontes do jogo.
//   node estudos/skarn-prova/ligar.mjs             só confere se tudo encaixa, sem gravar nada
//   node estudos/skarn-prova/ligar.mjs --aplicar   grava. Depois: node build.mjs --testar
//   --em=<pasta>                                   usa outra cópia do projeto, para ensaiar
import {readFileSync,writeFileSync,copyFileSync,existsSync,mkdirSync} from 'node:fs';
import {join,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {LIGACOES,NOVOS} from './ligacoes.mjs';
const aqui=dirname(fileURLToPath(import.meta.url)),em=process.argv.find(a=>a.startsWith('--em=')),raiz=em?em.slice(5):join(aqui,'..','..');
const erros=[],grava=[];
// Guarda o fim de linha que o arquivo já usa.
const muda=(arquivo,pares)=>{
  const f=join(raiz,arquivo),original=readFileSync(f,'utf8'),crlf=original.includes('\r\n');let t=original.replaceAll('\r\n','\n');
  for(const [de,para,vezes=1] of pares){const n=t.split(de).length-1;if(n!==vezes)erros.push(`${arquivo}: esperava ${vezes} e achei ${n} de: ${de.trim().slice(0,110)}`);t=t.replaceAll(de,()=>para);}
  grava.push([f,crlf?t.replaceAll('\n','\r\n'):t]);
};
for(const [arquivo,...pares] of LIGACOES)muda('src/'+arquivo,pares);
const ordem=readFileSync(join(raiz,'src/ordem.json'),'utf8');
for(const [arquivo,depois] of NOVOS){if(ordem.includes(arquivo)||existsSync(join(raiz,'src',arquivo)))erros.push('Já existe: '+arquivo);grava.push([join(raiz,'src',arquivo),readFileSync(join(aqui,'novos',basename(arquivo)),'utf8')]);}
muda('src/ordem.json',NOVOS.map(([arquivo,depois])=>[`"${depois}"`,`"${depois}",\n  "${arquivo}"`]));
muda('build.mjs',[["const game = order.map(file => read('src/' + file)).join('')\n","const textura = nome => 'data:image/png;base64,' + readFileSync(new URL('assets/texturas/'+nome+'.png', import.meta.url)).toString('base64');\nconst game = order.map(file => read('src/' + file)).join('')\n  .replace('__ACB_ESCAMA__', () => textura('relevo-escama'))\n  .replace('__ACB_GELO__', () => textura('relevo-gelo'))\n"]]);
if(erros.length){console.error('Nada foi gravado. O jogo mudou nestes trechos:\n'+erros.join('\n'));process.exit(1);}
if(!process.argv.includes('--aplicar')){console.log(`Tudo encaixa: ${grava.length} arquivos. Nada foi gravado.`);process.exit();}
for(const [f,t] of grava)writeFileSync(f,t);
mkdirSync(join(raiz,'assets/texturas'),{recursive:true});
for(const [de,para] of [['escama.png','texturas/relevo-escama.png'],['gelo.png','texturas/relevo-gelo.png'],['skarn.glb','modelos-low-poly/criaturas/skarn.glb']])copyFileSync(join(aqui,'modelo',de),join(raiz,'assets',para));
console.log(`Ligado: ${grava.length} arquivos de código, o modelo do Skarn e duas texturas.`);
