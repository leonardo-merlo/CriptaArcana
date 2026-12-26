// Estudo de conceito: três personagens e quatro armas novas. Fora de src/ordem.json, não entra no jogo.
// Usa o escultor (formas-pedra.js) e o esqueleto de poses do aventureiro (espada-aventureiro.js).
// prancha.py injeta este arquivo no escopo do jogo, numa cópia separada.
globalThis.Estudo=(()=>{
const OURO=0xE9A64B,LATAO=0xFFB452,ACO=0x8992A6,FIO=0xE1DAD1,PELE=0xF2A276,COURO=0x935034,BOTA=0x492837;
const GELO=0xBDF6FF,LUA=0xF4EEFF,SOL=0xFFE07A,RUBI=0xFF2B4E;

/* ---------- corpo: mesmos nomes e pivôs do GLB do aventureiro ---------- */
function pernas(cor,bota,placa,friso,x=.167,quadril=.925){
  const r=x*.72,l=(quadril-.115)*.5;
  return {
    leg:[[x,.115+l,0],E=>E.loft(cor,[[0,-l,0,r*.79,r*.85],[0,.08,0,r,r*1.17],[0,l,0,r*1.07,r*1.22]],7)],
    boot:[[x,.115,0],E=>{
      E.loft(0x201922,[[0,-.115,.047,r*1.08,r*1.69],[0,-.069,.047,r*1.1,r*1.72]]);
      E.loft(bota,[[0,-.068,.047,r*1.1,r*1.72],[0,.022,.04,r*1.04,r*1.65],[0,.092,0,r*.87,r],[0,.31,0,r*1.07,r*1.21]]);
      E.band(placa,.026,r*1.13,r*1.29,.046,0,.044);E.band(friso,.255,r*1.15,r*1.3,.025);E.band(placa,.28,r*1.21,r*1.38,.061);}],
    knee:[[x,.115+l,0],E=>{E.oval(placa,0,0,r,r*.99,.105,.061,5);
      E.panel(friso,0,0,r+.059,[[-r*.7,0],[0,-.052],[r*.7,0],[0,-.025]],.006);}]};
}
function rosto(E,pele,sobrancelha,olho=0xFFEBBC){
  E.loft(pele,[[0,.018,.097,.066,.061],[0,.077,.04,.142,.135],[0,.166,.027,.171,.16],[0,.257,.02,.16,.154],[0,.327,0,.099,.094]],10);
  E.oval(pele,0,.128,.178,.026,.033,.024,5);
  E.panel(0x91392F,0,.075,.172,[[-.039,.01],[.037,.008],[0,-.003]],.003);
  for(const s of [-1,1]){
    E.panel(0x211824,0,.159,.18,[[s*.026,0],[s*.12,.021],[s*.088,-.021],[s*.051,-.018]],.006);
    E.panel(sobrancelha,0,.19,.184,[[s*.027,0],[s*.125,.022],[s*.112,.04],[s*.036,.011]],.006);
    E.oval(olho,s*.067,.155,.187,.009,.007,.004,4);
  }
}
function braco(s,ombro,k,pele,luva,friso,placa){
  return [[[s*ombro,1.426,0],E=>{
    E.loft(pele,[[0,-.367,0,.071*k,.074*k],[0,-.213,0,.082*k,.088*k],[0,-.078,0,.103*k,.103*k]]);
    placa(E,s);
  }],[[s*ombro,1.088,0],E=>{
    E.loft(luva,[[0,-.275,0,.068*k,.065*k],[0,.019,0,.105*k,.101*k]]);
    E.band(friso,-.041,.108*k,.109*k,.04);E.band(friso,-.223,.086*k,.084*k,.05);
    E.oval(luva,0,-.317,0,.081*k,.102,.083*k);E.oval(luva,-s*.063,-.29,.041,.036,.053,.036,5);
  }]];
}
// Capa que cai das costas. fn(u,t) devolve [largura, queda, recuo].
function capa(E,nu,nv,forma,cor){
  const F=(u,t,d)=>{const [x,y,z]=forma(u,t);return [x,y,z-d];};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const m=E.mark(),q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[2*a/nu-1,b/nv]);
    E.panel(cor(i/(nu-1)*2-1,j/(nv-1),i,j),0,0,0,[[0,0],[1,0],[1,1],[0,1]],.02);
    E.transform(m,(x,y,z)=>{const k=x<.5?(y<.5?0:3):(y<.5?1:2);return F(...q[k],z?0:.022);});
  }
}
const pelo=(E,cor,n,rx,rz,y,h,r,de=0,ate=TAU)=>{for(let i=0;i<n;i++){
  const a=de+(ate-de)*i/n,k=.86+.28*Math.abs(Math.sin(i*12.9));
  E.oval(i%3?cor:0xA87B58,rx*Math.sin(a),y+.02*Math.sin(i*5.1),rz*Math.cos(a),r*k,h*k,r*k,6);
}};
const crescente=(E,cor,x,y,z,r,giro=0,grosso=.03)=>E.tube(cor,Array.from({length:9},(_,i)=>{
  const a=giro-2.15+4.3*i/8;return [x+r*Math.sin(a),y-r*Math.cos(a),z,Math.max(.003,grosso*Math.sin(Math.PI*i/8))];}),5,.7);

const CORPOS={
 toran:{ombro:.375,anel:0x7fe6ff,...(()=>{
  const azul=0x2C5FA8,fundo=0x1D3A6E,peloc=0x7A5340,cobre=0xC65A26,cobre2=0xE98142;
  const [wA,wE]=braco(1,.375,1.35,PELE,0x5A3524,LATAO,ombreira),[fA,fE]=braco(-1,.375,1.35,PELE,0x5A3524,LATAO,ombreira);
  function ombreira(E,s){
    E.loft(azul,[[0,-.12,0,.2,.21],[0,.02,0,.205,.215],[0,.13,0,.12,.13]]);E.band(LATAO,-.14,.21,.22,.036);
    E.oval(FIO,s*.02,.13,0,.09,.035,.1,6);E.oval(LATAO,s*.2,-.03,0,.03,.05,.05,6);
  }
  return {pecas:{
   coat:[[0,0,0],E=>{
    E.loft(fundo,[[0,.8,0,.31,.23],[0,1.1,0,.28,.21],[0,1.44,0,.35,.22]]);
    E.loft(ACO,[[0,1.13,.01,.3,.235],[0,1.33,.025,.372,.275],[0,1.47,0,.33,.21]]);
    E.band(LATAO,1.115,.308,.245,.034);
    // Runa do peito e saia de placas.
    E.panel(LATAO,0,1.31,.275,[[0,.13],[.105,0],[0,-.13],[-.105,0]],.02);E.panel(GELO,0,1.31,.297,[[0,.08],[.062,0],[0,-.08],[-.062,0]],.01);
    E.band(COURO,.95,.318,.25,.12);E.clasp(0,1.01,.245,.12,.085,LATAO,0x1D3A6E);
    for(const s of [-1,1]){E.pleat(azul,s*.2,.8,.2,[[-.1,.15],[.12,.15],[.14,-.18],[-.09,-.2]]);E.pleat(ACO,s*.31,.86,.06,[[-.05,.11],[.07,.09],[.09,-.14],[-.04,-.17]]);}
    E.pleat(azul,0,.8,.235,[[-.11,.15],[.11,.15],[.13,-.26],[0,-.36],[-.13,-.26]]);
    E.panel(LATAO,0,.8,.275,[[-.125,-.235],[.125,-.235],[.13,-.275],[0,-.375],[-.13,-.275]],.012);
    pelo(E,peloc,14,.37,.27,1.5,.085,.105,.62,TAU-.62);
   }],
   head:[[0,1.56,0],E=>{
    rosto(E,PELE,cobre,0xBDF6FF);
    // Barba em três massas com anéis de latão.
    E.loft(cobre,[[0,-.34,.2,.03,.03],[0,-.17,.21,.15,.09],[0,.05,.1,.185,.13],[0,.11,.06,.17,.12]],8);
    for(const s of [-1,1]){E.loft(cobre2,[[s*.1,-.2,.17,.022,.022],[s*.1,-.08,.18,.058,.05],[s*.1,.07,.15,.07,.06]],6);E.band(LATAO,-.15,.042,.04,.035,s*.1,.175,6);}
    E.panel(cobre2,0,.095,.18,[[-.11,-.035],[-.09,.012],[0,.03],[.09,.012],[.11,-.035],[0,-.012]],.035);
    E.loft(ACO,[[0,.2,-.01,.215,.21],[0,.31,-.01,.2,.195],[0,.41,-.015,.12,.12],[0,.45,-.015,.02,.02]],10);
    E.band(LATAO,.195,.224,.22,.052,0,-.01,10);E.panel(LATAO,0,.2,.2,[[-.03,.2],[.03,.2],[.036,0],[0,-.1],[-.036,0]],.026);
    E.panel(ACO,0,.2,-.24,[[-.17,0],[.17,0],[.15,-.17],[-.15,-.17]],.05);
    for(const s of [-1,1]){
      E.oval(LATAO,s*.21,.27,0,.05,.062,.062,8);
      E.tube(0xF1E2C2,[[s*.21,.27,0,.066],[s*.35,.27,.01,.07],[s*.47,.36,.03,.058],[s*.51,.5,.05,.04],[s*.47,.65,.08,.004]],7);
      E.tube(0xA8794A,[[s*.27,.268,0,.073],[s*.3,.268,0,.073]],7);
    }
   }],
   braid:[[0,1.62,-.2],E=>{for(let i=0;i<4;i++)E.oval(i%2?cobre2:cobre,0,-.07*i,-.03*i,.085-i*.01,.07,.075-i*.008,6);E.band(LATAO,-.27,.045,.045,.04,0,-.1,6);}],
   scarf:[[0,1.49,-.2],E=>{
    capa(E,6,6,(u,t)=>[u*(.33+.2*t),-.98*t,-.06-.34*t*t+.05*Math.cos(u*7)*t],(u,t)=>t>.95?0x7A5340:Math.abs(u)>.9?0x3B7BD0:Math.abs(u)<.3?fundo:azul);
    for(let i=0;i<9;i++){const u=i/4-1;E.oval(peloc,u*.53,-.99,-.41+.04*Math.cos(u*7),.082,.062,.07,6);}
   }],
   weaponArm:wA,freeArm:fA,swordElbow:wE,freeElbow:fE,...pernas(0x2A3046,0x5A3524,ACO,LATAO,.185)}};
 })()},
 lira:{ombro:.285,anel:0xffffff,...(()=>{
  const marfim=0xF2ECE0,sombra=0xBDB8CC,indigo=0x2B2F66,prata=0xD8D4CC,cab=0xDDE3F2,cab2=0xA9B4D6;
  const ombreira=(E,s)=>{E.loft(s<0?prata:marfim,[[0,-.09,0,.125,.13],[0,.03,0,.13,.135],[0,.095,0,.075,.08]]);E.band(LATAO,-.1,.132,.137,.022);
    if(s<0)crescente(E,LATAO,-.02,.06,.13,.075,0,.02);};
  const [wA,wE]=braco(1,.285,.9,0xE9B08C,indigo,prata,ombreira),[fA,fE]=braco(-1,.285,.9,0xE9B08C,indigo,prata,ombreira);
  return {pecas:{
   coat:[[0,0,0],E=>{
    E.loft(marfim,[[0,.83,0,.25,.175],[0,1.12,0,.165,.13],[0,1.44,0,.27,.16]]);
    E.loft(prata,[[0,1.2,0,.205,.16],[0,1.33,.015,.262,.21],[0,1.42,0,.25,.165]]);
    E.panel(indigo,0,1.29,.2,[[-.05,.13],[.05,.13],[.03,-.12],[-.03,-.12]],.018);
    E.band(indigo,.955,.24,.19,.085);crescente(E,LATAO,0,1,.215,.066,0,.022);
    for(const s of [-1,1]){
      E.pleat(marfim,s*.17,.8,.13,[[-.1,.17],[.1,.15],[.16,-.28],[-.02,-.36]]);
      E.panel(LATAO,s*.17,.8,.152,[[.155,-.26],[.16,-.3],[-.02,-.385],[-.02,-.345]],.014);
      E.pleat(sombra,s*.12,.8,-.19,[[-.13,.17],[.13,.15],[.15,-.3],[-.13,-.34]]);
    }
    E.panel(indigo,0,.8,.19,[[-.075,.16],[.075,.16],[.07,-.2],[0,-.29],[-.07,-.2]],.016);
    E.loft(sombra,[[0,1.4,0,.17,.14],[0,1.5,0,.15,.135]]);
    // Aljava cruzada nas costas com penas brancas.
    const m=E.mark();
    E.loft(indigo,[[0,-.3,0,.06,.055],[0,.26,0,.088,.08]],7);E.band(LATAO,-.3,.066,.06,.05,0,0,7);E.band(LATAO,.2,.093,.085,.05,0,0,7);
    for(let i=0;i<4;i++){const x=(i-1.5)*.042;E.tube(0x6B3B24,[[x,.2,0,.01],[x,.4,0,.01]],4);E.panel(i%2?0xBDF6FF:0xFFFFFF,x,.36,-.005,[[-.03,0],[.03,0],[.026,.12],[0,.17],[-.026,.12]],.012);}
    E.transform(m,(x,y,z)=>[.12+x*.86+y*.5,1.27+y*.86-x*.5,-.26+z]);
   }],
   head:[[0,1.533,0],E=>{
    rosto(E,0xE9B08C,cab2,0xBFE8FF);
    E.oval(cab2,0,.199,-.073,.193,.2,.161,10);E.loft(cab,[[0,.241,0,.191,.188],[0,.33,-.012,.17,.158],[0,.394,-.056,.083,.099]],10);
    for(const s of [-1,1]){
      E.loft(s>0?cab:cab2,[[s*.15,-.13,.12,.01,.01],[s*.172,.1,.115,.04,.05],[s*.165,.24,.09,.05,.075],[s*.1,.335,.1,.085,.07]],6);
      E.tube(0xE9B08C,[[s*.16,.12,-.01,.03],[s*.24,.18,-.05,.024],[s*.3,.25,-.09,.003]],5,.5);
    }
    E.band(LATAO,.262,.197,.19,.028,0,0,10);E.oval(GELO,0,.275,.196,.024,.034,.018,6);
    // Diadema: lua crescente de pé, lida também de cima.
    {const m=E.mark();
      E.tube(0xFFF6DC,Array.from({length:13},(_,i)=>{const a=-2.45+4.9*i/12;return [.27*Math.sin(a),-.27*Math.cos(a),0,Math.max(.004,.062*Math.sin(Math.PI*i/12))];}),5,.55);
      E.transform(m,(x,y,z)=>[.02-y*.94+x*.3,.36+x*.94+y*.3,-.23+z]);}
   }],
   braid:[[0,1.87,-.18],E=>{for(let i=0;i<11;i++){const r=.088-i*.0055;E.oval(i%2?cab:cab2,.02*(-1)**i,-.085*i,-.03-.05*i,r,r*1.05,r,6);}
     E.band(LATAO,-.03,.075,.075,.045,0,-.04,7);E.loft(cab,[[0,-1.08,-.62,.004,.004],[0,-.93,-.55,.05,.05]],6);}],
   scarf:[[0,1.5,-.13],E=>capa(E,5,7,(u,t)=>[u*(.24+.16*t)-.1*t,-(1.02-.16*u)*t,-.05-.34*t+.04*Math.cos(u*8)*t],
     (u,t)=>t>.98||u<-.95?indigo:t>.8&&t<.9?LATAO:Math.abs(u)<.3?marfim:sombra)],
   weaponArm:wA,freeArm:fA,swordElbow:wE,freeElbow:fE,...pernas(indigo,marfim,prata,LATAO,.155)}};
 })()},
 kael:{ombro:.295,anel:0xffd24a,...(()=>{
  const aca=0xE9A820,luz=0xFFC93E,esc=0xA86A14,teal=0x145C66,teal2=0x1E8A8C;
  const ombreira=(E,s)=>{E.loft(aca,[[0,-.25,0,.12,.125],[0,-.05,0,.135,.14],[0,.09,0,.085,.09]]);E.band(teal2,-.26,.125,.13,.04);
    if(s<0)for(let i=0;i<2;i++)E.loft(OURO,[[0,.01+.055*i,0,.17-.03*i,.175-.03*i],[0,.07+.055*i,0,.12-.03*i,.125-.03*i]],8);};
  const pele=0xB97750,[wA,wE]=braco(1,.295,1,pele,0x5A3524,OURO,ombreira),[fA,fE]=braco(-1,.295,1,pele,0x5A3524,OURO,ombreira);
  return {pecas:{
   coat:[[0,0,0],E=>{
    E.loft(teal,[[0,.83,0,.25,.18],[0,1.13,0,.19,.15],[0,1.44,0,.275,.17]]);
    for(const s of [-1,1])E.pleat(aca,s*.17,1.24,.12,[[-.07,.2],[.1,.18],[.09,-.24],[-.09,-.25]],.05);
    E.band(0x5A3524,.955,.262,.21,.085);E.band(teal2,.93,.268,.216,.03);E.clasp(0,1,.205,.07,.06,LATAO,teal);
    // Casaco longo, aberto na frente.
    for(let i=0;i<9;i++){
      const a=.62+(TAU-1.24)*i/8,m=E.mark();
      E.pleat(i%2?aca:luz,0,0,0,[[-.12,0],[.12,0],[.19,-.52],[0,-.58],[-.19,-.52]],.02);
      E.panel(teal2,0,0,.024,[[-.186,-.47],[.186,-.47],[.19,-.52],[0,-.58],[-.19,-.52]],.008);
      E.transform(m,(x,y,z)=>{const r=1-y*.32,X=x,Z=.2*r+z+(-y)*.16,c=Math.cos(a),q=Math.sin(a);return [X*c+Z*q*1.18,.97+y,-X*q+Z*c];});
    }
    // Três frascos no cinto: fogo, gelo e raio.
    [0xFF8A3A,0x7FD8FF,0xD9A6FF].forEach((c,i)=>{E.loft(c,[[-.17+.09*i-.03,.84,.25,.028,.028],[-.2+.09*i,.92,.25,.034,.034]],6);E.band(OURO,.915,.024,.024,.03,-.2+.09*i,.25,6);});
   }],
   head:[[0,1.533,0],E=>{
    rosto(E,pele,0x3A241C,0xFFE7A6);
    E.loft(0x3A241C,[[0,-.05,.13,.03,.03],[0,.03,.12,.09,.07],[0,.08,.08,.15,.12]],8);
    E.oval(0x3A241C,0,.17,-.07,.185,.19,.15,10);
    // Chapéu de aba larga: um disco cor de açafrão visto de cima.
    const m=E.mark();
    E.loft(esc,[[0,.255,0,.2,.2],[0,.25,0,.5,.47]],14);E.loft(aca,[[0,.25,0,.5,.47],[0,.275,0,.515,.485],[0,.3,0,.36,.34],[0,.33,0,.215,.21]],14);
    E.loft(teal2,[[0,.32,0,.219,.214],[0,.39,0,.205,.2]],14);
    E.loft(luz,[[0,.385,0,.2,.195],[-.01,.52,-.03,.14,.14],[-.05,.66,-.1,.085,.085],[-.13,.75,-.21,.045,.045],[-.2,.75,-.31,.005,.005]],10);
    E.transform(m,(x,y,z)=>[x,y+.05+.12*Math.max(0,Math.abs(x)-.3)+.22*z,z-.04-(y-.25)*.16]);
    E.oval(LATAO,.12,.36,.19,.045,.045,.03,8);E.oval(0xD9A6FF,.12,.36,.215,.024,.024,.016,6);
   }],
   braid:[[0,1.891,-.209],E=>{const m=E.mark();E.panel(0xF6FFFC,0,0,0,[[-.02,0],[.03,0],[.11,.24],[.1,.46],[0,.62],[-.07,.42],[-.08,.2]],.014);E.panel(teal2,0,0,.012,[[-.01,.05],[.012,.05],[.05,.4],[0,.58],[-.01,.4]],.008);
     E.transform(m,(x,y,z)=>[.2+z,.06+x+.32*y,-y*.86]);}],
   scarf:[[0,1.5,-.13],E=>capa(E,6,4,(u,t)=>[u*(.27+.13*t),-.5*t+.05*Math.cos(u*6)*t,-.07-.2*t],(u,t)=>t>.9?LATAO:Math.abs(u)<.4?teal:teal2)],
   weaponArm:wA,freeArm:fA,swordElbow:wE,freeElbow:fE,...pernas(0x3A2C34,0x5A3524,OURO,teal2)}};
 })()}
};

/* @elenco2 */

/* ---------- armas: ponta em +Y, face larga em +Z, punho na origem ---------- */
const HASTES=(E,de,ate,cor=0x6B3B24)=>{
  E.tube(cor,[[0,de,0,.045],[0,(de+ate)/2,0,.05],[0,ate,0,.046]],7);
  for(let i=0;i<7;i++)E.band(i%2?0x3F2219:0x4E2B1E,-.2+.06*i,.057,.057,.036,0,0,7);
};
const ARMAS={
 martelo:{brilho:GELO,corpo:E=>{
   HASTES(E,-.62,.86);
   for(const y of [-.62,-.27,.26,.62])E.band(OURO,y,.066,.066,.05);
   E.loft(LATAO,[[0,-.72,0,.02,.02],[0,-.67,0,.075,.075],[0,-.6,0,.06,.06]],8);
   // Cabeça de pedra e aço: duas faces de impacto e cinta de latão.
   const m=E.mark();
   for(const s of [-1,1]){
     E.loft(0x68728D,[[0,s*.1,0,.2,.2],[0,s*.29,0,.215,.215]].sort((a,b)=>a[1]-b[1]),8);
     E.loft(0xD8D4CC,[[0,s*.29,0,.25,.25],[0,s*.375,0,.25,.25],[0,s*.41,0,.205,.205]].sort((a,b)=>a[1]-b[1]),8);
     E.loft(OURO,[[0,s*.255,0,.262,.262],[0,s*.295,0,.262,.262]].sort((a,b)=>a[1]-b[1]),8);
   }
   E.loft(OURO,[[0,-.09,0,.235,.235],[0,.09,0,.235,.235]],8);
   E.transform(m,(x,y,z)=>[y,.93-x,z]);
   E.loft(LATAO,[[0,1.13,0,.1,.1],[0,1.19,0,.06,.06],[0,1.3,0,.004,.004]],6);
  },luz:E=>{for(const s of [-1,1]){const m=E.mark();
    E.panel(GELO,0,.93,.222,[[0,.12],[.07,0],[0,-.12],[-.07,0]],.016);
    for(const x of [-1,1])E.panel(GELO,x*.185,.93,.19,[[-.018,.1],[.018,.1],[.018,.02],[.045,-.02],[.018,-.1],[-.018,-.1],[-.045,-.02],[-.018,.02]],.02);
    if(s<0)E.transform(m,(x,y,z)=>[x,y,-z],true);}}},
 lanca:{brilho:SOL,corpo:E=>{
   HASTES(E,-1.02,1.02,0x5A2B2A);
   for(const y of [-.98,-.3,.24,.6,.94])E.band(OURO,y,.06,.06,.045);
   E.loft(LATAO,[[0,-1.24,0,.003,.003],[0,-1.08,0,.055,.055],[0,-1,0,.04,.04]],6);
   E.loft(OURO,[[0,.98,0,.06,.06],[0,1.05,0,.1,.08],[0,1.12,0,.06,.05]],8);
   pedraLamina(E,0xE4E7F1,[[1.1,0,.07,.04],[1.24,0,.15,.045],[1.42,0,.115,.04],[1.72,0,.06,.024],[1.92,0,.002,.002]]);
   pedraLamina(E,0x899AB9,[[1.12,0,.04,.06],[1.26,0,.07,.06],[1.46,0,.05,.052],[1.72,0,.022,.03],[1.84,0,.002,.004]]);
   // Sol nascente: seis raios de latão atrás da lâmina.
   for(const s of [-1,1])for(const [a,l] of [[.35,.3],[.85,.25],[1.35,.2]]){const c=Math.cos(a),q=Math.sin(a);
     E.tube(LATAO,[[s*.06*q,1.1+.04*c,0,.03],[s*(.06+l*.6)*q,1.1+l*.6*c,0,.026],[s*(.06+l)*q,1.1+l*c,0,.002]],5,.6);}
   // Fita marfim presa ao colarinho.
   E.panel(0xF2ECE0,.02,.93,.05,[[0,0],[.1,-.02],[.16,-.3],[.1,-.42],[.06,-.3]],.012);E.panel(0xE9A820,-.06,.93,.05,[[0,0],[.08,0],[.04,-.26],[-.06,-.36],[-.04,-.2]],.012);
  },luz:E=>{for(const s of [-1,1]){const m=E.mark();E.oval(SOL,0,1.12,.07,.055,.055,.03,8);E.panel(SOL,0,0,.05,[[-.02,1.2],[.02,1.2],[.012,1.6],[0,1.74],[-.012,1.6]],.008);if(s<0)E.transform(m,(x,y,z)=>[x,y,-z],true);}}},
 arco:{brilho:LUA,mao:'o',corpo:E=>{
   E.tube(0x4E2B1E,[[0,-.16,0,.05],[0,.16,0,.05]],7);
   for(const y of [-.18,.14])E.band(LATAO,y,.06,.062,.045);
   for(const s of [-1,1]){
     E.tube(0xD8D4CC,[[0,s*.17,0,.052],[0,s*.34,.05,.064],[0,s*.56,.02,.056],[0,s*.76,-.12,.042],[0,s*.9,-.3,.026],[0,s*.93,-.42,.004]],6,.55);
     E.tube(LATAO,[[0,s*.3,.09,.03],[0,s*.42,.14,.026],[0,s*.5,.22,.003]],5,.6);
     E.tube(LATAO,[[0,s*.84,-.22,.034],[0,s*.88,-.27,.034]],6);
   }
   crescente(E,LATAO,0,0,0,.0001,0,.0001);
  },luz:E=>{for(const s of [-1,1])E.tube(LUA,[[0,s*.24,.066,.022],[0,s*.44,.09,.03],[0,s*.64,.0,.02],[0,s*.76,-.09,.004]],5,.8);
  }},
 foice:{brilho:RUBI,corpo:E=>{
   E.tube(0x3A1E22,[[0,-.3,0,.042],[0,.55,0,.046]],7);for(let i=0;i<5;i++)E.band(i%2?0x5E2027:0x7A2A31,-.15+.06*i,.053,.053,.036,0,0,7);
   for(const y of [-.32,.2,.5])E.band(OURO,y,.06,.06,.05);
   E.tube(LATAO,[[-.05,.55,0,.05],[-.13,.6,0,.035],[-.2,.58,0,.003]],5,.7);
   // Lâmina em meia-lua, larga e virada para a frente do golpe.
   const n=8,ex=i=>{const a=-.35+2.05*i/n;return [.47*Math.sin(a)+.05,.5+.42*(1-Math.cos(a))*-.55+.3*Math.sin(Math.min(a,1.2)+.1)];};
   const p=[[-.04,.5],[.06,.72],[.24,.84],[.46,.82],[.66,.66],[.78,.4],[.6,.55],[.42,.61],[.24,.59],[.08,.48]];
   E.panel(0xE4E7F1,0,0,-.015,p,.03);
   for(const s of [-1,1]){const m=E.mark();E.panel(0x899AB9,0,0,.014,[[.02,.54],[.1,.68],[.25,.77],[.44,.76],[.6,.63],[.42,.67],[.25,.66],[.1,.57]],.012);if(s<0)E.transform(m,(x,y,z)=>[x,y,-z],true);}
  },luz:E=>{for(const s of [-1,1]){const m=E.mark();E.panel(RUBI,0,0,.024,[[.08,.62],[.25,.725],[.42,.72],[.25,.69]],.008);E.oval(RUBI,0,.53,.05,.034,.034,.02,6);if(s<0)E.transform(m,(x,y,z)=>[x,y,-z],true);}}},
};
// A mesma lança, esticada: a haste corre em três segmentos de latão e a ponta avança.
const esticada=(ext)=>{const L=ARMAS.lanca,sobe=(E,m)=>E.transform(m,(x,y,z)=>[x,y>.945?y+ext:y,z]);return {brilho:SOL,
  corpo:E=>{const m=E.mark();L.corpo(E);sobe(E,m);
    for(let i=0;i<3;i++){const a=.98+ext*i/3,b=.98+ext*(i+1)/3,r=.066-.008*i;E.tube([OURO,LATAO,OURO][i],[[0,a,0,r],[0,b,0,r]],7);E.band(COURO,b-.05,r+.012,r+.012,.05,0,0,7);}},
  luz:E=>{const m=E.mark();L.luz(E);sobe(E,m);for(let i=0;i<3;i++){const a=1.02+ext*i/3,b=.9+ext*(i+1)/3,r=.07-.008*i;for(const s of [-1,1])E.tube(SOL,[[0,a+.06,s*r,.004],[0,(a+b)/2,s*r,.02],[0,b-.02,s*r,.004]],4,.6);}}};};
ARMAS.lancaLonga=esticada(2.3);ARMAS.lancaGiro=esticada(.9);
const flecha=E=>{E.tube(0x8A5A3A,[[0,-.05,0,.014],[0,.86,0,.014]],5);E.loft(0xFFFFFF,[[0,.82,0,.045,.02],[0,1.04,0,.002,.002]],4);
  for(const s of [-1,1])E.panel(0xBDF6FF,0,.02,0,[[0,0],[s*.05,-.05],[s*.05,.1],[0,.16]],.01);};
// Gancho da corrente: ponta de quatro faces e duas farpas viradas para trás, em +Y.
const peso=E=>{E.oval(LATAO,0,-.16,0,.05,.05,.05,6);E.band(OURO,-.12,.05,.05,.05,0,0,6);
  pedraLamina(E,0xE4E7F1,[[-.08,0,.05,.05],[.02,0,.1,.055],[.2,0,.05,.034],[.38,0,.003,.003]]);
  for(const s of [-1,1])E.tube(0xE4E7F1,[[s*.05,.06,0,.034],[s*.16,.0,0,.026],[s*.2,-.14,0,.003]],5,.6);};

/* ---------- montagem ---------- */
const dura=1000;
let armadura,pano;
function molde(id){
  armadura??=prisonFinish(.5);pano??=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const g=new THREE.Group();
  for(const [nome,[o,fn,luz]] of Object.entries(CORPOS[id].pecas)){
    const m=pedraEsculpida(g,'estudo-'+id+'-'+nome,nome==='scarf'?pano:armadura,fn,...o);
    m.name=nome;m.castShadow=true;
    if(luz)pedraEsculpida(m,'estudo-'+id+'-'+nome+'-luz',pedraBrilho(1),luz);
  }
  bindOrderLegs(g);
  // Mesma hierarquia de buildTravelerPreview.
  const peca=n=>g.getObjectByName(n),torso=new THREE.Group();torso.position.y=.8;g.add(torso);
  for(const n of ['coat','head','braid','scarf','weaponArm','freeArm'])torso.attach(peca(n));
  peca('weaponArm').attach(peca('swordElbow'));peca('freeArm').attach(peca('freeElbow'));
  peca('head').attach(peca('braid'));torso.attach(peca('braid'));
  g.userData.grip=peca('swordElbow');
  g.userData.animateTraveler=travelerPose(g,torso,peca('weaponArm'),peca('swordElbow'),peca('freeArm'),peca('freeElbow'),peca('head'),peca('scarf'),peca('braid'));
  return g;
}
function arma(id){
  const g=new THREE.Group(),A=ARMAS[id];
  armadura??=prisonFinish(.5);
  pedraEsculpida(g,'estudo-arma-'+id,armadura,A.corpo).castShadow=true;
  pedraEsculpida(g,'estudo-luz-'+id,pedraBrilho(1),A.luz);
  return g;
}
const vivos=[];
function heroi(id,arm,x,z,face,pose){
  const mesh=id==='aventureira'?buildAdventurer():molde(id),u=mesh.userData;
  scene.add(mesh);mesh.position.set(x,0,z);
  const nada=()=>{const g=new THREE.Group();g.visible=false;return g;};
  const h={id,arm,mesh,extra:[],pl:{mesh,pos:mesh.position,face,cut:null,dash:null,shielding:false,dead:false,hurtV:0,energy:100,
    weapon:{type:'sword'},cd:{basic:0},gesture:null}};
  const mao=new THREE.Group();mao.position.set(0,-.317,0);u.grip.add(mao);u.wpn=mao;
  u.gear={shield:nada(),left:nada()};
  const off=mesh.getObjectByName('freeElbow');
  if(arm==='arco'){
    const g=arma('arco');g.position.y=-.317;off.add(g);u.gear.left=g;h.arco=g;
    pedraEsculpida(mao,'estudo-flecha',armadura,flecha);
    h.corda=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3)),new THREE.LineBasicMaterial({color:0xffffff}));
    h.corda.frustumCulled=false;scene.add(h.corda);
  }else if(ARMAS[arm])mao.add(arma(arm));
  else if(arm==='espada'){
    if(u.travelBlade)mao.add(u.travelBlade);mao.scale.setScalar(1.06);
    const s=new THREE.Group();s.position.y=-.2;off.add(s);pedraEsculpida(s,'broquel',armadura,pedraBroquel,0,0,.11);u.gear.shield=s;
  }else if(arm==='cajado'){
    const s=new THREE.Group();s.scale.setScalar(.84);mao.add(s);pedraEsculpida(s,'cajado',armadura,pedraHaste);
    pedraEsculpida(s,'safira',pedraBrilho(1),pedraCristal,0,1.74,0);pedraGlow(s,0x3d94ff,1.2,0,1.74,0);
  }
  const anel=new THREE.Mesh(new THREE.RingGeometry(.74,.82,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:CORPOS[id]?.anel??0xff4a55,transparent:true,opacity:.9,toneMapped:false}));
  anel.position.set(x,.05,z);scene.add(anel);h.extra.push(anel);h.anel=anel;
  vivos.push(h);
  h.pose=(q,fase=.5,op={})=>{h.pl.gesture={id:'e'+h.mesh.id,at:S.time-fase*dura,until:Infinity};pedraGestos['e'+h.mesh.id]={dur:dura,q,...op};
    for(let i=0;i<70;i++){walkModel(mesh,1/60,false);u.animateTraveler(h.pl,false,1/60);}
    mesh.updateWorldMatrix(true,true);
    if(h.corda){const a=h.corda.geometry.attributes.position,v=new THREE.Vector3();
      [[0,.9,-.3],[],[0,-.9,-.3]].forEach((c,i)=>{if(c.length)h.arco.localToWorld(v.set(...c));else if(op.solta)h.arco.localToWorld(v.set(0,0,-.3));else mao.getWorldPosition(v);a.setXYZ(i,v.x,v.y,v.z);});
      a.needsUpdate=true;mao.visible=!op.solta;}
    return h;};
  if(pose)h.pose(pose,.5,{solta:arm==='arco'});
  return h;
}
// Pose com as mãos em coordenadas do herói (metros). haste=distância entre as mãos ao longo da arma.
const eu=new THREE.Euler(),qt=new THREE.Quaternion(),vv=new THREE.Vector3();
function P(base,c,ombro=.302){
  const v=travPose(base,Object.fromEntries(Object.entries(c).filter(([k])=>TRAV[k]!=null)));
  qt.setFromEuler(eu.set(v[3],v[4],v[5])).invert();
  const dentro=(k,[x,y,z])=>{vv.set(x-v[0],y-.8-v[1],z-v[2]).applyQuaternion(qt);v.set([vv.x,vv.y,vv.z],TRAV[k]);};
  if(c.M)dentro('m',c.M);
  if(c.haste){
    // A mão da arma não passa do alcance do braço: corrige antes de apoiar a outra.
    const s=new THREE.Vector3(ombro,.626,0),m=new THREE.Vector3(v[6],v[7],v[8]).sub(s);m.setLength(Math.min(.645,m.length())).add(s);v.set([m.x,m.y,m.z],6);
    vv.set(v[12],v[13],v[14]).normalize().multiplyScalar(c.haste).applyQuaternion(qt).add(m);v.set([vv.x,vv.y,vv.z],TRAV.o);
  }else if(c.O)dentro('o',c.O);
  return v;
}
function limpa(){
  for(const h of vivos){scene.remove(h.mesh);h.corda&&scene.remove(h.corda);h.extra.forEach(o=>scene.remove(o));}
  vivos.length=0;efeitos.forEach(o=>scene.remove(o));efeitos.length=0;
}

/* ---------- efeitos parados para a prancha ---------- */
const efeitos=[],aditivo=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
const guarda=o=>{scene.add(o);efeitos.push(o);return o;};
const brilho=(x,y,z,c,t,o=1)=>{const s=pedraGlow(scene,c,t,x,y,z);s.material.opacity=o;efeitos.push(s);return s;};
function raio(a,b,cor,r0,r1,o=1){ // cone de luz entre dois pontos
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),l=A.distanceTo(B),m=guarda(new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,l,10,1,true),aditivo(cor,o)));
  m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return m;
}
function gelo(x,z,r,n,alt){
  const E=pedraEscultor();
  for(let i=0;i<n;i++){
    const a=TAU*i/n+.3*Math.sin(i*7),k=r*(.75+.35*Math.abs(Math.sin(i*3.7))),h=alt*(.45+.6*Math.abs(Math.sin(i*5.3))),c=Math.sin(a),s=Math.cos(a);
    E.loft([0xE9FCFF,0x9FEBFF,0xC8F6FF][i%3],[[c*k,-.05,s*k,.13,.13],[c*(k+.08),h*.55,s*(k+.08),.1,.1],[c*(k+.25),h,s*(k+.25),.003,.003]],5);
  }
  for(let i=0;i<9;i++){const a=TAU*i/9+.2,c=Math.sin(a),s=Math.cos(a),m=E.mark(),l=r*(1.2+.5*Math.abs(Math.sin(i*4.1)));
    E.panel(0xBDF6FF,0,0,0,[[0,-.05],[l*.4,.03],[l*.7,-.03],[l,.0],[l*.68,.035],[l*.38,.09],[0,.06]],.002);E.transform(m,(u,v,w)=>[u*c+v*s,.05+w,u*s-v*c]);}
  const m=guarda(new THREE.Mesh(E.finish(),pedraBrilho(.92)));m.position.set(x,0,z);
  brilho(x,.4,z,0x6fdcff,r*3.4,.75);return m;
}
function corrente(a,b,flecha=0,lado=0){
  const E=pedraEscultor(),A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),n=Math.max(4,Math.round(A.distanceTo(B)/.13)),pt=t=>{const p=A.clone().lerp(B,t),k=4*t*(1-t);p.y-=flecha*k;p.x+=lado*k;return p;};
  for(let i=0;i<n;i++){const p=pt(i/n),q=pt((i+1)/n);const d=q.clone().sub(p).normalize(),w=new THREE.Vector3(0,1,0).cross(d).normalize().multiplyScalar(i%2?.045:.012);w.y=i%2?0:.045;
    for(const s of [-1,1])E.tube(i%2?0x899AB9:0xD8D4CC,[[p.x+s*w.x,p.y+s*w.y,p.z+s*w.z,.019],[q.x+s*w.x,q.y+s*w.y,q.z+s*w.z,.019]],4);}
  const m=guarda(new THREE.Mesh(E.finish(),armadura));m.castShadow=true;
  const w=guarda(new THREE.Mesh(G('estudo-peso',()=>{const e=pedraEscultor();peso(e);return e.finish();}),armadura));w.position.copy(B);w.scale.setScalar(1.25);w.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(pt(.9)).normalize());return m;
}
function vitrine(id,x,y,z,giro,escala=1){const g=arma(id);if(id==='arco'){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.9,-.3),new THREE.Vector3(0,-.9,-.3)]),new THREE.LineBasicMaterial({color:0xffffff}));g.add(l);}
  g.position.set(x,y,z);g.rotation.set(...giro);g.scale.setScalar(escala);return guarda(g);}
return {heroi,P,limpa,vitrine,brilho,raio,gelo,corrente,vivos,ARMAS,CORPOS};
})();
