// Gera o som seco das versões sem navegador: node gerar.cjs. Grava seco/<versão>-<momento>.f32, em 44100 Hz.
const fs=require('fs'),path=require('path'),le=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// Mesmo sorteio de pedraMesa, com a semente da primeira variante.
const sorteDe=s=>{s=Math.imul(s*7919,0x9E3779B1);return ()=>{s=Math.imul(s,1664525)+1013904223|0;return (s>>>0)/4294967296;};};
const {versoes,soma}=new Function(le('garganta.js')+le('versoes.js')+';return {versoes:rugidoVersoes,soma:pedraFeraSoma}')();
fs.mkdirSync(path.join(__dirname,'seco'),{recursive:true});
for(const v in versoes)for(const m in versoes[v]){
  const a=Date.now(),d=soma(versoes[v][m],sorteDe(1));
  fs.writeFileSync(path.join(__dirname,'seco',v+'-'+m+'.f32'),Buffer.from(d.buffer));console.log(v,m,Date.now()-a+' ms');
}
