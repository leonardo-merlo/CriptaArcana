/* ---------- perseguição e mira da expedição ---------- */
// Antes os golpes travavam a direção no começo do preparo: bastava andar em volta para nenhum acertar.
// Aqui o inimigo mira onde o jogador vai estar, corrige enquanto prepara e trava só no fim.
// Depois da trava, mudar de direção, recuar ou esquivar tira o corpo do golpe. No Fácil nada disto vale.
function pedraRitmoJogadores(dt){
  const f=1-Math.exp(-9*dt);
  for(const p of players){
    const v=p.rumo??={x:0,z:0},solto=p.dead||p.dash||p.leap||p.charge;
    v.x+=((solto?0:p.iv.x)-v.x)*f;v.z+=((solto?0:p.iv.z)-v.z)*f;
    if(!Number.isFinite(v.x+v.z))v.x=v.z=0;
  }
  // Rede de segurança: um inimigo fora do mapa deixaria a sala fechada para sempre.
  for(const e of enemies){
    if(e.dead)continue;
    if(Number.isFinite(e.pos.x+e.pos.z))(e.chao??={x:0,z:0},e.chao.x=e.pos.x,e.chao.z=e.pos.z);
    else{e.pos.x=e.chao?.x??0;e.pos.z=e.chao?.z??0;e.kb.set(0,0,0);}
  }
}
// Onde o jogador estará daqui a t segundos, parando na parede.
function pedraPreve(p,t){
  const n=pedraNivel(),v=p.rumo,k=Math.min(t,.6)*n.antecipa;
  if(!k||!v||Math.hypot(v.x,v.z)<1)return p.pos;
  const q={x:p.pos.x,z:p.pos.z},passos=Math.ceil(k/.06);
  for(let i=0;i<passos;i++){const x=q.x+v.x*k/passos,z=q.z+v.z*k/passos;if(blocked(x,z,p.r))break;q.x=x;q.z=z;}
  return q;
}
const pedraVolta=(de,para)=>Math.atan2(Math.sin(para-de),Math.cos(para-de));
// Direção de quem persegue: corta o caminho em vez de seguir atrás, e cada um chega por um lado.
let pedraLados=0;
function pedraCaca(e,ux,uz,sp){
  if(!pedraNivel().antecipa||!P)return [ux,uz];
  const dx=P.pos.x-e.pos.x,dz=P.pos.z-e.pos.z,dist=Math.hypot(dx,dz);
  if(dist<1.4||(ux*dx+uz*dz)/dist<.9)return [ux,uz];
  const q=pedraPreve(P,dist/Math.max(1,sp)),lado=e.flanco??=e.T.hp>250?0:[-1,1,0][pedraLados++%3],abre=dist>2.6?lado*Math.min(2.4,dist*.4):0;
  const x=q.x-e.pos.x-dz/dist*abre,z=q.z-e.pos.z+dx/dist*abre,l=Math.hypot(x,z);
  if(l<.3||blocked(e.pos.x+x/l*1.3,e.pos.z+z/l*1.3,e.r)||!techniqueVisible(e.pos.x,e.pos.z,P.pos.x,P.pos.z))return [ux,uz];
  return [x/l,z/l];
}
// Com muitos inimigos, só alguns golpeiam por vez. Os outros cercam. Sem isto uma esquiva cairia sempre no golpe seguinte.
function pedraVezDeBater(e){
  const max=pedraNivel().golpes+Math.max(0,pedraVivos().length-1);
  return enemies.filter(o=>o!==e&&!o.dead&&(o.acao&&!o.acao.bateu||o.technique&&!o.technique.recover||o.prep&&!o.acao||o.wind>0)).length<max;
}
// Enquanto espera a vez, anda de lado e tenta ficar nas costas do jogador.
function pedraCerca(e,dt,c){
  const s=e.volta??=Math.random()<.5?-1:1,x=c.uz*s,z=-c.ux*s;
  if(blocked(e.pos.x+x*.6,e.pos.z+z*.6,e.r))e.volta=-s;
  else moveE(e,x,z,e.T.speed*.4*c.slow,dt,true);
}
// Um passo de correção. Devolve o quanto girou, ou null depois da trava.
function pedraCorrige(e,face,falta,dt,passo){
  const n=pedraNivel();falta/=tempoNow();
  if(!n.antecipa||!P||P.dead||falta<n.trava)return null;
  const q=pedraPreve(P,falta),dx=q.x-e.pos.x,dz=q.z-e.pos.z,l=Math.hypot(dx,dz);
  const d=clamp(pedraVolta(face,Math.atan2(dx,dz)),-n.giro*dt,n.giro*dt);
  if(passo&&l>1.35){moveE(e,Math.sin(face+d),Math.cos(face+d),e.T.speed*passo*(e.st.chill>0?.5:1),dt,true);collide(e.pos,e.r);}
  return d;
}
function pedraSegueCorte(e,t,dt){
  const st=t.stages[t.index];
  if(t.struck||t.recover||t.spec!==techniques.blade)return;
  const d=pedraCorrige(e,t.face,st.warn-t.elapsed,dt,.95);if(d===null)return;
  t.face+=d;for(const s of t.stages.slice(t.index))for(const a of s.areas)a.angle+=d;
  t.group.position.x=e.pos.x;t.group.position.z=e.pos.z;
}
// Para as ações por etapas dos lacaios. a.segue traz o passo e, nas faixas, o meio e o que recalcular.
function pedraSegueAcao(e,a,dt){
  const et=a.etapa,s=a.segue;
  if(!s||a.i||a.bateu)return;
  const d=pedraCorrige(e,a.face,et.aviso-a.t,dt,s.passo);if(d===null)return;
  a.face+=d;e.face=a.face;for(const q of et.areas)q.angle+=d;
  s.mede?.(a.face,et);
  if(s.meio!==undefined)[et.x,et.z]=giganteFrente(e,a.face,s.meio);
}
