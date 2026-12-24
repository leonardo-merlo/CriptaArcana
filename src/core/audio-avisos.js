// Avisos que faltavam: o som começa junto com o gesto e fica distante do som do contato.
Object.assign(pedraReceitas,{
  // Guarda: a couraça range e a lâmina raspa ao subir. No contato, o corte pesado passa.
  'guarda-prepara':[.42,.8,{v:3,pri:4,min:.12,eco:.12},k=>{
    const f=.94+.12*k.sorte();
    k.rui(.3,.42,{de:1500*f,ate:3300*f,q:3.2,at:.16});k.modos(610*f,'placa',.13,.3,{at:.004});k.modos(820*f,'placa',.1,.17,{em:.07+.03*k.sorte(),at:.004});
    k.modos(1750*f,'lamina',.26,.07,{em:.1,at:.05});
  }],
  'guarda-corta':[.4,.75,{v:2,pri:3,min:.1},k=>{
    const f=.94+.12*k.sorte();
    k.rui(.26,.9,{de:380*f,ate:1700*f,q:1.1,at:.07});k.rui(.14,.25,{de:1800,ate:3600,q:1,at:.05,em:.04});k.modos(1050*f,'lamina',.22,.06,{em:.08,at:.02});
  }],
  // Esqueleto: juntas secas que estalam uma atrás da outra enquanto a arma sobe.
  'osso-prepara':[.36,.8,{v:3,pri:4,min:.09},k=>{
    const f=.9+.2*k.sorte();
    [0,.08,.15,.21].forEach((em,i)=>k.modos((430+120*i)*f,'osso',.05,.3+.05*i,{em:em+.015*k.sorte(),at:.002}));
    k.rui(.24,.3,{de:600,ate:1500,q:1.6,at:.13});
  }],
  // Corrompido: a pedra do corpo racha ao encolher.
  'corrompido-prepara':[.55,.75,{v:2,pri:4,min:.12},k=>{
    const f=.92+.16*k.sorte();
    k.graos(9,.4,em=>k.modos((260+260*k.sorte())*f,'osso',.06,.24,{em,at:.002}),1);k.rui(.44,.45,{de:300,ate:820,q:1.3,at:.24});
  }],
  // Carcereiro: a corrente é arrastada e o pé cava o chão antes da corrida.
  'investida-prepara':[.9,.85,{v:2,pri:5,min:.4,duck:.2,eco:.12},k=>{
    const f=.95+.1*k.sorte();
    k.graos(17,.72,em=>k.modos((1000+1100*k.sorte())*f,'placa',.06,.17,{em}),.8);
    for(const em of [.08,.46]){k.rui(.26,.75,{de:360*f,ate:900*f,q:1.1,at:.09,em});k.baque(105,.12,.35,{ate:60,em});}
  }],
  // Grelhas: a brasa chia e sobe. Depois a chama passa de uma vez.
  'grelha-aviso':[.8,.6,{v:2,pri:4,min:.3},k=>{
    k.rui(.74,.5,{de:1100,ate:3600,q:1.1,at:.6});k.graos(13,.68,em=>k.rui(.014,.42,{de:1900+2300*k.sorte(),q:2,em}),.7);
  }],
  'grelha-fogo':[.8,.8,{v:2,pri:4,min:.3,duck:.15},k=>{
    k.rui(.62,1.1,{de:900,ate:260,q:.6,at:.05});k.rui(.36,.4,{de:2600,ate:900,q:.8,at:.03});k.baque(88,.22,.45,{ate:46});
  }],
  // Flecha do Arqueiro: só ar, como a do jogador, porém mais grave e larga, vindo na sua direção.
  'flecha-inimiga':[.6,.3,{v:3,pri:3,min:.05},k=>{
    const f=.94+.12*k.sorte();k.sopro(.54,1,{de:430*f,ate:760*f,q:.7,pico:.45});k.sopro(.4,.3,{de:1100*f,ate:1500*f,q:.8,pico:.5,em:.06});
  }],
  // Necromante: o piso cede e a magia escapa como vidro fino.
  'invoca-abre':[.9,.6,{v:2,pri:4,min:.12,duck:.15,eco:.3},k=>{
    const f=.94+.12*k.sorte();
    k.baque(112*f,.24,.55,{ate:52});k.rui(.5,.8,{de:1500*f,ate:380,q:.9,at:.02});k.graos(9,.5,em=>k.modos((900+900*k.sorte())*f,'vidro',.16,.09,{em:.03+em}),1);
  }]
});
// Qual som abre o golpe de cada inimigo comum da expedição e qual acompanha o contato.
const pedraAvisoDe={pr_guarda:'guarda-prepara',osso:'osso-prepara'};
function pedraAvisa(e,tom=1){const s=expedicao&&pedraAvisoDe[e.type];if(s)pedraSom(s,{x:e.pos.x,z:e.pos.z,tom});}
function pedraCorta(e,tom=1){if(expedicao&&e.type==='pr_guarda')pedraSom('guarda-corta',{x:e.pos.x,z:e.pos.z,tom});}
