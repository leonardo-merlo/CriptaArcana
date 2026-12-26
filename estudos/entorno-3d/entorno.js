/* ---------- entorno 3D: mundo em volta das salas com a luz já pintada ---------- */
// Três partes. O vale é uma foto tirada no Blender, na inclinação da câmera, colada em um relevo de verdade.
// Paredões e copas perto das salas são peças 3D com luz e sombra gravadas na cor. Rio, névoa, vento e pássaros dão o movimento.
// Nada aqui usa as luzes nem as sombras do jogo: a placa só copia cor pronta.
const ENT_DADOS=__DADOS__;
const entGlb=florNova?await loadPreviewModel('__PECAS__'):null;
const entFoto=florNova?await new Promise((ok,nao)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=nao;i.src='data:image/jpeg;base64,__FOTO__';}):null;
const entTempo={value:0},entVela={value:0},entFundo={value:scene.fog.color},entRelogio=()=>{
  entTempo.value=performance.now()/1000%3600;
  // Quando a câmera se afasta, a névoa do jogo escurece a sala. A volta escurece junto, para a luta continuar em destaque.
  entVela.value=THREE.MathUtils.smoothstep(camera.position.distanceTo(camTarget),scene.fog.near,scene.fog.far);
};
const entVeu=s=>{s.uniforms.entVela=entVela;s.uniforms.entFundo=entFundo;s.fragmentShader='uniform float entVela;uniform vec3 entFundo;\n'+s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,entFundo,entVela);');};
// A volta é desenhada depois das salas: o que elas já cobrem a placa nem pinta.
const entPronto=(o,ordem=0)=>{o.renderOrder=ordem;o.userData.unica=true;o.castShadow=o.receiveShadow=false;o.updateMatrix();o.matrixAutoUpdate=!ordem;return o;};
// Cor pronta: sem luz, sem névoa do jogo e sem o ajuste de tom, que já estão na foto.
const entCor=op=>{const m=new THREE.MeshBasicMaterial({toneMapped:false,fog:false,...op});m.onBeforeCompile=entVeu;return m;};
function entRelevo(R){
  const {X0,X1,V0,V1,cima:c,dir:d,gw,gh,s0,s1}=ENT_DADOS,b=atob(ENT_DADOS.relevo),S=new Float32Array(gw*gh);
  for(let i=0;i<S.length;i++)S[i]=s0+(s1-s0)*(b.charCodeAt(2*i)+256*b.charCodeAt(2*i+1))/65535;
  const mat=pedraFixo('ent-vale',()=>{
    const t=new THREE.Texture(entFoto);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;t.needsUpdate=true;
    const m=entCor({map:t});
    // Clarões de sol que andam devagar pela mata, calculados só nos cantos do relevo.
    m.onBeforeCompile=s=>{entVeu(s);s.uniforms.tempo=entTempo;
      s.vertexShader='uniform float tempo;varying float vSol;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSol=.94+.13*sin(position.x*.11+tempo*.21)*sin(position.z*.13-tempo*.16)+.05*sin(position.x*.31-position.z*.23+tempo*.33);');
      s.fragmentShader='varying float vSol;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vSol;');};
    return m;});
  const NA=42,NB=42;
  for(let B=0;B<gh-1;B+=NB)for(let A=0;A<gw-1;A+=NA){
    const pos=[],uv=[],idx=[],de=new Map(),ponto=(a,b)=>{
      const q=b*gw+a;if(de.has(q))return de.get(q);
      const n=pos.length/3,f=a/(gw-1),g=b/(gh-1),k=V0+(V1-V0)*g,s=S[q];pos.push(X0+(X1-X0)*f,c[1]*k+d[1]*s,c[2]*k+d[2]*s);uv.push(f,g);de.set(q,n);return n;};
    for(let b=B;b<Math.min(gh-1,B+NB);b++)for(let a=A;a<Math.min(gw-1,A+NA);a++){
      const p=ponto(a,b),r=ponto(a+1,b),s=ponto(a,b+1),t=ponto(a+1,b+1);if(Math.abs(S[b*gw+a]-S[(b+1)*gw+a+1])<Math.abs(S[b*gw+a+1]-S[(b+1)*gw+a]))idx.push(p,r,t,p,t,s);else idx.push(p,r,s,r,t,s);
    }
    if(!idx.length)continue;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const m=entPronto(part(R.g,g,mat),4);m.name='relevo';m.onBeforeRender=entRelogio;
  }
}
const entPeca=nome=>pedraFixo('ent-'+nome,()=>{
  const g=entGlb.getObjectByName(nome).geometry,c=g.attributes.color,C=new Uint8Array(c.count*4),pedra=nome.startsWith('paredao'),y=g.attributes.position,N=[.028,.125,.16];
  // O pé dos paredões some na névoa do vale. Guardo a raiz da cor, que em 8 bits não faz degrau no escuro.
  for(let i=0;i<c.count;i++){const h=pedra?.55*(1-THREE.MathUtils.smoothstep(y.getY(i),-9,-2)):0;for(let k=0;k<3;k++)C[4*i+k]=Math.round(255*Math.sqrt(clamp(c.getComponent(i,k)*(1-h)+N[k]*h,0,1)));C[4*i+3]=255;}
  g.computeBoundingSphere();return {pos:y,cor:new THREE.BufferAttribute(C,4,true),idx:g.index,s:g.boundingSphere};});
// Árvores, pedras, plantas baixas e paredões. Cada tipo é um desenho só, e a lista do que mandar para a placa é refeita quando a câmera anda.
// O tom muda com o lugar: manchas de sol, sombra fria e névoa para quem está mais fundo.
function entMata(R){
  const mat=pedraFixo('ent-mata',()=>{const m=entCor({vertexColors:true});
    m.onBeforeCompile=s=>{entVeu(s);s.uniforms.tempo=entTempo;
      s.vertexShader='uniform float tempo;attribute vec4 tom;varying float vNevoa;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        {vec2 l=vec2(instanceMatrix[3][0],instanceMatrix[3][2]);float v=smoothstep(1.5,5.,position.y)*.14*sin(tempo*1.15+l.x*.4+l.y*.3+position.x*.6);transformed.x+=v;transformed.z+=v*.6;
        vNevoa=tom.a*(1.35-.6*smoothstep(0.,5.,position.y));vColor.rgb*=vColor.rgb*tom.rgb;}`);
      s.fragmentShader='varying float vNevoa;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.125,.16),vNevoa);');};
    return m;}),sua=THREE.MathUtils.smoothstep,porTipo=ENT_DADOS.nomes.map(()=>[]),grupos=[],lugar=new THREE.Vector3(),visto=new THREE.Vector3(1e9),tela=new THREE.Frustum(),M=new THREE.Matrix4(),bola=new THREE.Sphere();
  for(const v of ENT_DADOS.arvores)porTipo[v[6]].push(v);
  ENT_DADOS.paredao.forEach(([x,y,z,ry,k,n,v])=>porTipo[ENT_DADOS.nomes.findIndex(q=>q[0]==='paredao'+v)].push([x,y,z,ry,k,0,-1]));
  porTipo.forEach((L,tipo)=>{
    if(!L.length)return;
    // Da mais perto da câmera para a mais longe: a placa não pinta folha que outra copa já cobre.
    L.sort((a,b)=>(b[2]+b[1]*1.5)-(a[2]+a[1]*1.5));
    const [nome,altura]=ENT_DADOS.nomes[tipo],b=entPeca(nome),g=new THREE.BufferGeometry(),n=L.length,mats=new Float32Array(n*16),tons=new Float32Array(n*4),bolas=new Float32Array(n*4);
    g.setAttribute('position',b.pos);g.setAttribute('color',b.cor);g.setIndex(b.idx);const tom=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('tom',tom);
    L.forEach(([x,y,z,ry,k,d,q],i)=>{
      const pedra=q<0,ky=pedra?k:k*(.92+.16*((x*7.3%1+1)%1));dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(k,ky,k);dummy.updateMatrix();dummy.matrix.toArray(mats,16*i);
      lugar.copy(b.s.center).applyMatrix4(dummy.matrix);bolas.set([lugar.x,lugar.y,lugar.z,b.s.radius*k*1.1+1.5],4*i);
      if(pedra)return tons.set([1,1,1,0],4*i);
      const s=sua(.5+.5*Math.sin(x*.075+1.3)*Math.cos(z*.085+.5)+.3*Math.sin(x*.17-z*.13+2),.15,1.05),e=(1-.3*sua(d,12,36))*(.88+.24*((z*5.1%1+1)%1))*(nome==='rochedo'?.8:1),desce=flrCampo.em(flrCampo.F,x,z)-y-altura*k;
      tons.set([(1.22*s+.66*(1-s))*e,(1.1*s+.84*(1-s))*e,(.86*s+1.06*(1-s))*e,clamp(.06+.34*sua(desce,1.5,9)+.22*sua(d,10,36),0,.7)],4*i);});
    const m=entPronto(new THREE.InstancedMesh(g,mat,n),nome.startsWith('paredao')?2:3);m.name='mata';m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);tom.setUsage(THREE.DynamicDrawUsage);R.g.add(m);grupos.push({m,tom,n,mats,tons,bolas});
  });
  dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);
  // O grupo é atualizado no começo de cada desenho, antes de a placa receber as listas.
  const refaz=R.g.updateMatrixWorld;
  R.g.updateMatrixWorld=function(f){
    refaz.call(this,f);entRelogio();if(!this.visible)return;
    lugar.setFromMatrixPosition(this.matrixWorld).negate().add(camera.position);if(lugar.distanceToSquared(visto)<.5&&this.userData.fov===camera.projectionMatrix.elements[0])return;
    visto.copy(lugar);this.userData.fov=camera.projectionMatrix.elements[0];camera.updateMatrixWorld();
    tela.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld));
    for(const {m,tom,n,mats,tons,bolas} of grupos){
      let c=0;const I=m.instanceMatrix.array,T=tom.array;
      for(let i=0;i<n;i++){bola.center.fromArray(bolas,4*i);bola.radius=bolas[4*i+3];if(!tela.intersectsSphere(bola))continue;for(let k=0;k<16;k++)I[16*c+k]=mats[16*i+k];for(let k=0;k<4;k++)T[4*c+k]=tons[4*i+k];c++;}
      m.count=c;m.visible=c>0;m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,16*c);m.instanceMatrix.needsUpdate=true;tom.clearUpdateRanges();tom.addUpdateRange(0,4*c);tom.needsUpdate=true;
    }
  };
}
function entAgua(R){
  const mapa=canvasTex(64,256,c=>{c.clearRect(0,0,64,256);let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<95;i++){const x=4+r()*54,y=r()*256,w=1+r()*3.4,h=16+r()*70,b=c.createLinearGradient(0,y,0,y+h);for(const [k,a] of [[0,0],[.5,.2+.6*r()],[1,0]])b.addColorStop(k,`rgba(${i%3?'190,240,255':'255,255,255'},${a})`);for(const d of [0,-256]){c.save();c.translate(0,d);c.fillStyle=b;c.fillRect(x,y,w,h);c.restore();}}});
  mapa.anisotropy=4;
  const mat=entCor({map:mapa,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),quedas=[];
  const pos=[],uv=[],idx=[];
  for(const L of ENT_DADOS.rios){
    const o=pos.length/3;let s=0;
    L.forEach(([x,z,y],i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,w=ENT_DADOS.meia*.92;
      if(i)s+=Math.hypot(x-a[0],z-a[1],(y-a[2])*.8);
      pos.push(x+dz/l*w,y+.12,z-dx/l*w,x-dz/l*w,y+.12,z+dx/l*w);uv.push(0,-s*.11,1,-s*.11);if(i)idx.push(o+2*i-2,o+2*i-1,o+2*i,o+2*i-1,o+2*i+1,o+2*i);
      if(i&&a[2]-y>.9&&!quedas.some(q=>Math.hypot(q[0]-x,q[2]-z)<3))quedas.push([x,y,z]);});
    for(const q of quedas)for(const p of L)if(Math.hypot(p[0]-q[0],p[1]-q[2])<1.6&&p[2]<q[1])q[1]=p[2];
  }
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const m=entPronto(part(R.g,g,mat));m.renderOrder=1;m.name='agua';m.onBeforeRender=()=>{mapa.offset.y=entTempo.value*.42%1;};
  }
  // Névoa de respingo no pé das cachoeiras.
  const nuvem=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(214,244,250,.55)');g.addColorStop(.5,'rgba(190,230,240,.22)');g.addColorStop(1,'rgba(180,225,240,0)');c.fillStyle=g;c.fillRect(0,0,64,64);}),nm=entCor({map:nuvem,transparent:true,depthWrite:false});
  const L=quedas.flatMap(q=>[[...q,-.5,3.2,0],[...q,.6,2.6,2]]),n=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),nm,L.length);entPronto(n);n.renderOrder=1.5;n.frustumCulled=false;n.name='respingo';R.g.add(n);
  n.onBeforeRender=()=>{dummy.rotation.set(-.98,0,0);L.forEach(([x,y,z,a,k,f],i)=>{const t=entTempo.value+f;dummy.position.set(x+a+.2*Math.sin(t*.9),y+.9,z+1.1);dummy.scale.setScalar(k*(1+.14*Math.sin(t*1.7)));dummy.updateMatrix();n.setMatrixAt(i,dummy.matrix);});dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);n.instanceMatrix.needsUpdate=true;};
  n.onBeforeRender();
}
// Bandos pequenos que cruzam o vale, sempre abaixo do piso das salas.
function entPassaros(R){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.34, 0,0,.3, .85,.0,.12, 0,0,-.34, -.85,0,.12, 0,0,.3],3));g.setAttribute('asa',new THREE.Float32BufferAttribute([0,0,1,0,1,0],1));
  const mat=entCor({color:0xdfe9d2,side:THREE.DoubleSide});mat.onBeforeCompile=s=>{entVeu(s);s.uniforms.tempo=entTempo;s.vertexShader='uniform float tempo;attribute float asa;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=asa*(.12+.42*sin(tempo*7.+instanceMatrix[3][0]*2.));');};
  const B=ENT_DADOS.bandos,m=new THREE.InstancedMesh(g,mat,B.length*5);entPronto(m);m.frustumCulled=false;m.name='passaros';R.g.add(m);
  m.onBeforeRender=()=>{B.forEach(([cx,y,cz,r,v],b)=>{const t=entTempo.value*v;for(let i=0;i<5;i++){const a=t-[0,.16,.15,.33,.31][i],q=r+[0,.9,-.9,1.7,-1.7][i];dummy.position.set(cx+q*Math.cos(a),y+.25*Math.sin(a*3+i),cz+q*Math.sin(a));dummy.rotation.set(0,-a+(v>0?Math.PI:0),0);dummy.scale.setScalar(.62);dummy.updateMatrix();m.setMatrixAt(5*b+i,dummy.matrix);}});dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);m.instanceMatrix.needsUpdate=true;};
  m.onBeforeRender();
}
function flrVolta(R){
  const hoje=pedraJoint(R.g,0,0,0),novo=pedraJoint(R.g,0,0,0),de=g=>Object.assign(Object.create(R),{g});
  flrVoltaHoje(de(hoje));const N=de(novo);entRelevo(N);entMata(N);entAgua(N);entPassaros(N);
  globalThis.entTroca=v=>{ENT_LIGADO=v??!ENT_LIGADO;novo.visible=ENT_LIGADO;hoje.visible=!ENT_LIGADO;};entTroca(ENT_LIGADO);
}
let ENT_LIGADO=true;
// Só nesta página de prova: a tecla O troca entre o entorno de hoje e o novo.
addEventListener('keydown',e=>{if(e.code==='KeyO'&&!e.repeat)globalThis.entTroca?.();});
