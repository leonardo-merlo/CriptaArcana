// aplica-base.mjs pasta : põe a base do mapa contínuo, como está em estudos/mapa-continuo, em uma cópia do jogo
import {readFileSync as r,writeFileSync as w} from 'node:fs';import {pathToFileURL} from 'node:url';
const P='C:/Users/User/AppData/Local/Temp/claude/s/177669125512/scratchpad/base-retrato/',T=process.argv[2]+'/src/';
const {LIGACOES,NOVOS}=await import(pathToFileURL(P+'ligacoes.mjs').href);
const o=JSON.parse(r(T+'ordem.json','utf8'));for(const [a,d] of NOVOS){w(T+a,r(P+'novos/'+a.split('/').pop()));o.splice(o.indexOf(d)+1,0,a);}w(T+'ordem.json',JSON.stringify(o,null,2)+'\n');
for(const [a,...ps] of LIGACOES){let t=r(T+a,'utf8').replace(/\r\n/g,'\n');for(let [de,para,v=1] of ps){const n=t.split(de).length-1;if(n!==v)throw Error(a+' '+n+' '+de);t=t.replaceAll(de,()=>para);}w(T+a,t);}
console.log('base aplicada');
