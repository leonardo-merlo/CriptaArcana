// Orc Grum, sombra Nix e demônio Brasa. Usam as peças e os pivôs de elenco-pedra.js.
// Cada corpo guarda [posição, forma, luz]. A luz é a parte que brilha no escuro e pulsa sem depender da tocha.
{
  const {CORPOS,TRACOS,pecas:{pernas,braco,capa,pelo,LATAO}}=pedraElenco;
  Object.assign(CORPOS,{
   grum:{ombro:.385,anel:0x9be04a,...(()=>{
    const verde=0x7DB23F,escuro=0x55842F,claro=0x9CCB58,osso=0xF0E2C4,couro=0x6B3F28,pelos=0x5B4033,ferro=0x747A88,barro=0xC65A2E;
    const ombreira=(E,s)=>{
      if(s<0){E.loft(ferro,[[0,-.12,0,.2,.21],[0,.03,0,.215,.22],[0,.14,0,.12,.13]]);E.band(couro,-.14,.21,.22,.045);
        for(const [x,z] of [[-.13,.1],[-.17,-.06],[-.05,.02]])E.tube(osso,[[x,.07,z,.045],[x*1.5,.2,z*1.3,.028],[x*1.6,.32,z*1.4,.003]],6);}
      else{E.oval(verde,0,-.01,0,.155,.13,.15,8);E.band(barro,-.16,.137,.14,.03);E.band(barro,-.21,.128,.13,.02);}
    };
    const [wA,wE]=braco(1,.385,1.5,verde,couro,ferro,ombreira),[fA,fE]=braco(-1,.385,1.5,verde,couro,ferro,ombreira);
    return {pecas:{
     coat:[[0,0,0],E=>{
      E.loft(verde,[[0,.82,.01,.29,.22],[0,1.0,.03,.3,.25],[0,1.2,.02,.3,.235],[0,1.38,0,.39,.255],[0,1.49,-.01,.31,.2]],10);
      // Peitoral marcado, barriga clara e pintura de guerra.
      for(const s of [-1,1]){E.oval(claro,s*.145,1.36,.165,.15,.1,.09,7);E.panel(barro,s*.2,1.34,.262,[[-.05,.05],[.05,.07],[.04,.04],[-.05,.02]],.012);E.panel(barro,s*.2,1.29,.262,[[-.05,.05],[.05,.07],[.04,.04],[-.05,.02]],.012);}
      E.oval(claro,0,1.1,.15,.17,.15,.13,8);
      // Correia cruzada com caveira.
      {const m=E.mark();E.loft(couro,[[0,-.05,0,.375,.28],[0,.05,0,.375,.28]],12);E.transform(m,(x,y,z)=>[x*.93,1.27+y-x*.62,z]);}
      E.oval(osso,.02,1.255,.295,.066,.06,.035,8);E.panel(osso,.02,1.195,.3,[[-.035,.02],[.035,.02],[.026,-.03],[-.026,-.03]],.03);
      for(const s of [-1,1])E.oval(0x2A1B1B,.02+s*.026,1.255,.33,.016,.019,.008,5);
      E.band(couro,.93,.315,.265,.12);E.oval(ferro,0,.99,.275,.1,.085,.035,8);E.oval(LATAO,0,.99,.3,.055,.048,.02,6);
      pelo(E,pelos,15,.31,.25,.86,.075,.11);
      E.pleat(barro,0,.78,.25,[[-.13,.12],[.13,.12],[.14,-.24],[.05,-.2],[0,-.33],[-.06,-.21],[-.14,-.27]]);
      for(const s of [-1,1]){E.pleat(couro,s*.24,.79,.13,[[-.09,.12],[.1,.12],[.12,-.2],[0,-.26],[-.09,-.18]]);E.oval(osso,s*.26,.66,.215,.03,.04,.02,6);}
     }],
     head:[[0,1.545,.03],E=>{
      E.loft(verde,[[0,-.08,.1,.1,.075],[0,.0,.085,.195,.15],[0,.1,.055,.215,.19],[0,.21,.03,.19,.175],[0,.31,0,.155,.15],[0,.38,-.02,.07,.07]],10);
      E.loft(claro,[[0,-.055,.15,.09,.07],[0,.02,.15,.15,.115],[0,.055,.14,.14,.105]],8);
      E.panel(0x4A2420,0,.066,.25,[[-.11,.0],[0,.02],[.11,0],[0,-.012]],.008);
      E.oval(claro,0,.132,.24,.05,.038,.035,6);for(const s of [-1,1])E.oval(escuro,s*.024,.12,.268,.012,.01,.008,5);
      for(const s of [-1,1]){
        E.tube(osso,[[s*.098,.035,.235,.03],[s*.118,.1,.268,.027],[s*.125,.175,.262,.004]],6);
        E.panel(0x1E1A18,0,.185,.215,[[s*.03,-.012],[s*.13,.018],[s*.1,-.026],[s*.05,-.028]],.006);
        E.oval(0xFFE36A,s*.078,.181,.224,.015,.011,.006,5);
        E.panel(escuro,0,.215,.208,[[s*.012,-.022],[s*.155,.016],[s*.145,.05],[s*.02,.03]],.032);
        // Orelhas largas com argola.
        E.tube(verde,[[s*.18,.13,0,.05],[s*.28,.17,-.03,.05],[s*.4,.24,-.07,.004]],6,.45);E.tube(claro,[[s*.21,.14,.022,.02],[s*.3,.18,-.01,.02],[s*.36,.215,-.04,.003]],5,.4);
        E.band(LATAO,.07,.035,.035,.02,s*.27,-.02,8);
        E.panel(barro,s*.125,.13,.196,[[-.035,.012],[.04,.022],[.035,-.002],[-.03,-.012]],.012);
      }
      // Moicano que sobe até o rabo de cavalo.
      for(let i=0;i<6;i++){const a=-.55+i*.36;E.oval(i%2?0x2A2230:0x3B3042,0,.27+.17*Math.cos(a),.16-.3*(i/5),.05,.085,.06,6);}
      E.band(osso,.43,.066,.066,.05,0,-.09,8);E.band(barro,.48,.058,.058,.03,0,-.09,8);
     }],
     braid:[[0,2.02,-.07],E=>{for(let i=0;i<7;i++){const r=.09-i*.009;E.oval(i%2?0x3B3042:0x2A2230,0,.05-.03*i*i*.55,-.05-.07*i,r,r*1.05,r,6);}}],
     scarf:[[0,1.5,-.17],E=>{
      capa(E,6,4,(u,t)=>[u*(.3+.14*t),-.62*t-.1*t*Math.abs(Math.sin(u*5)),-.08-.22*t],(u,t)=>t>.9?couro:Math.abs(u)<.35?0x7A5643:pelos);
      for(let i=0;i<9;i++){const u=i/4-1;E.oval(i%2?0x7A5643:pelos,u*.33,.0+.03*Math.cos(u*3),-.09,.09,.08,.09,6);}
     }],
     weaponArm:wA,freeArm:fA,swordElbow:wE,freeElbow:fE,...pernas(0x4A3226,couro,ferro,osso,.19)}};
   })()},
   nix:{ombro:.28,anel:0xff62ee,...(()=>{
    const breu=0x29214A,breu2=0x3B2F6B,borda=0x7A5FD6,luz=0xFF86F2,garra=0xCDBBFF;
    const ombreira=(E,s)=>{E.loft(breu2,[[0,-.1,0,.12,.125],[0,.03,0,.13,.135],[0,.1,0,.07,.075]]);
      for(let i=0;i<3;i++)E.tube(i%2?borda:breu2,[[s*.04,.05-.05*i,-.02,.05],[s*.15,.1-.05*i,-.06,.036],[s*(.27-.03*i),.2-.07*i,-.12,.003]],5,.6);};
    const garras=([o,fn],s)=>[o,E=>{fn(E);for(let i=0;i<3;i++)E.tube(garra,[[-s*.03+.035*(i-1),-.38,.045,.018],[-s*.03+.04*(i-1),-.44,.075,.012],[-s*.03+.04*(i-1),-.48,.12,.002]],4);}];
    const [wA,wE]=braco(1,.28,.85,breu,breu2,borda,ombreira),[fA,fE]=braco(-1,.28,.85,breu,breu2,borda,ombreira);
    return {pecas:{
     coat:[[0,0,0],E=>{
      E.loft(breu,[[0,.84,0,.21,.16],[0,1.08,0,.15,.125],[0,1.32,0,.25,.18],[0,1.46,0,.235,.15]],9);
      for(const s of [-1,1])for(let i=0;i<3;i++)E.panel(borda,s*.09,1.36-.075*i,.178-.018*i,[[-.06*s,.0],[.09*s,.035],[.08*s,.012],[-.05*s,-.02]],.014);
      // Saia de farrapos que termina em pontas de fumaça.
      for(let i=0;i<11;i++){const a=TAU*i/11,c=Math.cos(a),q=Math.sin(a),l=.34+.2*Math.abs(Math.sin(i*4.7)),m=E.mark();
        E.pleat(i%2?breu:breu2,0,0,0,[[-.075,0],[.075,0],[.095,-l*.6],[.03,-l],[-.02,-l*.7],[-.09,-l*.75]],.018);
        E.panel(borda,0,0,.022,[[.095,-l*.58],[.095,-l*.66],[.03,-l*1.04],[.022,-l*.93]],.006);
        E.transform(m,(x,y,z)=>{const Z=.185+z-y*.3;return [x*c+Z*q*1.15,.93+y,-x*q+Z*c];});}
      E.band(borda,.9,.215,.175,.035);
     },E=>{E.oval(luz,0,1.3,.19,.05,.065,.025,8);for(const s of [-1,1])E.panel(luz,0,1.3,.182,[[s*.06,.015],[s*.16,.075],[s*.15,.05],[s*.06,-.015]],.014);}],
     head:[[0,1.533,.01],E=>{
      E.loft(breu,[[0,-.03,.08,.07,.06],[0,.05,.045,.175,.15],[0,.17,.02,.225,.2],[0,.29,0,.2,.185],[0,.38,-.03,.11,.11],[0,.43,-.05,.02,.02]],11);
      // Chifres de fumaça em curva, um maior que o outro.
      for(const s of [-1,1]){const k=s>0?1:.82;
        E.tube(breu2,[[s*.13,.3,-.02,.075],[s*.24*k,.45*k+.02,-.05,.066],[s*.31*k,.64*k,-.08,.05],[s*.24*k,.8*k,-.1,.032],[s*.12*k,.82*k,-.1,.004]],7);
        E.tube(borda,[[s*.31*k,.62*k,-.03,.018],[s*.255*k,.77*k,-.065,.02],[s*.14*k,.82*k,-.085,.003]],5);
        E.tube(breu2,[[s*.19,.13,-.02,.05],[s*.3,.12,-.09,.036],[s*.39,.18,-.17,.003]],5,.6);}
     },E=>{
      for(const s of [-1,1])E.panel(luz,0,.185,.208,[[s*.03,-.02],[s*.085,-.045],[s*.155,-.01],[s*.17,.055],[s*.1,.045]],.018);
      // Sorriso em zigue-zague.
      const b=[];for(let i=0;i<=8;i++){const x=-.125+.25*i/8;b.push([x,.055+.55*x*x*4+(i%2?-.017:.012)]);}
      for(let i=0;i<8;i++){const [x,y]=b[i],[u,v]=b[i+1];E.panel(luz,0,0,.196-.7*x*x,[[x,y+.009],[u,v+.009],[u,v-.011],[x,y-.011]],.014);}
     }],
     braid:[[0,1.87,-.17],E=>{for(let i=0;i<8;i++){const r=.075-i*.008;E.oval(i%2?breu2:borda,.05*Math.sin(i*1.2),-.02*i+.03*Math.cos(i),-.075*i,r,r,r*1.2,6);}}],
     scarf:[[0,1.5,-.11],E=>capa(E,7,6,(u,t)=>[u*(.22+.26*t)+.04*Math.sin(t*6+u*4)*t,-(.86+.24*Math.sin(u*9))*t,-.05-.38*t*t+.05*Math.cos(u*7)*t],
       (u,t)=>t>.9?borda:t>.7&&Math.abs(u)>.5?borda:Math.abs(u)<.35?breu:breu2)],
     weaponArm:wA,freeArm:fA,swordElbow:garras(wE,1),freeElbow:garras(fE,-1),...pernas(breu,breu2,borda,garra,.15)}};
   })()},
   brasa:{ombro:.345,anel:0xff8a2a,...(()=>{
    const carvao=0x4B3038,carvao2=0x6A3D3F,chifre=0xD9B98C,ponta=0x3A2226,bronze=0xD98A3A,lava=0xFF8A2A,chama=0xFFC04A;
    const ombreira=(E,s)=>{E.loft(carvao2,[[0,-.11,0,.155,.16],[0,.03,0,.165,.17],[0,.11,0,.09,.1]],7);E.band(bronze,-.13,.165,.17,.036);
      for(let i=0;i<3;i++)E.tube(chifre,[[s*(.02+.055*i),.09-.03*i,.03-.04*i,.036],[s*(.05+.08*i),.2-.03*i,.03-.05*i,.022],[s*(.05+.1*i),.28-.05*i,.0-.05*i,.003]],5);};
    const rachas=(E)=>{for(const [x,y,z,g] of [[.02,-.18,.105,0],[-.02,-.27,.09,.5]]){E.panel(lava,x,y,z,[[-.012,.08],[.012,.03],[-.004,0],[.014,-.07],[-.02,-.02],[0,.02]],.012);}};
    const [wA,wE]=braco(1,.345,1.25,carvao,carvao2,bronze,ombreira),[fA,fE]=braco(-1,.345,1.25,carvao,carvao2,bronze,ombreira);
    wA.push(rachas);fA.push(rachas);
    return {pecas:{
     coat:[[0,0,0],E=>{
      E.loft(carvao,[[0,.83,0,.25,.19],[0,1.06,0,.21,.17],[0,1.3,.01,.325,.23],[0,1.46,0,.31,.19]],10);
      for(const s of [-1,1])E.oval(carvao2,s*.12,1.34,.145,.13,.09,.08,7);
      E.band(bronze,.93,.262,.21,.09);E.clasp(0,.975,.208,.12,.1,bronze,ponta);
      for(const s of [-1,1])E.tube(chifre,[[s*.04,.99,.24,.024],[s*.1,1.03,.25,.018],[s*.11,1.1,.25,.002]],5);
      E.pleat(0x7E1F2B,0,.78,.2,[[-.12,.15],[.12,.15],[.13,-.2],[.05,-.16],[0,-.34],[-.05,-.18],[-.13,-.24]]);
      for(let i=0;i<8;i++){const a=.75+(TAU-1.5)*i/7,c=Math.cos(a),q=Math.sin(a),m=E.mark();E.pleat(i%2?ponta:carvao2,0,0,0,[[-.1,0],[.1,0],[.11,-.24],[0,-.36],[-.11,-.24]],.02);E.panel(bronze,0,0,.02,[[-.11,-.22],[0,-.33],[.11,-.22],[.11,-.25],[0,-.37],[-.11,-.25]],.008);
        E.transform(m,(x,y,z)=>{const Z=.2+z-y*.22;return [x*c+Z*q*1.22,.93+y,-x*q+Z*c];});}
      // Rabo com ponta de flecha.
      E.tube(carvao,[[0,.9,-.18,.06],[.08,.72,-.42,.05],[.26,.62,-.62,.038],[.46,.72,-.7,.028],[.54,.9,-.68,.02]],7);
      {const m=E.mark();E.panel(0x9A2B30,0,0,0,[[-.11,-.02],[0,.04],[.11,-.02],[0,.24]],.04);E.transform(m,(x,y,z)=>[.54+x*.9,.88+y,-.68+z]);}
     },E=>{
      E.panel(chama,0,1.31,.232,[[0,.075],[.05,0],[0,-.095],[-.05,0]],.02);
      for(const s of [-1,1]){E.panel(lava,0,1.31,.222,[[s*.055,.012],[s*.13,.06],[s*.17,.03],[s*.215,.1],[s*.17,.012],[s*.125,.035],[s*.055,-.02]],.014);
        E.panel(lava,0,1.12,.178,[[s*.012,.09],[s*.05,.04],[s*.035,.0],[s*.08,-.05],[s*.03,-.02],[s*.022,.04]],.012);}
     }],
     head:[[0,1.543,.01],E=>{
      E.loft(carvao,[[0,-.03,.11,.05,.045],[0,.05,.06,.145,.135],[0,.16,.035,.18,.17],[0,.26,.02,.165,.16],[0,.33,0,.1,.1]],10);
      E.oval(carvao2,0,.125,.195,.03,.034,.026,5);
      E.loft(carvao2,[[0,-.19,.2,.004,.004],[0,-.08,.17,.04,.034],[0,.01,.14,.06,.05]],6);
      E.panel(0x24131A,0,.068,.192,[[-.085,.022],[0,.0],[.085,.022],[.05,-.014],[0,-.024],[-.05,-.014]],.008);
      for(const s of [-1,1]){
        E.tube(0xFFF3DA,[[s*.058,.066,.196,.013],[s*.06,.025,.202,.002]],4);
        E.panel(ponta,0,.2,.182,[[s*.018,-.018],[s*.14,.03],[s*.125,.058],[s*.022,.02]],.026);
        // Chifres de carneiro, em espiral ao lado do rosto.
        const R=(a,r)=>[s*(.315-r*Math.cos(a)),.2+r*Math.sin(a),.02+.045*(1.4-a)*.6];
        E.tube(chifre,Array.from({length:14},(_,i)=>{const a=.75+i*.42,r=.2-.0105*i;return [...R(a,r),Math.max(.004,.082-.0058*i)];}),7);
        for(let i=1;i<9;i++){const a=.75+i*.5,r=.2-.0125*i,k=.088-.0069*i;E.tube(0x9A6B45,[[...R(a-.05,r),k],[...R(a+.05,r),k]],7);}
        E.tube(carvao2,[[s*.16,.1,.01,.035],[s*.25,.1,.0,.026],[s*.32,.13,-.02,.003]],5,.5);
      }
     },E=>{
      for(const s of [-1,1])E.panel(chama,0,.158,.196,[[s*.028,-.004],[s*.075,-.022],[s*.125,.02],[s*.07,.016]],.012);
      // Cabelo de chamas em duas camadas.
      for(let i=0;i<9;i++){const u=(i-4)/4,h=.42-.2*u*u+.05*Math.sin(i*5);E.tube(i%2?lava:chama,[[u*.1,.29,-.02-.03*(i%3),.06],[u*.15,.29+h*.45,-.08,.058],[u*.13+.03*Math.sin(i*3),.29+h*.8,-.15,.034],[u*.17,.29+h*1.1,-.21,.002]],6);}
     }],
     braid:[[0,1.83,-.17],()=>{},E=>{for(let i=0;i<6;i++){const r=.085-i*.012;E.oval(i%2?chama:lava,0,.05-.035*i,-.06*i,r,r*1.2,r,6);}}],
     scarf:[[0,1.44,-.2],E=>{
      // Asas curtas de morcego.
      for(const s of [-1,1]){
        const O=[s*.08,.02,-.02],D=[[s*.42,.4,-.24],[s*.82,.3,-.34],[s*.76,-.04,-.34],[s*.52,-.26,-.28],[s*.2,-.34,-.16]];
        for(let i=0;i<4;i++){const m=E.mark(),a=D[i],b=D[i+1],q=[O,a,[(a[0]+b[0])/2*.93,(a[1]+b[1])/2*.86,(a[2]+b[2])/2],b];
          E.panel(i%2?0x9A2B30:0x7E1F2B,0,0,0,[[0,0],[1,0],[1,1],[0,1]],.016);
          E.transform(m,(x,y,z)=>{const p=q[x<.5?(y<.5?0:3):(y<.5?1:2)];return [p[0],p[1],p[2]+(z?0:.018)];},s<0);}
        for(const d of D.slice(0,4))E.tube(carvao2,[[...O,.03],[(O[0]+d[0])/2,(O[1]+d[1])/2+.03,(O[2]+d[2])/2,.024],[...d,.008]],5);
        E.tube(chifre,[[...D[0],.026],[s*.46,.52,-.24,.002]],5);
      }
     }],
     weaponArm:wA,freeArm:fA,swordElbow:wE,freeElbow:fE,...pernas(carvao,ponta,bronze,chifre,.172)}};
   })()}
  });

  // Vapor de raiva, sombra carregada ou fagulha em volta do corpo.
  const solta=(p,cor,n,o)=>emit(p.pos.x+rand(-.3,.3),rand(.7,1.7),p.pos.z+rand(-.3,.3),cor,n,o);
  const acende=(p,v)=>{for(const m of p.mesh.userData.luzes||[])m.color.setScalar(v);};
  Object.assign(TRACOS,{
    grum:{nome:'Grum',titulo:'Orc',vida:20,ritmo:.97,
      // Sem perder vida, bate normal. No fim da vida, bate 45% mais forte.
      golpe:p=>1+.45*clamp(1-p.hp/p.maxHp,0,1),
      tick(p,dt){
        const falta=1-p.hp/p.maxHp;
        if(!p.dead&&falta>.35&&Math.random()<dt*14*falta)solta(p,Math.random()<.5?0xff5a3a:0xffa05a,1,{speed:.5,up:1.5,life:.55,size:.34,grav:-1});
      }},
    nix:{nome:'Nix',titulo:'Sombra',vida:0,ritmo:1.05,
      // A esquiva carrega um golpe. Tudo que ele acertar no mesmo instante conta.
      golpe(p,e){
        if(!(p.sombra>S.time))return 1;
        if(!p.sombraFim){
          p.sombraFim=S.time+.14;lamEstouro(e.pos.x,1.1,e.pos.z,0xff62ee,2.1,.34,1);flashAt(e.pos.x,e.pos.z,0xff62ee,34);
          shake(.1);pedraSom('sombra-golpe',{x:e.pos.x,z:e.pos.z});
        }
        return 1.6;
      },
      tick(p,dt){
        if(p.dash){if(!(p.sombra>S.time)&&!p.dead)pedraSom('sombra-carga',{x:p.pos.x,z:p.pos.z});p.sombra=S.time+2.6;p.sombraFim=0;}
        if(p.sombraFim&&S.time>p.sombraFim)p.sombra=p.sombraFim=0;
        const cheio=p.sombra>S.time;
        acende(p,p.dead?.25:cheio?1.7+.35*Math.sin(S.clock*16):.95+.08*Math.sin(S.clock*2.4));
        if(cheio&&Math.random()<dt*34)solta(p,Math.random()<.6?0xff62ee:0x8a5cff,1,{speed:.5,up:1.2,life:.5,size:.42,grav:-1});
      }},
    brasa:{nome:'Brasa',titulo:'Demônio',vida:10,ritmo:1,
      golpe:()=>1,
      tick(p,dt){
        acende(p,p.dead?.3:1+.12*Math.sin(S.clock*7)+.07*Math.sin(S.clock*17));
        if(p.dead)return;
        if(Math.random()<dt*7)emit(p.pos.x+rand(-.15,.15),2,p.pos.z+rand(-.15,.15),Math.random()<.5?0xff8a2a:0xffc04a,1,{speed:.4,up:1.6,life:.6,size:.24,grav:-1});
        if((p.brasa=(p.brasa||0)-dt)>0)return;
        p.brasa=.35;
        for(const e of enemies)if(!e.dead&&e.spawnT<=0&&e.st.burn<=0&&d2(e.pos,p.pos)<(e.r+p.r+.55)**2&&Math.random()<.4){
          applyStatus(e,'burn',2.6);emit(e.pos.x,1,e.pos.z,0xff8a2a,12,{speed:3,up:3,life:.45,size:.36,grav:-2});
          pedraSom('brasa-pega',{x:e.pos.x,z:e.pos.z});
        }
      }}
  });
}
