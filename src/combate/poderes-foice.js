// Foice de Corrente: combo e poderes 35 a 39. Dano, área e tempo ficam aqui.
const fceCor=0xff2b4e,fceClaro=0xffb9c6;
function fceSangue(e,raio=1.4,v=2){
  lamEstouro(e.pos.x,1.1,e.pos.z,fceCor,raio,.28,v);
  emit(e.pos.x,1.1,e.pos.z,fceClaro,9,{speed:5,up:3,life:.32,size:.28,grav:8});
}
// Brilho rubro ao longo da corrente. Segue a mão e o gancho enquanto o fio está solto.
function fceBrilho(pai,larg=.2){
  return grimMalha(pai,lamFita(),lamMat('risco',{uDe:new THREE.Vector3(),uAte:new THREE.Vector3(),uArco:new THREE.Vector3(),uLarg:larg,uCabeca:3,uRabo:-2,uForca:.8,uFeixe:0,uCor:grimCor(fceCor)},lamDupla),5);
}
const fceMao=new THREE.Vector3();
const fceNaMao=p=>p.mesh.getObjectByName('freeElbow').localToWorld(fceMao.set(0,-.33,0));
// Traz o inimigo pelo ar até a frente do jogador. Chefe não sai do lugar e brutamontes vem só metade.
function fcePuxa(p,e,{lado=0,dono,solta=true}={}){
  const pesado=e.T.ai==='brute'||e.r>.9,de=e.pos.clone();
  if(e.dead||armaChefe(e)){if(solta&&p.fio===dono)p.fio=null;return;}
  let ax=p.pos.x-de.x,az=p.pos.z-de.z;const l=Math.hypot(ax,az)||1,vai=Math.max(0,l-(1.25+e.r))*(pesado?.5:1);ax/=l;az/=l;
  const dura=.16+.03*vai;armaPrende(e,dura+.45);
  if(vai<.3){if(solta&&p.fio===dono)p.fio=null;return;}
  pedraSom('corrente-puxa',{x:de.x,z:de.z});
  pedraFx({x:0,z:0},dura,(m,k,dt)=>{
    if(e.dead){e.pos.y=0;if(solta&&p.fio===dono)p.fio=null;return true;}
    const u=1-(1-k)**1.6;
    e.pos.x=de.x+ax*vai*u-az*lado*u;e.pos.z=de.z+az*vai*u+ax*lado*u;collide(e.pos,e.r);
    e.pos.y=k<1?(pesado?.15:.75)*Math.sin(Math.PI*k):0;
    if(solta&&p.fio===dono)Object.assign(dono,{x:e.pos.x,y:1.05+e.pos.y,z:e.pos.z});
    if(Math.random()<dt*50)lamRisco([e.pos.x-ax*1.5,.7+e.pos.y+rand(-.4,.6),e.pos.z-az*1.5],[e.pos.x,.9+e.pos.y,e.pos.z],fceCor,.05,.16);
    if(k===1){
      e.pos.y=0;emit(e.pos.x,.15,e.pos.z,0xa5968c,8,{speed:2.4,up:1.2,life:.4,size:.42,spread:.5});
      if(solta&&p.fio===dono)p.fio=null;
    }
  });
}
// Distância até o trecho percorrido no quadro. Sem isso, com poucos quadros por segundo, o gancho pula o inimigo.
function fceNoCaminho(q,fio,dx,dz,v){
  const volta=clamp((fio.x-q.x)*dx+(fio.z-q.z)*dz,0,v);
  return d2(q,{x:fio.x-dx*volta,z:fio.z-dz*volta});
}
// Arremessa o gancho em linha. bate(e) devolve true quando o gancho deve parar nesse inimigo.
function fceArremessa(p,dx,dz,alcance,{vel=36,raio=.5,bate,chega}){
  const mao=fceNaMao(p),fio=p.fio={x:mao.x,y:mao.y,z:mao.z},foi=new Set();
  let andou=0,volta=false,preso=false;
  const luz={m:null},g=pedraFx({x:0,z:0},3,(m,k,dt)=>{
    if(p.fio!==fio)return true;
    if(p.dead||p.weapon.type!=='foice'){p.fio=null;return true;}
    const h=fceNaMao(p),u=luz.m.material.uniforms;u.uT.value+=dt;u.uDe.value.copy(h);u.uAte.value.set(fio.x,fio.y,fio.z);
    if(preso)return;
    const v=vel*dt;
    if(!volta){
      fio.x+=dx*v;fio.z+=dz*v;fio.y+=(1.1-fio.y)*Math.min(1,dt*14);andou+=v;
      emit(fio.x,fio.y,fio.z,0xff6a84,1,{speed:.5,up:.2,life:.25,size:.3,grav:0});
      for(const e of enemies)if(!e.dead&&e.spawnT<=0&&!foi.has(e)&&fceNoCaminho(e.pos,fio,dx,dz,v)<(raio+e.r)**2){
        foi.add(e);if(bate(e,fio)){preso=true;break;}
      }
      if(!preso&&(andou>=alcance||blocked(fio.x+dx*.3,fio.z+dz*.3,.1))){volta=true;chega?.(fio,[...foi]);}
    }else{
      const ax=h.x-fio.x,ay=h.y-fio.y,az=h.z-fio.z,d=Math.hypot(ax,ay,az),w=1.15*v;
      if(d<=w+.5){p.fio=null;return true;}
      fio.x+=ax/d*w;fio.y+=ay/d*w;fio.z+=az/d*w;
    }
  });
  luz.m=fceBrilho(g);return fio;
}
function fceBasico(p,o){
  const W=weaponOf(p),[dx,dz]=aimDir();
  if(o.passo===1){
    // Quem já está colado leva o gancho na cara, sem precisar esperar o arremesso.
    fceArremessa(p,dx,dz,W.reach,{bate(e,fio){
      hitWithWeapon(p,e,W.dmg,{knock:0});fceSangue(e,1.6,0);flashAt(e.pos.x,e.pos.z,0xff3a5a,26);shake(.09);
      pedraSom('corrente-fisga',{x:e.pos.x,z:e.pos.z});fcePuxa(p,e,{dono:fio});return true;
    }});
    pedraSom('corrente-lanca',{x:p.pos.x,z:p.pos.z});return 0;
  }
  const forte=o.passo===3,[,,,hits]=meleeWeapon(forte?3.05:2.6,forte?1.75:1.3,()=>W.dmg*(forte?2:1.25),{knock:forte?1.5:.3});
  for(const e of hits.slice(0,4)){fceSangue(e,forte?1.9:1.4,forte?0:2);if(forte)armaPrende(e,.35);}
  fceLua(p,forte?1.12:.86,forte?.34:.24,forte?1:-1);
  if(hits.length){flashAt(hits[0].pos.x,hits[0].pos.z,0xff3a5a,forte?38:24);shake(forte?.17:.09);pedraSom('foice-corta',{x:p.pos.x,z:p.pos.z,tom:forte?.8:1});}
  return hits.length;
}
// Meia-lua que varre de um lado ao outro com a lâmina.
function fceLua(p,tam,dura,sentido){
  const face=Math.atan2(...aimDir()),g=pedraFx(p.pos,dura,(m,k)=>{
    const u=l.material.uniforms;m.position.set(p.pos.x,0,p.pos.z);l.rotation.y=sentido*(-.75+1.25*lamSuave(k,0,.7));u.uT.value=k*dura;u.uForca.value=1.1*Math.min(1,k*9)*(1-lamSuave(k,.5,1));u.uSome.value=.8*lamSuave(k,.35,1);
  });
  g.rotation.y=face;const l=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(fceCor),uForca:0,uSome:0},lamDupla),4,0,.75,0);l.scale.set(tam,.7,tam);
}
// Elo de Sangue: prende até seis inimigos uns aos outros, junta o grupo e arrebenta os elos.
function fceElo(p,o){
  const t=clampAim(5.5),r=3.9,total=1.35;
  const q=enemies.filter(e=>!e.dead&&e.spawnT<=0&&d2(e.pos,t)<(r+e.r)**2).sort((a,b)=>d2(a.pos,t)-d2(b.pos,t)).slice(0,6)
    .sort((a,b)=>Math.atan2(a.pos.z-t.z,a.pos.x-t.x)-Math.atan2(b.pos.z-t.z,b.pos.x-t.x));
  for(const e of q){hurtEnemy(e,14,{from:t});fceSangue(e,1.6,0);armaPrende(e,total+.1);}
  p.fio={x:t.x,y:.35,z:t.z};const fio=p.fio;let fez=false;
  const g=pedraFx(t,total+.3,(m,k,dt)=>{
    const s=k*(total+.3),nasce=lamSuave(s,0,.2),fim=lamSuave(s,total-.05,total+.25),u=selo.material.uniforms;
    if(s>.42&&p.fio===fio)p.fio=null;
    u.uT.value=s*2;u.uAbre.value=nasce*1.05;u.uForca.value=1-fim;u.uProg.value=1-s/total;
    luas.forEach((l,i)=>{const v=l.material.uniforms;l.rotation.y+=dt*(4.5+6*k);v.uT.value=s;v.uForca.value=.5*nasce*(1-fim);v.uSome.value=.45+.4*fim;l.scale.x=l.scale.z=r/2.72*(1-.45*lamSuave(s,.3,total));});
    if(s<total)for(const e of q){
      if(e.dead||armaChefe(e))continue;
      const ax=t.x-e.pos.x,az=t.z-e.pos.z,l=Math.hypot(ax,az);if(l<.75+e.r)continue;
      const f=(e.T.ai==='brute'||e.r>.9?.9:2.6)*dt;e.pos.x+=ax/l*f;e.pos.z+=az/l*f;collide(e.pos,e.r);
    }
    elos.forEach((f,i)=>{
      const a=q[i],b=q[(i+1)%q.length],v=f.material.uniforms;v.uT.value=s*2;v.uForca.value=(1+.35*Math.sin(s*22+i))*nasce*(1-fim)*(a.dead||b.dead?.0:1);
      v.uDe.value.set(a.pos.x-t.x,1.1,a.pos.z-t.z);v.uAte.value.set(b.pos.x-t.x,1.1,b.pos.z-t.z);
    });
    if(!fez&&s>=total){
      fez=true;for(const e of q)if(!e.dead){hurtEnemy(e,27,{knock:.8,from:t});fceSangue(e,2,1);armaPrende(e,.6);}
      lamEstouro(t.x,.8,t.z,fceCor,3.2,.4,1);lamOnda(t.x,t.z,fceCor,r,.45);flashAt(t.x,t.z,0xff3a5a,44);shake(.2);
      const c=grimMalha(m,lamRubis(),grimMat('cacos',{uDur:.9,uGrav:14,uAlfa:.95,uCorA:grimCor(0x8f1230),uCorB:grimCor(0xffc0cc),uQuente:grimCor(0xa01030)}),4);cacos=c;
      pedraSom('foice-elo-quebra',{x:t.x,z:t.z});
    }
    if(cacos)cacos.material.uniforms.uT.value=s-total;
  });
  let cacos=null;
  const selo=lamChao(g,'selo',r,{uForca:0,uAbre:0,uProg:1,uCor:grimCor(fceCor)},.075);
  const luas=[0,1,2].map(i=>{const l=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(fceCor),uForca:0,uSome:0},lamDupla),4,0,.45,0);l.rotation.y=i*TAU/3;l.scale.set(r/2.72,.7,r/2.72);return l;});
  const elos=q.length>1?q.map(()=>fceBrilho(g,.13)):[];
  lamEstouro(t.x,.4,t.z,fceCor,2.2,.32,2);pedraSom('foice-elo',{x:t.x,z:t.z});shake(.1);
}
// Arpão: atravessa a fila, prende todo mundo e traz o grupo inteiro de uma vez.
function fceArpao(p,o){
  const [dx,dz]=aimDir(),pegos=[];
  const recolhe=fio=>{
    p.fio=null;pegos.forEach((e,i)=>fcePuxa(p,e,{lado:(i-(pegos.length-1)/2)*.75,solta:false}));
    const f=pegos.at(-1),mao=fceNaMao(p).clone();if(f)lamRisco([fio.x,1.1,fio.z],[mao.x,mao.y,mao.z],fceCor,.3,.3);
  };
  fceArremessa(p,dx,dz,9.5,{vel:40,raio:.7,bate(e){
    pegos.push(e);hurtEnemy(e,25);armaPrende(e,1.15);fceSangue(e,1.9,0);flashAt(e.pos.x,e.pos.z,0xff3a5a,28);shake(.1);pedraSom('corrente-fisga',{x:e.pos.x,z:e.pos.z});return false;
  },chega(fio){lamEstouro(fio.x,1.1,fio.z,fceCor,2,.32,1);pedraSom('corrente-puxa',{x:fio.x,z:fio.z,tom:.8});recolhe(fio);}});
  lamOnda(p.pos.x,p.pos.z,fceCor,1.7,.35);pedraSom('corrente-lanca',{x:p.pos.x,z:p.pos.z,tom:.75});
}
// Ciranda: a corrente gira em volta do jogador e arrasta os alvos para perto.
function fceCiranda(p,o){
  const r=3.3,total=(.88-o.toque)*o.dur;let pulso=0;
  const g=pedraFx(p.pos,total,(m,k,dt)=>{
    if(p.obra!==o)return true;
    const s=k*total,forca=Math.min(1,k*7)*(1-lamSuave(k,.82,1)),a=p.mesh.rotation.y;m.position.set(p.pos.x,0,p.pos.z);
    luas.forEach((l,i)=>{const u=l.material.uniforms;l.rotation.y=a-2.1-i*Math.PI;u.uT.value=s;u.uForca.value=(i?.55:1)*forca;u.uSome.value=.15+.6*lamSuave(k,.8,1);});
    chao.material.uniforms.uForca.value=.6*forca;
    if((pulso-=dt)<=0){
      pulso=.225;let n=0;
      for(const e of enemies)if(!e.dead&&e.spawnT<=0&&d2(e.pos,p.pos)<(r+e.r)**2){
        n++;hurtEnemy(e,9.5);if(n<5)fceSangue(e,1.1,2);
        if(!armaChefe(e)&&d2(e.pos,p.pos)>(1.7+e.r)**2){const x=p.pos.x-e.pos.x,z=p.pos.z-e.pos.z,l=Math.hypot(x,z);e.kb.x+=x/l*3.2;e.kb.z+=z/l*3.2;}
      }
      if(n){flashAt(p.pos.x,p.pos.z,0xff3a5a,18);shake(.06);pedraSom('foice-corta',{x:p.pos.x,z:p.pos.z,vol:.65,tom:1.15});}
      pedraSom('corrente-roda',{x:p.pos.x,z:p.pos.z});
    }
  });
  const luas=[0,1].map(i=>{const l=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(fceCor),uForca:0,uSome:0},lamDupla),4,0,.7,0);l.scale.set(r/2.72,.6,r/2.72);return l;});
  const chao=lamChao(g,'onda',r*1.06,{uK:.92,uForca:0,uCor:grimCor(fceCor)},.07);
}
// Ceifa: uma lâmina de luz do tamanho do corredor. Cada acerto devolve um pouco de vida.
function fceCeifa(p,o){
  const [dx,dz]=aimDir(),alcance=8,total=.62,foi=new Set();let cura=0,x=p.pos.x,z=p.pos.z,parou=false;
  const x0=x,z0=z,g=pedraFx(p.pos,total,(m,k,dt)=>{
    const anda=alcance*(1-(1-k)**1.5);
    if(!parou){x=x0+dx*anda;z=z0+dz*anda;if(blocked(x+dx*1.4,z+dz*1.4,.2))parou=true;}
    m.position.set(x,0,z);const tam=.62+.34*lamSuave(k,0,.5);
    laminas.forEach((l,i)=>{const u=l.material.uniforms;u.uT.value=k*total;u.uForca.value=[1.15,.7][i]*Math.min(1,k*12)*(1-lamSuave(k,.72,1));u.uSome.value=.75*lamSuave(k,.6,1);l.scale.set(tam*(1-.16*i),1.1,tam*(1-.16*i));});
    for(let i=0;i<2;i++){const a=rand(-1.1,1.1);emit(x+(dx*Math.cos(a)-dz*Math.sin(a))*1.9,.5,z+(dz*Math.cos(a)+dx*Math.sin(a))*1.9,0xff6a84,1,{speed:1,up:1.2,life:.4,size:.3,grav:-1});}
    for(const e of enemies){
      if(e.dead||e.spawnT>0||foi.has(e))continue;
      const ex=e.pos.x-x0,ez=e.pos.z-z0,f=ex*dx+ez*dz,l=Math.abs(ex*dz-ez*dx);
      if(f<-.3||f>(parou?Math.hypot(x-x0,z-z0):anda)+2.3+e.r||l>1.95+e.r)continue;
      foi.add(e);hurtEnemy(e,36,{knock:1});fceSangue(e,2,0);flashAt(e.pos.x,e.pos.z,0xff3a5a,30);shake(.11);pedraSom('foice-corta',{x:e.pos.x,z:e.pos.z,tom:.85});
      if(cura<8&&!p.dead){cura+=2;p.hp=Math.min(p.maxHp,p.hp+2);lamRisco([e.pos.x,1.1,e.pos.z],[p.pos.x,1.2,p.pos.z],fceCor,.1,.36,[0,.6,0]);}
    }
  });
  g.rotation.y=Math.atan2(dx,dz);
  const laminas=[0,1].map(i=>{const l=grimMalha(g,lamCrescenteGeo(),lamMat('crescente',{uCor:grimCor(i?0x7d0f2c:fceCor),uForca:0,uSome:0},lamDupla),4-i*.1,0,.5,-.9-.5*i);return l;});
  pedraSom('foice-ceifa',{x:x0,z:z0});flashAt(x0,z0,0xff3a5a,26);
}
// Balanço: crava o gancho no ponto da mira e o corpo vai atrás. A foice corta na chegada.
function fceBalanco(p,o){
  const t=o.t,dist=Math.hypot(t.x-p.pos.x,t.z-p.pos.z),fio=p.fio={x:t.x,y:.25,z:t.z};
  const l=Math.max(0,dist-.7),{dx,dz}=o,de=p.pos.clone(),espera=.12*o.dur,vai=.42*o.dur;p.invuln=Math.max(p.invuln,espera+vai+.12);
  pedraSom('corrente-lanca',{x:de.x,z:de.z});lamEstouro(t.x,.3,t.z,fceCor,1.5,.3,1);
  const g=pedraFx({x:0,z:0},espera+vai,(m,k)=>{
    if(p.obra!==o||p.dead){if(p.fio===fio)p.fio=null;return true;}
    const s=k*(espera+vai),u=lamSuave(clamp((s-espera)/vai,0,1),0,1),h=fceNaMao(p),v=luz.material.uniforms;
    v.uDe.value.copy(h);v.uAte.value.set(fio.x,fio.y,fio.z);v.uT.value=s;
    p.pos.x=de.x+dx*l*u;p.pos.z=de.z+dz*l*u;collide(p.pos,p.r);
    if(u>0&&u<1)emit(p.pos.x,1.4,p.pos.z,0xff6a84,2,{speed:.6,up:.2,life:.35,size:.32,grav:.5});
    if(k===1&&p.fio===fio)p.fio=null;
  });
  const luz=fceBrilho(g);
  o.fim=()=>{
    const {x,z}=p.pos,r=2.8;aoe(x,z,r,31,{knock:1.1});fceLua(p,1,.32,1);fceLua(p,.8,.36,-1);
    for(const e of enemies)if(!e.dead&&d2(e.pos,p.pos)<(r+e.r)**2)fceSangue(e,1.7,0);
    lamOnda(x,z,fceCor,r,.4);flashAt(x,z,0xff3a5a,34);shake(.16);pedraSom('foice-corta',{x,z,tom:.78});
  };
}
