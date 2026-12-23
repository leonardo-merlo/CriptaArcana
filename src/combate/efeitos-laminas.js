// Matéria dos poderes da espada e das adagas: leão, espada sagrada, crescente, escudos, sombras e lâminas rubi.
// Reaproveita o ruído, as malhas e a montagem de triângulos de efeitos-grimorio.js. As cores já estão no espaço da tela.
const lamSuave=(v,de,ate)=>{const k=clamp((v-de)/(ate-de),0,1);return k*k*(3-2*k);};
const lamPlano=`varying vec2 vQ;void main(){vQ=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const lamLinha=`float linha(float x,float w){return smoothstep(w,w*.25,abs(x));}`;
const lamFontes={
  crescente:[`attribute vec2 aUV;varying vec2 vF;void main(){vF=aUV;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  `uniform sampler2D uMapa;uniform float uT,uForca,uSome;uniform vec3 uCor;varying vec2 vF;
    void main(){float u=vF.x,v=vF.y,p=pow(sin(3.14159*u),.55);
      float n=texture2D(uMapa,vec2(u*1.3+.1,v*.45-uT*.5)).r,f=texture2D(uMapa,vec2(u*1.1-uT*.35,v*1.5+u*.35)).a,g=texture2D(uMapa,vec2(u*2.3+uT*.3,v*.7-uT)).r;
      float fio=smoothstep(.06,.0,abs(v-.055)),corpo=smoothstep(.0,.05,v)*smoothstep(.72,.12,v);
      float fiapo=smoothstep(.66,.9,f)*smoothstep(1.,.2,v)*(.45+.55*g),veu=smoothstep(1.,.1,v)*.4*n;
      float vivo=smoothstep(uSome*1.25-.2,uSome*1.25,n*.62+(1.-v)*.42);
      float a=clamp(corpo*(.62+.3*n)+fiapo*.85+veu+fio,0.,1.)*p*vivo*uForca;
      vec3 c=mix(uCor*.42,uCor,clamp(corpo*1.2+fiapo*.6,0.,1.));c=mix(c,vec3(.93,1.,.97),clamp(fio*1.25+corpo*corpo*.4*smoothstep(.24,.08,v)+fiapo*.3,0.,1.));
      gl_FragColor=vec4(c*a+uCor*exp(-v*4.)*.22*p*vivo*uForca,a*.78);}`],
  leao:[`attribute vec4 aTom;uniform float uT,uBoca,uPasso;varying vec3 vN,vV,vL;varying float vS,vP;
    vec2 roda(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
    void main(){vec3 p=position,n=normal;
      if(aTom.y>.5){vec2 e=vec2(1.47,1.17);p.yz=e+roda(p.yz-e,uBoca);n.yz=roda(n.yz,uBoca);}
      if(aTom.w!=0.){vec2 e=p.z>-.5?vec2(1.2,.4):vec2(1.15,-1.35);p.yz=e+roda(p.yz-e,aTom.w*uPasso);n.yz=roda(n.yz,aTom.w*uPasso);}
      float o=aTom.z;p+=o*vec3(.1*sin(uT*21.+p.z*4.5+p.y*3.),.1*sin(uT*25.+p.x*6.+p.z*3.),.05*sin(uT*17.+p.y*7.));
      vS=aTom.x;vP=o;vL=p;vec4 v=modelViewMatrix*vec4(p,1.);vN=normalMatrix*n;vV=v.xyz;gl_Position=projectionMatrix*v;}`,
  `uniform sampler2D uMapa;uniform float uT,uSome,uForca;varying vec3 vN,vV,vL;varying float vS,vP;
    void main(){vec3 n=normalize(vN),o=normalize(-vV);if(dot(n,o)<0.)n=-n;float f=1.-dot(n,o);
      float q=texture2D(uMapa,vec2(vL.y*.3+vL.x*.2,vL.z*.2+uT*.9)).r,fio=texture2D(uMapa,vec2(vL.y*.55+vL.x*.4,vL.z*.13+uT*1.1)).a;
      float cauda=smoothstep(-3.1,-1.3,vL.z);
      if(q+cauda*.75<uSome*1.9+.36*(1.-cauda))discard;
      float l=clamp(dot(n,normalize(vec3(-.35,.8,.48)))*.62+.38,0.,1.);
      vec3 c=mix(vec3(.02,.4,.34),vec3(.5,1.,.82),l*l*1.15);float a=.8;
      if(vS>.5){c=mix(vec3(.0,.17,.19),vec3(.04,.58,.42),l*.9);c=mix(c,vec3(.45,1.,.8),smoothstep(.55,1.,vP)*.5+.35*smoothstep(.6,.92,fio)*vP);a=.86;}
      c+=vec3(.35,.95,.72)*pow(f,2.)*.5+vec3(.3,.8,.6)*smoothstep(.8,.97,fio)*.45;
      if(vS>1.5){c=vec3(.95,1.,.98);a=1.;}if(vS>2.5){c=vec3(.0,.09,.1);a=.92;}
      a*=mix(.35,1.,cauda)*uForca;gl_FragColor=vec4(c*a,a*.9);}`],
  // Fita entre dois pontos, sempre de frente para a câmera.
  risco:[`uniform vec3 uDe,uAte,uArco;uniform float uLarg;varying vec2 vF;
    vec3 trilha(float t){return mix(uDe,uAte,t)+uArco*4.*t*(1.-t);}
    void main(){float t=position.x+.5;vec4 v=modelViewMatrix*vec4(trilha(t),1.),w=modelViewMatrix*vec4(trilha(t+.01),1.);
      vec2 d=normalize(w.xy-v.xy+vec2(.00001));v.xy+=vec2(-d.y,d.x)*position.y*2.*uLarg;v.z+=.4;vF=vec2(t,position.y*2.);gl_Position=projectionMatrix*v;}`,
  `uniform sampler2D uMapa;uniform float uT,uCabeca,uRabo,uForca,uFeixe;uniform vec3 uCor;varying vec2 vF;
    void main(){float t=vF.x,s=abs(vF.y);float a;vec3 c;
      if(uFeixe>.5){float n=texture2D(uMapa,vec2(vF.y*.35,t*.12+uT*1.1)).a,m=texture2D(uMapa,vec2(vF.y*.8+.3,t*.2+uT*1.7)).r;
        a=pow(1.-s,1.6)*(.28+.8*smoothstep(.55,.95,n)+.35*m)*smoothstep(1.,.45,t)*uForca;c=mix(uCor,vec3(1.,.97,.85),pow(1.-s,4.)*.8);gl_FragColor=vec4(c*a,a*.12);return;}
      float larg=smoothstep(uRabo,uRabo+.8,t)*smoothstep(uCabeca+.001,uCabeca-.06,t);if(larg<=.002)discard;s/=max(larg,.02);if(s>1.)discard;
      float n=texture2D(uMapa,vec2(t*.5-uT*1.5,vF.y*.22+.4)).a;
      float nucleo=smoothstep(.2,.04,s),halo=pow(1.-s,1.7),fio=smoothstep(.78,.95,n)*(1.-s);
      a=clamp(nucleo+halo*.62+fio*.5,0.,1.)*uForca;c=mix(uCor,vec3(1.,.96,1.),clamp(nucleo+fio*.35,0.,1.));gl_FragColor=vec4(c*a,a*.55);}`],
  // Lanças de luz que partem do contato, cada uma com comprimento e atraso próprios.
  raios:[`attribute vec3 aDir;attribute vec4 aDado;uniform float uK,uRaio;varying vec2 vF;varying float vV;
    void main(){float k=clamp((uK-aDado.z)/(1.-aDado.z),0.,1.),e=1.-pow(1.-k,3.4),l=aDado.x*uRaio;
      vec4 a=modelViewMatrix*vec4(aDir*l*(.1+.86*k*k),1.),b=modelViewMatrix*vec4(aDir*l*(.12+.88*e),1.);
      vec2 d=normalize(b.xy-a.xy+vec2(.0001));float t=position.y+.5;vec4 v=mix(a,b,t);v.xy+=vec2(-d.y,d.x)*position.x*2.*aDado.y*uRaio*(1.-.5*k);v.z+=.5;
      vF=vec2(position.x*2.,t);vV=1.-k*k;gl_Position=projectionMatrix*v;}`,
  `uniform vec3 uCor;uniform float uForca;varying vec2 vF;varying float vV;
    void main(){float w=min(vF.y*3.2,(1.-vF.y)*1.35);float s=abs(vF.x)/max(w,.001);if(s>1.)discard;
      float n=smoothstep(.42,.05,s)*smoothstep(1.,.35,vF.y),a=(n*.7+pow(1.-s,.9))*vV*uForca;gl_FragColor=vec4(mix(uCor,vec3(1.,.98,.92),n*.8)*a,a*.6);}`],
  onda:[lamPlano,`uniform sampler2D uMapa;uniform float uK,uForca;uniform vec3 uCor;varying vec2 vQ;
    void main(){float r=length(vQ);if(r>1.)discard;float a=atan(vQ.y,vQ.x)/6.28318,d=uK*.97-r;float n=textureLod(uMapa,vec2(a*4.,r*.3-uK*.3),1.).a,m=texture2D(uMapa,vQ*.8).r;
      float b=smoothstep(.035,.0,abs(d)),c=step(0.,d)*smoothstep(.42,.0,d);float v=b+c*(.25+.75*smoothstep(.6,.95,n))*(.4+.6*m);
      v*=uForca;gl_FragColor=vec4(mix(uCor,vec3(1.,.97,.9),b*.3)*min(v,1.),v*.45);}`],
  selo:[lamPlano,`uniform float uT,uForca,uAbre,uProg;uniform vec3 uCor;varying vec2 vQ;${lamLinha}
    float acaso(float n){return fract(sin(n*91.7)*437.5);}
    float poli(vec2 q,float g,float ap){float a=atan(q.y,q.x)+g;return cos(mod(a,1.5708)-.7854)*length(q)-ap;}
    void main(){float r=length(vQ);if(r>1.)discard;float a=atan(vQ.y,vQ.x)/6.28318;
      float v=linha(r-.955,.022)+.75*linha(r-.875,.012)+.8*linha(r-.6,.016)+.6*linha(r-.2,.014);
      v+=.55*step(.875,r)*step(r,.955)*step(.8,fract(a*48.));
      float c=a*12.+uT*.12,i=floor(c);vec2 g=vec2((fract(c)-.5)*r*.52,(r-.737)*1.02);float s=acaso(i+3.),faixa=step(abs(g.y),.1)*step(abs(g.x),.09);
      float gl=linha(g.x+(s-.5)*.07,.013)+linha(g.y*(s>.5?1.:-1.)-g.x*1.3+.02,.015)*step(.35,s)+linha(length(g-vec2(0.,.03))-.045,.013)*step(s,.6);
      v+=.85*gl*faixa;
      if(r<.6){v+=.6*linha(poli(vQ,uT*.25,.415),.013)+.6*linha(poli(vQ,.7854+uT*.25,.415),.013);}
      v+=.8*exp(-min(abs(vQ.x),abs(vQ.y))*70.)*smoothstep(.55,.0,r)+exp(-r*r*70.)*1.2;
      float volta=fract(.25-a);v+=.75*linha(r-.915,.04)*step(volta,uProg);
      v*=smoothstep(uAbre+.02,uAbre-.06,r)*uForca;v=min(v,1.25);gl_FragColor=vec4(mix(uCor,vec3(1.,.97,.88),clamp(v-.95,0.,.5))*v,v*.55);}`],
  rachado:[lamPlano,`uniform sampler2D uMapa;uniform float uAbre,uCalor,uAlfa;varying vec2 vQ;
    void main(){float r=length(vQ);if(r>1.)discard;float a=atan(vQ.y,vQ.x),n=texture2D(uMapa,vQ*.7).r;
      vec2 torto=(vec2(n,texture2D(uMapa,vQ*.9+.4).r)-.5)*.16;float b=texture2D(uMapa,vQ*.42+.63+torto).b,b2=texture2D(uMapa,vQ*.95+.2+torto).b;
      float limite=uAbre*(.78+.3*(n-.5)+.2*pow(abs(cos(a*3.5+n*2.)),6.)),m=smoothstep(limite,limite-.16,r);if(m<=0.)discard;
      float larg=.045+.13*(1.-r)*(1.-r),fenda=max(smoothstep(larg,larg*.35,b)*smoothstep(.95,.5,r),smoothstep(larg*.6,larg*.2,b2)*smoothstep(.6,.2,r));
      // Fendas mestras: nascem na ponta da espada, ziguezagueiam e afinam até a borda.
      float gira=a*1.4324+(texture2D(uMapa,vec2(r*.55,.31)).r-.5)*1.7+(texture2D(uMapa,vQ*1.9).r-.5)*.5,raio=abs(fract(gira)-.5)*r*.698;
      raio=.349*r-raio;fenda=max(fenda,smoothstep(.034*(1.15-r),.012*(1.15-r),raio)*smoothstep(.02,.12,r));
      float labio=smoothstep(larg*2.1,larg,b)*(1.-fenda);
      float al=clamp(.6*smoothstep(1.,.15,r)+fenda*.95,0.,.96)*m;vec3 cor=mix(vec3(.03,.03,.055),vec3(.42,.36,.3),labio*.55);
      vec3 luz=(mix(vec3(1.,.66,.14),vec3(1.,.95,.7),exp(-r*r*7.))*fenda*(.8+1.1*exp(-r*r*2.6))+vec3(1.,.72,.25)*(exp(-r*r*16.)*.7+labio*.22*(1.-r)))*uCalor*m;
      gl_FragColor=vec4((cor*al+luz)*uAlfa,al*uAlfa);}`],
  espada:[`attribute vec2 aTom;uniform float uHalo;varying vec3 vN,vV,vL;varying vec2 vS;
    void main(){vS=aTom;vL=position;vec3 p=position+(uHalo>0.?normal*uHalo:vec3(0.));vec4 v=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normal;vV=v.xyz;gl_Position=projectionMatrix*v;}`,
  `uniform sampler2D uMapa;uniform float uT,uHalo,uSome,uForca;varying vec3 vN,vV,vL;varying vec2 vS;
    void main(){float q=texture2D(uMapa,vec2(vL.x*.4+vL.z*.3,vL.y*.16)).r;float corta=uSome*7.6-1.2+q*1.2;if(uSome>0.&&vL.y<corta)discard;
      vec3 n=normalize(vN),o=normalize(-vV);float d=dot(n,o);
      if(uHalo>0.){float h=pow(clamp(abs(d),0.,1.),1.6)*.55*uForca;gl_FragColor=vec4(vec3(1.,.6,.13)*h,0.);return;}
      if(d<0.)n=-n;float f=1.-abs(d),l=clamp(dot(n,normalize(vec3(-.5,.6,.62)))*.62+.38,0.,1.);vec3 r=reflect(-o,n);
      float brilho=pow(clamp(dot(r,normalize(vec3(-.4,.75,.5))),0.,1.),9.);vec3 c;
      if(vS.x<.5){c=mix(vec3(.93,.52,.1),vec3(1.,.93,.6),l*l*1.15);c=mix(c,vec3(1.,.99,.9),smoothstep(.55,1.,vS.y)*.85);
        c+=vec3(1.,.8,.4)*smoothstep(.1,.0,abs(fract(vL.y*.42-uT*2.2)-.5)-.02)*.22+vec3(1.,.75,.3)*smoothstep(1.4,.0,vL.y)*.5;}
      else if(vS.x<1.5)c=mix(vec3(.36,.17,.03),vec3(1.,.77,.25),l*1.1)+vec3(1.,.9,.6)*brilho;
      else if(vS.x<2.5)c=mix(vec3(1.,.72,.2),vec3(1.),l*l)+brilho;
      else c=mix(vec3(.16,.07,.03),vec3(.52,.28,.12),l)*(.72+.5*step(.45,fract(vL.y*5.5+vL.x*.9)));
      c+=vec3(1.,.7,.25)*f*f*.35+vec3(1.,.9,.6)*smoothstep(corta+.35,corta,vL.y)*step(.001,uSome);gl_FragColor=vec4(c,1.)*uForca;}`],
  laje:[`attribute vec3 aCentro;attribute vec2 aDado;uniform float uSobe,uDesce;varying vec3 vN;varying vec2 vS;
    void main(){float k=clamp((uSobe-aDado.x)/(1.-aDado.x),0.,1.),s=1.+2.7*pow(k-1.,3.)+1.7*pow(k-1.,2.);
      vec3 p=position;p.y+=-(1.-s)*1.-uDesce*.9;vS=vec2(length(position.xz),position.y);vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  `uniform sampler2D uMapa;uniform float uCalor;varying vec3 vN;varying vec2 vS;
    void main(){vec3 n=normalize(vN);float l=clamp(dot(n,normalize(vec3(-.4,.8,.45)))*.7+.3,0.,1.);vec3 c=mix(vec3(.07,.07,.12),vec3(.42,.4,.44),l*l)*(.75+.5*texture2D(uMapa,vS*.5).r);
      float g=smoothstep(2.6,.7,vS.x)*(1.-l*.75);c+=vec3(1.,.63,.16)*g*uCalor;gl_FragColor=vec4(c,1.);}`],
  escudo:[`varying vec3 vN,vV,vL;void main(){vL=position;vec4 v=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=v.xyz;gl_Position=projectionMatrix*v;}`,
  `uniform sampler2D uMapa;uniform float uT,uForma,uSome;uniform vec3 uGolpe;varying vec3 vN,vV,vL;${lamLinha}
    void main(){vec2 q=vL.xy;float r=length(q),a=atan(q.y,q.x)/6.28318;vec3 n=normalize(vN),o=normalize(-vV);if(dot(n,o)<0.)n=-n;
      float ruido=texture2D(uMapa,q*.35+.2).r;if(ruido<uSome*1.15-.1)discard;
      float traco=smoothstep(0.,.06,uForma*1.7-fract(a+.25)),cheio=smoothstep(.45,1.,uForma);
      float aro=smoothstep(.885,.9,r),fr=linha(r-.94,.028)*.6+linha(r-.86,.02)+linha(r-.52,.018)+linha(r-.27,.024);
      float gomo=abs(fract(a*12.)-.5)*r*.5236,raio=linha(gomo-.2618*r+.0,.012)*step(.52,r)*step(r,.86);
      float g2=abs(fract(a*6.+.5)-.5)*r*1.0472;raio+=linha(g2-.5236*r,.012)*step(.27,r)*step(r,.52);
      float placa=.5+.5*sin(floor(a*12.)*2.4+floor(r*2.3)*1.7),miolo=smoothstep(.27,.24,r);
      float l=clamp(dot(n,normalize(vec3(-.45,.75,.48)))*.6+.4,0.,1.),brilho=smoothstep(.07,.0,abs(q.x*.7+q.y*.7+1.6-fract(uT*.42)*3.4)-.03);
      vec3 c=mix(vec3(.55,.28,.05),vec3(1.,.72,.24),l*.7+placa*.25);float al=(.34+.13*placa+.1*ruido)*cheio;
      float forte=clamp(fr*.85+raio*.7,0.,1.)*traco;c=mix(c,vec3(1.,.86,.45),forte);al=max(al,forte*.92);
      if(aro>0.){c=mix(c,mix(vec3(.72,.4,.07),vec3(1.,.88,.5),l),aro*traco);al=max(al,aro*.95*traco);}
      c=mix(c,mix(vec3(.6,.3,.06),vec3(1.,.93,.65),l),miolo*cheio);al=max(al,miolo*.9*cheio);
      c+=vec3(1.,.85,.5)*brilho*.35*cheio;al+=brilho*.1*cheio;
      float d=length(q-uGolpe.xy),k=uGolpe.z;if(k<1.){float w=exp(-pow((d-k*1.5)*9.,2.))*(1.-k)+exp(-d*d*22.)*(1.-k)*(1.-k)*1.6;c+=vec3(1.,.9,.6)*w;al=max(al,min(1.,w));}
      c+=vec3(1.,.85,.4)*smoothstep(uSome*1.15+.06,uSome*1.15-.1,ruido)*step(.01,uSome);
      gl_FragColor=vec4(c*al,al*.88);}`],
  sombra:[`attribute float aOsso;uniform vec4 uOssos[180];uniform float uFora;varying vec3 vN,vV,vL;
    void main(){int i=int(aOsso+.5)*3;vec4 a=uOssos[i],b=uOssos[i+1],c=uOssos[i+2],q=vec4(position,1.);vec3 p=vec3(dot(a,q),dot(b,q),dot(c,q));
      vec3 e=vec3(a.x*a.x+b.x*b.x+c.x*c.x,a.y*a.y+b.y*b.y+c.y*c.y,a.z*a.z+b.z*b.z+c.z*c.z),m=normal/max(e,vec3(1e-5));
      vL=p;vec4 v=modelViewMatrix*vec4(p,1.);vN=normalMatrix*vec3(dot(a.xyz,m),dot(b.xyz,m),dot(c.xyz,m));vV=v.xyz;
      if(uFora>0.){vec4 o=modelViewMatrix*vec4(a.w,b.w,c.w,1.);v.xy+=normalize(v.xy-o.xy+vec2(.0001))*uFora;v.z-=.05;}gl_Position=projectionMatrix*v;}`,
  `uniform sampler2D uMapa;uniform float uT,uSome,uSobe,uFora,uForca;varying vec3 vN,vV,vL;
    void main(){vec3 d=(vL-vec3(0.,1.,0.))*vec3(.72,.6,.72);float q=texture2D(uMapa,vec2(vL.x*.3+vL.z*.24,vL.y*.26-uT*.22)).r;
      float resta=(1.-uSome)*1.75-length(d)-(q-.5)*1.1;float sobe=uSobe*3.1-.2-vL.y+(q-.5)*.8;if(min(resta,sobe)<0.)discard;float brasa=max(smoothstep(.09,.0,resta)*step(.002,uSome),smoothstep(.16,.0,sobe))*.85;
      if(uFora>0.){float a=.85*uForca;gl_FragColor=vec4(mix(vec3(.66,.4,1.),vec3(.92,.78,1.),brasa)*a,a*.6);return;}
      vec3 n=normalize(vN),o=normalize(-vV);if(dot(n,o)<0.)n=-n;float f=1.-dot(n,o);
      float veu=smoothstep(.62,.9,texture2D(uMapa,vec2(vL.x*.5+vL.z*.4,vL.y*.4-uT*.45)).a);
      vec3 c=mix(vec3(.03,.008,.085),vec3(.15,.055,.33),clamp(n.y*.4+.1+veu*.45,0.,1.))+vec3(.62,.36,1.)*smoothstep(.55,.98,f)*.7+vec3(.85,.65,1.)*brasa;
      float a=(.84+.16*brasa)*uForca;gl_FragColor=vec4(c*a,a);}`],
  // Lâminas em órbita. O rastro repete a mesma conta de raio e ângulo em instantes anteriores.
  orbita:[`attribute vec3 aTom;uniform float uK,uGiro,uTam;varying vec3 vN,vV;varying vec3 vS;
    float raio(float k){return 1.13+2.74*sin(clamp(k,0.,1.)*3.14159);}
    void main(){float f=uGiro+aTom.x*1.0472,r=raio(uK);vec3 R=vec3(sin(f),0.,cos(f)),T=vec3(cos(f),0.,-sin(f));
      vec3 t=normalize(T*r+R*(8.608*cos(uK*3.14159)/18.)),l=vec3(-t.z,0.,t.x);
      vec3 q=position*uTam,p=R*r+l*q.x+t*q.z+vec3(0.,.86+q.y,0.);vS=vec3(aTom.yz,position.z);
      vec4 v=modelViewMatrix*vec4(p,1.);vN=normalMatrix*(l*normal.x+t*normal.z+vec3(0.,normal.y,0.));vV=v.xyz;gl_Position=projectionMatrix*v;}`,
  `uniform float uForca;varying vec3 vN,vV,vS;
    void main(){vec3 n=normalize(vN),o=normalize(-vV);if(dot(n,o)<0.)n=-n;float l=clamp(dot(n,normalize(vec3(-.45,.75,.48)))*.65+.35,0.,1.);vec3 c;
      if(vS.x<.5){c=mix(vec3(.42,.0,.05),vec3(.98,.1,.16),l);c=mix(c,vec3(1.,.9,.86),max(smoothstep(.45,.95,vS.y),smoothstep(.85,1.15,vS.z)*.8));}
      else if(vS.x<1.5)c=mix(vec3(.45,.22,.04),vec3(1.,.82,.36),l);else c=mix(vec3(.12,.05,.04),vec3(.45,.22,.13),l);
      gl_FragColor=vec4(c,1.)*uForca;}`],
  esteira:[`attribute vec4 aFita;uniform float uK,uGiro;varying vec2 vF;varying float vI;
    void main(){float u=aFita.y,d=u*(.98-.3*abs(aFita.w)),k=uK-d/18.,f=uGiro+aFita.x*1.0472-d;float r=1.13+2.74*sin(max(k,0.)*3.14159)+aFita.w*.4*(.3+u);
      float w=(aFita.w==0.?.34:.07)*(1.-u*.75);r+=aFita.z*w;vF=vec2(u,aFita.z);vI=(aFita.w==0.?1.:.62)*step(0.,k);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(sin(f)*r,.84,cos(f)*r,1.);}`,
  `uniform float uForca;varying vec2 vF;varying float vI;
    void main(){float s=abs(vF.y),n=smoothstep(.5,.1,s)*(1.-vF.x),a=pow(1.-vF.x,1.35)*(pow(1.-s,1.2)*.9+n*.7)*vI*uForca;
      gl_FragColor=vec4(mix(vec3(1.,.09,.17),vec3(1.,.88,.84),min(1.,n*1.35))*a,a*.5);}`],
  sigilo:[`varying vec2 vQ;uniform float uTam;void main(){vQ=position.xy*2.;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=vQ*uTam;v.z+=.9;gl_Position=projectionMatrix*v;}`,
  `uniform sampler2D uFig;uniform float uForca,uPulso;varying vec2 vQ;
    void main(){vec4 t=texture2D(uFig,vQ*.5+.5);float r=length(vQ);float fundo=smoothstep(.66,.6,r)*.72;
      vec3 c=mix(vec3(1.,.08,.14),vec3(1.,.8,.76),.42+.45*uPulso);float a=max(fundo,t.r);
      gl_FragColor=vec4((vec3(.13,.0,.03)*fundo*(1.-t.r)+c*t.r+vec3(1.,.05,.12)*t.g*(1.-t.r)*(.35+.6*uPulso))*uForca,a*uForca);}`]
};
const lamDupla={side:THREE.DoubleSide,forceSinglePass:true};
function lamMat(nome,dados={},opcoes={},uniforms){
  if(!uniforms){uniforms={uMapa:{value:grimRuido()},uT:{value:0}};for(const k in dados)uniforms[k]={value:dados[k]};}
  const [vertexShader,fragmentShader]=lamFontes[nome];
  return new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,premultipliedAlpha:true,toneMapped:false,...opcoes});
}
function lamChao(parent,nome,raio,dados,y=.06){
  const m=grimMalha(parent,flatPlane(),lamMat(nome,dados),-1,0,y,0);m.scale.set(raio*2,1,raio*2);return m;
}
// Grava a profundidade antes da cor. O corpo fica translúcido sem mostrar as próprias faces de trás.
function lamCorpo(parent,geo,nome,dados,ordem,vao=.1){
  const cor=lamMat(nome,dados,lamDupla);
  grimMalha(parent,geo,lamMat(nome,null,{...lamDupla,colorWrite:false,depthWrite:true},cor.uniforms),ordem);
  return grimMalha(parent,geo,cor,ordem+vao);
}
const lamFita=()=>G('lamFita',()=>new THREE.PlaneGeometry(1,1,18,1));
const lamCampos=[['aDir',3],['aDado',4]];
const lamRaios=v=>grimInstancias('lamRaios'+v,lamCampos,()=>{
  const n=[15,24,11][v],r=grimSorteio(300+v);
  return Array.from({length:n},(_,i)=>{
    const a=i*TAU/n+r(-.14,.14),h=v===1?r(.02,.75):r(-.25,.8),d=new THREE.Vector3(Math.cos(a),h,Math.sin(a)).normalize(),longo=i%3===0?1:r(.42,.78);
    return [d.x,d.y,d.z,longo,r(.034,.055)*(longo===1?1.35:1),r(0,.14),r()];
  });
});
// Contato comum: estrela no ponto atingido e lanças de luz na cor da arma.
function lamEstouro(x,y,z,cor,raio,dura=.3,v=0){
  const g=pedraFx({x,z},dura,(m,k)=>{
    lanca.material.uniforms.uK.value=k;estrela.material.uniforms.uForca.value=.95*(1-k)**1.8;estrela.material.uniforms.uTam.value=raio*(.5+.35*k);
  });
  const lanca=grimMalha(g,lamRaios(v),lamMat('raios',{uK:0,uRaio:raio,uCor:grimCor(cor),uForca:1},lamDupla),6,0,y,0);
  const estrela=grimMalha(g,grimQuadro(),grimMat('estrela',{uTam:raio*.5,uForca:1,uAnel:0,uCor:grimCor(cor)}),6,0,y,0);
  return g;
}
function lamOnda(x,z,cor,raio,dura){
  const g=pedraFx({x,z},dura,(m,k)=>{const u=o.material.uniforms;u.uK.value=1-(1-k)**2.6;u.uForca.value=1.1*(1-k)**1.2;});
  const o=lamChao(g,'onda',raio,{uK:0,uForca:1,uCor:grimCor(cor)},.075);
}
function lamRisco(de,ate,cor,larg,dura,arco=[0,0,0]){
  const g=pedraFx({x:0,z:0},dura,(m,k)=>{
    const u=r.material.uniforms;u.uT.value=k*dura;u.uCabeca.value=.35+k*5;u.uRabo.value=-.12+1.05*lamSuave(k,.15,1);u.uForca.value=1.15*(1-k**3);
  });
  const r=grimMalha(g,lamFita(),lamMat('risco',{uDe:new THREE.Vector3(...de),uAte:new THREE.Vector3(...ate),uArco:new THREE.Vector3(...arco),uLarg:larg,uCabeca:.35,uRabo:-.5,uForca:1,uFeixe:0,uCor:grimCor(cor)},lamDupla),5);
}
function lamVapor(parent,geo,fundo,topo,ordem,y){
  return grimMalha(parent,geo,grimMat('vapor',{uEsc:new THREE.Vector3(1,1,1),uTam:1,uDens:0,uRasga:0,uVeio:0,uFundo:grimCor(fundo),uTopo:grimCor(topo),
    uBrilho:grimCor(0x9a5cff),uLuzA:new THREE.Vector4(),uLuzB:new THREE.Vector4()}),ordem,0,y,0);
}
// Fumaça de sombra rente ao chão, usada na partida, na chegada e na invocação.
function lamFumo(x,z,raio,dura,dens=.8){
  const g=pedraFx({x,z},dura,(m,k)=>{
    const u=v.material.uniforms,e=1-(1-k)**2.4;u.uT.value=k*dura;u.uEsc.value.set(raio*(.45+.75*e),.5+.7*e,raio*(.45+.75*e));
    u.uTam.value=raio*(.42+.3*e);u.uRasga.value=.1+1.05*k;u.uDens.value=dens*Math.min(1,k*9)*(1-k*k);m.rotation.y=-k*1.5;
  });
  const v=lamVapor(g,grimPoeiraAnel(),0x0a0414,0x40266e,3,.12);
}

/* ---------- geometrias ---------- */
const lamCrescenteGeo=()=>G('lamCrescente',()=>{
  const pos=[],uv=[],idx=[],N=44,M=5;
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
    const u=i/N,v=j/M,a=(u-.5)*2.72,w=.05+2.35*Math.pow(Math.sin(Math.PI*u),.85);
    pos.push(Math.sin(a)*(2.72-v*.55*Math.sin(Math.PI*u)),.1+.32*v,Math.cos(a)*2.72-v*w);uv.push(u,v);
    if(i&&j){const k=i*(M+1)+j;idx.push(k,k-1,k-M-2,k,k-M-2,k-M-1);}
  }
  const g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aUV',new THREE.Float32BufferAttribute(uv,2));return g;
});
// Ferramentas de casco facetado: seções de oito lados, tubo por pontos e lâmina de três faces.
function lamFerramentas(tri){
  const quad=(a,b,c,d,t)=>{tri([a,b,c],{aTom:t});tri([a,c,d],{aTom:t});};
  const une=(S,t)=>{
    const n=S[0].length;
    for(let k=1;k<S.length;k++)for(let i=0;i<n;i++){const j=(i+1)%n;quad(S[k-1][i],S[k][i],S[k][j],S[k-1][j],t);}
    for(const s of [S[0],S.at(-1)])for(let i=1;i<n-1;i++)tri([s[0],s[i],s[i+1]],{aTom:t});
  };
  // Linhas [z, centro y, meia largura, topo, base].
  const casco=(linhas,t)=>une(linhas.map(([z,y,w,c,b])=>[[0,y+c,z],[w*.66,y+c*.78,z],[w,y+c*.08,z],[w*.7,y-b*.78,z],[0,y-b,z],[-w*.7,y-b*.78,z],[-w,y+c*.08,z],[-w*.66,y+c*.78,z]]),t);
  // Pontos [x, y, z, raio], com seção perpendicular ao trajeto.
  const tubo=(pts,t,n=6)=>une(pts.map((p,i)=>{
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],f=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const l=new THREE.Vector3(1,0,0).addScaledVector(f,-f.x).normalize(),s=new THREE.Vector3().crossVectors(f,l);
    return Array.from({length:n},(_,j)=>{const q=j*TAU/n,c=Math.cos(q)*p[3],d=Math.sin(q)*p[3];return [p[0]+l.x*c+s.x*d,p[1]+l.y*c+s.y*d,p[2]+l.z*c+s.z*d];});
  }),t);
  return {quad,une,casco,tubo};
}
const lamLeaoGeo=()=>grimMonta('lamLeao',{aTom:4},tri=>{
  const {casco,tubo}=lamFerramentas(tri),r=grimSorteio(77),pelo=[0,0,0,0],dente=[2,0,0,0];
  casco([[-1.85,1.18,.2,.22,.2],[-1.6,1.18,.38,.34,.34],[-1.2,1.2,.46,.4,.46],[-.65,1.2,.42,.34,.38],[-.1,1.28,.52,.42,.5],[.35,1.4,.6,.5,.62],[.75,1.55,.5,.46,.56]],pelo);
  const faca=tri=>(a,b,p,e,t)=>{const m=[(a[0]+b[0])/2+e[0],(a[1]+b[1])/2+e[1],(a[2]+b[2])/2+e[2]],ts=t[2]?[t.with(2,0),t.with(2,0),t]:[t,t,t];tri([a,m,p],{aTom:ts});tri([m,b,p],{aTom:ts});tri([b,a,p],{aTom:ts});};
  const lamina=faca(tri);
  {
  // A cabeça cresce em torno do pescoço para ler à distância.
  const bruto=tri,maior=p=>[p[0]*1.22,1.62+(p[1]-1.62)*1.22,.8+(p[2]-.8)*1.16];
  const tri2=(p,d)=>bruto(p.map(maior),d),F2=lamFerramentas(tri2),lamina2=faca(tri2);
  // Crânio, focinho curto e quadrado, nariz e queixo articulado.
  F2.casco([[.6,1.8,.42,.42,.4],[.92,1.88,.52,.44,.38],[1.16,1.88,.5,.38,.32],[1.34,1.8,.4,.27,.25],[1.46,1.73,.35,.22,.21],[1.72,1.71,.34,.22,.2],[1.86,1.68,.27,.17,.17]],pelo);
  F2.casco([[1.78,1.88,.17,.05,.07],[1.92,1.86,.16,.05,.1],[1.95,1.76,.05,.03,.05]],[3,0,0,0]);
  F2.casco([[.98,1.45,.37,.07,.2],[1.34,1.43,.32,.06,.2],[1.6,1.42,.27,.06,.2],[1.75,1.43,.17,.06,.14]],[0,1,0,0]);
  F2.casco([[.98,1.53,.32,.03,.06],[1.35,1.52,.26,.03,.05],[1.6,1.51,.2,.02,.04]],[3,1,0,0]);
  F2.casco([[.98,1.56,.33,.04,.05],[1.45,1.53,.29,.03,.05],[1.76,1.52,.23,.03,.04]],[3,0,0,0]);
  for(const s of [-1,1]){
    // Sobrancelha, olho, orelha, bochecha e presas.
    lamina2([s*.09,2.08,1.36],[s*.48,2.1,1.06],[s*.3,2.27,.8],[0,.05,.08],[0,0,0,0]);
    lamina2([s*.15,1.94,1.44],[s*.45,2.05,1.18],[s*.4,1.86,1.33],[s*.05,0,.1],dente);
    // Orelha redonda à frente da juba.
    for(const [e,m] of [[0,[0,0,0,0]],[.05,[3,0,0,0]]]){
      const c=[s*.46,2.3,.92+e],R=.2-e*1.6,q=Array.from({length:6},(_,i)=>{const a=-.5+i*(Math.PI+1)/5;return [c[0]+Math.cos(a)*R,c[1]+Math.sin(a)*R*1.05,c[2]-Math.sin(a)*.06];});
      for(let i=1;i<5;i++)tri2([q[0],q[i],q[i+1]],{aTom:m});
    }
    lamina2([s*.34,1.78,1.66],[s*.42,1.56,1.42],[s*.5,1.7,1.08],[s*.06,0,0],pelo);
    for(const [z,h,w] of [[1.7,.34,.065],[1.52,.14,.045],[1.38,.13,.045]])lamina2([s*.23,1.53,z+w],[s*.23,1.53,z-w],[s*.22,1.53-h,z+.03],[s*.06,0,0],dente);
    for(const [z,h,w] of [[1.62,.27,.055],[1.46,.12,.04],[1.32,.11,.04]])lamina2([s*.19,1.46,z+w],[s*.19,1.46,z-w],[s*.19,1.46+h,z+.02],[s*.055,0,0],[2,1,0,0]);
    tri2([[s*.02,1.52,1.84],[s*.14,1.52,1.82],[s*.08,1.41,1.84]],{aTom:dente});
  }
  }
  for(const s of [-1,1]){
    // Patas dianteiras em salto, uma à frente da outra, e traseiras esticadas.
    const t=[0,0,0,s],y=s>0?0:-.12,z=s>0?0:-.42;
    tubo([[s*.4,1.36,.3,.3],[s*.5,1.02+y*.5,.62+z*.5,.25],[s*.52,.74+y,1.05+z,.18],[s*.52,.6+y,1.5+z,.15],[s*.52,.56+y,1.72+z,.22],[s*.52,.52+y,1.98+z,.2],[s*.52,.49+y,2.1+z,.1]],t);
    for(let i=-1;i<2;i++){
      tubo([[s*.52+i*.13,.52+y,1.92+z,.09],[s*.52+i*.15,.5+y,2.1+z,.095],[s*.52+i*.155,.46+y,2.19+z,.05]],t,5);
      lamina([s*.52+i*.155-.035,.5+y,2.15+z],[s*.52+i*.155+.035,.5+y,2.15+z],[s*.52+i*.18,.32+y,2.42+z],[0,.05,0],[2,0,0,s]);
    }
    tubo([[s*.34,1.22,-1.25,.32],[s*.44,.86,-1.12,.25],[s*.44,.62,-1.5,.15],[s*.42,.52,-1.95,.11],[s*.42,.4,-2.2,.15],[s*.42,.34,-2.45,.08]],[0,0,0,-s*.6]);
  }
  tubo([[0,1.3,-1.75,.1],[0,1.55,-2.1,.08],[0,1.6,-2.5,.07],[0,1.85,-2.8,.09],[0,2.02,-2.95,.2],[0,2.3,-3.15,.02]],[0,0,.7,0],5);
  // Juba em cinco camadas de mechas em forma de folha. As pontas balançam no sombreador.
  for(let c=0;c<5;c++){
    const n=[12,13,13,12,10][c],zb=.95-c*.25,yb=1.8-c*.075,rx=.5+.045*c,ry=.52+.03*c;
    for(let i=0;i<n;i++){
      const a=(i+(c%2)*.5)*TAU/n,X=Math.sin(a),Y=Math.cos(a),l=(.18+.25*c)*r(.85,1.2),w=(.2+.03*c)*r(.9,1.15),sai=[.72,.68,.6,.58,.6][c]*r(.88,1.14),cai=Y<-.5?-.16:.05,torce=r(-.12,.12);
      const em=(k,z,q)=>{const R=[X*(rx+sai*k)+Y*q,yb+Y*(ry+sai*k*.92)-X*q+cai*k,zb-l*z];return R;};
      const A=em(0,0,-w*.55),B=em(0,.05,w*.55),C=em(.55,.3,w*.62+torce*.5),D=em(.55,.3,-w*.62+torce*.5),E=em(.62,.16,torce*.5),F=em(1,1,torce),f=v=>[1,0,v,0];
      tri([A,E,B],{aTom:[f(0),f(.4),f(0)]});tri([A,D,E],{aTom:[f(0),f(.4),f(.4)]});tri([B,E,C],{aTom:[f(0),f(.4),f(.4)]});
      tri([D,F,E],{aTom:[f(.4),f(1),f(.4)]});tri([E,F,C],{aTom:[f(.4),f(1),f(.4)]});tri([A,B,F],{aTom:[f(0),f(0),f(1)]});
    }
  }
});
// Fiapos de energia que ficam atrás do salto.
const lamVentoGeo=()=>G('lamVento',()=>{
  const f=[],idx=[],r=grimSorteio(12),N=14;
  for(let l=0;l<9;l++){
    const a=l*TAU/9+r(-.2,.2),R=r(.55,1),w=r(.05,.15),c=r(.65,1),fase=r(0,6);
    for(let i=0;i<=N;i++)for(const s of [-1,1]){f.push(i/N,s,a,R,w,c,fase);if(i&&s>0){const k=f.length/7-1;idx.push(k,k-1,k-2,k-1,k-3,k-2);}}
  }
  const b=new THREE.InterleavedBuffer(new Float32Array(f),7),g=new THREE.BufferGeometry();g.setIndex(idx);
  g.setAttribute('position',new THREE.InterleavedBufferAttribute(b,3,0));g.setAttribute('aDado',new THREE.InterleavedBufferAttribute(b,4,3));return g;
});
lamFontes.vento=[`attribute vec4 aDado;uniform float uT,uAnda,uSome;varying vec2 vF;
    void main(){float t=position.x,a=position.z+t*.35+uT*.8,R=aDado.x*(1.+.35*t+.5*uSome);float z=.5-t*min(uAnda+.7,4.6)*aDado.z;
      vec3 p=vec3(sin(a)*R,1.3+cos(a)*R*.8+.12*sin(t*6.+aDado.w-uT*9.),z);
      vec4 v=modelViewMatrix*vec4(p,1.),w=modelViewMatrix*vec4(p+vec3(0.,0.,.1),1.);vec2 d=normalize(w.xy-v.xy+vec2(.0001));
      v.xy+=vec2(-d.y,d.x)*position.y*aDado.y*(1.-.6*t);vF=vec2(t,position.y);gl_Position=projectionMatrix*v;}`,
  `uniform float uForca,uSome;uniform vec3 uCor;varying vec2 vF;
    void main(){float s=abs(vF.y),t=vF.x,a=smoothstep(uSome*.9,uSome*.9+.18,t+.02)*pow(1.-t,1.1)*(1.-s*s)*uForca;gl_FragColor=vec4(mix(uCor,vec3(.9,1.,.96),smoothstep(.5,.0,s)*(1.-t))*a,a*.4);}`];
// A ponta fica na origem e o punho sobe no eixo Y.
const lamEspadaGeo=()=>grimMonta('lamEspada',{aTom:2},tri=>{
  const {tubo,une}=lamFerramentas(tri),q=(a,b,c,d,t)=>{tri([a,b,c],{aTom:[t[0],t[1],t[2]]});tri([a,c,d],{aTom:[t[0],t[2],t[3]]});};
  const L=[[0,.005,.0],[.62,.36,.075],[1.3,.39,.1],[2.6,.41,.115],[3.55,.44,.125],[3.72,.36,.12]];
  for(const f of [-1,1])for(let i=1;i<L.length;i++){
    const s=([y,w,e])=>[[-w,y,0],[-w*.62,y,f*e*.72],[-w*.24,y,f*e],[-w*.15,y,f*e*.45],[w*.15,y,f*e*.45],[w*.24,y,f*e],[w*.62,y,f*e*.72],[w,y,0]],a=s(L[i-1]),b=s(L[i]);
    const luz=[1,.35,0,.75,.75,0,.35,1];
    for(let j=0;j<7;j++)q(a[j],a[j+1],b[j+1],b[j],[[0,luz[j]],[0,luz[j+1]],[0,luz[j+1]],[0,luz[j]]]);
  }
  const ouro=[1,0],anel=(y,r,n=8,z=1)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n;return [Math.cos(a)*r,y,Math.sin(a)*r*z];});
  // Guarda curva com pontas abertas, colar, punho trançado e pomo.
  for(const s of [-1,1]){
    const S=[[0,3.86,.27,.24],[.55,3.84,.2,.2],[1.05,3.8,.17,.17],[1.42,3.7,.2,.17],[1.62,3.62,.33,.19],[1.82,3.58,.05,.05]].map(([x,y,h,e])=>[[s*x,y+h,0],[s*x,y+h*.5,e],[s*x,y-h*.5,e],[s*x,y-h,0],[s*x,y-h*.5,-e],[s*x,y+h*.5,-e]]);
    une(S,ouro);
    tri([[s*.12,3.6,.14],[s*.5,3.66,.1],[s*.2,3.1,.13]],{aTom:ouro});tri([[s*.12,3.6,-.14],[s*.5,3.66,-.1],[s*.2,3.1,-.13]],{aTom:ouro});
  }
  une([anel(4.05,.2),anel(4.12,.24),anel(4.2,.17)],ouro);
  une([anel(4.2,.13),anel(4.6,.155),anel(5.05,.13)],[3,0]);
  une([anel(5.03,.17),anel(5.12,.21),anel(5.18,.17)],ouro);
  une([anel(5.18,.13),anel(5.34,.29),anel(5.5,.29),anel(5.66,.13)],ouro);
  for(const f of [-1,1]){
    const p=(r,z)=>Array.from({length:8},(_,i)=>{const a=i*TAU/8;return [Math.cos(a)*r,3.86+Math.sin(a)*r,f*z];});
    une([p(.3,.2),p(.29,.3),p(.2,.32)],ouro);une([p(.2,.3),p(.15,.39),p(.05,.42)],[2,0]);
  }
});
// Lajes partidas e erguidas em volta do golpe.
const lamLajesGeo=()=>grimMonta('lamLajes',{aCentro:3,aDado:2},tri=>{
  const r=grimSorteio(52);
  for(let i=0;i<19;i++){
    const a=i*TAU/19+r(-.12,.12),d=i%2?r(1.75,2.5):r(1.05,1.4),c=[Math.cos(a)*d,0,Math.sin(a)*d],t=r(.3,.52)*(i%2?1:.85),e=r(.14,.24),inc=r(.35,.95)*(i%2?.75:1.15),n=5,g=r(0,TAU);
    const pt=(q,h)=>{const u=Math.cos(q)*t*(.8+.35*Math.abs(Math.sin(q*3+i))),v=Math.sin(q)*t*.8,x=u*Math.cos(inc)+h*Math.sin(inc),y=-u*Math.sin(inc)*-1+h*Math.cos(inc);return [c[0]+Math.cos(a)*x-Math.sin(a)*v,y+.08,c[2]+Math.sin(a)*x+Math.cos(a)*v];};
    const A=Array.from({length:n},(_,j)=>pt(g+j*TAU/n,-e)),B=Array.from({length:n},(_,j)=>pt(g+j*TAU/n,e)),D={aCentro:c,aDado:[d*.16,0]};
    for(let j=0;j<n;j++){const k=(j+1)%n;tri([A[j],B[j],B[k]],D);tri([A[j],B[k],A[k]],D);}
    for(let j=1;j<n-1;j++){tri([B[0],B[j+1],B[j]],D);tri([A[0],A[j],A[j+1]],D);}
  }
});
const lamEscudoGeo=()=>G('lamEscudo',()=>{
  const pos=[],idx=[],R=[[0,.3],[.14,.29],[.25,.22],[.3,.17],[.6,.12],[.86,.03],[.885,.07],[.96,.06],[1,-.02]],N=40;
  R.forEach(([r,z],i)=>{for(let j=0;j<=N;j++){const a=j*TAU/N;pos.push(Math.cos(a)*r,Math.sin(a)*r,z);if(i&&j){const k=i*(N+1)+j;idx.push(k,k-1,k-N-2,k,k-N-2,k-N-1);}}});
  const g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
});
const lamAdagasGeo=()=>grimMonta('lamAdagas',{aTom:3},tri=>{
  const S=[[-.02,0,.1],[.12,0,.15],[.45,-.02,.135],[.8,-.085,.095],[1.2,-.21,.004]];
  for(let b=0;b<6;b++){
    for(const f of [-1,1])for(let i=1;i<S.length;i++){
      const s=([z,x,r])=>[[x-r,0,z],[x,f*r*.42,z],[x+r,0,z]],a=s(S[i-1]),c=s(S[i]),t=[[b,0,1],[b,0,0],[b,0,1]];
      for(let j=0;j<2;j++){tri([a[j],a[j+1],c[j+1]],{aTom:[t[j],t[j+1],t[j+1]]});tri([a[j],c[j+1],c[j]],{aTom:[t[j],t[j+1],t[j]]});}
    }
    const caixa=(z,w,h,d,t)=>{const v=(x,y,q)=>[x*w,y*h,z+q*d],F=[[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],[[-1,-1,-1],[-1,1,-1],[-1,1,1],[-1,-1,1]],[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]]];
      for(const p of F){const q=p.map(e=>v(...e));tri([q[0],q[1],q[2]],{aTom:[b,t,0]});tri([q[0],q[2],q[3]],{aTom:[b,t,0]});}};
    caixa(-.06,.25,.08,.055,1);caixa(-.3,.075,.07,.2,2);caixa(-.54,.115,.09,.055,1);
  }
});
const lamEsteiraGeo=()=>G('lamEsteira',()=>{
  const f=[],idx=[],N=16;
  for(let b=0;b<6;b++)for(const o of [0,-1,1])for(let i=0;i<=N;i++)for(const s of [-1,1]){f.push(b,i/N,s,o);if(i&&s>0){const k=f.length/4-1;idx.push(k,k-1,k-2,k-1,k-3,k-2);}}
  const g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute('aFita',new THREE.Float32BufferAttribute(f,4));
  g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(f.length/4*3),3));return g;
});
const lamRubis=()=>grimCacosGeo('lamRubis',22,r=>{const a=r(0,TAU),v=r(2.4,5.4);return [[Math.cos(a)*.3,r(.7,1.5),Math.sin(a)*.3],[Math.cos(a)*v,r(1.5,5),Math.sin(a)*v],r(.22,.5)];});
let lamCaveiraMapa;
// Vermelho guarda o traço nítido e verde o halo.
function lamCaveira(){
  if(lamCaveiraMapa)return lamCaveiraMapa;
  lamCaveiraMapa=canvasTex(256,256,c=>{
    const desenha=()=>{
      c.lineWidth=7;c.beginPath();c.arc(128,128,76,0,TAU);c.stroke();
      for(let i=0;i<4;i++){c.save();c.translate(128,128);c.rotate(i*Math.PI/2);c.beginPath();c.moveTo(-8,-70);c.lineTo(0,-122);c.lineTo(8,-70);c.fill();c.rotate(Math.PI/4);c.lineWidth=4;c.beginPath();c.moveTo(0,-84);c.lineTo(0,-98);c.stroke();c.restore();}
      c.beginPath();c.moveTo(84,122);c.bezierCurveTo(80,66,176,66,172,122);c.bezierCurveTo(173,140,164,146,155,150);c.lineTo(153,173);c.lineTo(103,173);c.lineTo(101,150);c.bezierCurveTo(92,146,83,140,84,122);c.closePath();
      for(const s of [-1,1]){c.moveTo(128+s*20+14,126);c.ellipse(128+s*20,126,13,14,s*.25,0,TAU,true);}
      c.moveTo(128,140);c.lineTo(121,153);c.lineTo(135,153);c.closePath();
      for(const x of [115,128,141]){c.rect(x-1.8,161,3.6,13);}
      c.fill('evenodd');
    };
    c.globalCompositeOperation='lighter';c.fillStyle=c.strokeStyle='#0f0';c.shadowColor='#0f0';c.shadowBlur=12;c.globalAlpha=.32;desenha();
    c.shadowBlur=0;c.globalAlpha=1;c.fillStyle=c.strokeStyle='#f00';desenha();
  });
  lamCaveiraMapa.colorSpace=THREE.NoColorSpace;return lamCaveiraMapa;
}
// Silhueta do herói em uma malha só. Cada peça visível vira um osso, então a sombra copia a pose sem custo por peça.
const lamVultos=new Map();
function lamVultoGeo(pecas){
  const chave=pecas.map(o=>o.geometry.uuid).join();
  if(lamVultos.has(chave))return lamVultos.get(chave);
  const pos=[],nor=[],osso=[],v=new THREE.Vector3();
  pecas.forEach((o,i)=>{
    const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,q=g.index;
    for(let k=0,t=q?q.count:p.count;k<t;k++){const j=q?q.getX(k):k;v.fromBufferAttribute(p,j);pos.push(v.x,v.y,v.z);if(n)v.fromBufferAttribute(n,j);nor.push(v.x,v.y,v.z);osso.push(i);}
  });
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('aOsso',new THREE.Float32BufferAttribute(osso,1));
  // Uma entrada por conjunto de arma. As antigas saem para a memória não crescer.
  if(lamVultos.size>5){const [velha,g]=lamVultos.entries().next().value;g.dispose();lamVultos.delete(velha);}
  lamVultos.set(chave,geo);return geo;
}
const lamInv=new THREE.Matrix4(),lamTmp=new THREE.Matrix4();
function lamPose(root,pecas,ossos){
  root.updateWorldMatrix(true,true);lamInv.copy(root.matrixWorld).invert();
  pecas.forEach((o,i)=>{const e=lamTmp.multiplyMatrices(lamInv,o.matrixWorld).elements;for(let l=0;l<3;l++)ossos[i*3+l].set(e[l],e[4+l],e[8+l],e[12+l]);});
}
function lamSombra(parent,ossosDe){
  const root=players[0].mesh;let s=ossosDe;
  if(!s){
    // O herói pisca quando está invulnerável, então a visibilidade da raiz não conta.
    const pecas=[],junta=o=>{if(o.isMesh&&pecas.length<60)pecas.push(o);for(const f of o.children)if(f.visible)junta(f);};junta(root);
    s={pecas,ossos:Array.from({length:180},()=>new THREE.Vector4()),geo:lamVultoGeo(pecas)};
    s.pose=()=>lamPose(root,s.pecas,s.ossos);s.pose();
  }
  const g=new THREE.Group();g.scale.copy(root.scale);parent.add(g);
  const corpo=lamCorpo(g,s.geo,'sombra',{uOssos:s.ossos,uSome:0,uSobe:1,uFora:0,uForca:1},3,.2);
  const borda=grimMalha(g,s.geo,lamMat('sombra',{uOssos:s.ossos,uSome:0,uSobe:1,uFora:.05,uForca:1},lamDupla),3.1);
  g.userData={...s,fio:(t,some,sobe=1,forca=1)=>{for(const m of [corpo,borda]){const u=m.material.uniforms;u.uT.value=t;u.uSome.value=some;u.uSobe.value=sobe;u.uForca.value=forca;}}};
  return g;
}
let lamPronto=false;
const lamVivos=[];
// Compila tudo na abertura da expedição, para o primeiro lançamento não engasgar.
function lamAquece(){
  if(lamPronto)return;lamPronto=true;
  const cena=new THREE.Scene(),um=new THREE.Vector4();
  for(const nome in lamFontes){const m=lamMat(nome,nome==='sombra'?{uOssos:Array(180).fill(um)}:nome==='sigilo'?{uFig:lamCaveira()}:{},lamDupla);lamVivos.push(m);cena.add(new THREE.Mesh(grimQuadro(),m));}
  for(const geo of [lamLeaoGeo,lamEspadaGeo,lamLajesGeo,lamEscudoGeo,lamAdagasGeo,lamEsteiraGeo,lamCrescenteGeo,lamRubis])geo();
  renderer.compile(cena,camera,scene);
}
