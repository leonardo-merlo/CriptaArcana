// Comportamento e sons dos esgotos. As etapas de aviso, dano e recuperação usam giganteAcao, de sentinelas.js:
// a marca no chão só aparece no Fácil e a área do dano é sempre a mesma do aviso.
const esgSom=(e,nome,op={})=>pedraSom(nome,{x:e.pos.x,z:e.pos.z,...op});
// Lacaios não fingem nem emendam golpes. O sinal impede que giganteEngana mexa neles.
function esgAcao(e,nome,etapas,op){e.refaz=true;const a=giganteAcao(e,nome,etapas,op);e.refaz=false;return a;}
function esgSalta(e,face,dist,dura,alto){
  const ux=Math.sin(face),uz=Math.cos(face),livre=Math.min(dist,giganteLivre(e.pos.x,e.pos.z,ux,uz,dist,e.r*.7));let foi=0,t=0;
  return dt=>{
    t+=dt;const k=Math.min(1,t/dura),d=livre*(1-(1-k)**2);
    e.pos.x+=ux*(d-foi);e.pos.z+=uz*(d-foi);foi=d;collide(e.pos,e.r*.8);e.alto=alto*4*k*(1-k);
    if(k<1)return false;e.alto=0;return true;
  };
}
function esgFoe(e,dt,c){
  if(e.acao){e.face=e.acao.face;return;}
  e.face=Math.atan2(c.ux,c.uz);e.atk-=dt*c.slow;
  const vel=e.T.speed*c.slow;
  if(e.type==='rato'){
    // Depois da mordida o rato abre distância de lado e volta.
    if(e.foge>0){e.foge-=dt;const s=e.lado||=Math.random()<.5?-1:1,x=-c.ux*.6+c.uz*s,z=-c.uz*.6-c.ux*s,l=Math.hypot(x,z);e.face=Math.atan2(x,z);moveE(e,x/l,z/l,vel*.9,dt);return;}
    if(c.dist>2.9||!techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist)){moveE(e,c.ux,c.uz,vel,dt);return;}
    // No máximo dois ratos armam o bote ao mesmo tempo.
    if(e.atk>0||!pedraVezDeBater(e)||enemies.filter(o=>o.type==='rato'&&o.acao&&!o.acao.bateu).length>pedraNivel().juntos){const s=e.lado||=Math.random()<.5?-1:1;moveE(e,c.uz*s,-c.ux*s,vel*.42,dt);return;}
    const n=pedraNivel(),f=giganteFaixa(e.face,0,3.4,1.05),[x,z]=giganteFrente(e,e.face,1.7);let salta;
    esgSom(e,'rato-guincho');
    esgAcao(e,'esg-bote',[{aviso:.61*pedraVaria(.95,1.3),x,z,areas:[f],bate(a){salta=esgSalta(e,a.face,2.6,.24,.5);esgSom(e,'rato-morde');},durante:d=>salta(d)}],{recupera:.45,folga:rand(.9,1.7)*n.pausa,segue:{meio:1.7,passo:.9}});
    e.lado=-(e.lado||1);e.foge=rand(.5,1)*n.pausa;
  }else if(e.type==='afogado'){
    // Na água ele é quase tão rápido quanto o jogador.
    if(c.dist>2.35){moveE(e,c.ux,c.uz,vel*(e.naAgua?1.75:1),dt);return;}
    if(e.atk>0||!pedraVezDeBater(e))return;
    const area=attackSector(0,2.85,e.face,1.15);let antes;
    esgSom(e,'afogado-geme');
    esgAcao(e,'esg-croque',[{aviso:.82*pedraVaria(.9,1.3),areas:[area],antes(){antes=players.map(p=>p.hp);},bate(a){
      esgSom(e,'machado-impacto',{vol:.45,tom:1.5});const [x,z]=giganteFrente(e,a.face,1.9);emit(x,.2,z,0xbffff0,10,{speed:2,up:2.4,life:.4,size:.35,grav:-8});
      // Quem é fisgado vem junto por um passo.
      players.forEach((p,i)=>{if(p.hp<antes[i]&&!p.dead){const l=Math.hypot(e.pos.x-p.pos.x,e.pos.z-p.pos.z)||1;p.kb.x+=(e.pos.x-p.pos.x)/l*6;p.kb.z+=(e.pos.z-p.pos.z)/l*6;}});
    }}],{recupera:1,folga:rand(.7,1.3)*pedraNivel().pausa,segue:{passo:1.5}});
  }else if(e.type==='escafandro'){
    const ve=techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*c.dist,e.pos.z+c.uz*c.dist);
    if(c.dist<2.3&&e.atk<=.4){
      const area=attackSector(0,2.7,e.face,2.2);
      esgSom(e,'aviso-leve',{tom:.75});
      esgAcao(e,'esg-coronha',[{aviso:.78*pedraVaria(.9,1.25),forca:.8,areas:[area],bate(){giganteRastro(e,area,1);esgSom(e,'corte-pesado',{tom:.8});}}],{recupera:.9,folga:.8*pedraNivel().pausa,segue:{passo:1.2}});return;
    }
    if(c.dist>9||!ve){moveE(e,c.ux,c.uz,vel,dt);return;}
    if(e.atk>0){if(c.dist>6.5)moveE(e,c.ux,c.uz,vel*.6,dt);return;}
    if(pedraVezDeBater(e))esgArpao(e,c);
  }
}
function esgArpao(e,c){
  const x0=e.pos.x,z0=e.pos.z,segue={meio:0};let face,ux,uz,fim,f,antes;
  const aponta=g=>{face=g;ux=Math.sin(g);uz=Math.cos(g);fim=giganteLivre(x0,z0,ux,uz,12,.05);f=giganteFaixa(g,.7,fim,.95);segue.meio=f.meio;return f;};
  aponta(e.face);segue.mede=(g,et)=>{et.areas=[aponta(g)];};
  const [x,z]=giganteFrente(e,face,f.meio);
  esgSom(e,'arpao-arma');
  esgAcao(e,'esg-arpao',[{aviso:1.2*pedraVaria(.92,1.25),x,z,areas:[f],antes(k){
    antes=players.map(p=>p.hp);
    // O brilho corre pelo cano no instante em que a direção já está travada.
    if(k>.7&&Math.random()<.5){const [bx,bz]=giganteFrente({pos:{x:x0,z:z0}},face,1.5);emit(bx,1.5,bz,0xeafff4,1,{speed:.4,up:.3,life:.18,size:.4,grav:0});}
  },bate(){
    e.semArpao=S.time+1.5;esgSom(e,'arpao-solta');shake(.1);
    let preso=null;players.forEach((p,i)=>{if(p.hp<antes[i]&&!p.dead)preso??=p;});
    const alcance=preso?Math.hypot(preso.pos.x-x0,preso.pos.z-z0):fim,vai=.1;let ultimo=alcance;
    const g=pedraFx({x:x0,z:z0},.75,(o,k,dt)=>{
      const t=k*.75;let d=alcance*Math.min(1,t/vai);
      if(t>.24)d=1+(alcance-1)*(1-clamp((t-.24)/.45,0,1)**1.5);
      ponta.position.z=d;corda.position.z=d/2+.3;corda.scale.z=Math.max(.05,d-.6);
      // O arpão recolhe quem foi atingido até perto do escafandrista. Esquivar solta o cabo.
      if(preso&&t>.24&&!preso.dead&&!preso.dash&&!e.dead){const p=ultimo-d;if(p>0&&d>1.9){preso.pos.x-=ux*p;preso.pos.z-=uz*p;collide(preso.pos,preso.r);}}
      if(preso?.dash)preso=null;ultimo=d;
    });
    g.rotation.y=face;g.position.y=1.62;
    const ponta=pedraEsculpida(g,'esg-arpao-voo',pedraBase.peca,ESG_ARPAO);ponta.scale.setScalar(1.25);
    const corda=part(g,G('esg-corda',()=>new THREE.BoxGeometry(.05,.05,1)),pedraFixo('esg-corda',()=>new THREE.MeshBasicMaterial({color:0xc9b483})));corda.castShadow=false;
    if(!preso){const [ix,iz]=giganteFrente({pos:{x:x0,z:z0}},face,fim);emit(ix,1.2,iz,0xffd9a0,10,{speed:3,up:2,life:.3,size:.3});}
  }}],{recupera:1.2,folga:rand(1.4,2.2)*pedraNivel().pausa,segue});
}

/* ---------- Vexa ---------- */
Object.assign(GIGANTE_GOLPES,{
  'vx-mordida'(e){
    const face=e.face,area=attackSector(0,4.3,face,1.35);
    giganteAcao(e,'vx-mordida',[{aviso:.9,forca:.8,areas:[area],bate(){const [x,z]=giganteFrente(e,face,3);esgSom(e,'vexa-morde');shake(.2);emit(x,.8,z,0xfff0dc,12,{speed:3,up:2,life:.3,size:.35});}}],{recupera:.95,folga:.4});
    giganteSom(e,'vexa-rosna',{x:e.pos.x,z:e.pos.z});
  },
  'vx-patada'(e){
    const face=e.face,lado=e.lado=-(e.lado||-1),area=attackSector(0,4.5,face,2.5);
    giganteAcao(e,'vx-patada',[{aviso:1,areas:[area],bate(){
      giganteRastro(e,area,-lado);const [x,z]=giganteFrente(e,face,2.7);giganteImpacto(x,z,1,{pedras:7,face,forca:.26});esgSom(e,'corte-pesado',{tom:.75});
    }}],{lado,recupera:1,folga:.45});
    giganteSom(e,'aviso-pesado',{x:e.pos.x,z:e.pos.z});
  },
  // Resposta a quem fica nas costas: a cauda varre a volta inteira e o focinho é o lado seguro.
  'vx-rabada'(e){
    const face=e.face,lado=e.lado=-(e.lado||-1),area=attackSector(0,5.2,face+Math.PI,4.5);
    giganteAcao(e,'vx-rabada',[{aviso:.95,forca:.85,areas:[area],bate(){
      giganteRastro(e,area,lado,.34);esgSom(e,'corrente-impacto',{tom:.65});esgRespinga(e.pos.x-Math.sin(face)*2.8,e.pos.z-Math.cos(face)*2.8,1.3,false);shake(.2);
    }}],{lado,recupera:1,folga:.45});
    giganteSom(e,'vexa-chicote',{x:e.pos.x,z:e.pos.z});
  },
  'vx-bote'(e,c){
    const curto=Math.max(0,c.dist-1.6),alvo={x:e.pos.x+c.ux*curto,z:e.pos.z+c.uz*curto},ini={x:e.pos.x,z:e.pos.z};collide(alvo,e.r);let no=false;
    giganteAcao(e,'vx-bote',[{aviso:1.25,x:alvo.x,z:alvo.z,areas:[attackSector(0,3.3,0,TAU)],antes(k){
      if(k<.45)return;
      if(!no){no=true;e.acao.firme=true;esgSom(e,'investida',{tom:.8});esgRespinga(ini.x,ini.z,1.4,false);}
      const f=(k-.45)/.55;e.pos.x=ini.x+(alvo.x-ini.x)*f;e.pos.z=ini.z+(alvo.z-ini.z)*f;e.alto=4*2.7*f*(1-f);
    },bate(){e.alto=0;e.pos.x=alvo.x;e.pos.z=alvo.z;giganteImpacto(alvo.x,alvo.z,2.4,{pedras:12,forca:.42});esgRespinga(alvo.x,alvo.z,2.2);esgSom(e,'machado-impacto',{tom:.7});}}],{recupera:1.25,folga:.4});
    esgSom(e,'vexa-rosna',{tom:.8});
  },
  'vx-corrida'(e,c){
    const face=e.face,ux=Math.sin(face),uz=Math.cos(face),livre=giganteLivre(e.pos.x,e.pos.z,ux,uz,14,e.r*.7),len=Math.min(livre,c.dist+3),parede=livre<c.dist+3;
    const f=giganteFaixa(face,0,len+1.2,3.1),[x,z]=giganteFrente(e,face,f.meio),feridos=new Set();let resta=len,po=0;
    const et={aviso:1.05,x,z,areas:[f],
      // A marca já foi desenhada. O dano vem do corpo em movimento, não da faixa inteira de uma vez.
      antes(k){if(k>.9)et.areas=[];},
      bate(a){a.correndo=true;e.rush={dx:ux,dz:uz,left:len};esgSom(e,'investida');},
      durante(dt,a){
        if(!a.correndo)return true;
        const passo=Math.min(resta,dt*(resta<1.8?11:20));moveE(e,ux,uz,passo,1,true);collide(e.pos,e.r*.7);resta-=passo;if(e.rush)e.rush.left=resta;
        if((po+=dt)>.06){po=0;esgRespinga(e.pos.x,e.pos.z,.9,false);}
        eachPlayer(p=>{if(!feridos.has(p)&&d2(p.pos,{x:e.pos.x+ux*.8,z:e.pos.z+uz*.8})<2.1**2&&hurtPlayer(20,e))feridos.add(p);});
        if(resta>0)return false;
        a.correndo=false;a.pos=0;e.rush=null;const [px,pz]=giganteFrente(e,face,2);
        if(parede){giganteImpacto(px,pz,1.5,{pedras:12,forca:.45});a.recupera=2.1;e.recoil=.32;esgSom(e,'queda-pesada');}else shake(.24);
        return true;
      }};
    giganteAcao(e,'vx-corrida',[et],{recupera:1.1,folga:.4});esgSom(e,'vexa-rosna',{tom:1.15});
  },
  // Ferir a chefe enquanto ela chama interrompe a ninhada.
  'vx-chamado'(e){
    e.chamou=S.time;const inicio=e.hp;
    giganteAcao(e,'vx-chamado',[{aviso:1.4,areas:[],antes(k,dt,a){
      if(k>a.feitos*.3){a.feitos++;for(const s of [-1,1])esgRespinga(s*ESG_BOCA.x,ESG_BOCA.z-.3,.8+.3*a.feitos,false);}
      if(inicio-e.hp>=e.maxHp*.045){floatText(e.pos.x,e.T.h+.5,e.pos.z,'Chamado quebrado','#ffe09d','big');e.recoil=.32;GIGANTE_GOLPES.cansaco(e,1.5);}
    },bate(){for(const s of [-1,1]){spawnEnemy('rato',s*ESG_BOCA.x,ESG_BOCA.z);esgRespinga(s*ESG_BOCA.x,ESG_BOCA.z-.2,1.6);}}}],{recupera:.7,folga:.7});
    esgSom(e,'vexa-chama');
  },
  // Some num canal e volta pelo canal mais próximo do jogador. As bolhas dizem qual.
  'vx-mergulho'(e,c){
    const longos=ESG_CANAIS.filter(([a,b,c,d])=>Math.max(c-a,d-b)>4),meio=([a,b,x,z],px,pz)=>x-a>z-b?{x:clamp(px,a+1.6,x-1.6),z:(b+z)/2}:{x:(a+x)/2,z:clamp(pz,b+1.6,z-1.6)};
    const perto=(x,z)=>longos.map(q=>meio(q,x,z)).sort((a,b)=>d2(a,{x,z})-d2(b,{x,z}))[0];
    const ini={x:e.pos.x,z:e.pos.z},entra=perto(ini.x,ini.z);let no=false,r0=e.r;
    const volta={aviso:1.55,forca:1,areas:[attackSector(0,3.6,0,TAU)],antes(k,dt){
      if(Math.random()<dt*(26+70*k))emit(volta.x+rand(-1.5,1.5)*(1.1-k*.4),.1,volta.z+rand(-.8,.8),0xe2fff6,1,{speed:.5,up:1.6+2.6*k,life:.5,size:.4+.4*k,grav:-5});
      if(k>.62&&!volta.avisou){volta.avisou=true;pedraSom('mare-sobe',{x:volta.x,z:volta.z,vol:.8,tom:1.7});esgRespinga(volta.x,volta.z,1.8,false);}
    },bate(){
      e.sob=false;e.r=r0;e.inv=0;e.alto=0;e.afunda=.3;esgRespinga(volta.x,volta.z,3);giganteOnda(volta.x,volta.z,.8,3.6);
      esgSom(e,'vexa-rugido',{tom:1.1});shake(.45);
    }};
    e.mergulhou=S.time;
    giganteAcao(e,'vx-mergulho',[{aviso:1.1,areas:[],antes(k){
      if(k<.45)return;
      if(!no){no=true;esgSom(e,'investida',{tom:.9});}
      const f=(k-.45)/.55;e.pos.x=ini.x+(entra.x-ini.x)*f;e.pos.z=ini.z+(entra.z-ini.z)*f;e.alto=4*2.2*f*(1-f)-.9*f;
    },bate(){
      esgRespinga(entra.x,entra.z,2.6);e.alto=0;e.sob=true;e.r=.05;e.inv=9;e.mesh.visible=false;
      const p=(P&&!P.dead?P:players[0]).pos,q=perto(p.x,p.z);volta.x=q.x;volta.z=q.z;e.pos.x=q.x;e.pos.z=q.z;e.bom=null;
      pedraSom('bolhas',{x:q.x,z:q.z});
    }},volta],{firme:true,recupera:1.3,folga:.4});
  },
  'vx-enchente'(e){
    e.phase=2;e.golpes=0;e.hist=[];banner('II · Enchente','A maré obedece à Mãe dos Ratos');
    giganteAcao(e,'vx-enchente',[{aviso:1.3,areas:[],antes(k){if(Math.random()<.4)emit(e.pos.x+rand(-1.4,1.4),rand(.4,2),e.pos.z+rand(-1,1),0xbffff0,1,{speed:2,up:3,life:.5,size:.4});},
      bate(){esgMare.fase='cheia';esgMare.t=ESG_MARE.cheia;pedraSom('mare-sobe',{x:0,z:-8});ringFx(e.pos.x,e.pos.z,0x7dffd0,6,.6);for(const s of [-1,1]){spawnEnemy('rato',s*ESG_BOCA.x,ESG_BOCA.z);esgRespinga(s*ESG_BOCA.x,ESG_BOCA.z-.2,1.8,false);}}}],{firme:true,recupera:.7,folga:.5});
    e.chamou=S.time;esgSom(e,'vexa-rugido');shake(.4);
  }
});
for(const n of ['vx-mordida','vx-patada'])GIG_MIRA.add(n);
for(const n of ['vx-enchente','vx-chamado','vx-mergulho'])GIG_FIRMES.add(n);
function vexaOpcoes(e,c){
  const h=e.hist||=[],d=c.dist,vivos=enemies.filter(o=>!o.dead).length,dois=e.phase>1,L=[];
  const op=(n,peso,min,max,ok=true)=>{if(ok&&d>=min&&d<=max&&!(h[0]===n&&h[1]===n)&&e.finta!==n)L.push([n,peso*(h[0]===n?.3:h[1]===n?.65:1)]);};
  if(e.golpes>=(e.folego??=pedraNivel().marca?4:4+Math.floor(Math.random()*3))){e.folego=null;return [['cansaco',1]];}
  op('vx-mordida',3,0,4);op('vx-patada',2.8,0,4.2);op('vx-bote',2.6,3.6,10);
  op('vx-corrida',2.6,4.5,14,techniqueVisible(e.pos.x,e.pos.z,e.pos.x+c.ux*d,e.pos.z+c.uz*d));
  op('vx-chamado',dois?2:2.6,3,99,vivos<3&&S.time-(e.chamou??0)>13);
  op('vx-mergulho',3,2.5,99,dois&&S.time-(e.mergulhou??-9)>9);
  return L;
}
function vexaFoe(e,dt,c){
  const a=e.acao;
  if(e.phase===1&&e.hp<e.maxHp*.52&&!(e.alto>0)&&!a?.correndo){GIGANTE_GOLPES['vx-enchente'](e);return;}
  if(!e.sob)giganteCostas(e,dt,c);
  if(a){e.face=a.face;if(a.nome==='vx-mergulho'&&a.i&&a.bateu)e.face=a.face=Math.atan2(c.ux,c.uz);return;}
  e.face=Math.atan2(c.ux,c.uz);
  if(e.nasCostas>pedraNivel().costas&&!(e.virada>0)&&c.dist<4.8&&e.st.stun<=0){
    e.nasCostas=0;e.virada=rand(4,7);e.face=e.mesh.rotation.y;e.emendas=9;GIGANTE_GOLPES['vx-rabada'](e);e.emendas=0;
    const r=e.acao;r.segura=0;r.finta=r.emenda=false;giganteApressa(r,.75);e.golpes=(e.golpes||0)+1;return;
  }
  e.atk-=dt*c.slow;
  const torto=Math.abs(((e.face-e.mesh.rotation.y+Math.PI*3)%TAU)-Math.PI)>.5,L=e.atk>0||torto?[]:vexaOpcoes(e,c);
  if(!L.length){if(c.dist>3.4)moveE(e,c.ux,c.uz,e.T.speed*c.slow,dt);return;}
  let n=Math.random()*L.reduce((s,o)=>s+o[1],0),i=0;while(i<L.length-1&&(n-=L[i][1])>0)i++;
  const nome=L[i][0];e.hist.unshift(nome);e.hist.length=Math.min(e.hist.length,6);e.finta=null;
  if(nome!=='cansaco')e.golpes=(e.golpes||0)+1;
  if(nome!=='cansaco'&&pedraNivel().antecipa)c=pedraAlvo(e);
  GIGANTE_GOLPES[nome](e,nome==='cansaco'?undefined:c);
}

/* ---------- sons ---------- */
Object.assign(pedraReceitas,{
  'agua-passo':[.2,.3,{v:4,pri:0,min:.12,eco:.3},k=>{k.rui(.09,.7,{de:900,ate:2600,q:1.2,at:.02});k.rui(.12,.4,{de:2400,ate:700,q:1,em:.05,at:.02});}],
  'agua-salto':[.7,.8,{v:3,pri:2,min:.05,eco:.4},k=>{k.baque(120,.16,.7,{ate:50});k.rui(.34,.9,{de:700,ate:2800,q:.7,at:.03});k.rui(.45,.45,{de:3600,ate:900,q:.8,em:.1,at:.06});k.graos(6,.4,em=>k.ton(500+700*k.sorte(),.05,.16,{ate:1300,em:.15+em}));}],
  'mare-sobe':[2.4,.75,{v:1,pri:4,min:1,eco:.5},k=>{k.rui(2.2,.9,{de:140,ate:700,filtro:'lowpass',at:1.1});k.rui(2,.35,{de:900,ate:2600,q:.7,at:1.3,em:.2});k.ton(58,2.2,.6,{ate:92,at:.8});}],
  'bolhas':[1.3,.7,{v:2,pri:3,eco:.4},k=>k.graos(16,1.1,em=>k.ton(210+420*k.sorte(),.07,.4,{ate:900,em,at:.01}),1)],
  'rato-guincho':[.32,.5,{v:4,pri:2,min:.08,eco:.3},k=>{k.ton(2100+400*k.sorte(),.12,.4,{ate:3100,tipo:'triangle',at:.015,vib:.05,vibHz:38});k.ton(2700,.14,.35,{ate:1700,tipo:'triangle',em:.12,at:.01,vib:.06,vibHz:44});}],
  'rato-morde':[.2,.6,{v:3,pri:2,min:.06},k=>{k.rui(.05,.8,{de:3200,q:1.4});k.modos(1300,'osso',.05,.4,{em:.03});k.baque(190,.08,.5);}],
  // Fôlego molhado: sopro entre dentes e bolhas. Sem grave pulsado, pelo mesmo motivo da Vexa.
  'afogado-geme':[.9,.6,{v:3,pri:3,min:.25,eco:.5},k=>{k.rui(.75,.75,{de:700,ate:1500,q:2.2,at:.22});k.ton(392,.6,.2,{ate:294,tipo:'triangle',at:.2,vib:.02,vibHz:5});k.graos(8,.65,em=>k.ton(380+420*k.sorte(),.06,.24,{ate:1100,em:.08+em,at:.008}));}],
  'arpao-arma':[1,.7,{v:2,pri:4,eco:.3},k=>{k.graos(6,.65,(em,i)=>{k.modos(1150+500*i,'osso',.04,.4,{em});k.rui(.012,.6,{de:3400,em});},1);k.ton(310,.35,.3,{ate:620,tipo:'triangle',em:.6,at:.2});}],
  'arpao-solta':[.7,.9,{v:2,pri:4,eco:.4},k=>{k.ton(190,.07,.3,{ate:120,tipo:'triangle'});k.rui(.5,.8,{de:3000,ate:1100,q:1.4,at:.08});k.rui(.5,.8,{de:2200,ate:600,q:1.2,em:.12,at:.12});k.rui(.4,.25,{de:5200,ate:2000,q:.9,at:.08,em:.04});}],
  // Rato gigante: chiado entre os dentes e guincho rouco. Sem grave pulsado, que lembrava um ronco.
  'vexa-rosna':[.85,.85,{v:3,pri:4,min:.2,eco:.35},k=>{const s=k.sujo(1.8,3800);s.ton(560,.7,.3,{ate:390,tipo:'triangle',at:.09,vib:.1,vibHz:52});s.ton(1130,.6,.14,{ate:800,tipo:'triangle',at:.12,vib:.08,vibHz:61});k.rui(.75,.75,{de:1500,ate:3300,q:1.3,at:.16});k.graos(6,.5,em=>k.modos(1500+500*k.sorte(),'osso',.03,.16,{em:.12+em}),1);}],
  'vexa-morde':[.35,1,{v:2,pri:4,eco:.3},k=>{k.baque(130,.16,1,{ate:48});k.modos(880,'osso',.09,.6,{em:.01});k.rui(.05,.9,{de:2600,q:.8});}],
  'vexa-chicote':[.8,.8,{v:2,pri:4,eco:.3},k=>{k.rui(.6,.6,{de:260,ate:1500,q:2,at:.4});k.ton(1900,.18,.25,{ate:2600,tipo:'triangle',vib:.06,vibHz:40});}],
  'vexa-rugido':[1.6,1,{v:2,pri:5,duck:.35,eco:.6},k=>{const s=k.sujo(2.6,4200);s.ton(1450,1.25,.42,{ate:640,tipo:'sawtooth',at:.07,vib:.08,vibHz:43});s.ton(725,1.2,.3,{ate:330,tipo:'triangle',at:.09,vib:.07,vibHz:47});k.rui(1.3,.7,{de:2600,ate:900,q:.8,at:.08});k.ton(300,.5,.3,{ate:205,tipo:'triangle',at:.03});}],
  'vexa-chama':[1.5,.85,{v:1,pri:5,eco:.6},k=>{for(let i=0;i<4;i++)k.ton(1500+220*i,.26,.42,{ate:2500+200*i,tipo:'triangle',em:i*.32,at:.05,vib:.07,vibHz:43});k.rui(1.35,.28,{de:1100,ate:2600,q:1.4,at:.4});}]
});
if(cisNova){
  AI.esgoto=(e,dt,c)=>e.type==='vexa'?vexaFoe(e,dt,c):esgFoe(e,dt,c);
  for(const [id,hp,speed,r,dmg,h,extra] of [['rato',26,5.1,.42,8,1.2],['afogado',62,2.7,.5,13,2.3],['escafandro',118,2.1,.62,15,2.9],['vexa',1020,3.9,1.45,18,3.3,{nome:'Vexa, a Mãe dos Ratos'}]])
    ETYPES[id]={ai:'esgoto',hp,speed,r,dmg,h,color:0x7dffd0,build:()=>pedraActor(id),...extra};
}
