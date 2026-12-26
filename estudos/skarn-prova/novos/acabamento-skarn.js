/* ---------- acabamento da Coroa de Gelo e do Skarn, em cópia ---------- */
// Pano da bandeira: a parte de baixo balança na própria placa de vídeo, sem simulação e sem peça a mais.
function acbBandeiras(R,lugares){
  const mat=pedraFixo('acb-bandeira',()=>{
    const m=pedraBase.peca.clone(),antes=pedraBase.peca.onBeforeCompile;
    m.onBeforeCompile=s=>{antes(s);s.uniforms.uT=ACB.tempo;s.uniforms.uPano=ACB.u.pano;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uPano;').replace('#include <begin_vertex>',`#include <begin_vertex>
      {float solto=clamp((3.72-position.y)/2.,0.,1.)*smoothstep(.12,.2,position.x)*uPano,f=uT*2.3+instanceMatrix[3].x;
      transformed.z+=solto*(.16+.26*sin(f-position.y*1.9+position.x*1.1)+.1*sin(f*2.3+position.x*3.));transformed.x+=solto*.07*sin(f*.8-position.y*1.3);}`);};
    m.customProgramCacheKey=()=>'acb-bandeira';return m;
  });
  gelPoe(R,'bandeira',lugares).material=mat;
}
// Névoa: uma saia de vapor sobre o abismo, em volta da arena, e três feixes de luar no fundo. O piso da luta fica limpo.
function acbNevoa(R){
  const pts=R.volta,n=pts.length,P=[],U=[],A=[],I=[];
  const camadas=[[.99,-.15,0],[1.07,.3,.5],[1.2,.35,.62],[1.5,-.8,0]],w=camadas.length;
  for(let i=0;i<=n;i++){const [x,z]=pts[i%n];camadas.forEach(([k,y,a],j)=>{P.push(x*k,y,z*k);U.push(i/n*7,j*.55);A.push(a*(z>4?.55:1));if(i<n&&j<w-1){const b=i*w+j;I.push(b,b+1,b+w,b+1,b+w+1,b+w);}});}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('forca',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);
  const vapor=G('acb-vapor',()=>canvasTex(128,128,c=>{for(let i=0;i<90;i++){const x=sr(0,128),y=sr(0,128),r=sr(9,30);for(const a of [-128,0,128])for(const b of [-128,0,128]){const q=c.createRadialGradient(x+a,y+b,0,x+a,y+b,r);q.addColorStop(0,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,128,128);}}}));
  const mat=pedraFixo('acb-nevoa',()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:ACB.tempo,uV:{value:vapor},uSim:ACB.u.nevoa},
    vertexShader:'attribute float forca;varying vec2 vU;varying float vF;void main(){vU=uv;vF=forca;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vU;varying float vF;uniform sampler2D uV;uniform float uT,uSim;void main(){float a=texture2D(uV,vU+vec2(uT*.018,uT*.006)).a*texture2D(uV,vU*.6+vec2(-uT*.011,.3)).a;a=smoothstep(.12,.75,a)*vF*uSim;if(a<.01)discard;gl_FragColor=vec4(.5,.68,.98,a);}'}));
  const saia=part(R.g,g,mat);saia.castShadow=false;saia.userData.unica=true;saia.renderOrder=3;
  // Feixes: largos em cima, abertos embaixo, parados atrás da luta.
  const q=[],qu=[];for(const [x,z,l,t] of [[-8.6,-8.4,1.5,4.2],[2.2,-9,1.9,4.8],[9.2,-8.2,1.3,3.8]]){const a=[x+t,8.4,z-.6],b=[x,.1,z+.5],v=[[a[0]-l*.5,a[1],a[2],0,1],[a[0]+l*.5,a[1],a[2],1,1],[b[0]-l,b[1],b[2],0,0],[b[0]+l,b[1],b[2],1,0]];for(const i of [0,2,1,1,2,3]){q.push(...v[i].slice(0,3));qu.push(v[i][3],v[i][4]);}}
  const gf=new THREE.BufferGeometry();gf.setAttribute('position',new THREE.Float32BufferAttribute(q,3));gf.setAttribute('uv',new THREE.Float32BufferAttribute(qu,2));
  const luz=pedraFixo('acb-feixe',()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uT:ACB.tempo,uSim:ACB.u.nevoa},
    vertexShader:'varying vec2 vU;varying float vX;void main(){vU=uv;vX=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vU;varying float vX;uniform float uT,uSim;void main(){float l=1.-abs(vU.x*2.-1.),r=.75+.25*sin(vU.x*17.+uT*.35+vX*.4);float a=l*l*(3.-2.*l)*r*smoothstep(0.,.25,vU.y)*(1.-smoothstep(.55,1.,vU.y))*(.8+.2*sin(uT*.5+vX))*.3*uSim;gl_FragColor=vec4(vec3(.5,.75,1.)*a,1.);}'}));
  const feixe=part(R.g,gf,luz);feixe.castShadow=false;feixe.userData.unica=true;feixe.renderOrder=4;
}
/* ---------- momentos fortes ---------- */
const acbNeve={cor:0xe4f0ff},ACB_AZUL=0xa9dcff;
// Gelo que se abre de baixo para cima: coluna de neve, lascas que caem e poeira baixa que corre para fora.
// O urro da entrada. Para trocar a voz, basta o nome de outro som registrado em pedraReceitas.
const ACB_RUGIDO='skarn-desperta';
function acbRompe(x,z,k=1){
  acpSolta('neve',x,.5,z,Math.round(16*k),{...acbNeve,sai:3.8*k,sobe:8*k,vida:.85,tam:1.3*k,cresce:2,grav:-12,alfa:.6,area:1.3*k});
  acpSolta('neve',x,.25,z,Math.round(22*k),{cor:0xbfd8ff,sai:8.5*k,sobe:.7,vida:.75,tam:1.1*k,cresce:2.3,grav:0,freio:3.2,alfa:.4,area:1.5*k});
  acpSolta('lasca',x,.5,z,Math.round(26*k),{cor:ACB_AZUL,sai:5.5*k,sobe:11*k,vida:1.15,tam:.5,grav:-19,freio:.5,area:1.4*k});
  acpSolta('farpa',x,.5,z,Math.round(16*k),{cor:0xe2f6ff,sai:4*k,sobe:12*k,vida:1,tam:.72,grav:-18,freio:.5,area:1.2*k});
}
function acbSurge(e,primeira){
  acbRompe(e.pos.x,e.pos.z,primeira?1.25:.8);
  if(!ACB.entrada||!primeira)return;
  ACB.quer=0;setLighting(pedraLuzes[X.room],true);flashAt(e.pos.x,e.pos.z,0x9fdcff,120);shake(.55);
  banner('Skarn','O Senhor do Gelo');e.mesh.userData.entrada=0;
}
// O primeiro urro: a brasa do peito acende, o bafo gelado sai da boca e a neve escorre dos ombros. Ele já estava parado nesse tempo.
const acbBoca=new THREE.Vector3();
function acbUrro(e,dt){
  const u=e.mesh.userData;if(u.entrada==null)return 1;
  const t=u.entrada+=dt;if(t>1.7){u.entrada=null;return 1;}
  if(t<1.25&&ACB.particulas){
    const f=e.mesh.rotation.y;
    if(t>.1&&Math.random()<dt*34){u.boca(acbBoca);acpSolta('neve',acbBoca.x,acbBoca.y,acbBoca.z,1,{cor:0xd8ecff,ang:f,abre:.8,sai:7,sobe:.8,vida:.7,tam:.7,cresce:3,grav:-.5,freio:2.4,alfa:.55,area:.2});}
    if(Math.random()<dt*30){const s=Math.random()<.5?-1:1;acpSolta('neve',e.pos.x+Math.cos(f)*1.5*s,3.4-t,e.pos.z-Math.sin(f)*1.5*s,1,{...acbNeve,sai:.8,sobe:.3,vida:.8,tam:.55,cresce:1.5,grav:-7,alfa:.8,area:.4});}
  }
  return 1+1.8*bonecoSuave(t,.05,.35)*(1-bonecoSuave(t,.9,1.7));
}
// Antes de surgir: a luz da sala baixa, o gelo canta e a brasa do peito aparece por baixo dele, andando com a sombra.
function acbChega(e,k,dt,onde){
  if(!ACB.entrada)return;
  if(!e.cantou){
    e.cantou=true;ACB.quer=1;const p=pedraLuzes[X.room];setLighting([p[0],p[1],p[2]*.42,p[3],p[4]*.34,p[5]]);pedraSom('skarn-gelo',{x:onde().x,z:onde().z});
    const brasa=pedraFx({x:0,z:0},9,g=>{const v=!e.dead&&e.sob&&enemies.includes(e);if(!v)return true;const q=onde(),b=.8+.2*Math.sin(S.clock*7);
      g.children.forEach((m,i)=>{m.position.set(q.x,.07+i*.01,q.z+.2);m.scale.setScalar((i?1.1:3.4)*b);m.material.opacity=(i?.95:.5)*b*Math.min(1,(S.clock-(e.brasaT??=S.clock))*.95);});});
    for(const c of [0xff6a1c,0xffc560]){const m=fadeMat(c,0);m.map=skMancha();m.blending=THREE.AdditiveBlending;const o=part(brasa,flatPlane(),m);o.castShadow=false;o.renderOrder=3;}
  }
  if(k>.78&&Math.random()<dt*22){const p=onde();acpSolta('lasca',p.x,.2,p.z,1,{cor:ACB_AZUL,sai:1.6,sobe:5,vida:.6,tam:.36,grav:-17,freio:.5,area:1.6});}
}
function acbQuebra(e){
  const [x,z]=giganteFrente(e,e.face,3);acbRompe(x,z,1);
  for(const l of SK_FENDAS)for(let i=1;i<l.length;i++)for(let j=0;j<3;j++){const t=(j+.5)/3,a=l[i-1][0]+(l[i][0]-l[i-1][0])*t,b=l[i-1][1]+(l[i][1]-l[i-1][1])*t;
    acpSolta('neve',a,.2,b,1,{...acbNeve,sai:1.2,sobe:4.5,vida:.75,tam:1,cresce:1.8,grav:-9,alfa:.7,area:.4});acpSolta(j%2?'farpa':'lasca',a,.2,b,2,{cor:ACB_AZUL,sai:2.4,sobe:7.5,vida:.8,tam:.42,grav:-18,freio:.5,area:.4});}
}
const acbEsmaga=(x,z)=>{acpSolta('neve',x,.25,z,14,{cor:0xcfe2ff,sai:7,sobe:.8,vida:.6,tam:1,cresce:2,grav:0,freio:3.4,alfa:.5,area:1});acpSolta('lasca',x,.3,z,14,{cor:ACB_AZUL,sai:5,sobe:7,vida:.8,tam:.42,grav:-19,freio:.5,area:1});};
const acbMordida=(x,z)=>acpSolta('lasca',x,.4,z,9,{cor:ACB_AZUL,sai:3.4,sobe:6,vida:.7,tam:.38,grav:-19,freio:.5,area:.6});
// Queda: a brasa escapa do peito enquanto ele urra, e o corpo levanta a neve ao bater.
function acbMorre(root,t,u){
  if(!ACB.particulas)return;const {x,z}=root.position,f=root.rotation.y;
  if(t<1.5&&Math.random()<.5)acpSolta('floco',x+Math.sin(f)*.8,2.5,z+Math.cos(f)*.8,1,{cor:Math.random()<.5?0xff8a2a:0xffd070,ang:f,abre:2.4,sai:3,sobe:3.4,vida:.9,tam:.26,cresce:.2,grav:1.2,freio:1.6,area:.3});
  if(t>1.86&&!u.bateu){u.bateu=true;const a=x+Math.sin(f)*2.6,b=z+Math.cos(f)*2.6;acbRompe(a,b,1.05);acpSolta('neve',a,.3,b,16,{...acbNeve,sai:4,sobe:1.6,vida:1.8,tam:1.7,cresce:2,grav:-.6,freio:2.2,alfa:.5,area:2});}
}
Object.assign(pedraReceitas,{
  // O lago congelado canta quando algo grande passa por baixo: dois assobios de gelo que descem, longe, e um estalo.
  'skarn-gelo':[2.3,.8,{v:2,pri:4,min:1,eco:.9},k=>{const f=1500+300*k.sorte();k.ton(f,.5,.34,{ate:f*.2,at:.004});k.ton(f*1.5,.34,.12,{ate:f*.32,at:.004,em:.02});k.ton(f*.8,.7,.26,{ate:f*.15,at:.004,em:.55});k.graos(5,.5,em=>k.modos(2300+900*k.sorte(),'osso',.07,.26,{em:1.15+em}),1);k.rui(.9,.16,{de:900,ate:300,q:1.2,at:.1,em:1.1});}]
});
