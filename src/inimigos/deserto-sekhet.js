// Sekhet, chefe do Templo no Deserto, pela imagem sekhet-v1. Corpo de criaturas/sekhet.glb, no mesmo boneco dos humanos.
// O disco rachado atrás da cabeça acende e solta um raio de sol em linha. As colunas do santuário seguram o raio.
// Na segunda fase o trono racha, uma coluna cai, a areia abre nos cantos e o raio passa a varrer a sala.
const desGlbSekhet=desNova?await loadPreviewModel('__DES_SEKHET__'):null;
const SEKHET={vida:1480,fase2:.55,cajado:4.7,bate:[3.4,1.95],garra:3.6,gira:3.9,raio:15,areia:1.45,escala:1.95};
const DES_MED_SEKHET={braco:[.355,.36],perna:[.42,.43],tornozelo:.11,sola:.18,ciclo:1.5,apoio:.62,largura:.17,ergue:.1,balanca:.03,bracos:.1,joelho:.3};
PEDRA_ATORES.farao=()=>{
  const b=esgBonecoGlb('sekhet',desGlbSekhet,.5),{root,salto,o}=b,C=BONECO_CURVA;root.scale.setScalar(SEKHET.escala);b.mat.color.setScalar(.72);root.userData.reage=true;
  const base=bonecoPose(null,{quadril:[0,.95,-.02],bacia:[.02,.08,0],torso:[.05,.06,0],cabeca:[-.04,-.12,0],maoA:[-.56,.86,.24],giraA:[0,0,.03],maoB:[.52,.8,.14],giraB:[-.15,-.2,.12],peA:[-.2,0,.12],rotA:[0,-.25,0],peB:[.2,0,-.1],rotB:[0,.3,0],extra:[0,-.4,.4]}),pose=m=>bonecoPose(base,m);
  const anda=pose({quadril:[0,.93,.03],bacia:[.08,0,0],torso:[.08,0,0],cabeca:[-.12,0,0],maoA:[-.52,.88,.36],maoB:[.5,.82,.16]});
  const senta=pose({quadril:[0,.63,-.06],bacia:[-.06,0,0],torso:[.14,0,0],cabeca:[.42,0,0],maoA:[-.5,.86,.36],giraA:[.05,0,.02],maoB:[.46,.74,.32],giraB:[-1.35,0,0],peA:[-.2,0,.44],rotA:[0,-.15,0],peB:[.2,0,.44],rotB:[0,.15,0]}),
    desperta=pose({quadril:[0,.66,.04],torso:[.22,0,0],cabeca:[-.25,0,0],maoA:[-.48,.88,.42],maoB:[.46,.78,.36],giraB:[-1.3,0,0],peA:[-.2,0,.4],peB:[.2,0,.3]});
  const varreA=pose({quadril:[0,.88,-.06],bacia:[.04,-.35,0],torso:[.04,-.65,0],cabeca:[-.08,.95,0],maoA:[-.62,1.25,-.28],giraA:[1.45,-2.1,0],maoB:[.2,1.2,.52],giraB:[-1.2,.3,0],peA:[-.26,0,-.14],peB:[.26,0,.2]}),
    varreB=pose({quadril:[0,.84,.1],bacia:[.12,.35,0],torso:[.16,.65,0],cabeca:[-.16,-.9,0],maoA:[.12,1.1,.62],giraA:[1.5,1.35,0],maoB:[.66,1.15,-.25],giraB:[-.3,0,.8],peA:[-.24,0,.32],peB:[.26,0,-.24],rotB:[.25,.3,0]}),
    voltaA=pose({quadril:[0,.86,-.02],bacia:[.06,.4,0],torso:[.06,.8,0],cabeca:[-.08,-1.1,0],maoA:[.26,1.3,.42],giraA:[1.45,1.9,0],maoB:[.66,1.1,-.2],giraB:[-.3,0,.8],peA:[-.24,0,.26],peB:[.26,0,-.2]}),
    voltaB=pose({quadril:[0,.82,.12],bacia:[.12,-.3,0],torso:[.16,-.6,0],cabeca:[-.16,.85,0],maoA:[-.62,1.1,.36],giraA:[1.5,-1.35,0],maoB:[.4,1.1,.5],giraB:[-1,.2,0],peA:[-.26,0,-.2],rotA:[.2,-.3,0],peB:[.24,0,.34]});
  const ergue=pose({quadril:[0,.98,-.06],bacia:[-.04,-.1,0],torso:[-.16,-.15,0],cabeca:[-.02,.2,0],maoA:[-.36,2.04,.08],giraA:[-.55,0,0],maoB:[.42,1.35,.5],giraB:[-1.4,0,0],peA:[-.22,0,-.12],peB:[.22,0,.22]}),
    desce=pose({quadril:[0,.72,.2],bacia:[.32,.1,0],torso:[.42,.15,0],cabeca:[-.55,-.2,0],maoA:[-.14,.78,.86],giraA:[1.42,.05,0],maoB:[.62,1.05,-.2],giraB:[.2,0,.7],peA:[-.24,0,.42],peB:[.24,0,-.4],rotB:[.45,.2,0]});
  const garraA=pose({quadril:[0,.9,-.05],bacia:[.02,.3,0],torso:[0,.65,0],cabeca:[-.04,-.9,0],maoB:[.76,1.72,-.2],giraB:[2.1,0,.5],peA:[-.22,0,.24],peB:[.24,0,-.2]}),
    garraB=pose({quadril:[0,.8,.18],bacia:[.18,-.3,0],torso:[.28,-.65,0],cabeca:[-.3,.85,0],maoB:[-.1,.98,.78],giraB:[-1.2,.2,.7],peA:[-.24,0,-.3],rotA:[.3,-.2,0],peB:[.2,0,.44]});
  const carrega=pose({quadril:[0,.9,-.1],bacia:[-.04,.1,0],torso:[-.18,.1,0],cabeca:[-.16,-.15,0],maoB:[.4,1.5,.42],giraB:[-1.9,0,0],peA:[-.26,0,.26],peB:[.26,0,-.28]}),
    solta=pose({quadril:[0,.78,.14],bacia:[.16,-.1,0],torso:[.24,-.1,0],cabeca:[-.26,.15,0],maoB:[.24,1.3,.8],giraB:[-1.5,0,0],peA:[-.28,0,-.3],rotA:[.3,-.3,0],peB:[.24,0,.42]});
  const chama=pose({quadril:[0,.96,-.05],torso:[-.14,.1,0],cabeca:[-.2,0,0],maoB:[.58,2.02,.16],giraB:[2.8,0,.2]}),baixa=pose({quadril:[0,.86,.08],torso:[.2,-.1,0],cabeca:[-.2,0,0],maoB:[.46,.92,.6],giraB:[-1.1,0,0]});
  const abre=pose({quadril:[0,1,-.04],bacia:[-.08,0,0],torso:[-.26,0,0],cabeca:[-.3,0,0],maoA:[-.85,1.86,.05],giraA:[-.15,0,.35],maoB:[.85,1.86,.05],giraB:[2.8,0,.5],peA:[-.28,0,.12],peB:[.28,0,-.12]});
  const cansa=pose({quadril:[0,.6,.02],bacia:[.2,0,0],torso:[.36,0,0],cabeca:[.3,.05,.06],maoA:[-.14,1.02,.56],giraA:[.08,0,0],maoB:[-.02,.86,.56],giraB:[-.6,.5,0],peA:[-.22,0,.34],peB:[.24,.05,-.42],rotB:[1.1,.1,0]});
  const alvo=bonecoPose(senta),m=bonecoMarionete(b,DES_MED_SEKHET,base),aba={A:{x:0,v:0},B:{x:0,v:0}},cy=o.cajado.position.y,V=new THREE.Vector3();
  let passo=0,desl=0,roda=0,brilho=1,tempo=0,volta=0;
  const pano=dt=>{
    m.saia(dt);
    for(const [l,s] of [['A',-1],['B',1]]){V.set(0,-1,0).applyQuaternion(o['coxa'+l].quaternion);const f=clamp(Math.atan2(V.z,-V.y)*.55,-.4,.7);o['aba'+l].rotation.set(-bonecoMola(aba[l],f,dt,170,16),0,s*(.04+.12*Math.abs(f)));}
    o.disco.rotation.z=roda;o.cajado.position.y=cy+desl;
  };
  root.userData.disco=v=>o.disco.getWorldPosition(v);
  root.userData.dorme=dt=>{tempo+=dt;m.C.set(senta);m.C[6]+=.02*Math.sin(tempo*1.1);m.C[9]+=.03*Math.sin(tempo*1.1-.4);m.P.set(m.C);m.aplica();pano(dt);b.mat.userData.luz.value=.22+.1*Math.sin(tempo*1.1);};
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=8,luz=e.phase>1?1.35:1,gira=.05,d=0;volta=0;tempo+=dt;salto.position.set(0,.88,0);
    if(e.st.stun>0&&!a?.firme){alvo.set(cansa);}
    else if(a){
      const k=Math.min(1,a.t/a.etapa.aviso),t=a.pos;taxa=24;
      switch(a.nome){
        case 'ra-acorda':{
          const q=a.i?1:k;if(!a.i)bonecoLinha(alvo,[[0,senta],[.3,senta],[.45,desperta],[.6,desperta],[.82,abre],[1,abre]],q);else bonecoLinha(alvo,[[0,abre],[.35,abre],[1,base]],k);
          const f=1-bonecoSuave(q,.56,.84);salto.position.z=-3.75/SEKHET.escala*f;salto.position.y+=.24*f;luz=a.i?1.2:.25+2.6*bonecoSuave(q,.3,.9);gira=a.i?.3:1.6*q;break;}
        case 'ra-cajado':{
          const ini=a.i%2?voltaA:varreA,fim=a.i%2?voltaB:varreB,de=a.i?(a.i%2?varreB:voltaB):base;
          if(!a.bateu)bonecoLinha(alvo,[[0,de],[.55,ini],[.85,ini],[1,fim,C.cai]],k);else bonecoLinha(alvo,[[0,fim],[.34,fim],[1,base]],t);d=-.1;break;}
        case 'ra-bate':if(!a.bateu)bonecoLinha(alvo,[[0,base],[.5,ergue,C.solta],[.87,ergue],[1,desce,C.cai]],a.i?1:k);else bonecoLinha(alvo,[[0,desce],[.5,desce],[1.15,base]],t);if(a.i)alvo.set(desce);break;
        case 'ra-garra':if(!a.bateu)bonecoLinha(alvo,[[0,base],[.55,garraA],[.84,garraA],[1,garraB,C.cai]],k);else bonecoLinha(alvo,[[0,garraB],[.32,garraB],[.9,base]],t);break;
        case 'ra-gira':{
          if(!a.bateu)bonecoLinha(alvo,[[0,base],[.55,varreA],[.85,varreA],[1,varreB,C.cai]],k);else bonecoLinha(alvo,[[0,varreB],[.36,varreB],[.95,base]],t);
          volta=TAU*bonecoSuave(a.bateu?.14+t:Math.max(0,a.t-a.etapa.aviso+.14),0,.52);break;}
        case 'ra-raio':{
          const preso=a.feixe!=null;if(!a.bateu){bonecoLinha(alvo,[[0,base],[.45,carrega],[.93,carrega],[1,solta,C.cai]],k);luz=1+4.5*k*k;gira=1+7*k;if(k>.5)alvo[7]+=.012*Math.sin(tempo*52);}
          else{if(preso)alvo.set(solta);else bonecoLinha(alvo,[[0,solta],[.36,solta],[1.1,base]],t);luz=preso?5.5:1+4.5*(1-bonecoSuave(t,.1,.6));gira=8;}
          if(preso)volta=a.feixe;break;}
        case 'ra-areia':if(a.i===0&&!a.bateu)bonecoLinha(alvo,[[0,base],[.6,chama],[1,chama]],k);else if(!a.bateu)bonecoLinha(alvo,[[0,baixa],[.45,chama],[.85,chama],[1,baixa,C.cai]],k);else{alvo.set(baixa);if(a.i===a.etapas.length-1)bonecoLinha(alvo,[[0,baixa],[.3,baixa],[.9,base]],t);}luz=1.7;break;
        case 'ra-parte':if(a.i===0&&!a.bateu)bonecoLinha(alvo,[[0,base],[.45,abre],[1,abre]],k);else if(!a.bateu)bonecoLinha(alvo,[[0,abre],[.6,ergue],[.88,ergue],[1,desce,C.cai]],k);else if(a.i)bonecoLinha(alvo,[[0,desce],[.45,desce],[1.1,base]],t);luz=2.4+Math.sin(tempo*20);gira=5;break;
        case 'cansaco':taxa=7;alvo.set(cansa);alvo[6]+=.05*Math.sin(tempo*5);luz=.4+.15*Math.sin(tempo*6);gira=0;break;
        default:alvo.set(base);
      }
    }else{bonecoMistura(alvo,base,anda,m.ritmo);alvo[8]+=.02*Math.sin(tempo*1.1);alvo[1]+=.01*Math.sin(tempo*1.3);alvo[20]+=.03*Math.sin(tempo*.9);}
    desl+=(d-desl)*(1-Math.exp(-12*dt));roda+=dt*gira;brilho+=(luz-brilho)*(1-Math.exp(-14*dt));
    m.chega(alvo,dt,taxa);m.passos(e,dt);m.golpe(e,dt,.3);m.olha(e);m.aplica();pano(dt);salto.rotation.y=volta;b.mat.userData.luz.value=brilho;
    const n=Math.floor(m.anda/(DES_MED_SEKHET.ciclo/2));if(n!==passo){passo=n;if(m.ritmo>.5){esgSom(e,'sekhet-passo');desPoeira(e.pos.x,e.pos.z,5,.7);}}
  };
  m.P.set(base);m.C.set(base);m.aplica();pano(1/60);
  const joelhos=pose({quadril:[0,.56,-.02],bacia:[.2,.05,.03],torso:[.4,-.1,.06],cabeca:[.35,.1,.1],maoA:[-.3,.95,.5],giraA:[.35,0,.15],maoB:[.4,.62,.5],giraB:[-.6,0,0],peA:[-.2,.05,-.4],rotA:[1.15,0,0],peB:[.2,.05,-.44],rotB:[1.15,0,0]}),
    chao=pose({quadril:[0,.24,-.25],bacia:[1.38,.05,.04],torso:[.1,.05,.03],cabeca:[-.3,.5,.1],maoA:[-.6,.1,.75],giraA:[1.5,0,.5],maoB:[.55,.1,.9],giraB:[-1.4,0,0],peA:[-.2,.08,-1],rotA:[1.45,0,0],peB:[.2,.08,-1.05],rotB:[1.45,0,0]});
  root.userData.quedaDur=2.9;let inicio,sons=0;
  root.userData.queda=(e,t)=>{
    inicio??=Float32Array.from(m.C);salto.rotation.y=0;salto.position.set(0,.88,0);bonecoLinha(m.C,[[0,inicio],[.7,joelhos,C.cai],[1.7,joelhos],[2.25,chao,C.cai],[2.9,chao]],t);
    if(t>.7&&t<1.7)m.C[6]+=.04*Math.sin(t*22);m.P.set(m.C);m.ritmo=0;m.aplica();pano(1/60);
    // O disco apaga aos poucos e se solta das costas.
    const k=bonecoSuave(t,1.1,1.7);o.disco.position.y=.82-.95*k*k;o.disco.position.z=-.24-.35*k;o.disco.rotation.set(-1.2*k,0,roda+.5*k);
    b.mat.userData.luz.value=t<1?1.4+1.4*Math.abs(Math.sin(t*17)):Math.max(0,1.4*(1-bonecoSuave(t,1,1.7)));const {x,z}=root.position;
    if(Math.random()<.5&&t<2.2)emit(x+rand(-1,1),rand(.5,3.4),z+rand(-1,1),t<1.2?0xffc850:0xd9a766,1,{speed:.8,up:.6,life:.7,size:.26,grav:-3});
    if(!sons&&t>.66){sons=1;pedraSom('sekhet-passo',{x,z,vol:1.4});shake(.15);desPoeira(x,z,16);}
    if(sons===1&&t>1.62){sons=2;pedraSom('sekhet-racha',{x,z});}
    if(sons===2&&t>2.2){sons=3;pedraSom('queda-corpo',{x,z,vol:1.4,tom:.7});shake(.3);desPoeira(x,z,40,1.6);}
  };
  return root;
};
// Corpo do raio: três cilindros de luz do disco até onde a parede ou a coluna segura.
function desRaio(e,a,fim){
  const mats=[[.62,0xff9a2a,.34],[.34,0xffd060,.6],[.14,0xfffbe0,1]].map(([r,c,k])=>{const m=fadeMat(c,k);m.blending=THREE.AdditiveBlending;m.userData={r,k};return m;}),o=new THREE.Vector3(),d=new THREE.Vector3(),Z=new THREE.Vector3(0,0,1);let some=1;
  const g=pedraFx({x:0,z:0},9,(q,k,dt)=>{
    const vivo=!e.dead&&e.acao===a&&a.feixe!=null;if(!vivo)some-=dt*5;if(some<=0)return true;
    if(vivo){const f=a.face+a.feixe,L=fim(f),[x,z]=giganteFrente(e,f,L);e.mesh.userData.disco(o);d.set(x,.35,z).sub(o);q.position.copy(o);q.scale.z=d.length();q.quaternion.setFromUnitVectors(Z,d.normalize());a.ponta={x,z};}
    q.children.forEach((c,i)=>{const w=c.material.userData.r*(.5+.5*some)*(1+.12*Math.sin(S.clock*47+i*2));c.scale.set(w,w,1);c.material.opacity=c.material.userData.k*some;});
  });
  for(const m of mats){const c=new THREE.Mesh(G('des-raio',()=>new THREE.CylinderGeometry(1,.7,1,10,1,true).rotateX(Math.PI/2).translate(0,0,.5)),m);c.renderOrder=5;g.add(c);}
}
const desRaioFim=e=>f=>giganteLivre(e.pos.x,e.pos.z,Math.sin(f),Math.cos(f),SEKHET.raio,.12);
Object.assign(GIGANTE_GOLPES,{
  'ra-acorda'(e){
    e.levantou=false;giganteAcao(e,'ra-acorda',[{aviso:3.1,areas:[],antes(k){if(k>.3&&!e.falou){e.falou=true;esgSom(e,'sekhet-acorda');}if(k>.62&&Math.random()<.4)desPoeira(e.pos.x+rand(-1.4,1.4),e.pos.z+rand(-2.6,.6),2);},
      bate(){giganteOnda(e.pos.x,e.pos.z,.8,4);shake(.35);desPoeira(e.pos.x,e.pos.z,30,1.6);esgSom(e,'sekhet-bate');}},{aviso:.8,areas:[],bate(){e.levantou=true;}}],{firme:true,recupera:.1,folga:.3});
  },
  'ra-cajado'(e){
    const face=e.face,area=attackSector(0,SEKHET.cajado,face,2.7),et=[{aviso:.98,forca:.95,areas:[area],pausa:.1,bate(){giganteRastro(e,area,1);esgSom(e,'sekhet-corta');shake(.16);}}];
    // A volta do cajado vem na segunda fase, e às vezes na primeira fora do Fácil.
    if(e.phase>1||!pedraNivel().marca&&Math.random()<.35)et.push({aviso:.68,forca:.85,areas:[area],bate(){giganteRastro(e,area,-1);esgSom(e,'sekhet-corta',{tom:1.12});shake(.16);}});
    giganteAcao(e,'ra-cajado',et,{recupera:.9,folga:.4});giganteSom(e,'sekhet-arma',{x:e.pos.x,z:e.pos.z});
  },
  'ra-bate'(e){
    const face=e.face,[d,r]=SEKHET.bate,[x,z]=giganteFrente(e,face,d),raios=(e.phase>1?[-.6,-.2,.2,.6]:[-.4,0,.4]).map(q=>face+q),fios=raios.map(f=>{const q=giganteFaixa(f,4,9.6,1.2);return {...q,dx:Math.sin(f)*q.meio,dz:Math.cos(f)*q.meio};});
    giganteAcao(e,'ra-bate',[
      {aviso:1.12,forca:1.2,x,z,areas:[{inner:0,outer:r,width:TAU,angle:0}],bate(a){a.firme=true;giganteImpacto(x,z,r,{pedras:16,cor:0xffc040,forca:.4});esgSom(e,'sekhet-bate');}},
      {aviso:.58,forca:.8,x:e.pos.x,z:e.pos.z,areas:fios,antes(k){for(const f of raios)if(Math.random()<.5){const [a,b]=giganteFrente(e,f,4+5.6*k);emit(a,.1,b,0xffc860,1,{speed:.6,up:1.8,life:.35,size:.32,grav:-5});}},
        bate(){desPedras(raios.flatMap(f=>Array.from({length:8},(_,i)=>{const [a,b]=giganteFrente(e,f,4.2+i*.72);return {x:a+rand(-.2,.2),z:b+rand(-.2,.2),k:rand(.8,1.3),de:i*.014};})));esgSom(e,'mumia-pedras');shake(.24);}}
    ],{recupera:1.1,folga:.45});giganteSom(e,'sekhet-arma',{x:e.pos.x,z:e.pos.z,tom:.8});
  },
  'ra-garra'(e){
    const face=e.face,area=attackSector(0,SEKHET.garra,face,1.9);
    giganteAcao(e,'ra-garra',[{aviso:.8,forca:.9,areas:[area],bate(){giganteRastro(e,area,-1,.2);esgSom(e,'sekhet-corta',{tom:1.3});}}],{recupera:.75,folga:.3});giganteSom(e,'sekhet-sopra',{x:e.pos.x,z:e.pos.z});
  },
  // Resposta a quem fica nas costas: uma volta inteira com o cajado.
  'ra-gira'(e){
    giganteAcao(e,'ra-gira',[{aviso:.92,forca:.85,areas:[attackSector(0,SEKHET.gira,0,TAU)],bate(){ringFx(e.pos.x,e.pos.z,0xffc860,SEKHET.gira,.3);desPoeira(e.pos.x,e.pos.z,22,1.3);esgSom(e,'sekhet-corta',{tom:.85});shake(.2);}}],{recupera:.95,folga:.4});
    giganteSom(e,'sekhet-arma',{x:e.pos.x,z:e.pos.z,tom:1.2});
  },
  // O disco carrega e solta o raio. Atrás de coluna é seguro. Na segunda fase ele varre depois de sair.
  'ra-raio'(e){
    const face=e.face,dois=e.phase>1,lado=e.lado=-(e.lado||-1),fim=desRaioFim(e),larg=1.5,abre=.8,dura=dois?1.5:.5,ferido=new Map(),o=new THREE.Vector3(),L=fim(face),f0=giganteFaixa(face,.6,L,larg),[x,z]=giganteFrente(e,face,f0.meio);e.raiou=S.time;
    giganteAcao(e,'ra-raio',[{aviso:1.4,x,z,areas:[],
      antes(k,dt,a){
        if(Math.random()<dt*46){e.mesh.userData.disco(o);const t=rand(0,TAU),r=1.7*(1.15-k);emit(o.x+r*Math.cos(t)*Math.cos(face),o.y+r*Math.sin(t),o.z-r*Math.cos(t)*Math.sin(face),k>.7?0xfff2b0:0xffb43c,1,{speed:.2,up:.1,life:.3,size:.2+.3*k,grav:0});}
        // Uma linha fina de luz mostra a direção em qualquer dificuldade, como na imagem.
        if(Math.random()<dt*60){const d=rand(1.5,L),[u,v]=giganteFrente(e,face,d);emit(u,.12,v,0xffd070,1,{speed:.05,up:.25,life:.28,size:.14+.12*k,grav:0});}
      },
      bate(a){a.firme=true;a.feixe=dois?-lado*abre*.15:0;a.tempo=0;esgSom(e,'sekhet-raio');desRaio(e,a,fim);shake(.3);},
      durante(dt,a){
        if(a.feixe==null)return true;a.tempo+=dt;if(dois)a.feixe=lado*abre*(-.15+1.15*bonecoSuave(a.tempo/dura,.18,1));
        if(a.tempo>=dura){a.feixe=null;a.pos=0;return true;}
        const f=face+a.feixe,l=fim(f),[px,pz]=giganteFrente(e,f,l);
        for(let i=0;i<(X.low?2:5);i++){const d=rand(1,l),[u,v]=giganteFrente(e,f,d);emit(u+rand(-.3,.3),.2,v+rand(-.3,.3),i%2?0xffe08a:0xff9a3a,1,{speed:1.6,up:2.4,life:.35,size:.26,grav:-5});}
        emit(px,.4,pz,0xfff2b0,2,{speed:2.4,up:2,life:.3,size:.36,grav:-6});
        eachPlayer(p=>{
          const dx=p.pos.x-e.pos.x,dz=p.pos.z-e.pos.z,u=dx*Math.sin(f)+dz*Math.cos(f),w=Math.abs(dx*Math.cos(f)-dz*Math.sin(f));
          if(u<.2||u>l+.4||w>larg/2+p.r*.6||S.time-(ferido.get(p)??-9)<.7)return;
          if(hurtPlayer(Math.round(e.T.dmg*1.15),e)===true)ferido.set(p,S.time);
        });
        return false;
      }}],{lado,recupera:1,folga:.45});
    giganteSom(e,'sekhet-carrega',{x:e.pos.x,z:e.pos.z});
  },
  // Colunas de areia nascem onde cada um vai estar.
  'ra-areia'(e){
    e.areou=S.time;const n=e.phase>1?4:3,etapas=[{aviso:.95,areas:[],bate(){mira(1);}}];
    const mira=i=>{
      const et=etapas[i];if(!et)return;const pts=players.filter(p=>!p.dead).map(p=>{const q=pedraPreve(p,et.aviso/tempoNow());return {x:q.x,z:q.z};});
      if(e.phase>1&&pts[0]&&pts.length<3){const a=rand(0,TAU),r=rand(2.6,3.4);pts.push({x:pts[0].x+r*Math.cos(a),z:pts[0].z+r*Math.sin(a)});}
      et.pts=pts;et.areas=pts.map(q=>({inner:0,outer:SEKHET.areia,width:TAU,angle:0,dx:q.x,dz:q.z}));
      // A areia gira no ponto antes de subir. É o aviso de quem joga sem marca no chão.
      const a=e.acao,mat=fadeMat(0xffffff,0);mat.map=desPocoMapa();
      const g=pedraFx({x:0,z:0},9,(q,k,dt)=>{if(e.dead||e.acao!==a||a.i>i||a.i===i&&a.bateu){mat.dispose();return true;}const k2=a.i<i?0:a.t/et.aviso;mat.opacity=.35+.55*k2;for(const m of q.children){m.rotation.y+=dt*(3+9*k2);const s=SEKHET.areia*(1.1+1.1*k2);m.scale.set(s,1,s);}for(const p of pts)if(Math.random()<dt*22)emit(p.x+rand(-1,1),.1,p.z+rand(-1,1),0xe8bc7c,1,{speed:.4,up:1+2*k2,life:.4,size:.24,grav:-4});});
      for(const q of pts){const m=new THREE.Mesh(flatPlane(),mat);m.position.set(q.x,.05,q.z);g.add(m);}
    };
    for(let i=1;i<=n;i++)etapas.push({aviso:.84,forca:.8,x:0,z:0,areas:[],pausa:.04,bate(){for(const q of this.pts||[]){desPedras(Array.from({length:5},(_,j)=>({x:q.x+.6*Math.cos(j*TAU/5),z:q.z+.6*Math.sin(j*TAU/5),k:rand(.9,1.4)})),.6);desPoeira(q.x,q.z,20,2.2);pedraSom('sekhet-areia',{x:q.x,z:q.z});}shake(.12);mira(i+1);}});
    giganteAcao(e,'ra-areia',etapas,{firme:true,recupera:.65,folga:.4});esgSom(e,'sekhet-sopra',{tom:.75});
  },
  'ra-parte'(e){
    e.phase=2;e.golpes=0;e.hist=[];X.santuario={...X.santuario};banner('II · O Sol Partido','As colunas seguram o raio. Cuidado com a areia nos cantos');
    giganteAcao(e,'ra-parte',[{aviso:1.5,areas:[],bate(){X.santuario.trono=true;giganteImpacto(0,-7,2.6,{pedras:16,cor:0xffc040,forca:.5});desPoeira(0,-7,40,2);pedraSom('sekhet-racha',{x:0,z:-7});}},
      {aviso:1.05,forca:.7,x:0,z:0,areas:DES_TRONCO.map(([x,z])=>({inner:0,outer:1.15,width:TAU,angle:0,dx:x,dz:z})),antes(k){const [x,z]=DES_TRONCO[1];if(Math.random()<.5)emit(x+rand(-1.8,1.8),rand(2,4),z+rand(-.7,.7),0xd9a766,1,{speed:.3,up:-.5,life:.6,size:.3,grav:-7});},
        bate(){X.santuario.coluna=X.santuario.poco=true;for(const [x,z] of DES_TRONCO){addObs(x,z,.75);desPoeira(x,z,18,1.8);}giganteImpacto(...DES_TRONCO[1],2,{pedras:12,cor:0xd9a766,forca:.5});pedraSom('sekhet-bate',{x:-8,z:4.9});for(const p of players)collide(p.pos,p.r);}}],{firme:true,recupera:1,folga:.4});
    esgSom(e,'sekhet-acorda',{tom:1.15});
  }
});
for(const n of ['ra-cajado','ra-bate','ra-garra','ra-raio'])GIG_MIRA.add(n);
for(const n of ['ra-acorda','ra-areia','ra-parte'])GIG_FIRMES.add(n);
function desRaOpcoes(e,c){
  const h=e.hist||=[],d=c.dist,L=[],op=(n,peso,min,max,ok=true)=>{if(ok&&d>=min&&d<=max&&!(h[0]===n&&h[1]===n)&&e.finta!==n)L.push([n,peso*(h[0]===n?.3:h[1]===n?.65:1)]);};
  if(e.golpes>=(e.folego??=pedraNivel().marca?4:4+Math.floor(Math.random()*3))){e.folego=null;return [['cansaco',1]];}
  const ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*d,e.pos.z+c.uz*d);
  op('ra-garra',3,0,3.6,ve);op('ra-cajado',2.8,0,4.9,ve);op('ra-bate',2.4,1.8,8.6,ve);
  op('ra-raio',d>5?4:2.2,2.4,99,ve&&S.time-(e.raiou??-9)>(e.phase>1?5:6));op('ra-areia',ve?1.8:4,3,99,S.time-(e.areou??-9)>7.5);
  return L;
}
function desSekhet(e,dt,c){
  const a=e.acao;e.kb.set(0,0,0);
  if(!e.chegou){e.chegou=true;e.spawnT=0;e.mesh.scale.setScalar(e.baseScale);e.face=0;e.mesh.rotation.y=0;GIGANTE_GOLPES['ra-acorda'](e);return;}
  if(e.phase===1&&e.hp<e.maxHp*SEKHET.fase2&&e.levantou&&a?.feixe==null){GIGANTE_GOLPES['ra-parte'](e);return;}
  giganteCostas(e,dt,c);
  if(a){e.face=a.face;return;}
  e.face=Math.atan2(c.ux,c.uz);
  if(e.nasCostas>pedraNivel().costas&&!(e.virada>0)&&c.dist<4.4&&e.st.stun<=0){
    e.nasCostas=0;e.virada=rand(4,7);e.emendas=9;GIGANTE_GOLPES['ra-gira'](e);e.emendas=0;const r=e.acao;r.segura=0;r.finta=r.emenda=false;giganteApressa(r,.75);e.golpes=(e.golpes||0)+1;return;
  }
  e.atk-=dt*c.slow;
  const torto=Math.abs(pedraVolta(e.mesh.rotation.y,e.face))>.5,L=e.atk>0||torto?[]:desRaOpcoes(e,c);
  if(!L.length){if(c.dist>2.7)moveE(e,c.ux,c.uz,e.T.speed*(e.phase>1?1.2:1)*c.slow,dt);return;}
  let n=Math.random()*L.reduce((s,q)=>s+q[1],0),i=0;while(i<L.length-1&&(n-=L[i][1])>0)i++;
  const nome=L[i][0];e.hist.unshift(nome);e.hist.length=Math.min(e.hist.length,6);e.finta=null;
  if(nome!=='cansaco'){e.golpes=(e.golpes||0)+1;if(pedraNivel().antecipa)c=pedraAlvo(e);}else esgSom(e,'sekhet-sopra',{tom:.7});
  GIGANTE_GOLPES[nome](e,nome==='cansaco'?undefined:c);
}
Object.assign(pedraReceitas,{
  'sekhet-acorda':[2.4,1,{v:1,pri:5,duck:.35,eco:.75},k=>{for(const [f,v] of [[147,.34],[220,.26],[277,.14]])k.ton(f,2.1,v,{ate:f*1.33,tipo:'triangle',at:.6,vib:.012,vibHz:4});k.rui(1.9,.6,{de:500,ate:2200,q:1,at:.7});k.modos(392,'sino',1.6,.18,{em:1.1});}],
  'sekhet-arma':[.95,.75,{v:2,pri:4,min:.2,eco:.4},k=>{k.ton(220,.8,.24,{ate:330,tipo:'triangle',at:.25,vib:.012,vibHz:7});k.rui(.8,.5,{de:500,ate:1700,q:1.3,at:.35});k.modos(620,'sino',.4,.16,{em:.05});}],
  'sekhet-sopra':[.8,.65,{v:2,pri:4,min:.2,eco:.4},k=>{k.rui(.75,.8,{de:700,ate:2300,q:1.5,at:.3});k.ton(330,.6,.12,{ate:262,tipo:'triangle',at:.2});}],
  'sekhet-corta':[.55,.9,{v:2,pri:4,min:.05,eco:.3},k=>{k.rui(.36,.95,{de:520,ate:2100,q:.9,at:.06});k.modos(980,'placa',.3,.22,{em:.08});k.baque(120,.14,.4,{ate:55,em:.07});}],
  'sekhet-bate':[1.1,1,{v:2,pri:5,min:.05,eco:.5},k=>{k.baque(98,.4,1,{ate:36});k.rui(.45,.8,{de:1500,ate:260,q:.7});k.modos(440,'sino',.9,.22,{em:.01});k.graos(8,.5,em=>k.modos(900+900*k.sorte(),'osso',.06,.22,{em:.05+em}),1);}],
  'sekhet-carrega':[1.6,.85,{v:1,pri:5,min:.3,eco:.4},k=>{k.ton(330,1.45,.24,{ate:990,tipo:'triangle',at:.5,vib:.01,vibHz:11});k.ton(495,1.4,.12,{ate:1485,tipo:'sine',at:.7});k.rui(1.4,.35,{de:1500,ate:5200,q:1.8,at:.8});}],
  'sekhet-raio':[1.7,1,{v:1,pri:5,duck:.25,eco:.45},k=>{k.rui(.12,.9,{de:4200,ate:1400,q:.6});k.rui(1.5,.65,{de:2600,ate:1900,q:.7,at:.03});for(const f of [440,554,660])k.ton(f,1.3,.13,{ate:f*.94,tipo:'triangle',at:.02,vib:.02,vibHz:18});k.baque(130,.2,.6,{ate:50});}],
  'sekhet-areia':[.6,.75,{v:4,pri:3,min:.05,eco:.25},k=>{k.rui(.45,.9,{de:480,ate:2400,q:.8,at:.03});k.baque(120,.14,.6,{ate:50});k.graos(6,.3,em=>k.rui(.03,.3,{de:2800,q:1.6,em:.1+em}));}],
  'sekhet-passo':[.4,.55,{v:2,pri:2,min:.15,eco:.2},k=>{k.baque(92,.14,.7,{ate:46});k.rui(.16,.4,{de:900,ate:380,q:.8});k.modos(1150,'placa',.12,.12,{em:.03});}],
  'sekhet-racha':[1.3,.95,{v:2,pri:5,min:.1,eco:.5},k=>{k.graos(14,.8,em=>k.modos(620+900*k.sorte(),'osso',.09,.32,{em}),1);k.rui(.9,.8,{de:1900,ate:300,q:.7});k.modos(330,'sino',1.1,.25,{em:.05});}]
});
if(desNova){
  AI.farao=desSekhet;
  ETYPES.farao={ai:'farao',hp:SEKHET.vida,speed:2.5,r:1.05,dmg:19,h:4.6,color:0xffc850,nome:'Sekhet, o Faraó do Sol Partido',build:()=>pedraActor('farao')};
}
