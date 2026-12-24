// Lança da Alvorada e Foice de Corrente: modelos aprovados, posturas e vida das peças.
// Seguem armas-novas.js: poses em metros, no espaço do herói, com uma tabela por largura de ombro.
{
  const OURO=0xE9A64B,LATAO=0xFFB452,COURO=0x935034,SOL=0xFFE07A,RUBI=0xFF2B4E,ACO=0xE4E7F1,ACO2=0x899AB9;
  const {FONTES,EXTRAS,ACOES,TIPOS,HASTES}=armasNovas;
  const X_=[1,0,0],Y_=[0,1,0],Z_=[0,0,1];
  const dosDois=(E,faz)=>{for(const s of [-1,1]){const m=E.mark();faz();if(s<0)E.transform(m,(x,y,z)=>[x,y,-z],true);}};

  /* ---------- modelos ---------- */
  // A haste de couro fica na mão. O tubo de latão corre de dentro dela e leva a ponta.
  const cabo=E=>{
    HASTES(E,-1.02,1,0x5A2B2A);
    for(const y of [-.98,-.3,.24,.6,.94])E.band(OURO,y,.06,.06,.045);
    E.loft(LATAO,[[0,-1.24,0,.003,.003],[0,-1.08,0,.055,.055],[0,-1,0,.04,.04]],6);
  };
  const ponta=E=>{
    E.loft(OURO,[[0,.98,0,.06,.06],[0,1.05,0,.1,.08],[0,1.12,0,.06,.05]],8);
    pedraLamina(E,ACO,[[1.1,0,.07,.04],[1.24,0,.15,.045],[1.42,0,.115,.04],[1.72,0,.06,.024],[1.92,0,.002,.002]]);
    pedraLamina(E,ACO2,[[1.12,0,.04,.06],[1.26,0,.07,.06],[1.46,0,.05,.052],[1.72,0,.022,.03],[1.84,0,.002,.004]]);
    for(const s of [-1,1])for(const [a,l] of [[.35,.3],[.85,.25],[1.35,.2]]){
      const c=Math.cos(a),q=Math.sin(a);
      E.tube(LATAO,[[s*.06*q,1.1+.04*c,0,.03],[s*(.06+l*.6)*q,1.1+l*.6*c,0,.026],[s*(.06+l)*q,1.1+l*c,0,.002]],5,.6);
    }
    E.panel(0xF2ECE0,.02,.97,.05,[[0,0],[.1,-.02],[.16,-.3],[.1,-.42],[.06,-.3]],.012);
    E.panel(0xE9A820,-.06,.97,.05,[[0,0],[.08,0],[.04,-.26],[-.06,-.36],[-.04,-.2]],.012);
  };
  const pontaLuz=E=>dosDois(E,()=>{E.oval(SOL,0,1.12,.07,.055,.055,.03,8);E.panel(SOL,0,0,.05,[[-.02,1.2],[.02,1.2],[.012,1.6],[0,1.74],[-.012,1.6]],.008);});
  // Tubo de um metro. A escala em y é o quanto a lança esticou.
  const tubo=E=>{for(let i=0;i<3;i++){
    const r=.064-.007*i,m=E.mark();E.tube([OURO,LATAO,OURO][i],[[0,0,0,r],[0,1,0,r]],7);E.band(COURO,.985,r+.012,r+.012,.03,0,0,7);
    E.transform(m,(x,y,z)=>[x,(i+y)/3,z]);
  }};
  const tuboLuz=E=>{for(let i=0;i<3;i++)for(const s of [-1,1]){
    const r=.069-.007*i;E.tube(SOL,[[0,(i+.05)/3,s*r,.004],[0,(i+.5)/3,s*r,.018],[0,(i+.93)/3,s*r,.004]],4,.6);
  }};
  const foice=E=>{
    E.tube(0x3A1E22,[[0,-.3,0,.042],[0,.55,0,.046]],7);
    for(let i=0;i<5;i++)E.band(i%2?0x5E2027:0x7A2A31,-.15+.06*i,.053,.053,.036,0,0,7);
    for(const y of [-.32,.2,.5])E.band(OURO,y,.06,.06,.05);
    E.tube(LATAO,[[-.05,.55,0,.05],[-.13,.6,0,.035],[-.2,.58,0,.003]],5,.7);
    E.panel(ACO,0,0,-.015,[[-.04,.5],[.06,.72],[.24,.84],[.46,.82],[.66,.66],[.78,.4],[.6,.55],[.42,.61],[.24,.59],[.08,.48]],.03);
    dosDois(E,()=>E.panel(ACO2,0,0,.014,[[.02,.54],[.1,.68],[.25,.77],[.44,.76],[.6,.63],[.42,.67],[.25,.66],[.1,.57]],.012));
  };
  const foiceLuz=E=>dosDois(E,()=>{E.panel(RUBI,0,0,.024,[[.08,.62],[.25,.725],[.42,.72],[.25,.69]],.008);E.oval(RUBI,0,.53,.05,.034,.034,.02,6);});
  // Três farpas viradas para trás seguram o que a ponta fisgou.
  const gancho=E=>{
    E.oval(LATAO,0,-.16,0,.05,.05,.05,6);E.band(OURO,-.12,.05,.05,.05,0,0,6);
    pedraLamina(E,ACO,[[-.08,0,.05,.05],[.02,0,.1,.055],[.2,0,.05,.034],[.38,0,.003,.003]]);
    for(let i=0;i<3;i++){const a=TAU*i/3,c=Math.cos(a),q=Math.sin(a);E.tube(ACO,[[.05*c,.06,.05*q,.034],[.16*c,0,.16*q,.026],[.2*c,-.14,.2*q,.003]],5,.6);}
  };
  const gomo=E=>{const v=[];for(let i=0;i<=8;i++){const a=TAU*i/8;v.push([.046*Math.sin(a),.62*Math.cos(a),0,.02]);}E.tube(0xC9D0DE,v,4);};

  /* ---------- posturas da lança ---------- */
  const lGuarda={p:[0,-.1,0],t:[.08,.5,0],M:[.44,.94,-.04],g:[-.24,.36,.9],f:X_,haste:.55,a:[.13,-.26],b:[-.1,.24]};
  const recua={p:[0,-.24,-.16],t:[.12,.95,0],M:[.2,1.06,-.36],g:[0,.03,1],f:X_,haste:.62,a:[.14,-.42],b:[-.08,.34]};
  const fura={p:[0,-.27,.28],t:[.34,.15,0],M:[.1,1.1,.8],g:[0,.02,1],f:X_,haste:-.42,a:[.14,-.5],b:[-.08,.6]};
  const volta={p:[0,-.16,.04],t:[.14,.55,0],M:[.34,.96,.12],g:[-.1,.3,.94],f:X_,haste:.5,a:[.13,-.34],b:[-.08,.34]};
  const recuaAlto={p:[0,-.14,-.12],t:[.02,1.08,0],M:[.26,1.58,-.3],g:[-.02,-.1,1],f:X_,haste:.6,a:[.14,-.36],b:[-.08,.34]};
  const furaAlto={p:[0,-.24,.28],t:[.3,.1,0],M:[.12,1.4,.78],g:[-.02,-.1,1],f:X_,haste:-.42,a:[.14,-.48],b:[-.08,.58]};
  const roda={p:[0,-.24,0],t:[.12,-.1,0],M:[.5,1.12,.4],g:[.9,.02,.44],f:Y_,haste:-.46,a:[.16,-.18],b:[-.16,.2]};
  const ergue={p:[0,.02,-.04],t:[-.2,.25,0],M:[.24,1.95,.2],g:[.03,1,-.06],f:Z_,haste:-.4,a:[.14,-.2],b:[-.1,.2],h:[-.2,0]};
  const finca={p:[0,-.22,.14],t:[.3,.05,0],M:[.2,1.2,.58],g:[0,1,.03],f:Z_,haste:-.4,a:[.14,-.3],b:[-.1,.42]};
  const vara=(y,g,z)=>({p:[0,y,0],t:[.2,.1,0],M:[.16,y+1.3,z],g,f:X_,haste:.42,a:[.12,-.22],b:[-.1,.26],l:[y*.96+.12,y*.96+.26]});
  const crava={p:[0,-.36,.2],t:[.62,-.05,0],M:[.12,.82,.66],g:[0,-.5,.86],f:X_,haste:-.42,a:[.14,-.42],b:[-.1,.56]};
  const lanca={
    guarda:lGuarda,
    corrida:{...lGuarda,p:[0,-.08,.04],t:[.24,.12,0],M:[.5,.86,-.06],g:[-.08,.24,.97],haste:null,O:[-.46,.98,.16],a:[0,0],b:[0,0]},
    defesa:{p:[0,-.2,-.03],t:[.14,.1,0],M:[.36,1.28,.46],g:[-.98,.18,.08],f:Y_,haste:.52,a:[.14,-.32],b:[-.12,.28]},
    arranque:{base:travArranque,g:[.22,.12,-.97],f:X_},
    1:[[0,recua],[.24,{...recua,p:[0,-.26,-.2],M:[.22,1.06,-.42]}],[.36,fura],[.6,fura],[.76,volta],[1,lGuarda]],
    2:[[0,recuaAlto],[.24,{...recuaAlto,p:[0,-.14,-.16],M:[.28,1.6,-.36]}],[.36,furaAlto],[.6,furaAlto],[.76,volta],[1,lGuarda]],
    3:[[0,{...roda,t:[.1,.9,0],M:[.52,1.1,-.1],g:[.85,.05,-.5]}],[.18,{...roda,t:[.12,1.05,0],M:[.5,1.1,-.16],g:[.8,.05,-.6]}],[.34,roda],[.72,roda],[1,lGuarda]],
    // Estandarte: ergue e finca a haste ao lado.
    30:[[0,{...ergue,p:[0,-.12,0],M:[.26,1.7,.24]}],[.34,ergue],[.48,finca],[.8,finca],[1,lGuarda]],
    31:[[0,recua],[.34,{...recua,p:[0,-.34,-.26],t:[.16,1.1,0],M:[.24,1,-.46]}],[.42,{...fura,p:[0,-.34,.34]}],[.76,{...fura,p:[0,-.34,.32]}],[.88,volta],[1,lGuarda]],
    // Salto: a haste encosta no chão, estica e joga o corpo por cima.
    32:[[0,{...vara(-.2,[0,-.5,.86],.5),l:[0,0]}],[.14,{...vara(-.26,[0,-.62,.78],.5),l:[0,0]}],[.3,vara(.8,[0,-.94,.3],.42)],[.44,vara(1.4,[0,-.98,-.2],.3)],
      [.55,{...vara(1.05,[0,-.2,.98],.2),t:[-.16,.5,0]}],[.64,crava],[.84,crava],[1,lGuarda]],
    33:[[0,{...roda,t:[-.05,.8,0],M:[.44,1.7,-.12],g:[.6,.3,-.75]}],[.3,{...roda,t:[-.08,1,0],M:[.42,1.8,-.2],g:[.4,.4,-.82]}],[.42,{...fura,M:[.16,1.35,.76],t:[.3,-.2,0]}],[.7,{...fura,M:[.16,1.35,.74],t:[.3,-.25,0]}],[1,lGuarda]],
    34:[[0,recua],...Array.from({length:14},(_,i)=>[.1+.056*i,i%2?(i%4===1?fura:{...furaAlto,t:[.3,-.1,0]}):{...recua,p:[0,-.26,.06],t:[.2,.6,0],M:[.24,1.12,.2],haste:.3}]),[.9,volta],[1,lGuarda]]
  };

  /* ---------- posturas da foice ---------- */
  const fGuarda={p:[0,-.12,0],t:[.1,.06,0],M:[.54,1.02,.2],g:[.26,.9,.34],f:Z_,O:[-.48,1.06,.3],a:[.14,-.18],b:[-.12,.2]};
  const gira={p:[0,-.2,-.08],t:[.1,-.5,0],M:[.5,1.05,.12],g:[.5,.8,.2],f:Z_,O:[-.42,1.85,.05],a:[.13,.3],b:[-.1,-.3],h:[-.1,0]};
  const lancaFio={p:[0,-.24,.16],t:[.24,.6,0],M:[.5,1.12,-.26],g:[.5,.8,-.3],f:Z_,O:[-.06,1.22,.86],a:[.13,-.4],b:[-.08,.5]};
  const puxa={p:[0,-.24,-.2],t:[-.1,-.5,0],M:[.44,1.62,-.2],g:[.25,.9,-.35],f:Z_,O:[-.34,1.02,.34],a:[.14,-.42],b:[-.08,.46],h:[.05,0]};
  const arma={p:[.02,-.16,-.08],t:[.06,.95,0],M:[.52,1.36,-.26],g:[.62,.55,-.56],f:Y_,O:[-.46,1.06,.34],a:[.13,-.32],b:[-.1,.3]};
  const corta={p:[0,-.26,.18],t:[.3,.05,0],M:[.24,1.12,.62],g:[.2,.02,.98],f:Y_,O:[-.5,1,.06],a:[.13,-.36],b:[-.1,.5]};
  const passa={p:[-.03,-.26,.14],t:[.3,-.7,0],M:[-.12,1.08,.6],g:[-.86,.12,.44],f:Y_,O:[-.52,1,-.1],a:[.13,-.36],b:[-.1,.5]};
  const armaVolta={p:[0,-.14,-.02],t:[.02,-1.05,0],M:[-.16,1.5,.3],g:[-.66,.66,-.36],f:[.3,-1,0],O:[-.5,1.2,-.16],a:[.14,.3],b:[-.12,-.3]};
  const ceifa={p:[0,-.32,.24],t:[.42,.05,0],M:[.16,1,.7],g:[-.05,-.12,1],f:[.2,-1,0],O:[-.52,1.02,.02],a:[.14,.52],b:[-.12,-.38]};
  const abre={p:[.03,-.28,.2],t:[.24,.9,0],M:[.6,1.1,.3],g:[.94,.16,.2],f:[.1,-1,0],O:[-.52,1.1,.16],a:[.14,.5],b:[-.12,-.38]};
  const cruz={p:[0,-.24,0],t:[.1,0,0],M:[.62,1.24,.1],g:[.9,.35,.1],f:Y_,O:[-.64,1.24,.1],a:[.16,.12],b:[-.16,-.12]};
  const foiceP={
    guarda:fGuarda,
    corrida:{...fGuarda,p:[0,-.08,.04],t:[.24,.04,0],M:[.56,.98,-.04],g:[.4,.8,-.4],O:[-.5,1,.12],a:[0,0],b:[0,0]},
    defesa:{p:[0,-.2,-.04],t:[.14,0,0],M:[.24,1.24,.48],g:[-.7,.68,.1],f:Z_,O:[-.34,1.3,.42],a:[.14,-.3],b:[-.12,.28]},
    arranque:{base:travArranque,g:[.4,.2,-.9],f:Y_},
    1:[[0,{...gira,O:[-.46,1.5,.14]}],[.18,gira],[.3,gira],[.38,lancaFio],[.56,{...lancaFio,t:[.26,.66,0]}],[.74,puxa],[1,fGuarda]],
    2:[[0,arma],[.24,{...arma,t:[.06,1.12,0]}],[.4,corta],[.58,passa],[1,{...passa,p:[0,-.16,.04],t:[.12,-.6,0],M:[-.06,1.2,.5],g:[-.8,.5,.2]}]],
    3:[[0,armaVolta],[.3,{...armaVolta,t:[-.02,-1.2,0],M:[-.14,1.62,.22]}],[.44,ceifa],[.6,abre],[.78,abre],[1,fGuarda]],
    35:[[0,{...gira,O:[-.46,1.6,.2]}],[.24,gira],[.4,gira],[.5,{...lancaFio,O:[-.3,.9,.72],p:[0,-.32,.18],t:[.44,.4,0]}],[.76,{...puxa,O:[-.44,1.7,.2],t:[-.2,-.3,0]}],[1,fGuarda]],
    36:[[0,gira],[.34,{...gira,t:[.06,-.75,0],O:[-.46,1.86,-.12]}],[.42,{...lancaFio,p:[0,-.3,.26]}],[.62,{...lancaFio,p:[0,-.3,.24]}],[.76,puxa],[.9,puxa],[1,fGuarda]],
    37:[[0,{...cruz,t:[.1,-.6,0]}],[.12,cruz],[.86,cruz],[1,fGuarda]],
    38:[[0,armaVolta],[.36,{...armaVolta,t:[-.06,-1.25,0],M:[-.12,1.7,.16],p:[0,-.1,-.1]}],[.46,ceifa],[.58,abre],[.82,abre],[1,fGuarda]],
    // Balanço: finca o gancho longe e o corpo vai atrás dele.
    39:[[0,gira],[.12,gira],[.22,lancaFio],[.36,{...lancaFio,t:[.5,.5,0]}],[.48,{...puxa,p:[0,.5,.1],t:[.5,-.2,0],M:[.5,1.9,-.1],l:[.5,.68]}],[.66,{...arma,p:[0,.55,.1],M:[.52,1.95,-.26],l:[.55,.7]}],[.79,corta],[.9,passa],[1,fGuarda]]
  };

  /* ---------- ações ---------- */
  const suave=THREE.MathUtils.smoothstep;
  // A haste cresce entre a e b, segura até c e volta com um estalo em d.
  const estica=(a,b,c,d,m)=>f=>m*Math.min(suave(f,a,b),1-suave(f,c,d));
  const dourado=[[.75,.42,.06],[1.5,1.25,.7]],rubro=[[.75,.04,.14],[1.45,.75,.85]];
  const alcanca=estica(.33,.42,.74,.86,1);
  ACOES.lanca={
    1:{k:1,toque:.36,ritmo:.7,estica:estica(.25,.36,.56,.7,1.5)},
    2:{k:1,toque:.36,ritmo:.7,estica:estica(.25,.36,.56,.7,1.9)},
    3:{k:1.65,toque:.3,ritmo:.55,vento:'lanca-giro',estica:estica(.1,.28,.74,.88,1),gira:f=>TAU*suave(f,.24,.78)},
    30:{dur:.8,toque:.47,ritmo:.35},
    31:{dur:.95,toque:.41,ritmo:.25,estica:(f,m=6)=>m*alcanca(f)},
    32:{dur:.92,toque:.64,ar:true,ritmo:.01,vento:'lanca-salto',estica:f=>1.5*suave(f,.1,.3)*(1-suave(f,.42,.54))},
    33:{dur:.7,toque:.42,ritmo:.5},
    34:{dur:1.12,toque:.15,ritmo:.3,estica:f=>f<.1||f>.9?0:1.6*Math.max(0,-Math.cos(TAU*(f-.1)/.112))}
  };
  ACOES.foice={
    1:{k:1.3,toque:.38,ritmo:.75,roda:true,vento:'corrente-gira'},
    2:{k:.95,toque:.4,ritmo:.75,rastro:[.26,.58,.84],alcance:.95,largura:.62,cor:rubro},
    3:{k:1.45,toque:.45,ritmo:.55,rastro:[.32,.6,.86],alcance:1,largura:.75,cor:rubro},
    35:{dur:.85,toque:.49,ritmo:.35,roda:true,vento:'corrente-gira'},
    36:{dur:1,toque:.42,ritmo:.25,roda:true,vento:'corrente-gira'},
    37:{dur:1.55,toque:.12,ritmo:.6,vento:'corrente-gira',gira:f=>TAU*4*f*(1.3-.3*f*f)},
    38:{dur:.8,toque:.46,ritmo:.4,rastro:[.34,.58,.86],alcance:1.05,largura:.9,cor:rubro},
    39:{dur:.95,toque:.22,ritmo:.01,ar:true,vento:'corrente-gira',rastro:[.68,.88,.98],alcance:.98,largura:.7,cor:rubro}
  };
  FONTES.lanca=lanca;FONTES.foice=foiceP;TIPOS.push('lanca','foice');

  /* ---------- peças na mão ---------- */
  let fosca,luzSolta;
  const materia=()=>fosca??=prisonFinish(.5);
  // Lança montada por partes. userData.poe(e) estica a haste em e metros.
  function monta(pai,luz){
    const g=new THREE.Group();pai.add(g);
    pedraEsculpida(g,'lanca-cabo',materia(),cabo);
    const t=pedraJoint(g,0,.96,0),k=pedraJoint(g,0,0,0);
    pedraEsculpida(t,'lanca-tubo',materia(),tubo);pedraEsculpida(t,'lanca-tubo-luz',luz,tuboLuz).castShadow=false;
    pedraEsculpida(k,'lanca-ponta',materia(),ponta);pedraEsculpida(k,'lanca-ponta-luz',luz,pontaLuz).castShadow=false;
    g.userData.poe=e=>{t.visible=e>.02;t.scale.y=Math.max(.02,e+.03);k.position.y=e;g.userData.estica=e;};
    g.userData.poe(0);return g;
  }
  armasNovas.lancaSolta=(pai,e=0)=>{const g=monta(pai,luzSolta??=pedraBrilho(1.6));g.userData.poe(e);return g;};
  armasNovas.ganchoSolto=pai=>pedraEsculpida(pai,'foice-gancho',materia(),gancho);

  const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),D=new THREE.Vector3(),cima=new THREE.Vector3(0,1,0);
  const q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),mat=new THREE.Matrix4(),esc=new THREE.Vector3();
  EXTRAS.lanca={
    equipa(p,u){
      if(!u.lanca){
        u.sol=pedraBrilho(1);u.lanca=monta(u.wpn,u.sol);u.lanca.name='Lança da Alvorada';
        u.solHalo=pedraGlow(u.lanca,0xffc850,.8,0,1.12,0);
        p.mesh.addEventListener('removed',()=>{u.sol.dispose();u.solHalo.material.dispose();});
      }
      u.lanca.userData.poe(0);u.wpn.add(u.lanca);
    },
    vida(p,dt,u,o){
      const a=o&&o.tipo==='lanca'?o.a:null,antes=u.lanca.userData.estica,quer=a?.estica&&!p.dead?a.estica(o.fase,o.estica):0;
      // Interrompida no meio, a haste ainda recolhe em vez de sumir.
      const e=Math.max(quer,antes-dt*26*(1+.2*antes),0);
      u.lanca.userData.poe(e);
      if(antes>.35&&e<=.35)pedraSom('lanca-recolhe',{x:p.pos.x,z:p.pos.z});
      const armado=o&&!o.tocou?o.fase/o.toque:0,forte=o&&(o.id>=0||o.passo===3);
      const alvo=p.dead?.25:armado?.95+(forte?1.2:.5)*armado:o?1.35:.9+.1*Math.sin(S.clock*2.1);
      u.solForca=(u.solForca??1)+(alvo-(u.solForca??1))*(1-Math.exp(-16*dt));
      u.sol.color.setScalar(u.solForca);u.solHalo.position.y=1.12+e;
      u.solHalo.material.opacity=p.dead?0:clamp(.7*(u.solForca-.6),0,1);u.solHalo.scale.setScalar(.6+.5*u.solForca);
      if(armado&&forte&&Math.random()<dt*30){u.lanca.localToWorld(A.set(0,1.3+e,0));emit(A.x,A.y,A.z,0xffe59a,1,{speed:.6,up:.5,life:.4,size:.26,grav:0});}
    }
  };
  const MAX=112;
  EXTRAS.foice={
    guarda(u){if(u.corrente)u.corrente.visible=u.gancho.visible=u.anel.visible=false;},
    equipa(p,u){
      if(!u.foice){
        u.foice=new THREE.Group();u.foice.name='Foice de Corrente';u.rubi=pedraBrilho(1);
        pedraEsculpida(u.foice,'foice',materia(),foice);pedraEsculpida(u.foice,'foice-luz',u.rubi,foiceLuz).castShadow=false;
        u.rubiHalo=pedraGlow(u.foice,0xff2b4e,.7,.25,.68,0);
        const elo=G('esc-foice-gomo',()=>{const feita=armaDoBlender('foice-gomo');if(feita)return feita;const E=pedraEscultor();gomo(E);return E.finish();});
        u.corrente=new THREE.InstancedMesh(elo,materia(),MAX);u.corrente.frustumCulled=false;u.corrente.castShadow=true;
        u.gancho=armasNovas.ganchoSolto(p.mesh);u.gancho.castShadow=true;u.gancho.frustumCulled=false;p.mesh.add(u.corrente);
        u.ganchoHalo=pedraGlow(u.gancho,0xff2b4e,.6,0,.1,0);u.fioP=new THREE.Vector3();u.anel=pedraJoint(p.mesh,0,0,0);
        for(const [r,l,a,cor] of [[1,.13,4.3,0xff2b4e],[1.02,.035,3.9,0xffd5dc]])arcRibbon(u.anel,r,l,a,cor,0);u.fioV=new THREE.Vector3();u.fioA=0;
        p.mesh.addEventListener('removed',()=>{u.rubi.dispose();u.rubiHalo.material.dispose();u.ganchoHalo.material.dispose();u.corrente.dispose();for(const a of u.anel.children)a.material.dispose();});
      }
      u.fioP.set(NaN,0,0);p.fio=null;u.gear.left.visible=false;
      u.corrente.visible=u.gancho.visible=true;u.wpn.add(u.foice);
    },
    vida(p,dt,u,o){
      const m=p.mesh,armado=o&&!o.tocou?o.fase/o.toque:0,solto=m.parent===scene&&p.fio;
      m.updateWorldMatrix(true,true);
      const mao=m.getObjectByName('freeElbow').localToWorld(A.set(0,-.33,0));
      const P0=u.fioP;
      if(isNaN(P0.x)){P0.copy(mao);P0.y-=.6;u.fioV.set(0,0,0);}
      if(solto)P0.set(p.fio.x,p.fio.y,p.fio.z);
      else if(o&&o.id===37){
        // Ciranda: o gancho corre na borda do círculo, à frente da mão.
        const a=m.rotation.y-1.1,r=lamSuave(o.fase,0,.16)*(1-lamSuave(o.fase,.86,1))*2.9+.5;
        P0.lerp(B.set(p.pos.x+Math.sin(a)*r,1.02,p.pos.z+Math.cos(a)*r),1-Math.exp(-40*dt));
      }else if(o?.a.roda&&!o.tocou){
        u.fioA+=dt*(13+9*armado);const r=.35+.5*Math.min(1,armado*2.2);
        P0.lerp(B.set(mao.x+Math.cos(u.fioA)*r,mao.y+.1+.12*Math.sin(u.fioA*.5),mao.z+Math.sin(u.fioA)*r),1-Math.exp(-34*dt));
        if(Math.random()<dt*26)emit(P0.x,P0.y,P0.z,0xff6a84,1,{speed:.4,up:.1,life:.28,size:.24,grav:0});
      }else{
        // Pêndulo: o peso cai e balança com atraso atrás da mão.
        B.copy(mao);B.y-=.62;const passo=Math.min(dt,.03);
        u.fioV.addScaledVector(C.copy(B).sub(P0),150*passo).multiplyScalar(Math.exp(-9*passo));P0.addScaledVector(u.fioV,passo);
        C.copy(P0).sub(mao);const l=C.length();if(l>.78)P0.copy(mao).addScaledVector(C,.78/l);
        if(P0.y<.12){P0.y=.12;u.fioV.y=0;}
      }
      // Rastro do gancho enquanto ele gira acima da cabeça.
      const roda=o?.a.roda&&!o.tocou&&!solto;u.anel.visible=!!roda;
      if(roda){
        const r=.35+.5*Math.min(1,armado*2.2);u.anel.position.copy(m.worldToLocal(C.set(mao.x,mao.y+.1,mao.z)));
        u.anel.rotation.y=-u.fioA-m.rotation.y-.6;u.anel.scale.setScalar(r);u.anel.children.forEach((a,i)=>a.material.opacity=(i?.9:.75)*Math.min(1,armado*2));
      }
      const c=u.corrente;let n=0;
      const lance=(de,ate,queda,max)=>{
        const l=de.distanceTo(ate),t=Math.min(max,MAX-n,Math.max(3,Math.round(l*(1+queda*.3)/.115)));
        let ax=de.x,ay=de.y,az=de.z;
        for(let i=1;i<=t;i++){
          const k=i/t,x=de.x+(ate.x-de.x)*k,y=Math.max(.05,de.y+(ate.y-de.y)*k-queda*4*k*(1-k)),z=de.z+(ate.z-de.z)*k;
          D.set(x-ax,y-ay,z-az);const s=D.length()||.01;q0.setFromUnitVectors(cima,D.divideScalar(s));
          q1.setFromAxisAngle(cima,(i%2)*Math.PI/2);q0.multiply(q1);
          mat.compose(C.set((ax+x)/2,(ay+y)/2,(az+z)/2),q0,esc.set(1,s*1.12,1)).premultiply(inv);c.setMatrixAt(n++,mat);ax=x;ay=y;az=z;
        }
      };
      inv.copy(m.matrixWorld).invert();
      const cabo=u.foice.localToWorld(B.set(0,-.36,0)).clone(),vao=cabo.distanceTo(mao);
      lance(cabo,mao,Math.max(.04,.34*(1.5-vao)),18);
      const longe=mao.distanceTo(P0);lance(mao,P0,longe>1?.02+.012*longe:.02,MAX);
      c.count=n;c.instanceMatrix.needsUpdate=true;
      // O gancho aponta para fora da mão. No espaço do herói, por isso desfaz o giro dele.
      D.copy(P0).sub(mao).normalize();u.gancho.quaternion.setFromUnitVectors(cima,D).premultiply(m.getWorldQuaternion(q1).invert());
      u.gancho.position.copy(m.worldToLocal(C.copy(P0)));u.gancho.scale.setScalar(solto?1.35:1.05);
      const alvo=p.dead?.25:armado?.95+.9*armado:o?1.4:.9+.1*Math.sin(S.clock*2.4);
      u.rubiForca=(u.rubiForca??1)+(alvo-(u.rubiForca??1))*(1-Math.exp(-16*dt));
      u.rubi.color.setScalar(u.rubiForca);u.rubiHalo.material.opacity=p.dead?0:clamp(.6*(u.rubiForca-.7),0,1);
      u.ganchoHalo.material.opacity=p.dead?0:solto?.95:clamp(.8*(u.rubiForca-.8),0,1);u.ganchoHalo.scale.setScalar(solto?1.5:.7);
    }
  };
  const inv=new THREE.Matrix4();
}
