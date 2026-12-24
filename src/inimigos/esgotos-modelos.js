// Inimigos dos esgotos: Rato, Afogado, Escafandrista e Vexa. Comportamento em esgotos-ia.js.
// Esculpe em coordenadas do corpo inteiro e desconta a origem do osso.
const esgPeca=(peca,ossos)=>(osso,fn,op)=>peca(osso,E=>{
  const [,ox,oy,oz]=ossos[osso],m=E.mark();fn(E);E.transform(m,(x,y,z)=>[x-ox,y-oy,z-oz]);
},op);
// Pose dos bichos de quatro patas: cada canal é um número e a mistura é direta.
const ESG_QUATRO=['y','z','inclina','rola','gira','peito','cab','cabY','queixo','fA','fB','fAz','fBz','tA','tB','cauda','caudaY'];
const esgPose=(muda={},base={})=>Object.fromEntries(ESG_QUATRO.map(k=>[k,muda[k]??base[k]??0]));
function esgLinha(saida,chaves,t){
  let i=1;while(i<chaves.length-1&&t>chaves[i][0])i++;
  const a=chaves[i-1],b=chaves[i],k=(b[2]||BONECO_CURVA.suave)(clamp((t-a[0])/(b[0]-a[0]),0,1));
  for(const c of ESG_QUATRO)saida[c]=a[1][c]+(b[1][c]-a[1][c])*k;
  return saida;
}
function esgQuadrupede(b,{passo,ergue,caudas}){
  const {o,salto}=b,P=esgPose(),y0=o.corpo.position.y,z0=o.corpo.position.z,cauda=Array.from({length:caudas},()=>({x:0,v:0}));
  let anda=0,ultimo=null,ritmo=0,tempo=0;
  return {P,get ritmo(){return ritmo;},
    aplica(e,dt,alvo,taxa,vivo=1){
      const k=1-Math.exp(-taxa*dt);for(const c of ESG_QUATRO)P[c]+=(alvo[c]-P[c])*k;
      tempo+=dt;
      const s=e?e.walk-(ultimo??e.walk):0;if(e)ultimo=e.walk;
      anda+=s;ritmo+=((s>1e-5?1:0)-ritmo)*(1-Math.exp(-12*dt));
      const t=anda/passo*TAU,r=ritmo*vivo,resp=vivo*Math.sin(tempo*2.3+(e?.wob||0));
      o.corpo.position.y=y0+P.y+r*ergue*Math.abs(Math.sin(t))+.012*resp;o.corpo.position.z=z0+P.z;
      o.corpo.rotation.set(P.inclina+r*.07*Math.sin(t*2),P.gira,P.rola+r*.04*Math.sin(t),'YXZ');
      if(o.peito)o.peito.rotation.set(P.peito+.02*resp-r*.05*Math.sin(t*2),0,0);
      const olha=e?clamp(((e.face-e.mesh.rotation.y+Math.PI*3)%TAU)-Math.PI,-.6,.6)*vivo:0;
      o.cabeca.rotation.set(P.cab-r*.05*Math.sin(t*2+.6)+.03*resp,P.cabY+olha,0,'YXZ');
      if(o.queixo)o.queixo.rotation.x=P.queixo;
      // Trote: patas em diagonal andam juntas.
      const g=.62*r;
      o.fA.rotation.set(P.fA+g*Math.sin(t),0,P.fAz);o.fB.rotation.set(P.fB-g*Math.sin(t),0,P.fBz);
      o.tA.rotation.x=P.tA-g*Math.sin(t+.3);o.tB.rotation.x=P.tB+g*Math.sin(t+.3);
      cauda.forEach((c,i)=>{
        bonecoMola(c,P.caudaY*(.6+.2*i)+vivo*(.22+.12*r)*Math.sin(tempo*(1.7+3*r)-i*.9),dt,70-10*i,8);
        o['c'+(i+1)].rotation.set(P.cauda*(i?.5:1)-(i?0:P.inclina),c.x,0);
      });
      salto.updateMatrixWorld(true);
    }};
}

/* ---------- Rato ---------- */
const ESG_RATO={corpo:[null,0,.38,-.1],cabeca:['corpo',0,.45,.42],queixo:['cabeca',0,.36,.6],
  fA:['corpo',-.27,.33,.32],fB:['corpo',.27,.33,.32],tA:['corpo',-.36,.36,-.42],tB:['corpo',.36,.36,-.42],
  c1:['corpo',0,.3,-.74],c2:['c1',0,.2,-1.04],c3:['c2',0,.13,-1.36]};
function esgEscultRato(bruta){
  const peca=esgPeca(bruta,ESG_RATO),pelo=0x7a6668,claro=0xab928d,rosa=0xe09a94,dente=0xE1DAD1;
  peca('corpo',E=>{
    E.loft(pelo,[[0,.12,-.1,.3,.55],[0,.34,-.12,.42,.72],[0,.6,-.2,.34,.56],[0,.76,-.26,.12,.22]],10);
    for(let i=0;i<6;i++)esgGiro(E,0,.7-.02*i,.12-.17*i,-.9,0,0,1,q=>q.loft(i%2?0x5e4c52:0x4b3e46,[[0,-.05,0,.07,.05],[0,.24,0,.004,.004]],4));
    E.loft(claro,[[0,.18,.32,.2,.16],[0,.42,.33,.25,.2],[0,.58,.28,.14,.14]],9);
  });
  peca('cabeca',E=>{
    E.loft(claro,[[0,.3,.5,.16,.14],[0,.45,.48,.25,.24],[0,.6,.42,.14,.16]],9);
    esgGiro(E,0,.42,.55,Math.PI/2+.12,0,0,1,q=>q.loft(claro,[[0,0,0,.2,.15],[0,.25,0,.13,.1],[0,.42,.02,.05,.05]],8));
    E.oval(rosa,0,.37,1,.05,.045,.045,6);
    for(const s of [-1,1]){
      esgGiro(E,s*.2,.6,.45,-.25,s*.3,-s*.35,1.15,q=>{q.loft(pelo,[[0,0,0,.06,.05],[0,.12,0,.16,.05],[0,.26,0,.09,.03]],8);q.oval(rosa,0,.13,.04,.1,.09,.02,7);});
      E.panel(dente,s*.03,.27,.95,[[-.02,.07],[.02,.07],[0,-.09]],.02);
    }
  });
  peca('cabeca',E=>{for(const s of [-1,1])E.oval(0xff4a34,s*.13,.5,.72,.05,.04,.035,6);},{brilho:1.8});
  peca('queixo',E=>{E.loft(0x8d7470,[[0,.27,.72,.09,.16],[0,.33,.7,.11,.2]],7);for(const s of [-1,1])E.panel(dente,s*.025,.3,.88,[[-.016,0],[.016,0],[0,.07]],.02);});
  for(const s of [-1,1]){
    const l=s<0?'A':'B';
    peca('f'+l,E=>{E.tube(pelo,[[s*.26,.36,.3,.11],[s*.33,.12,.46,.065]],6);E.oval(rosa,s*.33,.05,.52,.075,.05,.13,6);});
    peca('t'+l,E=>{E.tube(pelo,[[s*.34,.38,-.44,.21],[s*.44,.14,-.25,.095]],7);E.oval(rosa,s*.45,.05,-.13,.085,.05,.2,6);});
  }
  peca('c1',E=>E.tube(rosa,[[0,.3,-.68,.09],[0,.2,-1.04,.07]],6));
  peca('c2',E=>E.tube(rosa,[[0,.2,-1.04,.07],[0,.13,-1.36,.052]],6));
  peca('c3',E=>E.tube(rosa,[[0,.13,-1.36,.052],[0,.1,-1.6,.035],[0,.12,-1.84,.008]],6));
}
PEDRA_ATORES.rato=()=>{
  const novo=!!esgGlbRato,b=novo?esgBonecoGlb('rato',esgGlbRato,.78):pedraBoneco('esg-rato',ESG_RATO,esgEscultRato,.72),{root,salto}=b;root.scale.setScalar(novo?.68:1.08);
  const m=novo?esgAndar(b,{passo:.85,ergue:.16,pesado:.5}):esgQuadrupede(b,{passo:1.5,ergue:.07,caudas:3}),alvo=esgPose();
  const base=esgPose({cab:.05}),corre=esgPose({y:-.03,cab:-.08,cauda:.12}),
    arma=esgPose({y:-.13,z:-.26,inclina:-.12,cab:-.3,queixo:.55,fA:-.35,fB:-.35,tA:.5,tB:.5,cauda:.5}),
    solta=esgPose({y:.16,z:.15,inclina:-.1,cab:-.12,queixo:.75,fA:-1.35,fB:-1.35,tA:1.1,tB:1.1,cauda:-.1}),
    morde=esgPose({y:-.02,z:.1,inclina:.16,cab:.25,queixo:.05,fA:-.3,fB:-.3,tA:.2,tB:.2}),
    tonto=esgPose({y:-.1,rola:.12,cab:.35,queixo:.3});
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=12;
    if(e.st.stun>0){Object.assign(alvo,tonto);alvo.cabY=.25*Math.sin(S.clock*4+e.wob);}
    else if(a){
      if(!a.bateu){taxa=24;Object.assign(alvo,arma);alvo.rola=.03*Math.sin(S.clock*60);}
      else{taxa=32;esgLinha(alvo,[[0,solta],[.16,solta],[.26,morde,BONECO_CURVA.cai],[.6,base]],a.pos);}
    }else for(const c of ESG_QUATRO)alvo[c]=base[c]+(corre[c]-base[c])*m.ritmo;
    const k=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);
    if(k>.01){alvo.z-=.12*k;alvo.cab-=.5*k;alvo.queixo+=.5*k;}
    m.aplica(e,dt,alvo,taxa);salto.position.y=.88+(e.alto||0);
    b.mat.userData.luz.value=a&&!a.bateu?1.9:1;
  };
  m.aplica(null,1,base,99);
  root.userData.quedaDur=.8;let bateu=false;
  root.userData.queda=(e,t,q)=>{
    const L=q.lado,deita=novo?esgPose({y:-.62,rola:-1.5*L,cab:.1,cabY:.2*L,queixo:.35,fA:-1.05,fB:-1.3,tA:1.25,tB:1,cauda:.05,caudaY:.2*L}):esgPose({y:-.06,rola:-1.75*L,cab:.2,cabY:.25*L,queixo:.4,fA:-.7,fB:-.5,tA:.8,tB:.55,cauda:.1,caudaY:.35*L});
    m.aplica(null,1/60,deita,3+t*22,0);
    salto.position.y=.88+.3*Math.sin(Math.PI*clamp(t/.4,0,1));
    b.mat.userData.luz.value=1-bonecoSuave(t,.1,.6);
    if(!bateu&&t>.38){bateu=true;pedraSom('queda-corpo',{x:root.position.x,z:root.position.z,vol:.55,tom:1.5});}
  };
  return root;
};

/* ---------- Afogado ---------- */
const ESG_HOMEM=(largo=1)=>({bacia:[null,0,.86,0],torso:['bacia',0,.98,0],cabeca:['torso',0,1.55,.06],queixo:['cabeca',0,1.62,.12],
  bracoA:['torso',-.36*largo,1.42,0],anteA:['bracoA',-.36*largo,1.08,0],maoA:['anteA',-.36*largo,.76,0],
  bracoB:['torso',.36*largo,1.42,0],anteB:['bracoB',.36*largo,1.08,0],maoB:['anteB',.36*largo,.76,0],
  coxaA:['bacia',-.16,.84,0],canelaA:['coxaA',-.16,.46,0],peA:['canelaA',-.16,.09,0],
  coxaB:['bacia',.16,.84,0],canelaB:['coxaB',.16,.46,0],peB:['canelaB',.16,.09,0]});
const ESG_MED={braco:[.34,.32],perna:[.38,.37],tornozelo:.09,sola:.15,ciclo:1.35,apoio:.6,largura:.17,ergue:.11,balanca:.03,bracos:.1,joelho:.28};
const ESG_AFOGADO=ESG_HOMEM();
function esgEscultAfogado(bruta){
  const peca=esgPeca(bruta,ESG_AFOGADO),pele=0x8fc4b0,pele2=0x659a8e,trapo=0x4a5b69,trapo2=0x34424f,alga=0x4a9043,alga2=0x2c5a34,fundo=0x14211f;
  peca('bacia',E=>{
    E.loft(trapo2,[[0,.72,0,.3,.26],[0,.94,0,.33,.28]],10);E.band(PC.couro,.9,.35,.31,.09);E.clasp(0,.945,.32,.08,.06,PC.latao,PC.breu);
    // Barra rasgada da túnica.
    bonecoPano(E,trapo,24,3,(u,v)=>{const a=u*TAU,w=.33+.1*v;return [Math.sin(a)*w*1.08,.93-.34*v+(v>.99?.14*(1-bonecoRasgo(u,9,3)):0),Math.cos(a)*w];},.02);
  });
  peca('torso',E=>{
    E.loft(trapo,[[0,.95,.02,.34,.29],[0,1.15,.05,.42,.36],[0,1.36,.02,.41,.3],[0,1.5,.03,.26,.21]],10);
    E.oval(pele,0,1.06,.24,.23,.2,.16,9);E.loft(pele2,[[0,1.44,.03,.12,.12],[0,1.6,.06,.1,.1]],7);
    for(const s of [-1,1])E.oval(trapo2,s*.33,1.43,0,.17,.13,.18,7);
    E.tube(0x8a7a55,[[-.36,1.45,.16,.035],[-.1,1.22,.36,.035],[.3,1,.3,.035]],5);
    for(const [x,y,z] of [[-.28,1.46,.24],[.24,1.4,.24],[.36,1.3,-.16],[-.1,1.45,-.3]])E.tube(y>1.42?alga:alga2,[[x,y,z,.045],[x-.05,y-.27,z*1.25,.038],[x+.02,y-.52,z*1.2,.008]],5);
  });
  peca('cabeca',E=>{
    E.loft(pele,[[0,1.55,.1,.1,.1],[0,1.63,.09,.17,.17],[0,1.78,.06,.21,.2],[0,1.94,.02,.13,.13]],9);
    for(const s of [-1,1]){E.oval(fundo,s*.085,1.76,.225,.055,.05,.04,7);E.tube(pele2,[[s*.02,1.8,.27,.02],[s*.15,1.82,.2,.024]],5);}
    E.panel(fundo,0,1.64,.24,[[-.06,.03],[.06,.03],[.05,-.03],[-.05,-.03]],.02);
    for(let i=0;i<9;i++){const a=1.75+i*.35;E.tube(i%2?alga:alga2,[[.13*Math.sin(a),1.93,.02+.1*Math.cos(a),.05],[.23*Math.sin(a),1.74,.03+.2*Math.cos(a),.045],[.22*Math.sin(a),1.36+.06*(i%3),.02+.22*Math.cos(a),.01]],5);}
  });
  peca('cabeca',E=>{for(const s of [-1,1])E.oval(0xb8ffe6,s*.085,1.76,.255,.035,.03,.02,6);},{brilho:1.7});
  peca('queixo',E=>E.loft(pele2,[[0,1.52,.16,.06,.06],[0,1.6,.17,.09,.08]],7));
  for(const s of [-1,1]){
    const l=s<0?'A':'B',x=s*.36,c=s*.16;
    peca('braco'+l,E=>E.loft(trapo,[[x,1.05,0,.095,.1],[x,1.25,0,.12,.13],[x,1.45,0,.11,.12]],7));
    peca('ante'+l,E=>{E.loft(pele,[[x,.76,0,.06,.06],[x,.95,0,.085,.09],[x,1.1,0,.08,.08]],7);E.loft(trapo2,[[x,1,0,.12,.12],[x,1.1,0,.1,.1]],7);});
    peca('mao'+l,E=>{E.oval(pele,x,.7,0,.065,.08,.08,6);for(let i=-1;i<2;i++)E.tube(pele2,[[x,.66,i*.045,.027],[x-s*.03,.55,i*.06+.02,.022],[x-s*.06,.5,i*.06+.04,.006]],5);});
    peca('coxa'+l,E=>E.loft(trapo2,[[c,.45,0,.11,.12],[c,.65,0,.14,.15],[c,.86,0,.13,.14]],7));
    peca('canela'+l,E=>{E.loft(pele2,[[c,.1,0,.065,.07],[c,.3,-.01,.085,.095],[c,.48,0,.09,.095]],7);E.loft(trapo2,[[c,.36,0,.12,.125],[c,.48,0,.115,.12]],7);});
    peca('pe'+l,E=>E.loft(pele,[[c,0,.07,.09,.17],[c,.06,.05,.085,.14],[c,.14,0,.065,.075]],7));
  }
  // Croque de barco, apontado para a frente da mão.
  peca('maoA',E=>{
    E.tube(0x9a704c,[[-.36,.68,-.75,.04],[-.36,.68,1.05,.036]],6);for(const z of [-.7,.35])E.oval(PC.latao,-.36,.68,z,.06,.06,.05,6);
    E.tube(PC.claro,[[-.36,.68,1,.055],[-.36,.68,1.28,.05],[-.36,.6,1.45,.045],[-.36,.44,1.46,.038],[-.36,.36,1.34,.008]],6);
    E.tube(PC.claro,[[-.36,.7,1.2,.045],[-.36,.74,1.6,.006]],5);
  });
}
// Queda comum dos dois humanos: joelhos primeiro, depois o corpo de bruços sobre um braço.
function esgQuedaHumana(b,m,base,{som='queda-corpo',peso=1}={}){
  const puxa=bonecoPose(base,{quadril:[0,.6,-.05],bacia:[.3,.2,.1],torso:[.4,-.1,.12],cabeca:[-.4,.2,.1],maoA:[-.5,.8,.35],maoB:[.45,.85,.3],peA:[-.2,0,.1],peB:[.2,0,-.25],rotB:[.6,.2,0],extra:[.5,-.4,.5]});
  const joelhos=bonecoPose(puxa,{quadril:[0,.42,-.04],bacia:[.6,.1,.08],torso:[.5,-.1,.1],cabeca:[.2,.2,.1],maoA:[-.5,.35,.55],giraA:[-.6,-.5,0],maoB:[.45,.4,.5],giraB:[-.8,0,.2],peA:[-.2,.02,-.42],rotA:[1.3,0,0],peB:[.2,.02,-.45],rotB:[1.3,0,0]});
  const chao=bonecoPose(joelhos,{quadril:[0,.2,-.2],bacia:[1.42,.05,.06],torso:[.1,.1,.05],cabeca:[-.35,.7,.1],maoA:[-.78,.09,.5],giraA:[-.05,-.6,0],maoB:[.6,.09,.72],giraB:[-1.45,.3,0],peA:[-.2,.03,-.86],rotA:[1.5,-.2,0],peB:[.18,.03,-.9],rotB:[1.5,.25,0]});
  b.root.userData.quedaDur=1.05;let inicio,sons=0;
  b.root.userData.queda=(e,t)=>{
    inicio??=Float32Array.from(m.C);
    bonecoLinha(m.C,[[0,inicio],[.2,puxa],[.5,joelhos,BONECO_CURVA.cai],[.85,chao,BONECO_CURVA.cai],[1.05,chao]],t);
    if(t>.85)m.C[1]+=.025*Math.sin(Math.PI*clamp((t-.85)/.2,0,1));
    m.P.set(m.C);m.ritmo=0;m.aplica();b.salto.position.y=.88;
    b.mat.userData.luz.value=1-bonecoSuave(t,.1,.8);
    const x=b.root.position.x,z=b.root.position.z;
    if(sons<1&&t>.48){sons=1;pedraSom(som,{x,z,vol:.5,tom:1.2});}
    if(sons<2&&t>.84){sons=2;pedraSom(som,{x,z,vol:peso});esgRespinga(x,z,.6,false);}
  };
}
PEDRA_ATORES.afogado=()=>{
  const novo=!!esgGlbAfogado,b=novo?esgBonecoGlb('afogado',esgGlbAfogado,.62):pedraBoneco('esg-afogado',ESG_AFOGADO,esgEscultAfogado,.6),{root}=b;root.scale.setScalar(1.08);
  const base=bonecoPose(null,{quadril:[0,.76,-.04],bacia:[.14,.1,0],torso:[.32,-.1,.06],cabeca:[-.3,-.1,.18],maoA:[-.48,.86,.24],giraA:[-.75,.1,.1],maoB:[.44,.82,.3],giraB:[-.5,0,.1],
    peA:[-.19,0,.12],rotA:[0,-.2,0],peB:[.19,0,-.18],rotB:[.05,.3,0],extra:[.25,-.4,.5]});
  const anda=bonecoPose(base,{bacia:[.22,0,0],torso:[.42,0,-.05],cabeca:[-.45,0,-.15],maoB:[.42,1.08,.55],giraB:[-1.2,0,0]});
  const nada=bonecoPose(base,{quadril:[0,.72,.05],bacia:[.5,0,0],torso:[.5,0,0],cabeca:[-.8,0,0],maoA:[-.44,1.1,.5],giraA:[-.15,.1,0],maoB:[.4,1.15,.75],giraB:[-1.4,0,0]});
  const arma=bonecoPose(base,{quadril:[-.03,.7,-.2],bacia:[-.05,-.3,0],torso:[-.12,-.5,-.08],cabeca:[-.05,.7,0],maoA:[-.42,1.72,-.12],giraA:[-1.35,-.25,0],maoB:[-.05,1.5,.3],giraB:[-1.6,0,0],peA:[-.2,0,.06],peB:[.2,0,-.4],extra:[.5,-.8,.6]});
  const bate=bonecoPose(base,{quadril:[.02,.64,.22],bacia:[.35,.15,0],torso:[.55,.25,.04],cabeca:[-.6,-.25,0],maoA:[-.12,.72,.72],giraA:[.35,.1,0],maoB:[.14,.95,.5],giraB:[-.6,0,0],peA:[-.2,0,.5],peB:[.2,0,-.42],rotB:[.6,.3,0],extra:[.55,-.7,.6]});
  const puxa=bonecoPose(bate,{quadril:[0,.7,-.1],torso:[.1,-.2,0],maoA:[-.36,.95,.2],giraA:[.05,0,0]});
  const tonto=bonecoPose(base,{torso:[.55,0,.15],cabeca:[.2,.1,.3],maoA:[-.4,.7,.2],maoB:[.4,.68,.2],extra:[.5,0,0]});
  // O corpo novo é mais alto: quadril e mãos sobem juntos, e ele anda mais curvado, com o rosto para cima.
  if(novo)for(const q of [base,anda,nada,arma,bate,puxa,tonto]){q[1]+=.13;q[13]+=.13;q[19]+=.13;}
  if(novo)for(const q of [base,anda,puxa]){q[6]+=.1;q[9]-=.24;}
  const alvo=bonecoPose(base),m=bonecoMarionete(b,novo?{...ESG_MED,braco:[.43,.4],perna:[.44,.45],ciclo:1.5}:ESG_MED,base);
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=9;
    if(e.st.stun>0){alvo.set(tonto);alvo[11]+=.2*Math.sin(S.clock*3+e.wob);}
    else if(a){taxa=30;
      if(!a.bateu){const k=a.t/a.etapa.aviso;bonecoLinha(alvo,[[0,base],[.5,arma,BONECO_CURVA.solta],[.82,arma],[1,bate,BONECO_CURVA.cai]],k);if(k>.5&&k<.82)alvo[13]+=.02*Math.sin(k*60);}
      else bonecoLinha(alvo,[[0,bate],[.14,bate],[.42,puxa],[.95,base]],a.pos);
    }else{bonecoMistura(alvo,base,e.naAgua?nada:anda,m.ritmo);alvo[8]+=.06*Math.sin(S.clock*1.4+e.wob);alvo[11]+=.08*Math.sin(S.clock*1.1+e.wob);}
    m.chega(alvo,dt,taxa);m.passos(e,dt);m.golpe(e,dt);m.olha(e);m.aplica();
    b.mat.userData.luz.value=a&&!a.bateu?2:1+.2*Math.sin(S.clock*2+e.wob);
    if(Math.random()<dt*2.5)emit(e.pos.x+rand(-.3,.3),1.1,e.pos.z+rand(-.3,.3),0x9ff0dc,1,{speed:.1,up:.1,life:.5,size:.16,grav:-6});
  };
  m.aplica();esgQuedaHumana(b,m,base);
  return root;
};

/* ---------- Escafandrista ---------- */
const ESG_ESCAFANDRO=ESG_HOMEM(1.24);
function esgEscultEscafandro(bruta){
  const peca=esgPeca(bruta,ESG_ESCAFANDRO),lona=0xa59164,lona2=0x776848,cobre=0xc06f3e,cobre2=0xE98142,luva=0x5a4640,vidro=PC.breu;
  peca('bacia',E=>{E.loft(lona,[[0,.7,0,.33,.29],[0,.98,0,.38,.33]],10);E.band(PC.couro,.86,.4,.35,.12);for(const s of [-1,0,1])E.clasp(s*.2,.92,.34,.07,.07,PC.latao,PC.ferro);});
  peca('torso',E=>{
    E.loft(lona,[[0,.95,0,.38,.33],[0,1.18,0,.43,.35],[0,1.4,0,.42,.31]],10);
    E.loft(cobre,[[0,1.3,0,.52,.4],[0,1.42,0,.5,.39],[0,1.54,0,.3,.28]],10);E.band(PC.latao,1.3,.53,.41,.05);
    for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;E.oval(PC.ouro,.5*Math.sin(a),1.4,.4*Math.cos(a),.035,.035,.035,5);}
    for(const s of [-1,1]){E.loft(cobre,[[s*.17,.9,-.42,.13,.13],[s*.17,1.45,-.42,.15,.15],[s*.17,1.58,-.42,.06,.06]],8);E.band(PC.latao,1.1,.16,.16,.05,s*.17,-.42);}
    E.tube(0x4a4452,[[.17,1.58,-.42,.05],[.44,1.82,-.42,.05],[.36,1.96,-.14,.05]],6);
  });
  peca('cabeca',E=>{
    E.loft(cobre2,[[0,1.52,.03,.24,.24],[0,1.62,.03,.33,.33],[0,1.84,.03,.36,.36],[0,2.04,.03,.27,.27],[0,2.13,.03,.1,.1]],12);E.band(PC.latao,1.56,.3,.3,.06,0,.03,12);
    esgGiro(E,0,1.8,.34,Math.PI/2,0,0,1,q=>{q.loft(PC.latao,[[0,-.05,0,.23,.23],[0,.08,0,.21,.21]],12);q.loft(vidro,[[0,.06,0,.17,.17],[0,.09,0,.17,.17]],12);});
    for(const s of [-1,1])esgGiro(E,s*.33,1.82,.05,0,0,-s*Math.PI/2,1,q=>q.loft(PC.latao,[[0,-.03,0,.14,.14],[0,.06,0,.12,.12]],10));
  });
  peca('cabeca',E=>{E.oval(0x9dffcf,0,1.8,.44,.12,.12,.02,10);E.oval(0xeafff4,0,1.8,.46,.05,.05,.015,8);},{brilho:1.5});
  for(const s of [-1,1]){
    const l=s<0?'A':'B',x=s*.36*1.24,c=s*.16;
    peca('braco'+l,E=>{E.loft(lona,[[x,1.05,0,.12,.13],[x,1.25,0,.15,.16],[x,1.45,0,.14,.15]],8);E.oval(cobre,x,1.44,0,.18,.13,.19,8);});
    peca('ante'+l,E=>{E.loft(lona2,[[x,.8,0,.11,.115],[x,.95,0,.13,.135],[x,1.1,0,.12,.12]],8);E.band(PC.latao,.8,.13,.13,.05,x,0);});
    peca('mao'+l,E=>{E.oval(luva,x,.7,0,.1,.11,.11,7);for(let i=-1;i<2;i++)E.oval(luva,x-s*.05,.62,i*.07,.05,.07,.04,5);});
    peca('coxa'+l,E=>E.loft(lona,[[c,.45,0,.14,.15],[c,.66,0,.17,.18],[c,.86,0,.15,.16]],8));
    peca('canela'+l,E=>{E.loft(lona2,[[c,.12,0,.12,.13],[c,.32,0,.135,.145],[c,.48,0,.14,.145]],8);E.oval(PC.latao,c,.47,.12,.09,.08,.05,6);});
    peca('pe'+l,E=>{E.loft(cobre,[[c,-.01,.06,.14,.23],[c,.08,.05,.135,.2],[c,.16,0,.12,.13]],8);E.band(PC.latao,.0,.15,.24,.035,c,.06);});
  }
  // Lança-arpão. O arpão carregado é um osso à parte para sumir no disparo.
  const x=-.36*1.24,y=.68;
  peca('maoA',E=>{
    esgGiro(E,x,y,0,Math.PI/2,0,0,1,q=>{q.loft(0x8a5f40,[[0,-.5,0,.09,.12],[0,.05,0,.075,.1],[0,.75,0,.055,.065]],7);q.loft(PC.latao,[[0,.7,0,.1,.1],[0,.82,0,.1,.1]],9);q.loft(PC.aco,[[0,.1,-.1,.1,.09],[0,.35,-.1,.1,.09]],8);});
    E.tube(PC.ferro,[[x,y-.08,.1,.03],[x,y-.24,.05,.03]],5);
  });
}
const ESG_ARPAO=esgGlbEscafandro?E=>{
  // Haste e duas cabeças de farpa, como na imagem.
  E.tube(0x6b625f,[[0,0,-.5,.026],[0,0,.62,.024]],6);
  for(const [z,k] of [[.3,.85],[.56,1]]){
    esgGiro(E,0,0,z,Math.PI/2,0,0,1,q=>q.loft(0x9a9594,[[0,0,0,.05*k,.03],[0,.1*k,0,.075*k,.032],[0,.36*k,0,.004,.004]],4));
    for(const s of [-1,1])E.tube(0x9a9594,[[s*.05*k,0,z+.12*k,.028],[s*.15*k,0,z-.1*k,.004]],4);
  }
}:E=>{E.tube(PC.aco,[[0,0,-.5,.032],[0,0,.55,.03]],5);esgGiro(E,0,0,.5,Math.PI/2,0,0,1,q=>q.loft(PC.claro,[[0,0,0,.11,.035],[0,.07,0,.12,.035],[0,.42,0,.004,.004]],4));for(const s of [-1,1])E.tube(PC.claro,[[s*.09,0,.52,.025],[s*.17,0,.3,.005]],4);};
PEDRA_ATORES.escafandro=()=>{
  const b=esgGlbEscafandro?esgBonecoGlb('escafandro',esgGlbEscafandro,.55):pedraBoneco('esg-escafandro',ESG_ESCAFANDRO,esgEscultEscafandro,.5),{root,o}=b;root.scale.setScalar(1.2);
  const arpao=pedraEsculpida(o.maoA,'esg-arpao',b.mat,ESG_ARPAO,0,esgGlbEscafandro?-.1:-.08,.95);
  // A pele do boneco espera o atributo de brilho em toda malha que usa o mesmo material.
  if(!arpao.geometry.attributes.brilho)arpao.geometry.setAttribute('brilho',new THREE.Float32BufferAttribute(new Float32Array(arpao.geometry.attributes.position.count*3),3));
  root.userData.arpao=arpao;
  const base=bonecoPose(null,{quadril:[0,.79,-.02],bacia:[.05,-.25,0],torso:[.12,-.2,0],cabeca:[-.08,.35,0],maoA:[-.28,.95,.2],giraA:[.25,.45,0],maoB:[.12,.98,.62],giraB:[-1.2,-.3,-.5],
    peA:[-.22,0,-.12],rotA:[0,-.35,0],peB:[.22,0,.16],rotB:[0,.25,0],extra:[0,-.7,.7]});
  const anda=bonecoPose(base,{bacia:[.1,0,0],torso:[.2,-.15,0]});
  const mira=bonecoPose(base,{quadril:[-.02,.72,-.14],bacia:[.02,-.35,0],torso:[.08,-.2,-.03],cabeca:[-.02,.5,.08],maoA:[-.2,1.34,.18],giraA:[0,0,0],maoB:[.02,1.27,.72],giraB:[-1.3,-.3,-.4],peA:[-.26,0,-.38],rotA:[.1,-.5,0],peB:[.22,0,.3],extra:[0,-.9,.8]});
  const coice=bonecoPose(mira,{quadril:[-.03,.7,-.3],bacia:[-.15,-.35,0],torso:[-.2,-.3,-.05],maoA:[-.22,1.48,-.02],giraA:[-.35,0,0],maoB:[.02,1.46,.5]});
  const ergue=bonecoPose(base,{torso:[-.15,-.6,0],maoA:[-.45,1.5,-.1],giraA:[-1.1,-.4,0],maoB:[.05,1.45,.35],peA:[-.24,0,-.3]});
  const golpe=bonecoPose(base,{quadril:[.02,.72,.18],torso:[.4,.45,0],maoA:[.05,.95,.7],giraA:[.15,.9,0],maoB:[.4,.95,.35],peB:[.24,0,.45]});
  const tonto=bonecoPose(base,{torso:[.4,0,.12],cabeca:[.3,.1,.25],maoA:[-.4,.75,.2],giraA:[.7,.2,0],maoB:[.4,.75,.25]});
  const alvo=bonecoPose(base),m=bonecoMarionete(b,{...ESG_MED,ciclo:1.2,largura:.21,balanca:.045,bracos:.03},base);
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=9;
    if(e.st.stun>0){alvo.set(tonto);alvo[11]+=.2*Math.sin(S.clock*3+e.wob);}
    else if(a){taxa=a.bateu?34:16;
      if(a.nome==='esg-arpao')a.bateu?bonecoLinha(alvo,[[0,coice],[.16,coice],[.6,mira],[1.1,base]],a.pos):alvo.set(mira);
      else a.bateu?bonecoLinha(alvo,[[0,golpe],[.25,golpe],[.8,base]],a.pos):bonecoLinha(alvo,[[0,base],[.55,ergue,BONECO_CURVA.solta],[.8,ergue],[1,golpe,BONECO_CURVA.cai]],a.t/a.etapa.aviso);
    }else{bonecoMistura(alvo,base,anda,m.ritmo);alvo[6]+=.03*Math.sin(S.clock*1.8+e.wob);}
    m.chega(alvo,dt,taxa);m.passos(e,dt);m.golpe(e,dt,.6);if(!a)m.olha(e);m.aplica();
    arpao.visible=!(e.semArpao>S.time);
    b.mat.userData.luz.value=a&&!a.bateu?1.4+1.6*(a.t/a.etapa.aviso):1;
    if(Math.random()<dt*1.6)emit(e.pos.x,2.5,e.pos.z,0xc8ffee,1,{speed:.2,up:.9,life:.9,size:.22,grav:.5});
  };
  m.aplica();esgQuedaHumana(b,m,base,{som:'queda-metal',peso:.8});
  return root;
};

/* ---------- Vexa, a Mãe dos Ratos ---------- */
const ESG_VEXA={corpo:[null,0,1.1,-.7],peito:['corpo',0,1.5,.6],cabeca:['peito',0,2.02,1.3],queixo:['cabeca',0,1.72,1.95],
  fA:['peito',-.74,1.5,.95],fB:['peito',.74,1.5,.95],tA:['corpo',-1.05,.95,-1.1],tB:['corpo',1.05,.95,-1.1],
  c1:['corpo',0,.7,-2.05],c2:['c1',0,.4,-2.75],c3:['c2',0,.26,-3.45],c4:['c3',0,.2,-4.1]};
function esgEscultVexa(bruta){
  const peca=esgPeca(bruta,ESG_VEXA),pelo=0x6d5965,esc=0x4a3b49,claro=0xab9293,rosa=0xda898a,dente=0xE1DAD1;
  peca('corpo',E=>{
    E.loft(pelo,[[0,.1,-.5,1.1,1.5],[0,.7,-.55,1.42,1.85],[0,1.4,-.7,1.3,1.6],[0,2,-.75,.9,1.05],[0,2.3,-.8,.3,.4]],14);
    E.loft(claro,[[0,.2,.35,.75,.5],[0,.8,.45,.9,.6],[0,1.4,.3,.7,.5]],10);
    for(let j=0;j<4;j++)for(let i=-3;i<4;i++){const a=i*.33,z=.2-j*.5;esgGiro(E,1.25*Math.sin(a)*(1-.07*j),1.05+1.05*Math.cos(a)-.02*j,z-.4,-1.05,0,-a*.9,1,q=>q.loft((i+j)%2?esc:0x5a4856,[[0,-.1,0,.2,.12],[0,.5,0,.01,.01]],4));}
  });
  peca('peito',E=>{
    E.loft(pelo,[[0,.85,.8,.76,.62],[0,1.6,.95,.8,.66],[0,2.15,1,.5,.47]],11);
    // Chaves roubadas do Carcereiro.
    for(let i=0;i<11;i++){const a=-1.25+i*.25;E.oval(PC.latao,.8*Math.sin(a),1.62-.2*Math.cos(a),1.02+.66*Math.cos(a),.085,.085,.05,6);}
    E.keyhole(0,1.18,1.72,1.5,PC.ouro);
  });
  const cabeca=fn=>E=>esgGiro(E,0,2.05,1.45,.1,0,0,1.75,fn);
  peca('cabeca',cabeca(q=>{
    q.loft(pelo,[[0,-.24,0,.26,.26],[0,0,0,.38,.36],[0,.22,-.05,.28,.26],[0,.34,-.08,.1,.1]],10);
    esgGiro(q,0,-.04,.2,Math.PI/2+.2,0,0,1,r=>r.loft(claro,[[0,0,0,.26,.19],[0,.3,0,.17,.12],[0,.52,.02,.07,.06]],9));
    q.oval(rosa,0,-.14,.75,.07,.06,.06,7);
    for(const s of [-1,1]){
      q.panel(dente,s*.04,-.2,.7,[[-.032,.04],[.032,.04],[.01,-.2],[-.01,-.2]],.03);
      esgGiro(q,s*.3,.2,-.05,-.2,s*.4,-s*.55,1,r=>{r.loft(pelo,[[0,0,0,.09,.06],[0,.2,0,.25,.06],[0,.42,0,.13,.03]],9);r.oval(rosa,0,.21,.05,.16,.15,.02,8);});
      for(let i=0;i<3;i++)q.tube(dente,[[s*.1,-.12,.62,.012],[s*(.42+.06*i),-.02-.12*i,.62,.003]],4);
    }
    q.loft(0x8a7448,[[0,.25,-.06,.24,.23],[0,.36,-.06,.25,.24]],10);
    for(let i=0;i<8;i++){const a=i*TAU/8;q.loft(PC.latao,[[.23*Math.sin(a),.33,-.06+.22*Math.cos(a),.045,.03],[.27*Math.sin(a),.52+.1*(i%2),-.06+.26*Math.cos(a),.004,.004]],4);}
  }));
  peca('cabeca',E=>{for(const s of [-1,1]){E.oval(0xff4030,s*.31,2.17,2.02,.11,.085,.055,7);E.oval(0xffd0a0,s*.31,2.18,2.065,.045,.04,.03,5);}},{brilho:1.9});
  peca('queixo',cabeca(q=>{q.loft(claro,[[0,-.36,.36,.11,.2],[0,-.27,.38,.15,.26]],8);q.oval(0x7a2f3c,0,-.25,.42,.09,.03,.18,6);for(const s of [-1,1])q.panel(dente,s*.035,-.27,.6,[[-.024,0],[.024,0],[0,.13]],.03);}));
  for(const s of [-1,1]){
    const l=s<0?'A':'B';
    peca('f'+l,E=>{E.tube(pelo,[[s*.7,1.6,.9,.38],[s*1.12,1,1.2,.27],[s*1.05,.42,1.6,.18]],8);E.oval(rosa,s*1.05,.22,1.75,.26,.17,.3,8);for(let i=-1;i<2;i++)E.tube(dente,[[s*1.05+i*.14,.22,1.95,.06],[s*1.05+i*.18,.04,2.3,.006]],5);});
    peca('t'+l,E=>{E.tube(pelo,[[s*1,1,-1.1,.64],[s*1.42,.5,-.6,.34]],8);E.oval(rosa,s*1.45,.15,-.25,.26,.15,.55,8);for(let i=-1;i<2;i++)E.tube(dente,[[s*1.45+i*.13,.14,.15,.05],[s*1.45+i*.16,.04,.42,.006]],5);});
  }
  for(const [n,a,c,r,q] of [['c1',[.75,-1.95],[.4,-2.75],.3,.23],['c2',[.4,-2.75],[.26,-3.45],.23,.17],['c3',[.26,-3.45],[.2,-4.1],.17,.11]])peca(n,E=>{E.tube(rosa,[[0,a[0],a[1],r],[0,c[0],c[1],q]],8);E.band(0xc07072,(a[0]+c[0])/2,r*.95,r*.6,.05,0,(a[1]+c[1])/2);});
  peca('c4',E=>E.tube(rosa,[[0,.2,-4.1,.11],[0,.17,-4.6,.07],[0,.24,-5,.01]],7));
}
PEDRA_ATORES.vexa=()=>{
  const b=esgGlbVexa?esgBonecoGlb('vexa',esgGlbVexa,.74):pedraBoneco('esg-vexa',ESG_VEXA,esgEscultVexa,.74),{root,salto}=b;if(esgGlbVexa)root.scale.setScalar(1.28);
  root.userData.reage=true;root.traverse(o=>{if(o.isSkinnedMesh)o.boundingSphere.radius=7;});
  const m=esgGlbVexa?esgAndar(b,{passo:1.5,ergue:.2}):esgQuadrupede(b,{passo:3.2,ergue:.12,caudas:4}),alvo=esgPose();
  const C=BONECO_CURVA,base=esgPose({cab:.04}),anda=esgPose({cab:-.05,cauda:.06});
  const recua=esgPose({y:-.18,z:-.6,inclina:-.12,peito:-.18,cab:-.45,queixo:.7,fA:.25,fB:.25}),
    morde=esgPose({y:-.05,z:.75,inclina:.12,peito:.2,cab:.3,queixo:.02,fA:-.4,fB:-.4,tA:.35,tB:.35}),
    ergue=(s)=>esgPose({y:.05,inclina:-.3,rola:.14*s,gira:.35*s,peito:-.2,cab:-.05,cabY:-.3*s,queixo:.35,[s<0?'fA':'fB']:-1.7,[s<0?'fAz':'fBz']:.5*s}),
    corta=(s)=>esgPose({y:-.1,inclina:.1,rola:-.1*s,gira:-.5*s,peito:.12,cabY:.3*s,queixo:.25,[s<0?'fA':'fB']:-.55,[s<0?'fAz':'fBz']:-.55*s}),
    agacha=esgPose({y:-.38,z:-.35,inclina:.06,peito:.12,cab:-.28,queixo:.15,fA:-.3,fB:-.3,cauda:.35}),
    voa=esgPose({y:.1,inclina:-.35,peito:-.15,cab:-.1,queixo:.7,fA:-1.3,fB:-1.3,tA:.9,tB:.9,cauda:-.2}),
    pousa=esgPose({y:-.4,inclina:.12,peito:.2,cab:.25,queixo:.2,fA:-.3,fB:-.3}),
    chama=esgPose({y:.2,z:-.25,inclina:-.62,peito:-.3,cab:-.35,queixo:.85,fA:-.9,fB:-.9,cauda:.55}),
    enrola=s=>esgPose({y:-.2,gira:-.75*s,rola:.08*s,cabY:.5*s,cab:-.1,queixo:.2,caudaY:-.9*s}),
    exausta=esgPose({y:-.42,inclina:.1,peito:.25,cab:.45,queixo:.45,cauda:-.05}),
    tonta=esgPose({y:-.2,rola:.08,cab:.3,queixo:.4});
  root.userData.orderPose=(e,dt)=>{
    giganteFirme(e);
    const a=e.acao,k=a&&!a.bateu?clamp(a.t/a.etapa.aviso,0,1):1,p=a?.pos||0,s=a?.lado||1;let taxa=8;
    if(e.st.stun>0){Object.assign(alvo,tonta);alvo.cabY=.3*Math.sin(S.clock*4);}
    else if(!a){for(const c of ESG_QUATRO)alvo[c]=base[c]+(anda[c]-base[c])*m.ritmo;}
    else{taxa=a.bateu?26:12;
      switch(a.nome){
        case 'vx-mordida':a.bateu?esgLinha(alvo,[[0,morde],[.25,morde],[.9,base]],p):esgLinha(alvo,[[0,base],[.55,recua,C.solta],[.86,recua],[1,morde,C.cai]],k);break;
        case 'vx-patada':a.bateu?esgLinha(alvo,[[0,corta(s)],[.28,corta(s)],[.95,base]],p):esgLinha(alvo,[[0,base],[.5,ergue(s),C.solta],[.88,ergue(s)],[1,corta(s),C.cai]],k);break;
        // O giro fecha uma volta inteira. Zerar o canal no fim repõe a mesma direção.
        case 'vx-rabada':if(!a.bateu)esgLinha(alvo,[[0,base],[.7,enrola(s),C.solta],[1,enrola(s)]],k);
          else{const g=1-(1-clamp(p/.42,0,1))**2;Object.assign(alvo,enrola(s));alvo.gira=-.75*s+(TAU+.75)*s*g;alvo.caudaY=-.9*s*(1-g);taxa=60;if(p>=.42&&!a.zerou){a.zerou=true;m.P.gira-=TAU*s;}if(a.zerou)esgLinha(alvo,[[.42,base],[.9,base]],p);}break;
        case 'vx-bote':case 'vx-mergulho':a.bateu?esgLinha(alvo,[[0,pousa],[.3,pousa],[.9,base]],p):a.i?Object.assign(alvo,voa):esgLinha(alvo,[[0,base],[.4,agacha,C.solta],[.52,voa,C.solta],[.88,voa],[1,pousa]],k);break;
        case 'vx-corrida':if(a.bateu&&!a.correndo)Object.assign(alvo,p<.6?pousa:base);else if(a.correndo){Object.assign(alvo,morde);alvo.queixo=.5;alvo.z=.2;}else{Object.assign(alvo,agacha);alvo.fA+=.5*Math.max(0,Math.sin(k*19));}break;
        case 'vx-chamado':case 'vx-enchente':Object.assign(alvo,a.bateu?base:chama);if(!a.bateu)alvo.cabY=.09*Math.sin(S.clock*31);break;
        case 'cansaco':Object.assign(alvo,exausta);alvo.peito+=.07*Math.sin(S.clock*7);break;
      }
    }
    const g=bonecoSuave(e.recoil||0,0,.3);e.recoil=Math.max(0,(e.recoil||0)-dt);
    if(g>.01&&(!a||a.nome==='cansaco')){alvo.cab-=.16*g;alvo.cabY+=.12*g;}
    m.aplica(e,dt,alvo,taxa);salto.position.y=.88+(e.alto||0);
    root.visible=!e.sob;
    b.mat.userData.luz.value=a&&!a.bateu&&a.nome!=='cansaco'?1.2+1.6*k:e.phase>1?1.5:1;
  };
  m.aplica(null,1,base,99);
  root.userData.quedaDur=2.3;let sons=0;
  root.userData.queda=(e,t,q)=>{
    const L=q.lado,cai=esgPose({y:-.42,inclina:.05,rola:-.32*L,peito:.2,cab:.42,cabY:.35*L,queixo:.5,fA:-.75,fB:-.75,fAz:-.35,fBz:.35,tA:.35,tB:.35,cauda:0,caudaY:.3*L}),A=esgPose();
    // No modelo do Blender ela desaba sobre as patas, que ficam presas no chão.
    if(esgGlbVexa)Object.assign(cai,{y:-.62,inclina:.04,rola:-.42*L,peito:.16,cab:.34,cabY:.4*L,queixo:.3,fA:0,fB:0,fAz:0,fBz:0,tA:0,tB:0,cauda:-.1});
    esgLinha(A,[[0,m.P],[.5,chama,C.solta],[1.05,chama],[1.5,cai,C.cai],[2.3,cai]],t);
    if(t<1.05)A.cabY+=.08*Math.sin(t*40);
    root.visible=true;salto.position.y+=(.88-salto.position.y)*.2;m.aplica(null,1/60,A,16,0);
    b.mat.userData.luz.value=Math.max(.05,1.9*(1-bonecoSuave(t,1,2)));
    const x=root.position.x,z=root.position.z;
    if(sons<1){sons=1;pedraSom('vexa-rugido',{x,z,tom:.8});}
    if(sons<2&&t>1.42){sons=2;pedraSom('queda-pesada',{x,z});esgRespinga(x,z,2.4);shake(.5);pedraSom('chaves',{x,z});}
  };
  return root;
};
