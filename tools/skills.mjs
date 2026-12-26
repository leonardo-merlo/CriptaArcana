// Fonte no Claude Code. A cópia física também funciona em Windows sem links simbólicos.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
const names='character boss weapon vfx environment animation visual-review'.split(' ');
for(const suffix of names){
  const name='cripta-'+suffix;
  const path=folder=>resolve(root,folder,'skills',name,'SKILL.md');
  const src=path('.claude'),dst=path('.agents');
  const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
  const s=read(src);
  const header=/^---\nname: ([a-z-]+)\ndescription: ([^:\n]+)\n---\n/.exec(s);
  if(!header||header[1]!==name||header[2].length>1024)throw Error('Cabeçalho inválido '+name);
  if(process.argv.includes('--sync')){
    mkdirSync(dirname(dst),{recursive:true});
    if(!existsSync(dst)||read(dst)!==s)writeFileSync(dst,s);
  }
  if(!existsSync(dst)||read(dst)!==s)throw Error('Cópia divergente '+dst);
  console.log(name+' OK');
}
export function checkLinks(file){
  for(const [,url] of readFileSync(file,'utf8').matchAll(/\]\(([^)]+)\)/g)){
    if(/^(https?:|#)/.test(url))continue;
    const target=resolve(dirname(file),url.split('#')[0]);
    if(!existsSync(target))throw Error('Link ausente em '+file+' para '+target);
  }
}
import {readdirSync} from 'node:fs';
for(const folder of ['docs/art-bible','docs/desenvolvimento','docs/revisoes-visuais','.claude/skills','.agents/skills']){
  for(const child of readdirSync(resolve(root,folder),{recursive:true}))
    if(child.endsWith('.md')&&(!folder.startsWith('.')||child.startsWith('cripta-')))checkLinks(resolve(root,folder,child));
}
console.log('Links locais OK');
