// Corpos do elenco aprovado: Toran, Lira e Kael. Mesmos nomes de peça e pivôs do GLB do aventureiro,
// por isso toda pose de espada-aventureiro.js e toda arma servem em qualquer corpo.
// Personagem e arma são escolhas separadas, feitas no menu (interface/menu-pedra.js).
const pedraElenco=(()=>{
  const OURO=0xE9A64B,LATAO=0xFFB452,ACO=0x8992A6,FIO=0xE1DAD1,PELE=0xF2A276,COURO=0x935034,BOTA=0x492837;
  const GELO=0xBDF6FF;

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
   // crina: o cabelo fica preso à cabeça e gira com ela, em vez de cair pelas costas.
   grum:{ombro:.5,crina:true},...(emTeste?{brasa:{ombro:.37,crina:true},nix:{ombro:.262,crina:true}}:{}),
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

  // Traços leves de cada personagem. Valem com qualquer arma.
  const TRACOS={
    toran:{nome:'Toran',titulo:'Guardião Rúnico',vida:25,ritmo:1,firme:true},
    lira:{nome:'Lira',titulo:'Arqueira Lunar',vida:0,ritmo:1.08,longe:1.15},
    kael:{nome:'Kael',titulo:'Elementalista',vida:0,ritmo:1,mana:6}
  };
  // Corpos feitos no Blender. Um objeto com final _luz brilha e acompanha a peça de mesmo nome.
  // Com final _cor, também acompanha a peça e recebe a cor do jogador em pedraTinge.
  // A Lira e a versão 1 do Grum já têm o ok do Léo. A versão 2 do Grum, o Kael, o Brasa e o Nix esperam e só aparecem no testar.html.
  const ESCULPIDOS={toran:()=>toranModel,lira:()=>liraModel,grum:()=>grumModel,...(emTeste?{kael:()=>kaelModel,brasa:()=>brasaModel,nix:()=>nixModel}:{})};
  TRACOS.grum={nome:'Grum',titulo:'Quebra-Portões',vida:10,ritmo:1,furia:1.15};
  if(emTeste){TRACOS.kael.nome='Kael · em teste';Object.assign(TRACOS.grum,{nome:'Grum · em teste',voz:'grum'});
    TRACOS.brasa={nome:'Brasa · em teste',titulo:'Demônio Brincalhão',vida:0,ritmo:1,esquiva:.8,voz:'brasa'};
    TRACOS.nix={nome:'Nix · em teste',titulo:'Sombra Travessa',vida:0,ritmo:1,costas:1.2,voz:'nix'};}
  let armadura,pano,brilho;
  const pelasCostas=(p,e)=>{const a=e.mesh?.rotation.y||0,x=p.pos.x-e.pos.x,z=p.pos.z-e.pos.z;return Math.sin(a)*x+Math.cos(a)*z<-.25*Math.hypot(x,z);};
  function cria(id){
    if(!CORPOS[id]||!travelerModel)return buildAdventurer();
    armadura??=prisonFinish(.5);pano??=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
    const modelo=ESCULPIDOS[id]?.(),g=modelo?modelo.clone():new THREE.Group();
    if(modelo)g.traverse(m=>{
      if(!m.isMesh)return;
      const luz=m.name.endsWith('_luz');
      m.castShadow=!luz;m.material=luz?(brilho??=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false})):m.name==='scarf'||id==='kael'?pano:armadura;   // Kael veste só pano: sem o brilho de metal, o amarelo fica igual ao da imagem
    });
    else for(const [nome,[o,fn]] of Object.entries(CORPOS[id].pecas)){
      const m=pedraEsculpida(g,'elenco-'+id+'-'+nome,nome==='scarf'?pano:armadura,fn,...o);
      m.name=nome;m.castShadow=true;
    }
    bindOrderLegs(g);
    // Mesma hierarquia de buildTravelerPreview.
    const peca=n=>g.getObjectByName(n),torso=new THREE.Group();torso.position.y=.8;g.add(torso);
    for(const m of g.children.filter(m=>/_(luz|cor)$/.test(m.name)))peca(m.name.slice(0,-4)).attach(m);
    for(const n of ['coat','head','braid','scarf','weaponArm','freeArm'])torso.attach(peca(n));
    peca('weaponArm').attach(peca('swordElbow'));peca('freeArm').attach(peca('freeElbow'));
    peca('head').attach(peca('braid'));if(!CORPOS[id].crina)torso.attach(peca('braid'));
    const u=g.userData;u.tintas=[];g.traverse(m=>{if(m.name.endsWith('_cor'))u.tintas.push(m);});
    u.corpo=id;u.capaLonga=!!modelo;u.crina=!!CORPOS[id].crina;u.voz=TRACOS[id]?.voz;u.grip=peca('swordElbow');u.travelBlade=travelerModel.getObjectByName('travelBlade').clone();
    // Ombreiras soltas do braço: ficam no tronco e acompanham só parte do movimento.
    u.ombreiras=[['ombreiraArma','weaponArm'],['ombreiraLivre','freeArm']].filter(([n])=>peca(n)).map(([n,b])=>{torso.attach(peca(n));return [peca(n),peca(b),id==='lira'&&b==='freeArm'?.8:.42];});
    if(id==='lira'&&modelo)u.manto=peca('ombreiraLivre');
    if(u.tintas.length)pedraTinge(g,0);
    u.animateTraveler=travelerPose(g,torso,peca('weaponArm'),u.grip,peca('freeArm'),peca('freeElbow'),peca('head'),peca('scarf'),peca('braid'));
    if(peca('asaArma'))asasERabo(g,torso);
    if(peca('fumo0'))fiapos(g,torso);
    return g;
  }
  // Asas abrem na esquiva, nos golpes fortes e nos poderes. O rabo é uma corrente: cada gomo chega depois do anterior.
  function asasERabo(g,torso){
    const u=g.userData,peca=n=>g.getObjectByName(n),pose=u.animateTraveler,asas=[[peca('asaArma'),1],[peca('asaLivre'),-1]],rabo=[0,1,2,3,4].map(i=>peca('rabo'+i));
    for(const [m] of asas)torso.attach(m);
    rabo.forEach((m,i)=>(i?rabo[i-1]:torso).attach(m));
    const fogo=peca('braid_luz'),gomos=rabo.map(()=>({x:0,y:0,vx:0,vy:0}));
    let abre=0,va=0,usos=0,aberta=0,giro=g.rotation.y,px=g.position.x,pz=g.position.z,corre=0,caida=0;
    u.animateTraveler=(pl,moving,dt)=>{
      pose(pl,moving,dt);
      if(!(dt>0))return;
      dt=Math.min(dt,1/30);
      const golpe=pl.cut||pl.obra,total=pl.pd?.ready.reduce((a,b)=>a+b,0)||0;
      if(pl.dash||total>usos||golpe&&(golpe.heavy||golpe.passo===3))aberta=.34;
      usos=total;aberta=Math.max(0,aberta-dt);
      const anda=Math.min(1,Math.hypot(g.position.x-px,g.position.z-pz)/dt/7);px=g.position.x;pz=g.position.z;
      corre+=(anda-corre)*(1-Math.exp(-8*dt));caida+=((pl.dead?1:0)-caida)*(1-Math.exp(-5*dt));
      let vira=g.rotation.y-giro;giro=g.rotation.y;vira=clamp(Math.atan2(Math.sin(vira),Math.cos(vira)),-.4,.4);
      va+=((aberta&&!pl.dead?1:0)-abre)*420*dt-va*26*dt;abre+=va*dt;
      const vento=Math.sin(S.clock*(2+4*corre));
      for(const [m,s] of asas){m.rotation.set(-.1*corre+.35*caida,s*(.26+.24*corre*(1-abre)-.45*abre-.55*caida),s*(.06*vento*(1-caida)+.5*abre-.12*corre));m.scale.setScalar(1+.3*abre);}
      gomos.forEach((q,i)=>{
        const alvoY=(.13+.05*i)*Math.sin(S.clock*2.1-i*.75)*(1-caida),alvoX=((i?-.02:.12)+.05*Math.sin(S.clock*1.3-i*.6)+(i<3?.17:-.1)*corre+(i?.05:.2)*abre)*(1-caida)+caida*[-.5,-.3,-.2,-.1,0][i];
        q.y=clamp(q.y-vira*.45,-.8,.8);
        q.vx+=((alvoX-q.x)*(80-9*i)-q.vx*9)*dt;q.vy+=((alvoY-q.y)*(80-9*i)-q.vy*9)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
        rabo[i].rotation.set(q.x,q.y,0);
      });
      fogo.scale.set(1+.03*Math.sin(S.clock*11),1+.07*Math.sin(S.clock*8.3),1+.06*Math.sin(S.clock*6.7+1));
    };
  }
  // Fiapos de sombra: ondulam parados e se esticam para trás na corrida e na esquiva.
  let nevoa;
  function fiapos(g,torso){
    const u=g.userData,pose=u.animateTraveler,L=[0,1,2].map(i=>g.getObjectByName('fumo'+i));let px=g.position.x,pz=g.position.z,corre=0;
    nevoa??=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false});
    for(const m of L){torso.attach(m);m.material=nevoa;m.castShadow=false;}
    u.animateTraveler=(pl,moving,dt)=>{
      pose(pl,moving,dt);
      if(!(dt>0))return;
      corre+=(Math.min(1.6,Math.hypot(g.position.x-px,g.position.z-pz)/dt/7)-corre)*(1-Math.exp(-7*dt));px=g.position.x;pz=g.position.z;
      L.forEach((m,i)=>{const s=i===1?1:-1,t=S.clock*(1.5+.3*i)+i*2.1;
        m.rotation.set(-.25*corre+.1*Math.sin(t*.7),s*(.75*Math.min(1,corre)+.2*Math.sin(t)),s*(.16*Math.sin(t+1)-.3*corre));
        m.scale.set(1+.1*Math.sin(t*1.3),1+.18*Math.sin(t*.9+2),1+.5*corre);m.visible=!pl.dead;});
    };
  }
  return {
    cria,TRACOS,
    // Pode ser chamado de novo a cada troca de personagem: desfaz o traço anterior antes de aplicar o novo.
    aplica(p){
      const antes=p.traco,t=TRACOS[p.mesh.userData.corpo]||null;
      if((antes||null)===t){p.traco=t;return;}
      const cheio=p.hp>=p.maxHp;
      if(antes){p.maxHp-=antes.vida;p.speed/=antes.ritmo;p.dashCd/=antes.esquiva||1;}
      p.traco=t;
      if(t){p.maxHp+=t.vida;p.speed*=t.ritmo;p.dashCd*=t.esquiva||1;}
      p.hp=cheio?p.maxHp:Math.min(p.hp,p.maxHp);
    },
    // Personagem com voz própria: passo, esforço, dor e queda. Os outros usam o som comum.
    voz:(p,tipo)=>p?.traco?.voz?p.traco.voz+'-'+tipo:null,
    tick(p,dt){
      // Esforço nos poderes e no terceiro golpe da sequência.
      if(p.traco?.voz){
        const golpe=p.cut||p.obra,usos=p.pd.ready.reduce((a,b)=>a+b,0),forte=golpe!==p.ultimoGolpe&&golpe&&(golpe.heavy||golpe.passo===3);
        if(!p.dead&&(forte||usos>p.usos))pedraSom(p.traco.voz+'-esforco',{x:p.pos.x,z:p.pos.z});
        p.ultimoGolpe=golpe;p.usos=usos;
        if(p.dash&&p.dash!==p.ultimaEsquiva&&p.traco.esquiva)pedraSom(p.traco.voz+'-asas',{x:p.pos.x,z:p.pos.z});
        p.ultimaEsquiva=p.dash;
      }
      if(p.traco?.firme)p.kb.multiplyScalar(Math.exp(-7*dt));
      if(p.traco?.mana&&!p.windup)p.mana=Math.min(100,p.mana+p.traco.mana*dt);
    },
    // furia: bate mais forte com menos da metade da vida. costas: bate mais forte em quem olha para o outro lado.
    dano:(p,e)=>p.traco?.longe&&d2(p.pos,e.pos)>30?p.traco.longe:p.traco?.furia&&p.hp<p.maxHp/2?p.traco.furia:p.traco?.costas&&pelasCostas(p,e)?p.traco.costas:1
  };
})();
