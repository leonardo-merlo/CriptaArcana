/* ---------- acabamento: prova com o Skarn, em cópia ---------- */
// Cada item liga e desliga sozinho, para comparar e medir. No endereço: ?antes tira todos, ?sem=nevoa,pano tira alguns.
const ACB_ITENS=['cor','relevo','canto','particulas','nevoa','pano','entrada'];
const ACB=(()=>{const q=new URLSearchParams(location.search),sem=(q.get('sem')||'').split(',');return Object.fromEntries(ACB_ITENS.map(n=>[n,+!(q.has('antes')||sem.includes(n))]));})();
Object.assign(ACB,{perto:0,quer:0,tempo:{value:0},u:Object.fromEntries(ACB_ITENS.map(n=>[n,{value:ACB[n]}]))});

// Correção de cor por mapa, na mesma conta que já fecha a imagem de cada ponto: não há passada extra pela tela.
// O número do mapa viaja junto com a exposição, de 8 em 8. 0 deixa a imagem como era, 1 é a Geleira.
// Efeitos, vida e letras não passam por aqui, então os avisos dos golpes guardam a cor.
{
  const nome='tonemapping_pars_fragment',t=THREE.ShaderChunk[nome],i=t.indexOf('vec3 ACESFilmicToneMapping('),a=t.indexOf('toneMappingExposure / 0.6',i),f=t.indexOf('return saturate( color );',a);
  if(i<0||a<0||f<0)throw Error('A conta da cor mudou na biblioteca 3D');
  THREE.ShaderChunk[nome]=t.slice(0,i)+`const vec3 ACB_Frio = vec3( .9, 1.03, 1. ), ACB_Sombra = vec3( -.008, .004, .018 );
  const vec2 ACB_Forca = vec2( .98, .36 );
  vec3 acbCor( vec3 c, float mapa ) {
    if ( mapa < .5 ) return c;
    vec3 g = sqrt( c );
    float l = dot( g, vec3( .3, .59, .11 ) ), frio = smoothstep( .0, .14, g.b - g.r ), quente = smoothstep( .02, .2, g.r - g.b );
    // O lilás da neve vira azul. O que é quente fica como está e salta aos olhos.
    g = mix( g, g * ACB_Frio, frio );
    g += ACB_Sombra * ( 1. - l ) * ( 1. - quente );
    g = mix( vec3( l ), g, ACB_Forca.x );
    g = clamp( g, 0., 1. ); g = mix( g, g * g * ( 3. - 2. * g ), ACB_Forca.y );
    return g * g;
  }
`+t.slice(i,a)+'mod( toneMappingExposure, 8. ) / 0.6'+t.slice(a+'toneMappingExposure / 0.6'.length,f)+'return acbCor( saturate( color ), floor( toneMappingExposure / 8. ) );'+t.slice(f+'return saturate( color );'.length);
}
const acbMapa=n=>{renderer.toneMappingExposure=1.2+8*(ACB.cor?n:0);};

// Relevo falso e sombra dos cantos para um corpo de criatura. As duas texturas se repetem e servem para qualquer chefe.
const acbTextura=async dados=>{
  const im=new Image();im.src=dados;await im.decode();
  const t=new THREE.Texture(im);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.colorSpace=THREE.NoColorSpace;t.needsUpdate=true;return t;
};
const ACB_ESCAMA=await acbTextura('__ACB_ESCAMA__'),ACB_GELO=await acbTextura('__ACB_GELO__');
function acbPele(mat){
  const antes=mat.onBeforeCompile;
  mat.onBeforeCompile=s=>{
    antes(s);
    Object.assign(s.uniforms,{uEscama:{value:ACB_ESCAMA},uGeloT:{value:ACB_GELO},uRelevo:ACB.u.relevo,uCanto:ACB.u.canto,uFrio:ACB.u.cor});
    const troca=(onde,de,para)=>{if(!s[onde].includes(de))throw Error('Material mudou: '+de);s[onde]=s[onde].replace(de,()=>para);};
    troca('vertexShader','#include <common>','#include <common>\nattribute vec4 relevo;attribute float canto;varying vec4 vRel;uniform float uFrio;');
    troca('vertexShader','#include <begin_vertex>','#include <begin_vertex>\nvRel=vec4(relevo.xyz,canto);');
    // A luz quente do elenco pintava o azul dele de roxo e marrom.
    troca('vertexShader','vColor.rgb *= vec3(1.35,1.04,.94);','float azul=smoothstep(-.01,.05,vColor.b-vColor.r)*uFrio;vColor.rgb*=mix(mix(vec3(1.35,1.04,.94),vec3(1.12,1.04,.98),uFrio),vec3(1.35,1.06,.88),azul);');
    troca('vertexShader','vec3(.46,.19,.065) * warm','mix(vec3(.46,.19,.065),vec3(.14,.17,.22),uFrio) * warm');
    troca('fragmentShader','#include <common>','#include <common>\nvarying vec4 vRel;uniform sampler2D uEscama,uGeloT;uniform float uRelevo,uCanto;');
    troca('fragmentShader','#include <color_fragment>',`#include <color_fragment>
      vec3 acbT=mix(texture2D(uEscama,vRel.xy).xyz,texture2D(uGeloT,vRel.xy).xyz,vRel.z);
      diffuseColor.rgb*=mix(1.,mix(.84,1.1,acbT.z),uRelevo);
      diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.4,.44,.56),vec3(1.16),smoothstep(.08,.8,vRel.w)),uCanto);`);
    troca('fragmentShader','#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(.58,.24,vRel.z),uRelevo);');
    troca('fragmentShader','#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {
        vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vRel.xy),s1=dFdy(vRel.xy);
        vec3 a=cross(q1,normal),b=cross(normal,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),k=d==0.?0.:inversesqrt(d);
        vec2 m=(acbT.xy*2.-1.)*vec2(1.,-1.)*uRelevo*.2;
        normal=normalize(T*k*m.x+B*k*m.y+normal*sqrt(max(.05,1.-dot(m,m))));
      }`);
    troca('fragmentShader','#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vRel.z*uRelevo*(.06+.3*smoothstep(.62,.95,acbT.z));');
  };
  mat.customProgramCacheKey=()=>'boneco-acabado';
  return mat;
}

/* ---------- partículas com corpo ---------- */
// As faíscas do jogo só somam luz. Estas cobrem o que está atrás: neve, lasca de gelo e floco, em um desenho só.
const ACP_MAX=700,acp=[];
const acpGeo=new THREE.InstancedBufferGeometry(),acpPos=new Float32Array(ACP_MAX*3),acpCor=new Float32Array(ACP_MAX*4),acpDado=new Float32Array(ACP_MAX*3);
for(const [n,a,k] of [['onde',acpPos,3],['cor',acpCor,4],['dado',acpDado,3]])acpGeo.setAttribute(n,new THREE.InstancedBufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage));
// Quadradinhos virados para a câmera, uma instância por partícula.
acpGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));acpGeo.setIndex([0,1,2,0,2,3]);acpGeo.instanceCount=0;
const acpMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTiras:{value:canvasTex(256,64,c=>{
    // 0 tufo de neve, 1 lasca, 2 farpa comprida, 3 floco.
    for(let i=0;i<26;i++){const a=i*2.4,r=15*Math.sqrt(i/26),q=c.createRadialGradient(32+r*Math.cos(a),32+r*Math.sin(a),0,32+r*Math.cos(a),32+r*Math.sin(a),13);q.addColorStop(0,'rgba(255,255,255,.3)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,64,64);}
    const f=(cor,...p)=>{c.fillStyle=cor;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill();};
    f('#dff4ff',[96,6],[112,34],[94,58]);f('#7fb9ea',[96,6],[94,58],[78,38]);f('#ffffff',[96,6],[100,30],[92,30]);
    f('#e8f8ff',[160,2],[166,34],[160,62]);f('#8cc6f2',[160,2],[160,62],[154,34]);
    const q=c.createRadialGradient(224,32,0,224,32,20);q.addColorStop(0,'#fff');q.addColorStop(.35,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(192,0,64,64);
  })}},
  vertexShader:'attribute vec3 onde;attribute vec4 cor;attribute vec3 dado;varying vec4 vC;varying vec2 vU;void main(){vC=cor;vU=vec2((position.x+.5+dado.z)*.25,position.y+.5);float c=cos(dado.y),s=sin(dado.y);vec4 mv=modelViewMatrix*vec4(onde,1.);mv.xy+=mat2(c,s,-s,c)*position.xy*dado.x;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec4 vC;varying vec2 vU;uniform sampler2D uTiras;void main(){vec4 t=texture2D(uTiras,vU);gl_FragColor=vec4(t.rgb*vC.rgb,t.a*vC.a);\n#include <colorspace_fragment>\n}'});
const acpNuvem=new THREE.Mesh(acpGeo,acpMat);acpNuvem.frustumCulled=false;acpNuvem.renderOrder=6;acpNuvem.visible=false;scene.add(acpNuvem);
// tipo: neve, lasca, farpa ou floco. sai: velocidade para fora. sobe: velocidade para cima. cresce: quantas vezes aumenta até sumir.
const ACP_TIPOS={neve:0,lasca:1,farpa:2,floco:3},acpTom=new THREE.Color();
function acpSolta(tipo,x,y,z,n,{cor=0xffffff,sai=2,sobe=3,vida=.8,tam=.6,cresce=1,grav=-9,freio=1.5,alfa=1,area=.3,ang,abre=TAU}={}){
  if(!ACB.particulas)return;
  if(X?.low)n=Math.ceil(n/2);acpTom.set(cor);
  for(let i=0;i<n&&acp.length<ACP_MAX;i++){
    const a=(ang??0)+(Math.random()-.5)*abre,s=sai*(.35+.75*Math.random()),l=vida*(.65+.6*Math.random()),r=area*Math.sqrt(Math.random()),b=Math.random()*TAU;
    acp.push({x:x+r*Math.cos(b),y:y+(Math.random()-.3)*Math.min(.6,area),z:z+r*Math.sin(b),vx:Math.sin(a)*s,vy:sobe*(.4+.7*Math.random()),vz:Math.cos(a)*s,t:0,l,tam:tam*(.6+.7*Math.random()),cresce,grav,freio,alfa,giro:Math.random()*TAU,vg:(Math.random()-.5)*(tipo==='neve'?1.4:13),tipo:ACP_TIPOS[tipo],r:acpTom.r,g:acpTom.g,b:acpTom.b});
  }
}
function acpAnda(dt){
  for(let i=acp.length-1;i>=0;i--){
    const p=acp[i];p.t+=dt;if(p.t>=p.l){acp[i]=acp[acp.length-1];acp.pop();continue;}
    const f=Math.exp(-p.freio*dt);p.vx*=f;p.vz*=f;p.vy=p.vy*Math.exp(-p.freio*.4*dt)+p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.giro+=p.vg*dt;
    if(p.y<.06){p.y=.06;if(p.tipo===1||p.tipo===2){p.vy*=-.28;p.vx*=.6;p.vz*=.6;p.vg*=.4;}else p.vy=0;}
  }
  acpNuvem.visible=acp.length>0;if(!acp.length)return;
  acp.forEach((p,i)=>{
    const k=p.t/p.l,neve=p.tipo===0,a=neve?Math.min(1,k*9)*(1-k)**1.3:Math.min(1,(1-k)*4);
    acpPos[i*3]=p.x;acpPos[i*3+1]=p.y;acpPos[i*3+2]=p.z;acpCor[i*4]=p.r;acpCor[i*4+1]=p.g;acpCor[i*4+2]=p.b;acpCor[i*4+3]=a*p.alfa;
    acpDado[i*3]=p.tam*(1+(p.cresce-1)*Math.sqrt(k));acpDado[i*3+1]=p.giro;acpDado[i*3+2]=p.tipo;
  });
  acpGeo.instanceCount=acp.length;for(const n of ['onde','cor','dado'])acpGeo.attributes[n].needsUpdate=true;
}
// Rede de segurança só da prova: se a parte 3D cair na abertura, a página se abre de novo sozinha, uma vez.
renderer.domElement.addEventListener('webglcontextlost',()=>{try{if(performance.now()<9e4&&!sessionStorage.acbDeNovo){sessionStorage.acbDeNovo=1;location.reload();}}catch{}});
// Um material novo no meio de um quadro só é preparado depois que a placa termina o que já foi pedido. Sem isso, a parte 3D do Chrome caía.
{
  const gl=renderer.getContext(),liga=gl.linkProgram,conta=renderer.info.render;let visto='';
  gl.linkProgram=function(p){const agora=conta.frame+':'+conta.calls;if(agora!==visto){visto=agora;gl.finish();}liga.call(gl,p);};
}
function acbTick(dt){
  // Ao ser criado, ele aparecia inteiro por meio segundo antes de a sombra trazê-lo.
  if(ACB.entrada)for(const e of enemies)if(e.type==='skarn'&&!e.chegou)e.mesh.visible=false;
  ACB.tempo.value+=dt;for(const n of ACB_ITENS)ACB.u[n].value=ACB[n];
  ACB.perto+=(ACB.quer-ACB.perto)*(1-Math.exp(-(ACB.quer?1.5:2.6)*dt));
  acbMapa(typeof geleira!=='undefined'&&geleira?1:0);acpAnda(dt);
}
