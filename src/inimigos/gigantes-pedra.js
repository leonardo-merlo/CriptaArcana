// Executor e Carcereiro. Escultura, esqueleto, poses e quedas. Decisões e dano ficam em sentinelas.js.
// Medidas em unidades locais do modelo. O lado direito do personagem é -x e a frente é +z.
const GIG={ferro:0x74614F,escuro:0x433730,claro:0xA79C8C,latao:0xD9974A,carvao:0x171321,couro:0x5E4032,vinho:0x902534,
  pele:0xA67F70,pedra:0x9A7F72,pedraLuz:0xB3978A,pedraSombra:0x685350,brasa:0xFF7A18,brasaLuz:0xFFC04A};
const GIG_METAIS=[0x74614F,0x836E5A,0xD9974A];

// Altura da face frontal de um loft de oito lados, para apoiar trincas, correntes e correias.
function gigFrente(rows,x,y){
  let i=0;while(i<rows.length-2&&y>rows[i+1][1])i++;
  const a=rows[i],b=rows[i+1],k=clamp((y-a[1])/(b[1]-a[1]),0,1),m=n=>a[n]+(b[n]-a[n])*k;
  const u=Math.abs(x-m(0))/m(3);
  return m(2)+m(4)*(u<.383?.924:Math.max(0,1.307-u));
}
function gigEspelho(E,s,fn){const m=E.mark();fn();if(s<0)E.transform(m,(x,y,z)=>[-x,y,z],true);}
function gigRebites(E,cor,y,w,d,n,x=0,z=0,r=.02){
  for(let i=0;i<n;i++){const a=TAU*(i+.5)/n;E.oval(cor,x+w*Math.cos(a),y,z+d*Math.sin(a),r,r,r,5);}
}
function gigElo(E,cor,n=8){
  E.tube(cor,Array.from({length:n+1},(_,i)=>{const a=TAU*i/n,c=Math.cos(a),s=Math.sin(a);
    return [.25*c,.19*Math.sign(s)*(Math.abs(s)>.1?1:0)+.24*s,0,.095];}),5);
}
// Corrente parada, elo a elo, com giro alternado. pontos em sequência e normal apontando para fora.
function gigCorrente(E,cor,pontos,tam,normal){
  const v=pontos.map(p=>new THREE.Vector3(...p)),curva=new THREE.CatmullRomCurve3(v),n=Math.max(2,Math.round(curva.getLength()/(tam*.62)));
  const X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Vector3();
  for(let i=0;i<n;i++){
    const k=(i+.5)/n;curva.getPointAt(k,p);curva.getTangentAt(k,Y);
    Z.set(...normal(p));X.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y).normalize();
    if(i%2){const t=X.clone();X.copy(Z);Z.copy(t).negate();}
    const m=E.mark();gigElo(E,cor);
    E.transform(m,(x,y,z)=>q.copy(p).addScaledVector(X,x*tam).addScaledVector(Y,y*tam).addScaledVector(Z,z*tam).toArray());
  }
}
function gigFissura(E,pontos,r=.017,cor=GIG.brasa){E.tube(cor,pontos.map(([x,y,z],i)=>[x,y,z,i&&i<pontos.length-1?r:r*.35]),5);}
function gigPunho(E,cor,luz,k=1){
  E.loft(cor,[[0,.01,0,.085*k,.085*k],[0,-.07*k,-.005,.125*k,.11*k],[0,-.17*k,0,.12*k,.105*k],[0,-.215*k,0,.08*k,.07*k]],7);
  for(let i=0;i<4;i++){
    const x=(-.093+i*.062)*k;
    E.loft(luz,[[x,-.21*k,.075*k,.026*k,.035*k],[x,-.17*k,.1*k,.033*k,.045*k],[x,-.09*k,.105*k,.031*k,.04*k],[x,-.06*k,.09*k,.02*k,.028*k]],6);
  }
  E.tube(luz,[[.11*k,-.06*k,.03*k,.034*k],[.1*k,-.1*k,.11*k,.036*k],[.02*k,-.125*k,.155*k,.026*k]],6);
}

/* ---------- esqueleto e cinemática ---------- */
// Dois ossos: a raiz aponta para o alvo e o meio dobra na direção do polo. sinal 1 para braço, -1 para joelho.
const gigV=Array.from({length:8},()=>new THREE.Vector3()),gigM=Array.from({length:4},()=>new THREE.Matrix4()),gigQ=Array.from({length:4},()=>new THREE.Quaternion());
function gigMembro(m,alvo,polo,sinal){
  const [dir,perp,u,Y,X,Z]=gigV,{a,b}=m;
  dir.copy(alvo).sub(m.raiz.position);
  const D=clamp(dir.length(),Math.abs(a-b)+.02,(a+b)*.999);dir.normalize();
  perp.copy(polo).addScaledVector(dir,-polo.dot(dir)).normalize();
  const ca=clamp((a*a+D*D-b*b)/(2*a*D),-1,1);
  u.copy(dir).multiplyScalar(ca).addScaledVector(perp,Math.sqrt(1-ca*ca));
  Y.copy(u).negate();Z.copy(dir).multiplyScalar(D).addScaledVector(u,-a);
  Z.addScaledVector(u,-Z.dot(u));
  if(Z.lengthSq()<1e-8)Z.copy(perp).negate();
  Z.normalize().multiplyScalar(sinal);X.crossVectors(Y,Z);
  m.raiz.quaternion.setFromRotationMatrix(gigM[0].makeBasis(X,Y,Z));
  m.meio.rotation.set(-sinal*(Math.PI-Math.acos(clamp((a*a+b*b-D*D)/(2*a*b),-1,1))),0,0);
}
function gigRig(root,{ombro,braco,perna,peito,cabeca}){
  const quadril=pedraJoint(root,0,0,0),tronco=pedraJoint(quadril,0,...peito),cab=pedraJoint(tronco,0,...cabeca);
  const lado=s=>{
    const raiz=pedraJoint(tronco,s*ombro[0],ombro[1],0),meio=pedraJoint(raiz,0,-braco[0],0),mao=pedraJoint(meio,0,-braco[1],0);
    return {raiz,meio,mao,a:braco[0],b:braco[1]};
  },baixo=s=>{
    const raiz=pedraJoint(quadril,s*perna[0],0,0),meio=pedraJoint(raiz,0,-perna[1],0),pe=pedraJoint(meio,0,-perna[2],0);
    return {raiz,meio,pe,a:perna[1],b:perna[2]};
  };
  return {root,quadril,tronco,cab,bracos:[lado(-1),lado(1)],pernas:[baixo(-1),baixo(1)],sombra:[pedraJoint(tronco,-ombro[0],ombro[1],0),pedraJoint(tronco,ombro[0],ombro[1],0)],
    tM:new THREE.Matrix4(),tInv:new THREE.Matrix4(),qInv:new THREE.Matrix4()};
}
function gigCorpo(r,P){
  const [x,y,z,rx,ry,rz]=P.q;
  r.quadril.position.set(x,y,z);r.quadril.rotation.set(rx,ry,rz,'YXZ');
  r.tronco.rotation.set(...P.t,'YXZ');r.cab.rotation.set(...P.c,'YXZ');
  r.quadril.updateMatrix();r.tronco.updateMatrix();
  r.qInv.copy(r.quadril.matrix).invert();
  r.tM.multiplyMatrices(r.quadril.matrix,r.tronco.matrix);r.tInv.copy(r.tM).invert();
  const alvo=gigV[6],polo=gigV[7];
  r.pernas.forEach((m,i)=>{
    const p=i?P.g:P.f;
    alvo.set(p[0],p[1],p[2]).applyMatrix4(r.qInv);
    polo.set((i?1:-1)*.35+Math.sin(p[3])*.5,.05,1).transformDirection(r.qInv);
    gigMembro(m,alvo,polo,-1);
    // O pé obedece ao chão, não à canela.
    gigQ[0].copy(r.quadril.quaternion).multiply(m.raiz.quaternion).multiply(m.meio.quaternion).invert();
    m.pe.quaternion.setFromEuler(gigE.set(p[4]||0,p[3],0,'YXZ')).premultiply(gigQ[0]);
  });
}
const gigE=new THREE.Euler();
function gigBraco(r,i,x,y,z,px,py,pz){
  gigV[6].set(x,y,z).applyMatrix4(r.tInv);
  gigMembro(r.bracos[i],gigV[6],gigV[7].set((i?1:-1)*px,py,pz).normalize(),1);
  // A ombreira acompanha parte do braço, sem entrar no elmo.
  r.sombra[i].quaternion.identity().slerp(r.bracos[i].raiz.quaternion,.34);
}
function gigMistura(o,a,b,k){
  for(const c in a){const u=a[c],v=b[c]||u,w=o[c]||(o[c]=[]);for(let i=0;i<u.length;i++)w[i]=u[i]+(v[i]-u[i])*k;}
  return o;
}
// quadros: [segundos, pose, curva]. Curva 'golpe' acelera até o contato, sem curva suaviza as duas pontas.
function gigQuadros(o,quadros,t){
  let i=0;while(i<quadros.length-1&&t>=quadros[i+1][0])i++;
  const a=quadros[i],b=quadros[i+1];
  if(!b)return gigMistura(o,a[1],a[1],0);
  const k=clamp((t-a[0])/(b[0]-a[0]),0,1);
  return gigMistura(o,a[1],b[1],b[2]==='golpe'?k**2.4:b[2]==='solta'?1-(1-k)**2.4:k*k*(3-2*k));
}
function gigSegue(P,alvo,k){for(const c in alvo){const u=alvo[c],w=P[c]||(P[c]=u.slice());for(let i=0;i<u.length;i++)w[i]+=(u[i]-w[i])*k;}}
// Marcha pela distância percorrida: o pé fica plantado enquanto o corpo passa por cima dele.
function gigMarcha(e,m,P,dt,{passo,altura}){
  const s=e.baseScale,andou=Math.abs(e.walk-(m.walk??e.walk));m.walk=e.walk;
  m.ritmo=(m.ritmo||0)+((andou>dt*.3?1:0)-(m.ritmo||0))*(1-Math.exp(-11*dt));
  m.fase=((m.fase||0)+andou/(passo*s/.58))%1;
  if(m.ritmo<.02)return;
  const w=m.ritmo;
  for(const [i,pe] of [[0,P.f],[1,P.g]]){
    const f=(m.fase+i*.5)%1,apoio=f<.58,k=apoio?f/.58:(f-.58)/.42;
    const z=apoio?passo*(.5-k):passo*(-.5+k*k*(3-2*k));
    pe[0]+=(Math.sign(pe[0])*Math.abs(pe[0])*.72-pe[0])*w;
    pe[2]+=(z+.02-pe[2])*w;pe[1]+=apoio?0:Math.sin(k*Math.PI)*altura*w;pe[4]=(pe[4]||0)+(apoio?0:Math.sin(k*Math.PI)*.45)*w;
    if(!m.solo)m.solo=[true,true];
    if(apoio&&!m.solo[i]&&w>.5){
      const a=e.face,px=e.pos.x+(pe[0]*Math.cos(a)+z*Math.sin(a))*s,pz=e.pos.z+(z*Math.cos(a)-pe[0]*Math.sin(a))*s;
      emit(px,.12,pz,0x7d7488,4,{speed:1.2,up:.7,life:.4,size:.45,grav:0});
      pedraSom('passo-pedra',{x:px,z:pz,vol:s>1.8?1:.6,tom:s>1.8?.6:.8});if(s>1.8)shake(.035);
    }
    m.solo[i]=apoio;
  }
  const v=Math.sin(m.fase*TAU);
  P.q[0]+=-v*.045*w;P.q[1]+=(-.02+.028*Math.cos(m.fase*TAU*2))*w;P.q[4]+=v*.12*w;P.q[5]+=v*.05*w;
  P.t[1]-=v*.2*w;P.t[0]+=.07*w;
  if(P.d){P.d[2]+=v*(P.e?.16:.03)*w;if(P.e)P.e[2]-=v*.2*w;}
}
// Base comum dos dois modelos: peças por articulação, brasas e transparência diante do herói.
function gigBase(escala,rugoso){
  const root=new THREE.Group(),mat=prisonFinish(rugoso);
  const brasa=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  root.scale.setScalar(escala);
  root.addEventListener('removed',()=>{mat.dispose();brasa.dispose();root.traverse(o=>o.isInstancedMesh&&o.dispose());});
  const peca=(pai,nome,fn,x=0,y=0,z=0)=>pedraEsculpida(pai,nome,mat,fn,x,y,z,GIG_METAIS);
  const fogo=(pai,nome,fn,x=0,y=0,z=0)=>{const m=pedraEsculpida(pai,nome,brasa,fn,x,y,z);m.castShadow=false;return m;};
  return {root,mat,brasa,peca,fogo};
}
function gigEncobre(e,brasa,frente,meia){
  const cobre=players.some(({pos:p})=>e.pos.z>p.z-.5&&e.pos.z-p.z<frente&&Math.abs(e.pos.x-p.x)<meia);
  if(cobre===e.obscure)return;
  e.obscure=cobre;
  for(const m of [brasa,...e.mats.map(o=>o.m)]){m.transparent=cobre;m.opacity=cobre?.36:1;m.depthWrite=!cobre;m.needsUpdate=true;}
}

/* ---------- Executor ---------- */
const GIG_CARRASCO={
  // d é o punho direito, na ponta do cabo. m é a distância até o esquerdo. h aponta para a lâmina e l para o gume.
  repouso:{q:[0,.80,0,0,.12,0],t:[.05,-.1,0],c:[.08,.02,0],d:[-.40,1.25,.36],m:[.72],h:[.87,.47,-.12],l:[.42,-.87,-.2],f:[-.33,.1,.12,-.45,0],g:[.35,.1,-.08,.5,0]},
  ergue:{q:[0,.82,-.1,-.1,-.1,0],t:[-.24,-.12,0],c:[.2,.06,0],d:[-.07,1.92,.12],m:[.3],h:[.12,.62,-.78],l:[0,.78,.62],f:[-.34,.1,.3,-.3,0],g:[.38,.1,-.3,.6,0]},
  pesa:{q:[0,.78,-.13,-.14,-.12,0],t:[-.3,-.14,0],c:[.26,.06,0],d:[-.07,1.9,.02],m:[.28],h:[.12,.42,-.9],l:[0,.9,.42],f:[-.34,.12,.34,-.3,0],g:[.38,.1,-.32,.6,0]},
  bate:{q:[0,.60,.2,.38,0,0],t:[.5,.03,0],c:[-.28,0,0],d:[-.05,.60,.72],m:[.42],h:[.03,-.16,.98],l:[0,-.98,-.16],f:[-.36,.1,.5,-.25,0],g:[.4,.1,-.36,.55,0]},
  preso:{q:[0,.64,.02,.24,.08,0],t:[.42,.06,0],c:[-.2,0,0],d:[-.05,.68,.62],m:[.44],h:[.03,-.23,.97],l:[0,-.97,-.23],f:[-.36,.1,.5,-.25,0],g:[.4,.1,-.36,.55,0]},
  arranca:{q:[0,.72,-.12,-.02,.2,0],t:[.05,.18,0],c:[.05,-.1,0],d:[-.22,1.02,.42],m:[.5],h:[.3,.35,.88],l:[.1,-.9,.35],f:[-.36,.1,.34,-.35,0],g:[.4,.1,-.24,.55,0]},
  recolhe:{q:[0,.70,0,.12,-.55,0],t:[.1,-.62,0],c:[.05,.9,0],d:[-.3,1.12,-.02],m:[.42],h:[-.78,.12,-.62],l:[-.62,.05,.78],f:[-.4,.1,-.06,-.7,0],g:[.36,.1,.26,.15,0]},
  ceifaMeio:{q:[0,.64,.1,.2,0,0],t:[.24,0,0],c:[-.1,0,0],d:[-.04,.92,.66],m:[.42],h:[.02,-.06,1],l:[1,.05,0],f:[-.4,.1,-.02,-.6,0],g:[.4,.1,.26,.2,0]},
  ceifaFim:{q:[0,.68,.04,.12,.5,0],t:[.14,.7,0],c:[0,-.75,0],d:[.12,1.0,.46],m:[.4],h:[.93,.03,.1],l:[-.1,.05,-1],f:[-.4,.1,-.12,-.5,0],g:[.4,.1,.28,.3,0]},
  ajoelha:{q:[0,.46,-.05,.12,.05,0],t:[.42,.04,.05],c:[.4,0,.1],d:[-.14,.62,.56],m:[.4],h:[.1,-.42,.9],l:[.9,0,-.1],f:[-.3,.1,-.42,-.15,.95],g:[.36,.1,.2,.3,0]},
  deita:{q:[.06,.27,-.12,1.32,.25,.1],t:[.12,.1,.12],c:[-.2,.7,.2],d:[-.62,.12,.95],e:[.55,.1,1.02],m:[.4],h:[.55,-.03,.83],l:[.83,0,-.55],f:[-.3,.12,-.86,-.2,1.3],g:[.42,.12,-.66,.5,1.25]}
};
const GIG_CARRASCO_GOLPES={
  // aviso: quadros em fração da preparação. depois: segundos desde o contato.
  esmagar:P=>({aviso:[[0,P.repouso],[.5,P.ergue],[.86,P.pesa],[1,P.bate,'golpe']],depois:[[0,P.bate],[.12,P.bate],[.42,P.preso],[.55,P.bate],[.78,P.preso],[1.05,P.arranca,'solta'],[1.4,P.repouso]]}),
  racha:P=>({aviso:[[0,P.repouso],[.42,P.ergue],[.88,P.pesa],[1,P.bate,'golpe']],depois:[[0,P.bate],[.3,P.bate],[.6,P.preso],[.75,P.bate],[1,P.preso],[1.25,P.arranca,'solta'],[1.6,P.repouso]]}),
  ceifa:P=>({aviso:[[0,P.repouso],[.55,P.recolhe],[.86,P.recolhe],[1,P.ceifaMeio,'golpe']],depois:[[0,P.ceifaMeio],[.13,P.ceifaFim,'solta'],[.55,P.ceifaFim],[1.05,P.repouso]]})
};
PEDRA_ATORES.carrasco=()=>{
  const {root,brasa,peca,fogo}=gigBase(1.75,.62),C=GIG,capuz=0x3B3036,capuzLuz=0x594A4C,saia=0x7A6350,trapo=0xA84830,placa=0x8A6647,luva=0x6A4938;
  const r=gigRig(root,{ombro:[.47,.47],braco:[.4,.42],perna:[.2,.37,.35],peito:[.1,0],cabeca:[.58,.06]});
  peca(r.quadril,'exe-quadril',E=>{
    E.loft(C.escuro,[[0,-.2,0,.27,.23],[0,0,0,.35,.28],[0,.16,0,.33,.26]]);
    // Saia em placas de couro, mais curta na frente.
    for(let i=0;i<9;i++){
      const a=TAU*i/9+.35,m=E.mark(),frente=Math.cos(a)>.3,l=frente?-.36:-.47,k=i%2?1:.92;
      E.pleat(i%2?saia:0x655140,0,0,0,[[-.11,.02],[.11,.02],[.155*k,l*.8],[.05,l],[-.03,l*.88],[-.145*k,l*.95]],.025);
      if(frente)E.panel(C.latao,0,0,.052,[[-.15*k,l*.95+.05],[-.145*k,l*.95],[-.03,l*.88],[.05,l],[.155*k,l*.8],[.155*k,l*.8+.045],[.05,l+.055],[-.03,l*.88+.055]],.012);
      E.transform(m,(x,y,z)=>{const d=z+.27-y*.3,s=Math.sin(a),c=Math.cos(a);return [x*c+d*s*1.18,y,d*c-x*s];});
    }
    E.band(C.couro,-.01,.385,.315,.15);E.band(0x7A5240,.012,.394,.324,.025);E.band(0x7A5240,.102,.394,.324,.025);
    E.clasp(0,.065,.3,.115,.092,C.latao,C.carvao);E.panel(C.latao,0,.065,.33,[[-.02,-.06],[.02,-.06],[.02,.06],[-.02,.06]],.014);
    for(const s of [-1,1]){E.loft(C.couro,[[s*.27,-.1,.2,.085,.075],[s*.27,.05,.2,.09,.08]],6);E.loft(0x7A5240,[[s*.27,.02,.2,.1,.09],[s*.27,.075,.2,.08,.07]],6);E.oval(C.latao,s*.29,.01,.285,.02,.022,.014,5);}
  });
  const tabardo=pedraJoint(r.quadril,0,-.02,.33);
  peca(tabardo,'exe-tabardo',E=>{
    E.panel(C.latao,0,0,0,[[-.12,.02],[.12,.02],[.15,-.42],[0,-.56],[-.15,-.42]],.02);
    E.pleat(trapo,0,0,.02,[[-.092,.02],[.092,.02],[.118,-.405],[0,-.51],[-.118,-.405]],.018);
    E.keyhole(0,-.27,.066,.62,C.latao);
  });
  const nucleo=[[0,-.06,0,.30,.235],[0,.14,0,.36,.27],[0,.38,.01,.49,.32],[0,.52,0,.42,.28],[0,.62,-.02,.2,.18]];
  peca(r.tronco,'exe-tronco',E=>{
    const p=C.pele,luz=0xAD9490;
    E.loft(p,nucleo);
    for(const s of [-1,1]){
      E.oval(luz,s*.19,.37,.225,.2,.135,.13,7);
      E.oval(p,s*.33,.24,.03,.13,.22,.2,6);
      E.oval(p,s*.2,.56,-.03,.2,.11,.17,6);
      E.oval(0x8A736F,s*.22,.3,-.2,.21,.22,.13,6);
      for(let j=0;j<3;j++)E.oval(luz,s*.085,.02+j*.095,.235+.018*j,.08,.052,.065,6);
    }
    // Correias cruzadas nas costas e no peito, unidas por uma argola.
    for(const s of [-1,1])for(const f of [1,-1]){
      const m=E.mark(),pts=[[-.4,.55],[-.24,.42],[-.06,.27],[.12,.12],[.3,.0]].map(([x,y])=>[s*x,y,gigFrente(nucleo,x,y)*1+(f>0&&y>.2?.09:.035),.05]);
      E.tube(C.couro,pts,4,.42);
      if(f<0)E.transform(m,(x,y,z)=>[x,y,-z],true);
    }
    E.oval(C.latao,0,.23,.36,.07,.07,.03,8);E.oval(C.carvao,0,.23,.375,.035,.035,.025,8);
    E.loft(capuz,[[0,.47,.01,.36,.31],[0,.58,.01,.3,.27],[0,.67,.01,.2,.19]]);
    for(let i=0;i<8;i++){const a=TAU*(i+.5)/8;E.oval(capuzLuz,.33*Math.cos(a),.485,.01+.28*Math.sin(a),.1,.055,.08,5);}
  });
  peca(r.cab,'exe-capuz',E=>{
    // Vinco central alto na frente e ponta caída para trás.
    const R=[[0,-.13,.01,.235,.235],[0,.02,.03,.225,.245],[0,.17,.015,.185,.21],[0,.33,-.03,.115,.135],[0,.48,-.09,.05,.06],[0,.57,-.15,.012,.014]];
    E.loft(capuz,R);
    E.loft(capuzLuz,[[0,-.18,.05,.255,.22],[0,-.12,.02,.25,.25],[0,-.08,.02,.235,.24]]);
    E.tube(capuzLuz,[[0,.17,.205,.02],[0,.33,.1,.024],[0,.48,-.035,.02],[0,.57,-.135,.008]],5);
    for(const s of [-1,1])E.tube(capuzLuz,[[s*.215,-.1,.1,.018],[s*.19,.1,.13,.024],[s*.1,.24,.14,.02]],5);
    for(const s of [-1,0,1])E.tube(0x08060a,[[s*.072,-.06,.247,.03],[s*.068,.05,.262,.036],[s*.058,.155,.222,.026]],5,.6);
  });
  fogo(r.cab,'exe-fendas',E=>{
    for(const s of [-1,0,1])E.tube(s?C.brasa:0xFF9526,[[s*.072,-.045,.262,.012],[s*.068,.05,.28,.021],[s*.058,.14,.236,.011]],5,.6);
  });
  r.sombra.forEach((g,i)=>peca(g,'exe-ombreira'+i,E=>gigEspelho(E,i?1:-1,()=>{
    // Placa larga por cima e aba curta: o braço nu continua à vista.
    E.loft(placa,[[.02,.0,0,.215,.24],[-.01,.1,0,.195,.225],[-.07,.17,0,.12,.15]]);
    E.band(C.latao,-.02,.228,.253,.045,.022,0);
    E.loft(0x6E503A,[[.075,-.09,0,.175,.2],[.05,.0,0,.2,.225]]);
    E.band(C.latao,-.112,.187,.212,.036,.077,0);
    E.tube(C.latao,[[.0,.05,.23,.018],[-.02,.13,.15,.022],[-.03,.165,0,.024],[-.02,.13,-.15,.022],[.0,.05,-.23,.018]],5);
    gigRebites(E,C.latao,.045,.21,.235,8,.015,0,.026);
  })));
  r.bracos.forEach((m,i)=>{
    peca(m.raiz,'exe-braco',E=>{
      const p=C.pele,luz=0xAD9490;
      E.oval(luz,.01,-.07,0,.185,.19,.185,7);
      E.loft(p,[[0,-.4,0,.115,.115],[0,-.2,0,.155,.155],[0,0,0,.14,.14]],7);
      E.oval(luz,0,-.24,.08,.135,.155,.12,6);E.oval(p,.01,-.23,-.075,.14,.17,.115,6);
    });
    peca(m.meio,'exe-antebraco',E=>{
      E.oval(C.pele,0,-.02,0,.125,.12,.125,7);
      E.oval(0xAD9490,0,-.09,.02,.14,.11,.14,6);
      E.loft(C.couro,[[0,-.37,0,.11,.11],[0,-.24,0,.145,.145],[0,-.12,0,.165,.165]]);
      E.loft(placa,[[0,-.33,.03,.115,.12],[0,-.23,.035,.14,.148],[0,-.15,.03,.152,.155]],6);
      for(const [y,w] of [[-.385,.125],[-.14,.178]])E.band(C.latao,y,w,w,.042);
      gigRebites(E,C.latao,-.2,.165,.165,6,0,.01,.02);
    });
    peca(m.mao,'exe-mao',E=>{
      E.loft(luva,[[0,-.105,-.02,.075,.085],[0,-.05,-.02,.1,.1],[0,.06,-.02,.1,.1],[0,.105,-.02,.07,.08]],7);
      for(let j=0;j<4;j++)E.oval(0x6B4B3C,0,-.078+j*.052,.075,.082,.029,.05,6);
      E.tube(0x6B4B3C,[[-.09,.05,-.02,.034],[-.1,.075,.05,.034],[-.04,.09,.1,.026]],6);
    });
  });
  r.pernas.forEach(m=>{
    peca(m.raiz,'exe-coxa',E=>{
      E.loft(0x4A3E3C,[[0,-.38,0,.125,.13],[0,-.18,.01,.185,.19],[0,.05,0,.17,.18]]);
      E.loft(0x5C4C46,[[0,-.3,.05,.12,.13],[0,-.17,.06,.15,.155],[0,-.05,.04,.13,.14]],6);
    });
    peca(m.meio,'exe-canela',E=>{
      E.loft(placa,[[0,-.1,.09,.1,.06],[0,0,.13,.125,.075],[0,.1,.08,.08,.05]],6);
      E.loft(C.couro,[[0,-.36,0,.135,.14],[0,-.22,0,.15,.155],[0,-.06,0,.18,.18]]);
      E.loft(0x7A5240,[[0,-.12,0,.2,.2],[0,-.02,0,.215,.215]]);
      E.band(C.latao,-.145,.205,.205,.035);E.band(C.latao,-.31,.155,.16,.04);
      gigRebites(E,C.latao,-.065,.213,.213,7,0,0,.02);
    });
    peca(m.pe,'exe-pe',E=>{
      E.loft(0x34251F,[[0,-.1,.075,.15,.235],[0,-.06,.075,.15,.235]]);
      E.loft(C.couro,[[0,-.06,.07,.14,.22],[0,.0,.05,.13,.19],[0,.08,0,.125,.13]]);
      E.loft(0x7A5240,[[0,-.05,.21,.125,.095],[0,.0,.19,.09,.08]],6);E.band(C.latao,-.0,.132,.165,.03,0,.03);
    });
  });
  const machado=pedraJoint(root,0,1.3,.3);
  peca(machado,'exe-machado',E=>{
    const aco=0xA79C8C,x0=.05,meio=.31;
    E.tube(0x6B4631,[[0,-.2,0,.036],[0,.5,0,.036],[0,1.44,0,.04]],7);
    for(const y of [-.12,-.04,.04,.3,.38,.46,.54])E.oval(C.couro,0,y,0,.052,.035,.052,6);
    E.oval(C.latao,0,-.21,0,.062,.055,.062,6);
    for(const y of [.86,1.37])E.loft(C.latao,[[0,y,0,.066,.07],[0,y+.09,0,.066,.07]],8);
    // Fechadura vazada: cada metade da lâmina guarda metade do contorno.
    const furo=[[0,.99],[.055,.99],[.036,1.12],[.08,1.17],[.074,1.24],[0,1.285]];
    const esq=[[x0,.88],[meio,.80],...furo.map(([x,y])=>[meio-x,y]),[meio,1.52],[x0,1.44]];
    const dir=[[meio,.80],[.56,.72],[.56,1.62],[meio,1.52],...furo.slice().reverse().map(([x,y])=>[meio+x,y])];
    E.panel(aco,0,0,-.05,esq,.1);E.panel(aco,0,0,-.05,dir,.1);
    for(const z of [-.056,.056])for(const s of [-1,1])E.tube(C.latao,furo.map(([x,y])=>[meio+s*x*1.12,y,z,.017]),5);
    // Gume: a espessura some na borda, com dois dentes de uso.
    const m=E.mark();
    E.panel(0xD8D4CC,0,0,-.05,[[.56,.72],[.68,.67],[.685,.93],[.655,.96],[.69,1.0],[.695,1.34],[.665,1.38],[.69,1.42],[.68,1.70],[.56,1.62]],.1);
    E.transform(m,(x,y,z)=>[x,y,z*clamp((.7-x)/.14,.06,1)]);
    // Contrapeso atrás do cabo.
    E.panel(aco,0,0,-.05,[[-.05,.96],[-.17,.92],[-.2,1.1],[-.17,1.38],[-.05,1.34]],.1);
    E.panel(C.latao,0,0,-.058,[[x0,.88],[x0+.05,.866],[x0+.05,1.455],[x0,1.44]],.116);
    for(const y of [.95,1.36])for(const z of [-.06,.06])E.oval(C.latao,x0+.08,y,z,.024,.024,.018,6);
  });
  const P=GIG_CARRASCO,golpes={};for(const n in GIG_CARRASCO_GOLPES)golpes[n]=GIG_CARRASCO_GOLPES[n](P);
  const alvo={},pose=gigMistura({},P.repouso,P.repouso,0),memo={},H=new THREE.Vector3(),L=new THREE.Vector3(),Z=new THREE.Vector3(),mao=new THREE.Vector3();
  function monta(p,solto=0){
    gigCorpo(r,p);
    H.set(...p.h).normalize();L.set(...p.l);L.addScaledVector(H,-L.dot(H)).normalize();Z.crossVectors(L,H);
    machado.quaternion.setFromRotationMatrix(gigM[1].makeBasis(L,H,Z));
    // O cabo se ajusta ao alcance real dos braços, então as duas mãos nunca se soltam dele.
    const alcance=.815,ombro=gigV[5];
    mao.set(...p.d);
    if(!solto)for(let v=0;v<3;v++)for(const i of [0,1]){
      ombro.copy(r.bracos[i].raiz.position).applyMatrix4(r.tM);
      const ponto=Z.copy(mao).addScaledVector(H,i?p.m[0]:0).sub(ombro),d=ponto.length();
      if(d>alcance)mao.addScaledVector(ponto,-(d-alcance)/d);
    }
    machado.position.copy(mao);
    const e2=p.e&&solto?p.e:[mao.x+H.x*p.m[0],mao.y+H.y*p.m[0],mao.z+H.z*p.m[0]];
    gigBraco(r,0,...(solto&&p.dm?p.dm:mao.toArray()),.75,-.55,.35);gigBraco(r,1,...e2,.75,-.55,.35);
    r.bracos.forEach((m,i)=>{
      gigQ[1].copy(r.quadril.quaternion).multiply(r.tronco.quaternion).multiply(m.raiz.quaternion).multiply(m.meio.quaternion).invert();
      // Dedos fecham do lado oposto ao antebraço.
      gigV[0].set(0,-1,0).applyQuaternion(gigQ[2].copy(gigQ[1]).invert());gigV[0].addScaledVector(H,-gigV[0].dot(H)).normalize();
      gigV[1].crossVectors(H,gigV[0]);
      m.mao.quaternion.setFromRotationMatrix(gigM[2].makeBasis(gigV[1],H,gigV[0])).premultiply(gigQ[1]);
    });
  }
  root.userData.gait=null;
  root.userData.orderPose=(e,dt)=>{
    e.pos.y=0;
    const a=e.acao,g=a&&golpes[a.nome];
    if(!g)gigMistura(alvo,P.repouso,P.repouso,0);
    else if(!a.bateu)gigQuadros(alvo,g.aviso,a.t/a.etapa.aviso);
    else gigQuadros(alvo,g.depois,a.pos);
    if(!g){const v=Math.sin(S.clock*1.9+e.wob);alvo.t[0]+=.025*v;alvo.q[1]+=.008*v;alvo.d[1]+=.012*v;}
    gigMarcha(e,memo,alvo,dt,{passo:.6,altura:.13});
    gigSegue(pose,alvo,1-Math.exp(-(g?a.bateu?26:a.t/a.etapa.aviso>.85?48:16:13)*dt));
    e.recoil=Math.max(0,(e.recoil||0)-dt);
    const dor=THREE.MathUtils.smoothstep(e.recoil,0,.3)*(g?.35:1);
    const t0=pose.t[0],c0=pose.c[0];pose.t[0]-=.3*dor;pose.c[0]+=.25*dor;
    monta(pose);pose.t[0]=t0;pose.c[0]=c0;
    tabardo.rotation.x=-pose.q[3]-.1*Math.abs(Math.sin((memo.fase||0)*TAU))*(memo.ritmo||0);
    brasa.color.setScalar(g&&!a.bateu?1.25:.92+.1*Math.sin(S.clock*5+e.wob));
    gigEncobre(e,brasa,2.6,1);
  };
  // Machado assenta, joelho cede, o torso acompanha o peso e a mão se abre.
  root.userData.quedaDur=1.75;
  root.userData.queda=(e,t,q)=>{
    if(!q.gig){
      q.gig=gigMistura({},pose,pose,0);root.position.y=0;
      q.fim=gigMistura({},P.deita,P.deita,0);
      if(q.lado<0)for(const c of ['q','t','c'])for(const i of c==='q'?[0,4,5]:[1,2])q.fim[c][i]*=-1;
    }
    const S1=THREE.MathUtils.smoothstep,k1=S1(t,0,.42),k2=S1(t,.72,1.32)**1.5,arma=S1(t,.05,.4)**2;
    gigMistura(alvo,q.gig,P.ajoelha,k1);
    for(const c of ['d','h','l','m'])for(let i=0;i<alvo[c].length;i++)alvo[c][i]=q.gig[c][i]+(P.ajoelha[c][i]-q.gig[c][i])*arma;
    alvo.t[0]+=.1*Math.sin(clamp((t-.4)/.3,0,1)*Math.PI);
    if(t>.72){
      q.meio??=gigMistura({},alvo,alvo,0);
      gigMistura(alvo,q.meio,q.fim,k2);
      for(const c of ['h','l','d','m'])alvo[c]=q.meio[c].slice();
      // Parado no chão, o machado inclina até apoiar a lâmina deitada.
      const k=S1(t,.8,1.15);alvo.d=[.0+.05*k,.62-.52*k,.56+.1*k];alvo.h=[.1+.2*k,-.42*(1-k)+.02*k,.9];
      const solta=S1(t,.85,1.4);
      alvo.dm=[0,1,2].map(i=>alvo.d[i]+(q.fim.d[i]-alvo.d[i])*solta);
      alvo.e=[0,1,2].map(i=>alvo.d[i]+alvo.h[i]*.4*(1-solta)+(q.fim.e[i]-alvo.d[i])*solta);
    }
    monta(alvo,t>.72?1:0);
    tabardo.rotation.x=-alvo.q[3]*(1-k2)-.05*k2;
    brasa.color.setScalar(Math.max(.06,1-t/1.2));
    for(const [n,em,f] of [['metal',.4,()=>{pedraSom('queda-metal',{x:e.pos.x,z:e.pos.z,tom:.8});shake(.12);}],['joelho',.46,()=>pedraSom('queda-corpo',{x:e.pos.x,z:e.pos.z,vol:.7})],
      ['corpo',1.24,()=>{pedraSom('queda-pesada',{x:e.pos.x,z:e.pos.z});shake(.2);emit(e.pos.x+Math.sin(e.face)*1,.15,e.pos.z+Math.cos(e.face)*1,0x8a8092,16,{speed:3,up:1,life:.6,size:.7,spread:1.6,grav:0});}]])
      if(t>=em&&!q[n]){q[n]=true;f();}
  };
  monta(pose);
  return root;
};

/* ---------- Carcereiro ---------- */
const GIG_CARCEREIRO={
  I:{q:[0,.79,0,0,.1,0],t:[.05,-.16,0],c:[-.22,.06,0],d:[-.90,1.55,.30],e:[.84,1.05,.58],f:[-.42,.1,.16,-.45,0],g:[.44,.1,-.12,.5,0]},
  II:{q:[0,.79,0,0,-.05,0],t:[-.04,.12,.05],c:[-.16,-.08,0],d:[-.70,2.02,.32],e:[.98,1.05,.42],f:[-.42,.1,.12,-.45,0],g:[.44,.1,-.1,.5,0]},
  III:{q:[0,.76,0,.06,0,0],t:[.1,0,0],c:[-.34,0,0],d:[-.92,.82,.36],e:[.92,.82,.36],f:[-.46,.1,.12,-.5,0],g:[.46,.1,-.06,.5,0]},
  // Corrente
  gira:{q:[0,.77,-.05,-.04,-.1,0],t:[-.1,-.35,0],c:[.12,.4,0],d:[-.62,2.05,.05],e:[.78,.95,.62],f:[-.44,.1,.2,-.45,0],g:[.46,.1,-.2,.6,0]},
  armaD:{q:[0,.72,-.05,.04,-.45,0],t:[-.02,-.75,0],c:[.1,1.0,0],d:[-1.16,1.45,-.35],e:[.5,1.1,.72],f:[-.46,.1,-.06,-.7,0],g:[.44,.1,.2,.2,0]},
  soltaD:{q:[0,.68,.08,.14,.4,0],t:[.2,.62,0],c:[.02,-.8,0],d:[-.05,1.12,1.02],e:[1.05,1.15,-.1],f:[-.46,.1,-.12,-.6,0],g:[.46,.1,.26,.3,0]},
  armaE:{q:[0,.72,-.05,.04,.45,0],t:[.02,.68,0],c:[.08,-.9,0],d:[.35,1.42,.78],e:[1.02,1.2,-.2],f:[-.46,.1,.18,-.2,0],g:[.44,.1,-.1,.7,0]},
  soltaE:{q:[0,.68,.08,.14,-.4,0],t:[.2,-.62,0],c:[.02,.8,0],d:[-1.25,1.0,.32],e:[.6,1.1,.7],f:[-.46,.1,.2,-.3,0],g:[.46,.1,-.14,.6,0]},
  costas:{q:[0,.78,-.14,-.16,-.12,0],t:[-.3,-.2,0],c:[.36,.2,0],d:[-.52,2.12,-.28],e:[.72,1.2,.75],f:[-.44,.1,.32,-.3,0],g:[.46,.1,-.32,.6,0]},
  martelo:{q:[0,.62,.2,.32,.1,0],t:[.5,.16,0],c:[-.4,-.1,0],d:[-.25,.78,1.1],e:[.85,.95,.1],f:[-.44,.1,.46,-.25,0],g:[.5,.1,-.4,.6,0]},
  puxa:{q:[0,.72,-.12,-.05,-.25,0],t:[-.05,-.3,0],c:[.05,.3,0],d:[-.55,1.05,.5],e:[-.1,1.0,.74],f:[-.44,.1,.36,-.3,0],g:[.5,.1,-.3,.6,0]},
  // Chaves e investida
  chama:{q:[0,.82,-.02,-.05,-.04,0],t:[-.16,.06,.05],c:[-.18,-.05,0],d:[-.46,2.26,.2],e:[1.12,1.5,.25],f:[-.44,.1,.12,-.45,0],g:[.46,.1,-.12,.5,0]},
  leque:{q:[0,.58,.16,.32,.05,0],t:[.52,.12,0],c:[-.36,-.1,0],d:[-.22,.42,1.02],e:[.98,.95,.2],f:[-.46,.1,.42,-.3,0],g:[.5,.1,-.36,.6,0]},
  agacha:{q:[0,.52,-.1,.34,.3,0],t:[.42,.25,0],c:[-.6,-.5,0],d:[-.62,.62,-.35],e:[.55,.28,.92],f:[-.42,.1,-.38,-.2,.35],g:[.46,.1,.36,.2,0]},
  corre:{q:[0,.66,.12,.42,.35,0],t:[.3,.4,0],c:[-.55,-.65,0],d:[-.7,.95,-.55],e:[.55,1.1,.8],f:[-.4,.1,-.3,-.2,.3],g:[.42,.1,.4,.1,0]},
  freia:{q:[0,.60,-.2,-.22,0,0],t:[-.12,0,0],c:[.3,0,0],d:[-1.05,1.0,.5],e:[1.05,1.0,.5],f:[-.42,.1,.52,-.25,-.2],g:[.44,.1,.36,.3,-.2]},
  // Punhos
  alto:{q:[0,.82,-.1,-.12,0,0],t:[-.32,0,0],c:[.1,0,0],d:[-.34,2.25,.1],e:[.34,2.25,.1],f:[-.48,.1,.2,-.4,0],g:[.48,.1,.0,.4,0]},
  chao:{q:[0,.50,.02,.46,0,0],t:[.62,0,0],c:[-.75,0,0],d:[-.44,.19,.92],e:[.44,.19,.92],f:[-.52,.1,-.1,-.5,.2],g:[.52,.1,-.16,.5,.2]},
  chaoPuxa:{q:[0,.55,.0,.4,0,0],t:[.5,0,0],c:[-.6,0,0],d:[-.48,.5,.92],e:[.48,.5,.92],f:[-.52,.1,-.1,-.5,.2],g:[.52,.1,-.16,.5,.2]},
  socoArma:{q:[0,.72,-.06,.04,-.4,0],t:[-.02,-.62,0],c:[.05,.9,0],d:[-1.0,1.35,-.4],e:[.42,1.15,.85],f:[-.46,.1,-.14,-.7,0],g:[.46,.1,.26,.2,0]},
  socoBate:{q:[0,.60,.16,.24,.38,0],t:[.34,.5,0],c:[-.4,-.75,0],d:[-.2,.5,1.26],e:[1.02,1.25,-.05],f:[-.48,.1,-.2,-.5,.2],g:[.48,.1,.36,.2,0]},
  cansa:{q:[0,.46,-.08,.2,.12,0],t:[.5,.06,.06],c:[.42,.1,.08],d:[-.55,.2,.76],e:[.46,.62,.42],f:[-.42,.1,-.44,-.2,.9],g:[.46,.1,.28,.3,0]},
  encolhe:{q:[0,.62,-.02,.3,0,0],t:[.6,0,0],c:[.4,0,0],d:[-.2,1.05,.62],e:[.2,1.05,.62],f:[-.46,.1,.1,-.4,0],g:[.46,.1,-.06,.4,0]},
  rugido:{q:[0,.80,-.02,-.1,0,0],t:[-.36,0,0],c:[-.42,0,0],d:[-1.22,1.35,.3],e:[1.22,1.35,.3],f:[-.54,.1,.1,-.5,0],g:[.54,.1,-.04,.5,0]},
  salta:{q:[0,.86,0,.1,0,0],t:[-.2,0,0],c:[-.05,0,0],d:[-.5,2.2,.1],e:[.5,2.2,.1],f:[-.34,.34,-.3,-.3,.9],g:[.34,.42,-.16,.3,.7]},
  // Derrota
  ajoelha:{q:[0,.42,-.02,.02,0,0],t:[.12,0,.04],c:[.34,.05,.08],d:[-.86,.42,.28],e:[.86,.42,.28],f:[-.32,.1,-.5,-.15,1.1],g:[.32,.1,-.5,.15,1.1]},
  deita:{q:[.04,.27,-.2,1.3,.16,.08],t:[.14,.06,.08],c:[-.3,.75,.15],d:[-.95,.16,.95],e:[.62,.16,1.12],f:[-.34,.13,-.94,-.2,1.35],g:[.42,.13,-.8,.45,1.3]}
};
const gigCarcereiroGolpes=()=>{
  const P=GIG_CARCEREIRO,q=(aviso,depois)=>({aviso,depois});
  const varre=(d,base)=>d>0?q([[0,base],[.42,P.gira],[.84,P.armaD],[1,P.soltaD,'golpe']],[[0,P.soltaD],[.34,P.soltaD],[1,base]])
    :q([[0,base],[.42,P.gira],[.84,P.armaE],[1,P.soltaE,'golpe']],[[0,P.soltaE],[.34,P.soltaE],[1,base]]);
  const ondas=[[0,P.chao],[.2,P.chao],[.42,P.chaoPuxa],[.65,P.chao,'golpe'],[.86,P.chao],[1.08,P.chaoPuxa],[1.3,P.chao,'golpe'],[1.8,P.chao],[2.4,P.III]];
  return {
    varredura:(a,b)=>varre(a.lado,b),
    vaivem:(a,b)=>varre(a.i%2?-a.lado:a.lado,a.i?(a.lado>0?P.soltaD:P.soltaE):b),
    martelo:(a,b)=>q([[0,b],[.45,P.gira],[.82,P.costas],[1,P.martelo,'golpe']],[[0,P.martelo],[.5,P.martelo],[.85,P.puxa],[1.0,P.martelo],[1.3,P.puxa,'solta'],[1.7,b]]),
    reves:(a,b)=>varre(a.lado,b),
    leque:(a,b)=>q([[0,b],[.5,P.chama],[.84,P.costas],[1,P.leque,'golpe']],[[0,P.leque],[.5,P.leque],[1.1,b]]),
    chamada:(a,b)=>q([[0,b],[.3,P.chama],[1,P.chama]],[[0,P.chama],[.35,P.chama],[.8,b]]),
    investida:(a,b)=>a.correndo?q([],[[0,P.corre]]):a.bateu?q([],[[0,P.freia],[.45,P.freia],[1,b]]):q([[0,b],[.45,P.agacha],[1,P.agacha]]),
    ondas:(a,b)=>q([[0,b],[.62,P.alto],[.88,P.alto],[1,P.chao,'golpe']],ondas),
    soco:(a,b)=>a.i%2?q([[0,GIG_ESP.socoBate],[.72,GIG_ESP.socoArma],[1,P.socoBate,'golpe']],[[0,P.socoBate],[.3,P.socoBate],[1,b]])
      :q([[0,b],[.7,P.socoArma],[.84,P.socoArma],[1,GIG_ESP.socoBate,'golpe']],[[0,GIG_ESP.socoBate],[.3,GIG_ESP.socoBate],[1,b]]),
    salto:(a,b)=>q([[0,b],[.34,P.agacha],[.42,P.agacha],[.56,P.salta,'solta'],[.88,P.salta],[1,P.chao,'golpe']],ondas),
    cansaco:(a,b)=>q([[0,b],[.12,P.cansa],[.86,P.cansa],[1,b]],[[0,b]]),
    celas:()=>q([[0,P.I],[.35,P.encolhe],[.5,P.encolhe],[.72,P.chama,'solta'],[1,P.chama]],[[0,P.chama],[.3,P.chama],[.7,P.II]]),
    ruptura:()=>q([[0,P.II],[.45,P.encolhe],[.92,P.encolhe],[1,P.rugido,'solta']],[[0,P.rugido],[.95,P.rugido],[1.4,P.III]])
  };
};
// Mesma pose com o outro braço, para alternar os socos.
const gigInverte=p=>{
  const v=([x,...r])=>[-x,...r],a=([x,y,z])=>[x,-y,-z],pe=([x,y,z,g,i])=>[-x,y,z,-g,i];
  return {q:[-p.q[0],p.q[1],p.q[2],p.q[3],-p.q[4],-p.q[5]],t:a(p.t),c:a(p.c),d:v(p.e),e:v(p.d),f:pe(p.g),g:pe(p.f)};
};
const GIG_ESP={socoArma:gigInverte(GIG_CARCEREIRO.socoArma),socoBate:gigInverte(GIG_CARCEREIRO.socoBate)};

const GIG_COURACA=[[0,-.06,0,.36,.29],[0,.14,0,.45,.36],[0,.235,0,.51,.40],[0,.24,.015,.575,.445],[0,.39,.015,.62,.48],[0,.54,.0,.54,.41],[0,.66,0,.31,.26]];
// Trincas da couraça e da rocha, em pontos sobre a face frontal.
const GIG_TRINCAS=[[[.02,.30],[.10,.37],[.09,.44],[.19,.50]],[[.02,.30],[-.09,.35],[-.14,.45],[-.27,.47]],[[.02,.30],[.12,.24],[.24,.27],[.34,.2]],
  [[.02,.30],[-.04,.2],[.03,.11],[-.02,.02]],[[.02,.30],[-.13,.25],[-.2,.15],[-.32,.13]],[[.12,.24],[.15,.13],[.22,.08]],[[-.14,.45],[-.09,.53],[-.12,.58]]];
function gigElmo(E){
  const C=GIG;
  E.loft(0x120c14,[[0,-.06,0,.19,.19],[0,.3,0,.15,.15]]);
  E.loft(C.escuro,[[0,-.16,0,.24,.24],[0,-.05,0,.275,.275]]);
  E.band(C.latao,-.06,.285,.285,.04);E.loft(C.ferro,[[0,-.02,0,.275,.275],[0,.03,0,.262,.262]]);
  for(let i=0;i<12;i++){const a=TAU*(i+.5)/12,c=Math.cos(a),s=Math.sin(a);
    E.tube(i%2?C.claro:C.ferro,[[.255*c,-.0,.255*s,.026],[.235*c,.14,.235*s,.024],[.205*c,.31,.205*s,.024]],4);}
  E.loft(C.ferro,[[0,.28,0,.228,.228],[0,.34,0,.235,.235],[0,.41,0,.165,.165],[0,.44,0,.07,.07]]);
  E.band(C.latao,.285,.238,.238,.035);gigRebites(E,C.latao,.022,.268,.268,8,0,0,.022);
  E.tube(C.ferro,[[-.075,.42,0,.022],[-.07,.51,0,.024],[0,.55,0,.026],[.07,.51,0,.024],[.075,.42,0,.022]],6);
}
function gigOmbreira(E){
  const C=GIG;
  E.loft(C.ferro,[[-.01,.0,0,.285,.29],[-.02,.13,0,.25,.26],[-.05,.22,0,.13,.15]]);
  E.band(C.latao,-.025,.297,.302,.04,-.01);
  E.loft(0x5A4A3E,[[.055,-.13,0,.275,.275],[.03,.01,0,.27,.28]]);E.band(C.latao,-.15,.287,.287,.036,.057);
  E.loft(C.escuro,[[.105,-.27,0,.245,.25],[.075,-.12,0,.262,.265]]);E.band(C.latao,-.29,.257,.262,.036,.108);
  for(let i=0;i<7;i++){const a=TAU*(i+.5)/7;E.oval(0xB9B3BC,-.01+.265*Math.cos(a),.055,.27*Math.sin(a),.032,.032,.032,6);}
}
PEDRA_ATORES.chaves=()=>{
  const {root,brasa,peca,fogo}=gigBase(2.05,.6),C=GIG;
  const r=gigRig(root,{ombro:[.60,.50],braco:[.44,.46],perna:[.22,.40,.36],peito:[.1,0],cabeca:[.66,.07]});
  const casco=[],rocha=[],trinca=[],inteiro=[],fechado=[],molho=[],corrente=[];
  const nas=(lista,m)=>(lista.push(m),m);
  const pele=C.pele;
  // I e II: armadura
  nas(casco,peca(r.quadril,'car-quadril',E=>{
    E.loft(C.escuro,[[0,-.22,0,.30,.25],[0,0,0,.40,.32],[0,.16,0,.38,.30]]);
    for(const s of [-1,1])for(const f of [1,-1]){
      E.loft(0x5A4A3E,[[s*.31,-.36,f*.07,.155,.19],[s*.28,-.18,f*.05,.15,.19]],6);E.band(C.latao,-.375,.163,.198,.028,s*.312,f*.07,6);
      E.loft(C.ferro,[[s*.28,-.21,f*.06,.155,.2],[s*.24,.0,f*.04,.16,.2]],6);E.band(C.latao,-.222,.163,.208,.026,s*.28,f*.06,6);
    }
    E.band(C.couro,-.02,.425,.345,.14);E.band(0x7A5240,.0,.434,.353,.022);E.band(0x7A5240,.085,.434,.353,.022);
    E.clasp(0,.05,.33,.13,.1,C.latao,C.carvao);E.panel(C.latao,0,.05,.36,[[-.022,-.07],[.022,-.07],[.022,.07],[-.022,.07]],.016);
    gigCorrente(E,0xA79C8C,[[.14,.03,.36],[.24,-.1,.38],[.36,-.09,.32],[.43,.03,.18]],.14,p=>[p.x,0,p.z]);
    E.pleat(0x6E2130,0,-.1,-.33,[[-.2,.05],[.2,.05],[.24,-.42],[.12,-.36],[.03,-.5],[-.1,-.38],[-.23,-.46]],.02);
  }));
  const tabardo=pedraJoint(r.quadril,0,-.04,.36);
  peca(tabardo,'car-tabardo',E=>{
    for(const s of [-1,1])E.pleat(0x6E2130,s*.13,0,-.02,[[-.09,.02],[.09,.02],[.12,-.4],[.05,-.36],[.01,-.52],[-.05,-.42],[-.1,-.46]],.018);
    E.pleat(C.vinho,0,0,.012,[[-.12,.02],[.12,.02],[.15,-.5],[.09,-.46],[.04,-.6],[-.03,-.5],[-.09,-.57],[-.15,-.47]],.018);
    E.panel(C.latao,0,0,.018,[[-.125,.02],[-.095,.02],[-.12,-.49],[-.15,-.47]],.03);E.panel(C.latao,0,0,.018,[[.095,.02],[.125,.02],[.15,-.5],[.12,-.49]],.03);
    E.keyhole(0,-.28,.07,.95,C.latao);
  });
  const couraca=(E,rota)=>{
    const R=GIG_COURACA;
    E.loft(rota?0x413D4B:0x5A4A3E,R.slice(0,3));E.loft(rota?0x57535F:0x836E5A,R.slice(3));
    E.band(C.latao,.222,.585,.455,.034,0,.015);
    E.pleat(rota?0x625D6B:0x7C788A,0,.42,gigFrente(R,0,.42)-.012,[[-.07,.15],[.07,.15],[.105,0],[0,-.17],[-.105,0]],.012);
    for(const [y,w,d] of [[-.07,.375,.305],[.05,.44,.35]]){E.loft(rota?C.escuro:0x5A4A3E,[[0,y,0,w,d],[0,y+.09,0,w+.035,d+.03]]);E.band(C.latao,y-.012,w+.012,d+.012,.026);}
    // Gorjeira aberta para o elmo e placa central com quilha.
    E.loft(C.escuro,[[0,.58,.02,.42,.35],[0,.72,.02,.34,.31]]);E.band(C.latao,.7,.355,.325,.036,0,.02);
    for(const s of [-1,1]){
      E.panel(C.latao,0,0,gigFrente(R,.1,.5)-.03,[[s*.10,.44],[s*.33,.56],[s*.30,.60],[s*.085,.49]],.05);
      E.tube(C.latao,[[s*.42,.2,.28,.016],[s*.52,.36,.25,.018],[s*.44,.52,.24,.016]],5);
    }
    for(const [x,y] of [[.36,.4],[.4,.26],[.3,.54]])for(const s of [-1,1])E.oval(0xB9B3BC,s*x,y,gigFrente(R,x,y)+.005,.028,.028,.022,6);
    gigRebites(E,C.latao,.62,.36,.3,8,0,.02,.02);
  };
  nas(inteiro,peca(r.tronco,'car-couraca',E=>{
    couraca(E,false);
    // Corrente cruzada, apoiada no ombro esquerdo e presa ao cinto.
    const pts=[[.47,.60],[.36,.52],[.18,.38],[0,.25],[-.18,.13],[-.34,.02]].map(([x,y])=>[x,y,gigFrente(GIG_COURACA,x,y)+.05]);
    gigCorrente(E,0xA79C8C,pts,.215,()=>[0,.25,1]);
    gigCorrente(E,0xA79C8C,pts.map(([x,y,z])=>[x,y,-z]),.215,()=>[0,.25,-1]);
  }));
  nas(trinca,peca(r.tronco,'car-couraca-rota',E=>{
    couraca(E,true);
    const R=GIG_COURACA;
    for(const t of GIG_TRINCAS)E.tube(0x0d080c,t.map(([x,y],i)=>[x,y,gigFrente(R,x,y)+.002,i===t.length-1?.014:.042]),5,.4);
    for(const [x,y,k] of [[-.3,.3,1],[.27,.38,.8],[.05,.1,.7]]){ // lascas erguidas
      const z=gigFrente(R,x,y)+.012;
      E.panel(0x6E6A7C,x,y,z,[[-.09*k,-.05*k],[.03*k,-.08*k],[.1*k,.02*k],[.02*k,.08*k],[-.07*k,.05*k]],.022);
    }
    gigCorrente(E,0xA79C8C,[[.47,.60,.24],[.5,.42,.32],[.46,.24,.36]],.2,()=>[.3,0,1]);
    gigCorrente(E,0xA79C8C,[[-.40,-.02,.26],[-.28,-.1,.37],[-.1,-.1,.41]],.2,()=>[0,.3,1]);
  }));
  nas(trinca,fogo(r.tronco,'car-trincas',E=>{
    for(const t of GIG_TRINCAS)gigFissura(E,t.map(([x,y])=>[x,y,gigFrente(GIG_COURACA,x,y)+.012]),.017);
    E.oval(C.brasaLuz,.02,.3,gigFrente(GIG_COURACA,.02,.3)+.012,.026,.03,.014,6);
  }));
  nas(fechado,peca(r.cab,'car-elmo',gigElmo));
  nas(fechado,fogo(r.cab,'car-elmo-fogo',E=>{
    E.loft(C.brasaLuz,[[0,-.01,0,.215,.215],[0,.1,0,.2,.2]]);E.loft(C.brasa,[[0,.1,0,.2,.2],[0,.27,0,.172,.172]]);
  }));
  r.sombra.forEach((g,i)=>nas(casco,peca(g,'car-ombreira'+i,E=>gigEspelho(E,i?1:-1,()=>gigOmbreira(E)))));
  r.bracos.forEach((m,i)=>{
    nas(casco,peca(m.raiz,'car-braco',E=>{
      E.loft(C.escuro,[[0,-.42,0,.125,.125],[0,-.2,0,.165,.165],[0,.03,0,.16,.16]]);
      E.oval(pele,0,-.24,.04,.165,.17,.15,7);E.oval(0xAD9490,.02,-.26,.1,.115,.12,.1,6);
      E.band(C.couro,-.4,.15,.15,.05);
    }));
    nas(casco,peca(m.meio,'car-antebraco',E=>{
      E.loft(C.ferro,[[0,-.06,-.07,.13,.12],[0,.05,-.1,.12,.12],[0,.14,-.08,.06,.07]],6);
      E.loft(C.ferro,[[0,-.38,0,.165,.165],[0,-.2,0,.205,.205],[0,-.02,0,.215,.215]]);
      E.loft(0x6F6C80,[[0,-.34,.045,.13,.15],[0,-.2,.05,.165,.18],[0,-.06,.045,.17,.19]],6);
      E.loft(C.escuro,[[0,-.47,0,.115,.115],[0,-.40,0,.172,.172]]);
      for(const [y,w] of [[-.405,.185],[-.06,.235]])E.band(C.latao,y,w,w,.06);
      gigRebites(E,0xFFC877,-.375,.188,.188,7,0,0,.024);gigRebites(E,0xFFC877,-.03,.238,.238,7,0,0,.024);
    }));
  });
  nas(casco,peca(r.bracos[0].mao,'car-punho',E=>gigPunho(E,pele,0xAD9490,1.12)));
  nas(casco,peca(r.bracos[1].mao,'car-palma',E=>{
    const m=E.mark();
    E.loft(pele,[[0,.07,0,.1,.1],[0,-.02,0,.1,.095],[0,-.08,0,.13,.09],[0,-.17,.01,.14,.08],[0,-.2,.01,.12,.065]],7);
    for(let j=0;j<4;j++){const x=-.105+j*.07,a=(j-1.5)*.13,l=j===0||j===3?.85:1;
      E.tube(0xAD9490,[[x,-.16,.01,.042],[x+a*.35,-.17-.09*l,.0,.042],[x+a*.6,-.17-.16*l,.05,.038],[x+a*.7,-.17-.19*l,.11,.026]],6);}
    E.tube(0xAD9490,[[-.09,-.04,.02,.05],[-.18,-.1,.05,.045],[-.2,-.18,.1,.032]],6);
    E.transform(m,(x,y,z)=>[x*1.28,y*1.28,z*1.28]);
  }));
  r.pernas.forEach(m=>{
    nas(casco,peca(m.raiz,'car-coxa',E=>{
      E.loft(C.escuro,[[0,-.41,0,.13,.14],[0,-.18,0,.18,.19],[0,.05,0,.18,.19]]);
      E.loft(0x5A4A3E,[[0,-.36,.03,.165,.18],[0,-.18,.03,.2,.21]]);E.band(C.latao,-.375,.175,.19,.03,0,.03);
      E.loft(C.ferro,[[0,-.22,.035,.205,.215],[0,-.02,.02,.215,.225]]);E.band(C.latao,-.235,.215,.225,.03,0,.035);
    }));
    nas(casco,peca(m.meio,'car-canela',E=>{
      E.loft(0xA79C8C,[[0,-.12,.12,.10,.06],[0,0,.19,.15,.085],[0,.13,.11,.08,.05]],6);
      E.loft(C.ferro,[[0,-.35,0,.155,.165],[0,-.14,.01,.195,.205],[0,.05,0,.15,.155]]);
      E.loft(0x6F6C80,[[0,-.33,.06,.1,.12],[0,-.12,.075,.13,.15]],6);
      E.band(C.latao,-.355,.17,.18,.045);E.band(C.latao,-.12,.207,.217,.035);
    }));
    nas(casco,peca(m.pe,'car-pe',E=>{
      E.loft(C.escuro,[[0,-.1,.08,.18,.27],[0,-.05,.08,.18,.265]]);
      E.loft(C.ferro,[[0,-.05,.07,.17,.24],[0,.02,.05,.155,.205],[0,.1,0,.13,.14]]);
      E.loft(0x6F6C80,[[0,-.07,.24,.15,.11],[0,.0,.21,.11,.1]],6);E.band(C.latao,-.015,.172,.21,.03,0,.05);
    }));
  });
  // III: corpo de rocha
  const pd=C.pedra,pl=C.pedraLuz,ps=C.pedraSombra;
  nas(rocha,peca(r.quadril,'car-quadril-rocha',E=>{
    E.loft(ps,[[0,-.22,0,.28,.22],[0,0,0,.34,.27],[0,.14,0,.33,.25]]);
    E.band(0x6E2130,-.02,.375,.3,.15);E.band(C.vinho,.02,.385,.31,.07);E.oval(C.vinho,.2,.05,.26,.09,.075,.07,6);
    // Trapos do antigo tabardo ao redor do quadril.
    for(let i=0;i<9;i++){
      const a=TAU*i/9,m=E.mark(),l=-.34-.13*((i*7)%4)/3;
      E.pleat(i%2?C.vinho:0x6E2130,0,0,0,[[-.13,.02],[.13,.02],[.16,l*.7],[.08,l*.82],[.03,l],[-.05,l*.8],[-.14,l*.92]],.02);
      E.transform(m,(x,y,z)=>{const d=z+.27-y*.28,s=Math.sin(a),c=Math.cos(a);return [x*c+d*s*1.16,y,d*c-x*s];});
    }
  }));
  nas(rocha,peca(r.tronco,'car-tronco-rocha',E=>{
    E.loft(ps,[[0,-.06,0,.29,.21],[0,.14,0,.33,.25],[0,.40,.0,.50,.31],[0,.56,-.02,.40,.27],[0,.68,-.02,.18,.17]]);
    for(const s of [-1,1]){
      E.oval(pl,s*.235,.40,.215,.225,.16,.17,7);
      E.oval(pd,s*.33,.52,.06,.19,.13,.2,6);
      E.oval(pd,s*.23,.63,-.04,.19,.12,.17,6);
      for(let j=0;j<3;j++)E.oval(j===1?pl:pd,s*.1,.01+j*.115,.21+.022*j,.092,.058,.085,6);
      E.oval(pd,s*.27,.05,.11,.095,.1,.13,6);E.oval(ps,s*.33,.19,.1,.1,.09,.15,6);
      E.oval(pd,s*.24,.36,-.2,.23,.22,.15,7);E.oval(pd,s*.17,.1,-.17,.14,.15,.12,6);
      E.oval(pl,s*.44,.30,.0,.09,.17,.17,6);
    }
  }));
  nas(rocha,fogo(r.tronco,'car-tronco-fissuras',E=>{
    const f=(...p)=>gigFissura(E,p.map(([x,y,z])=>[x,y,z-.012]),.024);
    f([0,.58,.24],[.02,.5,.33],[-.012,.42,.345],[.014,.33,.35],[0,.24,.32],[.01,.14,.3],[-.008,.04,.28],[0,-.04,.24]);
    for(const s of [-1,1]){
      f([0,.27,.335],[s*.12,.235,.335],[s*.24,.235,.3],[s*.36,.29,.22],[s*.43,.4,.17]);
      f([0,.52,.32],[s*.13,.55,.29],[s*.25,.57,.22],[s*.4,.55,.15]);
      f([s*.005,.125,.31],[s*.1,.13,.3],[s*.19,.12,.25],[s*.29,.13,.2]);
      f([s*.2,.12,.25],[s*.185,.03,.225],[s*.2,-.05,.19]);
      f([0,.5,-.24],[s*.03,.36,-.29],[s*.06,.2,-.26],[0,.08,-.23]);
      f([s*.05,.52,-.23],[s*.2,.55,-.19],[s*.36,.54,-.12]);
    }
    E.oval(C.brasaLuz,0,.27,.315,.035,.04,.03,6);
  }));
  nas(rocha,peca(r.cab,'car-cabeca',E=>{
    E.loft(ps,[[0,-.14,-.02,.17,.17],[0,.02,0,.14,.15]],7);
    E.loft(pd,[[0,-.02,.0,.14,.15],[0,.12,.0,.2,.205],[0,.26,-.01,.2,.21],[0,.36,-.03,.14,.15],[0,.4,-.04,.07,.08]]);
    for(const s of [-1,1]){
      E.oval(pl,s*.085,.235,.165,.095,.04,.06,6);           // testa franzida
      E.oval(pl,s*.12,.1,.135,.065,.055,.07,6);E.oval(pd,s*.2,.15,-.01,.035,.07,.05,6);
      E.oval(pd,s*.1,-.03,.12,.05,.07,.07,6);
    }
    E.oval(pl,0,.135,.2,.04,.06,.05,6);E.oval(pl,0,.33,.06,.12,.05,.1,6);
    E.panel(0x16080a,0,0,.185,[[-.085,-.075],[.085,-.075],[.1,.055],[-.1,.055]],.02);
    E.loft(pl,[[0,-.15,.13,.1,.08],[0,-.085,.15,.125,.095]],7);   // queixo aberto
    for(let i=0;i<4;i++){const x=-.06+i*.04;E.panel(0xE8D9B8,x,.045,.207,[[-.016,.012],[.016,.012],[.013,-.03],[-.013,-.03]],.012);E.panel(0xE8D9B8,x,-.075,.207,[[-.015,0],[.015,0],[.011,.032],[-.011,.032]],.012);}
  }));
  nas(rocha,fogo(r.cab,'car-cabeca-fogo',E=>{
    for(const s of [-1,1])E.panel(C.brasaLuz,0,0,.205,[[s*.035,.172],[s*.115,.205],[s*.12,.178],[s*.06,.152]],.014);
    E.panel(C.brasa,0,-.018,.2,[[-.06,-.03],[.06,-.03],[.07,.03],[-.07,.03]],.008);
    gigFissura(E,[[.03,.4,.02],[.07,.34,.13],[.04,.29,.19]],.014);gigFissura(E,[[-.17,.3,.1],[-.19,.2,.08],[-.17,.08,.11]],.013);
  }));
  r.bracos.forEach((m,i)=>{
    const s=i?1:-1;
    nas(rocha,peca(m.raiz,'car-braco-rocha'+i,E=>gigEspelho(E,s,()=>{
      E.oval(pl,.02,.0,0,.24,.21,.235,7);E.loft(ps,[[0,-.44,0,.12,.12],[0,-.2,0,.16,.16],[0,0,0,.16,.16]],7);
      E.oval(pl,-.01,-.27,.075,.13,.165,.12,6);E.oval(pd,.02,-.26,-.075,.145,.18,.12,6);E.oval(pd,.11,-.22,.01,.075,.13,.12,6);
    })));
    nas(rocha,fogo(m.raiz,'car-braco-fissuras'+i,E=>gigEspelho(E,s,()=>{
      gigFissura(E,[[-.17,-.1,.12],[-.06,-.15,.19],[.05,-.13,.2],[.16,-.12,.12],[.2,-.14,0]],.021);
      gigFissura(E,[[.05,-.14,.2],[.1,-.24,.14],[.08,-.35,.11]],.018);gigFissura(E,[[-.03,.2,.05],[.02,.12,.18],[-.02,.04,.23]],.016);
      gigFissura(E,[[-.15,-.12,-.13],[0,-.14,-.2],[.13,-.12,-.15]],.02);
    })));
    nas(rocha,peca(m.meio,'car-antebraco-rocha',E=>{
      E.oval(pd,0,-.02,-.03,.14,.13,.14,7);E.oval(pl,.02,-.18,.04,.17,.18,.15,7);E.oval(pd,-.04,-.2,-.05,.14,.19,.13,6);
      E.loft(ps,[[0,-.44,0,.14,.14],[0,-.28,0,.15,.15]],7);
      // Algema dourada com um elo partido pendurado.
      E.band(C.latao,-.43,.205,.205,.13);E.band(0xFFC877,-.445,.218,.218,.03);E.band(0xFFC877,-.31,.218,.218,.03);
      gigRebites(E,0xB9B3BC,-.365,.206,.206,6,0,0,.026);
      gigCorrente(E,C.latao,[[.2,-.37,.05],[.27,-.47,.05],[.27,-.62,.06]],.2,()=>[0,0,1]);
    }));
    nas(rocha,fogo(m.meio,'car-antebraco-fissuras',E=>{
      gigFissura(E,[[-.13,.0,.05],[-.05,-.05,.13],[.05,-.03,.15],[.14,-.02,.06]],.019);gigFissura(E,[[-.05,-.05,.13],[-.09,-.16,.12],[-.06,-.27,.12]],.017);
    }));
    nas(rocha,peca(m.mao,'car-punho-rocha',E=>gigPunho(E,pd,pl,1.42)));
  });
  r.pernas.forEach(m=>{
    nas(rocha,peca(m.raiz,'car-coxa-rocha',E=>{
      E.loft(ps,[[0,-.41,0,.13,.14],[0,-.18,0,.17,.18],[0,.05,0,.18,.19]],7);
      E.oval(pl,-.05,-.18,.08,.13,.22,.13,6);E.oval(pd,.08,-.16,.06,.12,.21,.14,6);E.oval(pd,0,-.2,-.09,.15,.2,.12,6);
    }));
    nas(rocha,peca(m.meio,'car-canela-rocha',E=>{
      E.oval(pl,0,.0,.08,.12,.1,.1,6);E.loft(ps,[[0,-.37,0,.12,.125],[0,-.1,0,.15,.155]],7);
      E.oval(pd,.03,-.16,-.06,.15,.17,.13,6);E.oval(pd,-.05,-.17,.05,.11,.16,.11,6);
    }));
    nas(rocha,fogo(m.meio,'car-canela-fissuras',E=>{
      gigFissura(E,[[-.13,.02,.06],[-.09,-.09,.13],[.02,-.11,.15],[.1,-.07,.13],[.14,.02,.05]],.018);gigFissura(E,[[.02,-.11,.15],[.0,-.2,.145],[.04,-.31,.12]],.016);
    }));
    nas(rocha,peca(m.pe,'car-pe-rocha',E=>{
      E.loft(pd,[[0,-.1,.06,.17,.22],[0,-.02,.05,.155,.19],[0,.09,0,.125,.13]],7);
      for(let j=0;j<4;j++)E.loft(pl,[[-.12+j*.08,-.1,.25,.042,.075],[-.12+j*.08,-.04,.24,.036,.06],[-.12+j*.08,-.015,.21,.022,.035]],6);
    }));
  });
  // Mangual: bola e elos vivem no espaço do modelo, para obedecer ao peso e não à mão.
  const bola=pedraJoint(root,0,1,0);
  nas(corrente,peca(bola,'car-bola',E=>{
    const R=.235;
    E.loft(C.ferro,[[0,-R,0,R*.3,R*.3],[0,-R*.68,0,R*.78,R*.78],[0,0,0,R*1.03,R*1.03],[0,R*.68,0,R*.78,R*.78],[0,R,0,R*.3,R*.3]]);
    E.band(C.escuro,-.03,R*1.04,R*1.04,.06);
    const g=(1+Math.sqrt(5))/2,n=Math.hypot(1,g);
    for(const [a,b] of [[1,g],[1,-g],[-1,g],[-1,-g]])for(const [x,y,z] of [[0,a,b],[a,b,0],[b,0,a]]){
      const u=[x/n,y/n,z/n],p=(k,w)=>[u[0]*R*k,u[1]*R*k,u[2]*R*k,w];
      E.tube(C.latao,[p(.88,.085),p(1.04,.078)],6);E.tube(0xD8D4CC,[p(1.03,.066),p(1.62,.004)],5);
    }
  }));
  const ELOS=56,elos=new THREE.InstancedMesh(G('car-elo',()=>{const E=pedraEscultor(GIG_METAIS);gigElo(E,0xA79C8C);return E.finish();}),r.quadril.children.find(o=>o.isMesh).material,ELOS);
  elos.castShadow=true;elos.frustumCulled=false;elos.count=0;root.add(elos);corrente.push(elos);
  const argola=pedraJoint(root,0,1.8,.3);
  nas(molho,peca(argola,'car-argola',E=>{
    E.tube(C.latao,Array.from({length:15},(_,i)=>{const a=TAU*i/14;return [.215*Math.sin(a),-.2+.215*Math.cos(a),0,.03];}),6);
  }));
  const chaves=[-1,0,1].map(s=>{
    const g=pedraJoint(argola,s*.075,-.4,0);
    nas(molho,peca(g,'car-chave',E=>{
      E.tube(C.latao,Array.from({length:9},(_,i)=>{const a=TAU*i/8;return [.075*Math.sin(a),-.05+.085*Math.cos(a),0,.022];}),5);
      E.tube(0xFFC877,[[0,-.13,0,.03],[0,-.48,0,.028]],6);E.band(C.latao,-.17,.044,.044,.035);
      for(const y of [-.47,-.37])E.panel(C.latao,0,y,-.02,[[.0,-.03],[.12,-.03],[.12,.03],[.0,.03]],.04);
      E.panel(C.latao,0,-.42,-.02,[[.0,-.03],[.07,-.03],[.07,.03],[0,.03]],.04);
    }));
    return g;
  });
  const P=GIG_CARCEREIRO,golpes=gigCarcereiroGolpes(),bases=[null,P.I,P.II,P.III];
  const alvo={},pose=gigMistura({},P.I,P.I,0),memo={},mao=new THREE.Vector3(),peso={x:0,y:0,z:0,vx:0,vy:0,vz:0,pronto:false,modo:'livre'};
  const X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),um=new THREE.Vector3(),de=new THREE.Vector3();
  function monta(p){
    gigCorpo(r,p);
    gigBraco(r,0,...p.d,.8,-.45,-.5);gigBraco(r,1,...p.e,.8,-.45,-.5);
    // Centro do punho no espaço do modelo.
    mao.set(0,-.1,0).applyQuaternion(r.bracos[0].meio.quaternion).add(r.bracos[0].meio.position);
    r.bracos[0].raiz.updateMatrix();r.bracos[0].meio.updateMatrix();
    mao.set(0,-r.bracos[0].b-.1,.03).applyMatrix4(r.bracos[0].meio.matrix).applyMatrix4(r.bracos[0].raiz.matrix).applyMatrix4(r.tM);
  }
  // Entre punho e bola: reta sob tensão, curva para baixo quando sobra corrente.
  function desenhaCorrente(folga){
    de.copy(mao);const d=de.distanceTo(bola.position),passo=.105,n=Math.min(ELOS,Math.max(2,Math.round(d*(1+folga*.35)/passo)));
    const barriga=d*Math.sqrt(folga)*.62,ponto=(k,v)=>{v.lerpVectors(de,bola.position,k);v.y=Math.max(.05,v.y-barriga*4*k*(1-k));return v;};
    elos.count=n;
    for(let i=0;i<n;i++){
      ponto((i+.35)/n,um);ponto(Math.min(1,(i+.85)/n),Y).sub(ponto(Math.max(0,(i-.15)/n),X)).normalize();
      X.set(Math.abs(Y.y)>.9?1:0,Math.abs(Y.y)>.9?0:1,0).cross(Y).normalize();Z.crossVectors(X,Y);
      if(i%2){Z.copy(X);X.crossVectors(Y,Z);}
      gigM[3].makeBasis(X,Y,Z).scale(um.clone().setScalar(.17)).setPosition(um);
      elos.setMatrixAt(i,gigM[3]);
    }
    elos.instanceMatrix.needsUpdate=true;
  }
  // Física simples em metros do mundo. Um golpe leva a bola pelo trajeto do aviso e a solta no fim.
  function pesoTick(e,dt,guia){
    const s=e.baseScale,a=e.face0??e.mesh.rotation.y,ca=Math.cos(a),sa=Math.sin(a);
    const hx=e.pos.x+(mao.x*ca+mao.z*sa)*s,hy=e.pos.y+mao.y*s,hz=e.pos.z+(mao.z*ca-mao.x*sa)*s;
    if(!peso.pronto){peso.pronto=true;peso.x=hx;peso.y=hy-1.8;peso.z=hz;}
    if(guia){
      const k=guia.k;let nx=e.pos.x+guia.x,ny=guia.y,nz=e.pos.z+guia.z;
      nx=peso.x+(nx-peso.x)*k;ny=peso.y+(ny-peso.y)*k;nz=peso.z+(nz-peso.z)*k;
      const lim=14;
      peso.vx=clamp((nx-peso.x)/dt,-lim,lim);peso.vy=clamp((ny-peso.y)/dt,-lim,lim);peso.vz=clamp((nz-peso.z)/dt,-lim,lim);
      peso.x=nx;peso.y=ny;peso.z=nz;peso.L=Math.max(2.0,Math.hypot(nx-hx,ny-hy,nz-hz));
    }else{
      // Recolhe a corrente que sobrou do golpe e volta a pendurar.
      peso.L=Math.max(1.95,(peso.L||1.95)-dt*(peso.L>4?7:3.4));
      peso.vy-=22*dt;const f=Math.exp(-1.6*dt);peso.vx*=f;peso.vz*=f;
      peso.x+=peso.vx*dt;peso.y+=peso.vy*dt;peso.z+=peso.vz*dt;
      let dx=peso.x-hx,dy=peso.y-hy,dz=peso.z-hz,d=Math.hypot(dx,dy,dz)||1;
      if(d>peso.L){
        dx/=d;dy/=d;dz/=d;const v=peso.vx*dx+peso.vy*dy+peso.vz*dz;
        peso.x=hx+dx*peso.L;peso.y=hy+dy*peso.L;peso.z=hz+dz*peso.L;
        if(v>0){peso.vx-=v*dx;peso.vy-=v*dy;peso.vz-=v*dz;}
      }
      if(peso.y<.5){peso.y=.5;if(peso.vy<-5)emit(peso.x,.15,peso.z,0x8a8092,5,{speed:1.6,up:.8,life:.4,size:.5,grav:0});peso.vy=Math.max(0,-peso.vy*.18);const at=Math.exp(-7*dt);peso.vx*=at;peso.vz*=at;}
      // A bola não atravessa o corpo.
      const bx=peso.x-e.pos.x,bz=peso.z-e.pos.z,bl=Math.hypot(bx,bz)||1;
      if(bl<1.35&&peso.y<3.4){peso.x=e.pos.x+bx/bl*1.35;peso.z=e.pos.z+bz/bl*1.35;}
    }
    const lx=(peso.x-e.pos.x)/s,lz=(peso.z-e.pos.z)/s;
    bola.position.set(lx*ca-lz*sa,(peso.y-e.pos.y)/s,lx*sa+lz*ca);
    bola.rotation.x+=(peso.vz*.5)*dt;bola.rotation.z-=(peso.vx*.5)*dt;
    const d=Math.hypot(peso.x-hx,peso.y-hy,peso.z-hz);
    desenhaCorrente(clamp((peso.L-d)/peso.L,0,.6));
  }
  root.userData.gait=null;
  root.userData.casca=0;
  function veste(v){
    if(root.userData.casca===v)return;root.userData.casca=v;
    for(const [l,on] of [[casco,v<3],[rocha,v===3],[inteiro,v===1],[trinca,v===2],[fechado,v<3],[molho,v===2],[corrente,v===1]])for(const m of l)m.visible=on;
    tabardo.visible=v<3;
  }
  // Peças de verdade que saem voando na quebra, com a pose do instante.
  root.userData.solta=nomes=>{
    root.updateWorldMatrix(true,true);const lista=[];
    root.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&nomes.some(n=>o.geometry===gigGeo(n)))lista.push({geo:o.geometry,m:o.matrixWorld.clone()});});
    return lista;
  };
  root.userData.maos=()=>r.bracos.map(m=>{const v=new THREE.Vector3(0,-.12,0);root.updateWorldMatrix(true,true);return m.mao.localToWorld(v);});
  let giro=0,vgiro=0;
  function molhoTick(dt,forca){
    // A argola pende do punho e balança contra o movimento.
    const antes=argola.position.x;argola.position.copy(mao);argola.position.y-=.02;argola.position.z+=.05;
    vgiro+=(-46*giro-(argola.position.x-antes)*60-vgiro*3.2+forca)*dt;giro=clamp(giro+vgiro*dt,-1.2,1.2);
    argola.rotation.set(0,.12,giro);chaves.forEach((c,i)=>{c.rotation.z=(i-1)*.36-giro*.6+.1*Math.sin(S.clock*9+i*2)*Math.min(1,Math.abs(vgiro));});
  }
  root.userData.orderPose=(e,dt)=>{
    giganteFirme(e);
    e.pos.y=e.alto||0;
    const a=e.acao,g=a&&golpes[a.nome];
    veste(a?.nome==='celas'&&!a.quebrou?1:a?.nome==='ruptura'&&!a.quebrou?2:e.phase);
    const base=bases[a?.nome==='celas'?1:a?.nome==='ruptura'?2:e.phase];
    if(!g)gigMistura(alvo,base,base,0);
    else{
      const c=g(a,base);
      const onda=(a.nome==='ondas'||a.nome==='salto')&&a.desde>0;
      if(!a.bateu&&!onda&&c.aviso.length)gigQuadros(alvo,c.aviso,a.t/a.etapa.aviso);else gigQuadros(alvo,c.depois,onda?a.desde:a.pos);
    }
    const v=Math.sin(S.clock*(e.phase===3?2.6:1.7)+e.wob),cansado=a?.nome==='cansaco';
    if(!g||cansado){alvo.t[0]+=(cansado?.07:.028)*v;alvo.q[1]+=.009*v;alvo.d[1]+=cansado?0:.015*v;alvo.e[1]+=cansado?0:.018*v;}
    if(a?.nome==='chamada'||a?.nome==='celas'&&a.quebrou)alvo.d[0]+=.07*Math.sin(S.clock*19);
    if(a?.nome==='ruptura'&&!a.quebrou){const w=.02*Math.sin(S.clock*47)*(a.t/a.etapa.aviso);alvo.q[0]+=w;alvo.t[2]+=w*2;}
    if(a?.nome==='ruptura'&&a.bateu)alvo.t[2]+=.03*Math.sin(S.clock*31);
    if(e.st.stun>0){alvo.c[0]+=.3;alvo.t[0]+=.12;alvo.c[2]+=.12*Math.sin(S.clock*7);}
    gigMarcha(e,memo,alvo,dt,{passo:a?.correndo?1.05:.72,altura:.15});
    gigSegue(pose,alvo,1-Math.exp(-(g?a.bateu?24:a.t/a.etapa.aviso>.82?46:15:12)*dt));
    e.recoil=Math.max(0,(e.recoil||0)-dt);
    const dor=THREE.MathUtils.smoothstep(e.recoil,0,.3)*(g?.2:.6),t0=pose.t[0],c0=pose.c[0];
    pose.t[0]-=.2*dor;pose.c[0]+=.2*dor;monta(pose);pose.t[0]=t0;pose.c[0]=c0;
    const fase=(memo.fase||0)*TAU,ritmo=memo.ritmo||0;
    tabardo.rotation.x=-Math.max(-.2,pose.q[3])-.16*Math.abs(Math.sin(fase))*ritmo;tabardo.rotation.z=.05*Math.sin(fase)*ritmo;
    if(root.userData.casca===1)pesoTick(e,dt,giganteBola(e));
    if(root.userData.casca===2)molhoTick(dt,a?.nome==='chamada'?60*Math.sin(S.clock*13):a?.nome==='reves'&&(a.bateu?a.pos<.16:a.t>a.etapa.aviso-.1)?-a.lado*190:0);
    // Cansaço apaga as brasas, preparo acende.
    const luz=cansado?.42:g&&!a.bateu?1.2+.15*Math.sin(S.clock*22):.95+.08*Math.sin(S.clock*4+e.wob);
    memo.luz=(memo.luz??1)+(luz-(memo.luz??1))*(1-Math.exp(-8*dt));brasa.color.setScalar(memo.luz);
    gigEncobre(e,brasa,4.5,1.65);
  };
  // Joelhos, correntes frouxas, brasas apagando e corpo à frente, longe da escada norte.
  root.userData.quedaDur=2.6;
  root.userData.queda=(e,t,q)=>{
    const S1=THREE.MathUtils.smoothstep;
    if(!q.gig){
      q.gig=gigMistura({},pose,pose,0);q.y0=root.position.y;q.giro0=root.rotation.y;
      // Perto da passagem, o tronco cai para o sul.
      const norte=e.pos.z<-1.5&&Math.abs(e.pos.x)<5,vira=((0-q.giro0+Math.PI*3)%TAU)-Math.PI;q.vira=norte?vira:clamp(vira,-.5,.5);
      q.fim=gigMistura({},P.deita,P.deita,0);
      if(q.lado<0)q.fim=gigInverte(q.fim);
    }
    // Junto da saída, o corpo tomba para dentro da sala e libera a escada.
    q.z0??=root.position.z;if(Math.abs(e.pos.x)<5&&q.z0<-5.2)root.position.z=q.z0+Math.min(2.2,-5.2-q.z0)*S1(t,.1,1.9);
    root.position.y=q.y0*(1-S1(t,0,.25));root.rotation.y=q.giro0+q.vira*S1(t,.1,1.5);
    const k1=S1(t,0,.62)**1.6,k2=S1(t,1.25,1.95)**2;
    gigMistura(alvo,q.gig,P.ajoelha,k1);
    // Os braços cedem depois dos joelhos.
    const kb=S1(t,.25,.95);for(const c of ['d','e'])for(let i=0;i<3;i++)alvo[c][i]=q.gig[c][i]+(P.ajoelha[c][i]-q.gig[c][i])*kb;
    alvo.t[0]+=.1*Math.sin(t*5)*Math.exp(-t*1.5);alvo.c[0]+=.25*S1(t,.7,1.2);
    if(t>1.25){q.meio??=gigMistura({},alvo,alvo,0);gigMistura(alvo,q.meio,q.fim,k2);const km=S1(t,1.2,1.78)**2;for(const c of ['d','e'])for(let i=0;i<3;i++)alvo[c][i]=q.meio[c][i]+(q.fim[c][i]-q.meio[c][i])*km;}
    if(t>1.95)alvo.t[0]+=.05*Math.exp(-(t-1.95)*7)*Math.sin((t-1.95)*24);
    monta(alvo);
    tabardo.rotation.x=-Math.max(0,alvo.q[3])*(1-k2);
    const dt=Math.max(1/240,t-(q.t0||0));q.t0=t;
    if(root.userData.casca===1){e.face0=root.rotation.y;pesoTick(e,Math.min(.05,dt),null);}
    if(root.userData.casca===2){molhoTick(Math.min(.03,dt),0);const c=S1(t,.5,1);argola.rotation.x=1.45*c;argola.position.y=Math.max(.07,argola.position.y);}
    brasa.color.setScalar(Math.max(.05,(1-t/2.2)*(.85+.3*Math.sin(t*26)*Math.exp(-t))));
    const som=(n,em,f)=>{if(t>=em&&!q[n]){q[n]=true;f();}};
    som('joelho',.5,()=>{pedraSom('queda-pesada',{x:e.pos.x,z:e.pos.z,vol:.7});shake(.22);emit(e.pos.x,.15,e.pos.z,0x8a8092,16,{speed:3,up:.8,life:.6,size:.8,spread:2,grav:0});});
    som('metal',1.5,()=>pedraSom('queda-metal',{x:e.pos.x,z:e.pos.z,tom:.6}));
    som('corpo',1.86,()=>{const a=root.rotation.y,x=e.pos.x+Math.sin(a)*1.6,z=e.pos.z+Math.cos(a)*1.6;pedraSom('queda-pesada',{x,z});shake(.42);
      emit(x,.15,z,0x8a8092,34,{speed:5,up:1.2,life:.8,size:1,spread:2.6,grav:0});ringFx(x,z,0x9a8fa0,3,.5);});
  };
  veste(1);monta(pose);
  return root;
};
const gigGeo=n=>G('esc-'+n,()=>null);
