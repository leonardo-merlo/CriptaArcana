// Música e som ambiente do Templo no Deserto. Modo frígio dominante, com a segunda bemol que lembra o Egito, tambor de mão seco e muito ar.
// No máximo quatro vozes, como nos outros mapas, para os avisos se ouvirem.
const DES_RAIZ=[0,0,1,1,0,0,-2,0];
Object.assign(pedraMotivos,{
  'duna':[[0,0],[4,1],[6,4],[10,5],[12,4],[16,1],[22,0]],
  'caravana':[[0,7],[4,8],[6,7],[10,5],[14,4],[18,5],[20,4],[24,1],[28,0]],
  'trono':[[0,0],[8,1],[12,4],[16,1],[24,-2],[28,0]]
});
Object.assign(pedraEstados,{
  'des-calma':gelTrilha({bpm:52,vol:.8,canta:[0,1,4],motivos:['duna','trono'],volume:.24,raizes:DES_RAIZ}),
  'des-oasis':gelTrilha({bpm:60,vol:.8,tambor:[0,10],forca:.14,canta:[0,1,4,5],motivos:['caravana','duna'],volume:.28,raizes:[0,0,5,5,1,1,0,0]}),
  'des-luta':gelTrilha({bpm:88,vol:.8,baixo:[0,10],tambor:[0,6,10],forca:.32,canta:[2,3,6,7],motivos:['caravana','duna'],volume:.28,raizes:DES_RAIZ}),
  'des-sekhet1':gelTrilha({bpm:80,vol:.85,baixo:[0,8],tambor:[0,6,12],forca:.42,coro:true,voz:'sino',canta:[4,5],motivos:['trono','duna'],volume:.24,raizes:[0,0,1,1,0,0,-2,1]}),
  'des-sekhet2':gelTrilha({bpm:100,vol:.85,baixo:[0,6,8],tambor:[0,3,6,10,12],forca:.44,coro:true,canta:[2,3,6,7],motivos:['caravana','trono'],volume:.27,raizes:[0,0,1,1,5,5,1,0],respira:false})
});
Object.assign(pedraReceitas,{
  // Rajada seca: grãos de areia correndo por cima da pedra.
  'amb-areal':[3.4,.5,{v:3},k=>{k.rui(3.1,.32,{de:520,ate:1200+400*k.sorte(),q:1.2,at:1.2});k.rui(2.5,.13,{de:4200,ate:6200,q:.7,em:.5,at:.9});}],
  // Fio de areia que cai de uma fresta do teto.
  'amb-escorre':[2.1,.5,{v:3},k=>{k.rui(1.9,.28,{de:3400,ate:2500,q:1.1,at:.25});k.graos(9,1.5,em=>k.rui(.03,.2,{de:2600+1800*k.sorte(),q:2,em}));}],
  // Laje antiga que se acomoda ao longe.
  'amb-laje':[1.6,.5,{v:3,eco:.6},k=>{k.rui(.9,.4,{de:420,ate:240,q:1.3,at:.2});k.modos(520+160*k.sorte(),'osso',.12,.2,{em:.75});}],
  'areia-puxa':[1.1,.5,{v:2,pri:2,min:.5},k=>{k.rui(1,.6,{de:1400,ate:500,q:1,at:.2});k.graos(8,.8,em=>k.rui(.03,.25,{de:2400,q:1.8,em}));}],
  'areia-sai':[.5,.5,{v:2,pri:2,min:.2},k=>{k.rui(.4,.7,{de:600,ate:1900,q:.9,at:.05});}],
  'lanca-clique':[.35,.75,{v:3,pri:3,min:.1},k=>{k.modos(1450,'osso',.05,.6,{});k.modos(2100,'placa',.08,.25,{em:.09});k.rui(.2,.35,{de:700,ate:400,q:1,em:.05});}],
  'lanca-sobe':[.6,.8,{v:2,pri:3,min:.08,eco:.2},k=>{k.rui(.14,.7,{de:1500,ate:4200,q:.9});for(let i=0;i<3;i++)k.modos(1900+350*i,'placa',.18,.2,{em:.02+i*.02});k.baque(140,.1,.5,{ate:60,em:.05});}]
});
PEDRA_REGIOES.deserto[4]=[
  {vento:.5,tocha:.05,fundo:.2,ev:[['amb-areal',9,19,.32]]},
  {vento:.62,tocha:.04,fundo:.28,ev:[['amb-areal',6,13,.42],['amb-escorre',12,24,.3]]},
  {vento:.24,agua:.4,tocha:.3,fundo:.15,ev:[['amb-areal',18,34,.2]]},
  {vento:.12,tocha:.38,fundo:.42,ev:[['amb-escorre',8,17,.4],['amb-laje',14,28,.35]]},
  {vento:.08,tocha:.34,fundo:.5,ev:[['amb-escorre',10,20,.35],['amb-laje',12,26,.35]]},
  {vento:.2,tocha:.34,fundo:.5,ev:[['amb-escorre',11,22,.35],['amb-areal',16,32,.2]]}
];
// Enquanto ele dorme, a sala fica quase muda.
const desMusica=limpo=>X.boss&&!X.boss.dead?'des-sekhet'+(X.boss.phase||1):!limpo&&X.room!==ESG_FIM&&DES_ROTEIRO[X.room].length?'des-luta':X.room===2?'des-oasis':'des-calma';
