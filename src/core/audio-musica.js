// Trilha adaptativa em lá menor. O motivo da cripta (lá, dó, si, fá, mi) atravessa todos os estados.
// Cada estado escreve notas em semicolcheias: toca(passo, t, i). `i` são os instrumentos ligados à camada do estado.
const pedraAdianta=.35;
const pedraFraseMotivo=[[0,0],[6,3],[8,2],[16,8],[22,7]];
const pedraEstados={
  exploracao:{bpm:58,entra:1.6,sai:1.1,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,raiz=[0,0,-4,-5,0,-7,-4,-5][c];
    if(!s){i.manto([raiz-12,raiz-5,raiz],t,4.14,.045);i.manto([raiz-24],t,4.14,.05);if(c%2)i.bate('tambor',t,.24,.78);}
    if(c<2)pedraFrase(p,-12,n=>i.bate('citara',t,.8,n));
    if(c===3&&(s===4||s===10))i.bate('citara',t,.3,2**((s===4?-5:-1)/12));
    if(c>3&&c<6)pedraFrase(p,0,n=>i.bate('sino',t,.44,n));
    if(c===7)[[0,-5],[4,-1],[8,2]].forEach(([k,n])=>k===s&&i.bate('citara',t,.32,2**(n/12)));
  }},
  combate:{bpm:108,entra:.03,sai:.35,compassos:8,toca(p,t,i){
    const c=p>>4,s=p&15,raiz=[0,0,-4,-5,0,1,-4,-5][c],d=60/108/4;
    if([0,3,6,8,11,14].includes(s))i.baixo(raiz-24+(s===14&&c%2?1:0),t,d*2.1,s%8?.34:.46);
    if([0,6,8].includes(s)||c%4===3&&s>11)i.bate('tambor',t,s?.42:.68);
    if(s===4||s===12||c%2&&s===15)i.bate('caixa',t,s===15?.22:.42);
    if(s%2===0)i.bate('elo',t,s%4?.24:.13,1);
    if(c%4===2&&s===12)i.bate('ferro',t,.2,.8);
    if(c<2||c===4)if(s===0||s===3||s===6)for(const n of [0,3,7])i.corda(raiz-12+n,t,d*1.7,.085,.008);
    if(c%4>1)pedraFrase(p,0,(n,k)=>i.corda(k,t,d*(5+(s===6?-3:0)),.17,.03));
    if(!s)i.manto([raiz-12,raiz-5],t,60/108*4.3,.055);
  }},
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
function pedraFrase(passo,desloca,faz){
  const k=passo&31;
  for(const [em,n] of pedraFraseMotivo)if(em===k)faz(2**((n+desloca)/12),n+desloca);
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
  if(players[0]?.dead)return 'derrota';
  if(X.room===9&&X.boss?.dead&&limpo)return 'vitoria';
  if(S.mode==='end')return 'silencio';
  if(X.room===9&&(X.boss?!X.boss.dead:!limpo))return 'chefe'+(X.boss?.phase||1);
  if(X.room===5&&!enemies.length)return 'capela';
  return enemies.some(e=>!e.dead)||!limpo&&pedraWaves[X.room].length?'combate':'exploracao';
}
// Agenda as notas dos próximos instantes. Trocas de estado esperam a próxima batida da camada em curso.
function pedraTrilha(rig,estado,agora){
  const m=rig.trilha??={atual:null,saindo:[]};
  if(m.atual?.nome!==estado){
    const velha=m.atual;let t=agora+.06;
    if(velha){
      const batida=60/pedraEstados[velha.nome].bpm;
      t=velha.t0+Math.ceil(Math.max(0,t-velha.t0)/batida)*batida;
      const p=velha.g.gain,sai=pedraEstados[velha.nome].sai;
      // Se a camada ainda estava entrando, a saída parte do volume em que ela estiver.
      if(t>velha.t0+velha.entra){p.setValueAtTime(velha.vol,t);}else p.cancelAndHoldAtTime?.(t);
      p.setTargetAtTime(0,t,sai);
      velha.fim=t+sai*7;m.saindo.push(velha);
    }
    const e=pedraEstados[estado],vol=e.vol||1,g=rig.ctx.createGain();
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+e.entra);g.connect(rig.musica);
    m.atual={nome:estado,g,t0:t,passo:0,vol,entra:e.entra,i:pedraInstrumentos(rig,g)};
  }
  for(let i=m.saindo.length-1;i>=0;i--)if(agora>m.saindo[i].fim){m.saindo[i].g.disconnect();m.saindo.splice(i,1);}
  const a=m.atual,e=pedraEstados[a.nome],d=60/e.bpm/4,total=e.compassos*16;
  // Quadro muito atrasado: pula para o presente, sem despejar as notas perdidas.
  const atraso=Math.floor((agora-a.t0)/d)-a.passo;
  if(atraso>2)a.passo+=atraso;
  while(a.t0+a.passo*d<agora+pedraAdianta){
    const t=a.t0+a.passo*d;
    if(!e.uma||a.passo<total)e.toca(a.passo%total,Math.max(t,agora),a.i);
    a.passo++;
  }
}
