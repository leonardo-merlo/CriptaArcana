// Sylvara, chefe da Floresta Antiga, pela imagem sylvara-v1. Corpo de criaturas/sylvara.glb: tronco e braços no boneco dos humanos,
// e no lugar das pernas uma saia de raízes, que rasteja. A mão viva (direita dela) puxa raízes do chão. O braço morto varre.
// Antes da luta ela dorme no oco da árvore, de olhos fechados. Na segunda fase ergue raízes vivas, que viram parede por um tempo.
const florGlbSylvara=florNova?await loadPreviewModel('__FLR_SYLVARA__'):null;
const SYLVARA={vida:1640,fase2:.55,escala:1.42,varre:4.9,palma:[3.1,1.95],gira:4.1,linha:12.5,rapidez:15,larg:1.5,pes:1.5};
const FLR_MED_SYLVARA={braco:[.46,.54]};
// Raízes que furam o chão: três pontas torcidas em uma peça só. Usadas nos golpes dela.
const flrPonta=()=>G('flr-ponta',()=>{
  const P=[],C=[],N=6,M=7,claro=new THREE.Color(0xb08a62),escuro=new THREE.Color(0x4a3020),musgo=new THREE.Color(0x7f9a34),c=new THREE.Color();
  for(const [ang,alto,tomba,r0] of [[0,1.5,.5,.17],[2.2,1.12,.62,.14],[4.3,.88,.7,.13]]){
    const anel=j=>{const t=j/M,r=r0*(1-t)**.8+.004,d=.1+tomba*t*t,a=ang+1.1*t,cx=d*Math.cos(a),cz=d*Math.sin(a),y=alto*t*(1-.12*t);return Array.from({length:N},(_,i)=>[cx+r*Math.cos(i*TAU/N),y,cz+r*Math.sin(i*TAU/N)]);};
    for(let j=0;j<M;j++){const A=anel(j),B=anel(j+1);for(let i=0;i<N;i++){const k=(i+1)%N;c.copy(escuro).lerp(claro,.25+.75*j/M).lerp(musgo,i%N<2&&j<4?.75:0).multiplyScalar(i%2?1:.84);for(const q of [A[i],B[i],B[k],A[i],B[k],A[k]]){P.push(...q);C.push(c.r,c.g,c.b);}}}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;
});
function flrPontas(pts,dura=1.05){
  const mat=pedraFixo('flr-ponta',()=>std(0xffffff,{vertexColors:true,flatShading:true})),g=pedraFx({x:0,z:0},dura,(o,k)=>{const t=k*dura;o.children.forEach(m=>{const q=m.userData,h=clamp((t-q.de)/.1,0,1)*(1-bonecoSuave(t,dura-.34,dura));m.position.y=-1.5*q.k*(1-h);m.rotation.y=q.ry+.5*(1-h);m.visible=h>.01;});});
  for(const p of pts){const m=new THREE.Mesh(flrPonta(),mat);m.userData={de:p.de||0,k:p.k||1,ry:rand(0,TAU)};m.position.set(p.x,-1.5,p.z);m.scale.setScalar(p.k||1);m.castShadow=true;g.add(m);}
}
// Terra que treme antes de uma raiz subir. É o aviso de quem joga sem marca no chão.
const flrFenda=()=>pedraFixo('flr-fenda-mapa',()=>canvasTex(192,192,c=>{
  c.translate(96,96);const q=c.createRadialGradient(0,0,4,0,0,94);q.addColorStop(0,'rgba(30,16,14,.85)');q.addColorStop(.55,'rgba(52,30,22,.5)');q.addColorStop(1,'rgba(52,30,22,0)');c.fillStyle=q;c.fillRect(-96,-96,192,192);c.lineCap='round';
  for(let i=0;i<9;i++){let a=i*TAU/9+.2*Math.sin(i*5),r=6;for(const [w,cor] of [[7,'#1a0d10'],[2.4,'#e23a86']]){c.strokeStyle=cor;c.lineWidth=w;c.beginPath();c.moveTo(0,0);for(let k=1;k<6;k++){const b=a+.35*Math.sin(i*3+k*2),d=r+k*14;c.lineTo(d*Math.cos(b),d*Math.sin(b));}c.stroke();}}
}));
PEDRA_ATORES.driade=()=>{
  const b=esgBonecoGlb('sylvara',florGlbSylvara,.8),{root,salto,o}=b,C=BONECO_CURVA;root.scale.setScalar(SYLVARA.escala);b.mat.color.setScalar(.7);root.userData.reage=true;
  const base=bonecoPose(null,{quadril:[0,1.5,0],bacia:[0,0,0],torso:[.04,0,0],cabeca:[.02,0,0],maoA:[-.62,1.22,.3],giraA:[-.35,0,-.25],maoB:[.62,1.22,.26],giraB:[-.3,0,.25]}),pose=m=>bonecoPose(base,m);
  const anda=pose({bacia:[.08,0,0],torso:[.08,0,0],cabeca:[-.1,0,0],maoA:[-.66,1.24,.1],maoB:[.66,1.24,.06]});
  const dorme=pose({quadril:[0,1.44,0],bacia:[.05,0,0],torso:[.2,0,.03],cabeca:[.5,.06,.1],maoA:[-.2,1.2,.42],giraA:[-.3,0,.35],maoB:[.2,1.14,.4],giraB:[-.3,0,-.35]}),
    desperta=pose({quadril:[0,1.48,.02],torso:[.14,0,0],cabeca:[.1,0,0],maoA:[-.4,1.3,.42],maoB:[.4,1.26,.4]});
  const abre=pose({quadril:[0,1.54,-.02],bacia:[-.06,0,0],torso:[-.2,0,0],cabeca:[-.28,0,0],maoA:[-.98,2.3,.12],giraA:[-2.5,0,-.4],maoB:[.98,2.3,.12],giraB:[-2.5,0,.4]});
  // Varrida: o braço morto vai para trás e cruza a frente. A volta é da mão viva.
  const varreA=pose({bacia:[.02,.35,0],torso:[-.02,.7,0],cabeca:[-.02,-.95,0],maoB:[1.0,2.0,-.5],giraB:[-1.4,1.9,0],maoA:[-.5,1.5,.5],giraA:[-1,0,0]}),
    varreB=pose({quadril:[0,1.44,.06],bacia:[.12,-.35,0],torso:[.24,-.75,0],cabeca:[-.2,1,0],maoB:[-.12,1.55,.95],giraB:[-1.4,-.7,0],maoA:[-.8,1.4,-.2],giraA:[0,0,-.6]}),
    voltaA=pose({bacia:[.02,-.35,0],torso:[-.02,-.75,0],cabeca:[-.02,1,0],maoA:[-1.0,2.0,-.5],giraA:[-1.4,-1.9,0],maoB:[.1,1.5,.7],giraB:[-1.2,-.4,0]}),
    voltaB=pose({quadril:[0,1.44,.06],bacia:[.12,.35,0],torso:[.24,.75,0],cabeca:[-.2,-1,0],maoA:[.12,1.55,.95],giraA:[-1.4,.7,0],maoB:[.8,1.4,-.2],giraB:[0,0,.6]});
  const ergue=pose({quadril:[0,1.54,-.06],bacia:[-.06,0,0],torso:[-.26,0,0],cabeca:[-.02,0,0],maoA:[-.3,2.86,.2],giraA:[-2.8,0,.1],maoB:[.3,2.86,.2],giraB:[-2.8,0,-.1]}),
    bate=pose({quadril:[0,1.3,.2],bacia:[.32,0,0],torso:[.62,0,0],cabeca:[-.6,0,0],maoA:[-.3,1.0,1.15],giraA:[-1.1,0,.1],maoB:[.3,1.0,1.15],giraB:[-1.1,0,-.1]});
  // Linha de raízes, como no quadro da imagem: ela se abaixa e enfia a mão viva no chão.
  const mira=pose({quadril:[0,1.52,-.05],bacia:[-.04,-.2,0],torso:[-.14,-.4,0],cabeca:[-.02,.55,0],maoA:[-.62,2.7,-.1],giraA:[-2.7,0,-.1],maoB:[.52,1.55,.7],giraB:[-1.5,0,0]}),
    crava=pose({quadril:[0,1.02,.22],bacia:[.42,.1,0],torso:[.72,.3,0],cabeca:[-.85,-.35,0],maoA:[-.24,.5,1.02],giraA:[-.35,0,0],maoB:[.95,1.35,-.25],giraB:[.2,0,.9]});
  const chama=pose({quadril:[0,1.53,0],torso:[-.12,0,0],cabeca:[-.1,0,0],maoA:[-.55,1.9,.72],giraA:[-2.6,0,-.2],maoB:[.55,1.9,.72],giraB:[-2.6,0,.2]}),baixa=pose({quadril:[0,1.47,.05],torso:[.2,0,0],cabeca:[-.12,0,0],maoA:[-.55,1.35,.72],giraA:[-1.2,0,-.1],maoB:[.55,1.35,.72],giraB:[-1.2,0,.1]});
  const cansa=pose({quadril:[0,1.32,.04],bacia:[.2,0,.03],torso:[.48,0,.04],cabeca:[.35,.05,.08],maoA:[-.3,.95,.62],giraA:[-.4,0,0],maoB:[.42,.9,.5],giraB:[-.3,0,0]});
  const alvo=bonecoPose(dorme),m=bonecoMarionete(b,FLR_MED_SYLVARA,base),mc={x:0,v:0},py=o.palpebra.position.y,sy=o.saia.position.y;
  let passo=0,brilho=1,tempo=0,olho=1,onda=0,ergueSaia=0,baixaSaia=0,ax=0,estica=[0,0];
  // Raízes da saia: ondulam uma depois da outra quando ela anda e abrem quando ela gira ou ergue os braços.
  const saia=(dt,anda,sobe=0)=>{
    onda+=dt*(1.1+5.4*anda);ergueSaia+=(sobe-ergueSaia)*(1-Math.exp(-9*dt));
    for(let i=0;i<8;i++){const g=(22.5+45*i)*Math.PI/180,f=.03+.17*anda,w=Math.max(0,Math.sin(onda+i*2.36))*f+ergueSaia*(.75+.25*Math.sin(i*2+tempo*7)),j=o['r'+i];j.rotation.set(-Math.cos(g)*w,.12*anda*Math.sin(onda*.5+i*1.7),Math.sin(g)*w);}
    const v=(C0=>{const d=(C0-ax)/Math.max(dt,.001);ax=C0;return d;})(m.C[3]+m.C[6]);
    o.cabelo.rotation.x=clamp(bonecoMola(mc,-(m.C[3]+m.C[6]+m.C[9])*.55-clamp(v,-4,4)*.03+.1*anda,dt,70,7),-.5,.8);
    const f=bonecoSuave(olho,0,1);o.palpebra.scale.y=1+.75*f;o.palpebra.position.y=py-.053*f;
    o.saia.scale.y=1-.5*baixaSaia;o.saia.position.y=sy-.34*baixaSaia;
    for(const [l,s] of [['A',1],['B',-1]])o['galhada'+l].rotation.z=.02*Math.sin(tempo*1.3+s)-.03*s*anda;
  };
  root.userData.mao=v=>o.maoA.getWorldPosition(v);
  root.userData.dorme=dt=>{tempo+=dt;olho=1;m.C.set(dorme);m.C[1]+=.012*Math.sin(tempo*1);m.C[6]+=.025*Math.sin(tempo);m.C[9]+=.03*Math.sin(tempo-.5);m.P.set(m.C);m.aplica();saia(dt,0);b.mat.userData.luz.value=.24+.14*Math.sin(tempo);};
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=7,luz=e.phase>1?1.5:1,volta=0,fecha=(tempo%4.7)<.14?1:0,sobe=0,longo=[0,0];tempo+=dt;salto.position.set(0,.88,0);
    if(e.st.stun>0&&!a?.firme){alvo.set(cansa);fecha=.6;}
    else if(a){
      const k=Math.min(1,a.t/a.etapa.aviso),t=a.pos,cadeia=a.i<a.etapas.length-1;taxa=22;
      switch(a.nome){
        case 'syl-acorda':{
          const q=a.i?1:k;if(!a.i)bonecoLinha(alvo,[[0,dorme],[.26,dorme],[.5,desperta],[.62,desperta],[.84,abre],[1,abre]],q);else bonecoLinha(alvo,[[0,abre],[.35,abre],[1,base]],k);
          fecha=1-bonecoSuave(q,.3,.4);const f=1-bonecoSuave(q,.42,.86);salto.position.z=-3.6/SYLVARA.escala*f;luz=a.i?1.2:.3+2.4*bonecoSuave(q,.32,.9);sobe=.3*bonecoSuave(q,.62,.84)*(a.i?1-k:1);m.ritmo=!a.i&&q>.42&&q<.86?.9:0;break;}
        case 'syl-varre':{
          const v=a.i%2,ini=v?voltaA:varreA,fim=v?voltaB:varreB;
          if(!a.bateu)bonecoLinha(alvo,[[0,v?varreB:base],[.55,ini,C.solta],[.86,ini],[1,fim,C.cai]],k);else bonecoLinha(alvo,[[0,fim],[.34,fim],[1,base]],t);
          // O braço cresce na hora do golpe, para a mão alcançar o que a área alcança.
          longo[v?0:1]=a.bateu?1-bonecoSuave(t,.25,.7):bonecoSuave(k,.4,.95);break;}
        case 'syl-palma':if(!a.bateu){bonecoLinha(alvo,[[0,base],[.52,ergue,C.solta],[.86,ergue],[1,bate,C.cai]],k);if(k>.5&&k<.86)alvo[1]+=.012*Math.sin(tempo*46);}else bonecoLinha(alvo,[[0,bate],[.45,bate],[1.1,base]],t);break;
        case 'syl-gira':{
          if(!a.bateu)bonecoLinha(alvo,[[0,base],[.55,varreA],[.85,varreA],[1,varreB,C.cai]],k);else bonecoLinha(alvo,[[0,varreB],[.36,varreB],[.95,base]],t);
          const g=a.bateu?.14+t:Math.max(0,a.t-a.etapa.aviso+.14);volta=-TAU*bonecoSuave(g,0,.55);sobe=k>.4&&g<.6?.42:0;break;}
        case 'syl-raizes':{
          const dentro=a.i>0;if(!a.bateu)bonecoLinha(alvo,dentro?[[0,crava],[.5,mira,C.solta],[.82,mira],[1,crava,C.cai]]:[[0,base],[.5,mira,C.solta],[.88,mira],[1,crava,C.cai]],k);
          else if(a.linhas||cadeia)alvo.set(crava);else bonecoLinha(alvo,[[0,crava],[.35,crava],[1.05,base]],t);luz+=a.bateu?1.2:1.6*k;break;}
        case 'syl-pes':if(a.i===0&&!a.bateu)bonecoLinha(alvo,[[0,base],[.6,baixa],[1,baixa]],k);else if(!a.bateu)bonecoLinha(alvo,[[0,chama],[.4,baixa],[.84,baixa],[1,chama,C.cai]],k);else{alvo.set(a.i?chama:baixa);if(!cadeia)bonecoLinha(alvo,[[0,chama],[.3,chama],[.9,base]],t);}luz+=.7;break;
        case 'syl-cerca':if(!a.bateu)bonecoLinha(alvo,[[0,base],[.5,baixa],[.8,baixa],[1,abre,C.cai]],k);else bonecoLinha(alvo,[[0,abre],[.4,abre],[1,base]],t);luz+=1.2*k;sobe=.18*k;break;
        case 'syl-parte':if(a.i===0&&!a.bateu)bonecoLinha(alvo,[[0,base],[.4,cansa],[.7,cansa],[1,abre]],k);else if(!a.bateu)bonecoLinha(alvo,[[0,abre],[.55,ergue],[.88,ergue],[1,bate,C.cai]],k);else if(a.i)bonecoLinha(alvo,[[0,bate],[.45,bate],[1.1,base]],t);luz=2+Math.sin(tempo*18);sobe=.25;break;
        case 'cansaco':taxa=6;alvo.set(cansa);alvo[6]+=.05*Math.sin(tempo*4.4);luz=.45+.15*Math.sin(tempo*5);fecha=.55;break;
        default:alvo.set(base);
      }
    }else{bonecoMistura(alvo,base,anda,m.ritmo);alvo[6]+=.02*Math.sin(tempo*1.1);alvo[1]+=.012*Math.sin(tempo*1.3);alvo[13]+=.03*Math.sin(tempo*.9);alvo[19]+=.03*Math.sin(tempo*.9+1);alvo[8]+=.05*m.ritmo*Math.sin(m.anda*2.4);}
    brilho+=(luz-brilho)*(1-Math.exp(-12*dt));olho+=(fecha-olho)*(1-Math.exp(-(a?.nome==='syl-acorda'?9:26)*dt));
    m.chega(alvo,dt,taxa);m.passos(e,dt);m.golpe(e,dt,.25);m.olha(e);m.aplica();['A','B'].forEach((l,i)=>{estica[i]+=(longo[i]-estica[i])*(1-Math.exp(-16*dt));o['braco'+l].scale.setScalar(1+.5*estica[i]);});saia(dt,m.ritmo,sobe);salto.rotation.y=volta;b.mat.userData.luz.value=brilho*.55;
    const n=Math.floor(m.anda/.75);if(n!==passo){passo=n;if(m.ritmo>.5){esgSom(e,'syl-passo');flrTerra(e.pos.x+rand(-1.4,1.4),e.pos.z+rand(-1,1.4),3,.6);}}
  };
  m.P.set(dorme);m.C.set(dorme);m.aplica();saia(1/60,0);
  // Fim da luta: o lado doente apaga, as raízes assentam e ela volta a dormir no meio das pétalas.
  const cede=pose({quadril:[0,1.2,.06],bacia:[.12,0,0],torso:[.2,0,0],cabeca:[-.42,0,0],maoA:[-.75,1.5,.4],giraA:[-1.8,0,-.3],maoB:[.7,.95,.3],giraB:[-.4,0,.2]}),
    chao=pose({quadril:[0,.86,.16],bacia:[.38,.05,.04],torso:[.62,.05,.06],cabeca:[.55,.1,.16],maoA:[-.3,.4,.86],giraA:[-1.2,0,.4],maoB:[.34,.36,.8],giraB:[-1.2,0,-.4]});
  root.userData.quedaDur=3.1;let inicio,sons=0;
  root.userData.queda=(e,t)=>{
    inicio??=Float32Array.from(m.C);tempo+=1/60;salto.rotation.y=0;salto.position.set(0,.88,0);bonecoLinha(m.C,[[0,inicio],[.8,cede,C.solta],[1.5,cede],[2.7,chao],[3.1,chao]],t);
    baixaSaia=bonecoSuave(t,1.3,2.7);olho=bonecoSuave(t,1.4,2.1);m.P.set(m.C);m.ritmo=0;m.aplica();saia(1/60,0,.25*bonecoSuave(t,0,.5)*(1-bonecoSuave(t,1.2,2.2)));
    b.mat.userData.luz.value=t<1.1?1.4+1.3*Math.abs(Math.sin(t*15)):1.5*(1-bonecoSuave(t,1.1,2));const {x,z}=root.position;
    if(Math.random()<.6)emit(x+rand(-1.8,1.8),rand(.4,4.2),z+rand(-1.4,1.4),t<1.1?0xff3a92:[0xfff4e2,0xffd9ea,0xa6dc55][Math.floor(rand(0,3))],1,{speed:.7,up:.7,life:1.4,size:rand(.18,.3),grav:-.6});
    if(!sons){sons=1;pedraSom('syl-parte',{x,z,tom:.85});shake(.2);}
    if(sons===1&&t>1.5){sons=2;pedraSom('syl-dorme',{x,z});}
    if(sons===2&&t>2.4){sons=3;shake(.16);flrTerra(x,z,30,1.2);flrFolhas(x,z,24,2.4);}
  };
  return root;
};
// Uma linha de raízes que corre pelo chão. O toco, a parede e a raiz viva seguram a linha.
const flrLinha=(e,f)=>({f,d:1.6,L:giganteLivre(e.pos.x,e.pos.z,Math.sin(f),Math.cos(f),SYLVARA.linha,.25),solto:1.6});
function flrCorreLinhas(e,a,dt,feridos){
  let viva=false;
  for(const l of a.linhas){
    if(l.d>=l.L)continue;viva=true;const antes=l.d;l.d=Math.min(l.L,l.d+dt*SYLVARA.rapidez);
    while(l.solto<l.d){const [x,z]=giganteFrente(e,l.f,l.solto),w=rand(-.3,.3);flrPontas([{x:x+w*Math.cos(l.f),z:z-w*Math.sin(l.f),k:rand(.72,1.05)}],.95);flrTerra(x,z,5,1);l.solto+=.62;}
    if(l.d>=l.L){const [x,z]=giganteFrente(e,l.f,l.L);flrTerra(x,z,14,1.2);pedraSom('syl-pes',{x,z,vol:.6});flrBateu(x,z);}
    const s=Math.sin(l.f),c=Math.cos(l.f);
    eachPlayer(p=>{const dx=p.pos.x-e.pos.x,dz=p.pos.z-e.pos.z,u=dx*s+dz*c,w=Math.abs(dx*c-dz*s);if(feridos.has(p)||u<antes-.8||u>l.d+.35||w>SYLVARA.larg/2+p.r*.5)return;if(hurtPlayer(Math.round(e.T.dmg*1.05),e)===true)feridos.add(p);});
  }
  return viva;
}
Object.assign(GIGANTE_GOLPES,{
  'syl-acorda'(e){
    e.levantou=false;giganteAcao(e,'syl-acorda',[{aviso:3.2,areas:[],antes(k){if(k>.27&&!e.falou){e.falou=true;esgSom(e,'syl-acorda');}if(k>.42&&k<.86&&Math.random()<.5)flrTerra(e.pos.x+rand(-1.6,1.6),e.pos.z-3.4*(1-k)+rand(-1,1),2,.7);},
      bate(){giganteOnda(e.pos.x,e.pos.z,.9,4.4);shake(.3);flrFolhas(e.pos.x,e.pos.z,34,3);esgSom(e,'syl-varre');}},{aviso:.8,areas:[],bate(){e.levantou=true;}}],{firme:true,recupera:.1,folga:.3});
  },
  'syl-varre'(e){
    const face=e.face,area=attackSector(0,SYLVARA.varre,face,2.6),et=[{aviso:1.02,forca:.95,areas:[area],pausa:.12,bate(){giganteRastro(e,area,-1,.28);esgSom(e,'syl-varre');flrFolhas(...giganteFrente(e,face,3),8,1.6);shake(.14);}}];
    if(e.phase>1||!pedraNivel().marca&&Math.random()<.35)et.push({aviso:.72,forca:.85,areas:[area],bate(){giganteRastro(e,area,1,.28);esgSom(e,'syl-varre',{tom:1.14});shake(.14);}});
    giganteAcao(e,'syl-varre',et,{recupera:.95,folga:.4});giganteSom(e,'syl-range',{x:e.pos.x,z:e.pos.z});
  },
  'syl-palma'(e){
    const [d,r]=SYLVARA.palma,[x,z]=giganteFrente(e,e.face,d);
    giganteAcao(e,'syl-palma',[{aviso:1.02,forca:1.15,x,z,areas:[{inner:0,outer:r,width:TAU,angle:0}],bate(){giganteImpacto(x,z,r,{pedras:14,cor:0xe23a86,forca:.36});flrPontas(Array.from({length:7},(_,i)=>({x:x+1.15*Math.cos(i*TAU/7),z:z+1.15*Math.sin(i*TAU/7),k:rand(.6,.9),de:.02*i})),.9);flrTerra(x,z,20,1.3);esgSom(e,'syl-bate');}}],{recupera:1.1,folga:.4});
    giganteSom(e,'syl-range',{x:e.pos.x,z:e.pos.z,tom:.85});
  },
  // Resposta a quem fica nas costas: a saia inteira abre e gira.
  'syl-gira'(e){
    giganteAcao(e,'syl-gira',[{aviso:.95,forca:.85,areas:[attackSector(0,SYLVARA.gira,0,TAU)],bate(){ringFx(e.pos.x,e.pos.z,0xd7a86a,SYLVARA.gira,.32);flrTerra(e.pos.x,e.pos.z,28,1.6);flrFolhas(e.pos.x,e.pos.z,14);esgSom(e,'syl-varre',{tom:.82});shake(.2);}}],{recupera:1,folga:.4});
    giganteSom(e,'syl-range',{x:e.pos.x,z:e.pos.z,tom:1.15});
  },
  'syl-raizes'(e){
    e.linhou=S.time;const dois=e.phase>1,feridos=new Set(),faixas=fs=>fs.map(f=>{const l=flrLinha(e,f),q=giganteFaixa(f,1.4,l.L,SYLVARA.larg);return {...q,dx:Math.sin(f)*q.meio,dz:Math.cos(f)*q.meio};});
    const etapa=(aviso,fs)=>({aviso,fs,x:e.pos.x,z:e.pos.z,areas:faixas(fs),pausa:.06,
      antes(k,dt,a){
        if(k>=1||a.t>=a.etapa.aviso-.001)a.etapa.areas=[];
        // A terra levanta ao longo da linha antes de rasgar, em qualquer dificuldade.
        for(const f of this.fs)if(Math.random()<dt*30){const [x,z]=giganteFrente(e,f,rand(1.6,Math.max(2,flrLinhaFim(e,f))));emit(x+rand(-.4,.4),.1,z+rand(-.4,.4),k>.6?0xe23a86:0x9a6a40,1,{speed:.3,up:.7+1.3*k,life:.4,size:.16+.14*k,grav:-3});}
      },
      bate(a){a.firme=true;feridos.clear();a.linhas=this.fs.map(f=>flrLinha(e,f));esgSom(e,'syl-raizes');shake(.2);const [x,z]=giganteFrente(e,a.face,1.5);flrTerra(x,z,16,1.2);},
      durante(dt,a){if(!a.linhas)return true;if(flrCorreLinhas(e,a,dt,feridos))return false;a.linhas=null;a.firme=false;a.pos=0;return true;}});
    const et=[etapa(1.2,dois?[e.face-.42,e.face,e.face+.42]:[e.face])];
    // Uma segunda linha, mirada de novo, pega quem parou depois de desviar da primeira.
    if(dois||!pedraNivel().marca){const s=etapa(.78,[e.face]);const bate=et[0].bate;et[0].bate=function(a){bate.call(this,a);const p=pedraAlvo(e),f=e.face+clamp(pedraVolta(e.face,Math.atan2(p.ux,p.uz)),-1,1);s.fs=[f];s.areas=faixas([f]);};et.push(s);}
    giganteAcao(e,'syl-raizes',et,{recupera:1.1,folga:.45});giganteSom(e,'syl-range',{x:e.pos.x,z:e.pos.z,tom:.75});
  },
  // Raízes nascem onde cada um vai estar.
  'syl-pes'(e){
    e.pisou=S.time;const n=e.phase>1?4:3,etapas=[{aviso:.9,areas:[],bate(){mira(1);}}];
    const mira=i=>{
      const et=etapas[i];if(!et)return;const pts=players.filter(p=>!p.dead).map(p=>{const q=pedraPreve(p,et.aviso/tempoNow());return {x:q.x,z:q.z};});
      if(e.phase>1&&pts[0]&&pts.length<3){const a=rand(0,TAU),r=rand(2.6,3.4);pts.push({x:pts[0].x+r*Math.cos(a),z:pts[0].z+r*Math.sin(a)});}
      et.pts=pts;et.areas=pts.map(q=>({inner:0,outer:SYLVARA.pes,width:TAU,angle:0,dx:q.x,dz:q.z}));
      const a=e.acao,mat=fadeMat(0xffffff,0);mat.map=flrFenda();
      const g=pedraFx({x:0,z:0},9,(q,k,dt)=>{if(e.dead||e.acao!==a||a.i>i||a.i===i&&a.bateu){mat.dispose();return true;}const u=a.i<i?0:a.t/et.aviso;mat.opacity=.3+.65*u;for(const c of q.children){const s=SYLVARA.pes*(1.2+.9*u);c.scale.set(s,1,s);c.position.x=c.userData.x+.04*u*Math.sin(S.clock*60);}for(const p of pts)if(Math.random()<dt*22)emit(p.x+rand(-1,1),.1,p.z+rand(-1,1),0x9a6a40,1,{speed:.4,up:1+2*u,life:.4,size:.2,grav:-5});});
      for(const q of pts){const c=new THREE.Mesh(flatPlane(),mat);c.position.set(q.x,.05,q.z);c.userData.x=q.x;c.rotation.y=rand(0,6);g.add(c);}
    };
    for(let i=1;i<=n;i++)etapas.push({aviso:.86,forca:.8,x:0,z:0,areas:[],pausa:.04,bate(){for(const q of this.pts||[]){flrPontas([{...q,k:1.25},...Array.from({length:4},(_,j)=>({x:q.x+.85*Math.cos(j*TAU/4),z:q.z+.85*Math.sin(j*TAU/4),k:rand(.65,.9),de:.03}))],.7);flrTerra(q.x,q.z,16,1.5);pedraSom('syl-pes',{x:q.x,z:q.z});}shake(.12);mira(i+1);}});
    giganteAcao(e,'syl-pes',etapas,{firme:true,recupera:.7,folga:.4});esgSom(e,'syl-canto');
  },
  // Só na segunda fase: duas raízes vivas sobem e cortam a clareira por alguns segundos.
  'syl-cerca'(e){
    e.cercou=S.time;giganteAcao(e,'syl-cerca',[{aviso:1.1,areas:[],bate(){flrErgue(e);shake(.18);}}],{firme:true,recupera:.6,folga:.3});esgSom(e,'syl-canto',{tom:.84});
  },
  'syl-parte'(e){
    e.phase=2;e.golpes=0;e.hist=[];X.coracao={...X.coracao};banner('II · A Floresta Ferida','As raízes viram parede. Os tocos seguram as linhas');
    giganteAcao(e,'syl-parte',[{aviso:1.5,areas:[],bate(){X.coracao.racha=true;giganteOnda(e.pos.x,e.pos.z,1,5);flrFolhas(e.pos.x,e.pos.z,30,3);pedraSom('syl-parte',{x:e.pos.x,z:e.pos.z});shake(.35);}},
      {aviso:1,forca:.7,x:-9,z:4.4,areas:[{inner:0,outer:2.1,width:TAU,angle:0}],bate(){X.coracao.toco=true;giganteImpacto(-9,4.4,2,{pedras:16,cor:0xe23a86,forca:.45});flrTerra(-9,4.4,26,1.5);pedraSom('syl-bate',{x:-9,z:4.4});flrErgue(e);}}],{firme:true,recupera:1,folga:.4});
    esgSom(e,'syl-acorda',{tom:.86});
  }
});
const flrLinhaFim=(e,f)=>giganteLivre(e.pos.x,e.pos.z,Math.sin(f),Math.cos(f),SYLVARA.linha,.25);
for(const n of ['syl-varre','syl-palma'])GIG_MIRA.add(n);
for(const n of ['syl-acorda','syl-pes','syl-parte','syl-cerca'])GIG_FIRMES.add(n);
function flrSylOpcoes(e,c){
  const h=e.hist||=[],d=c.dist,L=[],op=(n,peso,min,max,ok=true)=>{if(ok&&d>=min&&d<=max&&!(h[0]===n&&h[1]===n)&&e.finta!==n)L.push([n,peso*(h[0]===n?.3:h[1]===n?.65:1)]);};
  if(e.golpes>=(e.folego??=pedraNivel().marca?4:4+Math.floor(Math.random()*3))){e.folego=null;return [['cansaco',1]];}
  const ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*d,e.pos.z+c.uz*d);
  op('syl-varre',3,0,5,ve);op('syl-palma',2.8,1.4,5,ve);
  op('syl-raizes',d>5?4:2,2.2,99,ve&&S.time-(e.linhou??-9)>(e.phase>1?4.5:5.5));op('syl-pes',ve?1.8:4,3,99,S.time-(e.pisou??-9)>7.5);op('syl-cerca',2.2,0,99,e.phase>1&&S.time-(e.cercou??S.time-9)>14);
  return L;
}
function flrSylvara(e,dt,c){
  const a=e.acao;e.kb.set(0,0,0);
  if(!e.chegou){e.chegou=true;e.spawnT=0;e.mesh.scale.setScalar(e.baseScale);e.face=0;e.mesh.rotation.y=0;GIGANTE_GOLPES['syl-acorda'](e);return;}
  if(e.phase===1&&e.hp<e.maxHp*SYLVARA.fase2&&e.levantou&&!a?.linhas){GIGANTE_GOLPES['syl-parte'](e);return;}
  giganteCostas(e,dt,c);
  if(a){e.face=a.face;return;}
  e.face=Math.atan2(c.ux,c.uz);
  if(e.nasCostas>pedraNivel().costas&&!(e.virada>0)&&c.dist<4.4&&e.st.stun<=0){
    e.nasCostas=0;e.virada=rand(4,7);e.emendas=9;GIGANTE_GOLPES['syl-gira'](e);e.emendas=0;const r=e.acao;r.segura=0;r.finta=r.emenda=false;giganteApressa(r,.75);e.golpes=(e.golpes||0)+1;return;
  }
  e.atk-=dt*c.slow;
  const torto=Math.abs(pedraVolta(e.mesh.rotation.y,e.face))>.5,L=e.atk>0||torto?[]:flrSylOpcoes(e,c);
  if(!L.length){if(c.dist>3.1)moveE(e,c.ux,c.uz,e.T.speed*(e.phase>1?1.2:1)*c.slow,dt);return;}
  let n=Math.random()*L.reduce((s,q)=>s+q[1],0),i=0;while(i<L.length-1&&(n-=L[i][1])>0)i++;
  const nome=L[i][0];e.hist.unshift(nome);e.hist.length=Math.min(e.hist.length,6);e.finta=null;
  if(nome!=='cansaco'){e.golpes=(e.golpes||0)+1;if(pedraNivel().antecipa)c=pedraAlvo(e);}else esgSom(e,'syl-canto',{tom:.7});
  GIGANTE_GOLPES[nome](e,nome==='cansaco'?undefined:c);
}
Object.assign(pedraReceitas,{
  'syl-passo':[.45,.4,{v:2,pri:1,min:.2},k=>{k.rui(.4,.5,{de:700,ate:1100,q:.8,at:.12});k.graos(5,.35,em=>k.modos(380+260*k.sorte(),'osso',.05,.18,{em}));}],
  'syl-acorda':[2.4,1,{v:1,pri:5,duck:.35,eco:.75},k=>{for(const [f,v] of [[196,.3],[247,.2],[294,.18],[392,.08]])k.ton(f,2.1,v,{ate:f*1.02,tipo:'triangle',at:.7,vib:.01,vibHz:4});k.graos(16,1.6,em=>k.modos(420+500*k.sorte(),'osso',.05,.2,{em}),1);k.rui(2,.35,{de:2600,ate:4400,q:.8,at:.8});}],
  'syl-canto':[1.2,.7,{v:2,pri:4,min:.3,eco:.6},k=>{k.ton(294,1.05,.24,{ate:330,tipo:'triangle',at:.3,vib:.014,vibHz:5});k.ton(440,1,.1,{ate:494,tipo:'sine',at:.4});k.rui(1,.25,{de:1800,ate:3000,q:1.2,at:.4});}],
  'syl-range':[.9,.7,{v:2,pri:4,min:.2,eco:.35},k=>{k.graos(12,.75,em=>k.modos(340+300*em+200*k.sorte(),'osso',.06,.3,{em}),1);k.ton(196,.8,.16,{ate:262,tipo:'triangle',at:.3});}],
  'syl-varre':[.65,.9,{v:2,pri:4,min:.05,eco:.3},k=>{k.rui(.5,.95,{de:420,ate:1700,q:.8,at:.08});k.rui(.45,.4,{de:3200,ate:2200,q:.9,em:.06,at:.08});k.baque(116,.14,.4,{ate:56,em:.08});}],
  'syl-bate':[1,1,{v:2,pri:5,min:.05,eco:.45},k=>{k.baque(100,.36,1,{ate:38});k.rui(.4,.7,{de:1300,ate:260,q:.7});k.graos(12,.5,em=>k.modos(420+500*k.sorte(),'osso',.05,.28,{em:.04+em}),1);}],
  'syl-raizes':[1.2,.95,{v:2,pri:5,min:.05,eco:.4},k=>{k.baque(108,.26,.8,{ate:44});k.graos(24,.9,em=>k.modos(360+520*k.sorte(),'osso',.05,.3,{em:.03+em}));k.rui(1,.75,{de:500,ate:1500,q:.8,at:.1});}],
  'syl-pes':[.55,.7,{v:4,pri:3,min:.05,eco:.25},k=>{k.baque(124,.13,.6,{ate:54});k.rui(.32,.7,{de:600,ate:1700,q:.8,at:.03});k.graos(7,.3,em=>k.modos(520+420*k.sorte(),'osso',.04,.24,{em:.02+em}));}],
  'syl-parte':[1.5,.95,{v:2,pri:5,min:.1,eco:.6},k=>{k.graos(26,1,em=>k.modos(460+700*k.sorte(),'osso',.06,.32,{em}),1);k.rui(1.1,.7,{de:1700,ate:320,q:.7});k.ton(233,1.3,.2,{ate:175,tipo:'triangle',at:.1,vib:.02,vibHz:6});}],
  'syl-dorme':[2.2,.7,{v:1,pri:5,eco:.8},k=>{for(const [f,em] of [[392,0],[330,.3],[294,.62],[247,.95]])k.modos(f,'sino',1.1,.2,{em});k.rui(1.8,.2,{de:3000,ate:2000,q:.8,at:.5});}]
});
if(florNova){
  AI.driade=flrSylvara;
  ETYPES.driade={ai:'driade',hp:SYLVARA.vida,speed:2.4,r:1.2,dmg:20,h:5,color:0xff4a9a,nome:'Sylvara, o Coração da Floresta',build:()=>pedraActor('driade')};
}
