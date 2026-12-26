// O que a prova muda nos arquivos do jogo: [arquivo, [antes, depois, vezes], ...]. Se um trecho mudar no jogo, a montagem para e diz qual.
export const NOVOS=[['core/acabamento-base.js','core/leve.js'],['mapas/acabamento-skarn.js','inimigos/geleira-skarn.js']];
export const LIGACOES=[
  // A partida e os ajustes guardados da prova não se misturam com os do testar.html.
  ['mapas/salva-pedra.js',["(emTeste?'-teste':'')","'-prova-skarn'",2]],
  // A Geleira ainda não está ligada no jogo, só nesta cópia.
  ['mapas/continuo-base.js',['CT_LIGADOS.includes(nome)','true']],
  ['config/jornada.js',["(emTeste?'-teste':'')","'-prova-skarn'"]],
  ['core/loop.js',
    ['updFx(dt); updParticles(dt);','updFx(dt); updParticles(dt); acbTick(dt);'],
    ['+ cameraDistanceOffset;','+ cameraDistanceOffset - (spread < 7 ? .13 * ACB.perto : 0);']],
  // Preparar material e desenhar ao mesmo tempo derrubava a parte 3D do Chrome em parte das aberturas. Aqui cada quadro espera os materiais na fila,
  // e em acabamento-base.js cada material novo espera o que está sendo desenhado.
  ['core/leve.js',['    desenha.call(renderer,cena,cam);','    for(const p of renderer.info.programs)if(!vistos.has(p))p.getUniforms();\n    desenha.call(renderer,cena,cam);'],
    ['  poe(vidro(pano({vertexColors:true,side:dupla})));\n',"  poe(vidro(pano({vertexColors:true,side:dupla})));\n  for(const como of ['pele','malha'])for(const m of [acbPele(bonecoPele(.7,false)),vidro(acbPele(bonecoPele(.7,false)),true)])poe(m,como);\n"]],
  ['inimigos/esgotos-quadrupede.js',
    ['    for(const [n,l] of Object.entries(junto))',"    // Relevo e sombra dos cantos, quando o modelo traz.\n    if(malhas.every(m=>m.geometry.attributes.uv2)){\n      const rel=[],canto=[];for(const m of malhas){const {uv,uv1,uv2}=(m.geometry.index?m.geometry.toNonIndexed():m.geometry).attributes;for(let i=0;i<uv.count;i++){rel.push(uv.getX(i),uv.getY(i),uv1.getX(i),1-uv1.getY(i));canto.push(uv2.getX(i));}}\n      g.setAttribute('relevo',new THREE.Float32BufferAttribute(rel,4));g.setAttribute('canto',new THREE.Float32BufferAttribute(canto,1));\n    }\n    for(const [n,l] of Object.entries(junto))"]],
  ['inimigos/geleira-skarn.js',
    ["const b=esgBonecoGlb('skarn',gelGlbSkarn,.66),","const b=esgBonecoGlb('skarn',gelGlbSkarn,.66),_=acbPele(b.mat),"],
    ["a&&!a.bateu?1.1+1.3*k:e.phase>1?1.5:1;","a&&!a.bateu?1.1+1.3*k:e.phase>1?1.5:1;b.mat.userData.luz.value*=acbUrro(e,dt);"],
    ["gelLascas(x,z,2.4,.42);esgSom(e,'skarn-esmaga');","gelLascas(x,z,2.4,.42);acbEsmaga(x,z);esgSom(e,'skarn-esmaga');"],
    ["gelNeveSolta(a,b,16);shake(.22);","gelNeveSolta(a,b,16);acbMordida(a,b);shake(.22);"],
    ["gelLascas(...giganteFrente(e,e.face,3),3,.6);","gelLascas(...giganteFrente(e,e.face,3),3,.6);acbQuebra(e);"],
    ["skSombra(()=>{const q=Math.max(0,1-t/2.1);return {x:p.x+7*q*Math.cos(q*5),z:p.z+3.4*q*Math.sin(q*5)};},","const onde=()=>{const q=Math.max(0,1-t/2.1);return {x:p.x+7*q*Math.cos(q*5),z:p.z+3.4*q*Math.sin(q*5)};};\n    skSombra(onde,"],
    ["antes(k,dt){t+=dt;if(k>.78","antes(k,dt){t+=dt;acbChega(e,k,dt,onde);if(k>.78"],
    ["gelLascas(x,z,3,.5);esgRespinga(x,z,3);giganteOnda","gelLascas(x,z,3,.5);acbSurge(e,e.trincou&&!e.acordou);esgRespinga(x,z,3);giganteOnda"],
    ["e.trincou&&!e.acordou?'skarn-desperta'","e.trincou&&!e.acordou?ACB_RUGIDO"],
    ["    const {x,z}=root.position;\n    if(sons<1)","    const {x,z}=root.position;acbMorre(root,t,root.userData);\n    if(sons<1)"]],
  ['mapas/geleira-salas.js',
    ["for(const [x,z,ry,k] of [[-5.3,-7.2,.05,.9],[13.4,-4.6,-.15,.9]]){M.por('bandeira',x,0,z,ry,k);R.obs(x,z,.45);}","{const v=[[-5.3,-7.2,.05,.9],[13.4,-4.6,-.15,.9]];acbBandeiras(R,v.map(([x,z,ry,k])=>[x,0,z,ry,k]));for(const [x,z] of v)R.obs(x,z,.45);}acbNevoa(R);"],
    // Sem a poça de sombra comum dos inimigos: a entrada dele começa direto pela sombra sob o gelo.
    ["banner('Skarn','O Senhor do Gelo');","if(ACB.entrada)X.boss.spawnT=0;else banner('Skarn','O Senhor do Gelo');"]]
];
