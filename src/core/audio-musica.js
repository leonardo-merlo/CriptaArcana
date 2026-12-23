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
// Exploração por sala. `r` são as raízes dos oito compassos, `voz` conduz a melodia e `cala` são compassos só com o ambiente.
const pedraPasseios=[
  {bpm:58,r:[0,0,-4,-5,0,-7,-4,-5],voz:'citara',eco:'sino',m:['cripta','resposta'],cala:[7]},
  {bpm:50,r:[3,3,-2,-2,-4,-4,-5,-5],voz:'sino',eco:'sino',m:['desce','sobe'],cala:[1,3,6,7],manto:.8},
  {bpm:54,r:[-5,-5,-5,-4,-7,-7,-5,-5],voz:'citara',eco:'citara',m:['resposta','cripta'],cala:[2,3,6],manto:.5},
  {bpm:46,r:[-3,-3,-2,-2,-3,-3,-9,-9],voz:'sino',eco:'elo',m:['ossos','desce'],cala:[1,4,5],coro:true},
  {bpm:66,r:[-7,-7,-4,-4,-7,-7,-2,-5],voz:'citara',eco:'ferro',m:['marcha','sobe'],cala:[3,7],pulso:'ferro'},
  {bpm:54,r:[0,0,0,0,0,0,0,0],voz:'sino',eco:'sino',m:['cripta','cripta'],cala:[7]},
  {bpm:92,r:[-4,-4,1,1,-4,-4,3,1],voz:'citara',eco:'citara',m:['feira','feira'],cala:[7],manto:.4,danca:true},
  {bpm:60,r:[-2,-2,1,1,-2,-2,-4,-5],voz:'sino',eco:'citara',m:['sobe','resposta'],cala:[2,5,6],manto:.7},
  {bpm:52,r:[-7,-7,-7,-6,-7,-7,-2,-2],voz:'citara',eco:'sino',m:['marcha','cripta'],cala:[3,6],pulso:'tambor',coro:true},
  {bpm:52,r:[-12,-12,-11,-11,-12,-12,-9,-7],voz:'sino',eco:'sino',m:['ossos','cripta'],cala:[1,3,5],pulso:'tambor',coro:true}
];
function pedraPasseio(d){
  return {bpm:d.bpm,entra:1.6,sai:1.1,compassos:8,toca(p,t,i,volta){
    const c=p>>4,s=p&15,raiz=d.r[c],m=pedraMotivos[d.m[volta%2]];
    // Uma volta em cada três é quase só ambiente: a sala respira e a melodia volta como novidade.
    const cala=d.cala.includes(c)||volta%3===2&&c>1,comp=60/d.bpm*4;
    if(!s&&(!cala||c%2===0))(d.coro?i.coro:i.manto)([raiz-12,raiz-5,...(volta%2?[raiz+3]:[raiz])],t,comp,(d.coro?.035:.045)*(d.manto??1)*(cala?.6:1));
    if(cala)return;
    if(d.pulso&&(s===0||s===10&&c%2))i.bate(d.pulso,t,d.pulso==='ferro'?.11:.26,d.pulso==='ferro'?.62:.78);
    if(d.danca){
      if(s%4===0)i.bate('elo',t,.12,1.3);
      if([0,6,8,14].includes(s))i.bate('citara',t,.22,2**((raiz+[0,0,7,4][[0,6,8,14].indexOf(s)]-12)/12));
    }
    const segunda=c%4>1;
    pedraFrase(p,raiz+(segunda?0:-12)+(volta%4===3?12:0),n=>i.bate(segunda?d.eco:d.voz,t,(segunda?.4:.7)*(d.danca?.6:1),n),m);
  }};
}
// Combate por sala: quatro levadas, cada uma com três voltas diferentes antes de repetir.
const pedraLevadas={
  correntes:{bpm:108,r:[0,0,-4,-5,0,1,-4,-5],baixo:[0,3,6,8,11,14],tambor:[0,6,8],caixa:[4,12],elo:2,m:['cripta','resposta','sobe']},
  ponte:{bpm:98,r:[3,3,-2,-2,-4,-4,-5,-1],baixo:[0,6,12],tambor:[0,3,6,9,12],caixa:[6],elo:3,m:['desce','sobe','cripta'],citara:[0,3,6,7,3,12]},
  ossos:{bpm:92,r:[-3,-3,-2,-2,-3,-3,3,-9],baixo:[0,10],tambor:[0,7,10],caixa:[],elo:3,m:['ossos','desce','ossos'],sino:true,coro:true},
  forja:{bpm:122,r:[-7,-7,-4,-4,-7,-5,-2,-5],baixo:[0,2,4,6,8,10,12,14],tambor:[0,4,8,12],caixa:[4,12,15],elo:4,ferro:[2,7,10],m:['marcha','cripta','marcha']},
  juizo:{bpm:86,r:[-7,-7,-6,-6,-7,-4,-2,-6],baixo:[0,3,8,11],tambor:[0,3,8],caixa:[12],elo:4,ferro:[8],m:['marcha','ossos','resposta'],coro:true}
};
function pedraLevada(d){
  return {bpm:d.bpm,entra:.03,sai:.35,compassos:8,toca(p,t,i,volta){
    const c=p>>4,s=p&15,v=volta%3,passo=60/d.bpm/4,raiz=d.r[c]+(v===2&&c>3?12*(c%2):0);
    // Segunda volta tira a caixa e abre espaço. Terceira dobra o tambor e sobe a melodia.
    const respira=v===1&&c<2,vira=c===7;
    if(d.baixo.includes(s)&&!respira)i.baixo(raiz-24+(s>12&&c%2?1:0),t,passo*(d.baixo.length>6?1.3:2.1),s%8?.33:.46);
    if(d.tambor.includes(s)||vira&&s>11||v===2&&s===14)i.bate('tambor',t,(s?.42:.68)*(respira?.6:1));
    if(d.caixa.includes(s)&&v!==1||vira&&s>13)i.bate('caixa',t,s===15?.22:.4);
    if(s%d.elo===0&&!(v===1&&c%2))i.bate('elo',t,s%4?.22:.13,v===2?1.2:1);
    if(d.ferro?.includes(s)&&!respira)i.bate('ferro',t,.2,s===7?1.1:.8);
    if(d.citara&&s%2===0&&v!==1)i.bate('citara',t,.2,2**((raiz+d.citara[(s>>1)%6]-12)/12));
    if(d.sino&&s===6&&c%2)i.bate('sino',t,.2,2**((raiz+6)/12));
    if(!d.citara&&(c<2||c===4)&&(s===0||s===3||s===6))for(const n of [0,3,7])i.corda(raiz-12+n,t,passo*1.7,.08,.008);
    if(!s)(d.coro?i.coro:i.manto)([raiz-12,raiz-5],t,60/d.bpm*4.3,d.coro?.045:.055);
    const canta=v===0?c%4>1:v===1?c>3:c>1;
    if(canta)pedraFrase(p,(d.coro?-12:0)+(v===2?d.r[c]:0),(n,k)=>v===1?i.bate('sino',t,.3,n):i.corda(k,t,passo*4.6,.16,.03),pedraMotivos[d.m[v]]);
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
  chefe1:{bpm:88,vol:.8,entra:.03,sai:.35,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,d=60/88/4,raiz=[0,0,-4,-4,0,0,1,-5][c];
    if([0,3,8].includes(s))i.bate('tambor',t,s===3?.4:.82,.88);
    if(s===4||s===12)i.bate('ferro',t,.4,.5);
    if(s===14||s===15)i.bate('elo',t,.38,.7);
    pedraFrase(p,-24,(n,k)=>i.baixo(k,t,d*(s===6?2.2:5.4),.52));
    if(!s)i.coro([raiz-12,raiz-5,raiz+3],t,60/88*4.2,.075);
    if(c>3)pedraFrase(p,-12,(n,k)=>i.corda(k,t,d*(s===6?2:5.6),.15,.04));
  }},
  chefe2:{bpm:102,vol:.95,entra:.03,sai:.35,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,d=60/102/4,raiz=[0,0,1,1,0,0,-4,-5][c];
    if([0,3,6,10].includes(s))i.bate('tambor',t,s?.46:.78);
    if(s===4||s===12)i.bate('ferro',t,.36,.62);
    if(s%2===0){i.baixo(raiz-24,t,d*1.6,s%8?.32:.46);i.bate('elo',t,.27,1.15);}
    if(s%2===0)i.bate('sino',t,.11+.05*(s%8===0),2**((raiz+[0,3,8,7,3,7,2,3][s>>1])/12)*2);
    if(!s)i.coro([raiz-12,raiz-6,raiz+3],t,60/102*4.2,.075);
    pedraFrase(p,c>3?5:0,(n,k)=>i.corda(k,t,d*(s===6?2:5.4),.17,.03));
  }},
  chefe3:{bpm:128,vol:1.25,entra:.03,sai:.35,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,d=60/128/4,sobe=[0,0,1,1,3,3,6,7][c];
    i.baixo(sobe%5-24+(s%4===3?1:0),t,d*.9,s%4?.24:.42);
    if([0,3,6,8,10,13].includes(s))i.bate('tambor',t,s%8?.5:.84,1.06);
    if(s===4||s===12||c%2&&s>13)i.bate('caixa',t,.5);
    if(s===4||s===12)i.bate('ferro',t,.36,.75);
    if(s%2)i.bate('elo',t,.28,1.25);
    [[0,0],[3,3],[4,2],[8,8],[11,7]].forEach(([k,n])=>k===s&&i.corda(n+sobe,t,d*(k===8||!k?2.9:1.2),.2,.012));
    if(!s)i.coro([sobe-12,sobe-6,sobe],t,60/128*4.2,.09);
  }},
  capela:{bpm:54,vol:1.2,entra:1.8,sai:1.1,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,acorde=[[-4,3,7],[-9,-2,3],[-7,0,5],[0,3,7]][c&3];
    if(!s)i.manto([acorde[0]-12,acorde[1],acorde[2]],t,60/54*4.5,.05);
    if(s%2===0&&(c&3)!==3||s<8&&s%2===0)i.bate('citara',t,.17+.06*(s===0),2**((acorde[[0,1,2,1,2,1,0,1][s>>1]]+(s===8?12:0))/12));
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
    baixo(n,t,dur,vol){voz([n],'sawtooth',t,dur,vol*.5,.012,.05,780,[0]);voz([n],'sine',t,dur,vol*.4,.012,.06,900,[0]);},
    corda:(n,t,dur,vol,ataque)=>voz([n],'sawtooth',t,dur,vol,ataque,.09,2100,[-7,6]),
    manto:(notas,t,dur,vol)=>voz(notas,'triangle',t,dur,vol,Math.min(1.1,dur*.24),1.3,900,[-5,5]),
    coro:(notas,t,dur,vol)=>voz(notas,'sawtooth',t,dur,vol,.16,.45,760,[-9,8])
  };
}
function pedraEstadoMusical(){
  const limpo=X.cleared.has(X.room);
  if(players.length&&players.every(p=>p.dead))return 'derrota';
  if(X.room===9&&X.boss?.dead&&limpo)return 'vitoria';
  if(S.mode==='end')return 'silencio';
  if(X.room===9&&(X.boss?!X.boss.dead:!limpo))return 'chefe'+(X.boss?.phase||1);
  if(X.room===5&&!enemies.length)return 'capela';
  return enemies.some(e=>!e.dead)||!limpo&&pedraWaves[X.room].length?'levada:'+pedraTrilhaSala[X.room]:'passeio:'+X.room;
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
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+e.entra);g.connect(rig.musica);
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
