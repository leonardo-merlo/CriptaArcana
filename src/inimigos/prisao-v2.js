// Corpos esculpidos no Blender para os inimigos da prisão. As juntas são as do modelo anterior: poses e golpes não mudam.
// Só na página de teste. O jogo principal continua com os corpos feitos por código.
const prisaoLe=async dados=>emTeste&&expedicao?await loadPreviewModel(dados):null;
const PRISAO_GLB={preso:await prisaoLe('__CORROMPIDO__'),carrasco:await prisaoLe('__EXECUTOR__'),osso:await prisaoLe('__ESQUELETO__'),chaves:await prisaoLe('__CARCEREIRO__')};
// brilho(r,g,b): parcela da própria cor emitida como luz, para o que acende no aviso do golpe.
const PRISAO_BRILHO={preso:(r,g,b)=>b>g*2.2&&b>r*1.15?.28:0};
function prisaoBoneco(id,rugosidade,antigo){
  return PRISAO_GLB[id]?esgBonecoGlb('prisao-'+id,PRISAO_GLB[id],rugosidade,PRISAO_BRILHO[id]):antigo();
}
// A tocha puxa os cinzas para o marrom. Aqui o cinza dos dois gigantes fica mais frio; ouro, vermelho e fogo não mudam.
for(const id of ['carrasco','chaves'])PRISAO_GLB[id]?.traverse(o=>{
  const c=o.geometry?.attributes.color;if(!c||/_luz$/.test(o.name))return;
  for(let i=0;i<c.count;i++){const r=c.getX(i),g=c.getY(i),b=c.getZ(i),m=Math.max(r,g,b);if(m-Math.min(r,g,b)<m*.45){const k=(r+g+b)/3;c.setXYZ(i,k*.74,k*.98,Math.min(1,k*1.36));}}
  c.needsUpdate=true;
});
// Para os gigantes, montados com uma peça rígida por junta: devolve a forma nova que tem o nome da peça.
function prisaoPeca(nome){
  for(const id of ['carrasco','chaves']){const m=PRISAO_GLB[id]?.getObjectByName(nome)||PRISAO_GLB[id]?.getObjectByName(nome+'_luz');if(m)return m.geometry;}
}
