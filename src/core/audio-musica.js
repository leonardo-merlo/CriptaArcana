// Regra da mistura: no máximo quatro vozes por vez. Um manto, um grave, um pulso e uma melodia com pausas.
// Trilha adaptativa em lá menor. O motivo da cripta (lá, dó, si, fá, mi) atravessa todos os estados.
// Cada estado escreve notas em semicolcheias: toca(passo, t, i). `i` são os instrumentos ligados à camada do estado.
const pedraAdianta=.35;
const pedraFraseMotivo=[[0,0],[6,3],[8,2],[16,8],[22,7]];
// Motivos: o da cripta e respostas a ele. Cada sala usa um par próprio.
const pedraMotivos={
  cripta:pedraFraseMotivo,
  resposta:[[0,7],[4,8],[8,3],[14,2],[16,0]],
  sobe:[[0,0],[4,2],[8,3],[12,7],[20,8],[24,7]],
  desce:[[2,12],[8,8],[12,7],[18,3],[26,2]],
  ossos:[[0,0],[3,1],[10,6],[16,5],[23,1]],
  marcha:[[0,0],[2,0],[6,3],[8,7],[16,5],[22,3],[24,2]],
  feira:[[0,0],[3,4],[6,7],[8,9],[12,7],[16,5],[20,4],[24,2],[28,0]]
};
// Exploração por sala. `r` são as raízes dos oito compassos, `voz` conduz a melodia e `canta` são os compassos em que ela aparece.
const pedraPasseios=[
  {bpm:56,r:[0,0,-4,-4,0,0,-5,-5],voz:'citara',m:['cripta','resposta'],canta:[0,1,4,5]},
  {bpm:50,r:[3,3,-2,-2,-4,-4,-5,-5],voz:'sino',m:['desce','sobe'],canta:[0,1,4]},
  {bpm:52,r:[-5,-5,-4,-4,-7,-7,-5,-5],voz:'citara',m:['resposta','cripta'],canta:[0,1,5]},
  {bpm:46,r:[-3,-3,-2,-2,-3,-3,-7,-7],voz:'sino',m:['ossos','desce'],canta:[0,1]},
  {bpm:56,r:[-7,-7,-4,-4,-7,-7,-5,-5],voz:'citara',m:['resposta','sobe'],canta:[0,1,4]},
  {bpm:54,r:[0,0,0,0,0,0,0,0],voz:'sino',m:['cripta','cripta'],canta:[0,1]},
  {bpm:76,r:[-4,-4,1,1,-4,-4,3,3],voz:'citara',m:['feira','sobe'],canta:[0,1,4,5]},
  {bpm:54,r:[-2,-2,1,1,-2,-2,-5,-5],voz:'sino',m:['sobe','resposta'],canta:[0,1,4]},
  {bpm:50,r:[-7,-7,-7,-7,-6,-6,-2,-2],voz:'citara',m:['resposta','cripta'],canta:[0,1]},
  {bpm:48,r:[-12,-12,-11,-11,-12,-12,-9,-9],voz:'sino',m:['ossos','cripta'],canta:[0,1]}
];
function pedraPasseio(d){
  return {bpm:d.bpm,vol:.8,entra:2.4,sai:1.4,compassos:8,toca(p,t,i,volta){
    const c=p>>4,s=p&15,raiz=d.r[c];
    // O manto troca a cada dois compassos e se funde no seguinte.
    if(!s&&c%2===0)i.manto([raiz-12,raiz-5,raiz],t,60/d.bpm*8,.034);
    // Uma volta em cada três é só o manto: a sala respira e a melodia volta como novidade.
    if(volta%3===2||!d.canta.includes(c))return;
    pedraFrase(p,raiz-(d.voz==='citara'?0:12),n=>i.bate(d.voz,t,d.voz==='citara'?.42:.3,n),pedraMotivos[d.m[volta%2]]);
  }};
}
// Combate por sala: pulso de tambor, grave longo e manto. A melodia canta quatro compassos e cala quatro.
const pedraLevadas={
  correntes:{bpm:84,r:[0,0,-4,-4,0,0,-5,-5],tambor:[0,8],m:['cripta','resposta']},
  ponte:{bpm:80,r:[3,3,-2,-2,-4,-4,-5,-5],tambor:[0,10],m:['desce','sobe']},
  ossos:{bpm:72,r:[-3,-3,-2,-2,-3,-3,-7,-7],tambor:[0,7],m:['ossos','desce'],voz:'sino'},
  forja:{bpm:92,r:[-7,-7,-4,-4,-7,-7,-5,-5],tambor:[0,6,8],m:['marcha','cripta']},
  juizo:{bpm:76,r:[-7,-7,-6,-6,-7,-7,-2,-2],tambor:[0,3,8],m:['resposta','ossos'],voz:'sino'}
};
function pedraLevada(d){
  return {bpm:d.bpm,vol:.85,entra:.4,sai:.8,compassos:8,toca(p,t,i,volta){
    const c=p>>4,s=p&15,tempo=60/d.bpm,raiz=d.r[c],par=volta%2;
    if(d.tambor.includes(s))i.bate('tambor',t,s?.26:.42,.9);
    if(!s||s===8)i.baixo(raiz-24,t,tempo*1.7,s?.1:.15);
    if(!s&&c%2===0)i.manto([raiz-12,raiz-5,raiz],t,tempo*8,.045);
    if((par?c>3:c<4)&&volta%3!==2)pedraFrase(p,raiz-(d.voz?12:0),n=>i.bate(d.voz||'citara',t,d.voz?.32:.5,n),pedraMotivos[d.m[par]]);
  }};
}
const pedraTrilhaSala=['correntes','ponte','correntes','ossos','forja','correntes','ponte','ponte','juizo','juizo'];
const pedraTemas={};
function pedraTema(nome){
  if(pedraEstados[nome])return pedraEstados[nome];
  const [tipo,sala]=nome.split(':');
  return pedraTemas[nome]??=tipo==='passeio'?pedraPasseio(pedraPasseios[sala]):pedraLevada(pedraLevadas[sala]);
}
const pedraEstados={
  chefe1:{bpm:80,vol:.8,entra:.4,sai:.8,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,b=60/80,raiz=[0,0,-4,-4,0,0,1,-5][c];
    if(s===0||s===3||s===8)i.bate('tambor',t,s===3?.26:.52,.85);
    if(!s||s===8)i.baixo(raiz-24,t,b*1.7,.2);
    if(!s)i.coro([raiz-12,raiz-5],t,b*4.1,.05);
    if(c>3)pedraFrase(p,-12,(n,k)=>i.corda(k,t,b*1.3,.1,.09));
  }},
  chefe2:{bpm:92,vol:.82,entra:.4,sai:.8,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,b=60/92,raiz=[0,0,1,1,0,0,-4,-5][c];
    if([0,3,8,10].includes(s))i.bate('tambor',t,s%8?.28:.54,.9);
    if(s%8===0)i.baixo(raiz-24,t,b*1.7,.21);
    if(!s)i.coro([raiz-12,raiz-6],t,b*4.1,.055);
    pedraFrase(p,c>3?0:-12,(n,k)=>i.corda(k,t,b*1.3,.11,.07));
  }},
  chefe3:{bpm:104,vol:.85,entra:.4,sai:.8,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,b=60/104,raiz=[0,0,1,1,3,3,1,-5][c];
    if([0,3,6,8,12].includes(s))i.bate('tambor',t,s%8?.32:.58,.95);
    if(s%4===0)i.baixo(raiz-24,t,b*.85,s%8?.16:.22);
    if(!s)i.coro([raiz-12,raiz-5,raiz],t,b*4.1,.055);
    if(c%4<2)pedraFrase(p,0,(n,k)=>i.corda(k,t,b*1.2,.12,.05),pedraMotivos.resposta);
  }},
  capela:{bpm:54,vol:.95,entra:1.8,sai:1.1,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,acorde=[[-4,3,7],[-9,-2,3],[-7,0,5],[0,3,7]][c&3];
    if(!s)i.manto([acorde[0]-12,acorde[1],acorde[2]],t,60/54*4.5,.05);
    if(s%4===0&&(c&3)!==3)i.bate('citara',t,.17+.06*(s===0),2**((acorde[[0,1,2,1,2,1,0,1][s>>1]]+(s===8?12:0))/12));
    if(c>1&&c<4)pedraFrase(p,0,n=>i.bate('sino',t,.2,n*2));
    if(c>5)pedraFrase(p,0,n=>i.bate('sino',t,.16,n));
  }},
  vitoria:{bpm:84,entra:.03,sai:.8,compassos:4,uma:true,toca(p,t,i){
    const d=60/84/4;
    [[0,0],[3,3],[4,2],[8,8],[14,7],[16,12]].forEach(([k,n])=>{
      if(k===p){const dur=d*(k===16?20:k===3?1.4:4.4);i.corda(n,t,dur,.19,.02);i.corda(n-12,t,dur,.13,.02);i.bate('sino',t,.34,2**(n/12));}
    });
    const h={0:[-24,-12,-5],8:[-28,-16,-9],14:[-29,-13,-10],16:[-24,-12,-8,-5,4]}[p];
    if(h)i.coro(h,t,d*(p===16?24:p===14?2.4:7),.085);
    if([0,8,14,16].includes(p))i.bate('tambor',t,.8);
    if(p>15&&p<32&&p%2===0)i.bate('citara',t,.3,2**([0,4,7,12,16,12,7,4][(p-16)>>1]/12));
  }},
  derrota:{bpm:50,entra:.05,sai:.8,compassos:3,uma:true,toca(p,t,i){
    const d=60/50/4;
    [[0,0],[4,3],[6,2],[10,-4],[14,-5],[20,-12]].forEach(([k,n])=>k===p&&i.bate('sino',t,.4,2**((n-12)/12)));
    if(p===0)i.manto([-24,-17,-9],t,d*11,.08);
    if(p===10)i.manto([-28,-16,-9],t,d*6.6,.08);
    if(p===16)i.manto([-24,-17,-12],t,d*24,.08);
    if(p===0||p===20)i.bate('tambor',t,.6,.66);
  }},
  silencio:{bpm:60,entra:.1,sai:.5,compassos:1,toca(){}}
};
function pedraFrase(passo,desloca,faz,motivo=pedraFraseMotivo){
  const k=passo&31;
  for(const [em,n] of motivo)if(em===k)faz(2**((n+desloca)/12),n+desloca);
}
function pedraInstrumentos(rig,g){
  const {ctx}=rig;
  const voz=(notas,tipo,t,dur,vol,ataque,solta,corte,desafina)=>{
    const f=ctx.createBiquadFilter(),e=ctx.createGain(),p=e.gain,fim=t+Math.max(dur,ataque+.02);
    f.type='lowpass';f.frequency.setValueAtTime(corte*.6,t);f.frequency.linearRampToValueAtTime(corte,t+ataque);f.frequency.linearRampToValueAtTime(corte*.55,fim+solta);f.Q.value=.8;
    p.setValueAtTime(0,t);p.linearRampToValueAtTime(vol,t+ataque);p.setValueAtTime(vol,fim);p.linearRampToValueAtTime(0,fim+solta);
    for(const n of notas)for(const cents of desafina){
      const o=ctx.createOscillator();o.type=tipo;o.frequency.value=pedraNota(n);o.detune.value=cents;o.connect(f);o.start(t);o.stop(fim+solta+.02);
    }
    f.connect(e).connect(g);
  };
  return {
    bate:(nome,t,vol,tom=1)=>pedraToca(rig,'mus-'+nome,g,t,vol*(.92+.16*rig.sorte()),tom),
    baixo(n,t,dur,vol){voz([n],'triangle',t,dur,vol*.5,.03,.22,520,[0]);voz([n],'sine',t,dur,vol*.5,.03,.25,900,[0]);},
    corda:(n,t,dur,vol,ataque)=>voz([n],'triangle',t,dur,vol*1.5,ataque,.35,1500,[-5,4]),
    manto:(notas,t,dur,vol)=>voz(notas,'triangle',t,dur,vol,Math.min(1.8,dur*.3),2.2,700,[-4,4]),
    coro:(notas,t,dur,vol)=>voz(notas,'sawtooth',t,dur,vol*.8,.5,.9,480,[-6,5])
  };
}
function pedraEstadoMusical(){
  const limpo=X.cleared.has(X.room);
  if(players.length&&players.every(p=>p.dead))return 'derrota';
  if((X.room===9||esgotos)&&X.boss?.dead&&limpo)return 'vitoria';
  if(S.mode==='end')return 'silencio';
  if(acampamento)return 'aca-calma';
  if(floresta)return flrMusica(limpo);
  if(deserto)return desMusica(limpo);
  if(geleira)return gelMusica(limpo);
  if(esgotos)return X.boss&&!X.boss.dead?'esg-vexa'+(X.boss.phase||1):limpo?'esg-calma':'esg-luta';
  if(X.room===9&&(X.boss?!X.boss.dead:!limpo))return 'chefe'+(X.boss?.phase||1);
  if(X.room===5&&!enemies.length)return 'capela';
  return enemies.some(e=>!e.dead)||!limpo&&pedraWaves[X.room].length?'levada:'+pedraTrilhaSala[X.room]:'passeio:'+X.room;
}
// Mistério: de vez em quando, na exploração, a trilha recua e um trecho lento sobe, chega perto e volta para o fundo.
// Um manto e um sino, em lá menor com a sexta e a segunda abaixadas. Nunca entra em luta nem em chefe, e sai logo se uma começar.
const pedraMisterios=[[[1,12],[4.5,15],[7,14],[11,20],[14.5,19]],[[1.5,7],[5.5,8],[9.5,13],[13,12]],[[1,0],[5,7],[8.5,8],[10,7],[14.5,3]]];
const pedraMisterioDura=20,pedraTrilhaCalma=estado=>/^passeio:|calma|oasis|refugio|druida|^capela/.test(estado);
function pedraMisterio(rig,estado,agora){
  const m=rig.misterio??={em:0,vez:0,toca:null},calma=pedraTrilhaCalma(estado);
  if(!calma)m.em=0;else if(!m.em)m.em=agora+9+7*rig.sorte();
  if(m.toca&&(!calma||agora>m.toca.fim)){
    const {g,fim}=m.toca;m.toca=null;
    if(agora<fim){g.gain.cancelAndHoldAtTime?.(agora);g.gain.setTargetAtTime(0,agora,.35);rig.trilhaCede.gain.cancelAndHoldAtTime?.(agora);rig.trilhaCede.gain.setTargetAtTime(1,agora,.3);}
    setTimeout(()=>g.disconnect(),3000);
  }
  if(m.toca||!calma||agora<m.em)return;
  const g=rig.ctx.createGain(),i=pedraInstrumentos(rig,g),t=agora+.05,v=g.gain,c=rig.trilhaCede.gain,fim=t+pedraMisterioDura;
  v.setValueAtTime(0,t);v.linearRampToValueAtTime(.42,t+5);v.linearRampToValueAtTime(.75,t+11);v.linearRampToValueAtTime(0,fim);
  c.setValueAtTime(1,t);c.linearRampToValueAtTime(.18,t+3.5);c.setValueAtTime(.18,fim-4);c.linearRampToValueAtTime(1,fim+2);
  g.connect(rig.musica);
  [[-12,-5,0],[-12,-4,0],[-11,-4,1],[-12,-5,0]].forEach((notas,n)=>i.manto(notas,t+4.4*n,4.4,.055));
  for(const [em,n] of pedraMisterios[m.vez++%pedraMisterios.length])i.bate('sino',t+em,.3,2**((n-12)/12));
  m.toca={g,fim};m.em=fim+28+32*rig.sorte();
}
// Agenda as notas dos próximos instantes. Trocas de estado esperam a próxima batida da camada em curso.
function pedraTrilha(rig,estado,agora){
  const m=rig.trilha??={atual:null,saindo:[]};
  if(m.atual?.nome!==estado){
    const velha=m.atual;let t=agora+.06;
    if(velha){
      const batida=60/pedraTema(velha.nome).bpm;
      t=velha.t0+Math.ceil(Math.max(0,t-velha.t0)/batida)*batida;
      const p=velha.g.gain,sai=pedraTema(velha.nome).sai;
      // Se a camada ainda estava entrando, a saída parte do volume em que ela estiver.
      if(t>velha.t0+velha.entra){p.setValueAtTime(velha.vol,t);}else p.cancelAndHoldAtTime?.(t);
      p.setTargetAtTime(0,t,sai);
      velha.fim=t+sai*7;m.saindo.push(velha);
    }
    const e=pedraTema(estado),vol=e.vol||1,g=rig.ctx.createGain();
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+e.entra);g.connect(rig.trilhaCede);
    m.atual={nome:estado,g,t0:t,passo:0,vol,entra:e.entra,i:pedraInstrumentos(rig,g)};
  }
  for(let i=m.saindo.length-1;i>=0;i--)if(agora>m.saindo[i].fim){m.saindo[i].g.disconnect();m.saindo.splice(i,1);}
  const a=m.atual,e=pedraTema(a.nome),d=60/e.bpm/4,total=e.compassos*16;
  // Quadro muito atrasado: pula para o presente, sem despejar as notas perdidas.
  const atraso=Math.floor((agora-a.t0)/d)-a.passo;
  if(atraso>2)a.passo+=atraso;
  while(a.t0+a.passo*d<agora+pedraAdianta){
    const t=a.t0+a.passo*d;
    if(!e.uma||a.passo<total)e.toca(a.passo%total,Math.max(t,agora),a.i,Math.floor(a.passo/total));
    a.passo++;
  }
}
