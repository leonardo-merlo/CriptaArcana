// Matéria dos poderes do grimório: vapor, raio, gelo, rocha, fogo, espiral e dragão.
// As cores dos sombreadores já estão no espaço da tela. Geometrias e ruído são compartilhados,
// materiais pertencem a cada lançamento e são descartados por pedraFxEnd.
function grimSorteio(semente){
  let s=semente>>>0;
  return (a=0,b=1)=>{
    s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;
    return a+(b-a)*((t^t>>>14)>>>0)/4294967296;
  };
}
let grimRuidoMapa;
// R ruído suave, G gomos de vapor, B distância até a rachadura, A veios finos. Tudo repete sem emenda.
function grimRuido(){
  if(grimRuidoMapa)return grimRuidoMapa;
  const n=256,r=grimSorteio(71),dado=new Uint8Array(n*n*4);
  const grade=c=>Array.from({length:c*c},()=>r());
  const suave=(g,c,x,y)=>{
    const X=x*c,Y=y*c,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
    const q=(k,l)=>g[(l%c)*c+k%c];
    return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;
  };
  const celula=(g,c,x,y)=>{
    const X=x*c,Y=y*c,i=Math.floor(X),j=Math.floor(Y);let f=9,s=9;
    for(let l=j-1;l<=j+1;l++)for(let k=i-1;k<=i+1;k++){
      const p=g[((l+c)%c)*c+(k+c)%c];
      const d=Math.hypot(k+p[0]-X,l+p[1]-Y);
      if(d<f){s=f;f=d;}else if(d<s)s=d;
    }
    return [f,s-f];
  };
  const oitavas=[4,8,16,32,64].map(c=>[c,grade(c)]),veio=[5,10,20].map(c=>[c,grade(c)]);
  const pontos=[5,11,23].map(c=>[c,Array.from({length:c*c},()=>[r(),r()])]);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/n,o=(j*n+i)*4;
    let v=0,w=.5;for(const [c,g] of oitavas){v+=w*suave(g,c,x,y);w*=.5;}
    const [a,borda]=celula(pontos[0][1],5,x,y),[b]=celula(pontos[1][1],11,x,y),[c]=celula(pontos[2][1],23,x,y);
    let f=0,q=.57;for(const [e,g] of veio){f+=q*(1-Math.abs(2*suave(g,e,x,y)-1));q*=.5;}
    dado[o]=255*clamp((v-.2)*1.6,0,1);
    dado[o+1]=255*clamp(1.12-(a*.62+b*.31+c*.17),0,1);
    dado[o+2]=255*clamp(borda*1.5,0,1);
    dado[o+3]=255*clamp(f,0,1);
  }
  const t=new THREE.DataTexture(dado,n,n);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return grimRuidoMapa=t;
}
const grimPlano=`varying vec2 vQ;void main(){vQ=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const grimCartaz=`varying vec2 vQ;uniform float uTam;void main(){vQ=position.xy*2.;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);
  v.xy+=vQ*uTam;v.z+=.6;gl_Position=projectionMatrix*v;}`;
// Trajeto do dragão no eixo local: z à frente, x para o lado. A cabeça usa a mesma conta em grimTrajeto.
const grimCurva=`vec3 curva(float t){return vec3(1.23*sin(t*6.2832),1.5+.34*sin(t*6.2832),12.*t);}`;
const grimFontes={
  vapor:[`attribute vec3 aPos;attribute vec4 aDado;uniform vec3 uEsc;uniform float uTam,uT;uniform vec4 uLuzA,uLuzB;uniform vec4 uVulto[3];
    varying vec2 vQ;varying vec3 vD,vV0,vV1,vV2;varying vec2 vA,vB;varying float vAlto;
    vec3 vulto(vec4 u,vec4 p){vec4 e=projectionMatrix*modelViewMatrix*vec4(u.xyz,1.);return vec3((p.xy/p.w-e.xy/e.w)*vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.),u.w);}
    void main(){vQ=position.xy*2.;vD=aDado.yzw;vAlto=aPos.y+vQ.y*aDado.x*.8;
      vec3 c=aPos*uEsc;c.x+=.09*sin(uT*1.1+aDado.y*9.);c.y+=.06*sin(uT*1.4+aDado.y*5.);
      vec4 v=modelViewMatrix*vec4(c,1.);v.xy+=vQ*aDado.x*uTam*vec2(1.12,.88);
      vA=v.xy-(modelViewMatrix*vec4(uLuzA.xyz,1.)).xy;vB=v.xy-(modelViewMatrix*vec4(uLuzB.xyz,1.)).xy;
      vec4 p=projectionMatrix*v;vV0=vulto(uVulto[0],p);vV1=vulto(uVulto[1],p);vV2=vulto(uVulto[2],p);gl_Position=p;}`,
  `uniform sampler2D uMapa;uniform float uT,uDens,uRasga,uVeio;uniform vec3 uFundo,uTopo,uBrilho;uniform vec4 uLuzA,uLuzB;
    varying vec2 vQ;varying vec3 vD,vV0,vV1,vV2;varying vec2 vA,vB;varying float vAlto;
    float abre(vec3 v){return 1.-v.z*smoothstep(.115,.045,length(v.xy*vec2(1.25,1.)));}
    float gomo(vec2 p){return texture2D(uMapa,p*.15+vD.x+vec2(uT*.013,-uT*.008)).g*.72+texture2D(uMapa,p*.33-vD.x*1.7+vec2(-uT*.02,uT*.012)).g*.28;}
    void main(){
      float r=length(vQ);if(r>1.)discard;
      float h=gomo(vQ);
      vec2 g=vec2(gomo(vQ+vec2(.07,0.))-h,gomo(vQ+vec2(0.,.07))-h);
      float largo=texture2D(uMapa,vQ*.16+vD.x*.7+uT*.01).r;
      float corpo=(1.-r)*1.3+(h-.62)*1.05+(largo-.5)*(.6+.9*vD.z)-.3*vD.z-uRasga*(.55+.6*vD.z);
      float a=smoothstep(.02,.1+vD.y,corpo)*smoothstep(1.,.7,r)*uDens*(1.-.35*vD.z)*abre(vV0)*abre(vV1)*abre(vV2);
      if(a<.004)discard;
      vec3 n=normalize(vec3(vQ*.7-g*3.2,.66));
      float luz=clamp(dot(n,normalize(vec3(-.38,.83,.4)))*.5+.26+.17*vAlto,0.,1.);
      vec3 cor=mix(uFundo,uTopo,luz*luz*1.15)*(.66+.42*h);
      float la=uLuzA.w*exp(-dot(vA,vA)*.85),lb=uLuzB.w*exp(-dot(vB,vB)*.5);
      float miolo=la+lb,fresta=smoothstep(.95,.5,h);
      float fio=smoothstep(.93,.99,texture2D(uMapa,(vQ+vD.x*3.)*.23+uT*.03).a)*uVeio;
      vec3 brilho=uBrilho*miolo*(.2+1.05*fresta)+vec3(.8,.9,1.)*(fio*min(1.,miolo*1.5)*1.2+.28*miolo*miolo*fresta);
      gl_FragColor=vec4(cor*a+brilho*a,a);}`],
  raio:[`attribute vec4 aFio;attribute vec2 aTan;uniform vec3 uDe,uAte;uniform float uLarg;varying vec3 vR;
    void main(){vec4 a=modelViewMatrix*vec4(uDe,1.),b=modelViewMatrix*vec4(uAte,1.);
      vec2 d=b.xy-a.xy;float l=max(length(d),.01);d/=l;vec2 n=vec2(-d.y,d.x);
      vec4 v=mix(a,b,aFio.x);v.xy+=n*aFio.y*l;
      vec2 t=normalize(d*aTan.x+n*aTan.y);v.xy+=vec2(-t.y,t.x)*aFio.z*aFio.w*uLarg;v.z+=.35;
      vR=vec3(aFio.x,aFio.z,aFio.w);gl_Position=projectionMatrix*v;}`,
  `uniform float uVida,uDesce,uBase;uniform vec3 uCor;varying vec3 vR;
    void main(){if(vR.x>uDesce)discard;float s=abs(vR.y);
      float nucleo=smoothstep(.27,.1,s),halo=pow(1.-s,2.4);
      float nasce=mix(1.,smoothstep(0.,.2,vR.x),uBase);gl_FragColor=vec4((vec3(.93,.97,1.)*nucleo*min(1.,uVida*1.7)+uCor*halo*.95*uVida)*mix(.6,1.,vR.z),nucleo*.5*uVida)*nasce;}`],
  chuva:[`attribute vec4 aGota;uniform float uT;varying vec2 vC;
    void main(){float y=fract(aGota.z-uT*aGota.w);vC=vec2(position.y+.5,y);
      vec4 v=modelViewMatrix*vec4(aGota.x+.25*y,y*4.4,aGota.y,1.),w=modelViewMatrix*vec4(aGota.x+.25*y+.03,y*4.4+.62,aGota.y,1.);
      vec4 p=mix(v,w,position.y+.5);p.x+=position.x*.05;gl_Position=projectionMatrix*p;}`,
  `uniform float uForca;varying vec2 vC;void main(){float a=vC.x*(1.-vC.x)*2.6*uForca*smoothstep(1.,.8,vC.y);gl_FragColor=vec4(vec3(.55,.74,1.)*a,a*.25);}`],
  chaoTempestade:[grimPlano,`uniform sampler2D uMapa;uniform float uT,uForca,uClarao;uniform vec3 uAlvo[4];varying vec2 vQ;
    void main(){float r=length(vQ);if(r>1.)discard;float a=atan(vQ.y,vQ.x)/6.28318;
      float vento=textureLod(uMapa,vec2(a*2.+r*.55-uT*.21,r*1.15+.13),1.).a;
      float fita=smoothstep(.83,.97,vento)*smoothstep(.2,.55,r)*smoothstep(.97,.75,r);
      float aro=smoothstep(.022,.0,abs(r-.962))*(.18+.6*step(.42,fract(a*12.+uT*.08)));
      float n=texture2D(uMapa,vQ*1.3).r;
      float ref=uClarao*.34*exp(-r*r*2.6);
      for(int i=0;i<4;i++){vec2 d=vQ-uAlvo[i].xy;ref+=uAlvo[i].z*exp(-dot(d,d)*34.)*(.55+.9*n);}
      float sombra=.3*uForca*smoothstep(1.,.1,r);
      vec3 luz=vec3(.35,.55,1.)*(fita*.42+aro*.75)*uForca+vec3(.32,.5,1.)*ref;
      gl_FragColor=vec4(luz+vec3(.01,.015,.05)*sombra,sombra);}`],
  gelo:[`attribute vec3 aBase,aBorda;attribute vec2 aFase;uniform float uCresce;varying vec3 vB,vN,vP;varying float vH,vTom;
    void main(){float g=clamp((uCresce-aFase.x)/.42,0.,1.),m=g-1.,s=1.+2.7*m*m*m+1.7*m*m;if(g<=0.)s=0.;
      vec3 q=aBase+(position-aBase)*vec3(mix(.45,1.,g),s,mix(.45,1.,g))*step(.001,g);
      vB=aBorda;vTom=aFase.y;vH=position.y;vec4 v=modelViewMatrix*vec4(q,1.);vN=normalize(normalMatrix*normal);vP=v.xyz;gl_Position=projectionMatrix*v;}`,
  `uniform sampler2D uMapa;uniform float uAlfa,uTrinca,uLado;varying vec3 vB,vN,vP;varying float vH,vTom;
    void main(){vec3 n=normalize(vN)*uLado;vec3 w=fwidth(vB);vec3 e=smoothstep(vec3(0.),w*1.25+.006,vB);float aresta=1.-min(min(e.x,e.y),e.z);
      float luz=clamp(dot(n,normalize(vec3(-.45,.75,.48))),0.,1.),rasante=pow(1.-abs(dot(n,normalize(-vP))),2.);
      vec2 p=vec2(vP.x+vTom*4.,vH);
      float geada=texture2D(uMapa,p*vec2(.34,.13)).r,fenda=smoothstep(.09,.0,texture2D(uMapa,p*.27+vTom).b);
      float pe=smoothstep(1.3,0.,vH);
      vec3 cor=mix(vec3(.02,.3,.68),vec3(.42,.92,1.),clamp(luz*luz*.6+vTom*.62-.1,0.,1.));cor=mix(cor,vec3(.86,.98,1.),smoothstep(.72,1.,luz)*.6+pe*.28);
      float a=.26+.18*luz+.34*vTom+.2*rasante+.16*pe+.14*smoothstep(.5,.8,geada);aresta*=uLado>0.?.8:.22;
      a=mix(a,1.,aresta*.8);cor=mix(cor,vec3(.88,1.,1.),aresta);
      cor+=vec3(.7,.95,1.)*fenda*uTrinca;a=max(a,fenda*uTrinca);
      if(uLado<0.){a*=.45;cor*=.7;}
      a*=uAlfa;gl_FragColor=vec4(cor*a,a);}`],
  chaoGelo:[grimPlano,`uniform sampler2D uMapa;uniform float uAbre,uAlfa;varying vec2 vQ;
    void main(){float r=length(vQ),a=atan(vQ.y,vQ.x);float n=texture2D(uMapa,vQ*.55).r,b=texture2D(uMapa,vQ*.62+.3).b;
      float ponta=.72+.2*pow(abs(cos(a*4.5+sin(a*3.)*.8)),5.)+.24*(n-.5);
      float m=smoothstep(0.,.07,ponta*uAbre-r);if(m<.01)discard;
      float fenda=smoothstep(.1,.015,b),orla=smoothstep(.13,.0,ponta*uAbre-r);
      float raios=pow(abs(cos(a*9.+n*4.)),18.)*smoothstep(.1,.45,r);
      vec3 cor=mix(vec3(.1,.38,.62),vec3(.55,.88,1.),n*.75+.25*b);cor=mix(cor,vec3(.92,1.,1.),max(fenda*.8,max(orla*.75,raios*.6)));
      float al=m*uAlfa*(.5+.34*max(fenda,orla)+.2*raios+.2*n);gl_FragColor=vec4(cor*al,al);}`],
  cacos:[`attribute vec3 aCentro,aVel,aEixo;attribute vec2 aDado;uniform float uT,uDur,uGrav;varying vec3 vN,vV;varying float vR;
    vec3 gira(vec3 p,vec3 k,float a){return p*cos(a)+cross(k,p)*sin(a)+k*dot(k,p)*(1.-cos(a));}
    void main(){float cai=(aVel.y+sqrt(aVel.y*aVel.y+2.*uGrav*max(aCentro.y,.01)))/uGrav;
      float t=min(uT,cai),desliza=max(0.,uT-cai);
      vec3 c=aCentro+vec3(aVel.x,0.,aVel.z)*(t+.18*(1.-exp(-5.*desliza)));c.y=max(.07*aDado.x,aCentro.y+aVel.y*t-.5*uGrav*t*t)+.05;
      float s=aDado.x*smoothstep(1.,.62,uT/uDur),ang=(t+.1*(1.-exp(-6.*desliza)))*aDado.y;
      vR=max(0.,1.-uT*1.6);vec4 v=modelViewMatrix*vec4(c+gira(position,aEixo,ang)*s,1.);vN=normalize(normalMatrix*gira(normal,aEixo,ang));vV=v.xyz;gl_Position=projectionMatrix*v;}`,
  `uniform vec3 uCorA,uCorB,uQuente;uniform float uAlfa;varying vec3 vN,vV;varying float vR;
    void main(){vec3 n=normalize(vN);float l=clamp(dot(n,normalize(vec3(-.45,.75,.48)))*.7+.3,0.,1.);
      float f=pow(1.-abs(dot(n,normalize(-vV))),2.);vec3 c=mix(uCorA,uCorB,l)+uQuente*(vR*(1.-l)+f*vR*.5);gl_FragColor=vec4(c*uAlfa,uAlfa);}`],
  rocha:[`attribute vec3 aCentro;uniform float uSobe;varying vec3 vN,vP;varying float vC;
    void main(){vec3 q=mix(vec3(aCentro.x*.62,-.35,aCentro.z*.62)+(position-aCentro)*.3,position,uSobe);vN=normalize(normalMatrix*normal);vP=position;
      vC=length(position.xz);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
  `uniform sampler2D uMapa;uniform float uCalor,uAnel,uT;varying vec3 vN,vP;varying float vC;
    void main(){vec3 n=normalize(vN);float l=clamp(dot(n,normalize(vec3(-.4,.8,.45)))*.65+.35,0.,1.);
      vec2 p=vP.xy*.31+vP.z*vec2(.23,.17);float b=texture2D(uMapa,p).b,g=texture2D(uMapa,p*2.3).r;
      vec3 c=mix(vec3(.06,.04,.05),vec3(.36,.27,.26),l*l)*(.7+.6*g);
      float dentro=uAnel>0.?smoothstep(2.3,1.2,vC)*(1.-l*.6):1.;
      float f=smoothstep(.13,.02,b)*dentro,brasa=uCalor*(.8+.2*sin(uT*17.+vP.x*4.));
      c+=(vec3(1.,.36,.05)*f+vec3(1.,.75,.35)*smoothstep(.05,.0,b)*dentro)*brasa+vec3(.55,.13,.02)*dentro*brasa*.4*(1.-l);
      gl_FragColor=vec4(c,1.);}`],
  fogo:[`attribute vec3 aDir;attribute vec4 aDado;uniform float uExt,uLarg,uNasce;varying vec2 vF;varying vec2 vS;
    void main(){vec4 a=modelViewMatrix*vec4(aDir*(uNasce-aDado.z),1.),b=modelViewMatrix*vec4(aDir*(uNasce+aDado.x*uExt),1.);
      vec2 d=normalize(b.xy-a.xy+vec2(.0001));float t=position.y+.5;vec4 v=mix(a,b,t);
      v.xy+=vec2(-d.y,d.x)*position.x*2.*aDado.y*uLarg;vF=vec2(position.x*2.,t);vS=vec2(aDado.w,aDado.x/aDado.y);gl_Position=projectionMatrix*v;}`,
  `uniform sampler2D uMapa;uniform float uT,uForca,uVel;varying vec2 vF;varying vec2 vS;
    void main(){float t=vF.y;float n=texture2D(uMapa,vec2(vF.x*.24+vS.x,t*.17*vS.y-uT*uVel)).r,m=texture2D(uMapa,vec2(vF.x*.5-vS.x,t*.42*vS.y-uT*uVel*1.8)).g;
      float x=abs(vF.x+(n-.5)*.75*t),larg=mix(.86,.1,pow(t,.8))*smoothstep(0.,.1,t);
      float c=(larg-x)/.62+(m-.62)*.95*(.35+t)-t*.3;c*=uForca;
      float a=smoothstep(.02,.3,c);if(a<.01)discard;
      vec3 k=mix(vec3(.55,.06,.01),vec3(1.,.38,.04),smoothstep(.08,.36,c));k=mix(k,vec3(1.,.78,.25),smoothstep(.34,.66,c));k=mix(k,vec3(1.,.97,.82),smoothstep(.66,1.,c));
      gl_FragColor=vec4(k*a,a*.62);}`],
  chaoMeteoro:[grimPlano,`uniform sampler2D uMapa;uniform float uMira,uAbre,uCalor,uAlfa,uT;varying vec2 vQ;
    void main(){float r=length(vQ),a=atan(vQ.y,vQ.x);if(r>1.)discard;float n=texture2D(uMapa,vQ*.7).r,b=texture2D(uMapa,vQ*.62+.17+(vec2(n,texture2D(uMapa,vQ*.9+.4).r)-.5)*.22).b;
      vec3 luz=vec3(0.);float al=0.;vec3 cor=vec3(0.);
      if(uMira>0.){float s=smoothstep(.75*uMira+.05,0.,r);al=s*.55*uMira;luz=vec3(.8,.15,.08)*(smoothstep(.02,.0,abs(r-.93))*.6*step(.3,fract(a*2.547+uT*.6))+smoothstep(.1,.0,b)*smoothstep(uMira,uMira*.4,r)*.75*uMira);}
      if(uAbre>0.){float raio=(.5+.11*(n-.5)+.035*sin(a*7.+1.))*uAbre,d=r/raio;
        float bacia=smoothstep(1.03,.97,d),chamusco=smoothstep(1.,.35,r)*.72;
        float face=dot(normalize(vQ+.0001),vec2(.35,.94));
        vec3 parede=mix(vec3(.05,.025,.03),vec3(.3,.15,.1),clamp(face*.5+.35,0.,1.))*(.6+.6*n);
        cor=mix(vec3(.035,.022,.03),parede,bacia);al=max(chamusco,bacia*.97);
        float fundo=exp(-d*d*3.6),fenda=smoothstep(.12,.02,b);
        float radial=pow(abs(cos(a*4.5+n*6.)),70.)*smoothstep(1.02,.6,r)*step(.9,d);
        luz=uCalor*(bacia*(vec3(1.,.42,.06)*fenda*(.6+1.*exp(-d*d*1.2))+vec3(1.,.45,.08)*fundo*.8+vec3(1.,.85,.5)*exp(-d*d*13.))+vec3(1.,.33,.05)*radial*.85*(1.-bacia));
        float labio=smoothstep(.09,.0,abs(d-1.03));cor=mix(cor,vec3(.34,.23,.19)*(.7+.5*n),labio*.8);}
      al*=uAlfa;gl_FragColor=vec4(cor*al+luz*uAlfa,al);}`],
  espiral:[grimPlano,`uniform sampler2D uMapa;uniform float uT,uForca,uFecha;varying vec2 vQ;
    void main(){float r=length(vQ)/max(uFecha,.02);if(r>1.)discard;float a=atan(vQ.y,vQ.x)/6.28318,l=log(max(r,.03));
      float u=a-.52*l+uT*.42;float n=textureLod(uMapa,vec2(u*2.,l*.21+uT*.16),1.).r,f=textureLod(uMapa,vec2(u*5.,l*.34+uT*.27),1.).a;
      float braco=pow(.5+.5*cos(6.28318*u*3.),2.2);
      float borda=smoothstep(1.,.72,r),perto=smoothstep(.62,.16,r);
      float fio=smoothstep(.62,.95,f)*(.35+.65*braco);
      float e=(braco*smoothstep(.25,.8,n)*.95+fio*.75)*borda+perto*(.35+.75*n);
      vec3 c=mix(vec3(.24,.05,.62),vec3(.68,.25,1.),clamp(e,0.,1.));c=mix(c,vec3(1.,.86,1.),smoothstep(.72,1.5,e+perto*.3));
      float escuro=(.62*smoothstep(1.,.2,r))*uForca;gl_FragColor=vec4(c*e*uForca+vec3(.03,.0,.08)*escuro,escuro);}`],
  nucleo:[grimCartaz,`uniform sampler2D uMapa;uniform float uT,uForca;varying vec2 vQ;
    void main(){float r=length(vQ),a=atan(vQ.y,vQ.x)/6.28318;float n=textureLod(uMapa,vec2(a*2.+uT*.5,r*.5-uT*.3),1.).r;
      float k=(r-.605)*(26.-9.*sin(a*6.28+.8)),preto=smoothstep(.6,.57,r),aro=exp(-k*k),halo=smoothstep(1.,.58,r)*step(.57,r);
      vec3 luz=vec3(1.,.9,1.)*aro*1.15+vec3(.62,.2,1.)*halo*halo*(.6+.9*n)+vec3(.3,.08,.55)*smoothstep(.3,.6,r)*preto*.55;
      gl_FragColor=vec4((luz+vec3(.012,.0,.03)*preto)*uForca,preto*uForca);}`],
  estrela:[grimCartaz,`uniform vec3 uCor;uniform float uForca,uAnel;varying vec2 vQ;
    void main(){float r=length(vQ);vec2 q=abs(vQ);float cruz=exp(-q.x*42.)*pow(max(0.,1.-q.y),2.)+exp(-q.y*42.)*pow(max(0.,1.-q.x),2.);
      vec2 d=abs(mat2(.7071,-.7071,.7071,.7071)*vQ);cruz+=.45*(exp(-d.x*55.)+exp(-d.y*55.))*pow(max(0.,1.-r*1.9),2.);
      float c=exp(-r*r*95.)*1.5+exp(-r*r*16.)*.5*smoothstep(1.,.6,r),k0=(r-uAnel)*32.,aro=uAnel>0.?exp(-k0*k0)*smoothstep(1.,.75,r):0.;
      vec3 k=uCor*(cruz*1.1+c*.9+aro*.55)+vec3(1.)*(cruz*cruz*.8+smoothstep(.55,1.4,c));gl_FragColor=vec4(k*uForca,0.);}`],
  poeira:[`attribute vec4 aAcaso;uniform float uT,uModo,uK,uTam;varying float vA,vM;${grimCurva}
    void main(){vec3 p;float a,s=1.;
      if(uModo<.5){float t=fract(aAcaso.x-uT*(.42+.3*aAcaso.y)),r=.55+4.6*t*t,g=aAcaso.z*6.2832+4.6*(1.-t)*(1.+aAcaso.y)+uT*1.3;
        p=vec3(cos(g)*r,.95+(aAcaso.w-.5)*1.5*t,sin(g)*r);a=smoothstep(1.,.8,t)*smoothstep(0.,.1,t);s=.55+.8*t;}
      else{float t=aAcaso.x,v=uK-t;p=curva(t)+vec3(aAcaso.y-.5,aAcaso.z-.5,aAcaso.w-.5)*vec3(1.9,1.3,1.4)*(1.+max(v,0.)*.8);p.y+=max(v,0.)*.35;
        a=smoothstep(0.,.05,v)*smoothstep(.62+.75*aAcaso.w,.25,v)*(.45+.55*sin(uT*(9.+14.*aAcaso.y)+aAcaso.z*40.));s=.5+1.2*aAcaso.z*aAcaso.z;}
      vA=max(a,0.);vM=aAcaso.w;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=uTam*s*(340./-v.z);gl_Position=projectionMatrix*v;}`,
  `uniform vec3 uCorA,uCorB;uniform float uForca;varying float vA,vM;void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float r=length(q);
      float c=exp(-r*r*18.)+.55*(exp(-q.x*16.)*max(0.,1.-q.y)+exp(-q.y*16.)*max(0.,1.-q.x));gl_FragColor=vec4((mix(uCorA,uCorB,step(.72,vM))*c+smoothstep(.75,1.4,c))*vA*uForca,0.);}`],
  corpo:[`attribute vec3 aAnel,aNor;attribute vec2 aTom;uniform float uK,uT,uGordo;varying vec3 vN,vV,vL;varying vec2 vS;${grimCurva}
    void main(){float u=aAnel.z,t0=uK-u*.64,t=max(t0,0.);float o=.42*sin(u*11.-uT*9.)*u;
      vec3 c=curva(t),f=normalize(curva(t+.004)-curva(t-.004)),l=normalize(cross(vec3(0.,1.,0.),f)),s=cross(f,l);
      float nasce=smoothstep(0.,.055,t0);vec2 q=aAnel.xy*uGordo*nasce;
      vec3 p=c+l*(q.x+o)+s*q.y-f*aTom.y*nasce;vec3 n=l*aNor.x+s*aNor.y+f*aNor.z;
      vS=vec2(u,aTom.x);vL=vec3(aAnel.xy,min(aTom.y*2.2,1.));vec4 v=modelViewMatrix*vec4(p,1.);vN=normalMatrix*n;vV=v.xyz;gl_Position=projectionMatrix*v;}`,``],
  cabeca:[`attribute vec2 aTom;uniform float uBoca;varying vec3 vN,vV,vL;varying vec2 vS;
    void main(){vec3 p=position,n=normal;if(aTom.y>.5){float a=uBoca,c=cos(a),s=sin(a);vec2 d=p.yz-vec2(-.1,-.1);p.yz=vec2(-.1,-.1)+vec2(c*d.x-s*d.y,s*d.x+c*d.y);n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
      vS=vec2(0.,aTom.x);vL=position;vec4 v=modelViewMatrix*vec4(p,1.);vN=normalMatrix*n;vV=v.xyz;gl_Position=projectionMatrix*v;}`,``]
};
// Pele estelar comum à cabeça e ao corpo. vS.y escolhe a peça: 0 pele, 1 barbatana ou chifre, 2 olho e dente, 3 boca.
grimFontes.cabeca[1]=grimFontes.corpo[1]=`uniform sampler2D uMapa;uniform float uT,uSome,uHalo,uEscama;varying vec3 vN,vV,vL;varying vec2 vS;
    void main(){vec3 n=normalize(vN),o=normalize(-vV);if(dot(n,o)<0.)n=-n;float f=1.-dot(n,o);
      if(uHalo>0.){if(vS.y>.5)discard;float h=pow(1.-f,2.6)*uHalo*(1.-vS.x*.7)*(1.-uSome);gl_FragColor=vec4(vec3(.1,.36,1.)*h,0.);return;}
      vec2 p=uEscama>0.?vec2(atan(vL.x,vL.y)*.32,vS.x*3.2):vL.xz*.55+vL.y*.3;float q=texture2D(uMapa,p*.7+vec2(0.,uT*.12)).r;
      if(q<uSome*1.15-.08)discard;
      float l=clamp(dot(n,normalize(vec3(-.35,.85,.4)))*.6+.4,0.,1.);
      vec3 c=mix(vec3(.03,.13,.5),vec3(.2,.6,1.),l);
      if(uEscama>0.&&vS.y<.5){vec2 e=vec2(atan(vL.x,vL.y)*2.55,vS.x*34.);e.x+=.5*mod(floor(e.y),2.);vec2 g=fract(e)-vec2(.5,.0);float esc=length(g*vec2(1.,.8));c*=.72+.5*smoothstep(.62,.3,esc);c+=vec3(.2,.45,.6)*smoothstep(.09,.0,abs(esc-.55))*l;}
      if(vS.y>.5){float pt=uEscama>0.?vL.z:clamp(-vL.z*.7,0.,1.);c=mix(vec3(.05,.24,.85),vec3(.72,.95,1.),clamp(l*.35+pt*.75,0.,1.));}
      if(vS.y>1.5)c=vec3(1.,1.,1.);if(vS.y>2.5)c=vec3(.02,.05,.22);
      c+=vec3(.35,.75,1.)*pow(f,2.2)*(vS.y>2.5?0.:.85);
      float est=smoothstep(.8,.9,texture2D(uMapa,p*3.1-uT*.05).r);c+=vec3(1.,.93,.8)*est*.8;
      c+=vec3(.6,.9,1.)*smoothstep(uSome*1.15+.1,uSome*1.15-.08,q)*step(.01,uSome);
      gl_FragColor=vec4(c,1.)*mix(1.,.86,step(vS.y,.5));}`;
const grimSemVulto=Array.from({length:3},()=>new THREE.Vector4());
function grimMat(nome,dados={},opcoes={}){
  const uniforms={uMapa:{value:grimRuido()},uT:{value:0}};
  if(nome==='vapor')uniforms.uVulto={value:grimSemVulto};
  for(const k in dados)uniforms[k]={value:dados[k]};
  const [vertexShader,fragmentShader]=grimFontes[nome];
  return new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,
    premultipliedAlpha:true,toneMapped:false,...opcoes});
}
function grimMalha(parent,geo,mat,ordem=0,x=0,y=0,z=0){
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.renderOrder=ordem;m.frustumCulled=false;parent.add(m);return m;
}
function grimChao(parent,nome,raio,dados){
  const m=grimMalha(parent,flatPlane(),grimMat(nome,dados),-2,0,.055,0);m.scale.set(raio*2,1,raio*2);return m;
}
const grimCor=c=>new THREE.Color().setHex(c,THREE.LinearSRGBColorSpace);
const grimQuadro=()=>G('grimQuadro',()=>new THREE.PlaneGeometry(1,1));
function grimInstancias(chave,campos,lista){
  return G(chave,()=>{
    const g=new THREE.InstancedBufferGeometry(),q=grimQuadro(),itens=lista();
    g.index=q.index;g.setAttribute('position',q.attributes.position);
    let de=0;
    for(const [nome,n] of campos){const i=de;g.setAttribute(nome,new THREE.InstancedBufferAttribute(new Float32Array(itens.flatMap(l=>l.slice(i,i+n))),n));de+=n;}
    g.instanceCount=itens.length;return g;
  });
}
// Gomos de vapor ordenados do fundo para a frente no ângulo fixo da câmera de partida.
const grimGomos=(chave,lista)=>grimInstancias(chave,[['aPos',3],['aDado',4]],()=>lista().sort((a,b)=>a[1]*26+a[2]*17-b[1]*26-b[2]*17));
const grimNuvem=()=>grimGomos('grimNuvem',()=>{
  const r=grimSorteio(5),l=[];
  // Fiapos soltos, base larga, miolo cheio e torres de altura desigual.
  for(const [x,y,z,s] of [[-3.05,-.3,.1,.85],[3.1,-.12,-.2,.8],[-2.2,-.62,.7,.8],[2.35,-.6,.6,.85],[.5,-.75,.9,.8],[-3.5,.05,-.2,.95],[3.5,-.35,.1,.95],[-1.2,-.85,1,.9],[1.7,-.85,.9,.9]])l.push([x,y,z,s,r(0,9),.62,.9]);
  for(const [x,y,z,s] of [[-2.15,-.12,0,1.12],[-1.05,-.26,.42,1.2],[.25,-.3,.45,1.3],[1.4,-.2,.3,1.2],[2.3,.02,-.1,.98]])l.push([x,y,z,s,r(0,9),.42,.42]);
  for(const [x,y,z,s] of [[-1.35,.5,-.1,1.05],[-.2,.62,0,1.2],[1.05,.45,-.1,1.05]])l.push([x,y,z,s,r(0,9),.36,.25]);
  for(const [x,y,z,s] of [[-.85,1.12,-.2,.78],[.42,1.28,-.2,.86],[1.3,.82,-.2,.85]])l.push([x,y,z,s,r(0,9),.32,.3]);
  return l;
});
const grimPoeiraAnel=()=>grimGomos('grimPoeiraAnel',()=>{
  const r=grimSorteio(9);return Array.from({length:15},(_,i)=>{const a=i*TAU/15+r(-.1,.1),d=r(.86,1.08);return [Math.cos(a)*d,r(.1,.4),Math.sin(a)*d,r(.6,1),r(0,9),.55,r()];});
});
const grimFumaca=()=>grimGomos('grimFumaca',()=>{
  const r=grimSorteio(14);return Array.from({length:8},(_,i)=>[.55*Math.sin(i*1.3)*(i/8+.35)+i*.09,i/7,r(-.2,.2),.75+i*.13,r(0,9),.5,i/26]);
});
// Raio pronto para esticar entre dois pontos: tronco quebrado, ramos menores e ramos dos ramos.
const grimFio=v=>G('grimFio'+v,()=>{
  const r=grimSorteio(100+v*17),dado=[],tan=[],idx=[];
  const linha=(pts,larg)=>{
    const base=dado.length/4;
    pts.forEach(([t,x],i)=>{
      const [a,b]=pts[Math.max(0,i-1)],[c,d]=pts[Math.min(pts.length-1,i+1)],f=larg*(1-.72*i/(pts.length-1)*(larg<.9?1:.25));
      for(const s of [-1,1]){dado.push(t,x,s,f);tan.push(c-a,d-b);}
      if(i){const k=base+i*2;idx.push(k-2,k-1,k,k-1,k+1,k);}
    });
  };
  const quebra=(t,x,dt,dx,n,j)=>{const p=[[t,x]];for(let i=1;i<=n;i++)p.push([t+dt*i/n+(i<n?r(-.25,.25)*Math.abs(dt)/n:0),x+dx*i/n+(i<n?r(-j,j):0)]);return p;};
  const tronco=quebra(0,0,1,0,11,.062);tronco[11]=[1,0];linha(tronco,1);
  for(const i of [2,3,5,6,8]){
    const [t,x]=tronco[i],lado=(i+v)%2?1:-1,c=r(.17,.34)*(1.15-t);
    const ramo=quebra(t,x,c,lado*c*r(.55,1.05),5,.02);linha(ramo,.52);
    const [u,y]=ramo[2];linha(quebra(u,y,c*.45,-lado*c*r(.05,.4),3,.014),.3);
  }
  const g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute('aFio',new THREE.Float32BufferAttribute(dado,4));g.setAttribute('aTan',new THREE.Float32BufferAttribute(tan,2));
  g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(dado.length/4*3),3));return g;
});
const grimChuva=()=>grimInstancias('grimChuva',[['aGota',4]],()=>{
  const r=grimSorteio(33);return Array.from({length:52},()=>{const a=r(0,TAU),d=Math.sqrt(r())*3;return [Math.cos(a)*d,Math.sin(a)*d*.8,r(),r(1.5,2.3)];});
});
// Triângulos soltos com atributos próprios por peça.
function grimMonta(chave,campos,fn){
  return G(chave,()=>{
    const pos=[],extra=Object.fromEntries(Object.keys(campos).map(k=>[k,[]]));
    fn((pontos,dados)=>pontos.forEach((p,i)=>{pos.push(...p);for(const k in campos){const v=dados[k];extra[k].push(...(Array.isArray(v[0])?v[i]:v));}}));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    for(const k in campos)g.setAttribute(k,new THREE.Float32BufferAttribute(extra[k],campos[k]));
    g.computeVertexNormals();return g;
  });
}
// Cristal hexagonal irregular: corpo, ombro e ponta fora do centro. Só arestas reais recebem o fio claro.
function grimCristal(tri,r,x,z,alt,raio,tx,tz,fase,n=6){
  const tom=(v,k)=>[fase,(v+k*.37)%1];const base=[x,0,z],anel=(h,f,g)=>Array.from({length:n},(_,i)=>{const a=(i+g)*TAU/n,q=raio*f*(.86+.28*Math.abs(Math.sin(i*2.7+x*3+fase*9)));return [x+tx*h+Math.cos(a)*q,alt*h*(h?(.93+.14*Math.abs(Math.sin(i*1.9+z))):1),z+tz*h+Math.sin(a)*q];});
  const A=anel(0,.8,.5),B=anel(.62,1,.5),C=[x+tx+raio*.12,alt,z+tz];
  for(let i=0;i<n;i++){
    const j=(i+1)%n,v=((i*2)%n)/n*.85+r(0,.15),d={aBase:base,aFase:tom(v,0)},ponta={aBase:base,aFase:tom(v,1)};
    tri([A[i],B[i],B[j]],{...d,aBorda:[[1,9,0],[0,9,0],[0,9,1]]});
    tri([A[i],B[j],A[j]],{...d,aBorda:[[1,0,9],[0,1,9],[0,0,9]]});
    tri([B[i],C,B[j]],{...ponta,aBorda:[[1,0,0],[0,1,0],[0,0,1]]});
  }
}
const grimGeloGeo=()=>grimMonta('grimGelo',{aBase:3,aFase:2,aBorda:3},tri=>{
  const r=grimSorteio(21);
  // Muralha de cristais fechada em torno do alvo, com a ponta mestra atrás e a frente mais baixa.
  for(const [a,d,h,q] of [[-1.57,.12,4.9,1.5],[3.3,1.42,2.9,.72],[-.12,1.45,3.3,.78]])
    grimCristal(tri,r,Math.cos(a)*d,Math.sin(a)*d,h,q,-Math.cos(a)*.34,-Math.sin(a)*.3,r(0,.14));
  for(let i=0;i<10;i++){const a=i*TAU/10+r(-.15,.15),d=r(1.75,2.1),h=r(.8,2);grimCristal(tri,r,Math.cos(a)*d,Math.sin(a)*d,h,r(.2,.36),Math.cos(a)*h*.42,Math.sin(a)*h*.42,r(.12,.5),5);}
});
const grimCepoGeo=()=>grimMonta('grimCepo',{aBase:3,aFase:2,aBorda:3},tri=>{
  const r=grimSorteio(44);for(let i=0;i<5;i++){const a=i*TAU/5+r(-.2,.2),h=r(.7,1.25);grimCristal(tri,r,Math.cos(a)*.58,Math.sin(a)*.58,h,r(.17,.27),Math.cos(a)*.16,Math.sin(a)*.16,r(0,.3),5);}
});
const grimCacosGeo=(chave,n,fn)=>grimMonta(chave,{aCentro:3,aVel:3,aEixo:3,aDado:2},tri=>{
  const r=grimSorteio(n*7);
  for(let i=0;i<n;i++){
    const [c,v,tam]=fn(r,i),e=new THREE.Vector3(r(-1,1),r(-1,1),r(-1,1)).normalize().toArray(),d={aCentro:c,aVel:v,aEixo:e,aDado:[tam,r(5,14)]};
    const p=[[.5,0,0],[0,.0,.42],[-.45,.1,0],[0,-.1,-.5]].map(q=>q.map(w=>w*r(.7,1.3))),t=[r(-.1,.1),r(.5,1.1),0],b=[0,-r(.3,.7),0];
    for(let k=0;k<4;k++){tri([p[k],t,p[(k+1)%4]],d);tri([p[(k+1)%4],b,p[k]],d);}
  }
});
const grimCacosGelo=()=>grimCacosGeo('grimCacosGelo',54,r=>{
  const a=r(0,TAU),d=r(.4,1.5),y=r(.1,3.3)*(1.25-d*.45);return [[Math.cos(a)*d,y,Math.sin(a)*d],[Math.cos(a)*r(1.2,4.4),r(.4,4.2),Math.sin(a)*r(1.2,4.4)],r(.22,.72)];
});
const grimCacosRocha=()=>grimCacosGeo('grimCacosRocha',34,r=>{
  const a=r(0,TAU),s=r(2.2,6.2);return [[Math.cos(a)*.6,.3,Math.sin(a)*.6],[Math.cos(a)*s,r(4,10),Math.sin(a)*s],r(.18,.52)];
});
function grimPedregulho(tri,r,c,s,det=0,amassa=.22){
  const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position,mapa=new Map();
  const v=i=>{const k=[p.getX(i),p.getY(i),p.getZ(i)],n=k.map(q=>q.toFixed(3)).join();if(!mapa.has(n))mapa.set(n,1+r(-amassa,amassa));const m=mapa.get(n);return k.map((q,j)=>c[j]+q*m*s[j]);};
  for(let i=0;i<p.count;i+=3)tri([v(i),v(i+1),v(i+2)],{aCentro:c});
  g.dispose();
}
const grimMeteoroGeo=()=>grimMonta('grimMeteoro',{aCentro:3},tri=>grimPedregulho(tri,grimSorteio(3),[0,0,0],[1.12,1.02,1.08],2,.13));
const grimBeiraGeo=()=>grimMonta('grimBeira',{aCentro:3},tri=>{
  const r=grimSorteio(8);
  for(let i=0;i<25;i++){const a=i*TAU/25+r(-.09,.09),d=r(1.72,2.2),s=r(.2,.44);grimPedregulho(tri,r,[Math.cos(a)*d,s*.35,Math.sin(a)*d],[s*1.15,s*r(.7,1.15),s]);}
  for(let i=0;i<9;i++){const a=r(0,TAU),d=r(2.35,2.95),s=r(.09,.19);grimPedregulho(tri,r,[Math.cos(a)*d,s*.4,Math.sin(a)*d],[s,s,s]);}
});
// De onde o meteoro desce, em relação ao alvo. Cabe no alto da tela de partida.
const grimAltura=[-2.7,7,-2.4];
const grimCampoFogo=[['aDir',3],['aDado',4]];
const grimCaudaGeo=()=>grimInstancias('grimCauda',grimCampoFogo,()=>{
  const e=new THREE.Vector3(...grimAltura).normalize();
  return [[0,0,5.4,1.75],[.13,0,3.9,1.15],[-.12,.05,4.3,1.1],[0,-.1,3.2,1.5]].map(([x,z,c,l],i)=>[...new THREE.Vector3(e.x+x,e.y,e.z+z).normalize().toArray(),c,l,1.35,i*.37]);
});
const grimJorroGeo=()=>grimInstancias('grimJorro',grimCampoFogo,()=>{
  const r=grimSorteio(19);return Array.from({length:17},(_,i)=>{const a=i*TAU/17+r(-.15,.15),h=r(.45,2.3),v=new THREE.Vector3(Math.cos(a),h,Math.sin(a)).normalize();return [v.x,v.y,v.z,r(2.3,3.6)+h*.5,r(.45,.8),0,r(0,5)];});
});
const grimPoeiraGeo=(chave,n)=>G(chave,()=>{
  const r=grimSorteio(n),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));
  g.setAttribute('aAcaso',new THREE.Float32BufferAttribute(Array.from({length:n*4},()=>r()),4));return g;
});
function grimPoeira(parent,geo,mat,ordem){
  const m=new THREE.Points(geo,mat);m.frustumCulled=false;m.renderOrder=ordem;parent.add(m);return m;
}
// Corpo contínuo do dragão. aAnel guarda a seção no plano da curva e a posição ao longo dela.
const grimCorpoGeo=()=>G('grimCorpo',()=>{
  const anel=[],nor=[],tom=[],idx=[],N=64,L=10,r=grimSorteio(61);
  const raio=u=>.54*Math.pow(1-u,.72)*(.86+.3*Math.sin(Math.min(1,u*2.2)*Math.PI))+.015;
  for(let i=0;i<=N;i++)for(let j=0;j<=L;j++){
    const u=i/N,a=j*TAU/L,q=raio(u);anel.push(Math.sin(a)*q,Math.cos(a)*q*1.08,u);nor.push(Math.sin(a),Math.cos(a),0);tom.push(0,0);
    if(i&&j){const k=i*(L+1)+j;idx.push(k,k-1,k-L-2,k,k-L-2,k-L-1);}
  }
  const tri=(p,n)=>{const k=anel.length/3;for(const [x,y,u,rec] of p){anel.push(x,y,u);nor.push(...n);tom.push(1,rec);}idx.push(k,k+1,k+2);};
  for(let i=1;i<27;i++){
    const u=i/28,q=raio(u),w=.026,h=(.6+.35*Math.abs(Math.sin(i*1.7)))*Math.pow(1-u,.5)*(.55+.45*Math.min(1,i/4));
    for(const s of [-1,1])tri([[0,q*.85,u-w,0],[s*.05,q*.8,u+w,0],[0,q+h,u+w,.42]],[s*.8,.5,.2]);
    // Barbatanas laterais em leque, maiores perto da nuca.
    if(i%4===1&&u<.8)for(const s of [-1,1]){const b=h*(i<8?1.25:.7);tri([[s*q*.8,.06,u-w*1.3,0],[s*q*.8,-.05,u+w*2.2,0],[s*(q+b),.1+r(-.08,.16),u+w*1.4,1]],[s*.2,.95,0]);}
  }
  // Leque da ponta da cauda.
  for(const [x,y] of [[-.42,.1],[.42,.1],[0,.5],[0,-.3]])tri([[-.04,0,.93,0],[.04,0,.95,0],[x,y,1,.5]],[.2,.95,.1]);
  const g=new THREE.BufferGeometry();g.setIndex(idx);
  g.setAttribute('aAnel',new THREE.Float32BufferAttribute(anel,3));g.setAttribute('aNor',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aTom',new THREE.Float32BufferAttribute(tom,2));
  g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(anel.length),3));return g;
});
// Cabeça facetada: crânio, focinho, mandíbula articulada, sobrancelhas, dentes, chifres e crina.
const grimCabecaGeo=()=>grimMonta('grimCabeca',{aTom:2},tri=>{
  const quad=(a,b,c,d,t)=>{tri([a,b,c],{aTom:t});tri([a,c,d],{aTom:t});};
  // Linhas [z, centro y, meia largura, topo, base], de trás para a frente.
  const casco=(linhas,t,topo=t)=>{
    const secao=([z,y,w,c,b])=>[[0,y+c,z],[w*.62,y+c*.8,z],[w,y+c*.12,z],[w*.72,y-b*.8,z],[0,y-b,z],[-w*.72,y-b*.8,z],[-w,y+c*.12,z],[-w*.62,y+c*.8,z]];
    const S=linhas.map(secao);
    for(let k=1;k<S.length;k++)for(let i=0;i<8;i++){const j=(i+1)%8;quad(S[k-1][i],S[k][i],S[k][j],S[k-1][j],i<2||i>5?topo:t);}
    for(const [s,rev] of [[S[0],0],[S.at(-1),1]])for(let i=1;i<7;i++){const p=[s[0],s[i],s[i+1]];tri(rev?p.reverse():p,{aTom:t});}
  };
  const lamina=(a,b,p,esp,t)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2+esp,(a[2]+b[2])/2];tri([a,m,p],{aTom:t});tri([m,b,p],{aTom:t});tri([b,a,p],{aTom:t});};
  casco([[-.75,.0,.5,.46,.44],[-.3,.12,.66,.5,.5],[.12,.17,.64,.44,.3],[.42,.13,.46,.3,.2],[.95,.06,.33,.2,.17],[1.42,.05,.31,.22,.17],[1.66,-.01,.17,.12,.12]],[0,0]);
  casco([[-.32,-.3,.46,.1,.2],[.25,-.34,.42,.08,.19],[.85,-.36,.28,.07,.14],[1.3,-.33,.22,.08,.13],[1.48,-.28,.1,.06,.08]],[0,1]);
  // Língua e fundo da boca escuros entre as duas metades.
  casco([[-.2,-.18,.38,.06,.05],[.5,-.2,.3,.04,.05],[1.12,-.2,.17,.03,.03]],[3,0]);
  for(const s of [-1,1]){
    lamina([s*.3,.5,.02],[s*.62,.34,.1],[s*.5,.36,.68],.12,[1,0]);
    lamina([s*.42,.34,.3],[s*.56,.2,.32],[s*.44,.24,.58],.05,[2,0]);
    lamina([s*.1,.26,1.32],[s*.28,.2,1.36],[s*.2,.42,1.12],.06,[1,0]);
    for(const [z,h] of [[1.5,.3],[1.24,.2],[.98,.17],[.72,.14]]){lamina([s*.25,-.04,z+.06],[s*.25,-.04,z-.06],[s*.22,-.08-h,z+.02],.0,[2,0]);tri([[s*.25,-.04,z+.06],[s*.17,-.04,z],[s*.22,-.08-h,z+.02]],{aTom:[2,0]});}
    for(const [z,h] of [[1.34,.25],[1.08,.16],[.82,.13]])lamina([s*.18,-.27,z-.06],[s*.2,-.27,z+.06],[s*.21,-.24+h,z],.0,[2,1]);
    // Chifre em dois lances, abrindo e subindo para trás.
    const c=[[s*.3,.52,-.18,.17],[s*.58,.98,-.78,.12],[s*.72,1.26,-1.5,.07],[s*.66,1.62,-2.05,.008]];
    for(let k=1;k<c.length;k++)for(let i=0;i<5;i++){const q=(p,j)=>{const a=j*TAU/5;return [p[0]+Math.cos(a)*p[3],p[1]+Math.sin(a)*p[3],p[2]+Math.sin(a)*p[3]*.5];};quad(q(c[k-1],i),q(c[k-1],i+1),q(c[k],i+1),q(c[k],i),[1,0]);}
    // Crina em lâminas, da bochecha à nuca.
    for(const [x,y,z,px,py,pz,l] of [[.5,-.2,-.1,1.12,-.42,-.95,.24],[.6,.02,-.18,1.42,.04,-1.25,.26],[.58,.24,-.25,1.3,.48,-1.55,.25],[.42,.42,-.4,.98,.86,-1.75,.22],[.18,.52,-.45,.4,1.05,-1.95,.2],[.4,-.42,-.05,.72,-.85,-.8,.18]])
      lamina([s*x,y-l*.5,z],[s*x*.86,y+l*.5,z-.1],[s*px,py,pz],.07,[1,0]);
    lamina([s*.26,.02,1.42],[s*.27,.08,1.36],[s*1.25,.5,.35],.02,[1,0]);
  }
  for(let i=0;i<4;i++)lamina([-.05,.55-i*.02,.05-i*.24],[.05,.55-i*.02,-.12-i*.24],[0,.98+.1*i,-.5-i*.32],.02,[1,0]);
});
function grimTrajeto(t){return [1.23*Math.sin(t*TAU),1.5+.34*Math.sin(t*TAU),12*t];}
// Compila uma vez na abertura e guarda uma cópia viva, para o primeiro lançamento não engasgar.
const grimVivos=[];
function grimAquece(){
  const cena=new THREE.Scene();
  const usa=(nome,o)=>{const m=grimMat(nome,{},o);grimVivos.push(m);cena.add(new THREE.Mesh(grimQuadro(),m));};
  for(const nome in grimFontes)usa(nome,['corpo','cabeca','raio','fogo'].includes(nome)?{side:THREE.DoubleSide,forceSinglePass:true}:{});
  usa('gelo',{side:THREE.BackSide});usa('corpo',{side:THREE.BackSide,blending:THREE.AdditiveBlending});
  renderer.compile(cena,camera,scene);
}
