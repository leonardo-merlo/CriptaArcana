/* ---------- desenho mais leve, com a mesma imagem ---------- */
// Só no testar.html enquanto espera o ok do Léo. Nada aqui muda cor, luz, sombra ou regra do jogo.
if(emTeste){
  // 1. Luz apagada, longe ou atrás da superfície não entra na conta do ponto. O laço simples também deixa a placa preparar cada material mais depressa.
  const trecho=THREE.ShaderChunk.lights_fragment_begin,ini=trecho.indexOf('#pragma unroll_loop_start'),marca='#pragma unroll_loop_end',fim=trecho.indexOf(marca)+marca.length;
  if(ini<0||!trecho.slice(ini,fim).includes('pointLights[ i ]'))throw Error('Conta das luzes mudou na biblioteca 3D');
  THREE.ShaderChunk.lights_fragment_begin=trecho.slice(0,ini)+`for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
    pointLight = pointLights[ i ];
    vec3 ate = pointLight.position - geometryPosition;
    if ( pointLight.color != vec3( 0.0 ) && ( pointLight.distance == 0.0 || dot( ate, ate ) < pointLight.distance * pointLight.distance ) && dot( ate, geometryNormal ) > 0.0 ) {
      getPointLightInfo( pointLight, geometryPosition, directLight );
      RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
    }
  }`+trecho.slice(fim);

  // 2. Um efeito que acaba devolve o material, e o próximo igual fazia a placa preparar tudo de novo, com uma travada.
  // Guarda um exemplar de cada tipo e segura o que já foi preparado.
  const guardados=new Map(),solta=THREE.Material.prototype.dispose,vistos=new WeakSet();
  const texto=m=>[m.type,m.vertexShader,m.fragmentShader,JSON.stringify(m.defines||0),m.customProgramCacheKey()].join('¦');
  THREE.Material.prototype.dispose=function(){
    if(this.isShaderMaterial){
      const k=texto(this);
      if(!guardados.has(k)&&guardados.size<160)guardados.set(k,this);
      if(guardados.get(k)===this)return;
    }
    solta.call(this);
  };

  const desenha=renderer.render;
  renderer.render=function(cena,cam){
    desenha.call(renderer,cena,cam);
    for(const p of renderer.info.programs)if(!vistos.has(p)){vistos.add(p);p.usedTimes++;}
  };

  // 3. O mesmo cálculo de antes para o balanço dos panos, direto nos números.
  const normais=THREE.BufferGeometry.prototype.computeVertexNormals;
  THREE.BufferGeometry.prototype.computeVertexNormals=function(){
    const p=this.attributes.position,q=this.attributes.normal,idx=this.index;
    if(!idx||!q||!p||!(p.array instanceof Float32Array)||!(q.array instanceof Float32Array)||p.isInterleavedBufferAttribute||q.isInterleavedBufferAttribute)return normais.call(this);
    const a=p.array,n=q.array,x=idx.array;n.fill(0);
    for(let i=0;i<x.length;i+=3){
      const A=x[i]*3,B=x[i+1]*3,C=x[i+2]*3,cx=a[C]-a[B],cy=a[C+1]-a[B+1],cz=a[C+2]-a[B+2],ax=a[A]-a[B],ay=a[A+1]-a[B+1],az=a[A+2]-a[B+2];
      const u=cy*az-cz*ay,v=cz*ax-cx*az,w=cx*ay-cy*ax;
      n[A]+=u;n[A+1]+=v;n[A+2]+=w;n[B]+=u;n[B+1]+=v;n[B+2]+=w;n[C]+=u;n[C+1]+=v;n[C+2]+=w;
    }
    for(let i=0;i<n.length;i+=3){const k=1/(Math.sqrt(n[i]*n[i]+n[i+1]*n[i+1]+n[i+2]*n[i+2])||1);n[i]*=k;n[i+1]*=k;n[i+2]*=k;}
    q.needsUpdate=true;
  };

  // 4. A posição da textura na peça era recalculada a cada peça desenhada. Só refaz quando algo mudou.
  const mapa=THREE.Texture.prototype.updateMatrix;
  THREE.Texture.prototype.updateMatrix=function(){
    const o=this.offset,r=this.repeat,c=this.center,a=this.leveAntes;
    if(a&&a[0]===o.x&&a[1]===o.y&&a[2]===r.x&&a[3]===r.y&&a[4]===this.rotation&&a[5]===c.x&&a[6]===c.y&&a[7]===this.matrix)return;
    this.leveAntes=[o.x,o.y,r.x,r.y,this.rotation,c.x,c.y,this.matrix];mapa.call(this);
  };
}

// Modo rápido: menos pontos na imagem e a sombra refeita em um quadro sim, outro não. O placar e os menus seguem nítidos.
// Só no testar.html. Liga e desliga em Pausa, Ajustes, ou com a tecla L. Fica guardado neste navegador.
const LEVE_ESCALA=.7;
const leveLigado=()=>emTeste&&expedicao&&pedraAjustes.rapido!==false;
let leveVez=false,leveAgora=0;
// Com um menu aberto a cena não é desenhada, então os personagens dele saem na imagem cheia.
function leveQuadro(){
  if(!emTeste||!expedicao)return;
  const liga=leveLigado(),k=Math.min(devicePixelRatio,1.5)*(liga&&!pmEstado.tela?LEVE_ESCALA:1);
  if(k!==leveAgora){leveAgora=k;renderer.setPixelRatio(k);}
  renderer.shadowMap.autoUpdate=!liga;
  if(liga){leveVez=!leveVez;renderer.shadowMap.needsUpdate=leveVez;}
}
function leveTroca(){pedraGuarda('rapido',!leveLigado());}
// Prepara na abertura os materiais que antes eram montados no meio da luta: cada um segurava o jogo de 0,4 a 2 segundos na primeira vez.
// Ficam vivos em leveVivos. Um material novo do jogo que travar na primeira aparição entra nesta lista.
const leveVivos=[];
function leveAquece(){
  if(!emTeste||leveVivos.length)return;
  const g=new THREE.Group(),n=4,geo=new THREE.BufferGeometry(),zero=k=>new THREE.Float32BufferAttribute(new Float32Array(n*k),k),tex=pedraBase.piso.bumpMap;
  geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,0,0,1,0,1,0],3));
  for(const [k,v] of [['normal',3],['color',3],['brilho',3],['uv',2],['skinWeight',4]])geo.setAttribute(k,zero(v));
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(n*4),4));geo.setIndex([0,1,2,0,2,3]);
  const osso=new THREE.Bone(),pele=new THREE.Skeleton([osso]);g.add(osso);
  const poe=(m,como='malha',sombra=true)=>{
    const o=como==='pele'?new THREE.SkinnedMesh(geo,m):como==='lote'?new THREE.InstancedMesh(geo,m,1):como==='linha'?new THREE.Line(geo,m):new THREE.Mesh(geo,m);
    if(como==='pele')o.bind(pele,new THREE.Matrix4());
    if(como==='lote')o.setMatrixAt(0,new THREE.Matrix4());
    o.frustumCulled=false;o.castShadow=sombra;o.receiveShadow=true;g.add(o);leveVivos.push(m);
  };
  const vidro=(m,copia)=>{const c=copia?m.clone():m;if(copia)c.onBeforeCompile=m.onBeforeCompile;c.transparent=true;return c;};
  const basico=o=>new THREE.MeshBasicMaterial(o),dupla=THREE.DoubleSide;
  // Inimigos esculpidos: inteiros, meio transparentes e na saída depois da queda.
  for(const frio of [false,true])for(const como of ['pele','malha']){
    poe(bonecoPele(.7,frio),como);poe(vidro(bonecoPele(.7,frio)),como);
  }
  for(const como of ['pele','malha'])poe(vidro(bonecoPele(.7,false),true),como);
  // Armaduras, armas, pedras, gelo e pano.
  for(const como of ['malha','lote']){
    poe(prisonFinish(.5),como);poe(vidro(prisonFinish(.5)),como);
    const pedra=()=>std(0x7a6250,{flatShading:true});poe(pedra(),como);poe(vidro(pedra()),como);
    poe(std(0x7a6250),como);
  }
  const pano=o=>new THREE.MeshLambertMaterial(o);
  for(const o of [{vertexColors:true,side:dupla},{vertexColors:true,side:dupla,map:tex},{map:tex},{}])poe(pano(o));
  poe(vidro(pano({vertexColors:true,side:dupla})));
  // Brilhos, rastros, avisos no chão e linhas.
  for(const o of [{toneMapped:false},{vertexColors:true,toneMapped:false},{vertexColors:true,toneMapped:false,side:dupla},{map:tex,toneMapped:false},{vertexColors:true,map:tex,toneMapped:false},{map:tex},{vertexColors:true},{},{fog:false}])poe(basico(o),'malha',false);
  for(const o of [{toneMapped:false},{toneMapped:false,map:tex},{toneMapped:false,vertexColors:true},{toneMapped:false,vertexColors:true,map:tex},{},{map:tex}])poe(basico({...o,transparent:true}),'malha',false);
  for(const o of [{toneMapped:false},{toneMapped:false,vertexColors:true},{map:tex},{}])poe(basico({...o,transparent:true,side:dupla}),'malha',false);
  poe(basico({transparent:true,toneMapped:false}),'pele',false);poe(basico({vertexColors:true,toneMapped:false}),'lote',false);
  for(const transparent of [false,true])poe(new THREE.LineBasicMaterial({color:0xffdb90,transparent}),'linha',false);
  g.position.copy(camTarget);g.scale.setScalar(.0001);scene.add(g);
  // Primeiro pede todos juntos e só depois usa: a placa prepara em paralelo.
  renderer.compile(scene,camera);renderer.render(scene,camera);
  scene.remove(g);geo.dispose();
}
