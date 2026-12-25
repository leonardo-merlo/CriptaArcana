// Monta a página de teste do acampamento. O código do jogo vem de um commit fixo, para o trabalho das outras frentes não entrar pela metade.
//   node estudos/acampamento/montar.mjs            gera jogar.html, que abre direto no acampamento
//   node estudos/acampamento/montar.mjs --patch    gera também acampamento.patch contra o mesmo commit
//   PASTA=<pasta> guarda o jogo montado ali, com testar.html e index.html, para rodar os testes
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync,cpSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,dirname,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {LIGACOES,NOVOS,MONTAGEM,TESTES} from './ligacoes.mjs';
const BASE=process.env.BASE||'515561e',aqui=dirname(fileURLToPath(import.meta.url)),raiz=join(aqui,'..','..'),tmp=mkdtempSync(join(tmpdir(),'cripta-acampamento-'));
const git=(...a)=>execFileSync('git',['-c','core.autocrlf=false',...a],{cwd:tmp,maxBuffer:1e9});
const le=f=>readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function troca(f,pares){
  let t=le(f);
  for(const [de,para,vezes=1] of pares){const n=t.split(de).length-1;if(n!==vezes){console.error(`${f}: esperava ${vezes} e achei ${n} de: ${de}`);process.exitCode=1;}t=t.replaceAll(de,()=>para);}
  writeFileSync(f,t);
}
try{
  writeFileSync(join(tmp,'jogo.tar'),execFileSync('git',['-c','core.autocrlf=false','archive',BASE,'src','build.mjs','tests','tools'],{cwd:raiz,maxBuffer:1e9}));
  execFileSync('tar',['-xf','jogo.tar'],{cwd:tmp});rmSync(join(tmp,'jogo.tar'));
  const patch=process.argv.includes('--patch');
  if(patch){git('init','-q');git('add','-A');git('-c','user.name=base','-c','user.email=base@local','commit','-qm','base');}
  cpSync(join(aqui,'novos'),tmp,{recursive:true,filter:f=>!f.endsWith('.py')&&!f.endsWith('.css')});
  const css=join(tmp,'src/interface/pedra.css');{const novo=le(css).trimEnd()+'\n'+le(join(aqui,'novos/src/interface/acampamento.css'));writeFileSync(css,novo);}
  const ordem=JSON.parse(readFileSync(join(tmp,'src/ordem.json'),'utf8'));
  for(const [arquivo,depois] of NOVOS){const i=ordem.indexOf(depois);if(i<0)throw Error('Não achei '+depois);ordem.splice(i+1,0,arquivo);}
  {const f=join(tmp,'src/ordem.json'),novo=JSON.stringify(ordem,null,2)+'\n';writeFileSync(f,novo);}
  for(const [arquivo,...pares] of LIGACOES)troca(join(tmp,'src',arquivo),pares);
  troca(join(tmp,'build.mjs'),MONTAGEM);
  for(const [arquivo,...pares] of TESTES)troca(join(tmp,'tests',arquivo),pares);
  if(process.exitCode)throw Error('O jogo mudou nesses trechos');
  if(patch){git('add','-A');writeFileSync(join(aqui,'acampamento.patch'),git('diff','--cached','--','src','build.mjs','tests'));console.log('acampamento.patch');}
  // A montagem de sempre. Modelos, ícones e bibliotecas são lidos do jogo; os dois modelos novos, desta pasta.
  const base=JSON.stringify(pathToFileURL(raiz+sep).href),novos=JSON.stringify(pathToFileURL(join(aqui,'novos')+sep).href);
  const b=join(tmp,'build.mjs');
  writeFileSync(b,le(b).replaceAll("'./pack-",()=>`'${JSON.parse(base)}pack-`)
    .replace(/new URL\('assets\/([^)]*?), ?import\.meta\.url\)/g,(_,a)=>`new URL('assets/${a},${a.includes('+name+')?`(name==='ferreira'||name==='cenario/acampamento'?${novos}:${base})`:base})`)
    .replace('const read = name => readFileSync(new URL(name, import.meta.url)',()=>`const read = name => readFileSync(new URL(name, name.startsWith('src/')?import.meta.url:${base})`));
  execFileSync(process.execPath,['build.mjs','--testar'],{cwd:tmp,stdio:'inherit'});
  const puro=readFileSync(join(tmp,'testar.html'),'utf8');
  if(process.env.PASTA){mkdirSync(process.env.PASTA,{recursive:true});for(const p of ['src','tests','tools'])cpSync(join(tmp,p),join(process.env.PASTA,p),{recursive:true});writeFileSync(join(process.env.PASTA,'testar.html'),puro);}
  // A página de teste guarda tudo em chaves próprias: a partida e os níveis do Léo no testar.html ficam como estão.
  const alvo='?sala&expedicao&acampamento&prova';
  let html=puro.replace(/<title>[^<]*/,'<title>Cripta Arcana · acampamento · em teste');
  {const de="const ACA_SALVO='cripta-arcana-expedicao'+(emTeste?'-teste':'')+'-acampamento';";if(html.split(de).length!==2)throw Error('Não achei a chave do acampamento');html=html.replace(de,()=>"const ACA_SALVO='cripta-arcana-expedicao-acampamento';");}
  for(const nome of ['expedicao','jornada']){const de=`'cripta-arcana-${nome}'+(emTeste?'-teste':'')`;if(html.split(de).length!==2)throw Error('Não achei a chave '+nome);html=html.replace(de,()=>`'cripta-arcana-${nome}-acampamento'`);}
  html=html.replace('<head>',()=>`<head><script>if(!location.search)location.replace(location.pathname+'${alvo}')</script>`);
  writeFileSync(join(aqui,'jogar.html'),html);console.log('jogar.html',(html.length/1e6).toFixed(0)+' MB');
}finally{rmSync(tmp,{recursive:true,force:true});}
