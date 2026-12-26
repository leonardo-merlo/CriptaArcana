// Monta uma cópia do jogo com o mapa contínuo. O código do jogo vem de um commit fixo, para o trabalho de outras frentes não entrar pela metade.
//   node estudos/mapa-continuo/montar.mjs deserto     gera deserto.html, que abre direto nesse mapa
//   BASE=<commit> escolhe outro ponto do jogo
//   RASCUNHO=1 grava em rascunho/, sem tocar na página que o Léo joga. Com a mesma variável, os testes leem de lá
//   LIGADO=<arquivo> grava ali o testar.html como ficaria com a base ligada, para rodar os testes do projeto
import {mkdirSync,readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,dirname,basename,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {LIGACOES,NOVOS,SO_COPIA} from './ligacoes.mjs';
const BASE=process.env.BASE||'e2602d9',mapa=process.argv[2]||'prisao',saida=(process.env.RASCUNHO?'rascunho/':'')+mapa+'.html';
const aqui=dirname(fileURLToPath(import.meta.url)),raiz=join(aqui,'..','..'),tmp=mkdtempSync(join(tmpdir(),'cripta-continuo-'));
try{
  writeFileSync(join(tmp,'jogo.tar'),execFileSync('git',['archive',BASE,'src','build.mjs'],{cwd:raiz,maxBuffer:1e9}));
  execFileSync('tar',['-xf','jogo.tar'],{cwd:tmp});
  // A montagem de sempre, com src e saída na pasta temporária. Modelos, ícones e bibliotecas são lidos do jogo.
  const base=JSON.stringify(pathToFileURL(raiz+sep).href);
  const build=readFileSync(join(tmp,'build.mjs'),'utf8').replace(/\r\n/g,'\n').replaceAll("'./pack-",()=>`'${JSON.parse(base)}pack-`)
    .replace(/new URL\('assets\/([^)]*?), ?import\.meta\.url\)/g,(_,a)=>`new URL('assets/${a},${base})`)
    .replace('const read = name => readFileSync(new URL(name, import.meta.url)',()=>`const read = name => readFileSync(new URL(name, name.startsWith('src/')?import.meta.url:${base})`);
  writeFileSync(join(tmp,'build.mjs'),build);
  const ordem=JSON.parse(readFileSync(join(tmp,'src/ordem.json'),'utf8'));
  for(const [arquivo,depois] of NOVOS){
    writeFileSync(join(tmp,'src',arquivo),readFileSync(join(aqui,'novos',basename(arquivo))));
    const i=ordem.indexOf(depois);if(i<0)throw Error('Não achei '+depois);ordem.splice(i+1,0,arquivo);
  }
  writeFileSync(join(tmp,'src/ordem.json'),JSON.stringify(ordem,null,2)+'\n');
  for(const [arquivo,...pares] of [...LIGACOES,...process.env.LIGADO?[]:SO_COPIA]){
    const f=join(tmp,'src',arquivo);let t=readFileSync(f,'utf8').replace(/\r\n/g,'\n');
    for(const [de,para,vezes=1] of pares){
      const n=t.split(de).length-1;if(n!==vezes){console.error(`${arquivo}: esperava ${vezes} e achei ${n} de: ${de}`);process.exitCode=1;}
      t=t.replaceAll(de,()=>para);
    }
    writeFileSync(f,t);
  }
  if(process.exitCode)throw Error('O jogo mudou nesses trechos');
  execFileSync(process.execPath,['build.mjs','--testar'],{cwd:tmp,stdio:'inherit'});
  if(process.env.LIGADO){writeFileSync(process.env.LIGADO,readFileSync(join(tmp,'testar.html')));console.log('ligado');}
  else{
  const alvo='?sala&expedicao'+(mapa==='prisao'?'':'&'+mapa),html=readFileSync(join(tmp,'testar.html'),'utf8').replace(/<title>[^<]*/,'<title>Cripta Arcana · mapa contínuo · '+mapa)
    // Abrir o arquivo já entra no mapa.
    .replace('<head>',()=>"<head><script>if(!location.search)location.replace(location.pathname+'"+alvo+"')</script>");
  if(!html.includes("location.pathname+'"+alvo))throw Error('Sem entrada direta');
  mkdirSync(dirname(join(aqui,saida)),{recursive:true});writeFileSync(join(aqui,saida),html);console.log(saida,(html.length/1e6).toFixed(0)+' MB');
  }
}finally{rmSync(tmp,{recursive:true,force:true});}
