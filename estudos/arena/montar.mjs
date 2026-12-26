// Monta uma cópia do jogo com a arena, sem tocar no testar.html.
//   node estudos/arena/montar.mjs            gera arena.html, que abre no acampamento
//   BASE=<commit> escolhe outro ponto do jogo. FONTE=<pasta> usa a src e o build.mjs de uma cópia de trabalho
import {cpSync,readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,dirname,basename,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {LIGACOES,NOVOS} from './ligacoes.mjs';
const aqui=dirname(fileURLToPath(import.meta.url)),raiz=join(aqui,'..','..'),tmp=mkdtempSync(join(tmpdir(),'cripta-arena-'));
try{
  if(process.env.FONTE){for(const n of ['src','build.mjs'])cpSync(join(process.env.FONTE,n),join(tmp,n),{recursive:true});}
  else{
    writeFileSync(join(tmp,'jogo.tar'),execFileSync('git',['archive',process.env.BASE||'23c750e','src','build.mjs'],{cwd:raiz,maxBuffer:1e9}));
    execFileSync('tar',['-xf','jogo.tar'],{cwd:tmp});
  }
  const base=JSON.stringify(pathToFileURL((process.env.FONTE||raiz)+sep).href);
  writeFileSync(join(tmp,'build.mjs'),readFileSync(join(tmp,'build.mjs'),'utf8').replace(/\r\n/g,'\n').replaceAll("'./pack-",()=>`'${JSON.parse(base)}pack-`)
    .split('\n').map(l=>l.includes("new URL('assets/")?l.replaceAll('import.meta.url',()=>base):l).join('\n')
    .replace('const read = name => readFileSync(new URL(name, import.meta.url)',()=>`const read = name => readFileSync(new URL(name, name.startsWith('src/')?import.meta.url:${base})`));
  const ordem=JSON.parse(readFileSync(join(tmp,'src/ordem.json'),'utf8'));
  for(const [arquivo,depois] of NOVOS){
    writeFileSync(join(tmp,'src',arquivo),readFileSync(join(aqui,basename(arquivo))));
    const i=ordem.indexOf(depois);if(i<0)throw Error('Não achei '+depois);if(!ordem.includes(arquivo))ordem.splice(i+1,0,arquivo);
  }
  writeFileSync(join(tmp,'src/ordem.json'),JSON.stringify(ordem,null,2)+'\n');
  for(const [arquivo,...pares] of LIGACOES){
    const f=join(tmp,'src',arquivo);let t=readFileSync(f,'utf8').replace(/\r\n/g,'\n');
    for(const [de,para,vezes=1] of pares){if(t.includes(para))continue; /* a base já tem a troca */ const n=t.split(de).length-1;if(n!==vezes)throw Error(`${arquivo}: esperava ${vezes} e achei ${n} de: ${de}`);t=t.replaceAll(de,()=>para);}
    writeFileSync(f,t);
  }
  execFileSync(process.execPath,['build.mjs','--testar'],{cwd:tmp,stdio:'inherit'});
  let html=readFileSync(join(tmp,'testar.html'),'utf8').replace(/<title>[^<]*/,'<title>Cripta Arcana · arena de treino · em teste');
  // A cópia guarda tudo em chaves próprias: a partida do Léo no testar.html fica como está.
  for(const nome of ['expedicao','jornada']){const de=`'cripta-arcana-${nome}'+(emTeste?'-teste':'')`;if(!html.includes(de))throw Error('Não achei a chave '+nome);html=html.replaceAll(de,()=>`'cripta-arcana-${nome}-arena'`);}
  html=html.replace('<head>',()=>"<head><script>if(!location.search)location.replace(location.pathname+'?sala&expedicao&acampamento')</script>");
  writeFileSync(join(aqui,'arena.html'),html);console.log('arena.html',(html.length/1e6).toFixed(0)+' MB');
}finally{rmSync(tmp,{recursive:true,force:true});}
