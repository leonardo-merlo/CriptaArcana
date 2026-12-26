/* ---------- o que cada carta faz na luta ---------- */
// As funções do jogo são embrulhadas aqui, sem mudar os arquivos delas. Sem cartas, tudo passa direto.
// crtAgora = poder em ação. Os efeitos guardam o deles, para o dano que chega depois contar para o poder certo.
let crtAgora=-1,crtPeso=1;
function crtCom(id,peso,faz){
  const a=crtAgora,b=crtPeso;crtAgora=id;crtPeso=peso;
  try{return faz();}finally{crtAgora=a;crtPeso=b;}
}
// Mira virada para trás durante uma chamada. Os poderes que miram de novo por conta própria também obedecem.
function crtVira(p,faz){
  const x=p.aim.x,z=p.aim.z,face=p.face;p.aim.x=2*p.pos.x-x;p.aim.z=2*p.pos.z-z;p.face=face+Math.PI;
  try{return faz();}finally{p.aim.x=x;p.aim.z=z;p.face=face;}
}
// solta(vira) lança o poder uma vez. eco e atrás chamam de novo.
function crtPoder(p,id,solta){
  const n=projs.length;
  crtCom(id,1,()=>solta(false));
  if(!jorLigada())return;
  if(crtTem(p,'atras:'+id))crtVira(p,()=>crtCom(id,CARTAS_FORCA.atras,()=>solta(true)));
  // Flechas não passam por pedraFx: levam o dano extra ao sair.
  if(crtTem(p,'forte:'+id))for(const q of projs.slice(n))q.dmg*=CARTAS_FORCA.forte;
  if(crtTem(p,'eco:'+id)){
    const sala=X.room;
    pedraFx(p.pos,.75,(m,k)=>{
      if(k<1||p.dead||X.room!==sala)return;
      crtCom(id,CARTAS_FORCA.eco,()=>solta(false));pedraSom('poder-'+id,{x:p.pos.x,z:p.pos.z,vol:.6,tom:1.12});
    });
  }
  if(crtTem(p,'cedo:'+id)||acaBonus().poder<1)p.pd.ready[id]=S.time+crtRecarga(p,id);
}
const crtRecarga=(p,id)=>pedraCooldown[id]*(crtTem(p,'cedo:'+id)?CARTAS_FORCA.cedo:1)*acaBonus().poder;

const crtGelo=0x9fe6ff,crtFogo=0xff7a2a;
if(expedicao&&emTeste){
  const fx=pedraFx;
  pedraFx=function(origem,dura,anima){
    if(crtAgora<0)return fx(origem,dura,anima);
    const id=crtAgora,peso=crtPeso;
    return fx(origem,dura,(...a)=>crtCom(id,peso,()=>anima(...a)));
  };
  const espada=pedraSwordPower,adaga=pedraKnifePower,magia=pedraMagic,meio=(p,t)=>({x:2*p.pos.x-t.x,y:t.y,z:2*p.pos.z-t.z});
  pedraSwordPower=(p,id,dx,dz,t)=>crtPoder(p,id,v=>v?espada(p,id,-dx,-dz,meio(p,t)):espada(p,id,dx,dz,t));
  pedraKnifePower=(p,id,t,alvo)=>crtPoder(p,id,()=>adaga(p,id,t,alvo));
  pedraMagic=(p,id,t,dx,dz)=>crtPoder(p,id,v=>v?magia(p,id,meio(p,t),-dx,-dz):magia(p,id,t,dx,dz));
  for(const id of Object.keys(armaNovaToque)){
    const toque=armaNovaToque[id];
    armaNovaToque[id]=(p,o)=>{
      let primeira=true;
      crtPoder(p,+id,v=>{
        // A primeira usa o próprio gesto, porque alguns poderes param junto com ele.
        if(primeira){primeira=false;toque(p,o);}else toque(p,v?{...o,dx:-o.dx,dz:-o.dz}:{...o});
      });
      if(o.fim){const fim=o.fim;o.fim=()=>crtCom(+id,1,fim);}
    };
  }
  const fere=hurtEnemy;
  hurtEnemy=function(e,dano,o={}){
    if(!jorLigada()||o.ally||!players.includes(P)||e.dead)return fere(e,dano,o);
    const id=crtAgora,p=P;
    if(id>=0)dano*=crtPeso*(crtTem(p,'forte:'+id)?CARTAS_FORCA.forte:1);
    fere(e,dano,o);
    if(e.dead){
      if(id>=0&&crtTem(p,'volta:'+id)&&p.pd.ready[id]>S.time+.4){p.pd.ready[id]=S.time+.4;floatText(p.pos.x,2.9,p.pos.z,'Pronto de novo!','#ffe2a0','big');}
      if(crtTem(p,'colhe')&&!p.dead&&p.hp<p.maxHp){
        p.hp=Math.min(p.maxHp,p.hp+CARTAS_FORCA.colhe);floatText(p.pos.x,2.6,p.pos.z,'+'+CARTAS_FORCA.colhe,'#9dffc8');
        lamRisco([e.pos.x,1,e.pos.z],[p.pos.x,1.2,p.pos.z],0x7dffb0,.1,.34,[0,.6,0]);
      }
    }else if(id>=0&&crtTem(p,'gelo:'+id)&&e.spawnT<=0){
      if(!(e.st.chill>0))lamEstouro(e.pos.x,.6,e.pos.z,crtGelo,1.2,.3,2);
      applyStatus(e,'chill',CARTAS_FORCA.gelo);
    }
  };
  const acerta=hitWithWeapon;
  hitWithWeapon=(pl,e,dano,o)=>acerta(pl,e,dano*(1+CARTAS_FORCA.golpe*crtQuantas(pl,'golpe')),o);
  const vidaInimiga=enemyHpMul;
  enemyHpMul=T=>vidaInimiga(T)*jorInimigo('vida');
  const apanha=hurtPlayer;
  hurtPlayer=function(dano,de){
    const p=P,guarda=p?.shielding&&!p.dead&&!(p.invuln>0),r=apanha(dano*jorInimigo('dano'),de);
    if(guarda&&r&&de?.st&&!de.dead&&crtTem(p,'escudo')){
      applyStatus(de,'chill',2.4);armaPrende(de,.8);lamEstouro(de.pos.x,1,de.pos.z,crtGelo,2,.36,0);
      flashAt(de.pos.x,de.pos.z,crtGelo,24);pedraSom('gelo-cresce',{x:de.pos.x,z:de.pos.z,vol:.7});
    }
    return r;
  };
  const cai=playerDie;
  playerDie=function(){
    const p=P,chave=p.jor?.chave;cai();
    if(!crtTem(p,'levanta')||(X.jorDePe||=new Set()).has(chave))return;
    X.jorDePe.add(chave);S.loseT=-1;
    pedraVez(p,()=>revive(p,CARTAS_FORCA.levanta));p.invuln=2.2;
    lamOnda(p.pos.x,p.pos.z,crtFogo,3.4,.6);lamEstouro(p.pos.x,.5,p.pos.z,crtFogo,2.6,.45,1);flashAt(p.pos.x,p.pos.z,crtFogo,44);
    for(const e of enemies)if(!e.dead&&d2(e.pos,p.pos)<12){const x=e.pos.x-p.pos.x,z=e.pos.z-p.pos.z,l=Math.hypot(x,z)||1;if(!isBoss(e)){e.kb.x+=x/l*14;e.kb.z+=z/l*14;}}
  };
  const esquiva=tryDash;
  tryDash=function(){
    const p=P,antes=p.dash;esquiva();
    if(p.dash===antes||!p.dash)return;
    if(crtTem(p,'rastro'))crtRastro(p);
    // A primeira esquiva quase não espera. A segunda cobra a espera inteira.
    if(crtTem(p,'dupla')&&S.clock>=(p.jor.duplaT||0)){p.cd.dash=.24;p.jor.duplaT=S.clock+p.dashCd;}
  };
  const lanca=pedraCast;
  pedraCast=function(p,slot){
    if(slot!=='basic'&&crtDois()&&crtFechado(p,pedraIndex(p,slot))){
      if(p.lockT<=0){floatText(p.pos.x,2.4,p.pos.z,'Poder ainda fechado','#c9d2e6');p.lockT=1.15;}
      return;
    }
    return lanca(p,slot);
  };
  // Com poderes fechados, os botões mostram primeiro os abertos.
  const indice=pedraIndex,vira=pedraViraPagina;
  pedraIndex=function(p,k){
    if(!crtDois())return indice(p,k);
    const a=crtAbertos(p),i=pedraTypes.indexOf(p.weapon.type),j=pedraSlots.indexOf(k);
    if(j<a.length)return a[(p.pd.page[i]+j)%a.length];
    const base=pedraPrimeiro(i);return [0,1,2,3,4].map(n=>base+n).filter(n=>!a.includes(n))[j-a.length];
  };
  pedraViraPagina=function(p){
    if(!crtDois())return vira(p);
    const j=pedraTypes.indexOf(p.weapon.type);p.pd.page[j]=(p.pd.page[j]+1)%crtAbertos(p).length;
  };
}
// Fogo no caminho da esquiva: seis brasas que queimam por dois segundos.
function crtRastro(p){
  const total=2.2,brasas=[];let pulso=.25,ultimo=null;
  const g=pedraFx({x:0,z:0},total,(m,k,dt)=>{
    const s=k*total;
    if(s<.2&&brasas.length<6&&(!ultimo||Math.hypot(p.pos.x-ultimo.x,p.pos.z-ultimo.z)>.85)){
      ultimo={x:p.pos.x,z:p.pos.z};
      const c=lamChao(m,'rachado',.95,{uAbre:0,uCalor:1,uAlfa:1},.065);c.position.x=ultimo.x;c.position.z=ultimo.z;c.rotation.y=brasas.length*2.1;
      brasas.push({c,x:ultimo.x,z:ultimo.z,em:s,brilho:pedraGlow(m,crtFogo,1.7,ultimo.x,.35,ultimo.z)});
    }
    const some=1-lamSuave(k,.7,1);
    for(const b of brasas){
      b.c.material.uniforms.uAbre.value=lamSuave(s-b.em,0,.18);b.c.material.uniforms.uAlfa.value=some;b.brilho.material.opacity=(.4+.12*Math.sin(s*17+b.x*5))*some;
      if(Math.random()<dt*15*some)emit(b.x+rand(-.5,.5),.12,b.z+rand(-.5,.5),Math.random()<.5?0xff7a2a:0xffc24a,1,{speed:.4,up:2.2,life:.5,size:.42,grav:1});
    }
    if(s>=pulso&&s<total-.2){
      pulso+=.35;const foi=new Set();
      for(const b of brasas)for(const e of enemies)if(!foi.has(e)&&!e.dead&&e.spawnT<=0&&d2(e.pos,b)<(.95+e.r)**2){foi.add(e);hurtEnemy(e,5,{color:'#ffb04a'});}
    }
  });
  return g;
}
// Último golpe da sequência: a onda sai quando o golpe encosta, com ou sem alvo.
function crtTrovao(p){
  const g=p.cut?.heavy?p.cut:p.slice?.double?p.slice:p.obra?.passo===3?p.obra:null;
  if(!g||g===p.jor.trovao||!(g.contact||g.hit||g.tocou))return;
  p.jor.trovao=g;const {x,z}=p.pos;
  aoe(x,z,3.1,6,{knock:2.6});lamOnda(x,z,0xffe08a,3.3,.42);lamEstouro(x,.35,z,0xffe08a,2.2,.3,1);
  emit(x,.2,z,0xd8c39a,18,{speed:6,up:1.6,life:.4,size:.42,spread:.6});shake(.14);
}
function crtTick(dt){
  if(!jorLigada())return;
  for(const p of players){
    // Quem chega ou troca de personagem com cartas a escolher recebe a tela na primeira calma.
    if(p.jor?.corpo!==(p.corpo||'dara')&&crtLiga(p)&&crtFaltam(p)&&!(X.jorSobe>.5))X.jorSobe=.5;
    if(!p.dead&&crtTem(p,'empurra'))pedraVez(p,()=>crtTrovao(p));
  }
  // A escolha abre com a sala calma, um instante depois do aviso de vitória, ou antes de a primeira onda entrar.
  if(X.jorSobe>0&&(pedraCalma()||!X.wave&&!enemies.length&&!X.ev&&!X.luta&&!X.passa)&&(X.jorSobe-=dt)<=0)crtAbre();
}
const pedraCalma=()=>X.cleared.has(X.room)&&!X.luta&&!X.ev&&!X.resto&&!X.passa&&!enemies.some(e=>!e.dead&&!e.treino);
