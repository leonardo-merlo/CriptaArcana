// Música e som ambiente da Geleira. Mais aberta e fria que a dos Esgotos: quintas largas, citara rara e silêncio.
// Vale a regra da mistura: no máximo quatro vozes, para os avisos se ouvirem.
const GEL_RAIZ=[0,0,-2,-2,-7,-7,-5,-5];
function gelTrilha({bpm,vol,baixo=[],tambor=[],forca=0,voz='citara',canta,motivos,volume=.3,coro=false,raizes=GEL_RAIZ,respira=true}){
  return {bpm,vol,entra:1.6,sai:1.3,compassos:8,toca(p,t,i,volta){
    const c=p>>4,s=p&15,raiz=raizes[c],comp=240/bpm;
    if(!s&&c%2===0)i[coro?'coro':'manto'](coro?[raiz-12,raiz-5]:[raiz-12,raiz-5,raiz+2],t,comp*2,coro?.03:.03);
    if(baixo.includes(s))i.baixo(raiz-24,t,comp*.22,s?.14:.2);
    if(tambor.includes(s))i.bate('tambor',t,s?forca*.6:forca,.72);
    // Uma volta em cada três fica sem melodia.
    if(canta.includes(c)&&!(respira&&volta%3===2))pedraFrase(p,raiz-(voz==='sino'?12:0),n=>i.bate(voz,t,volume,n),pedraMotivos[motivos[volta%2]]);
  }};
}
Object.assign(pedraEstados,{
  'gel-calma':gelTrilha({bpm:46,vol:.8,voz:'sino',canta:[0,1,4],motivos:['desce','resposta'],volume:.2}),
  'gel-refugio':gelTrilha({bpm:58,vol:.8,canta:[0,1,4,5],motivos:['feira','sobe'],volume:.3,raizes:[-4,-4,-2,-2,-9,-9,-4,-4]}),
  'gel-luta':gelTrilha({bpm:78,vol:.8,baixo:[0,10],tambor:[0,6],forca:.32,canta:[2,3,6,7],motivos:['sobe','desce'],volume:.3}),
  'gel-skarn1':gelTrilha({bpm:84,vol:.85,baixo:[0,8],tambor:[0,3,8],forca:.42,coro:true,voz:'sino',canta:[4,5],motivos:['desce','cripta'],volume:.24,raizes:[0,0,1,1,0,0,-4,-5]}),
  'gel-skarn2':gelTrilha({bpm:98,vol:.85,baixo:[0,6,8],tambor:[0,3,8,11],forca:.46,coro:true,voz:'sino',canta:[2,3,6,7],motivos:['cripta','resposta'],volume:.24,raizes:[0,0,1,1,3,3,1,-5],respira:false})
});
Object.assign(pedraReceitas,{
  // O gelo do lago cede ao longe: um estalo e o eco que corre por baixo.
  'amb-gelo':[1.9,.7,{v:3},k=>{const f=520+240*k.sorte();k.ton(f*2.4,.5,.3,{ate:f*.55,at:.004});k.ton(f*1.3,.9,.18,{ate:f*.4,em:.09,at:.02});k.rui(.03,.3,{de:3400,q:1.3});k.rui(1.4,.12,{de:260,ate:120,q:1.4,em:.12,at:.1});}],
  // Rajada que levanta neve seca.
  'amb-rajada':[3.2,.55,{v:3},k=>{k.rui(2.9,.4,{de:380,ate:950+350*k.sorte(),q:1.6,at:1.1});k.rui(2.2,.12,{de:3600,ate:5200,q:.8,em:.5,at:.9});}]
});
PEDRA_REGIOES.geleira[4]=[
  {vento:.42,tocha:.34,fundo:.25,ev:[['amb-rajada',11,22,.3],['amb-range',18,34,.18]]},
  {vento:.6,tocha:.05,fundo:.3,ev:[['amb-rajada',7,15,.4],['lobo-uiva',26,48,.1]]},
  {vento:.16,agua:.45,tocha:.4,fundo:.15,ev:[['amb-rajada',20,38,.18]]},
  {vento:.46,tocha:.05,fundo:.45,ev:[['amb-osso',9,19,.35],['amb-rajada',10,20,.3]]},
  {vento:.3,tocha:.04,fundo:.45,ev:[['amb-gelo',6,14,.4],['amb-rajada',14,28,.25]]},
  {vento:.36,tocha:.22,fundo:.55,ev:[['amb-gelo',8,18,.35],['amb-rajada',13,26,.25]]}
];
const gelMusica=limpo=>X.boss&&!X.boss.dead?'gel-skarn'+(X.boss.phase||1):!limpo&&GEL_ROTEIRO[X.room].length?'gel-luta':X.room===2?'gel-refugio':'gel-calma';
