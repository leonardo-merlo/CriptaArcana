// Javali de Espinhos, pela imagem javali-de-espinhos-v1. Corpo de criaturas/javali.glb, andar de esgotos-quadrupede.js.
// Corre em linha reta. Se bater em toco, raiz ou parede fica tonto, e essa é a hora de acertar.
const flrGlbJavali=florNova?await loadPreviewModel('__FLR_JAVALI__'):null;
const FLR_CORRE={aviso:.95,min:2.6,max:10,corre:9,velocidade:11.5,largura:1.7,tonto:2.2,freia:.8},FLR_CABECA={aviso:.6,alcance:2.5,abre:1.5,forca:.7};
const flrTerra=(x,z,n=10,forca=1)=>{for(const [c,k] of [[0x6d4c36,.6],[0x9a7450,.4]])emit(x,.2,z,c,Math.ceil(n*k),{speed:2.4*forca,up:2.6*forca,life:.6,size:.3,spread:.5,grav:-8});};
PEDRA_ATORES.javali=()=>{
  const b=esgBonecoGlb('javali',flrGlbJavali,.8),{root,salto}=b,C=BONECO_CURVA;b.mat.color.setScalar(.82);
  const m=esgAndar(b,{passo:.95,ergue:.13,pesado:.5}),alvo=esgPose();
  const base=esgPose({cab:.02}),anda=esgPose({cab:.1,inclina:.02,cauda:.15}),
    mira=esgPose({y:-.05,z:-.16,inclina:.1,peito:.1,cab:.42,cauda:.5}),corre=esgPose({y:-.03,z:.1,inclina:.07,peito:.1,cab:.42,cauda:.95}),
    batida=esgPose({y:-.1,z:-.3,inclina:-.1,peito:-.2,cab:-.45,queixo:.5,cauda:.3}),tonto=esgPose({y:-.14,rola:.07,inclina:.05,cab:.38,queixo:.35}),
    freia=esgPose({y:-.07,z:-.14,inclina:-.08,cab:.12,queixo:.15,cauda:.4}),
    baixa=esgPose({y:-.05,z:-.2,inclina:.07,peito:.12,cab:.5,cauda:.3}),joga=esgPose({y:.04,z:.24,inclina:-.12,peito:-.2,cab:-.6,queixo:.35,cauda:.6});
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=11,luz=1;
    const zonzo=()=>{Object.assign(alvo,tonto);alvo.cabY=.3*Math.sin(S.clock*4.5+e.wob);alvo.rola=.08*Math.sin(S.clock*3+e.wob);};
    if(e.st.stun>0)zonzo();
    else if(a?.nome==='flr-corre'){
      const k=Math.min(1,a.t/a.etapa.aviso);
      if(!a.bateu){
        taxa=16;esgLinha(alvo,[[0,base],[.3,mira,C.solta],[1,mira]],k);luz=1+1.2*k;
        // A pata raspa o chão até a direção travar.
        const r=Math.sin(a.t*13);if(k>.2&&k<.86)alvo[a.pata>0?'fB':'fA']=-.8+.7*r;alvo.y+=.02*Math.sin(a.t*26)*k;
      }else if(a.correndo){taxa=26;Object.assign(alvo,corre);luz=2.2;}
      else if(a.tonto){if(a.pos<.22){taxa=34;Object.assign(alvo,batida);}else zonzo();luz=.6;}
      else{taxa=16;Object.assign(alvo,a.pos<.4?freia:base);}
    }else if(a){
      const k=Math.min(1,a.t/a.etapa.aviso);taxa=26;
      if(!a.bateu)esgLinha(alvo,[[0,base],[.6,baixa,C.solta],[.88,baixa],[1,joga,C.cai]],k);else esgLinha(alvo,[[0,joga],[.16,joga],[.6,base]],a.pos);
    }else for(const c of ESG_QUATRO)alvo[c]=base[c]+(anda[c]-base[c])*m.ritmo;
    const q=bonecoSuave(e.recoil||0,0,.24);e.recoil=Math.max(0,(e.recoil||0)-dt);
    if(q>.01){alvo.z-=.08*q;alvo.cab-=.25*q;alvo.queixo+=.3*q;}
    m.aplica(e,dt,alvo,taxa);salto.position.y=.88+(e.alto||0);b.mat.userData.luz.value=luz+.12*Math.sin(S.clock*3+e.wob);
  };
  m.aplica(null,1,base,99);
  // Queda: as patas da frente dobram, ele escorrega de focinho e tomba de lado.
  root.userData.quedaDur=1.15;let som=0;
  const dobra=esgPose({y:-.16,z:.16,inclina:.3,cab:-.25,queixo:.3,fA:-.9,fB:-.9});
  root.userData.queda=(e,t,q)=>{
    const L=q.lado,k=bonecoSuave(t,.34,.72),cai=esgPose({y:-.4,rola:-1.4*L,cab:.1,cabY:.15*L,queixo:.3,fA:-.7,fB:-1,tA:.9,tB:.7,cauda:.05,caudaY:.2*L});
    for(const c of ESG_QUATRO)alvo[c]=dobra[c]+(cai[c]-dobra[c])*k;
    m.aplica(null,1/60,alvo,t<.34?16:22,0);salto.position.y=.88;b.mat.userData.luz.value=1-bonecoSuave(t,.1,.8);
    if(!som&&t>.62){som=1;pedraSom('queda-corpo',{x:root.position.x,z:root.position.z,vol:.8,tom:.8});flrTerra(root.position.x,root.position.z,14);shake(.12);}
  };
  return root;
};
function flrCorre(e,c){
  const face=e.face,livre=giganteLivre(e.pos.x,e.pos.z,c.ux,c.uz,FLR_CORRE.corre,.4),feridos=new Set(),segue={meio:livre/2,passo:0};let po=0,anda=0;
  // A direção muda enquanto ele raspa o chão, então a faixa é medida outra vez.
  segue.mede=(g,et)=>{const l=giganteLivre(e.pos.x,e.pos.z,Math.sin(g),Math.cos(g),FLR_CORRE.corre,.4);segue.meio=l/2;et.areas=[giganteFaixa(g,0,l,FLR_CORRE.largura)];};
  const [x,z]=giganteFrente(e,face,livre/2);
  esgSom(e,'javali-raspa');
  const a=esgAcao(e,'flr-corre',[{aviso:FLR_CORRE.aviso*pedraVaria(1,1.25),x,z,areas:[giganteFaixa(face,0,livre,FLR_CORRE.largura)],
    antes(k,dt,a){
      // Quem fere é o corpo passando, não a faixa inteira de uma vez.
      if(a.t>=a.etapa.aviso-.001||k>=1)a.etapa.areas=[];
      if((po-=dt)<0&&k>.2&&k<.86){po=.16;const [px,pz]=giganteFrente(e,a.face,.1);flrTerra(px+rand(-.3,.3),pz,4,.7);}
    },
    bate(a){a.correndo=true;po=0;esgSom(e,'javali-corre');flrTerra(e.pos.x,e.pos.z,16,1.3);},
    durante(dt,a){
      if(!a.correndo)return true;
      const ux=Math.sin(a.face),uz=Math.cos(a.face),passo=dt*FLR_CORRE.velocidade*Math.min(1,.45+a.pos*3.5)*(e.st.chill>0?.7:1);
      if(blocked(e.pos.x+ux*(passo+.22),e.pos.z+uz*(passo+.22),e.r*.72)){
        a.correndo=false;a.tonto=true;a.pos=0;a.recupera=FLR_CORRE.tonto;e.kb.set(-ux*4,0,-uz*4);
        const [px,pz]=giganteFrente(e,a.face,1);giganteImpacto(px,pz,.9,{pedras:7,face:a.face,forca:.28,cor:0xc78a4a});esgSom(e,'javali-bate');flrBateu(px,pz);
        floatText(e.pos.x,2,e.pos.z,'Tonto','#ffe09d');return true;
      }
      moveE(e,ux,uz,passo,1,true);collide(e.pos,e.r*.72);anda+=passo;
      if((po-=dt)<0){po=.045;flrTerra(e.pos.x-ux*.9+rand(-.3,.3),e.pos.z-uz*.9+rand(-.3,.3),4,1.2);}
      eachPlayer(p=>{
        const dx=p.pos.x-e.pos.x,dz=p.pos.z-e.pos.z,longe=dx*ux+dz*uz,lado=dx*uz-dz*ux;
        if(feridos.has(p)||longe<-.5||longe>1.25+p.r||Math.abs(lado)>FLR_CORRE.largura/2+p.r*.4)return;
        feridos.add(p);if(hurtPlayer(e.T.dmg,e)===true){const s=lado<0?-1:1;p.kb.x+=ux*7+uz*s*6;p.kb.z+=uz*7-ux*s*6;}
      });
      if(anda<FLR_CORRE.corre)return false;
      a.correndo=false;a.pos=0;esgSom(e,'javali-bufa');flrTerra(e.pos.x+ux,e.pos.z+uz,16,1.2);return true;
    }}],{recupera:FLR_CORRE.freia,folga:rand(1.1,1.9)*pedraNivel().pausa,segue});
  a.pata=Math.random()<.5?-1:1;
}
function flrJavali(e,dt,c){
  // Pesado: quase não é empurrado.
  e.kb.multiplyScalar(Math.exp(-12*dt));
  const a=e.acao;
  if(a){e.face=a.face;if(a.tonto&&!e.dead&&Math.random()<dt*14){const g=S.clock*7;emit(e.pos.x+Math.sin(a.face)*.7+Math.sin(g)*.5,1.45,e.pos.z+Math.cos(a.face)*.7+Math.cos(g)*.5,0xffe14a,1,{speed:0,up:0,life:.4,size:.36,grav:0});}return;}
  e.face=Math.atan2(c.ux,c.uz);e.atk-=dt*c.slow;
  const vel=e.T.speed*c.slow,ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist);
  if(e.atk<=0&&ve&&pedraVezDeBater(e)){
    if(c.dist<2.2){
      const area=attackSector(0,FLR_CABECA.alcance,e.face,FLR_CABECA.abre);esgSom(e,'javali-bufa');
      esgAcao(e,'flr-cabeca',[{aviso:FLR_CABECA.aviso*pedraVaria(1,1.25),forca:FLR_CABECA.forca,areas:[area],bate(a){esgSom(e,'javali-cabeca');const [x,z]=giganteFrente(e,a.face,1.4);flrTerra(x,z,8);}}],{recupera:.7,folga:rand(.8,1.4)*pedraNivel().pausa,segue:{passo:.8}});return;
    }
    if(c.dist>FLR_CORRE.min&&c.dist<FLR_CORRE.max){flrCorre(e,c);return;}
  }
  // Entre as corridas anda em volta, longe o bastante para tomar impulso.
  if(c.dist>8||!ve){moveE(e,c.ux,c.uz,vel,dt);return;}
  const s=e.volta??=Math.random()<.5?-1:1,puxa=clamp((c.dist-5)*.5,-.9,.9),x=c.uz*s+c.ux*puxa,z=-c.ux*s+c.uz*puxa,l=Math.hypot(x,z);
  if(blocked(e.pos.x+x/l*.9,e.pos.z+z/l*.9,e.r)){e.volta=-s;if(c.dist<2.2)return;}
  else moveE(e,x/l,z/l,vel*.6,dt,true);
}
Object.assign(pedraReceitas,{
  'javali-raspa':[.8,.6,{v:3,pri:3,min:.1},k=>{for(const em of [0,.26,.52]){k.rui(.16,.7,{de:480,ate:1300,q:1.1,at:.04,em});k.graos(4,.12,g=>k.rui(.02,.3,{de:2300,q:1.5,em:em+g}));}}],
  'javali-corre':[.8,.65,{v:3,pri:3,min:.1},k=>{for(let i=0;i<7;i++){k.baque(120+20*(i%2),.07,.5,{ate:58,em:.09*i+.02*(i%2)});k.rui(.05,.35,{de:900,q:.9,em:.09*i});}}],
  'javali-bate':[.6,.8,{v:2,pri:4,min:.1,eco:.2},k=>{k.baque(125,.2,.9,{ate:46});k.modos(330,'osso',.12,.5,{});k.rui(.25,.55,{de:1500,ate:320,q:.7});k.graos(8,.35,em=>k.rui(.03,.3,{de:1900,q:1.4,em:.05+em}));}],
  'javali-cabeca':[.32,.65,{v:3,pri:3,min:.05},k=>{k.rui(.2,.75,{de:700,ate:2800,q:1.2,at:.05});k.modos(1180,'osso',.06,.35,{em:.07});}],
  'javali-bufa':[.4,.45,{v:3,pri:2,min:.15},k=>{k.rui(.12,.7,{de:1500,ate:2600,q:.9,at:.02});k.rui(.18,.55,{de:2300,ate:1100,q:.9,em:.15,at:.03});}]
});
if(florNova){
  AI.javali=flrJavali;
  ETYPES.javali={ai:'javali',hp:150,speed:3.6,r:.72,dmg:17,h:1.55,color:0xd4506a,build:()=>pedraActor('javali')};
}
