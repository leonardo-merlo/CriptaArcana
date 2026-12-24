// Sacerdote-Chacal, pela imagem sacerdote-chacal-v1. Corpo de criaturas/sacerdote.glb.
// Frágil e distante. Ergue o cajado e abre um círculo dourado que cura os outros. Batendo nele durante o rito, a cura se perde.
const desGlbSacerdote=desNova?await loadPreviewModel('__DES_SACERDOTE__'):null;
const DES_RITO={aviso:1.9,raio:4.6,cura:.26,quebra:.16,espera:6.5},DES_SOL={aviso:.95,velocidade:9.6,abre:.24},DES_EMPURRA={aviso:.7,raio:2.7,forca:.7};
const DES_MED_SACERDOTE={braco:[.35,.33],balanca:.012,bracos:0,ciclo:.9,apoio:.6,largura:.1,ergue:0,tornozelo:0,sola:0,joelho:0};
PEDRA_ATORES.sacerdote=()=>{
  const b=esgBonecoGlb('sacerdote',desGlbSacerdote,.6),{root,salto,o,ossos}=b;root.scale.setScalar(1.08);b.mat.color.setScalar(.8);const C=BONECO_CURVA;
  const med={...DES_MED_SACERDOTE},base=bonecoPose(null,{quadril:[0,1,0],bacia:[0,0,0],torso:[.03,0,0],cabeca:[.02,0,0],maoA:[-.03,1.29,.4],maoB:[.02,1.13,.37],extra:[0,-.4,.4]});
  const anda=bonecoPose(base,{bacia:[.08,0,0],torso:[.06,0,0],cabeca:[-.1,0,0]}),
    ergue=bonecoPose(base,{quadril:[0,1.03,-.03],torso:[-.16,0,0],cabeca:[-.42,0,0],maoA:[-.08,2.12,.22],maoB:[.1,1.94,.24],extra:[0,-.7,.7]}),
    baixa=bonecoPose(base,{quadril:[0,.95,.03],torso:[.16,0,0],cabeca:[-.1,0,0],maoA:[-.03,1.2,.46],maoB:[.03,1.05,.4]}),
    recua=bonecoPose(base,{torso:[-.1,-.4,0],cabeca:[0,.4,0],maoA:[-.34,1.5,.05],giraA:[-.5,0,0],maoB:[-.02,1.36,.28],extra:[0,-.6,.5]}),
    aponta=bonecoPose(base,{quadril:[0,.97,.06],torso:[.14,.25,0],cabeca:[-.1,-.25,0],maoA:[-.1,1.4,.56],giraA:[1.05,0,0],maoB:[.26,1.2,.25],giraB:[-.4,0,0]}),
    tonto=bonecoPose(base,{quadril:[0,.95,-.03],torso:[.25,0,.1],cabeca:[.35,.1,.2],maoA:[-.12,1.12,.42],giraA:[.15,0,.2]});
  const desce={base:-.36,ergue:-.05},alvo=bonecoPose(base),m=bonecoMarionete(b,{...med,perna:null},base),mola={x:0,v:0},molaZ={x:0,v:0},cy=o.cajado.position.y;let tempo=rand(0,9),desl=desce.base,antes=null,vz=0,vx=0;
  const pano=(e,dt)=>{
    tempo+=dt;if(e){const c=Math.cos(e.face),s=Math.sin(e.face),dx=antes?(e.pos.x-antes.x)/Math.max(dt,.001):0,dz=antes?(e.pos.z-antes.z)/Math.max(dt,.001):0,k=1-Math.exp(-8*dt);(antes??={}).x=e.pos.x;antes.z=e.pos.z;vx+=(clamp(dx*c-dz*s,-5,5)-vx)*k;vz+=(clamp(dx*s+dz*c,-5,5)-vz)*k;}
    bonecoMola(mola,.07*vz,dt,60,7);bonecoMola(molaZ,-.07*vx,dt,60,7);const t=m.anda/med.ciclo*TAU,r=m.ritmo;
    o.barra.rotation.set(mola.x+.02*Math.sin(tempo*1.8),.06*r*Math.sin(t),molaZ.x+.02*Math.sin(tempo*1.4),'YXZ');
    o.saiaF.rotation.x=mola.x*.5-.05*r*Math.max(0,Math.sin(t));o.saiaT.rotation.x=mola.x*.7;
    for(const [l,f] of [['A',0],['B',Math.PI]]){o['pe'+l].position.z=ossos['pe'+l][3]+.17*r*Math.cos(t+f);o['pe'+l].position.y=ossos['pe'+l][2]-ossos.bacia[2]+.06*r*Math.max(0,Math.sin(t+f));}
    const or=.12*Math.max(0,Math.sin(tempo*.9)-.8);for(const [l,s] of [['A',-1],['B',1]])o['orelha'+l].rotation.set(-.06*vz-.3*(m.C[36]||0)-or,0,s*(.04+or),'YXZ');
    o.cajado.position.y=cy+desl;
  };
  root.userData.sol=v=>{o.cajado.localToWorld(v.set(0,.86,0));return v;};
  root.userData.orderPose=(e,dt)=>{
    const a=e.acao;let taxa=8,luz=1,d=desce.base;
    if(e.st.stun>0)alvo.set(tonto);
    else if(a){
      const k=Math.min(1,a.t/a.etapa.aviso);taxa=20;
      if(a.nome==='des-sol'){d=-.25;if(!a.bateu){bonecoLinha(alvo,[[0,base],[.5,recua],[.88,recua],[1,aponta,C.cai]],k);luz=1+2*k*k;}else{bonecoLinha(alvo,[[0,aponta],[.25,aponta],[.8,base]],a.pos);luz=1+1.6*(1-bonecoSuave(a.pos,0,.3));}}
      else if(!a.bateu){bonecoLinha(alvo,[[0,base],[a.nome==='des-rito'?.22:.6,ergue,C.solta],[1,ergue]],k);d=desce.ergue;luz=1+2.4*k;alvo[13]+=.02*Math.sin(tempo*9);}
      else{bonecoLinha(alvo,[[0,baixa],[.3,baixa],[.8,base]],a.pos);taxa=26;luz=1+3*(1-bonecoSuave(a.pos,0,.5));}
    }else{bonecoMistura(alvo,base,anda,m.ritmo);alvo[8]+=.015*Math.sin(tempo*1.6);alvo[10]+=.2*Math.sin(tempo*.6)*(1-m.ritmo);}
    desl+=(d-desl)*(1-Math.exp(-taxa*dt));m.chega(alvo,dt,taxa);m.passos(e,dt);m.golpe(e,dt);m.olha(e);m.aplica();pano(e,dt);b.mat.userData.luz.value=luz;
  };
  m.aplica();pano(null,1/60);
  const cai=bonecoPose(base,{quadril:[0,.5,-.1],bacia:[.4,0,.1],torso:[.6,.1,.15],cabeca:[.5,.2,.2],maoA:[-.3,.5,.5],giraA:[.9,0,.7],maoB:[.4,.4,.4],giraB:[-.8,0,0]}),chao=bonecoPose(cai,{quadril:[0,.2,-.3],bacia:[1.42,0,.06],torso:[.08,0,0],cabeca:[-.1,.6,.1],maoA:[-.55,.12,.6],giraA:[1.52,0,.5],maoB:[.45,.1,.75],giraB:[-1.4,0,0]});
  root.userData.quedaDur=1.25;let inicio,som=0;
  root.userData.queda=(e,t)=>{
    inicio??=Float32Array.from(m.C);bonecoLinha(m.C,[[0,inicio],[.45,cai,C.cai],[.9,chao,C.cai],[1.25,chao]],t);m.P.set(m.C);m.ritmo=0;m.aplica();pano(null,1/60);
    const k=bonecoSuave(t,.1,.8);o.barra.rotation.x=-.1*k;o.peA.scale.setScalar(Math.max(.01,1-k*.4));b.mat.userData.luz.value=1-bonecoSuave(t,.1,.7);
    if(!som&&t>.86){som=1;const {x,z}=root.position;desPoeira(x,z,16);pedraSom('queda-corpo',{x,z,vol:.8});}
  };
  return root;
};
// Disco de sol lançado: miolo claro e oito raios, girando deitado.
function desMalhaSol(face){
  const g=G('des-disco-sol',()=>{
    const p=[],c=[],poe=(L,cor)=>{const q=new THREE.Color(cor);for(const v of L){p.push(...v);c.push(q.r,q.g,q.b);}},em=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
    for(let i=0;i<16;i++){const a=i*TAU/16,b=(i+1)*TAU/16;for(const s of [1,-1]){poe([[0,.09*s,0],em(a,.2,.05*s),em(b,.2,.05*s)],0xfff6c8);poe([em(a,.2,.05*s),em(b,.2,.05*s),em((a+b)/2,.29,0)],0xffc23c);}}
    for(let i=0;i<8;i++){const a=i*TAU/8;for(const s of [1,-1])poe([em(a-.2,.27,.02*s),em(a+.2,.27,.02*s),em(a,i%2?.46:.58,0)],i%2?0xff8a1c:0xffb02c);}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return q;
  }),m=new THREE.Group(),b=new THREE.Mesh(g,pedraFixo('des-disco-sol',()=>new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false})));
  m.rotation.y=face;b.rotation.x=.35;b.onBeforeRender=()=>{b.rotation.y=S.clock*14;};m.add(b);return m;
}
// Círculo do rito: aparece em qualquer dificuldade, porque mostra quem vai ser curado.
function desCirculo(e,a){
  const mats=[fadeMat(0xffd86a,.9),fadeMat(0xffa93a,.16)];mats.forEach(m=>m.blending=THREE.AdditiveBlending);let some=1;
  const g=pedraFx(e.pos,9,(o,k,dt)=>{
    const vivo=!e.dead&&e.acao===a&&!a.bateu,t=a.t/a.etapa.aviso,r=DES_RITO.raio*bonecoSuave(t,.05,.45);if(!vivo)some-=dt*3;if(some<=0)return true;
    o.position.set(e.pos.x,0,e.pos.z);o.children[0].scale.set(r,1,r);o.children[1].scale.set(r,1,r);mats[0].opacity=.9*some*(.8+.2*Math.sin(S.clock*9));mats[1].opacity=(.1+.16*t)*some;
    if(vivo&&Math.random()<dt*34){const q=rand(0,TAU);emit(e.pos.x+r*Math.cos(q),.1,e.pos.z+r*Math.sin(q),0xffdf80,1,{speed:.1,up:2.4,life:.7,size:.2,grav:0});}
  });
  const an=new THREE.Mesh(ringGeo(),mats[0]),di=new THREE.Mesh(discGeo(),mats[1]);an.position.y=.15;di.position.y=.14;g.add(an,di);
}
function desSacerdote(e,dt,c){
  const a=e.acao,n=pedraNivel();
  if(a){
    if(a.nome==='des-rito'&&!a.bateu&&a.vida-e.hp>=e.maxHp*DES_RITO.quebra){
      giganteFim(e,.5);e.st.stun=Math.max(e.st.stun,.7);e.rito=DES_RITO.espera*.8;floatText(e.pos.x,e.T.h+.4,e.pos.z,'Rito quebrado','#ffe09d','big');esgSom(e,'sacerdote-quebra');return;
    }
    if(a.nome==='des-sol'&&!a.bateu){const falta=(a.etapa.aviso-a.t)/tempoNow();if(n.antecipa?falta>n.trava:a.t<a.etapa.aviso*.7){const q=pedraPreve(P,falta+c.dist/DES_SOL.velocidade);a.face=Math.atan2(q.x-e.pos.x,q.z-e.pos.z);}}
    e.face=a.face;return;
  }
  e.face=Math.atan2(c.ux,c.uz);e.atk-=dt*c.slow;e.rito=(e.rito??1.6)-dt*c.slow;
  const ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist),feridos=enemies.filter(q=>q!==e&&!q.dead&&q.type!=='farao'&&q.hp<q.maxHp*.82),perto=feridos.filter(q=>d2(q.pos,e.pos)<(DES_RITO.raio-.3)**2);
  // Só um rito por vez na sala.
  if(e.rito<=0&&perto.length&&!enemies.some(q=>q!==e&&q.acao?.nome==='des-rito')){
    e.rito=DES_RITO.espera*pedraVaria(1,1.3);esgSom(e,'sacerdote-canta');
    const r=esgAcao(e,'des-rito',[{aviso:DES_RITO.aviso,bate(){
      esgSom(e,'sacerdote-cura');ringFx(e.pos.x,e.pos.z,0xffd86a,DES_RITO.raio,.45);
      for(const q of enemies)if(!q.dead&&q!==e&&q.type!=='farao'&&d2(q.pos,e.pos)<DES_RITO.raio**2){const v=Math.min(Math.round(q.maxHp*DES_RITO.cura),q.maxHp-q.hp);if(v<=0)continue;q.hp+=v;floatText(q.pos.x,(q.T.h||2)+.3,q.pos.z,'+'+v,'#ffe28a');emit(q.pos.x,.6,q.pos.z,0xffe28a,14,{speed:.8,up:2.6,life:.7,size:.24,grav:0});}
    }}],{recupera:.8,folga:rand(.6,1)*n.pausa});desCirculo(e,r);return;
  }
  if(e.atk<=0&&ve&&pedraVezDeBater(e)){
    if(c.dist<2.4){
      esgSom(e,'sacerdote-canta',{tom:1.35,vol:.7});
      esgAcao(e,'des-empurra',[{aviso:DES_EMPURRA.aviso*pedraVaria(1,1.2),forca:DES_EMPURRA.forca,areas:[{inner:0,outer:DES_EMPURRA.raio,width:TAU,angle:0}],bate(a,x,z){esgSom(e,'sacerdote-solta',{tom:.8});ringFx(x,z,0xffd86a,DES_EMPURRA.raio,.3);lamEstouro(x,.9,z,0xffc850,DES_EMPURRA.raio*1.3,.3);eachPlayer(p=>{if(!p.dead&&!p.dash&&!p.shielding&&d2(p.pos,{x,z})<DES_EMPURRA.raio**2){const dx=p.pos.x-x,dz=p.pos.z-z,l=Math.hypot(dx,dz)||1;p.kb.x+=dx/l*9;p.kb.z+=dz/l*9;}});}}],{recupera:.6,folga:rand(.8,1.4)*n.pausa});return;
    }
    if(c.dist<11){
      esgSom(e,'sacerdote-junta');const tres=n.antecipa&&Math.random()<n.cadeia;
      esgAcao(e,'des-sol',[{aviso:DES_SOL.aviso*pedraVaria(.95,1.3),
        antes(k){if(Math.random()<.3+.5*k){const v=e.mesh.userData.sol(new THREE.Vector3()),t=rand(0,TAU);emit(v.x+.5*Math.cos(t)*(1.1-k),v.y+.5*Math.sin(t)*(1.1-k),v.z,0xffdf80,1,{speed:.1,up:.1,life:.25,size:.16+.2*k,grav:0});}},
        bate(a){esgSom(e,'sacerdote-solta');for(const d of tres?[-DES_SOL.abre,0,DES_SOL.abre]:[0]){enemyShot(e,Math.sin(a.face+d),Math.cos(a.face+d),DES_SOL.velocidade,e.T.dmg,0xffc23c,.34,{trail:0xffd56a});
          const p=projs.at(-1),m=desMalhaSol(a.face+d);m.position.copy(p.m.position);scene.remove(p.m);scene.add(m);p.m=m;p.onEnd=q=>{if(q.owner==='e'){emit(q.x,1,q.z,0xffdf80,10,{speed:2.4,up:1.6,life:.35,size:.24,grav:-3});ringFx(q.x,q.z,0xffc23c,.8,.22);}};}}}],
        {recupera:.55,folga:rand(1.2,1.9)*n.pausa});return;
    }
  }
  // Fica atrás dos outros, perto de quem está ferido e longe dos jogadores.
  e.t=(e.t||0)+dt;if(e.t>2.4){e.t=0;e.strafe=-(e.strafe||1);}
  const s=e.strafe||(e.strafe=Math.random()<.5?1:-1);let x=-c.uz*s*.5,z=c.ux*s*.5;
  if(c.dist<5.4){x-=c.ux;z-=c.uz;}else if(c.dist>9.5||!ve){x=c.ux;z=c.uz;}
  if(e.rito<2&&feridos.length&&!perto.length&&c.dist>3.4){const q=feridos[0],dx=q.pos.x-e.pos.x,dz=q.pos.z-e.pos.z,l=Math.hypot(dx,dz)||1;x=dx/l+x*.3;z=dz/l+z*.3;}
  if(blocked(e.pos.x+x*.6,e.pos.z+z*.6,e.r))e.strafe=-s;
  moveE(e,x,z,e.T.speed*c.slow,dt);
}
Object.assign(pedraReceitas,{
  'sacerdote-canta':[2,.6,{v:2,pri:3,min:.3,eco:.6},k=>{for(const [f,v] of [[294,.2],[440,.14],[587,.08]])k.ton(f,1.8,v,{ate:f*1.12,tipo:'triangle',at:.5,vib:.012,vibHz:5.5});k.graos(9,1.6,em=>k.modos(2300+700*k.sorte(),'sino',.12,.08,{em}),1);}],
  'sacerdote-cura':[1,.6,{v:1,pri:3,min:.3,eco:.6},k=>{for(const [f,em] of [[587,0],[740,.07],[880,.14],[1175,.21]])k.ton(f,.6,.17,{tipo:'sine',em,at:.02});}],
  'sacerdote-quebra':[.6,.7,{v:1,pri:4,min:.2,eco:.4},k=>{k.modos(1250,'sino',.25,.4,{});k.ton(520,.4,.22,{ate:210,tipo:'triangle'});k.rui(.2,.4,{de:3200,ate:1100,q:1});}],
  'sacerdote-junta':[1,.5,{v:2,pri:3,min:.15,eco:.4},k=>{k.ton(392,.9,.16,{ate:784,tipo:'triangle',at:.4,vib:.015,vibHz:8});k.rui(.8,.2,{de:2400,ate:5000,q:2,at:.45});}],
  'sacerdote-solta':[.4,.6,{v:3,pri:2,min:.05,eco:.3},k=>{k.ton(880,.26,.24,{ate:440,tipo:'triangle',at:.005});k.rui(.24,.45,{de:3600,ate:1200,q:.9});}]
});
if(desNova){
  AI.sacerdote=desSacerdote;
  ETYPES.sacerdote={ai:'sacerdote',hp:80,speed:3,r:.46,dmg:13,h:2.7,color:0xffd86a,build:()=>pedraActor('sacerdote')};
}
