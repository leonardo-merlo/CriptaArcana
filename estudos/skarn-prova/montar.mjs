// Monta a prova do Skarn a partir de um commit fixo do jogo, sem tocar no testar.html nem no index.html.
//   node estudos/skarn-prova/montar.mjs     gera skarn.html, que abre direto na luta. ?antes mostra como era
//   BASE=<commit> escolhe outro ponto do jogo. O atual já traz as salas ligadas e a câmera mais próxima
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,dirname,basename,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {LIGACOES,NOVOS,SO_PROVA} from './ligacoes.mjs';
const t0=Date.now(),hora=n=>console.log(((Date.now()-t0)/1000).toFixed(1)+' s',n);
const BASE=process.env.BASE||'812fbb1',aqui=dirname(fileURLToPath(import.meta.url)),raiz=join(aqui,'..','..'),tmp=mkdtempSync(join(tmpdir(),'cripta-skarn-'));
try{
  writeFileSync(join(tmp,'jogo.tar'),execFileSync('git',['archive',BASE,'src','build.mjs'],{cwd:raiz,maxBuffer:1e9}));
  execFileSync('tar',['-xf','jogo.tar'],{cwd:tmp});
  hora('fontes');
  const base=JSON.stringify(pathToFileURL(raiz+sep).href);
  writeFileSync(join(tmp,'build.mjs'),readFileSync(join(tmp,'build.mjs'),'utf8').replace(/\r\n/g,'\n').replaceAll("'./pack-",()=>`'${JSON.parse(base)}pack-`)
    .replace(/new URL\('assets\/(.*?), ?import\.meta\.url\)/g,(_,a)=>`new URL('assets/${a},${base})`)
    .replace('const read = name => readFileSync(new URL(name, import.meta.url)',()=>`const read = name => readFileSync(new URL(name, name.startsWith('src/')?import.meta.url:${base})`)
    .replace("model('criaturas/skarn')",()=>`readFileSync(${JSON.stringify(join(aqui,'modelo/skarn.glb'))}).toString('base64')`));
  const ordem=JSON.parse(readFileSync(join(tmp,'src/ordem.json'),'utf8')),png=n=>'data:image/png;base64,'+readFileSync(join(aqui,'modelo',n+'.png')).toString('base64');
  for(const [arquivo,depois] of NOVOS){
    writeFileSync(join(tmp,'src',arquivo),readFileSync(join(aqui,'novos',basename(arquivo)),'utf8').replace('__ACB_ESCAMA__',()=>png('escama')).replace('__ACB_GELO__',()=>png('gelo')));
    const i=ordem.indexOf(depois);if(i<0)throw Error('Não achei '+depois);ordem.splice(i+1,0,arquivo);
  }
  writeFileSync(join(tmp,'src/ordem.json'),JSON.stringify(ordem));
  for(const [arquivo,...pares] of [...SO_PROVA,...LIGACOES]){
    const f=join(tmp,'src',arquivo);let t=readFileSync(f,'utf8').replace(/\r\n/g,'\n');
    for(const [de,para,vezes=1] of pares){const n=t.split(de).length-1;if(n!==vezes){console.error(`${arquivo}: esperava ${vezes} e achei ${n} de: ${de}`);process.exitCode=1;}t=t.replaceAll(de,()=>para);}
    writeFileSync(f,t);
  }
  if(process.exitCode)throw Error('O jogo mudou nesses trechos');
  hora('ligações');
  execFileSync(process.execPath,['build.mjs','--testar'],{cwd:tmp,stdio:'inherit'});
  // A partida e as cartas guardadas da prova ficam separadas das outras páginas.
  hora('jogo montado');
  let html=readFileSync(join(tmp,'testar.html'),'utf8').replace(/<title>[^<]*/,'<title>Cripta Arcana · prova do Skarn');
  html=html.replace('<head>',()=>"<head><script>if(!/geleira/.test(location.search))location.replace(location.pathname+'?sala&expedicao&geleira&skarn'+(location.search?'&'+location.search.slice(1):''))</script>");
  writeFileSync(join(aqui,'skarn.html'),html);hora('gravado');console.log('skarn.html',(html.length/1e6).toFixed(0)+' MB');
}finally{rmSync(tmp,{recursive:true,force:true});}
