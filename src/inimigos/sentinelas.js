// Peças articuladas da expedição. Geometria unitária compartilhada por forma.
function pedraPart(parent, kind, color, x,y,z, w,h,d, tilt=0, glow=false){
  const geo=G('pedra-'+kind,()=>({
    box:()=>new THREE.BoxGeometry(), gem:()=>new THREE.OctahedronGeometry(.6),
    rock:()=>new THREE.DodecahedronGeometry(.55), link:()=>new THREE.TorusGeometry(.4,.095,5,10),
    cone:()=>new THREE.CylinderGeometry(.12,.5,1,8), drum:()=>new THREE.CylinderGeometry(.5,.5,1,10)
  })[kind]());
  const m=part(parent,geo,glow?BM(color):std(color),x,y,z);
  m.scale.set(w,h,d);m.rotation.z=tilt;
  return m;
}
function pedraJoint(parent,x,y,z){
  const g=new THREE.Group(); parent.add(g);g.position.set(x,y,z);return g;
}
// Fora do Fácil o ritmo varia, para ninguém decorar o tempo do golpe.
const pedraVaria=(a=.7,b=1.35)=>pedraNivel().marca?1:rand(a,b);
function pedraFoe(e,dt,c){
  if(e.type==='chaves'||e.type==='carrasco')return giganteFoe(e,dt,c);
  if(e.prep)return;
  e.face=Math.atan2(c.ux,c.uz);
  const p=P,mage=e.type==='mago',jump=e.type==='preso';
  const {x,z}=e.pos, orange=0xff8824;
  e.atk-=dt*c.slow;
  const range=mage?14:jump?6:2.2;
  if(c.dist>range*.85){moveE(e,c.ux,c.uz,e.T.speed*c.slow,dt);return;}
  if(e.atk>0||!pedraVezDeBater(e)){if(!mage&&!pedraNivel().marca)pedraCerca(e,dt,c);return;}
  e.prep=true;
  const finish=()=>{
    e.prep=false;e.atk=(mage?3:1.48)*pedraVaria()*pedraNivel().pausa;
    return !e.dead&&e.st.stun<=0&&!p.dead;
  };
  // Mesma geometria para o aviso e a área que causa dano.
  if(!jump&&!mage){
    e.prep=false;
    const stages=[{warn:Math.max((e.type==='osso'?.58:.88)*pedraVaria(.86,1.3),pedraNivel().marca?0:pedraNivel().aviso*tempoNow()),power:1,areas:[attackSector(0,range,e.face,1.86)]}];
    const t={spec:techniques.blade,face:e.face,stages,index:0,group:new THREE.Group(),mat:fadeMat(orange,.26)};
    t.group.position.set(x,.075,z);
    if(e.type==='osso')t.corte=()=>lacaioCorte(e.pos.x,e.pos.z,e.face);
    e.technique=t;scene.add(t.group);showTechniqueStage(t);
    return;
  }
  const r=mage?2:jump?2.6:range, target=pedraPreve(p,.6);
  let targetX=target.x,targetZ=target.z;
  if(mage){if(!emTeste)lacaioInvocaAviso(e,targetX,targetZ,r);}
  else pedraSom('corrompido-prepara',{x,z});
  let marca=null;
  telegraph(targetX,targetZ,r,pedraVaria(.9,1.25),orange,t=>{
    if(jump)e.mesh.children[0].position.y=.88;
    if(!finish())return;
    if(jump){e.pos.x=t.x;e.pos.z=t.z;collide(e.pos,e.r);}
    // Cada necromante ergue até quatro servos. Depois disso a magia só fere, para a luta ter fim.
    if(mage&&(e.servos||0)<4&&enemies.filter(o=>!o.dead).length<5){e.servos=(e.servos||0)+1;spawnEnemy('osso',t.x,t.z);}
    if(jump)lacaioImpacto(t.x,t.z,r);
    else lacaioInvoca(t.x,t.z,r);
    eachPlayer(q=>{if(d2(q.pos,t)<r*r)hurtPlayer(e.T.dmg,e);});
    if(jump)shake(.21);
    e.mesh.children[0].position.y=.88;
  },k=>{
    // Até sair do chão o corrompido ainda escolhe onde cair.
    if(jump&&marca&&k<=.58&&!pedraNivel().marca&&!p.dead){
      const q=pedraPreve(p,(1-k)*marca.dur),l=Math.hypot(q.x-x,q.z-z)||1,vai=Math.min(l,7.5);
      marca.x=targetX=x+(q.x-x)/l*vai;marca.z=targetZ=z+(q.z-z)/l*vai;if(!e.dead&&!(e.st.stun>0))e.face=Math.atan2(q.x-x,q.z-z);
    }
    if(jump&&!e.dead&&!(e.st.stun>0)&&k>.58){
      const f=(k-.58)/.42;
      e.pos.x=x+(targetX-x)*f;e.pos.z=z+(targetZ-z)*f;
      e.mesh.children[0].position.y=.88+Math.sin(f*Math.PI)*1.15;
    }
  });
  marca=teles.at(-1);
}

/* ---------- gigantes: Executor e Carcereiro ---------- */
// Uma ação é uma lista de etapas. Cada etapa mostra o aviso, causa dano uma vez na mesma área e passa adiante.
// O relógio vive em pedraFx, então o aviso some com a morte, a troca de sala ou a interrupção.
const GIG_COR=0xff8824;
function giganteAcao(e,nome,etapas,{recupera=1,folga=.5,face=e.face,firme=false,...extra}={}){
  const a={nome,etapas,i:0,etapa:etapas[0],t:0,pos:0,desde:0,bateu:false,face,firme,recupera,folga,vida:e.hp,feitos:0,...extra};
  giganteEngana(e,a);
  e.acao=a;e.prep=false;e.face=face;
  pedraFx({x:0,z:0},999,(g,k,dt)=>giganteTick(e,a,g,dt));
  return a;
}
function giganteFim(e,espera){e.acao=null;e.prep=false;e.rush=null;e.alto=0;e.atk=espera;}
function giganteMostra(e,a,g){
  const et=a.etapa;a.marca=new THREE.Group();g.add(a.marca);
  a.marca.position.set(et.x??e.pos.x,.075,et.z??e.pos.z);
  if(!et.areas?.length||!pedraMarca())return;
  const base=et.areas[0];
  a.mat=fadeMat(GIG_COR,.4);a.mat.map=base.lane?warningMap('trail'):warningMap('radial',base.inner/base.outer,base.width);
  a.cheio=fadeMat(0xff5a14,.16);a.enche=[];
  for(const area of et.areas){
    const borda=techniqueMarker(area,a.mat);borda.position.x+=area.dx||0;borda.position.z+=area.dz||0;a.marca.add(borda);
    if(area.lane)for(const [x,z,w,l] of [[-area.width/2,0,.07,area.length],[area.width/2,0,.07,area.length],[0,area.length/2,area.width,.09],[0,-area.length/2,area.width,.05]]){
      const c=Math.cos(area.angle),s=Math.sin(area.angle),m=new THREE.Mesh(flatPlane(),a.linha??=fadeMat(0xffa23c,.8));
      m.scale.set(w,1,l);m.rotation.y=area.angle;m.position.set((area.dx||0)+x*c+z*s,.006,(area.dz||0)+z*c-x*s);a.marca.add(m);
    }
    // O preenchimento cresce até a borda no instante do dano.
    const m=techniqueMarker(area,a.cheio);m.position.y=-.012;a.marca.add(m);a.enche.push([m,area]);
  }
}
function giganteApaga(a){a.marca?.removeFromParent();a.mat?.dispose();a.cheio?.dispose();a.linha?.dispose();a.marca=a.mat=a.cheio=a.linha=null;}
function giganteTick(e,a,g,dt){
  if(e.dead||e.acao!==a||!enemies.includes(e)){giganteApaga(a);return true;}
  if(e.st.stun>0&&!a.firme&&!(e.alto>0)){giganteApaga(a);giganteFim(e,.7);return true;}
  const et=a.etapa;
  // O preparo tem um mínimo por dificuldade, para sempre dar tempo de ler o gesto.
  dt*=(e.st.chill>0?.5:1)*(a.bateu?tempoNow():Math.min(tempoNow(),et.aviso/pedraNivel().aviso));
  if(!a.marca)giganteMostra(e,a,g);
  if(!a.bateu){
    // A corrida do Carcereiro e os saltos já em voo não mudam de ideia.
    const virada=giganteMira(e,a);
    if(virada)return true;
    // Golpe retido: a pose fica armada e solta depois, com a mesma sobra de reação.
    if(a.segura>0&&a.t>=et.aviso-.4){
      if(a.finta){giganteApaga(a);giganteFinta(e,a);return true;}
      a.segura-=dt;return false;
    }
    pedraSegueAcao(e,a,dt);
    a.t+=dt;const k=Math.min(1,a.t/et.aviso);
    if(a.desde>0)a.desde+=dt;
    e.prep=!!et.areas?.length&&et.aviso-a.t<.3;
    if(a.mat){
      a.mat.opacity=.42+.3*k*k;a.cheio.opacity=.1+.2*k;
      for(const [m,area] of a.enche){
        if(area.lane){m.scale.z=Math.max(.01,area.length*k);const r=(k-1)*area.length/2;
          m.position.x=(area.dx||0)+Math.sin(area.angle)*r;m.position.z=(area.dz||0)+Math.cos(area.angle)*r;}
        else if(!area.inner)m.scale.setScalar(Math.max(.01,k));
      }
    }
    et.antes?.(k,dt,a);
    if(e.acao!==a||a.t<et.aviso)return false;
    a.bateu=true;a.pos=0;a.desde||=1e-6;e.prep=false;
    const x=et.x??e.pos.x,z=et.z??e.pos.z;
    if(et.areas?.length)eachPlayer(pl=>{
      if(et.areas.some(q=>techniqueContains(q,pl.pos.x-x-(q.dx||0),pl.pos.z-z-(q.dz||0)))&&techniqueVisible(e.pos.x,e.pos.z,pl.pos.x,pl.pos.z))
        hurtPlayer(Math.round(e.T.dmg*(et.forca??1)),e);
    });
    et.bate?.(a,x,z);
    if(e.acao!==a){giganteApaga(a);return true;}
    if(a.mat){a.mat.color.set(0xffd9a0);a.cheio.color.set(0xffc060);}
    return false;
  }
  a.pos+=dt;a.desde+=dt;
  if(a.mat){const o=Math.max(0,1-a.pos/.16);a.mat.opacity=.7*o;a.cheio.opacity=.3*o;if(a.linha)a.linha.opacity=.8*o;if(!o)giganteApaga(a),a.marca=new THREE.Group();}
  if(et.durante&&et.durante(dt,a)!==true)return false;
  if(a.i<a.etapas.length-1){
    if(a.pos<(et.pausa??0))return false;
    giganteApaga(a);a.etapa=a.etapas[++a.i];a.t=0;a.bateu=false;
    // Sem marca no chão, o golpe seguinte da sequência também avisa com som próprio.
    if(emTeste&&a.etapa.som)pedraSom(a.etapa.som[0],{x:e.pos.x,z:e.pos.z,...a.etapa.som[1]});
    return false;
  }
  // Quem se acomoda nas costas encurta a pausa. A sequência emenda sem folga e cobra descanso no fim.
  if(a.pos<a.recupera*(a.emenda?.42:e.nasCostas>pedraNivel().costas?.55:1))return false;
  giganteApaga(a);giganteFim(e,a.emenda?.04:a.folga);return true;
}
// Atordoar interrompe o preparo, mas o chefe se firma depois e não fica preso.
function giganteFirme(e){
  if(e.st.stun<=0){if(e.tonto){e.tonto=false;e.firme=S.time+4.5;}return;}
  if(S.time<(e.firme||0)){e.st.stun=0;return;}
  e.tonto=true;e.st.stun=Math.min(e.st.stun,.85);
}
const giganteFrente=(e,face,r)=>[e.pos.x+Math.sin(face)*r,e.pos.z+Math.cos(face)*r];
const giganteFaixa=(face,ini,fim,width)=>({lane:true,side:0,width,length:fim-ini,angle:face,meio:(ini+fim)/2});
// Faixa livre à frente, sem atravessar parede ou pilar.
function giganteLivre(x,z,ux,uz,max,r){let d=0;while(d<max&&!blocked(x+ux*(d+.3),z+uz*(d+.3),r))d+=.3;return Math.max(.6,d);}
// Pedras, faíscas e chão trincado no ponto do contato.
function giganteImpacto(x,z,raio,{pedras=10,face=0,abre=TAU,cor=0xff8a2a,forca=.3}={}){
  const m=fadeMat(cor,.95);m.blending=THREE.AdditiveBlending;
  const escuro=fadeMat(0x0b070c,.6),n=X.low?Math.ceil(pedras/2):pedras;
  const racha=G('gig-racha'+(abre>=TAU?'':'-leque'),()=>{
    const pts=[],q=abre>=TAU?11:7;
    for(let i=0;i<q;i++){
      let a=abre>=TAU?i*TAU/q:(i/(q-1)-.5)*1.5,r=.08;const total=.62+.38*Math.abs(Math.sin(i*2.7));
      for(let j=0;j<4;j++){
        const b=a+.34*Math.sin(i*5.1+j*2.3),r2=r+total/4,w=.028*(1-j/4.6),w2=.028*(1-(j+1)/4.6);
        const p=(R,A,o)=>[Math.sin(A)*R+Math.cos(A)*o,0,Math.cos(A)*R-Math.sin(A)*o];
        const A1=p(r,a,-w),B1=p(r,a,w),A2=p(r2,b,-w2),B2=p(r2,b,w2);
        pts.push(...A1,...B1,...A2,...B1,...B2,...A2);
        if(j){const s=j%2?1:-1,f=p(r2+.17,b+s*(.3+.1*j),0);pts.push(...A2,...B2,...f);}
        a=b;r=r2;
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.computeVertexNormals();return g;
  });
  const mat=std(0x7a6250,{flatShading:true}),rocha=new THREE.InstancedMesh(G('gig-lasca',()=>new THREE.DodecahedronGeometry(1)),mat,n);
  rocha.castShadow=true;rocha.frustumCulled=false;
  const voo=Array.from({length:n},()=>{const a=face+(Math.random()-.5)*abre,r=raio*(.25+.65*Math.random()),s=.07+.12*Math.random();
    return {x:Math.sin(a)*r,z:Math.cos(a)*r,vx:Math.sin(a)*rand(.6,2.4),vz:Math.cos(a)*rand(.6,2.4),vy:rand(2.6,6),s,g:Math.random()*6};});
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),U=new THREE.Vector3();
  const g=pedraFx({x,z},1.5,(o,k)=>{
    const t=k*1.5;m.opacity=.95*Math.max(0,1-t/1.2);escuro.opacity=.6*Math.min(1,(1-k)*2.2);
    voo.forEach((v,i)=>{
      const y=Math.max(v.s*.45,v.vy*t-8*t*t),ta=Math.min(t,v.vy/8);
      rocha.setMatrixAt(i,M.compose(V.set(v.x+v.vx*ta,y,v.z+v.vz*ta),Q.setFromEuler(E.set(v.g+ta*7,v.g*2,ta*5)),U.setScalar(v.s*Math.min(1,(1-k)*4))));
    });
    rocha.instanceMatrix.needsUpdate=true;
    if(k>=1)rocha.dispose();
  });
  m.side=escuro.side=THREE.DoubleSide;
  for(const [mt,y,s] of [[escuro,.055,1.03],[m,.065,1]]){const c=new THREE.Mesh(racha,mt);c.position.y=y;c.scale.setScalar(raio*s);c.rotation.y=face;g.add(c);}
  g.add(rocha);
  emit(x,.35,z,0xffa53c,Math.round(16+raio*5),{speed:3+raio,up:5.5,life:.5,size:.42,grav:-9,spread:.6});
  emit(x,.2,z,0x8b8194,12,{speed:2.6,up:.9,life:.65,size:1,spread:raio*.8,grav:0});
  flashAt(x,z,cor,48);shake(forca);
}
// Rastro do gume, das chaves ou da bola, dentro do setor avisado.
function giganteRastro(e,area,lado,dur=.24){
  const arco=Math.min(1.15,area.width*.45),larg=Math.min(1.1,area.outer*.24);
  const g=pedraFx(e.pos,dur,(o,k)=>{
    const vai=1-(1-k)**2;o.rotation.y=area.angle+lado*(vai-.5)*(area.width-arco);
    for(const c of o.children)c.material.opacity=c.userData.o*Math.sin(Math.PI*Math.min(1,.18+k*.82));
  });
  g.position.y=.8;
  for(const [r,w,c,o] of [[area.outer,larg,0xff7a22,.5],[area.outer-.04,.12,0xffe0a8,.95],[area.outer-larg*.8,.07,0xffa84a,.55]])arcRibbon(g,r,w,arco,c,o).userData.o=o;
}
// Trajeto da bola do mangual, em metros a partir do chefe. O contato coincide com o fim do aviso.
function giganteBola(e){
  const a=e.acao;if(!a||a.nome==='celas')return null;
  const et=a.etapa,tc=a.bateu?a.pos:a.t-et.aviso;
  const pol=(phi,R,y,k=1)=>({x:Math.sin(a.face+phi)*R,y,z:Math.cos(a.face+phi)*R,k});
  if(a.nome==='martelo'){
    const R=et.fim-.75;
    if(tc<-.36)return pol(Math.PI-.35+11*(-.36-tc+Math.max(0,a.segura||0)),1.5+.4*Math.sin(tc*9),4.5,Math.min(.5,.08+a.t*.8));
    if(tc<0){const k=(tc+.36)/.36,f=k*k;return pol(k<.12?Math.PI-.35:0,Math.abs(-1.5+(R+1.5)*f),4.5+2.6*Math.sin(k*Math.PI*.9)*(1-k)-4.02*k**3,.8);}
    if(tc<.5)return pol(0,R,.45);
    if(tc<1.15){const k=(tc-.5)/.65;return pol(0,R+(2.3-R)*k*k*(3-2*k),.5);}
    return null;
  }
  if(a.nome!=='varredura'&&a.nome!=='vaivem')return null;
  const ar=et.areas[0],lado=a.nome==='vaivem'&&a.i%2?-a.lado:a.lado,ini=ar.angle-a.face-lado*(ar.width/2-.12),fim=ar.angle-a.face+lado*(ar.width/2-.12),R=ar.outer-.45;
  if(a.nome==='vaivem'&&a.i){
    if(tc<-.12)return pol(ini,R*.82,1.3+1.5*Math.sin(clamp(a.t/(et.aviso-.12),0,1)*Math.PI),.3);
  }else if(tc<-.34)return pol(ini-lado*13*(-.34-tc+Math.max(0,a.segura||0)),1.3+.9*a.t,4.6-.5*a.t,Math.min(.5,.08+a.t*.9));
  else if(tc<-.12){const k=(tc+.34)/.22;return pol(ini,2.1+(R-2.1)*k,4.1-3.35*k*k,.7);}
  if(tc<.13){const k=(tc+.12)/.25;return pol(ini+(fim-ini)*k,R,.75);}
  return null;
}
// Imprevisibilidade dos chefes. Nada aqui muda a área nem o dano: muda quando e para onde o golpe sai.
const GIG_MIRA=new Set(['esmagar','ceifa','racha','varredura','vaivem','martelo','reves','leque','soco']);
const GIG_FIRMES=new Set(['cansaco','celas','ruptura','chamada']);
function giganteEngana(e,a){
  const n=pedraNivel();
  if(GIG_FIRMES.has(a.nome)||e.refaz)return;
  if(Math.random()<.45&&GIG_MIRA.has(a.nome))a.segura=n.segura*rand(.45,1.15);
  // Nunca duas fintas seguidas: a segunda ameaça é sempre real.
  if(a.segura>0&&!e.fingiu&&!e.emendas&&Math.random()<n.finta/.45){a.finta=true;a.segura=Math.max(a.segura,.01);}
  e.fingiu=!!a.finta;
  const max=e.type==='carrasco'?2:e.phase===1?2:3;
  a.emenda=!a.finta&&(e.emendas||0)<max-1&&Math.random()<n.cadeia;
  e.emendas=a.emenda?(e.emendas||0)+1:0;
  if(!a.emenda&&!a.finta)a.recupera*=1.12;
}
// Refaz o golpe na direção nova enquanto ainda está armando. Depois do ponto de compromisso a direção não muda mais.
function giganteMira(e,a){
  const n=pedraNivel(),et=a.etapa,p=P;
  if(!n.mira||a.i||!GIG_MIRA.has(a.nome)||p.dead)return false;
  // Quem segura o golpe no alto ajusta a direção uma última vez antes de soltar.
  const solta=a.segura>0&&a.segura<.1&&!a.finta&&a.t>=et.aviso-.4;
  if((a.miras||0)>(solta?2:1)||!solta&&a.t<et.aviso*(a.miras?n.mira:n.mira*.5))return false;
  a.miras=solta?3:(a.miras||0)+1;
  const q=pedraPreve(p,(et.aviso-a.t+(solta?0:Math.max(0,a.segura||0)))/tempoNow()),dx=q.x-e.pos.x,dz=q.z-e.pos.z,falta=Math.atan2(Math.sin(Math.atan2(dx,dz)-a.face),Math.cos(Math.atan2(dx,dz)-a.face));
  if(Math.abs(falta)<.12)return false;
  const {t,segura,finta,emenda,recupera,lado,miras,vida,ritmo}=a,h=Math.hypot(dx,dz)||1;
  giganteApaga(a);e.face=a.face+clamp(falta,-1.3,1.3);e.refaz=true;
  // Os golpes laterais alternam de lado a cada chamada. Repor o lado mantém a mesma pose.
  if(lado)e.lado=-lado;
  const rachou=e.rachou;
  GIGANTE_GOLPES[a.nome](e,{dist:h,ux:dx/h,uz:dz/h});
  e.refaz=false;e.rachou=rachou;
  if(ritmo)giganteApressa(e.acao,ritmo);
  Object.assign(e.acao,{t,segura,finta,emenda,recupera,miras,vida});
  return true;
}
function giganteApressa(a,ritmo){a.ritmo=ritmo;for(const et of a.etapas)et.aviso=Math.max(.5,et.aviso*ritmo);}
// A finta larga o golpe no alto e parte para outro, mais curto.
function giganteFinta(e,a){
  giganteFim(e,0);e.finta=a.nome;e.atk=.12;
  pedraSom('aviso-leve',{x:e.pos.x,z:e.pos.z,tom:.8});
}
function giganteCostas(e,dt,c){
  const giro=Math.atan2(c.ux,c.uz)-(e.acao?e.acao.face:e.mesh.rotation.y),atras=Math.abs(Math.atan2(Math.sin(giro),Math.cos(giro)))>1.75&&c.dist<4.2;
  e.virada=Math.max(0,(e.virada||0)-dt);
  e.nasCostas=atras?(e.nasCostas||0)+dt:Math.max(0,(e.nasCostas||0)-dt*.8);
}
// Golpe de virada: o corpo gira já batendo, sem esperar alinhar.
function giganteResponde(e,c){
  if(!(e.nasCostas>pedraNivel().costas)||e.virada>0||c.dist>4||e.st.stun>0||e.avanco>0)return false;
  if(e.type==='chaves'&&e.phase===3&&e.golpes>=5)return false;
  // Intervalo entre viradas: a resposta castiga quem se acomoda, sem virar o único golpe do chefe.
  e.nasCostas=0;e.virada=rand(4,7);
  const nome=e.type==='carrasco'?'ceifa':['varredura','reves','soco'][e.phase-1];
  e.emendas=9;GIGANTE_GOLPES[nome](e,c);e.emendas=0;
  const a=e.acao;a.segura=0;a.finta=a.emenda=false;a.miras=9;giganteApressa(a,.68);
  (e.hist||(e.hist=[])).unshift(nome);e.golpes=(e.golpes||0)+1;
  return true;
}
// Ao corrigir a mira o golpe é refeito em silêncio: o som de aviso já tocou.
const giganteSom=(e,nome,op)=>{if(!e.refaz)pedraSom(nome,op);};
const GIGANTE_GOLPES={
  /* Executor */
  esmagar(e,c){
    const face=e.face,area=attackSector(0,3.4,face,1.86);
    giganteAcao(e,'esmagar',[{aviso:.92,areas:[area],bate(){
      const [x,z]=giganteFrente(e,face,2.5);giganteImpacto(x,z,1.35,{pedras:11,face,forca:.34});pedraSom('machado-impacto',{x,z});
    }}],{recupera:1.15,folga:.35});
    giganteSom(e,'aviso-pesado',{x:e.pos.x,z:e.pos.z});
  },
  ceifa(e,c){
    const face=e.face,area=attackSector(0,3.05,face,4.1);
    giganteAcao(e,'ceifa',[{aviso:.98,forca:.8,areas:[area],bate(){
      giganteRastro(e,area,1);pedraSom('corte-pesado',{x:e.pos.x,z:e.pos.z,tom:.7});shake(.16);
    }}],{recupera:.95,folga:.4});
    giganteSom(e,'aviso-leve',{x:e.pos.x,z:e.pos.z,tom:.7});
  },
  racha(e,c){
    const face=e.face,[ux,uz]=[Math.sin(face),Math.cos(face)],fim=giganteLivre(e.pos.x,e.pos.z,ux,uz,7.6,.05),f=giganteFaixa(face,.6,fim,1.5);
    const [x,z]=giganteFrente(e,face,f.meio);
    giganteAcao(e,'racha',[{aviso:1.08,forca:.9,x,z,areas:[f],bate(){
      const [ix,iz]=giganteFrente(e,face,2.5);giganteImpacto(ix,iz,.75,{pedras:5,face,forca:.34});pedraSom('machado-impacto',{x:ix,z:iz});
      const de={pos:{x:e.pos.x,z:e.pos.z}};let d=2.6;pedraFx(e.pos,.34,(g,k)=>{while(d<Math.min(fim,2.6+(fim-2.6)*k*1.1)){
        const [px,pz]=giganteFrente(de,face,d);giganteEspinho(px,pz,face,.55+.35*Math.sin(d*3)**2);d+=.62;}});
    }}],{recupera:1.35,folga:.4});
    e.rachou=S.time;pedraSom('aviso-pesado',{x:e.pos.x,z:e.pos.z,tom:.85});
  },
  /* Carcereiro I */
  varredura(e){
    const face=e.face,lado=e.lado=-(e.lado||-1),area=attackSector(0,5.6,face,2.7);
    giganteAcao(e,'varredura',[{aviso:1.05,areas:[area],bate(){
      giganteRastro(e,area,lado);pedraSom('corrente-impacto',{x:e.pos.x,z:e.pos.z});shake(.24);
    }}],{lado,recupera:1.05,folga:.45});
    giganteSom(e,'corrente-gira',{x:e.pos.x,z:e.pos.z});
  },
  vaivem(e){
    // A ida cobre a frente e um lado, a volta cobre o outro: quem passa para o lado já varrido fica seguro.
    const face=e.face,lado=e.lado=-(e.lado||-1),A=attackSector(0,5.6,face-lado*.55,1.9),B=attackSector(0,5.6,face+lado*.95,1.1);
    const bate=(s,ar)=>()=>{giganteRastro(e,ar,s);pedraSom('corrente-impacto',{x:e.pos.x,z:e.pos.z,tom:s*lado>0?1:1.15});shake(.2);};
    giganteAcao(e,'vaivem',[{aviso:1.0,forca:.8,areas:[A],bate:bate(lado,A)},{aviso:.72,forca:.8,areas:[B],som:['corrente-gira',{tom:1.35,vol:.8}],bate:bate(-lado,B)}],{lado,recupera:1.2,folga:.5});
    giganteSom(e,'corrente-gira',{x:e.pos.x,z:e.pos.z,tom:1.15});
  },
  martelo(e,c){
    const face=e.face,fim=giganteLivre(e.pos.x,e.pos.z,Math.sin(face),Math.cos(face),9,.3)+.3,f=giganteFaixa(face,.8,fim,2);
    const [x,z]=giganteFrente(e,face,f.meio);
    giganteAcao(e,'martelo',[{aviso:1.15,x,z,fim,areas:[f],bate(){
      const [ix,iz]=giganteFrente(e,face,fim-.75);giganteImpacto(ix,iz,1.0,{pedras:12,face,forca:.4});pedraSom('corrente-impacto',{x:ix,z:iz,tom:.7});
      for(let d=2;d<fim-1.2;d+=1.1){const [px,pz]=giganteFrente(e,face,d);emit(px,.15,pz,0xffa04a,3,{speed:1.4,up:2,life:.32,size:.45});}
    }}],{recupera:1.7,folga:.4});
    giganteSom(e,'corrente-gira',{x:e.pos.x,z:e.pos.z,tom:.8});
  },
  /* Carcereiro II */
  reves(e){
    const face=e.face,lado=e.lado=-(e.lado||-1),area=attackSector(0,4.7,face,2.5);
    giganteAcao(e,'reves',[{aviso:.92,forca:.95,areas:[area],bate(){
      giganteRastro(e,area,lado);pedraSom('chaves',{x:e.pos.x,z:e.pos.z});shake(.2);
    }}],{lado,recupera:.95,folga:.45});
    giganteSom(e,'chaves',{x:e.pos.x,z:e.pos.z,vol:.6});
  },
  leque(e){
    // Três chaves, dois corredores seguros entre elas.
    const face=e.face,x=e.pos.x,z=e.pos.z,areas=[-.52,0,.52].map(a=>{
      const f=giganteFaixa(face+a,1.2,8,1.25);return {...f,dx:Math.sin(f.angle)*f.meio,dz:Math.cos(f.angle)*f.meio};});
    giganteAcao(e,'leque',[{aviso:1.12,forca:.9,areas,bate(){
      const [ix,iz]=giganteFrente(e,face,2.4);giganteImpacto(ix,iz,.8,{pedras:5,face,forca:.3});pedraSom('chaves',{x:ix,z:iz,tom:.7});
      for(const f of areas)giganteChave(x,z,f.angle,1.4,8);
    }}],{recupera:1.25,folga:.45});
    giganteSom(e,'chaves',{x,z});
  },
  chamada(e){
    e.chamou=S.time;const inicio=e.hp;
    giganteAcao(e,'chamada',[{aviso:1.3,areas:[],antes(k,dt,a){
      if(k>a.feitos*.22){a.feitos++;pedraSom('chaves',{x:e.pos.x,z:e.pos.z,vol:.7,tom:1+.12*a.feitos});for(const s of [-1,1])ringFx(s*8,-7,GIG_COR,.6+a.feitos*.35,.35);}
      // Contrajogo: ferir o braço erguido quebra a chamada.
      if(inicio-e.hp>=e.maxHp*.04){floatText(e.pos.x,e.T.h+.5,e.pos.z,'Chamada quebrada','#ffe09d','big');pedraSom('grade',{x:e.pos.x,z:e.pos.z,tom:.6});e.recoil=.32;GIGANTE_GOLPES.cansaco(e,1.5);}
    },bate(){if(X.room===9)X.cellTimer=0;pedraSom('grade',{x:0,z:-7});ringFx(e.pos.x,e.pos.z,GIG_COR,3);}}],{recupera:.8,folga:.7});
  },
  investida(e,c){
    const face=e.face,ux=Math.sin(face),uz=Math.cos(face),livre=giganteLivre(e.pos.x,e.pos.z,ux,uz,13,e.r*.8),len=Math.min(livre,c.dist+2.6),parede=livre<c.dist+2.6;
    const f=giganteFaixa(face,0,len+.9,3),[x,z]=giganteFrente(e,face,f.meio);let resta=len,acertou=false,po=0;
    giganteSom(e,'investida-prepara',{x:e.pos.x,z:e.pos.z});
    const a=giganteAcao(e,'investida',[{aviso:.98,x,z,areas:[f],forca:0,bate(a){a.correndo=true;e.rush={dx:ux,dz:uz,left:len};pedraSom('investida',{x:e.pos.x,z:e.pos.z});},
      durante(dt,a){
        if(!a.correndo)return true;
        const passo=Math.min(resta,dt*(resta<1.6?13:23));moveE(e,ux,uz,passo,1,true);collide(e.pos,e.r*.8);resta-=passo;if(e.rush)e.rush.left=resta;
        if((po+=dt)>.05){po=0;emit(e.pos.x,.2,e.pos.z,0x9a8fa0,4,{speed:2,up:1.2,life:.5,size:.8,spread:1.4,grav:0});}
        if(!acertou)eachPlayer(pl=>{if(Math.abs((pl.pos.x-e.pos.x)*ux+(pl.pos.z-e.pos.z)*uz)<1.5&&techniqueContains(f,pl.pos.x-x,pl.pos.z-z)){acertou=true;hurtPlayer(19,e);}});
        if(resta>0)return false;
        a.correndo=false;a.pos=0;e.rush=null;
        // A parada solta o corpo contra o chão. Bater na parede deixa o chefe aberto por mais tempo.
        const [px,pz]=giganteFrente(e,face,1);
        if(parede){giganteImpacto(px,pz,1.3,{pedras:10,forca:.45});a.recupera=2;e.recoil=.32;}else{shake(.26);emit(px,.2,pz,0x9a8fa0,18,{speed:4,up:1.4,life:.6,size:.9,spread:2,grav:0});}
        pedraSom(parede?'queda-metal':'passo-pedra',{x:px,z:pz,tom:.6});return true;
      }}],{recupera:1.05,folga:.4});
    return a;
  },
  /* Carcereiro III */
  ondas(e){
    giganteAcao(e,'ondas',giganteAneis(e,1.0),{recupera:1.15,folga:.35});
    pedraSom('rugido',{x:e.pos.x,z:e.pos.z,vol:.5});
  },
  soco(e){
    const face=e.face,lado=s=>attackSector(0,4.2,face+s*.5,1.55);
    // O punho esquerdo do chefe fica em +x, que gira para o ângulo positivo.
    const bate=s=>()=>{const [x,z]=giganteFrente(e,face+s*.28,2.5);giganteImpacto(x,z,1.2,{pedras:8,face,forca:.32});pedraSom('acerto-metal',{x,z,tom:.5});};
    giganteAcao(e,'soco',[{aviso:.86,forca:.8,areas:[lado(1)],pausa:.05,bate:bate(1)},{aviso:.64,forca:.8,areas:[lado(-1)],som:['aviso-leve',{tom:.8}],bate:bate(-1)}],{recupera:1.0,folga:.35});
    giganteSom(e,'aviso-pesado',{x:e.pos.x,z:e.pos.z});
  },
  salto(e,c){
    // Cai um passo antes do alvo: quem não esquiva é atingido, mas não fica escondido sob o corpo.
    const curto=Math.max(0,c.dist-1.3),alvo={x:e.pos.x+c.ux*curto,z:e.pos.z+c.uz*curto},ini={x:e.pos.x,z:e.pos.z};collide(alvo,e.r);
    const etapas=giganteAneis(e,1.2,alvo);let no=false;
    etapas[0].antes=k=>{
      if(k<.45)return;
      if(!no){no=true;e.acao.firme=true;pedraSom('investida',{x:ini.x,z:ini.z,tom:.7});emit(ini.x,.2,ini.z,0x8b8194,20,{speed:3.5,up:1,life:.6,size:.9,spread:1.6,grav:0});shake(.18);}
      const f=(k-.45)/.55;e.pos.x=ini.x+(alvo.x-ini.x)*f;e.pos.z=ini.z+(alvo.z-ini.z)*f;e.alto=4*3.1*f*(1-f);
    };
    const cai=etapas[0].bate;etapas[0].bate=(...a)=>{e.alto=0;e.pos.x=alvo.x;e.pos.z=alvo.z;cai(...a);};
    giganteAcao(e,'salto',etapas,{recupera:1.2,folga:.4});
    pedraSom('rugido',{x:e.pos.x,z:e.pos.z,vol:.6,tom:1.15});
  },
  cansaco(e,dur=2.5){
    e.golpes=0;giganteAcao(e,'cansaco',[{aviso:dur,areas:[],antes(k,dt,a){
      if(k>.12+a.feitos*.24&&k<.85){a.feitos++;const [x,z]=giganteFrente(e,e.face,1.3);emit(x,1.9,z,0xb9b4c6,5,{speed:.7,up:.8,life:.8,size:.7,grav:.6,spread:.4});}
    }}],{recupera:.05,folga:.35});
  }
};
// Um aviso por anel. O seguinte só acende depois que o anterior bateu, então há por onde entrar.
function giganteAneis(e,primeiro,em=e.pos){
  const x=em.x,z=em.z;
  return [[0,2.45,primeiro],[2.45,4.65,.65],[4.65,7,.65]].map(([a,b,aviso],i)=>({aviso,forca:.84,x,z,areas:[attackSector(a,b,0,TAU)],bate(){
    if(!i)giganteImpacto(x,z,2.3,{pedras:14,forca:.46});else shake(.16);
    giganteOnda(x,z,Math.max(.6,a),b);pedraSom('onda-chao',{x,z,tom:1-.12*i});
  }}));
}
function giganteOnda(x,z,de,ate){
  const g=pedraFx({x,z},.3,(o,k)=>{o.scale.set(de+(ate-de)*k,1,de+(ate-de)*k);o.children.forEach((c,i)=>{c.material.opacity=(i?.9:.55)*(1-k**3);});});
  const crista=(r,h,c)=>{const m=fadeMat(c,.6);m.side=THREE.DoubleSide;m.blending=THREE.AdditiveBlending;
    part(g,G('gig-onda'+r,()=>new THREE.CylinderGeometry(r,r*1.0,1,48,1,true)),m,0,h/2,0).scale.y=h;};
  crista(.96,.55,0xff7a22);crista(1,.22,0xffe0a0);
  for(let i=0;i<26;i++){const a=i*TAU/26,r=(de+ate)/2;emit(x+Math.sin(a)*r,.15,z+Math.cos(a)*r,i%2?0xff9a3a:0x8b8194,1,{speed:1.2,up:3.2,life:.42,size:.6});}
}
// Lasca de pedra que sobe do chão ao longo da fenda.
function giganteEspinho(x,z,face,alt){
  const g=pedraFx({x,z},.75,(o,k)=>{o.scale.y=Math.max(.01,Math.min(1,k*9)*Math.min(1,(1-k)*3.4));brilho.material.opacity=.9*(1-k);});
  g.rotation.y=face+rand(-.3,.3);
  for(const s of [-1,1])part(g,G('gig-espinho',()=>new THREE.ConeGeometry(.24,1,5)),s<0?std(0x5b5468,{flatShading:true}):std(0x6d6478,{flatShading:true}),s*.24,alt*.42,rand(-.12,.12)).scale.setScalar(alt);
  const brilho=part(g,flatPlane(),fadeMat(0xff7a1c,.9),0,.05,0);brilho.scale.set(.5,1,.75);brilho.castShadow=false;brilho.material.blending=THREE.AdditiveBlending;
  emit(x,.2,z,0xffa53c,4,{speed:1.6,up:3.4,life:.4,size:.45,grav:-7});
}
// Chave em brasa que risca o chão pela faixa avisada.
function giganteChave(x,z,face,ini,fim){
  const m=fadeMat(0xffb040,.95);m.blending=THREE.AdditiveBlending;
  const g=pedraFx({x,z},.42,(o,k)=>{const d=ini+(fim-ini-1.5)*(1-(1-Math.min(1,k*1.35))**2);o.position.set(x+Math.sin(face)*d,.42,z+Math.cos(face)*d);m.opacity=.95*Math.min(1,(1-k)*3);});
  g.rotation.y=face;
  const c=part(g,gigGeo('car-chave'),m,0,0,-.2);c.castShadow=false;c.rotation.x=-Math.PI/2;c.rotation.y=0;c.scale.setScalar(3.1);
  for(let d=ini;d<fim;d+=.8)emit(x+Math.sin(face)*d,.15,z+Math.cos(face)*d,0xffa53c,2,{speed:1,up:2.6,life:.4,size:.45});
}
// Peças do próprio modelo que se soltam, caem e ficam no chão por um tempo.
function giganteDestroca(e,nomes){
  const lista=e.mesh.userData.solta(nomes);if(!lista.length)return;
  const mat=prisonFinish(.6),D=6,voo=lista.map(({geo,m})=>{
    const o=new THREE.Mesh(geo,mat),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.decompose(p,q,s);o.castShadow=true;
    o.position.copy(p).sub(new THREE.Vector3(e.pos.x,0,e.pos.z));o.quaternion.copy(q);o.scale.copy(s);
    const l=Math.hypot(o.position.x,o.position.z)||1,f=rand(3.5,6.5),ang=Math.random()*TAU,k=l<.4?1:0;
    return {o,vx:(k?Math.sin(ang):o.position.x/l)*f,vz:(k?Math.cos(ang):o.position.z/l)*f,vy:rand(3,7),eixo:new THREE.Vector3(rand(-1,1),rand(-1,1),rand(-1,1)).normalize(),w:rand(5,10)};
  });
  const giro=new THREE.Quaternion(),g=pedraFx(e.pos,D,(_,k,dt)=>{
    for(const v of voo){
      if(!v.dorme){
        v.vy-=17*dt;v.o.position.x+=v.vx*dt;v.o.position.y+=v.vy*dt;v.o.position.z+=v.vz*dt;
        v.o.quaternion.premultiply(giro.setFromAxisAngle(v.eixo,v.w*dt));
        if(v.o.position.y<.32&&v.vy<0){
          v.o.position.y=.32;v.vy*=-.32;v.vx*=.5;v.vz*=.5;v.w*=.42;
          if(v.vy>.7)pedraSom('queda-metal',{x:e.pos.x+v.o.position.x,z:e.pos.z+v.o.position.z,vol:.4,tom:rand(.8,1.2)});
          if(v.vy<.4){v.dorme=true;}
        }
      }else if(k>.72)v.o.position.y-=dt*.55;
    }
  });
  for(const v of voo)g.add(v.o);
}
function giganteFase(e){
  const x=e.pos.x,z=e.pos.z;e.phase++;e.golpes=0;e.hist=[];e.alto=0;
  if(e.phase===2){
    banner('II · Celas','As chaves giram');X.cellTimer=X.cellTimer===Infinity?Infinity:1e9;e.chamou=S.time;
    giganteAcao(e,'celas',[{aviso:.72,areas:[],antes(k,dt,a){
      if(k<.5||a.quebrou)return;
      giganteDestroca(e,['car-bola']);a.quebrou=true;pedraSom('couraca-quebra',{x,z});shake(.36);flashAt(x,z,GIG_COR,60);
      emit(x,3,z,0xffa53c,34,{speed:5,up:4,life:.6,size:.5,grav:-8,spread:1.4});emit(x,2.6,z,0x6b6878,18,{speed:4,up:3,life:.8,size:.7,grav:-10,spread:1.2});ringFx(x,z,GIG_COR,5);
    },bate(){
      for(const side of [-1,1])spawnEnemy('osso',side*8,-7);
      pedraSom('chaves',{x,z});pedraSom('grade',{x:0,z:-7});
    }}],{firme:true,recupera:.75,folga:.6});
  }else{
    banner('III · Ruptura','A couraça cedeu');X.cellTimer=X.cellTimer===Infinity?Infinity:1e9;
    giganteAcao(e,'ruptura',[{aviso:.95,areas:[],antes(k){
      if(Math.random()<.5)emit(x+rand(-1,1),rand(1,3.4),z+rand(-.8,.8),0xff8a2a,1,{speed:2,up:2,life:.4,size:.4+.5*k});
    },bate(a){
      giganteDestroca(e,['car-couraca-rota','car-elmo','car-ombreira0','car-ombreira1','car-antebraco','car-tabardo','car-argola']);a.quebrou=true;
      pedraSom('couraca-quebra',{x,z,tom:.8});pedraSom('rugido',{x,z});shake(.6);flashAt(x,z,0xff7a22,95);
      giganteImpacto(x,z,2.6,{pedras:14,forca:.5});ringFx(x,z,GIG_COR,6,.6);
      emit(x,2.6,z,0xffa53c,50,{speed:7,up:6,life:.8,size:.6,grav:-8,spread:1.6});
    }}],{firme:true,recupera:1.4,folga:.5});
  }
}
// Cada escolha tem distância útil. Golpes recentes pesam menos e nenhum sai três vezes seguidas.
function giganteOpcoes(e,c){
  const h=e.hist||(e.hist=[]),d=c.dist,vivos=enemies.filter(o=>!o.dead).length,L=[];
  const op=(n,peso,min,max,ok=true)=>{
    if(!ok||d<min||d>max||h[0]===n&&h[1]===n||e.finta===n)return;
    L.push([n,peso*(h[0]===n?.3:h[1]===n?.65:1)]);
  };
  // Marcha acelerada: encurta a distância sem dano e nunca deixa o chefe sem resposta a quem só recua.
  if(d>(e.type==='carrasco'?4:5.4)&&h[0]!=='avanco')L.push(['avanco',h[0]&&h[0]===h[1]?4:1.5]);
  if(e.type==='carrasco'){
    op('esmagar',3,0,3.1);op('ceifa',2.2,0,2.8);op('racha',2.4,2.6,7,S.time-(e.rachou??-9)>3.5);
  }else if(e.phase===1){
    op('varredura',3,0,5.1);op('vaivem',2.6,0,5);op('martelo',3,2.4,8.6);
  }else if(e.phase===2){
    op('reves',3,0,4.3);op('leque',2.8,0,7.4);op('investida',3,4.2,13,techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist));
    op('chamada',3.2,3,99,vivos<4&&S.time-(e.chamou??0)>8&&X.cellTimer!==Infinity);
  }else{
    if(e.golpes>=(e.folego??=pedraNivel().marca?3:3+Math.floor(Math.random()*3))){e.folego=null;return [['cansaco',1]];}
    op('ondas',2.6,0,5.2);op('soco',3,0,3.9);op('salto',3,3.4,11);
  }
  return L;
}
function giganteFoe(e,dt,c){
  const boss=e.type==='chaves',a=e.acao;
  if(boss&&e.phase<3&&e.hp/e.maxHp<(e.phase===1?.68:.32)&&a?.nome!=='celas'){giganteFase(e);return;}
  giganteCostas(e,dt,c);
  if(a){e.face=a.face;return;}
  e.face=Math.atan2(c.ux,c.uz);
  if(giganteResponde(e,c))return;
  if(e.avanco>0){
    e.avanco-=dt*c.slow;
    if(c.dist>(boss?3.2:2.4)){moveE(e,c.ux,c.uz,e.T.speed*2.3*c.slow,dt);return;}
    e.avanco=0;e.atk=Math.max(e.atk,.15);
  }
  e.atk-=dt*c.slow;
  // O corpo precisa estar virado para o alvo antes de fixar a direção do golpe.
  const torto=Math.abs(((e.face-e.mesh.rotation.y+Math.PI*3)%TAU)-Math.PI)>.5;
  const L=e.atk>0||torto?[]:giganteOpcoes(e,c);
  if(!L.length){if(c.dist>(boss?3.3:2.3))moveE(e,c.ux,c.uz,e.T.speed*c.slow,dt);return;}
  let n=Math.random()*L.reduce((s,o)=>s+o[1],0),i=0;while(i<L.length-1&&(n-=L[i][1])>0)i++;
  const nome=L[i][0];e.hist.unshift(nome);e.hist.length=Math.min(e.hist.length,6);
  if(nome==='avanco'){e.avanco=1.5;pedraSom(boss?'rugido':'aviso-pesado',{x:e.pos.x,z:e.pos.z,vol:.4});return;}
  e.finta=null;
  if(nome!=='cansaco')e.golpes=(e.golpes||0)+1;
  if(nome!=='cansaco'&&pedraNivel().antecipa)c=pedraAlvo(e);
  GIGANTE_GOLPES[nome](e,nome==='cansaco'?undefined:c);
}
// O golpe já nasce virado para onde o jogador vai estar.
function pedraAlvo(e){
  const q=pedraPreve(P,.6),dx=q.x-e.pos.x,dz=q.z-e.pos.z,l=Math.hypot(dx,dz)||1;
  e.face=Math.atan2(dx,dz);return {dist:l,ux:dx/l,uz:dz/l};
}
