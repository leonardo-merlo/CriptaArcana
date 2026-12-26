// Música e som ambiente da Floresta Antiga. Modo dórico, claro e calmo: sino de madeira, flauta de ar e tambor baixo.
// No máximo quatro vozes, como nos outros mapas, para os avisos se ouvirem.
const FLR_RAIZ=[0,0,5,5,-2,-2,0,0];
Object.assign(pedraMotivos,{
  'folha':[[0,0],[6,3],[8,5],[14,7],[18,5],[22,3],[28,0]],
  'riacho':[[0,7],[4,9],[8,7],[12,5],[18,3],[20,5],[26,0]],
  'seiva':[[0,0],[10,3],[14,2],[20,-2],[28,0]]
});
Object.assign(pedraEstados,{
  'flr-calma':gelTrilha({bpm:58,vol:.8,canta:[0,1,4,5],motivos:['folha','riacho'],volume:.24,raizes:FLR_RAIZ}),
  'flr-druida':gelTrilha({bpm:54,vol:.8,canta:[0,1,2,4,5],motivos:['riacho','folha'],volume:.27,raizes:[0,0,5,5,3,3,0,0]}),
  'flr-luta':gelTrilha({bpm:92,vol:.8,baixo:[0,8],tambor:[0,6,8,14],forca:.3,canta:[2,3,6,7],motivos:['folha','riacho'],volume:.26,raizes:FLR_RAIZ}),
  'flr-syl1':gelTrilha({bpm:76,vol:.85,baixo:[0,8],tambor:[0,8,12],forca:.38,coro:true,voz:'sino',canta:[0,1,4,5],motivos:['seiva','folha'],volume:.24,raizes:[0,0,-2,-2,5,5,0,0]}),
  'flr-syl2':gelTrilha({bpm:98,vol:.85,baixo:[0,6,8],tambor:[0,4,8,10,14],forca:.42,coro:true,canta:[2,3,6,7],motivos:['seiva','riacho'],volume:.26,raizes:[0,0,-2,-2,3,3,-4,0],respira:false})
});
Object.assign(pedraReceitas,{
  // Vento que passa pela copa: um sopro só, sem folha solta.
  'amb-copa':[3.6,.5,{v:3},k=>{k.rui(3.2,.26,{de:1500,ate:2600+500*k.sorte(),q:.8,at:1.3});k.rui(2.6,.1,{de:3400,ate:4400,q:.7,em:.4,at:1.1});}],
  // Passarinho longe: três ou quatro notas curtas que escorregam.
  'amb-passaro':[1.5,.5,{v:3,eco:.5},k=>{const f=1900+500*k.sorte();for(let i=0;i<3+(k.sorte()>.5?1:0);i++)k.ton(f*(1+.12*(i%2)),.09,.16,{ate:f*(1.18-.1*(i%2)),em:.16*i+.02,at:.02});}],
  'mata-mexe':[.6,.5,{v:2,pri:2,min:.2},k=>{k.rui(.45,.4,{de:1700,ate:3200,q:.8,at:.06});k.graos(9,.4,em=>k.rui(.04,.24,{de:2800,q:1.5,em}));}],
  // Raiz viva: a terra range e solta torrões, a raiz sobe com madeira e baque, e desce com terra.
  'raiz-treme':[1.2,.8,{v:2,pri:4,min:.2},k=>{k.rui(1,.5,{de:240,ate:520,q:1.1,at:.3});for(let i=0;i<5;i++)k.modos(260+45*i,'osso',.07,.3,{em:.12+.19*i});}],
  'raiz-sobe':[.9,.85,{v:2,pri:4,min:.15,eco:.2},k=>{k.baque(110,.18,.7,{ate:52});k.modos(330,'osso',.2,.5,{em:.02});k.modos(470,'osso',.14,.3,{em:.09});k.rui(.4,.5,{de:700,ate:1800,q:.8,at:.03});}],
  'raiz-desce':[.8,.6,{v:2,pri:2,min:.2},k=>{k.rui(.65,.5,{de:900,ate:300,q:.9,at:.08});k.modos(240,'osso',.12,.25,{em:.1});}],
  'raiz-quebra':[.9,.9,{v:2,pri:4,min:.15,eco:.2},k=>{k.rui(.09,.8,{de:2400,ate:1100,q:.7});for(let i=0;i<4;i++)k.modos(520+130*i,'osso',.09,.42,{em:.02+.06*i});k.baque(130,.14,.5,{ate:62});k.graos(9,.5,em=>k.rui(.04,.3,{de:1500,q:1.3,em}));}],
  // Flor do sono: quatro sinos que sobem no aviso, um sopro quando solta o pólen.
  'flor-abre':[1.9,.8,{v:2,pri:4,min:.3,eco:.5},k=>{[523,659,784,988].forEach((f,i)=>k.modos(f,'sino',.6,.3,{em:.05+.32*i}));}],
  'flor-solta':[1.5,.7,{v:2,pri:3,min:.3,eco:.4},k=>{k.rui(1.2,.38,{de:2600,ate:1300,q:.7,at:.18});k.modos(784,'sino',.7,.2,{em:.04});k.modos(587,'sino',.8,.18,{em:.2});}],
  'sono-cai':[1.1,.7,{v:2,pri:3,min:.3},k=>{[659,523,392].forEach((f,i)=>k.modos(f,'sino',.45,.26,{em:.18*i}));}]
});
PEDRA_REGIOES.floresta[4]=[
  {vento:.34,agua:.1,tocha:0,fundo:.12,ev:[['amb-copa',9,18,.32],['amb-passaro',8,20,.26]]},
  {vento:.36,agua:.12,tocha:0,fundo:.14,ev:[['amb-copa',8,17,.34]]},
  {vento:.16,agua:.34,tocha:0,fundo:.22,ev:[]},
  {vento:.3,agua:.14,tocha:0,fundo:.18,ev:[['amb-copa',10,20,.3],['amb-passaro',14,30,.2]]},
  {vento:.24,agua:.4,tocha:.18,fundo:.1,ev:[['amb-passaro',9,20,.26],['amb-copa',14,28,.24]]},
  {vento:.24,agua:.1,tocha:0,fundo:.36,ev:[['amb-copa',12,24,.28]]}
];
// Enquanto ela dorme, a sala fica quase muda.
const flrMusica=limpo=>X.boss&&!X.boss.dead?'flr-syl'+(X.boss.phase||1):!limpo&&X.room!==ESG_FIM&&FLR_ROTEIRO[X.room].length?'flr-luta':X.room===4?'flr-druida':'flr-calma';
