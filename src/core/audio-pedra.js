// Som da expedição, todo sintetizado. Não há gravações externas.
//   audio-receitas.js   timbres          audio-musica.js   trilha adaptativa
//   efeitos ─┐                       ┌─ reverberação ─┐
//   música ──┼─ cessão nos golpes ───┴────────────────┴─ pausa ─ compressor ─ teto ─ mudo ─ saída
//   ambiente ┘
let pedraAudio;
let pedraRig;
const pedraVozes=20;
// Volumes escolhidos pelo jogador. Música em zero deixa só o som do lugar.
function pedraVolumes(){
  const r=pedraRig;if(!r)return;
  const t=r.ctx.currentTime,v=(g,x)=>g.gain.setTargetAtTime(x,t,.08);
  v(r.efeitos,1.15*pedraAjustes.efeitos/.9);v(r.musica,.34*pedraAjustes.musica/.7);
  v(r.ambiente,pedraAjustes.ambiente/.8*(pedraAjustes.musica?1:1.35));
}
// Desliga e religa a música sem perder o volume escolhido.
function pedraMusicaAlterna(){
  const liga=!pedraAjustes.musica;
  if(!liga)pedraGuarda('musicaAntes',pedraAjustes.musica);
  pedraGuarda('musica',liga?pedraAjustes.musicaAntes||.7:0);pedraVolumes();
}
const pedraAudivel=ctx=>ctx.state==='running'||!!ctx.startRendering;

function pedraMontaRig(ctx){
  const no=(v,destino)=>{const g=ctx.createGain();g.gain.value=v;if(destino)g.connect(destino);return g;};
  const mudo=no(1,ctx.destination),teto=ctx.createWaveShaper(),antes=no(.5,teto),comp=ctx.createDynamicsCompressor(),abafa=ctx.createBiquadFilter();
  // Curva reta até .6 e joelho suave até .89: nenhuma soma de vozes passa de 0 dBFS.
  teto.curve=Float32Array.from({length:4097},(_,i)=>{
    const v=(i-2048)/1024,a=Math.abs(v);
    return Math.sign(v)*(a<.6?a:.6+.29*Math.tanh((a-.6)/.29));
  });
  teto.connect(mudo);
  comp.threshold.value=-15;comp.knee.value=9;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.17;
  comp.connect(no(.62,antes));
  abafa.type='lowpass';abafa.frequency.value=20000;abafa.Q.value=.4;
  const chao=ctx.createBiquadFilter();chao.type='highpass';chao.frequency.value=34;
  const geral=no(1,abafa);abafa.connect(chao).connect(comp);
  const sala=ctx.createConvolver();sala.buffer=pedraEcoSala(ctx.sampleRate);sala.connect(no(.75,geral));
  const eco=no(1,sala),cede=no(1,geral),cedeAmb=no(1,geral);
  const r={ctx,mudo,abafa,geral,eco,cede,cedeAmb,efeitos:no(1.15*pedraAjustes.efeitos/.9,geral),musica:no(.34*pedraAjustes.musica/.7,cede),ambiente:no(pedraAjustes.ambiente/.8,cedeAmb),
    vozes:[],ultimo:{},cache:{},sorte:pedraSorte(97),trilha:null,calado:false,baixo:false};
  r.musica.connect(no(.3,eco));
  return r;
}
function pedraMesaDeSom(){
  if(!pedraAudio)return null;
  if(pedraRig?.ctx!==pedraAudio){
    // Navegador sem algum recurso de áudio: a partida segue muda.
    try{pedraRig=pedraMontaRig(pedraAudio);}catch(e){console.warn('Som indisponível',e);pedraAudio=undefined;return null;}
    if(!pedraAudio.startRendering)pedraGrava(pedraRig);
  }
  return pedraRig;
}
// Grava as receitas em segundo plano, uma por vez. Tocar uma gravação custa quatro nós em vez de dezenas.
async function pedraGrava(rig){
  for(const nome in pedraReceitas){
    const [dur,,{v=1}]=pedraReceitas[nome],prontas=[];
    for(let i=0;i<v;i++){
      try{prontas.push(await pedraRende(nome,i));}catch(e){console.warn('Som sem gravação',nome,e);break;}
      if(rig!==pedraRig)return;
    }
    if(prontas.length)rig.cache[nome]=prontas;
  }
}
async function pedraRende(nome,variante=0){
  await pedraFitasProntas;
  const taxa=44100,[dur,vol,,receita]=pedraReceitas[nome],off=new OfflineAudioContext(1,Math.ceil((dur+.05)*taxa),taxa);
  const g=off.createGain();g.gain.value=vol;g.connect(off.destination);
  receita(pedraMesa(off,g,0,1,variante+1));
  return off.startRendering();
}
// Toca uma receita em `t`. Sem gravação pronta, monta ao vivo. Devolve o instante em que termina.
function pedraToca(rig,nome,destino,t,vol=1,tom=1){
  const [dur,base,{v=1},receita]=pedraReceitas[nome],{ctx}=rig,g=ctx.createGain(),pronta=rig.cache[nome];
  g.connect(destino);
  if(pronta){
    const s=ctx.createBufferSource();s.buffer=pronta[Math.floor(rig.sorte()*pronta.length)];s.playbackRate.value=tom;
    g.gain.value=vol;s.connect(g);s.start(t);s.onended=()=>g.disconnect();
  }else{
    g.gain.value=vol*base;receita(pedraMesa(ctx,g,t,tom,1+Math.floor(rig.sorte()*v)));
  }
  return [g,t+dur/(pronta?tom:1)];
}
// Contrato de eventos sonoros. Nome desconhecido não quebra a partida.
function pedraSom(nome,{x,z,vol=1,tom=1}={}){
  if(CT.desl&&x!==undefined){x+=CT.desl.x;z=(z??0)+CT.desl.z;}
  const receita=pedraReceitas[nome],rig=receita&&!X?.mute&&pedraMesaDeSom();
  if(!rig||!pedraAudivel(rig.ctx))return;
  const {ctx,vozes,ultimo}=rig,agora=ctx.currentTime,{min=.045,pri=2,duck=0,eco=.22}=receita[2];
  const passou=agora-(ultimo[nome]??-9);
  if(passou<min)return;
  let lado=0,longe=0;
  const p=players[0];
  if(x!==undefined&&p){
    const dx=x-p.pos.x,dz=(z??p.pos.z)-p.pos.z;
    longe=Math.hypot(dx,dz);lado=clamp(dx/10,-.8,.8);
  }
  vol*=1/(1+(longe/9)**1.7);
  if(vol<.02)return;
  // Repetição colada do mesmo nome soma presença, não volume.
  if(passou<.22)vol*=.7;
  for(let i=vozes.length-1;i>=0;i--)if(vozes[i].fim<=agora)vozes.splice(i,1);
  if(vozes.length>=pedraVozes){
    let fraca=vozes[0];
    for(const v of vozes)if(v.pri<fraca.pri)fraca=v;
    if(fraca.pri>pri)return;
    fraca.saida.gain.cancelScheduledValues(agora);fraca.saida.gain.setTargetAtTime(0,agora,.012);vozes.splice(vozes.indexOf(fraca),1);
  }
  ultimo[nome]=agora;
  const pan=ctx.createStereoPanner(),saida=ctx.createGain(),envio=ctx.createGain();
  pan.pan.value=lado;saida.gain.value=1;envio.gain.value=eco*(1+Math.min(1.4,longe/9));
  pan.connect(saida);saida.connect(rig.efeitos);saida.connect(envio).connect(rig.eco);
  // Um som com defeito fica mudo. A partida nunca para por causa dele.
  let fim;
  try{[,fim]=pedraToca(rig,nome,pan,agora+.004*rig.sorte(),vol*(.9+.2*rig.sorte()),tom*(.955+.09*rig.sorte()));}
  catch(e){console.warn('Som com defeito',nome,e);saida.disconnect();return;}
  vozes.push({saida,fim,pri});
  if(duck*vol>.08)pedraCede(rig,duck*Math.min(1,vol),agora);
}
function pedraCede(rig,quanto,t){
  for(const [g,k] of [[rig.cede.gain,1],[rig.cedeAmb.gain,.6]]){
    g.cancelScheduledValues(t);g.setTargetAtTime(1-quanto*k,t,.012);g.setTargetAtTime(1,t+.16,.32);
  }
}
// Bipe das chamadas antigas, agora dentro da mistura.
function pedraNote(freq,dur,volume=.045){
  const rig=!X?.mute&&pedraMesaDeSom();
  if(!rig||!pedraAudivel(rig.ctx))return;
  const {ctx}=rig,osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
  osc.type=freq<200?'triangle':'sine';osc.frequency.value=freq;
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume,now+.004);
  gain.gain.exponentialRampToValueAtTime(.0001,now+Math.max(.01,dur));
  osc.connect(gain).connect(rig.efeitos);osc.start(now);osc.stop(now+Math.max(.01,dur));
}

// Camadas contínuas de cada sala e, em `ev`, os detalhes ocasionais [receita, espera mínima, espera máxima, volume].
const pedraAmbientes=[
  {vento:.1,tocha:.5,fundo:.3,ev:[['amb-corrente',9,18,.4],['amb-gota',5,11,.45,7.6,3]]},
  {vento:.8,tocha:.14,fundo:.45,ev:[['amb-corrente',5,11,.5],['amb-range',9,19,.35]]},
  {vento:.09,tocha:.2,fundo:.4,ev:[['amb-gota',.9,3.4,.8,-6.2,1.4],['amb-gota',2,6,.6,5.6,-2.2],['amb-corrente',8,16,.4],['amb-range',16,30,.25]]},
  {vento:.26,tocha:.16,fundo:.65,ev:[['amb-osso',7,15,.45],['amb-gota',4,9,.5,6.8,2.2]]},
  {vento:.05,forno:1,tocha:.85,fundo:.35,ev:[['amb-bigorna',6,13,.3],['amb-corrente',11,20,.3]]},
  {vento:.05,agua:1,tocha:.16,ev:[['amb-gota',2.5,7,.3]]},
  {vento:.09,tocha:1,fundo:.1,ev:[['amb-range',11,22,.22],['moeda',14,28,.1]]},
  {vento:.05,tocha:.22,fundo:.5,ev:[['moeda',10,22,.15],['amb-gota',4,10,.5,-5.6,2.6]]},
  {vento:.24,tocha:.42,fundo:.5,ev:[['amb-corrente',8,17,.35],['amb-range',15,28,.25]]},
  {vento:.3,forno:.35,tocha:.3,fundo:.75,ev:[['amb-corrente',5,11,.45],['amb-bigorna',17,32,.16]]}
];
function pedraMontaAmbiente(rig){
  const {ctx}=rig,r=pedraRuido(),agora=ctx.currentTime;
  const lfo=(hz,quanto,alvo)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz;g.gain.value=quanto;o.connect(g).connect(alvo);o.start(agora);};
  const camada=(buffer,tipo,freq,q,vol)=>{
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),onda=ctx.createGain(),pan=ctx.createStereoPanner(),g=ctx.createGain();
    s.buffer=buffer;s.loop=true;f.type=tipo;f.frequency.value=freq;f.Q.value=q;onda.gain.value=vol;g.gain.value=0;
    s.connect(f).connect(onda).connect(pan).connect(g).connect(rig.ambiente);s.start(agora);
    return {f,onda,pan,g};
  };
  const vento=camada(r.grave,'bandpass',330,1.5,.42),forno=camada(r.grave,'lowpass',380,.7,.2),tocha=camada(r.tocha,'highpass',260,.5,.5),
    agua=camada(r.agua,'lowpass',2600,.4,.34),fundo=camada(r.grave,'lowpass',84,2,.13);
  lfo(.071,130,vento.f.frequency);lfo(.193,55,vento.f.frequency);lfo(.113,.17,vento.onda.gain);lfo(.047,.55,vento.pan.pan);
  lfo(.27,.07,forno.onda.gain);lfo(3.1,.018,forno.onda.gain);lfo(.27,120,forno.f.frequency);lfo(.09,.04,fundo.onda.gain);
  rig.ar={vento,forno,tocha,agua,fundo,sala:-1,ev:[]};
}
function pedraAmbienteTick(rig,agora){
  if(!rig.ar)pedraMontaAmbiente(rig);
  const ar=rig.ar,fim=S.mode==='end',sala=fim?-2:X.room,receita=pedraAmbientes[sala];
  if(ar.sala!==sala){
    ar.sala=sala;
    for(const k of ['vento','forno','tocha','agua','fundo'])ar[k].g.gain.setTargetAtTime(receita?.[k]||0,agora,.7);
    ar.ev=(receita?.ev||[]).map(([nome,a,b,vol,x,z])=>({nome,a,b,vol,x,z,em:agora+.6+rig.sorte()*b*.6}));
  }
  for(const e of ar.ev)if(agora>=e.em){
    e.em=agora+e.a+(e.b-e.a)*rig.sorte();
    const pan=rig.ctx.createStereoPanner(),envio=rig.ctx.createGain();
    // Goteira com lugar certo: a gota cai de verdade e o som vem de onde ela bate.
    const cai=e.x!==undefined&&S.mode==='play'?.42:.01;
    if(cai>.1){pedraGota(e.x,e.z);const p=players[0].pos,l=Math.hypot(e.x-p.x,e.z-p.z);pan.pan.value=clamp((e.x-p.x)/10,-.8,.8);pan.channelCount=1;e.perto=1/(1+(l/8)**1.6);}
    else{pan.pan.value=1.5*rig.sorte()-.75;e.perto=1;}
    envio.gain.value=.6;pan.connect(rig.ambiente);pan.connect(envio).connect(rig.eco);
    pedraToca(rig,e.nome,pan,agora+cai,e.vol*(e.perto*.75+.25)*(.6+.5*rig.sorte()),.88+.24*rig.sorte());
  }
}
function pedraGota(x,z){
  const m=fadeMat(0x9fd4ee,.85),anel=fadeMat(0x9fd4ee,0);let bateu=false;
  const g=pedraFx({x,z},.95,(o,k)=>{
    const t=k*.95,cai=Math.min(1,t/.42);gota.position.y=4.2*(1-cai*cai)+.05;gota.visible=cai<1;
    if(cai>=1&&!bateu){bateu=true;emit(x,.08,z,0xa8dcf4,4,{speed:.8,up:1.5,life:.25,size:.16,grav:-7,spread:.1});}
    const q=Math.max(0,(t-.42)/.53);onda.scale.setScalar(.08+.5*q);anel.opacity=.5*(q?1-q:0);
  });
  const gota=part(g,G('gota-cai',()=>new THREE.SphereGeometry(.035,6,5)),m),onda=part(g,ringGeo(),anel,0,.05,0);
  gota.scale.y=2.6;gota.castShadow=onda.castShadow=false;
}
// Decide trilha e ambiente. Deve ser chamada em todo quadro, inclusive em pausa.
function pedraAudioTick(dt){
  const rig=X&&pedraMesaDeSom();
  if(!rig)return;
  const agora=rig.ctx.currentTime,mudo=rig.mudo.gain,calado=!!X.mute,baixo=S.mode==='pause'||S.mode==='sheet';
  if(calado!==rig.calado){
    rig.calado=calado;mudo.cancelScheduledValues(agora);mudo.setTargetAtTime(calado?0:1,agora,calado?.004:.06);
    if(calado)for(const v of rig.vozes.splice(0))v.saida.gain.setTargetAtTime(0,agora,.004);
  }
  if(baixo!==rig.baixo){
    rig.baixo=baixo;
    rig.geral.gain.setTargetAtTime(baixo?.32:1,agora,.09);rig.abafa.frequency.setTargetAtTime(baixo?620:20000,agora,.09);
  }
  if(!pedraAudivel(rig.ctx))return;
  pedraTrilha(rig,pedraEstadoMusical(),agora);
  pedraAmbienteTick(rig,agora);
}
// Aba oculta congela o relógio de áudio: nada se acumula para tocar na volta.
addEventListener('visibilitychange',()=>{
  if(pedraAudio)document.hidden?pedraAudio.suspend():pedraAudio.resume();
});
