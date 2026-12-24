// Timbres do Martelo Rúnico e do Arco Lunar. Mesma mesa e mesmo formato de audio-receitas.js.
// As três versões do voo da flecha, da mais discreta à mais presente: [volume, receita]. ARCO_SOPRO escolhe a que toca.
const ARCO_SOPRO=0,ARCO_SOPROS=[
  [.13,k=>k.sopro(.5+.06*k.sorte(),1,{de:760+90*k.sorte(),q:.55,pico:.42})],
  [.2,k=>{const v=.95+.1*k.sorte();k.sopro(.56,.9,{de:1050*v,ate:900*v,q:.6,pico:.38});k.sopro(.44,.32,{de:2700*v,ate:2400*v,q:.7,pico:.4,em:.03});}],
  [.26,k=>{const v=.95+.1*k.sorte();k.sopro(.66,.75,{de:900*v,ate:800*v,q:.6,pico:.35});k.pulsa(24,.35).sopro(.6,1.1,{de:1650*v,ate:1480*v,q:6,pico:.38,em:.02});}]
];
Object.assign(pedraReceitas,{
  // Martelo: pedra e gelo, com grave no impacto
  'martelo-vento':[.5,.62,{v:3,pri:2},k=>{
    k.rui(.38,.95,{de:210,ate:980,q:1.2,at:.16});k.rui(.24,.28,{de:900,ate:2300,q:1,at:.12,em:.08});k.ton(92,.36,.5,{ate:58,at:.13});
  }],
  'martelo-golpe':[.42,.42,{v:3,pri:3,min:.05,duck:.12},k=>{
    k.rui(.018,.8,{de:2100,q:.6});k.baque(128,.24,1,{ate:40});k.modos(540,'osso',.12,.5);k.rui(.12,.55,{de:800,ate:200,filtro:'lowpass'});
    k.graos(5,.16,em=>k.modos(2100+1700*k.sorte(),'vidro',.07,.1,{em:.02+em}));
  }],
  'martelo-esmaga':[1.15,.46,{v:2,pri:4,min:.08,duck:.4,eco:.34},k=>{
    k.rui(.03,1,{de:2400,q:.5});k.baque(84,.62,1.1,{ate:29});k.ton(52,.6,.7,{ate:31});
    k.rui(.38,.9,{de:1500,ate:140,filtro:'lowpass'});
    k.graos(9,.34,em=>k.rui(.03,.42,{de:700+1500*k.sorte(),q:1.6,em:.03+em}));
    k.graos(14,.6,em=>k.modos(1500+2700*k.sorte(),'vidro',.14,.13,{em:.03+em}));
  }],
  'martelo-gira':[.24,.42,{v:2,pri:1,min:.1},k=>{k.rui(.2,.8,{de:360,ate:760,q:2,at:.08});k.ton(118,.18,.3,{ate:96,at:.07});}],
  'martelo-pega':[.34,.5,{pri:3},k=>{
    k.rui(.05,.7,{de:900,q:.8});k.baque(150,.13,.8,{ate:64});k.modos(780,'placa',.24,.16,{em:.01});k.modos(2350,'vidro',.2,.08,{em:.03});
  }],
  'martelo-bigorna':[1.35,.4,{pri:4,duck:.25,eco:.36},k=>{
    k.modos(311,'placa',1.1,.34);k.modos(1245,'lamina',.7,.12,{em:.004});
    k.pulsa(8,.8).rui(1,.55,{de:260,ate:1300,q:1.6,at:.75});k.ton(62,1.05,.5,{ate:124,at:.7});k.ton(233,1,.14,{ate:466,at:.8,tipo:'triangle'});
  }],
  'martelo-fenda':[1.05,.46,{pri:4,duck:.3,eco:.3},k=>{
    for(let i=0;i<7;i++){const em=.055*i;k.baque(118-7*i,.2,.62-.03*i,{ate:44,em});k.rui(.09,.6,{de:1300-90*i,ate:260,filtro:'lowpass',em});k.rui(.018,.45,{de:2700+260*i,q:1.2,em});}
    [587,880,1175].forEach((f,i)=>k.modos(f,'vidro',.4,.08,{em:.1+.1*i}));
  }],
  'martelo-avalanche':[.95,.6,{pri:4,duck:.25},k=>{
    k.pulsa(19,.55).rui(.8,1.1,{de:180,ate:720,q:.8,filtro:'lowpass',at:.14});k.rui(.62,.42,{de:900,ate:3600,q:1.1,at:.3});
    k.graos(16,.7,em=>k.modos(1700+2100*k.sorte(),'vidro',.08,.09,{em}),1);k.ton(70,.62,.45,{ate:48,at:.08});
  }],
  // Flecha: só ar. Sem corda, sem ataque e sem varredura de agudos, que lembravam um chicote.
  'arco-tensao':[.36,.12,{v:3,pri:1},k=>{k.sopro(.34,1,{de:420,q:.8,pico:.6});}],
  'arco-solta':[.7,ARCO_SOPROS[ARCO_SOPRO][0],{v:4,pri:2,min:.05,eco:.1},k=>ARCO_SOPROS[ARCO_SOPRO][1](k)],
  // Só quando acerta alguém ou uma parede: um toque macio.
  'arco-impacto':[.16,.1,{v:3,pri:1,min:.05,eco:.05},k=>{k.sopro(.13,1,{de:480,q:.7,pico:.3});k.ton(150,.12,.3,{ate:120,at:.03});}],
  'arco-estrela':[.6,.3,{v:3,pri:2,min:.06,eco:.42},k=>{
    k.rui(.11,.4,{de:6400,ate:1900,q:3,at:.05});k.modos([1175,1397,1760][Math.floor(k.sorte()*3)],'sino',.44,.26,{em:.09});k.baque(170,.07,.3,{ate:80,em:.09});
  }],
  'arco-lua':[1.9,.46,{pri:4,duck:.4,eco:.45},k=>{
    k.rui(.03,1,{de:2200,q:.5});k.baque(98,.5,.9,{ate:37});k.rui(.85,.75,{de:5200,ate:520,q:1.1,at:.012});
    [294,440,587,880].forEach((f,i)=>k.ton(f,1.55-.15*i,.2-.03*i,{at:.012,vib:.004,vibHz:5}));k.modos(587,'sino',1.7,.3,{em:.01});
    k.graos(12,1.1,em=>k.modos(2100+2300*k.sorte(),'vidro',.16,.05,{em:.12+em}),1);
  }],
  'arco-laco':[1.1,.44,{pri:4,eco:.4},k=>{
    [0,.07,.14].forEach((em,i)=>{k.rui(.12,.5,{de:1500+600*i,ate:4200,q:2.6,at:.03,em});k.modos([784,988,1175][i],'sino',.75,.18,{em:em+.03});});
    k.ton(392,.8,.16,{ate:196,at:.05,em:.14,tipo:'triangle',vib:.02,vibHz:7});k.baque(130,.16,.5,{ate:56,em:.2});
  }],
  'arco-ricochete':[.42,.34,{v:2,pri:2,min:.05,eco:.36},k=>{k.rui(.012,.6,{de:4600,q:1});k.modos(1976,'vidro',.32,.3);k.ton(1976,.2,.14,{ate:2637,at:.004});}],
  'arco-eclipse':[2.4,.46,{pri:4,duck:.38,eco:.48},k=>{
    k.ton(73,2.1,.5,{ate:55,at:.3});[220,261.6,329.6,415.3].forEach((f,i)=>k.pulsa(1.6+.4*i,.6).ton(f,2.1,.15,{at:.45,tipo:'triangle'}));
    k.modos(440,'sino',2,.26,{em:.05});k.rui(1.2,.35,{de:4800,ate:380,q:2,at:.45});k.baque(78,.5,.6,{ate:33,em:.05});
  }]
});
