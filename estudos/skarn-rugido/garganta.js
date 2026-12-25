// Garganta de fera por modelo físico, sem gravação. Em estudo: só entra em src/ depois da escolha do Léo.
// O brado de hoje passa ondas regulares por três filtros com medida de boca humana. Aqui o ar percorre um tubo do
// tamanho do bicho, trecho por trecho, e cada batida da corda vocal sai um pouco diferente da anterior.
//   tons   altura em Hz ao longo do tempo      forca  volume, 0 a 1        boca  abertura, 0 a 1
//   rouco  irregularidade de cada batida, 0 a 1   dobra  uma batida forte e uma fraca, 0 a 1
//   tubo   da garganta à boca, em cm           ar     sopro misturado à voz     calor  saturação     estalo  força com que a corda fecha, que dá o brilho
const pedraLe=(l,k)=>{const x=Math.max(0,Math.min(1,k))*(l.length-1),i=Math.min(l.length-2,Math.floor(x)),u=x-i;return l[i]+(l[i+1]-l[i])*u*u*(3-2*u);};
// Um passo do ar pelo tubo. Fica à parte porque roda 44 mil vezes por segundo de som.
function pedraTubo(D,E,d2,e2,refl,N){
  for(let j=1;j<N;j++){const a=D[j-1],b=E[j],w=refl[j]*(a+b);d2[j]=(a-w)*.9988;e2[j-1]=(b+w)*.9988;}
}
function pedraGarganta({dur,tons,forca,boca,rouco=[.5,.5],dobra=[0,0],tubo=50,ar=.3,estalo=2.6,brilho=.12,calor=1.5,vol=1},sorte){
  const taxa=44100,n=Math.round(dur*taxa),sai=new Float32Array(n),N=Math.max(12,Math.round(tubo/.8)),passo=32;
  const gauss=()=>(sorte()+sorte()+sorte()+sorte()-2)*1.73;
  let D=new Float64Array(N+1),E=new Float64Array(N+1),d2=new Float64Array(N+1),e2=new Float64Array(N+1);
  const refl=new Float64Array(N+1);
  let fase=1,mult=1,amp=1,par=0,aberto=.6,deriva=0,lento=0,labio=0,passa=0,ultimo=0,manso=0,f=tons[0],r=0,v=0,db=0,chia=0,chia2=0,volta=.9,antes=0;
  for(let i=0;i<n;i++){
    if(i%passo===0){
      const k=i/n,b=pedraLe(boca,k);
      deriva=deriva*.985+gauss()*.0075;lento=lento*.9+gauss()*.012;
      f=pedraLe(tons,k)*(1+deriva+lento*.5);r=pedraLe(rouco,k);v=pedraLe(forca,k);db=pedraLe(dobra,k);
      // Garganta estreita na corda, larga na faringe, e a boca que abre em cone.
      let a0=.35;
      for(let j=1;j<N;j++){
        const x=j/N,faringe=.4+.5*Math.sin(Math.PI*Math.min(1,x/.55))**2,a=x<.5?faringe:faringe*(1-(x-.5)*2)+(.1+4.2*b*(x-.4))*(x-.5)*2;
        refl[j]=(a0-a)/(a0+a);a0=a;
      }
      volta=.93-.34*b;
    }
    fase+=f*mult/taxa;
    if(fase>=1){
      fase-=Math.floor(fase);par^=1;
      mult=Math.max(.6,Math.min(1.6,1+(mult-1)*.45+gauss()*.1*r));
      amp=Math.max(.25,1+gauss()*.26*r)*(par?1:1-.6*db);aberto=.5+.22*sorte();
    }
    const sobe=aberto*.68;
    const glote=fase<sobe?.5-.5*Math.cos(Math.PI*fase/sobe):fase<aberto?Math.cos(Math.PI/2*(fase-sobe)/(aberto-sobe)):0;
    // O sopro só passa quando a corda abre, como numa garganta real, com um resto contínuo.
    const branco=sorte()*2-1;chia+=(branco-chia)*.16;chia2+=(chia-chia2)*.3;
    const fonte=((glote-.3)*amp*.15+(glote-antes)*amp*estalo+chia2*ar*1.1*(.3+glote))*v;antes=glote;
    d2[0]=E[0]*.72+fonte;
    pedraTubo(D,E,d2,e2,refl,N);
    // Na boca o grave volta para dentro e o agudo escapa.
    const chega=D[N-1];labio+=(chega-labio)*.42;e2[N-1]=-volta*labio;
    const fora=chega-volta*labio;
    [D,d2]=[d2,D];[E,e2]=[e2,E];
    // Pressão ouvida de longe: sem o empurrão abaixo de 60 Hz e com o agudo caindo aos poucos.
    passa=.9915*(passa+fora-ultimo);ultimo=fora;manso+=(passa-manso)*.2;sai[i]=manso+passa*brilho;
  }
  // Rugido forte satura: calor diz quanto, medido sobre o trecho mais alto.
  let alto=0,soma=0;for(let i=0;i<n;i++){soma+=(sai[i]*sai[i]-soma)*.0005;alto=Math.max(alto,soma);}
  const ganho=calor*.6/Math.sqrt(alto+1e-12);for(let i=0;i<n;i++)sai[i]=Math.tanh(sai[i]*ganho);
  let pico=1e-6;for(const x of sai)pico=Math.max(pico,Math.abs(x));
  const borda=Math.min(n>>2,Math.round(.012*taxa));
  for(let i=0;i<n;i++)sai[i]*=vol/pico*Math.min(1,i/borda,(n-1-i)/(borda*4));
  return sai;
}
// Soma as gargantas de um momento. em = atraso de cada camada em segundos, vol = quanto ela pesa.
function pedraFeraSoma(camadas,sorte){
  const taxa=44100,d=new Float32Array(Math.ceil(Math.max(...camadas.map(c=>(c.em||0)+c.dur))*taxa)+1);
  for(const c of camadas){const g=pedraGarganta(c,sorte),o=Math.round((c.em||0)*taxa);for(let i=0;i<g.length;i++)d[o+i]+=g[i];}
  let pico=1e-6;for(const x of d)pico=Math.max(pico,Math.abs(x));for(let i=0;i<d.length;i++)d[i]*=.9/pico;
  return d;
}
function pedraFera(k,saida,t0,tom,camadas){
  const d=pedraFeraSoma(camadas,k.sorte),b=new AudioBuffer({length:d.length,sampleRate:44100});b.copyToChannel(d,0);
  const s=k.ctx.createBufferSource();s.buffer=b;s.playbackRate.value=tom;s.connect(saida);s.start(t0);
}
