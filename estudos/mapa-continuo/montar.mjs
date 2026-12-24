// Monta a prova do mapa contínuo em estudos/mapa-continuo/jogar.html, a partir do código atual do jogo.
// Copia as fontes para uma pasta temporária, aplica as ligações abaixo e gera lá. Nada do jogo é alterado.
//   node estudos/mapa-continuo/montar.mjs
import {cpSync,readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,dirname,basename,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {LIGACOES,NOVOS} from './ligacoes.mjs';
const aqui=dirname(fileURLToPath(import.meta.url)),raiz=join(aqui,'..','..'),tmp=mkdtempSync(join(tmpdir(),'cripta-continuo-'));
try{
  cpSync(join(raiz,'src'),join(tmp,'src'),{recursive:true});
  // A montagem de sempre, com src e saída na pasta temporária. Modelos, ícones e bibliotecas são lidos do jogo.
  const base=JSON.stringify(pathToFileURL(raiz+sep).href);
  const build=readFileSync(join(raiz,'build.mjs'),'utf8').replaceAll("'./pack-",()=>`'${JSON.parse(base)}pack-`)
    .replace(/new URL\('assets\/([^)]*?), ?import\.meta\.url\)/g,(_,a)=>`new URL('assets/${a},${base})`)
    .replace('const read = name => readFileSync(new URL(name, import.meta.url)',()=>`const read = name => readFileSync(new URL(name, name.startsWith('src/')?import.meta.url:${base})`);
  writeFileSync(join(tmp,'build.mjs'),build);
  const ordem=JSON.parse(readFileSync(join(tmp,'src/ordem.json'),'utf8'));
  for(const [arquivo,depois] of NOVOS){
    writeFileSync(join(tmp,'src',arquivo),readFileSync(join(aqui,'novos',basename(arquivo))));
    const i=ordem.indexOf(depois);if(i<0)throw Error('Não achei '+depois);ordem.splice(i+1,0,arquivo);
  }
  writeFileSync(join(tmp,'src/ordem.json'),JSON.stringify(ordem,null,2)+'\n');
  for(const [arquivo,...pares] of LIGACOES){
    const f=join(tmp,'src',arquivo);let t=readFileSync(f,'utf8').replace(/\r\n/g,'\n');
    for(const [de,para,vezes=1] of pares){
      const n=t.split(de).length-1;if(n!==vezes)throw Error(`${arquivo}: esperava ${vezes} e achei ${n} de: ${de}`);
      t=t.replaceAll(de,()=>para);
    }
    writeFileSync(f,t);
  }
  execFileSync(process.execPath,['build.mjs','--testar'],{cwd:tmp,stdio:'inherit'});
  const html=readFileSync(join(tmp,'testar.html'),'utf8').replace(/<title>[^<]*/,'<title>Cripta Arcana · prova do mapa contínuo')
    // Abrir o arquivo já entra na prova.
    .replace('<head>',()=>"<head><script>if(!location.search)location.replace(location.pathname+'?sala&expedicao')</script>");
  if(!html.includes("location.replace(location.pathname+'?sala&expedicao')"))throw Error('Sem entrada direta');
  writeFileSync(join(aqui,'jogar.html'),html);console.log('jogar.html',(html.length/1e6).toFixed(0)+' MB');
}finally{rmSync(tmp,{recursive:true,force:true});}
