// Timbres da Lança da Alvorada e da Foice de Corrente. Mesma mesa e mesmo formato de audio-receitas.js.
{
  // Elos de ferro que batem uns nos outros, espalhados na janela.
  const elos=(k,n,janela,vol=.16,em0=0)=>k.graos(n,janela,em=>k.modos(1700+1900*k.sorte(),'placa',.05,vol,{em:em0+em}));
  Object.assign(pedraReceitas,{
    'lanca-vento':[.36,.85,{v:3,pri:2},k=>{k.rui(.24,.75,{de:900,ate:3800,q:1.5,at:.1});k.rui(.1,.3,{de:5200,q:2,em:.12,at:.02});}],
    'lanca-golpe':[.5,.42,{v:3,pri:3,min:.05,duck:.1},k=>{
      k.rui(.014,.85,{de:3200,q:.7});k.baque(170,.12,.75,{ate:58});k.modos(880,'lamina',.3,.2,{em:.004});k.rui(.09,.4,{de:1600,ate:420,filtro:'lowpass'});}],
    // Três segmentos entram um no outro: três cliques cada vez mais agudos.
    'lanca-recolhe':[.26,.62,{v:3,pri:1,min:.08},k=>{for(let i=0;i<3;i++){k.rui(.01,.5,{de:2400+900*i,q:2,em:.035*i});k.modos(1300+420*i,'placa',.07,.2,{em:.035*i});}}],
    'lanca-giro':[.9,.9,{v:2,pri:2},k=>{k.rui(.7,.95,{de:320,ate:2100,q:1.3,at:.3});k.pulsa(7,.6).rui(.7,.4,{de:1400,ate:2600,q:2,at:.2});k.modos(660,'lamina',.6,.07,{em:.2});}],
    'lanca-estandarte':[2.1,.44,{pri:4,duck:.4,eco:.44},k=>{
      k.rui(.03,1,{de:1900,q:.5});k.baque(92,.5,1,{ate:34});k.rui(.3,.6,{de:1200,ate:160,filtro:'lowpass'});
      [294,370,440,587].forEach((f,i)=>k.ton(f,1.8,.17,{at:.06+.05*i,tipo:'triangle',vib:.004,vibHz:5}));k.modos(587,'sino',1.9,.26,{em:.02});
      k.graos(14,.7,em=>k.modos(2300+1900*k.sorte(),'vidro',.16,.05,{em:.06+em}));}],
    'lanca-pulso':[.8,.24,{pri:2,min:.2,eco:.4},k=>{k.modos(440,'sino',.7,.32);k.ton(220,.5,.3,{ate:233,at:.03,tipo:'triangle'});k.rui(.3,.2,{de:900,ate:3000,q:2,at:.1});}],
    'lanca-horizonte':[1.5,.46,{pri:4,duck:.35,eco:.36},k=>{
      for(let i=0;i<4;i++)k.modos(700+260*i,'placa',.09,.22,{em:.022*i});
      k.rui(.34,1,{de:700,ate:6200,q:1.1,at:.03});k.baque(112,.42,.95,{ate:38,em:.05});k.modos(740,'lamina',1.2,.24,{em:.07});k.ton(370,1,.16,{ate:362,at:.03,em:.06});}],
    'lanca-salto':[.7,.5,{pri:3},k=>{k.baque(140,.12,.6,{ate:60});k.rui(.5,.75,{de:420,ate:2400,q:1.2,at:.16});k.ton(180,.42,.22,{ate:420,at:.12,tipo:'triangle'});for(let i=0;i<3;i++)k.modos(900+240*i,'placa',.06,.14,{em:.05*i});}],
    'lanca-queda':[1.4,.46,{pri:4,duck:.4,eco:.36},k=>{
      k.rui(.03,1,{de:2300,q:.5});k.baque(88,.55,1.1,{ate:31});k.rui(.34,.8,{de:1500,ate:150,filtro:'lowpass'});k.modos(660,'lamina',.8,.16,{em:.01});
      [440,554,659].forEach((f,i)=>k.modos(f,'sino',1,.1,{em:.05*i}));k.graos(10,.35,em=>k.rui(.03,.32,{de:900+1500*k.sorte(),q:1.6,em:.03+em}));}],
    'lanca-roda':[1.9,.75,{pri:4,duck:.2,eco:.3},k=>{
      k.pulsa(14,.85).rui(1.7,1,{de:700,ate:380,q:1.2,at:.08});k.pulsa(14,.6).ton(196,1.6,.2,{ate:147,at:.08,tipo:'triangle'});k.modos(587,'sino',1.2,.12);}],
    'foice-vento':[.42,.9,{v:3,pri:2},k=>{k.rui(.28,.9,{de:620,ate:2900,q:1.4,at:.11});k.modos(1240,'lamina',.22,.04,{em:.1});}],
    'foice-corta':[.5,.42,{v:3,pri:3,min:.05,duck:.1},k=>{
      k.rui(.02,.75,{de:3800,q:.7});k.rui(.17,.6,{de:2600,ate:420,q:.9});k.baque(120,.16,.8,{ate:44});k.modos(1040,'lamina',.26,.14,{em:.006});}],
    'corrente-gira':[.62,1.15,{v:2,pri:2,min:.1},k=>{k.pulsa(9,.8).rui(.52,.8,{de:500,ate:1300,q:1.6,at:.1});elos(k,9,.45,.09);}],
    'corrente-roda':[.3,.95,{v:3,pri:1,min:.12},k=>{k.rui(.26,.8,{de:420,ate:980,q:1.7,at:.1});elos(k,4,.2,.08);}],
    'corrente-lanca':[.5,.46,{v:3,pri:3,min:.06},k=>{k.rui(.2,.8,{de:900,ate:4400,q:1.6,at:.03});elos(k,15,.26,.15);k.baque(190,.06,.4,{ate:90});}],
    'corrente-fisga':[.55,.46,{v:3,pri:3,min:.05,duck:.14},k=>{
      k.rui(.014,.9,{de:2800,q:.6});k.baque(150,.13,.95,{ate:48});k.modos(720,'placa',.24,.24);k.rui(.1,.5,{de:900,ate:260,filtro:'lowpass',em:.01});elos(k,5,.12,.14,.03);}],
    'corrente-puxa':[.48,.42,{v:3,pri:2,min:.06},k=>{elos(k,17,.32,.14);k.rui(.32,.6,{de:2600,ate:480,q:1.3,at:.05});k.ton(120,.24,.3,{ate:210,at:.04});}],
    'foice-elo':[1.5,.44,{pri:4,duck:.25,eco:.36},k=>{
      elos(k,22,.55,.14);k.pulsa(6,.7).ton(87,1.3,.5,{ate:131,at:.3});k.pulsa(6,.6).rui(1.2,.4,{de:300,ate:1100,q:1.8,at:.5});k.modos(311,'sino',1.2,.14);}],
    'foice-elo-quebra':[1,.46,{pri:4,duck:.35,eco:.34},k=>{
      k.rui(.024,1,{de:2600,q:.5});k.baque(96,.45,1.1,{ate:32});k.graos(16,.4,em=>k.modos(1500+2400*k.sorte(),'vidro',.12,.12,{em:.01+em}));elos(k,10,.3,.16,.03);}],
    'foice-ceifa':[1.1,.48,{pri:4,duck:.3,eco:.36},k=>{
      k.rui(.6,1.1,{de:480,ate:3400,q:1.1,at:.09});k.rui(.5,.4,{de:5200,ate:1200,q:2,em:.12,at:.05});k.modos(520,'lamina',.9,.2,{em:.05});k.ton(98,.7,.5,{ate:62,at:.06});}]
  });
}
