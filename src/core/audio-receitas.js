// Receitas sonoras da expedição. Cada uma é montada na mesa `k`, em qualquer contexto de áudio (ao vivo ou offline).
//   k.ton   tom com queda de altura          k.rui    ruído filtrado com varredura
//   k.modos parciais de um corpo ressonante   k.graos  estilhaços espalhados numa janela
//   k.baque pancada grave com harmônicos
//   k.pulsa mesa com volume oscilante         k.sujo   mesa com saturação, para gargantas e couro
// Toda altura passa por k.tom, então a mesma receita serve afinada para a música.
const pedraCorpo={
  lamina:[1,2.76,5.4,8.93],placa:[1,1.59,2.14,2.65,3.16,4.1],sino:[.5,1,1.19,1.5,2,2.74,3.76],
  vidro:[1,2.32,4.25,6.63],osso:[1,1.73,2.41],moeda:[1,1.47,2.09,2.56]
};
let pedraRuidos;
function pedraRuido(){
  if(pedraRuidos)return pedraRuidos;
  const taxa=44100,sorte=pedraSorte(7);
  const novo=s=>new AudioBuffer({length:Math.round(s*taxa),sampleRate:taxa});
  // Emenda por sobreposição: o fim do trecho se dissolve no início e o laço não estala.
  const laco=(s,gera)=>{
    const b=novo(s),d=b.getChannelData(0),n=d.length,x=4410;
    for(let i=0;i<n;i++)d[i]=gera(i);
    for(let i=0;i<x;i++){const a=i/x;d[i]=d[i]*Math.sqrt(a)+gera(n+i)*Math.sqrt(1-a);}
    return b;
  };
  let grave=0,estalo=0,tomEstalo=0,fase=0,bolha=0,altura=0,giro=0;
  return pedraRuidos={
    branco:laco(2,()=>sorte()*2-1),
    grave:laco(4,()=>(grave=grave*.985+(sorte()*2-1)*.13)),
    tocha:laco(6,()=>{
      if(sorte()<.00016){estalo=.25+.75*sorte();tomEstalo=.12+.35*sorte();}
      estalo*=.9955;fase+=tomEstalo;
      return estalo*estalo*(sorte()*1.4-.7+.5*Math.sin(fase));
    }),
    agua:laco(5,()=>{
      if(sorte()<.00034){bolha=.2+.6*sorte();altura=.05+.11*sorte();}
      bolha*=.9991;altura*=1.00006;giro+=altura;
      return bolha*Math.sin(giro)*.55+(sorte()*2-1)*.035;
    })
  };
}
// Resposta da sala: reflexões próximas da pedra e cauda que escurece. A convolução exige a taxa do contexto.
function pedraEcoSala(taxa){
  const b=new AudioBuffer({length:Math.round(1.5*taxa),numberOfChannels:2,sampleRate:taxa}),sorte=pedraSorte(31);
  for(let c=0;c<2;c++){
    const d=b.getChannelData(c),cai=Math.exp(-4.4/taxa),apaga=Math.exp(-5/taxa);let y=0,forca=1,brilho=.6;
    for(let i=0;i<d.length;i++){
      const t=i/taxa;y+=(sorte()*2-1-y)*(.12+brilho);
      d[i]=y*forca*Math.min(1,t/.012,(1.5-t)/.1);forca*=cai;brilho*=apaga;
    }
    for(let j=0;j<7;j++)d[Math.round((.009+.011*j+.006*sorte())*taxa)]+=(sorte()<.5?-1:1)*.55*Math.exp(-j*.42);
  }
  return b;
}
// Sorteio próprio: o som nunca consome o Math.random da partida.
function pedraSorte(s){
  s=Math.imul(s,0x9E3779B1);
  return ()=>{s=Math.imul(s,1664525)+1013904223|0;return (s>>>0)/4294967296;};
}
let pedraCurvaSuja;
function pedraMesa(ctx,saida,t0,tom=1,semente=1){
  const sorte=pedraSorte(semente*7919),ruido=pedraRuido();
  const hz=f=>clamp(f*tom,18,19000);
  const envelope=(vol,em,ate,at)=>{
    const g=ctx.createGain(),p=g.gain,t=t0+em;
    p.setValueAtTime(0,t);p.linearRampToValueAtTime(vol,t+at);
    p.exponentialRampToValueAtTime(vol*.001,t+Math.max(ate,at+.01));
    p.linearRampToValueAtTime(0,t+Math.max(ate,at+.01)+.004);
    return g;
  };
  const mesa=destino=>({
    sorte,ctx,
    ton(f,dur,vol,{ate=f,at=.003,em=0,tipo='sine',vib=0,vibHz=6,grave=0}={}){
      const o=ctx.createOscillator(),g=envelope(vol,em,dur,at),t=t0+em;
      o.type=tipo;o.frequency.setValueAtTime(hz(f),t);
      if(ate!==f)o.frequency.exponentialRampToValueAtTime(hz(ate),t+dur);
      if(vib){
        const l=ctx.createOscillator(),p=ctx.createGain();
        l.frequency.value=vibHz;p.gain.value=vib*f*tom;l.connect(p).connect(o.frequency);l.start(t);l.stop(t+dur+.01);
      }
      if(grave){
        const q=ctx.createBiquadFilter();q.type='lowpass';q.frequency.value=hz(grave);o.connect(q).connect(g);
      }else o.connect(g);
      g.connect(destino);o.start(t);o.stop(t+Math.max(dur,at+.01)+.01);
    },
    rui(dur,vol,{de=1000,ate=de,q=.8,filtro='bandpass',at=.002,em=0}={}){
      const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=envelope(vol,em,dur,at),t=t0+em;
      s.buffer=ruido.branco;s.loop=true;f.type=filtro;f.Q.value=q;
      f.frequency.setValueAtTime(hz(de),t);
      if(ate!==de)f.frequency.exponentialRampToValueAtTime(hz(ate),t+dur);
      s.connect(f).connect(g).connect(destino);
      s.start(t,sorte()*1.8);s.stop(t+Math.max(dur,at+.01)+.01);
    },
    // Ar que cresce e some em curva de sino, sem ataque nem corte. pico diz em que parte do tempo ele é mais forte.
    sopro(dur,vol,{de=1000,ate=de,q=.6,pico=.4,em=0}={}){
      const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=t0+em;
      s.buffer=ruido.branco;s.loop=true;f.type='bandpass';f.Q.value=q;
      f.frequency.setValueAtTime(hz(de),t);if(ate!==de)f.frequency.linearRampToValueAtTime(hz(ate),t+dur);
      g.gain.value=0;g.gain.setValueCurveAtTime(Float32Array.from({length:65},(_,i)=>{
        const k=i/64,u=k<pico?k/pico:(1-k)/(1-pico);return vol*(.5-.5*Math.cos(Math.PI*u))**1.3;}),t,dur);
      s.connect(f).connect(g).connect(destino);s.start(t,sorte()*1.8);s.stop(t+dur);
    },
    // Pancada grave com harmônicos: continua audível em alto-falante de notebook, que não reproduz o fundamental.
    baque(f,dur,vol,{ate=f*.4,em=0,brilho=1500}={}){
      const g=ctx.createGain(),m=mesa(g);g.gain.value=vol;g.connect(destino);
      m.sujo(1.4,brilho).ton(f,dur,.42,{ate,em,at:.002});
      m.ton(f*3.6,dur*.6,.5,{ate:ate*3.4,em,at:.002});m.ton(f*6.1,dur*.3,.24,{ate:ate*6,em,at:.002});
    },
    modos(f,corpo,dur,vol,{em=0,at=.001,abre=.55}={}){
      pedraCorpo[corpo].forEach((r,i)=>{
        if(f*r*tom<17000)this.ton(f*r*(.992+.016*sorte()),dur/(1+i*abre),vol/(1+i*.65),{em:em+i*.0007,at});
      });
    },
    graos(n,janela,faz,pressa=1.6){for(let i=0;i<n;i++)faz(janela*((i+sorte())/n)**pressa,i/n);},
    pulsa(freq,fundo=.5,tipo='sine'){
      const g=ctx.createGain(),o=ctx.createOscillator(),p=ctx.createGain();
      g.gain.value=1-fundo/2;p.gain.value=fundo/2;o.type=tipo;o.frequency.value=freq;
      o.connect(p).connect(g.gain);o.start(t0);o.stop(t0+4);g.connect(destino);return mesa(g);
    },
    // Garganta de fera grande. A altura segue `tons`, a boca abre e fecha pelas vogais de `boca` ([1º, 2º, 3º formante]).
    // A aspereza vem de ruído, nunca de um tremor regular, que soa como ronco ou motor.
    brado(dur,vol,{tons,boca,forca,aspero=.1,grito=.2,ar=.5,peito=.5,em=0}){
      const t=t0+em,n=Math.ceil(dur*40),no=(v,d)=>{const g=ctx.createGain();g.gain.value=v;if(d)g.connect(d);return g;};
      const le=(l,k)=>{const x=k*(l.length-1),i=Math.min(l.length-2,Math.floor(x)),u=x-i;return l[i]+(l[i+1]-l[i])*u*u*(3-2*u);};
      const curva=(l,f=v=>v)=>Float32Array.from({length:n+1},(_,i)=>f(le(l,i/n)));
      const chiado=(freq,q,d)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=ruido.branco;s.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;s.connect(f).connect(d);s.start(t,sorte()*1.8);s.stop(t+dur);};
      const sai=no(0,destino),voz=no(1),corda=ctx.createWaveShaper(),treme=no(1);
      sai.gain.setValueCurveAtTime(curva(forca,v=>v*vol),t,dur);
      pedraCurvaSuja??=Float32Array.from({length:513},(_,i)=>Math.tanh((i-256)/256*3));corda.curve=pedraCurvaSuja;
      voz.connect(corda);
      let anda=0;const vaga=Float32Array.from({length:n+1},()=>(anda=anda*.82+(sorte()-.5)*.05));
      chiado(75,.6,treme);
      for(const [r,v,tipo] of [[1,.3,'sawtooth'],[1.013,.22,'sawtooth'],[.5,.3*peito,'sawtooth'],[1.5,.1,'triangle'],[4.03,.2*grito,'sawtooth'],[5.41,.13*grito,'sawtooth']]){
        const o=ctx.createOscillator(),d=no(aspero*9*le(tons,.4)*r*tom);
        o.type=tipo;o.frequency.setValueCurveAtTime(curva(tons,f=>f*r*tom).map((f,i)=>f*(1+vaga[i])),t,dur);
        treme.connect(d).connect(o.frequency);o.connect(no(v,voz));o.start(t);o.stop(t+dur);
      }
      chiado(700,.5,no(ar*.4,voz));chiado(2300,.6,no(ar*.12,voz));
      [[1,2.6],[.62,3.6],[.26,4.5]].forEach(([v,q],i)=>{
        const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueCurveAtTime(curva(boca.map(b=>b[i]),hz),t,dur);
        corda.connect(f).connect(no(v*1.5,sai));
      });
      const p=ctx.createBiquadFilter();p.type='lowpass';p.frequency.value=hz(300);corda.connect(p).connect(no(.95*peito,sai));
    },
    sujo(ganho=3,corte=1600){
      const e=ctx.createGain(),w=ctx.createWaveShaper(),f=ctx.createBiquadFilter();
      pedraCurvaSuja??=Float32Array.from({length:513},(_,i)=>Math.tanh((i-256)/256*3));
      e.gain.value=ganho;w.curve=pedraCurvaSuja;f.type='lowpass';f.frequency.value=hz(corte);
      e.connect(w).connect(f).connect(destino);return mesa(e);
    }
  });
  return mesa(saida);
}
const pedraMotivo=[0,3,2,8,7];
const pedraNota=n=>440*2**(n/12);

// nome:[duração, volume, opções, receita]
//   v variantes, min intervalo mínimo em s, pri prioridade de voz, duck quanto a música cede, eco envio à reverberação
const pedraReceitas={
  // Herói: aço, pano e pedra
  'corte-leve':[.3,1.075,{v:3,pri:2},k=>{
    k.rui(.17,.8,{de:800,ate:3000,q:1.5,at:.05});k.rui(.13,.32,{de:2600,ate:6400,q:1,at:.06,em:.02});
    k.modos(2350,'lamina',.2,.045,{em:.05,at:.02});
  }],
  'corte-pesado':[.5,0.601,{v:2,pri:3},k=>{
    k.rui(.34,.9,{de:300,ate:1500,q:1.3,at:.13});k.rui(.22,.35,{de:1400,ate:4600,q:1,at:.09,em:.07});
    k.ton(150,.3,.4,{ate:66,at:.09});k.modos(1320,'lamina',.34,.05,{em:.12,at:.03});
  }],
  'adaga':[.2,1.193,{v:3,pri:2},k=>{
    k.rui(.085,.75,{de:2600,ate:7600,q:2.2,at:.022});k.rui(.05,.3,{de:5600,q:1.2,at:.012,em:.03});
    k.modos(3900,'lamina',.13,.07,{em:.025,at:.006});
  }],
  'acerto-corpo':[.26,0.374,{v:3,pri:2,min:.04},k=>{
    k.rui(.02,.55,{de:2600,q:.7});k.baque(185,.15,1,{ate:56});k.rui(.1,.65,{de:950,ate:260,filtro:'lowpass'});
    k.rui(.06,.2,{de:1500,q:3,em:.022});
  }],
  'acerto-osso':[.28,0.576,{v:3,pri:2,min:.04},k=>{
    k.rui(.013,.9,{de:3600,q:.9});k.modos(870,'osso',.075,.7);k.modos(1240,'osso',.05,.4,{em:.024});
    k.ton(240,.06,.5,{ate:130});k.graos(4,.14,em=>k.modos(1100+900*k.sorte(),'osso',.03,.16,{em:.04+em}));
  }],
  'acerto-metal':[.6,0.51,{v:3,pri:2,min:.05},k=>{
    k.rui(.014,.8,{de:5200,q:.6});k.modos(910,'placa',.42,.3);k.modos(2470,'lamina',.16,.14);k.baque(210,.1,.6,{ate:92});
  }],
  'bloqueio':[.8,0.373,{v:2,pri:4,min:.07,duck:.25},k=>{
    k.rui(.03,.9,{de:3300,q:.5});k.baque(150,.2,1,{ate:52});k.modos(412,'placa',.62,.38);k.modos(1680,'lamina',.28,.13,{em:.004});
    k.rui(.12,.3,{de:900,ate:300,em:.01});
  }],
  'esquiva':[.4,0.702,{v:2,pri:2},k=>{
    k.rui(.27,.7,{de:420,ate:1500,q:.9,at:.07});k.pulsa(27,.8).rui(.23,.45,{de:1700,ate:800,q:.8,at:.05,em:.04});
    k.rui(.07,.4,{de:2300,ate:900,q:.7,em:.2});k.baque(105,.09,.35,{ate:60,em:.19});
  }],
  'passo-pedra':[.17,0.15,{v:4,pri:0,min:.12,eco:.3},k=>{
    k.ton(105+20*k.sorte(),.055,.8,{ate:58});k.rui(.045,.65,{de:1700,ate:500,filtro:'lowpass'});
    k.graos(4,.07,em=>k.rui(.012,.17,{de:2300+2600*k.sorte(),q:2.5,em:.012+em}));
  }],
  'ferido':[.5,0.41,{v:2,pri:5,min:.2,duck:.3},k=>{
    k.baque(140,.2,1,{ate:44});k.rui(.09,.5,{de:1200,ate:320,filtro:'lowpass'});
    k.ton(247,.36,.17,{ate:196,tipo:'triangle',at:.012});k.ton(262,.34,.15,{ate:205,tipo:'triangle',at:.012});
    k.rui(.24,.22,{de:900,ate:520,q:3,at:.05,em:.05});
  }],
  'arma-troca':[.42,0.936,{pri:2},k=>{
    k.rui(.2,.4,{de:2400,ate:5600,q:2.4,at:.09});k.modos(1850,'lamina',.26,.12,{em:.14});
    k.rui(.05,.45,{de:600,q:1});k.rui(.02,.6,{de:2400,em:.2});k.ton(240,.05,.35,{ate:140,em:.2});
  }],
  // Cajado e grimório
  'cajado-carga':[.72,0.213,{v:3,pri:2},k=>{
    const f=.95+.1*k.sorte();
    k.ton(220*f,.62,.38,{ate:445*f,at:.42});k.ton(332*f,.6,.22,{ate:668*f,at:.44});k.pulsa(17,.7).ton(880,.6,.1,{ate:1780,at:.46});
    k.rui(.56,.16,{de:1400,ate:6000,q:2,at:.42});
  }],
  // Sopro que se abre, acorde de cristal subindo e poeira brilhante atrás. Sem queda de altura, que soava a laser.
  'cajado-disparo':[.85,0.334,{v:4,pri:2,eco:.42},k=>{
    const n=[0,3,7,10][Math.floor(k.sorte()*4)],f=587*2**(n/12);
    k.rui(.34,.5,{de:480,ate:2600,q:1.1,at:.05});k.ton(98,.26,.62,{ate:147,at:.018});
    k.ton(f*.5,.42,.3,{ate:f*.75,at:.03,tipo:'triangle'});
    k.modos(f,'sino',.6,.2,{at:.012,em:.02});k.modos(f*1.5,'vidro',.46,.11,{at:.01,em:.07});
    k.graos(9,.5,em=>k.ton(f*[2,3,4,5][Math.floor(k.sorte()*4)],.16,.05,{em:.1+em,at:.006}),1);
  }],
  'safira-impacto':[.6,0.457,{v:2,pri:2,min:.05},k=>{
    k.rui(.016,.6,{de:6100});k.modos(1480,'vidro',.4,.36);k.ton(330,.13,.7,{ate:86});
    k.graos(6,.24,em=>k.modos(2300+2200*k.sorte(),'vidro',.1,.09,{em:.02+em}));
  }],
  // Lançamento dos quinze poderes
  'poder-0':[.75,0.817,{pri:4,duck:.2},k=>{
    k.rui(.5,.75,{de:420,ate:2900,q:1.6,at:.12});k.ton(392,.6,.28,{ate:784,at:.05,tipo:'triangle'});
    k.ton(587,.55,.16,{ate:1175,at:.08});k.modos(1175,'lamina',.5,.08,{em:.08,at:.01});
  }],
  'poder-1':[1.3,0.222,{pri:4,duck:.25},k=>{
    k.baque(110,.32,.8,{ate:52});[0,.09,.18].forEach((em,i)=>k.modos([220,277,330][i],'sino',.95,.26,{em,at:.006}));
    k.rui(.3,.25,{de:900,ate:260,filtro:'lowpass'});
  }],
  'poder-2':[.8,0.651,{pri:4},k=>{
    k.modos(495,'placa',.7,.24,{at:.24,abre:.1});k.rui(.32,.35,{de:900,ate:4800,q:2,at:.27});
    k.rui(.02,.6,{de:3400,em:.3});k.modos(990,'lamina',.36,.14,{em:.3});
  }],
  'poder-3':[.85,0.172,{pri:4,duck:.3},k=>{
    const g=k.sujo(3.4,1150);g.ton(92,.62,.35,{ate:58,tipo:'sawtooth',at:.07,vib:.07,vibHz:26});
    g.rui(.55,.3,{de:520,ate:330,q:2.6,at:.08});k.rui(.42,.6,{de:350,ate:1900,q:1,at:.15});k.baque(70,.3,.5,{ate:40});
  }],
  'poder-4':[1.25,0.711,{pri:4,duck:.2},k=>{
    [440,554,659,880].forEach((f,i)=>k.ton(f,1.05,.2-.03*i,{at:.3+.05*i,vib:.004,vibHz:5.2}));
    k.rui(.64,.28,{de:8200,ate:1900,q:2.4,at:.42});k.graos(8,.7,em=>k.modos(1760+1500*k.sorte(),'vidro',.16,.05,{em,at:.007}),1);
  }],
  'poder-5':[.75,1.37,{pri:4},k=>{
    [0,.17,.34].forEach((em,i)=>{
      k.rui(.11,.65,{de:2100+500*i,ate:6900,q:2,at:.03,em});k.modos(2600+520*i,'lamina',.18,.1,{em:em+.03});
      k.ton(294*1.19**i,.17,.2,{em,tipo:'triangle',ate:270*1.19**i});
    });
  }],
  'poder-6':[.62,0.351,{pri:4},k=>{
    k.rui(.25,.75,{de:3400,ate:240,q:1.8,at:.18});k.ton(210,.27,.4,{ate:52,at:.12});
    k.baque(120,.17,.8,{ate:42,em:.27});k.rui(.12,.4,{de:1900,ate:5200,q:1.6,em:.27});
  }],
  'poder-7':[1.45,0.664,{pri:4,duck:.2},k=>{
    [147,155.6,220].forEach(f=>k.ton(f,1.3,.2,{at:.32,tipo:'triangle',vib:.012,vibHz:4.3}));
    [1100,1900,2900].forEach((de,i)=>k.pulsa(6.5+2.3*i,.95).rui(1.05,.3,{de,ate:de*.7,q:6,at:.3+.1*i}));
    k.baque(73,.5,.2,{ate:49});
  }],
  'poder-8':[1,0.388,{pri:4,duck:.2},k=>{
    [0,.2].forEach((em,i)=>{k.ton(98,.19,.95-.25*i,{ate:41,em});k.rui(.05,.3,{de:420,filtro:'lowpass',em});});
    k.ton(311,.75,.16,{at:.12,tipo:'triangle'});k.ton(330,.75,.16,{at:.16,tipo:'triangle'});k.modos(1244,'sino',.6,.05,{em:.2});
  }],
  'poder-9':[1.35,0.859,{pri:4,duck:.25},k=>{
    const g=k.pulsa(12.5,.95);g.rui(1.15,.85,{de:950,ate:3100,q:1.6,at:.2});g.modos(1560,'lamina',1,.13,{at:.15,abre:.2});
    k.ton(196,1.1,.24,{ate:294,at:.2,tipo:'triangle'});k.rui(.05,.5,{de:5200});
  }],
  'poder-10':[1.7,1.35,{pri:4,duck:.3},k=>{
    k.pulsa(7,.7).rui(1.55,1.1,{de:260,ate:760,q:.9,at:.55});k.pulsa(50,1,'square').ton(622,.9,.12,{ate:1244,at:.5,em:.2});
    k.ton(466,1,.08,{ate:932,at:.5});k.graos(9,1.1,em=>k.rui(.018,.28,{de:4200+3000*k.sorte(),q:2,em:.2+em}),1);
  }],
  'poder-11':[.95,0.917,{pri:4},k=>{
    k.rui(.6,.5,{de:1100,ate:8800,q:2.6,at:.38});
    [1175,1397,1760,2093,2637].forEach((f,i)=>k.modos(f,'vidro',.45,.12,{em:.07*i+.05,at:.006}));k.ton(147,.4,.25,{ate:98,at:.05});
  }],
  'poder-12':[.95,0.498,{pri:4,duck:.25},k=>{
    const g=k.pulsa(31,.6);g.rui(.8,1.1,{de:240,ate:1500,q:.8,filtro:'lowpass',at:.52});
    k.ton(1050,.64,.13,{ate:210,at:.3,tipo:'triangle'});k.ton(98,.7,.4,{ate:62,at:.35});
  }],
  'poder-13':[1.75,0.701,{pri:4,duck:.35},k=>{
    [0,.35,.7].forEach((em,i)=>k.pulsa(5+3*i,.8).ton(820-90*i,.95,.26,{ate:150-20*i,at:.2,em}));k.ton(62,1.5,.22,{ate:88,at:.7});
    [185,196,277].forEach((f,i)=>k.pulsa(3+i*1.7,.85).ton(f*2,1.5,.24,{ate:f,at:.35,tipo:'triangle'}));
    k.pulsa(9,.8).rui(1.5,.6,{de:3400,ate:420,q:3.5,at:.3});
  }],
  'poder-14':[1.5,0.213,{pri:4,duck:.35},k=>{
    const g=k.sujo(2.4,3400);g.ton(165,1.15,.26,{ate:311,tipo:'sawtooth',at:.18,vib:.05,vibHz:17});g.ton(248,1.1,.16,{ate:466,tipo:'sawtooth',at:.24,vib:.03,vibHz:13});
    g.rui(1.1,.4,{de:900,ate:2400,q:2.6,at:.25});
    [294,440,587].forEach(f=>k.ton(f*2,1.3,.12,{at:.4,vib:.006,vibHz:5}));k.rui(1,.3,{de:900,ate:4200,q:1.2,at:.35});
  }],
  // Contatos e finais de poder
  'trovao':[1.9,0.364,{v:2,pri:4,min:.09,duck:.45,eco:.35},k=>{
    k.rui(.045,1.1,{de:2800,filtro:'highpass',q:.4});k.graos(5,.09,em=>k.rui(.02,.75,{de:3200+2600*k.sorte(),q:.6,em}));
    k.rui(.42,1.1,{de:3400,ate:240,filtro:'lowpass',em:.012});k.baque(82,.6,1,{ate:31});
    k.graos(8,1.05,(em,f)=>k.rui(.34,.75*(1-f*.6),{de:210+130*k.sorte(),ate:90,filtro:'lowpass',at:.06,em:.12+em}),1);
  }],
  'raio':[.36,0.9279999732971191,{v:3,pri:3,min:.05},k=>{
    k.rui(.012,1,{de:6200,q:.4});k.pulsa(96,1,'square').rui(.2,.8,{de:5200,ate:2100,q:1.1});
    k.ton(2300,.09,.32,{ate:260,tipo:'sawtooth'});k.graos(4,.18,em=>k.rui(.01,.45,{de:5000+3000*k.sorte(),q:1,em:.05+em}),1);
  }],
  'gelo-cresce':[.95,0.579,{pri:3,min:.1},k=>{
    k.graos(17,.62,(em,f)=>k.modos(1500+2600*f+500*k.sorte(),'vidro',.13,.17,{em}),1);
    k.pulsa(38,.9).rui(.68,.42,{de:2700,ate:7400,q:1.8,at:.3});k.ton(130,.5,.3,{ate:196,at:.2,tipo:'triangle'});
  }],
  'gelo-quebra':[.95,0.453000009059906,{v:2,pri:3,min:.08,duck:.15},k=>{
    k.rui(.04,1,{de:6400,q:.5});k.rui(.17,.45,{de:3800,ate:1300,q:.8});k.baque(230,.13,.65,{ate:72});
    k.graos(18,.58,(em,f)=>k.modos(4300-2500*f+900*k.sorte(),'vidro',.12,.2*(1-.6*f),{em:.01+em}));
  }],
  'meteoro-impacto':[1.8,0.322,{pri:5,min:.12,duck:.55,eco:.35},k=>{
    k.rui(.05,1,{de:1900,q:.4});k.baque(96,1,1.2,{ate:26});k.rui(.85,1.2,{de:2400,ate:120,filtro:'lowpass'});
    k.graos(12,.7,em=>k.rui(.05,.4,{de:500+1300*k.sorte(),q:2.6,em:.08+em}));k.pulsa(23,.8).rui(1.35,.32,{de:620,ate:330,q:.8,at:.2,em:.2});
  }],
  'implosao':[1.45,0.326,{pri:5,min:.12,duck:.5,eco:.35},k=>{
    k.rui(.27,.55,{de:300,ate:5600,q:1.6,at:.25});k.ton(60,.27,.5,{ate:250,at:.25});
    k.baque(128,.85,1.2,{ate:25,em:.28});k.rui(.42,.95,{de:1500,ate:90,filtro:'lowpass',em:.28});
    [277,392,554].forEach((f,i)=>k.modos(f,'sino',.7,.08,{em:.29+i*.02}));
  }],
  'espada-celeste':[1.8,0.369,{pri:5,min:.12,duck:.5,eco:.35},k=>{
    k.rui(.035,.9,{de:3600,q:.5});k.modos(523,'sino',1.55,.42);k.modos(1318,'lamina',.8,.14);
    k.baque(110,.5,.95,{ate:36});k.rui(.4,.65,{de:1600,ate:180,filtro:'lowpass'});k.graos(7,.4,em=>k.rui(.03,.25,{de:900+1500*k.sorte(),q:3,em:.05+em}));
  }],
  'retaliacao':[1.15,0.322,{pri:5,min:.1,duck:.4},k=>{
    k.rui(.025,1,{de:4300,q:.5});k.modos(660,'placa',.75,.4);[330,495,660].forEach(f=>k.ton(f,.75,.17,{tipo:'triangle'}));
    k.baque(140,.42,1,{ate:38});k.rui(.35,.5,{de:2600,ate:300,q:.7});
  }],
  'sombra':[.55,0.791,{v:2,pri:2,min:.08},k=>{
    k.rui(.38,.75,{de:1900,ate:220,q:2.4,at:.05});k.ton(208,.42,.3,{ate:92,at:.03,tipo:'triangle'});k.ton(220,.4,.2,{ate:98,at:.03,tipo:'triangle'});
  }],
  'explosao-rubi':[1.05,0.313,{pri:4,min:.1,duck:.4},k=>{
    k.rui(.03,.9,{de:4200,q:.5});k.baque(132,.48,1.1,{ate:37});k.rui(.36,.8,{de:3300,ate:260,q:.6});
    k.modos(932,'vidro',.42,.24);k.graos(9,.38,em=>k.modos(1700+1900*k.sorte(),'vidro',.11,.11,{em:.03+em}));
  }],
  // Avisos: timbres curtos que não se confundem com contato
  'aviso-leve':[.34,0.649,{v:3,pri:4,min:.18,eco:.1},k=>{
    const f=.95+.1*k.sorte();
    k.modos(740*f,'sino',.16,.32,{at:.005});k.modos(784*f,'sino',.2,.28,{em:.07+.03*k.sorte(),at:.005});
  }],
  'aviso-pesado':[.85,0.247,{v:3,pri:5,min:.25,eco:.15},k=>{
    const f=.95+.1*k.sorte(),g=k.sujo(1.6,720);g.ton(98*f,.72,.38,{tipo:'sawtooth',at:.1});g.ton(103.8*f,.7,.32,{tipo:'sawtooth',at:.12});
    k.ton(49*f,.6,.5,{at:.04});k.modos(392*f,'sino',.5,.16,{at:.004});
  }],
  // Elenco
  'arco-tensiona':[.7,1.44,{v:2,pri:2,min:.12,eco:.1},k=>{
    for(let i=0;i<15;i++)k.rui(.024,.45+.03*i,{de:480+38*i+130*k.sorte(),q:9,em:.6*(i/15)**.8});
    k.ton(236,.6,.07,{ate:410,at:.4,tipo:'triangle'});
  }],
  'arco-solta':[.36,0.518,{v:2,pri:3,min:.05},k=>{
    k.rui(.012,.55,{de:1700,q:.7});k.ton(168,.1,.5,{ate:108,tipo:'triangle'});
    k.rui(.13,.75,{de:1400,ate:4700,q:1.2,at:.04,em:.006});k.rui(.28,.55,{de:4400,ate:1300,q:1.6,at:.05,em:.05});
  }],
  'osso-ataque':[.42,0.769,{v:2,pri:2,min:.07},k=>{
    k.graos(6,.16,em=>k.modos(620+800*k.sorte(),'osso',.04,.38,{em}),1);k.rui(.2,.6,{de:700,ate:2500,q:1.5,at:.07,em:.08});
  }],
  'corrompido-salto':[.6,.85,{v:2,pri:2,min:.1},k=>{
    // Só ar e pedra. O tom grave e trêmulo que havia aqui lembrava ronco.
    const f=.93+.14*k.sorte();
    k.rui(.4,.8,{de:260*f,ate:980*f,q:1,at:.12});k.rui(.24,.3,{de:900*f,ate:2100*f,q:1.2,at:.09,em:.1});k.baque(96,.14,.22,{ate:58});
  }],
  'corrompido-impacto':[.75,0.312,{v:2,pri:3,min:.08,duck:.2},k=>{
    k.baque(125,.34,1.1,{ate:34});k.rui(.2,.9,{de:1500,ate:220,filtro:'lowpass'});k.rui(.19,1.1,{de:1450,ate:360,q:5,em:.018});
    k.graos(8,.32,em=>k.rui(.025,.3,{de:800+1500*k.sorte(),q:3,em:.04+em}));
  }],
  'invocacao':[1.55,0.197,{v:2,pri:3,min:.3,duck:.2},k=>{
    const a=.95+.1*k.sorte();[110,116.5,164.8].forEach((f,i)=>k.sujo(1.4,800).ton(f*a,1.35,.16,{tipo:'sawtooth',at:.45+.08*i,vib:.01,vibHz:4.7}));
    k.rui(1,.4,{de:360,ate:2100,q:4,at:.6});k.graos(11,.95,em=>k.modos(560+900*k.sorte(),'osso',.045,.2,{em:.35+em}),1);
  }],
  'machado-impacto':[1.15,0.319,{v:2,pri:4,min:.12,duck:.4},k=>{
    k.rui(.03,1,{de:2700,q:.5});k.baque(112,.42,1.2,{ate:32});k.modos(236,'placa',.75,.34);k.modos(1120,'placa',.24,.12);
    k.rui(.26,.75,{de:1800,ate:200,filtro:'lowpass'});k.graos(9,.4,em=>k.rui(.03,.32,{de:900+1700*k.sorte(),q:3,em:.05+em}));
  }],
  'corrente-gira':[1.15,1.233,{pri:3,min:.5},k=>{
    const g=k.pulsa(5.6,.95);g.rui(1.05,.85,{de:640,ate:1050,q:1.6,at:.2});
    k.graos(26,.95,em=>g.modos(1300+1600*k.sorte(),'placa',.055,.17,{em}),1);
  }],
  'corrente-impacto':[.95,0.315,{v:2,pri:4,min:.1,duck:.35},k=>{
    k.baque(120,.3,1.1,{ate:38});k.rui(.12,.7,{de:2100,ate:420,q:.6});
    k.graos(15,.36,(em,f)=>k.modos(850+1500*k.sorte(),'placa',.13,.26*(1-.5*f),{em}));
  }],
  'investida':[1.05,.45,{v:2,pri:4,min:.3,duck:.35},k=>{
    const f=.95+.1*k.sorte();
    [0,.2,.37,.51,.63].forEach((em,i)=>{k.ton(88*f,.17,.6+.1*i,{ate:37,em});k.rui(.05,.35,{de:700,filtro:'lowpass',em});k.modos((700+90*i)*f,'placa',.08,.12,{em});});
    k.rui(.95,.75,{de:260*f,ate:1600*f,q:.9,at:.6});
  }],
  'chaves':[.95,0.914,{v:2,pri:3,min:.2,eco:.35},k=>{
    k.graos(13,.6,em=>k.modos(1950+2100*k.sorte(),'moeda',.21,.17,{em}),1);k.rui(.4,.1,{de:6800,q:2,at:.08});
  }],
  'grade':[1.75,0.256,{pri:4,min:.5,duck:.25,eco:.35},k=>{
    for(let i=0;i<10;i++){const em=.105*i;k.modos(330+14*k.sorte(),'placa',.09,.26,{em});k.rui(.02,.45,{de:1500,q:1.2,em});}
    k.pulsa(21,.7).rui(1.1,.4,{de:380,ate:520,q:1.2,at:.1});k.sujo(1.5,900).ton(73,1.05,.13,{ate:87,tipo:'sawtooth',at:.1});
    k.baque(105,.34,1,{ate:39,em:1.1});k.modos(196,'placa',.6,.4,{em:1.1});k.rui(.04,.7,{de:2300,em:1.1});
  }],
  'rugido':[1.6,1.15,{v:2,pri:5,min:.6,duck:.6,eco:.4},k=>{
    // Sopro de peito que abre e fecha como vogal. Tom liso, sem tremor nem distorção.
    const f=.95+.1*k.sorte();
    k.rui(1.4,1.1,{de:640*f,ate:330*f,q:2.2,at:.2});k.rui(1.15,.6,{de:1350*f,ate:760*f,q:2.4,at:.24});k.rui(.8,.2,{de:2700,ate:1500,q:1.4,at:.2});
    k.ton(132*f,1.25,.12,{ate:78,at:.2,tipo:'triangle',grave:520});k.ton(66*f,1.3,.13,{ate:44,at:.18});
  }],
  'couraca-quebra':[1.75,0.32,{pri:5,min:.5,duck:.6,eco:.4},k=>{
    k.rui(.05,1.1,{de:3100,q:.4});k.modos(184,'placa',1.25,.45);k.modos(1370,'lamina',.45,.18);k.baque(92,.6,1.1,{ate:29});
    k.rui(.4,.7,{de:2300,ate:240,q:.6});[.34,.52,.63,.83,.9].forEach((em,i)=>{k.modos(520+260*k.sorte(),'placa',.24,.25-.03*i,{em});k.rui(.012,.3,{de:3600,em});});
  }],
  'onda-chao':[1.25,0.359,{pri:4,min:.12,duck:.45,eco:.3},k=>{
    k.baque(74,.95,.9,{ate:29});k.rui(.95,1.3,{de:1100,ate:200,filtro:'lowpass',at:.07});
    k.graos(20,.8,em=>k.rui(.03,.55,{de:520+1500*k.sorte(),q:3,em}),1);
  }],
  'queda-metal':[1.15,0.571,{v:2,pri:3,min:.08},k=>{
    [[0,1],[.17,.6],[.29,.42],[.37,.28],[.43,.18]].forEach(([em,v],i)=>{
      k.modos([318,452,610,540,730][i]*(.95+.1*k.sorte()),'placa',.34*v+.12,.34*v,{em});k.rui(.018,.7*v,{de:2900,q:.6,em});k.ton(130,.14,.85*v,{ate:50,em});
    });
    k.rui(.3,.25,{de:1100,ate:340,em:.02});
  }],
  'queda-osso':[1.05,0.434,{v:2,pri:3,min:.08},k=>{
    k.baque(150,.1,.45,{ate:70});
    k.graos(19,.8,(em,f)=>{const v=1-.65*f;k.modos(480+1050*k.sorte(),'osso',.065,.42*v,{em});k.rui(.008,.45*v,{de:3300,em});});
  }],
  'queda-corpo':[.72,0.26,{v:2,pri:3,min:.08},k=>{
    k.rui(.22,.4,{de:620,ate:260,at:.06});k.baque(108,.2,1,{ate:40,em:.07});k.rui(.13,.9,{de:1500,ate:300,filtro:'lowpass',em:.07});
    k.baque(130,.11,.42,{ate:58,em:.25});k.rui(.06,.32,{de:900,filtro:'lowpass',em:.25});
  }],
  'queda-pesada':[1.6,0.296,{pri:5,min:.15,duck:.5,eco:.35},k=>{
    k.baque(84,.7,1.25,{ate:25});k.rui(.4,1.1,{de:900,ate:110,filtro:'lowpass'});k.modos(158,'placa',.8,.32,{em:.01});
    k.baque(96,.3,.7,{ate:34,em:.27});k.modos(296,'placa',.42,.24,{em:.27});
    k.graos(12,.65,em=>k.rui(.035,.28,{de:500+1500*k.sorte(),q:3,em:.1+em}));k.rui(.95,.18,{de:1300,ate:420,q:.5,at:.2,em:.12});
  }],
  // Grum: pé descalço e pesado, voz grave e curta. Tom liso, sem tremor.
  'grum-passo':[.24,.15,{v:4,pri:0,min:.12,eco:.3},k=>{
    k.baque(92+10*k.sorte(),.11,.8,{ate:42});k.rui(.07,.7,{de:760,ate:240,filtro:'lowpass',at:.004});
    k.rui(.03,.22,{de:1500,q:1.2,em:.012});k.graos(3,.09,em=>k.rui(.012,.1,{de:1900+1500*k.sorte(),q:2.5,em:.03+em}));
  }],
  // As vogais vêm de sopros em curva de sino: a voz abre e fecha, sem virar batida.
  'grum-esforco':[.5,.33,{v:3,pri:3,min:.5,eco:.3},k=>{
    const f=.93+.14*k.sorte();
    k.ton(148*f,.48,.42,{ate:92*f,at:.07,tipo:'sawtooth',grave:560});k.ton(74*f,.44,.26,{ate:50*f,at:.07});
    k.sopro(.36,1.5,{de:700*f,ate:470*f,q:3,pico:.28});k.sopro(.3,.75,{de:1250*f,ate:880*f,q:3.2,pico:.28});k.sopro(.16,.2,{de:2600,ate:1700,q:1.2,pico:.25});
  }],
  'grum-dor':[.62,.3,{v:3,pri:5,min:.45,eco:.3},k=>{
    const f=.94+.12*k.sorte();
    k.ton(205*f,.6,.4,{ate:100*f,at:.05,tipo:'sawtooth',grave:720});k.ton(102*f,.5,.2,{ate:54*f,at:.05});
    k.sopro(.46,1.5,{de:950*f,ate:450*f,q:2.8,pico:.2});k.sopro(.36,.8,{de:1700*f,ate:930*f,q:3,pico:.2});k.sopro(.14,.25,{de:3000,ate:1800,q:1.2,pico:.2});
  }],
  'grum-queda':[1.3,.3,{v:2,pri:4,min:.15,duck:.3,eco:.35},k=>{
    k.rui(.2,.35,{de:560,ate:240,at:.05});k.baque(86,.32,1.1,{ate:32,em:.05});k.rui(.2,.9,{de:1100,ate:200,filtro:'lowpass',em:.05});
    k.baque(104,.2,.6,{ate:40,em:.29});k.rui(.09,.4,{de:800,filtro:'lowpass',em:.29});
    k.rui(.75,.5,{de:560,ate:300,q:2.4,at:.14,em:.42});k.ton(104,.6,.13,{ate:62,at:.12,em:.42,tipo:'triangle',grave:420});
  }],
  // Brasa: bota com um estalo de brasa, voz média e solta, com ar de fogo.
  'brasa-passo':[.2,.15,{v:4,pri:0,min:.12,eco:.3},k=>{
    k.ton(118+16*k.sorte(),.055,.75,{ate:62});k.rui(.045,.6,{de:1600,ate:520,filtro:'lowpass'});
    k.graos(3,.12,em=>k.rui(.009,.16,{de:3200+2400*k.sorte(),q:3,em:.03+em}));
  }],
  'brasa-asas':[.42,.34,{v:3,pri:2,min:.1,eco:.3},k=>{
    k.sopro(.2,1.1,{de:420,ate:950,q:.9,pico:.35});k.sopro(.2,.8,{de:700,ate:300,q:.9,pico:.4,em:.18});k.sopro(.34,.3,{de:1500,ate:2800,q:1.1,pico:.4});
  }],
  'brasa-esforco':[.46,.33,{v:3,pri:3,min:.5,eco:.3},k=>{
    const f=.94+.13*k.sorte();
    k.ton(196*f,.4,.36,{ate:150*f,at:.06,tipo:'sawtooth',grave:760});
    k.sopro(.32,1.4,{de:820*f,ate:640*f,q:3,pico:.3});k.sopro(.28,.75,{de:1500*f,ate:1150*f,q:3.2,pico:.3});k.sopro(.4,.3,{de:1800,ate:3400,q:.9,pico:.45});
  }],
  'brasa-dor':[.52,.3,{v:3,pri:5,min:.45,eco:.3},k=>{
    const f=.94+.13*k.sorte();
    k.ton(262*f,.48,.36,{ate:158*f,at:.04,tipo:'sawtooth',grave:900});
    k.sopro(.38,1.4,{de:1080*f,ate:640*f,q:2.8,pico:.18});k.sopro(.3,.8,{de:1950*f,ate:1200*f,q:3,pico:.18});k.sopro(.16,.22,{de:3200,ate:2000,q:1.2,pico:.2});
  }],
  'brasa-queda':[1.3,.2,{v:2,pri:4,min:.15,duck:.3,eco:.35},k=>{
    k.rui(.2,.35,{de:620,ate:260,at:.05});k.baque(104,.24,1,{ate:40,em:.06});k.rui(.15,.8,{de:1300,ate:260,filtro:'lowpass',em:.06});
    k.sopro(.95,.55,{de:2600,ate:420,q:.8,pico:.12,em:.2});k.graos(6,.6,em=>k.rui(.01,.13,{de:2800+2600*k.sorte(),q:3,em:.35+em}));
  }],
  // Nix: passo quase sem peso e voz de sopro, sem corda vocal. Aguda, mas sem chiado longo.
  'nix-passo':[.16,.11,{v:4,pri:0,min:.12,eco:.35},k=>{
    k.ton(170+24*k.sorte(),.04,.5,{ate:96});k.rui(.04,.6,{de:1300,ate:600,filtro:'lowpass'});k.sopro(.12,.35,{de:900,ate:1500,q:1,pico:.4});
  }],
  'nix-esforco':[.44,.33,{v:3,pri:3,min:.5,eco:.45},k=>{
    const f=.93+.15*k.sorte();
    k.sopro(.3,1.5,{de:980*f,ate:1420*f,q:3.4,pico:.35});k.sopro(.26,.7,{de:2100*f,ate:2700*f,q:3.2,pico:.35});k.ton(420*f,.3,.12,{ate:560*f,at:.09});k.sopro(.4,.35,{de:420,ate:760,q:1.2,pico:.45});
  }],
  'nix-dor':[.5,.3,{v:3,pri:5,min:.45,eco:.45},k=>{
    const f=.94+.13*k.sorte();
    k.sopro(.36,1.5,{de:1500*f,ate:820*f,q:3.2,pico:.18});k.sopro(.3,.75,{de:2700*f,ate:1600*f,q:3,pico:.18});k.ton(620*f,.34,.14,{ate:330*f,at:.05});
  }],
  'nix-queda':[1.2,.26,{v:2,pri:4,min:.15,duck:.3,eco:.5},k=>{
    k.rui(.16,.3,{de:620,ate:260,at:.05});k.baque(128,.16,.6,{ate:60,em:.06});k.sopro(.85,.9,{de:1300,ate:360,q:2,pico:.2,em:.1});k.sopro(.8,.3,{de:2400,ate:800,q:1.6,pico:.25,em:.12});
  }],
  // Mundo e recompensas
  'moeda':[.55,0.37,{v:3,pri:1,min:.06,eco:.2},k=>{
    k.modos(2640,'moeda',.3,.36);k.modos(3520,'moeda',.38,.27,{em:.065});k.rui(.006,.4,{de:7000});
  }],
  'lendario':[2.5,0.429,{pri:5,min:.5,duck:.55,eco:.45},k=>{
    [...pedraMotivo,12].forEach((n,i)=>k.modos(pedraNota(n),'sino',i===5?1.5:.8,.24,{em:.12*i,at:.004}));
    [-12,-5,4].forEach(n=>k.ton(pedraNota(n),1.7,.13,{at:.5,em:.5,tipo:'triangle'}));k.rui(1.4,.1,{de:3600,ate:9000,q:2,at:.7});k.baque(110,.6,.45,{ate:55});
  }],
  'interacao':[.28,0.627,{v:3,pri:2,min:.08},k=>{
    const f=.96+.08*k.sorte();
    k.rui(.013,.6,{de:2100*f,q:1.2});k.ton(330*f,.05,.5,{ate:235*f,tipo:'triangle'});k.modos(660*f,'sino',.2,.12,{em:.03});k.rui(.013,.35,{de:1500,q:1.4,em:.07});
  }],
  'fonte':[1.95,0.6,{pri:3,min:.5,duck:.2,eco:.45},k=>{
    k.graos(17,1.15,em=>{const f=420+850*k.sorte();k.ton(f,.07,.27,{ate:f*1.75,em,at:.008});},1);
    k.rui(1.35,.25,{de:950,ate:2300,q:.8,at:.3});[-12,-5,0,4,11].forEach((n,i)=>k.ton(pedraNota(n),1.6,.12,{em:.07*i,at:.18}));
  }],
  'vitoria':[2.3,0.288,{pri:5,min:2,duck:.2,eco:.5},k=>{
    k.modos(440,'sino',2,.34);k.modos(659,'sino',1.7,.2,{em:.02});k.baque(110,.8,.8,{ate:52});k.rui(1.1,.18,{de:2400,ate:7600,q:1.4,at:.4});
  }],
  'derrota':[2.5,0.223,{pri:5,min:2,duck:.2,eco:.5},k=>{
    k.modos(220,'sino',2.3,.5);k.modos(233,'sino',2,.26,{em:.015});k.baque(62,1.2,.9,{ate:27});k.rui(.8,.35,{de:480,ate:90,filtro:'lowpass'});
  }],
  // Instrumentos da música, gravados em lá e afinados na hora
  'mus-citara':[2.3,0.47,{},k=>{
    [1,2,3.003,4.01,5.03,6.06].forEach((r,i)=>k.ton(220*r,2.1/(1+i*.75),.42/(1+i*.8),{at:.002}));k.rui(.018,.3,{de:1900,q:1.4});
  }],
  'mus-sino':[3,0.596,{},k=>{k.modos(440,'sino',2.8,.3,{at:.003});}],
  'mus-tambor':[.95,0.205,{v:2},k=>{
    k.baque(104,.75,1,{ate:43});k.baque(158,.2,.38,{ate:78});k.rui(.07,.5,{de:1100,ate:400,filtro:'lowpass'});k.rui(.012,.3,{de:2200});
  }],
  'mus-caixa':[.42,0.542,{v:2},k=>{
    k.ton(205,.2,.75,{ate:112});k.rui(.1,.45,{de:1250,ate:520,q:.7});k.rui(.01,.32,{de:3200});
  }],
  'mus-ferro':[.95,0.562,{v:2},k=>{
    k.modos(622,'placa',.75,.3);k.modos(1866,'lamina',.32,.12);k.rui(.012,.45,{de:4300});k.baque(170,.09,.4,{ate:90});
  }],
  'mus-elo':[.16,1.588,{v:3},k=>{k.graos(3,.035,em=>k.modos(2300+1500*k.sorte(),'placa',.05,.24,{em}));k.rui(.04,.22,{de:5600,q:1.4});}],
  // Detalhes de ambiente
  'amb-gota':[.4,1.161,{v:3},k=>{
    const f=950+700*k.sorte();k.ton(f,.05,.5,{ate:f*1.9,at:.004});k.ton(f*1.35,.11,.3,{ate:f*2.1,em:.055,at:.004});k.rui(.008,.14,{de:4600});
  }],
  'amb-corrente':[1.7,1.576,{v:3},k=>{
    k.graos(15,1.25,em=>k.modos(720+950*k.sorte(),'placa',.12,.19,{em}),1);k.rui(.8,.1,{de:520,q:2,at:.3});
  }],
  'amb-range':[1.25,29.712,{v:2},k=>{
    for(let i=0;i<22;i++)k.rui(.03,.42,{de:310+190*Math.sin(i*.24)+30*k.sorte(),q:12,em:.05*i+.012*k.sorte()});
  }],
  'amb-bigorna':[1.35,0.486,{v:2},k=>{k.modos(784,'placa',1.1,.32);k.modos(2093,'lamina',.45,.12);k.modos(784,'placa',.4,.12,{em:.21});}],
  'amb-osso':[.6,1.068,{v:3},k=>{k.graos(6,.42,em=>k.modos(520+720*k.sorte(),'osso',.055,.34,{em}),1);}]
};
