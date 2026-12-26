// Simula só comandos de jogador. Nunca altera vida, dano, tempo de recarga ou estado das salas.
() => {
  const g=window.__game, p=g.players[0],route=document.querySelector('#pedraRoute');
  g.DBG.noRender=true;g.DBG.steps=0;
  const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+code}));
  const log=[];
  window.__bot=(pl,I)=>{
    const d=e=>e.pos.distanceTo(pl.pos);
    const e=g.enemies.filter(e=>!e.dead&&e.spawnT<=0).sort((a,b)=>d(a)-d(b))[0];
    if(!e)return I;
    pl.aim.copy(e.pos);
    const l=d(e)||1;
    I.fire=true;I.q=l<3.4;I.e=I.r=true;
    I.mx=(e.pos.x-pl.pos.x)/l;I.mz=(e.pos.z-pl.pos.z)/l;
    if(l<2.3)I.mx=I.mz=0;
    if(e.technique&&!e.technique.struck){
      const t=e.technique;
      I.shield=t.stages[t.index].warn-t.elapsed<.22;
    }
    if(e.rush||e.prep)I.shield=true;
    return I;
  };
  // Visita Capela e Mercado, depois as duas rotas até o Tribunal.
  const plan=['F','V','T','F','B','T','V','F','F','F','T','V','V','F','F','F','F'];
  for(let j=0;j<24000&&g.S.mode==='play';j++){
    g.tick(.05);
    if(route.textContent.includes('F ·')&&plan.length){
      const cmd=plan.shift();
      log.push([route.textContent.split('　')[0],Math.ceil(p.hp),Math.round(g.S.time),cmd]);
      key(cmd);
    }
    if(p.dead)break;
  }
  return {log,kills:g.S.kills,time:g.S.time,dead:p.dead,mode:g.S.mode,rooms:g.S.rooms};
}
