// Martelo Rúnico e Arco Lunar: modelos aprovados, posturas e vida das peças.
// Poses em metros, no espaço do herói. A largura do ombro muda por personagem, então cada
// corpo tem a sua tabela, montada no primeiro uso. Assim as duas mãos alcançam o cabo em todos.
const armasNovas=(()=>{
  const GELO=0xBDF6FF,LUA=0xF4EEFF,OURO=0xE9A64B,LATAO=0xFFB452;
  const HASTES=(E,de,ate,cor=0x6B3B24)=>{
    E.tube(cor,[[0,de,0,.045],[0,(de+ate)/2,0,.05],[0,ate,0,.046]],7);
    for(let i=0;i<7;i++)E.band(i%2?0x3F2219:0x4E2B1E,-.2+.06*i,.057,.057,.036,0,0,7);
  };
  const MODELOS={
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
   arco:{brilho:LUA,mao:'o',corpo:E=>{
     E.tube(0x4E2B1E,[[0,-.16,0,.05],[0,.16,0,.05]],7);
     for(const y of [-.18,.14])E.band(LATAO,y,.06,.062,.045);
     for(const s of [-1,1]){
       E.tube(0xD8D4CC,[[0,s*.17,0,.052],[0,s*.34,.05,.064],[0,s*.56,.02,.056],[0,s*.76,-.12,.042],[0,s*.9,-.3,.026],[0,s*.93,-.42,.004]],6,.55);
       E.tube(LATAO,[[0,s*.3,.09,.03],[0,s*.42,.14,.026],[0,s*.5,.22,.003]],5,.6);
       E.tube(LATAO,[[0,s*.84,-.22,.034],[0,s*.88,-.27,.034]],6);
     }
    },luz:E=>{for(const s of [-1,1])E.tube(LUA,[[0,s*.24,.066,.022],[0,s*.44,.09,.03],[0,s*.64,.0,.02],[0,s*.76,-.09,.004]],5,.8);
    }},
  };
  const flecha=E=>{E.tube(0x8A5A3A,[[0,-.05,0,.014],[0,.86,0,.014]],5);E.loft(0xFFFFFF,[[0,.82,0,.045,.02],[0,1.04,0,.002,.002]],4);
    for(const s of [-1,1])E.panel(0xBDF6FF,0,.02,0,[[0,0],[s*.05,-.05],[s*.05,.1],[0,.16]],.01);};

  const X_=[1,0,0],Y_=[0,1,0],Z_=[0,0,1];
  const eu=new THREE.Euler(),giro=new THREE.Quaternion(),vv=new THREE.Vector3(),om=new THREE.Vector3(),mm=new THREE.Vector3();
  // M e O = mãos no espaço do herói. haste = distância entre as mãos ao longo do cabo.
  function monta(base,c,ombro){
    const v=travPose(base,Object.fromEntries(Object.entries(c).filter(([k])=>TRAV[k]!=null)));
    giro.setFromEuler(eu.set(v[3],v[4],v[5])).invert();
    const dentro=(k,[x,y,z])=>{vv.set(x-v[0],y-.8-v[1],z-v[2]).applyQuaternion(giro);v.set([vv.x,vv.y,vv.z],TRAV[k]);};
    if(c.M)dentro('m',c.M);
    if(c.haste){
      om.set(ombro,.626,0);mm.set(v[6],v[7],v[8]).sub(om);mm.setLength(Math.min(.645,mm.length())).add(om);v.set([mm.x,mm.y,mm.z],6);
      vv.set(v[12],v[13],v[14]).normalize().multiplyScalar(c.haste).applyQuaternion(giro).add(mm);v.set([vv.x,vv.y,vv.z],TRAV.o);
    }else if(c.O)dentro('o',c.O);
    return v;
  }

  /* ---------- posturas do martelo ---------- */
  const mGuarda={p:[0,-.08,0],t:[.07,.25,0],M:[.64,.95,.24],g:[.2,.97,.05],f:[.1,0,1],O:[-.5,.98,.24],a:[.12,-.16],b:[-.1,.18]};
  const alto0={p:[0,0,-.08],t:[-.22,.35,0],M:[.2,2,-.02],g:[.1,.62,-.78],f:X_,haste:-.34,a:[.12,-.3],b:[-.1,.2],h:[-.1,0]};
  const alto1={p:[0,.02,-.12],t:[-.3,.42,0],M:[.22,2,-.1],g:[.12,.4,-.91],f:X_,haste:-.34,a:[.12,-.34],b:[-.1,.22],h:[-.14,0]};
  const desce={p:[0,-.08,.08],t:[.08,.12,0],M:[.12,1.85,.5],g:[.05,.86,.5],f:X_,haste:-.34,a:[.12,-.32],b:[-.1,.45]};
  const baixo={p:[0,-.34,.24],t:[.55,-.1,0],M:[.06,.8,.82],g:[0,-.42,.9],f:X_,haste:-.34,a:[.12,-.36],b:[-.1,.56]};
  const solta={p:[0,-.2,.08],t:[.3,.3,0],M:[.34,.8,.5],g:[.35,-.42,.8],f:X_,haste:-.34,a:[.12,-.3],b:[-.1,.36]};
  const crava={p:[.02,-.2,.1],t:[.3,-.1,0],M:[.05,1.28,.52],g:[0,-1,.06],f:Z_,haste:-.3,a:[.18,-.2],b:[-.18,.22],h:[-.1,0]};
  const ariete={p:[0,-.26,.16],t:[.5,-.3,0],M:[.36,1.06,.56],g:[-.98,.14,.12],f:Y_,haste:.5,a:[.12,-.4],b:[-.1,.44],h:[-.2,0]};
  const ar=(v,y)=>({...v,p:[v.p[0],y,v.p[2]],l:[y*.96+.06,y*.96+.2]});
  const martelo={
    guarda:mGuarda,
    corrida:{...mGuarda,p:[0,-.08,.04],t:[.22,.05,0],M:[.56,1.02,-.06],g:[.34,.86,-.38],O:[-.46,.98,.16],a:[0,0],b:[0,0]},
    defesa:{p:[0,-.2,-.03],t:[.14,.1,0],M:[.4,1.3,.46],g:[-.98,.16,.08],f:Y_,haste:.52,a:[.14,-.32],b:[-.12,.28]},
    arranque:{base:travArranque,g:[.36,.3,-.88],f:X_},
    1:[[0,{p:[.02,-.14,-.06],t:[.12,.8,0],M:[.5,1.2,-.2],g:[.72,.3,-.62],f:Y_,haste:-.24,a:[.13,-.26],b:[-.1,.22]}],
      [.27,{p:[.03,-.2,-.1],t:[.14,1.02,0],M:[.44,1.24,-.32],g:[.46,.36,-.81],f:Y_,haste:-.24,a:[.13,-.3],b:[-.1,.3]}],
      [.42,{p:[0,-.26,.16],t:[.32,.08,0],M:[.24,1.02,.56],g:[.3,-.1,.95],f:Y_,haste:-.3,a:[.13,-.34],b:[-.1,.5]}],
      [.6,{p:[-.03,-.24,.15],t:[.26,-.72,0],M:[-.12,1.04,.54],g:[-.86,.02,.42],f:Y_,haste:-.3,a:[.13,-.34],b:[-.1,.5]}],
      [1,{p:[0,-.16,.05],t:[.16,-.62,0],M:[-.1,1.1,.44],g:[-.82,.34,.12],f:Y_,haste:-.3,a:[.12,-.26],b:[-.1,.32]}]],
    2:[[0,{p:[0,-.16,.04],t:[.15,-.8,0],M:[-.14,1.14,.4],g:[-.86,.36,-.16],f:Y_,haste:-.3,a:[.13,.1],b:[-.12,-.1]}],
      [.27,{p:[-.03,-.2,-.04],t:[.12,-1.02,0],M:[-.16,1.24,.34],g:[-.68,.48,-.5],f:Y_,haste:-.26,a:[.13,.26],b:[-.12,-.28]}],
      [.42,{p:[0,-.26,.16],t:[.32,-.05,0],M:[.12,1.02,.6],g:[-.12,-.08,.98],f:Y_,haste:-.3,a:[.13,.48],b:[-.12,-.34]}],
      [.6,{p:[.03,-.22,.15],t:[.22,.72,0],M:[.46,1.12,.36],g:[.92,.12,.3],f:Y_,haste:-.26,a:[.13,.48],b:[-.12,-.34]}],
      [1,{p:[0,-.14,.04],t:[.1,.6,0],M:[.48,1.12,.2],g:[.62,.74,-.1],f:Y_,haste:-.24,a:[.12,.24],b:[-.1,-.2]}]],
    3:[[0,alto0],[.3,alto1],[.41,desce],[.5,baixo],[.72,baixo],[1,solta]],
    // Queda da Geleira: agacha, sobe com o martelo atrás da cabeça e crava ao tocar o chão.
    20:[[0,{...solta,p:[0,-.36,0],t:[.42,.3,0]}],[.12,{...solta,p:[0,-.38,.04],t:[.46,.3,0]}],[.26,ar(alto0,.7)],[.4,ar(alto1,1.35)],[.52,ar(desce,.95)],
      [.62,baixo],[.84,baixo],[1,solta]],
    // Retorno do Trovão: gira por cima e solta. A mão espera aberta.
    21:[[0,{p:[.02,-.14,-.08],t:[-.04,.9,0],M:[.5,1.55,-.3],g:[.3,.5,-.8],f:X_,O:[-.4,1.35,.5],a:[.13,-.3],b:[-.1,.3]}],
      [.3,{p:[.03,-.18,-.14],t:[-.1,1.05,0],M:[.46,1.7,-.36],g:[.16,.3,-.94],f:X_,O:[-.36,1.4,.56],a:[.13,-.36],b:[-.1,.34]}],
      [.45,{p:[0,-.26,.2],t:[.34,-.25,0],M:[.2,1.4,.72],g:[0,.2,1],f:X_,O:[-.5,1.05,-.1],a:[.13,-.4],b:[-.1,.54]}],
      [.75,{p:[0,-.24,.18],t:[.3,-.35,0],M:[.16,1.35,.72],g:[0,.4,.9],f:X_,O:[-.52,1.02,-.12],a:[.13,-.4],b:[-.1,.54]}],
      [1,{...mGuarda,M:[.4,1.25,.45]}]],
    22:[[0,alto0],[.1,alto1],[.19,crava],[.78,crava],[.88,{...crava,p:[.02,-.1,.02],t:[.05,.1,0],M:[.2,1.6,.4],g:[.1,-.5,.8]}],[1,mGuarda]],
    23:[[0,alto0],[.26,alto1],[.36,desce],[.42,baixo],[.76,baixo],[1,solta]],
    24:[[0,{...ariete,p:[0,-.16,-.1],t:[.2,-.2,0],M:[.36,1.12,.36]}],[.12,ariete],[.8,ariete],[1,mGuarda]]
  };

  /* ---------- posturas do arco ---------- */
  const aGuarda={p:[0,-.08,0],t:[.05,.4,0],M:[.42,.92,.16],g:[.2,-.95,.2],f:Z_,O:[-.5,1.08,.36],e:[.12,1,.05],ef:[-.5,0,.85],a:[.1,-.18],b:[-.08,.2]};
  // Corpo largo segura o arco mais à frente, para a haste não entrar na ombreira.
  const aGuardaLarga={...aGuarda,O:[-.42,1,.66],e:[.3,1,.12]};
  const mira={p:[0,-.12,-.03],t:[.02,1.15,0],M:[.06,1.45,-.14],cm:[.6,.3,-1],g:[-.12,-.02,1],f:Y_,O:[-.1,1.42,.9],e:[.1,1,0],ef:Z_,a:[.12,-.34],b:[-.08,.34]};
  const encaixa={...mira,p:[0,-.1,0],t:[.04,.9,0],M:[-.02,1.36,.42],g:[-.1,0,1],O:[-.16,1.36,.78]};
  const larga={...mira,p:[0,-.12,-.08],t:[-.03,1.25,0],M:[.32,1.46,-.44],g:Z_,O:[-.1,1.44,.9],e:[-.1,1,.12],a:[.12,-.36],b:[-.08,.36]};
  const deita=v=>({...v,e:[.62,.78,0],t:[v.t[0]+.04,v.t[1],.08]});
  const firma=(v,y=-.3,recua=0)=>({...v,p:[0,y,v.p[2]-recua],a:[.14,-.5],b:[-.1,.46],M:[v.M[0],v.M[1]+y+.12,v.M[2]-recua],O:[v.O[0],v.O[1]+y+.12,v.O[2]-recua]});
  const ceu0={p:[0,-.12,-.04],t:[-.3,1.05,0],M:[.14,1.44,-.02],cm:[.6,.1,-1],g:[-.08,.78,.62],f:Y_,O:[-.1,1.94,.52],e:[-.1,.6,-.78],ef:[0,.78,.62],a:[.12,-.34],b:[-.08,.34],h:[-.2,0]};
  const ceu1={...ceu0,p:[0,-.12,-.08],t:[-.4,1.1,0],M:[.26,1.4,-.4],g:[0,1,.4],O:[-.1,1.98,.5],e:[-.1,.45,-.9],ef:[0,.9,.45]};
  const arco={
    guarda:aGuarda,
    corrida:{...aGuarda,t:[.2,.12,0],M:[.48,.98,.02],g:[.1,-.8,-.5],O:[-.5,1.02,.22],e:[.1,.86,-.4],a:[0,0],b:[0,0]},
    defesa:{p:[0,-.2,-.04],t:[.12,.1,0],M:[.3,1.25,.44],g:[-.9,.2,.2],f:Y_,O:[-.2,1.26,.5],e:[.86,.5,.06],ef:Z_,a:[.14,-.32],b:[-.12,.28]},
    arranque:{base:travArranque,g:[.2,-.2,-.95],f:Y_,o:[-.36,.22,-.2],e:[-.1,.36,-.92],ef:[0,1,.3]},
    1:[[0,encaixa],[.34,mira],[.46,mira],[.52,larga],[.74,larga],[1,aGuarda]],
    2:[[0,deita(encaixa)],[.34,deita(mira)],[.46,deita(mira)],[.52,deita(larga)],[.74,deita(larga)],[1,aGuarda]],
    3:[[0,encaixa],[.24,firma(mira,-.22)],[.56,firma({...mira,t:[.04,1.28,0],M:[.12,1.45,-.26]},-.3)],[.6,firma(larga,-.26,.08)],[.82,firma(larga,-.24,.04)],[1,aGuarda]],
    25:[[0,encaixa],[.3,ceu0],[.42,ceu0],[.48,ceu1],[.8,ceu1],[1,aGuarda]],
    26:[[0,encaixa],[.22,firma(mira,-.24)],[.58,firma({...mira,t:[.05,1.32,0],M:[.14,1.45,-.3]},-.34)],[.62,firma(larga,-.28,.14)],[.84,firma(larga,-.26,.08)],[1,aGuarda]],
    27:[[0,deita(encaixa)],[.3,deita(mira)],[.4,deita(mira)],[.46,deita(larga)],[.76,deita(larga)],[1,aGuarda]],
    28:[[0,{...encaixa,p:[0,-.3,.02]}],[.1,{...encaixa,p:[0,-.34,0]}],[.28,ar({...mira,t:[-.16,1.1,0],M:[.06,2.3,-.14],O:[-.1,2.34,.9]},.85)],
      [.42,ar({...larga,t:[-.2,1.2,0],M:[.32,2.5,-.44],O:[-.1,2.5,.88]},1.05)],[.66,ar({...larga,M:[.32,1.7,-.4],O:[-.1,1.7,.88]},.25)],[.76,firma(larga,-.34)],[1,aGuarda]],
    29:[[0,encaixa],[.34,ceu0],[.52,ceu0],[.57,ceu1],[.82,ceu1],[1,aGuarda]]
  };
  // Em cada ação: duração em segundos, fase do contato e a esteira da arma.
  const frio=[[.1,.55,.75],[.9,1.35,1.45]];
  const ACOES={
    martelo:{
      1:{k:1,toque:.42,rastro:[.28,.6,.86],alcance:1.32,largura:.5,cor:frio},
      2:{k:1,toque:.42,rastro:[.28,.6,.86],alcance:1.32,largura:.5,cor:frio},
      3:{k:1.5,toque:.5,rastro:[.3,.5,.8],alcance:1.32,largura:.66,cor:frio},
      20:{dur:.98,toque:.62,ar:true,rastro:[.42,.62,.86],alcance:1.32,largura:.7,cor:frio},
      21:{dur:.62,toque:.45,rastro:[.3,.46,.66],alcance:1.32,largura:.5,cor:frio},
      22:{dur:1.75,toque:.19,rastro:[.1,.19,.3],alcance:1.32,largura:.6,cor:frio},
      23:{dur:.95,toque:.42,rastro:[.26,.42,.7],alcance:1.32,largura:.7,cor:frio},
      24:{dur:.72,toque:.12}
    },
    arco:{1:{k:1,toque:.5},2:{k:1,toque:.5},3:{k:1.6,toque:.6},
      25:{dur:.72,toque:.47},26:{dur:.98,toque:.61},27:{dur:.56,toque:.45},28:{dur:.72,toque:.42,ar:true},29:{dur:.85,toque:.56}}
  };
  // EXTRAS recebe as armas feitas em outros arquivos: {equipa(p,u), vida(p,dt,u,o)}.
  const FONTES={martelo,arco},EXTRAS={},tabelas={};
  function tabela(p){
    const tipo=p.weapon.type;if(!FONTES[tipo])return null;
    const u=p.mesh.userData,ombro=u.ombro??=Math.abs(p.mesh.getObjectByName('weaponArm').position.x)||.302,chave=tipo+ombro.toFixed(3);
    if(tabelas[chave])return tabelas[chave];
    const t={},fonte=FONTES[tipo],largo=ombro>.36,troca=c=>largo&&c===aGuarda?aGuardaLarga:c,base=monta(travGuarda,troca(fonte.guarda),ombro);
    for(const k in fonte){
      const v=fonte[k];
      t[k]=Array.isArray(v)?v.map(([f,c])=>[f,monta(base,{h:[0,0],l:[0,0],...troca(c)},ombro)]):monta(v.base||base,largo&&v===arco.corrida?{...v,O:[-.42,.98,.6]}:troca(v),ombro);
    }
    return tabelas[chave]=t;
  }

  /* ---------- peças na mão ---------- */
  let fosca,runaSolta;
  function equipa(p){
    p.obra=null;
    const u=p.mesh.userData,g=u.gear,tipo=p.weapon.type;
    // A adaga da mão livre e o arco dividem o mesmo suporte, que já segue a mira do braço.
    if(u.arcoLunar)u.arcoLunar.visible=false;
    for(const o of g.left.children)if(o!==u.arcoLunar)o.visible=true;
    for(const k in EXTRAS)EXTRAS[k].guarda?.(u);
    if(u.corda)u.corda.visible=false;
    if(!FONTES[tipo])return;
    fosca??=prisonFinish(.5);
    u.wpn.clear();u.wpn.scale.setScalar(1);
    if(EXTRAS[tipo])return EXTRAS[tipo].equipa(p,u);
    if(tipo==='martelo'){
      if(!u.martelo){
        u.martelo=new THREE.Group();u.martelo.name='Martelo Rúnico';u.runa=pedraBrilho(1);
        pedraEsculpida(u.martelo,'martelo',fosca,MODELOS.martelo.corpo);
        pedraEsculpida(u.martelo,'martelo-runa',u.runa,MODELOS.martelo.luz).castShadow=false;
        u.frio=pedraGlow(u.martelo,0x58d6ff,1.1,0,.93,0);
      }
      u.wpn.add(u.martelo);return;
    }
    if(!u.arcoLunar){
      u.arcoLunar=new THREE.Group();u.arcoLunar.name='Arco Lunar';u.luar=pedraBrilho(1);
      pedraEsculpida(u.arcoLunar,'arco',fosca,MODELOS.arco.corpo);
      pedraEsculpida(u.arcoLunar,'arco-luar',u.luar,MODELOS.arco.luz).castShadow=false;
      g.left.add(u.arcoLunar);
      u.flecha=new THREE.Group();pedraEsculpida(u.flecha,'flecha',fosca,flecha);
      u.ponta=pedraGlow(u.flecha,0xcfd8ff,.6,0,1,0);
      u.corda=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3)),
        new THREE.LineBasicMaterial({color:0xf4eeff,toneMapped:false}));
      u.corda.frustumCulled=false;p.mesh.add(u.corda);
      p.mesh.addEventListener('removed',()=>{u.corda.geometry.dispose();u.corda.material.dispose();});
    }
    for(const o of g.left.children)o.visible=o===u.arcoLunar;
    g.left.visible=u.corda.visible=true;u.wpn.add(u.flecha);
  }
  const longe=p=>X.effects.some(f=>f.dono===p&&f.g.userData.martelo);
  const ptA=new THREE.Vector3(),ptB=new THREE.Vector3(),ptC=new THREE.Vector3();
  // Runas acendem na preparação, a corda acompanha a mão e a flecha some depois do disparo.
  function vida(p,dt){
    const u=p.mesh.userData,tipo=p.weapon.type,o=p.obra,k=o?Math.min(1,o.fase/o.toque):0,armado=!!o&&!o.tocou;
    if(p.dead)p.obra=null;
    if(EXTRAS[tipo])return EXTRAS[tipo].vida(p,dt,u,p.obra);
    if(tipo==='martelo'){
      u.martelo.visible=!longe(p);
      const alvo=p.dead?.25:armado?1.5+.7*k:o?1.6:1.5+.15*Math.sin(S.clock*2.2);
      u.forca=(u.forca??1)+(alvo-(u.forca??1))*(1-Math.exp(-14*dt));
      u.runa.color.setScalar(u.forca);u.frio.material.opacity=p.dead?0:Math.max(0,.45*(u.forca-.7));u.frio.scale.setScalar(.9+.5*u.forca);
      if(armado&&(o.id<0?o.passo===3:true)&&Math.random()<dt*30){
        u.martelo.getWorldPosition(ptA);u.martelo.localToWorld(ptB.set(0,.93,0));
        emit(ptB.x,ptB.y,ptB.z,0xbdf6ff,1,{speed:.6,up:.4,life:.35,size:.26,grav:1});
      }
      return;
    }
    if(tipo!=='arco')return;
    const forte=o&&(o.passo===3||o.id===26);
    const luz=p.dead?.25:armado?1+(forte?1.1:.5)*k:.92+.08*Math.sin(S.clock*2);
    u.luar.color.setScalar(luz);
    u.flecha.visible=!p.dead&&(!o||armado||o.fase>.86);
    u.ponta.material.opacity=armado?.35+.65*k:.18;u.ponta.scale.setScalar(armado?.4+(forte?1.3:.5)*k:.4);
    // Pontas do arco e mão da corda, no espaço do herói.
    const bow=u.arcoLunar;p.mesh.updateWorldMatrix(true,true);
    bow.localToWorld(ptA.set(0,.9,-.3));bow.localToWorld(ptC.set(0,-.9,-.3));
    const puxa=armado&&o.fase>.04;
    if(puxa)u.wpn.getWorldPosition(ptB);
    else{const t=o?.tocou?o.fase-o.toque:9;bow.localToWorld(ptB.set(0,0,-.3+(t<.3?.09*Math.sin(t*120)*Math.exp(-t*16):0)));}
    const a=u.corda.geometry.attributes.position;
    [ptA,ptB,ptC].forEach((v,i)=>{p.mesh.worldToLocal(v);a.setXYZ(i,v.x,v.y,v.z);});a.needsUpdate=true;
  }
  function pose(p){
    const o=p.obra;if(!o)return null;
    const a=ACOES[o.tipo]?.[o.id<0?o.passo:o.id],t=tabela(p);
    if(!a||!t||o.tipo!==p.weapon.type)return null;
    return {...a,chave:o,mistura:o.id<0?.07:.06,q:t[o.id<0?o.passo:o.id],fase:o.fase,preso:a.ar||!!a.gira,giro:a.gira?a.gira(o.fase):0};
  }
  return {TIPOS:['martelo','arco'],ACOES,tabela,estilo:tabela,pose,equipa,vida,longe,FONTES,EXTRAS,HASTES,
    // Corpo da flecha solta, deitado no eixo de voo.
    flechaSolta(pai,tam=1){
      fosca??=prisonFinish(.5);
      const g=pedraJoint(pai,0,0,0);g.rotation.x=Math.PI/2;g.scale.setScalar(tam);
      pedraEsculpida(g,'flecha',fosca,flecha,0,-.5,0).castShadow=false;return g;
    },
    marteloSolto(pai){
      fosca??=prisonFinish(.5);
      const g=pedraJoint(pai,0,0,0);
      pedraEsculpida(g,'martelo',fosca,MODELOS.martelo.corpo,0,-.7,0);
      pedraEsculpida(g,'martelo-runa',runaSolta??=pedraBrilho(1.7),MODELOS.martelo.luz,0,-.7,0);return g;
    }};
})();
