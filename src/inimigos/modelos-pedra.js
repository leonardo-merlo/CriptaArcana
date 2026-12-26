// Modelos e poses dos inimigos da expedição. O comportamento fica em sentinelas.js.
function pedraActor(id){
  if(PEDRA_ATORES[id])return PEDRA_ATORES[id]();
  const sk=id==='osso', brute=id==='preso', mage=id==='mago', elite=id==='carrasco', boss=id==='chaves';
  const root=new THREE.Group(), body=pedraJoint(root,0,.88,0), armor=pedraJoint(body,0,0,0);
  const iron=0x384153, gilt=0xd49a45, bone=0xe2d2b6, hide=0x643c2a, coal=0x1c1826;
  const skin=sk||mage?bone:boss?0x786976:0x997d80, cloth=mage?0x612668:brute?0xb27a33:0x822c28;
  const width=sk?.42:mage?.52:brute?.68:.86;
  const add=(...args)=>pedraPart(...args);
  root.scale.setScalar(boss?2.05:elite?1.45:brute?1.18:1);
  add(body,'rock',sk?coal:mage?cloth:skin,0,.35,0,width,.88,.48);
  add(body,'drum',hide,0,0,0,width,.17,.52);
  add(body,'box',gilt,0,0,.27,.17,.15,.05);
  if(sk)for(let i=0;i<4;i++)add(body,'drum',bone,0,.24+i*.105,0,.39+i*.035,.055,.51);
  if(boss||elite){
    add(armor,'rock',iron,0,.35,0,1.05,.92,.67);
    add(armor,'gem',gilt,0,.42,.36,.29,.42,.1);
    add(armor,'drum',coal,0,.4,.42,.095,.12,.05);
  }
  const head=pedraJoint(body,0,.92,brute?.36:.08);
  add(head,'rock',skin,0,0,0,.51,.56,.49);
  add(head,'box',skin,0,-.17,.1,.32,.18,.28);
  for(const s of [-1,1]){
    add(head,'rock',coal,.105*s,0,.206,.17,.15,.09,s*.32);
    add(head,'gem',mage||brute?0xdc85ff:0xff9b27,.105*s,-.01,.253,.085,.06,.05,0,true);
  }
  if(sk||brute) add(body,'box',cloth,0,.68,0,width+.09,.17,.53,.13);
  if(sk) add(body,'box',0xa04420,-.21,.45,-.47,.16,.08,.86,-.3).rotation.x=-.5;
  if(mage||elite){
    add(head,'cone',mage?cloth:coal,0,.16,-.03,.72,.89,.64);
    add(head,'drum',mage?gilt:coal,0,.12,0,.57,.075,.57);
    add(head,'gem',gilt,0,.24,.245,.16,.32,.08);
  }
  if(boss){
    add(armor,'drum',iron,0,.95,.08,.64,.73,.62);
    add(armor,'rock',0x475266,0,1.29,.08,.63,.27,.61);
    add(armor,'link',iron,0,1.47,.08,.21,.22,.25);
    add(head,'box',0x241728,0,-.12,.254,.22,.08,.043);
    add(head,'rock',0x655766,0,-.21,.152,.37,.16,.29);
    for(const s of [-1,1]){
      add(head,'rock',0x564553,s*.133,.052,.221,.28,.11,.13,s*.28);
      add(body,'rock',0x897d86,s*.22,.46,.12,.52,.4,.37,-s*.23);
      add(body,'rock',0x695665,s*.17,.2,.095,.37,.27,.35,s*.31);
      add(body,'box',0xff9228,s*.21,.51,.31,.019,.27,.025,s*.93,true);
      add(body,'box',0xff6c14,s*.16,.35,.298,.02,.155,.025,-s*.45,true);
      for(let i=0;i<4;i++)add(armor,'link',0x242439,s*(.43-.12*i),.59-.116*i,.24+.042*i,.22,.155,.21,s*.72);
      add(body,'box',cloth,s*.094,-.26,.22,.22,.53,.13,-s*.13);
    }
    add(body,'gem',gilt,0,-.027,.34,.24,.25,.1);
    add(body,'gem',coal,0,-.04,.4,.081,.16,.03);
    for(const y of [.62,1.29]) add(armor,'drum',gilt,0,y,.08,.7,.06,.69);
    for(let i=-1;i<=1;i++)add(armor,'box',0xff9219,.13*i,.93,.391-.025*Math.abs(i),.052,.39,.04,0,true);
    for(const s of [-1,1]) add(body,'box',0xff7422,.18*s,.39,.238,.045,.47,.035,s*.44,true);
  }
  const legs=[], arms=[];
  for(const s of [-1,1]){
    const leg=pedraJoint(root,s*width*.31,.86,0); legs.push(leg);
    if(!mage){
      add(leg,'drum',sk?bone:brute||boss?skin:iron,0,-.38,0,sk?.12:.27,.76,sk?.12:.28);
      if(boss||elite){
        add(leg,'rock',boss?skin:iron,0,-.2,0,.42,.48,.43);
        add(leg,'rock',boss?skin:iron,0,-.44,.02,.36,.33,.34);
        add(leg,'rock',iron,0,-.64,0,.37,.29,.4);
      }
      add(leg,'rock',sk?bone:hide,0,-.73,.07,sk?.19:.32,.25,.46);
      add(leg,'drum',sk?hide:gilt,0,-.49,0,sk?.15:.31,.075,sk?.15:.32);
    }
    const a=pedraJoint(body,s*width*.59,.59,0);arms.push(a);
    if(boss||elite||brute){
      add(a,'rock',skin,0,-.03,0,.46,.46,.43);
      add(a,'rock',skin,0,-.25,.012,.34,.46,.35);
      add(a,'rock',skin,0,-.45,.024,.36,.38,.36);
      if(boss){
        add(a,'box',0xff7119,0,-.17,.177,.024,.22,.02,s*.43,true);
        add(a,'box',0xffa32a,s*.039,-.292,.183,.025,.093,.025,-s*.93,true);
        for(let j=-1;j<=1;j++)add(a,'rock',0x927e7b,j*.084,-.78,.137,.105,.16,.11);
        for(const y of [-.63,-.49])add(a,'drum',0x7c4929,0,y,0,.39,.043,.39);
      }
    }else add(a,'drum',mage?cloth:skin,0,-.36,0,sk?.115:.26,.75,sk?.115:.27);
    add(a,'drum',boss||elite?gilt:iron,0,-.56,0,sk?.17:.34,.18,sk?.17:.34);
    add(a,'rock',skin,0,-.75,0,sk?.16:.32,.32,.31);
    if(!brute){
      const shoulder=pedraJoint(armor,s*width*.58,.6,0);
      const w=elite||boss?.57:.34;
      add(shoulder,'rock',iron,0,0,0,w,w*.9,w);
      add(shoulder,'drum',gilt,0,-.08,0,w,.063,w);
    }
  }
  const keys=pedraJoint(arms[1],0,-.76,0);
  if(boss){
    add(keys,'link',gilt,0,-.22,0,.6,.6,.6);
    for(const s of [-1,0,1]){
      add(keys,'drum',gilt,s*.16,-.72,0,.08,.59,.08,-s*.15);
      add(keys,'box',gilt,s*.16+.08,-.96,0,.18,.12,.08);
      add(body,'box',0xff9124,s*.15,.36,-.247,.032,.55,.033,s*.45,true);
    }
    for(const a of arms)for(let i=0;i<3;i++)add(a,'link',iron,0,-.67-i*.12,-.18,.24,.29,.24).rotation.y=i%2*1.57;
  }
  const hand=pedraJoint(arms[0],0,-.74,0);
  if(mage){
    add(body,'cone',cloth,0,-.14,0,1.1,1.42,1);
    add(body,'drum',gilt,0,-.69,0,1,.06,.91);
    add(hand,'link',gilt,0,-.13,0,.24,.3,.24);
    add(hand,'gem',0xd566ff,0,-.44,0,.34,.54,.34,0,true);
    for(const y of [-.2,-.68])add(hand,'drum',gilt,0,y,0,.39,.09,.39);
  }else if(brute){
    add(hand,'rock',0x71349c,0,-.05,0,.74,.85,.75);
    for(let i=-1;i<=1;i++)add(hand,'gem',0xc164ef,i*.19,.23,.19,.27,.75,.32,-i*.33);
  }else if(boss){
    for(let i=0;i<8;i++){
      const link=add(hand,'link',0x5b5664,0,-.18*Math.sin(i*.39),i*.18,.21,.29,.22);
      link.rotation.y=1.57;link.rotation.x=i%2?1.14:0;
    }
    add(hand,'rock',iron,0,0,1.56,.65,.65,.65);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;add(hand,'cone',gilt,.35*Math.sin(a),.35*Math.cos(a),1.56,.17,.29,.17,-a);
    }
  }else if(elite){
    add(hand,'drum',hide,0,0,.36,.12,2.25,.12).rotation.x=1.57;
    add(hand,'box',iron,0,.18,1.13,.26,1.03,.65);
    add(hand,'box',gilt,0,.7,1.13,.29,.12,.74);
    add(hand,'gem',gilt,-.14,.24,1.13,.1,.32,.32);
  }else{
    add(hand,'box',gilt,0,0,.14,.09,.42,.08);
    add(hand,'gem',0xc6cede,0,0,.69,.11,.23,1.17);
  }
  root.addEventListener('removed',()=>{
    root.traverse(o=>{if(o.material?.isMeshStandardMaterial)o.material.dispose();});
  });
  root.userData.orderPose=(e,dt)=>{
    const k=(e.prep||(e.technique&&!e.technique.struck))?Math.min(1,(e.lift||0)+dt*4):Math.max(0,(e.lift||0)-dt*8);
    e.lift=k;e.recoil=Math.max(0,(e.recoil||0)-dt);
    body.rotation.x=(brute?.31:.07)-k*.25-e.recoil+(e.atk>1.15?.28:0);
    legs.forEach((l,i)=>l.rotation.x=Math.sin(e.walk*3+i*Math.PI)*.48);
    arms[0].rotation.x=-.38-k*(brute?2.4:1.28);
    arms[1].rotation.x=-.45-k*(mage||boss?2.2:.81);
    hand.rotation.x=mage?.38+k*1.28:0;
    hand.rotation.y=boss?Math.sin(e.walk+k*3)*.85:0;
    if(boss){
      armor.visible=hand.visible=e.phase!==3;
      keys.visible=e.phase===2;
      keys.rotation.x=-arms[1].rotation.x;
      if(e.phase===3){
        const slam=e.technique?.struck&&!e.technique.recover;
        body.rotation.x+=slam?.68:0;
        for(const a of arms)a.rotation.x=slam?-.96:-.58-2.2*k;
      }
      if(e.technique&&!e.technique.recover){
        hand.rotation.y=e.technique.struck?-1.28+2.56*Math.min(1,(e.technique.elapsed-e.technique.stages[Math.min(e.technique.index,e.technique.stages.length-1)].warn)/.24):-1.28*k;
        hand.rotation.x=-arms[0].rotation.x-.15;
      }else hand.rotation.x=-.04;
      const obscure=players.some(({pos:p})=>e.pos.z>p.z&&e.pos.z-p.z<4.5&&Math.abs(e.pos.x-p.x)<1.65);
      if(obscure!==e.obscure){
        e.obscure=obscure;
        for(const {m} of e.mats){m.transparent=obscure;m.opacity=obscure?.36:1;m.depthWrite=!obscure;m.needsUpdate=true;}
      }
    }
  };
  return root;
}


// Boneco esculpido. Uma malha com ossos por personagem: a geometria é compartilhada e cada cópia tem um material.
// Todas as medidas são absolutas, na pose em pé com os braços soltos. O primeiro filho da raiz é o corpo com y=.88,
// que a IA ergue no salto do Corrompido.
function bonecoPele(rugosidade,frio){
  const mat=prisonFinish(rugosidade),base=mat.onBeforeCompile,luz={value:1};
  mat.userData.luz=luz;
  // Olhos, cristais e chama emitem luz própria sem abrir outro material.
  mat.onBeforeCompile=shader=>{
    base(shader);
    shader.uniforms.luz=luz;
    // O violeta do Necromante viraria vermelho na luz quente do elenco.
    if(frio)shader.vertexShader=shader.vertexShader.replace('vec3(1.35,1.04,.94)','vec3(.98,1.02,1.16)').replace('vec3(.46,.19,.065)','vec3(.2,.1,.12)');
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 brilho;varying vec3 vBrilho;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvBrilho=brilho;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBrilho;uniform float luz;')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vBrilho*luz;');
  };
  mat.customProgramCacheKey=()=>'boneco'+(frio?1:0);
  return mat;
}
// ossos: {nome:[pai,x,y,z]}. esculpir(peca) chama peca(osso,E=>{},{brilho,peso,nevoa}).
//   brilho  parcela da própria cor emitida como luz
//   peso    (x,y,z)=>[osso,parcela,osso] para tecido que dobra entre dois ossos
function pedraBoneco(chave,ossos,esculpir,rugosidade=.7,nevoa){
  const nomes=Object.keys(ossos);
  const monta=G('boneco-'+chave,()=>{
    const camadas=[0,1].map(()=>({pos:[],nor:[],col:[],bri:[],ind:[],pes:[]}));
    esculpir((osso,fn,{brilho=0,peso,nevoa=false,metais}={})=>{
      const E=pedraEscultor(metais);fn(E);
      const g=E.finish(),p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array;
      const [,ox,oy,oz]=ossos[osso],meu=nomes.indexOf(osso),k=camadas[+nevoa];
      for(let i=0;i<p.length;i+=3){
        const x=p[i]+ox,y=p[i+1]+oy,z=p[i+2]+oz;
        k.pos.push(x,y,z);k.nor.push(n[i],n[i+1],n[i+2]);k.col.push(c[i],c[i+1],c[i+2]);
        k.bri.push(c[i]*brilho,c[i+1]*brilho,c[i+2]*brilho);
        const [a,w,b]=peso?peso(x,y,z):[osso,1,osso];
        k.ind.push(nomes.indexOf(a),nomes.indexOf(b),0,0);k.pes.push(w,1-w,0,0);
      }
      g.dispose();
    });
    return camadas.map(k=>{
      const g=new THREE.BufferGeometry(),f=(nome,v,n)=>g.setAttribute(nome,new THREE.Float32BufferAttribute(v,n));
      f('position',k.pos,3);f('normal',k.nor,3);f('color',k.col,3);f('brilho',k.bri,3);f('skinWeight',k.pes,4);
      g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(k.ind,4));
      return g;
    });
  });
  const root=new THREE.Group(),salto=new THREE.Group(),o={};
  root.add(salto);salto.position.y=.88;
  for(const n of nomes){
    const [pai,x,y,z]=ossos[n],b=o[n]=new THREE.Bone(),de=pai?ossos[pai]:[0,0,.88,0];
    b.position.set(x-de[1],y-de[2],z-de[3]);(pai?o[pai]:salto).add(b);
  }
  root.updateMatrixWorld(true);
  const mat=bonecoPele(rugosidade,!!nevoa),esqueleto=new THREE.Skeleton(nomes.map(n=>o[n]));
  const veu=nevoa&&fadeMat(nevoa,.4);
  if(veu)veu.blending=THREE.AdditiveBlending;
  monta.forEach((g,i)=>{
    if(!g.attributes.position.count)return;
    const m=new THREE.SkinnedMesh(g,i?veu:mat);
    m.castShadow=!i;m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),3.4);
    root.add(m);m.bind(esqueleto,m.matrixWorld);
  });
  root.addEventListener('removed',()=>{mat.dispose();veu?.dispose();esqueleto.dispose();});
  return {root,salto,o,mat,veu};
}
// Tecido de duas faces. fn(u,v) devolve o ponto, u atravessa e v desce até a barra.
function bonecoPano(E,cor,nu,nv,fn,grosso=.014){
  const n=2*(nu+1),m=E.mark(),a=new THREE.Vector3(),b=new THREE.Vector3();
  let k=0;
  E.loft(cor,Array.from({length:nv+1},(_,i)=>[0,i,0,1,1]),n);
  E.transform(m,()=>{
    const v=Math.floor(k/n)/nv,i=k++%n,frente=i<=nu,u=(frente?i:n-1-i)/nu,p=fn(u,v);
    const u0=fn(u-.02,v),u1=fn(u+.02,v),v0=fn(u,Math.max(0,v-.02)),v1=fn(u,Math.min(1,v+.02));
    a.set(u1[0]-u0[0],u1[1]-u0[1],u1[2]-u0[2]);b.set(v1[0]-v0[0],v1[1]-v0[1],v1[2]-v0[2]);
    a.cross(b).normalize().multiplyScalar(frente?grosso/2:-grosso/2);
    return [p[0]+a.x,p[1]+a.y,p[2]+a.z];
  });
}
// Dentes irregulares de barra rasgada, de 0 a 1. Use o dobro de colunas para acertar as pontas.
const bonecoAcaso=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s);};
const bonecoRasgo=(u,dentes,semente=0)=>{
  const t=u*dentes,i=Math.floor(t+1e-6),f=t-i;
  return (1-Math.abs(2*f-1))*(.45+.55*bonecoAcaso(i+semente));
};
// Cristal de cinco faces, da base até a ponta.
function bonecoCristal(E,cor,x,y,z,dx,dy,dz,l,r){
  const n=Math.hypot(dx,dy,dz),p=t=>[x+dx/n*l*t,y+dy/n*l*t,z+dz/n*l*t];
  E.tube(cor,[[...p(0),r*.72],[...p(.52),r],[...p(1),.004]],5);
}
const bonecoSuave=(v,a,b)=>THREE.MathUtils.smoothstep(v,a,b);
// Mola curta para pano, corrente e lanterna. Guarda posição e velocidade em s.
function bonecoMola(s,alvo,dt,rigidez=70,freio=9){
  const h=Math.min(dt,.034);
  s.v+=(rigidez*(alvo-s.x)-freio*s.v)*h;s.x+=s.v*h;
  return s.x;
}
// Pose em canais de três números, sempre no espaço do corpo: mãos e pés têm alvo e os cotovelos e joelhos se ajustam.
// A é o lado direito do personagem (x negativo) e B o esquerdo. extra guarda queixo e giro dos cotovelos.
const BONECO_CANAIS=['quadril','bacia','torso','cabeca','maoA','giraA','maoB','giraB','peA','rotA','peB','rotB','extra'];
function bonecoPose(base,muda={}){
  const p=base?Float32Array.from(base):new Float32Array(BONECO_CANAIS.length*3);
  for(const k in muda)p.set(muda[k],BONECO_CANAIS.indexOf(k)*3);
  return p;
}
const bonecoMistura=(p,a,b,k)=>{for(let i=0;i<p.length;i++)p[i]=a[i]+(b[i]-a[i])*k;return p;};
// chaves: [[instante,pose,curva]]. A curva vale para a chegada àquela chave.
function bonecoLinha(p,chaves,t){
  let i=1;
  while(i<chaves.length-1&&t>chaves[i][0])i++;
  const a=chaves[i-1],b=chaves[i],k=clamp((t-a[0])/(b[0]-a[0]),0,1);
  return bonecoMistura(p,a[1],b[1],(b[2]||BONECO_CURVA.suave)(k));
}
const BONECO_CURVA={suave:k=>k*k*(3-2*k),cai:k=>k*k,solta:k=>1-(1-k)**3};
const bonecoMembro=(()=>{
  const d=new THREE.Vector3(),baixo=new THREE.Vector3(0,-1,0),eixoX=new THREE.Vector3(1,0,0);
  const alto=new THREE.Quaternion(),q=new THREE.Quaternion(),inv=new THREE.Quaternion();
  // Dobra um membro de dois ossos até o alvo. dobra 1 leva a junta à frente e -1 para trás.
  return (cima,meio,ponta,qPai,origem,x,y,z,a,b,dobra,giro,qPonta)=>{
    d.set(x-origem.x,y-origem.y,z-origem.z);
    const r=clamp(d.length(),Math.abs(a-b)+.02,a+b-.003);
    d.normalize();
    alto.setFromUnitVectors(baixo,d).premultiply(q.setFromAxisAngle(d,giro))
      .multiply(q.setFromAxisAngle(eixoX,-dobra*Math.acos(clamp((a*a+r*r-b*b)/(2*a*r),-1,1))));
    cima.quaternion.copy(inv.copy(qPai).invert()).multiply(alto);
    meio.quaternion.setFromAxisAngle(eixoX,dobra*(Math.PI-Math.acos(clamp((a*a+b*b-r*r)/(2*a*b),-1,1))));
    ponta.quaternion.copy(alto.multiply(meio.quaternion).invert()).multiply(qPonta);
  };
})();
// med: {braco:[a,b], perna:[a,b], tornozelo, ciclo, apoio, largura, ergue}. Sem perna o corpo flutua.
function bonecoMarionete(b,med,base){
  const {o,root}=b,P=Float32Array.from(base),C=Float32Array.from(base);
  const qB=new THREE.Quaternion(),qT=new THREE.Quaternion(),qp=new THREE.Quaternion(),e=new THREE.Euler();
  const pB=new THREE.Vector3(),pT=new THREE.Vector3(),v=new THREE.Vector3();
  const rot=(q,i,ordem='YXZ')=>q.setFromEuler(e.set(C[i],C[i+1],C[i+2],ordem));
  const m={P,C,qB,qT,ritmo:0,anda:0,ultimo:null,giro:null,
    chega(alvo,dt,taxa){const k=1-Math.exp(-taxa*dt);for(let i=0;i<P.length;i++)P[i]+=(alvo[i]-P[i])*k;C.set(P);},
    // Passada pela distância percorrida. O pé de apoio recua na velocidade do corpo e por isso fica no lugar.
    passos(inimigo,dt){
      // A IA balança a altura de quem não tem pernas catalogadas. Aqui o pé é que marca o chão.
      inimigo.pos.y=0;
      const s=inimigo.walk-(m.ultimo??inimigo.walk),face=inimigo.mesh.rotation.y;m.ultimo=inimigo.walk;
      const vira=Math.abs(((face-(m.giro??face)+Math.PI*3)%TAU)-Math.PI);m.giro=face;
      m.vel=dt>0?s/dt:0;
      const gira=dt>0&&vira/dt>1.1&&s<1e-5;
      m.anda+=s/root.scale.x+(gira?vira*.3:0);
      m.ritmo+=((s>1e-5?1:gira?.45:0)-m.ritmo)*(1-Math.exp(-13*dt));
      const L=med.ciclo,D=med.apoio,A=L*D/2,r=m.ritmo;
      if(r<.01||!med.perna)return;
      for(let f=0;f<2;f++){
        const fase=((m.anda/L+f*.5)%1+1)%1,i=24+f*6,ar=(fase-D)/(1-D),lado=f?1:-1;
        const z=fase<D?A*(1-2*fase/D):-A+2*A*bonecoSuave(ar,0,1);
        const sobe=fase<D?0:med.ergue*Math.sin(Math.PI*ar);
        const ponta=fase<D?.75*bonecoSuave(fase/D,.72,1):ar<.55?.75*(1-ar/.55):-.35*Math.sin((ar-.55)/.45*Math.PI);
        const mix=(k,x)=>C[k]+=(x-C[k])*r;
        mix(i,lado*med.largura);mix(i+1,sobe);mix(i+2,z);mix(i+3,ponta);mix(i+4,lado*.12);mix(i+5,0);
      }
      const t=m.anda/L*TAU;
      C[1]+=r*(med.balanca*Math.cos(2*t-.9));
      C[4]+=r*.17*Math.cos(t);C[7]-=r*.3*Math.cos(t);C[10]+=r*.13*Math.cos(t);C[5]+=r*.05*Math.sin(t);
      C[14]-=r*med.bracos*Math.cos(t);C[20]+=r*med.bracos*Math.cos(t);
    },
    // Reação curta ao golpe. Durante um ataque a pose continua legível.
    golpe(inimigo,dt,peso=1){
      const k=bonecoSuave(inimigo.recoil||0,0,.24)*peso*(inimigo.technique||inimigo.prep?.4:1);
      inimigo.recoil=Math.max(0,(inimigo.recoil||0)-dt);
      C[2]-=.13*k;C[1]-=.05*k;C[6]-=.42*k;C[7]+=.3*k;C[9]-=.35*k;C[11]+=.22*k;C[36]+=.35*k;
      C[14]-=.18*k;C[13]+=.08*k;C[20]-=.22*k;C[19]+=.12*k;C[18]+=.08*k;
      return k;
    },
    aplica(){
      rot(qB,3);pB.set(C[0],C[1],C[2]);
      o.bacia.position.set(pB.x,pB.y-.88,pB.z);o.bacia.quaternion.copy(qB);
      rot(o.torso.quaternion,6);qT.copy(qB).multiply(o.torso.quaternion);
      pT.copy(o.torso.position).applyQuaternion(qB).add(pB);
      rot(o.cabeca.quaternion,9);
      if(o.queixo)o.queixo.rotation.x=C[36];
      for(let f=0;f<2;f++){
        const l=f?'B':'A',i=12+f*6,c=o['braco'+l];
        v.copy(c.position).applyQuaternion(qT).add(pT);
        bonecoMembro(c,o['ante'+l],o['mao'+l],qT,v,C[i],C[i+1],C[i+2],...(med['braco'+l]||med.braco),-1,C[37+f],rot(qp,i+3));
      }
      if(!med.perna)return;
      for(let f=0;f<2;f++){
        const l=f?'B':'A',i=24+f*6,c=o['coxa'+l],ponta=C[i+3];
        v.copy(c.position).applyQuaternion(qB).add(pB);
        bonecoMembro(c,o['canela'+l],o['pe'+l],qB,v,C[i],C[i+1]+med.tornozelo+med.sola*Math.max(0,Math.sin(ponta)),C[i+2],
          ...med.perna,1,f?-med.joelho:med.joelho,rot(qp,i+3));
      }
    },
    // Saiote acompanha a coxa mais adiantada, com atraso de tecido.
    saia(dt,f=m.saiaF??={x:0,v:0},t=m.saiaT??={x:0,v:0}){
      const z=c=>{v.set(0,-1,0).applyQuaternion(c.quaternion);return Math.atan2(v.z,-v.y);};
      const a=z(o.coxaA),b=z(o.coxaB);
      o.saiaF.rotation.x=-bonecoMola(f,clamp(Math.max(a,b)*.9,-.1,1.5),dt,190,17);
      o.saiaT.rotation.x=-bonecoMola(t,clamp(Math.min(a,b)*.9-C[3]*.2-.12*m.ritmo,-1.2,.25),dt,150,13);
    },
    olha(inimigo){
      const d=((inimigo.face-inimigo.mesh.rotation.y+Math.PI*3)%TAU)-Math.PI;
      C[10]+=clamp(d,-.6,.6);
    }
  };
  return m;
}

/* ---------- caveira comum ao Esqueleto e ao Necromante ---------- */
function bonecoCaveira(peca,cabeca,queixo,cor,luz,escala=1){
  const {osso,claro,sombra,fundo}=cor,k=escala;
  const S=fn=>E=>{const m=E.mark();fn(E);E.transform(m,(x,y,z)=>[x*k,y*k,z*k]);};
  peca(cabeca,S(E=>{
    for(let i=0;i<3;i++)E.oval(i%2?osso:sombra,0,-.035+i*.045,-.015+i*.008,.047,.024,.048,6);
    E.loft(osso,[[0,.1,-.02,.1,.12],[0,.17,-.035,.152,.175],[0,.262,-.045,.18,.2],[0,.352,-.052,.152,.168],[0,.412,-.058,.078,.09]],10);
    E.loft(osso,[[0,.045,.098,.06,.052],[0,.1,.1,.082,.07],[0,.165,.088,.118,.085],[0,.24,.08,.136,.098]],8);
    for(const s of [-1,1]){
      E.oval(fundo,s*.068,.176,.153,.05,.046,.034,8);
      E.tube(claro,[[s*.012,.216,.186,.021],[s*.075,.243,.176,.03],[s*.14,.214,.118,.022]],5);
      E.tube(claro,[[s*.046,.118,.158,.016],[s*.115,.125,.12,.027],[s*.152,.158,.035,.017]],5);
      E.oval(sombra,s*.166,.2,.02,.016,.045,.055,6);
    }
    E.panel(fundo,0,.112,.163,[[0,.045],[.026,-.012],[.006,-.004],[0,-.013],[-.006,-.004],[-.026,-.012]],.012);
    for(let i=-2;i<=2;i++)E.panel(claro,i*.025,.043,.146-.007*Math.abs(i),[[-.01,-.022],[.01,-.022],[.0115,.017],[-.0115,.017]],.014);
    E.tube(fundo,[[.05,.29,.148,.004],[.072,.335,.12,.008],[.05,.372,.075,.007],[.085,.4,.03,.003]],4);
  }));
  peca(cabeca,S(E=>{for(const s of [-1,1])E.tube(luz,[[s*.044,.166,.188,.007],[s*.066,.172,.19,.014],[s*.092,.184,.178,.006]],5);}),{brilho:1.5});
  peca(queixo,S(E=>{
    E.tube(osso,[[-.128,.04,-.03,.018],[-.112,-.045,.02,.024],[-.05,-.075,.095,.029],[.05,-.075,.095,.029],[.112,-.045,.02,.024],[.128,.04,-.03,.018]],6);
    E.oval(claro,0,-.082,.112,.04,.025,.024,6);
    for(let i=-2;i<=2;i++)E.panel(claro,i*.022,-.04,.1-.007*Math.abs(i),[[-.009,-.014],[.009,-.014],[.008,.013],[-.008,.013]],.012);
  }));
}

/* ---------- Esqueleto ---------- */
const PEDRA_OSSO={
  ossos:{bacia:[null,0,.9,0],torso:['bacia',0,1,0],cabeca:['torso',0,1.51,.05],queixo:['cabeca',0,1.61,.06],
    bracoA:['torso',-.26,1.42,0],anteA:['bracoA',-.26,1.1,0],maoA:['anteA',-.26,.82,0],
    bracoB:['torso',.26,1.42,0],anteB:['bracoB',.26,1.1,0],maoB:['anteB',.26,.82,0],
    coxaA:['bacia',-.115,.88,0],canelaA:['coxaA',-.115,.47,0],peA:['canelaA',-.115,.09,0],
    coxaB:['bacia',.115,.88,0],canelaB:['coxaB',.115,.47,0],peB:['canelaB',.115,.09,0],
    saiaF:['bacia',0,.93,.08],saiaT:['bacia',0,.93,-.08],
    cauda1:['torso',.1,1.47,-.15],cauda2:['cauda1',.1,1.47,-.45],cauda3:['cauda2',.1,1.47,-.75]},
  med:{braco:[.32,.28],perna:[.41,.38],tornozelo:.09,sola:.15,ciclo:1.74,apoio:.5,largura:.12,ergue:.17,balanca:.03,bracos:.14,joelho:.3}
};
function pedraEscultOsso(peca){
  const osso=0xE6D6B8,claro=0xF6EBD2,sombra=0xA8926F,fundo=0x1B131C;
  const couro=0x6B4028,escuro=0x3F2622,cinza=0x5E5562,cinzaL=0x7C7180,ferrugem=0x8C4A2A,ferrugemE=0x5C2F1E,latao=0xEAAF58;
  const aco=0x8992A6,fio=0xE1DAD1;
  bonecoCaveira(peca,'cabeca','queixo',{osso,claro,sombra,fundo},0xFF7A14,.9);
  peca('torso',E=>{
    for(let i=0;i<7;i++)E.oval(i%2?osso:sombra,0,-.02+.075*i,-.05-.05*Math.sin(i/6*Math.PI),.044,.032,.052,6);
    [.14,.185,.2,.185].forEach((w,i)=>{
      const y=.4-.083*i;
      for(const s of [-1,1])E.tube(i%2?osso:claro,[[0,y+.035,-.11,.02],[s*w*.8,y+.03,-.12,.027],[s*w*1.06,y-.012,0,.031],[s*w*.82,y-.055,.115,.028],[s*.03,y-.055,.158,.02]],5);
    });
    E.loft(claro,[[0,.075,.14,.014,.012],[0,.17,.158,.036,.024],[0,.33,.15,.042,.024],[0,.42,.11,.055,.026]],6);
    for(const s of [-1,1]){
      E.tube(osso,[[s*.03,.43,.11,.022],[s*.14,.46,.09,.025],[s*.235,.42,.005,.03]],5);
      E.oval(osso,s*.15,.35,-.135,.075,.1,.026,6);
    }
  });
  // Cachecol cinza rasgado, mais caído sobre o ombro direito.
  peca('torso',E=>{
    const anel=(cor,y,r,g,inc)=>E.tube(cor,Array.from({length:11},(_,i)=>{const a=i/10*TAU;return [Math.sin(a)*r*1.12,y-inc*Math.cos(a)+.012*Math.sin(3*a),Math.cos(a)*r,g*(1+.18*Math.sin(2*a+1))];}),6);
    anel(cinza,.485,.145,.055,.05);anel(cinzaL,.54,.12,.045,.045);
    bonecoPano(E,cinza,22,3,(u,v)=>{
      const a=u*TAU,lado=Math.max(0,-Math.sin(a-.35)),tras=Math.max(0,-Math.cos(a)),r=.135+.075*v+v*(.125*lado+.04*tras);
      return [Math.sin(a)*r*1.12,.535-.03*v-.02*v*v-(.16*lado+.15*tras)*v**2.6+.04*lado*Math.sin(Math.PI*Math.min(1,v*1.1))+.055*(v>.99?bonecoRasgo(u,11,3):0)+.018*Math.cos(6*a)*v,Math.cos(a)*r*.95];
    },.02);
    bonecoPano(E,cinzaL,8,3,(u,v)=>{
      const a=-2.5+u*1.7,r=.15+.13*v;
      return [Math.sin(a)*r*1.2,.535-.05*v-.13*v*v+.08*(v>.99?bonecoRasgo(u,4,9):0),Math.cos(a)*r];
    },.02);
    E.clasp(.075,.475,.2,.034,.034,latao,escuro);
  });
  for(const [cor,lado,larg,sem,q] of [[ferrugem,-.02,.2,1,0],[ferrugemE,.075,.13,7,-.07]])peca('cauda1',E=>{
    bonecoPano(E,cor,4,10,(u,v)=>[lado+(u-.5)*larg*(.55+.75*v)+.05*Math.sin(5*v+sem),q-.02*v+.055*Math.sin(7*v+sem)+.045*Math.cos(6*u+2*v),
      -v*(sem>1?.74:.98)-(v>.99?.16*(bonecoRasgo(u,2,sem)-.4):0)],.016);
  },{peso:(x,y,z)=>{const d=-.15-z;return d<.3?['cauda1',1-bonecoSuave(d,.12,.42),'cauda2']:['cauda2',1-bonecoSuave(d,.42,.74),'cauda3'];}});
  peca('bacia',E=>{
    for(const s of [-1,1]){E.oval(osso,s*.085,.025,-.01,.085,.075,.075,7);E.oval(claro,s*.115,-.02,0,.05,.05,.05,6);}
    E.loft(couro,[[0,.03,0,.172,.135],[0,.075,0,.18,.142],[0,.115,0,.168,.13]],10);
    E.band(escuro,.028,.178,.14,.018);
    E.clasp(.02,.073,.138,.05,.042,latao,escuro);
    for(const s of [-1,1])E.oval(latao,s*.11,.075,.115,.013,.013,.014,5);
    E.loft(couro,[[-.185,-.055,.03,.045,.062],[-.19,.045,.03,.052,.07]],6);
    E.panel(escuro,-.2,0,.09,[[-.045,.05],[.045,.05],[.045,.012],[0,-.02],[-.045,.012]],.016);
  });
  for(const s of [1,-1])peca(s>0?'saiaF':'saiaT',E=>{
    const faixa=(cor,a0,a1,comp,r,dentes,sem)=>bonecoPano(E,cor,dentes*2,3,(u,v)=>{
      const a=a0+(a1-a0)*u,w=r+.1*v;
      return [Math.sin(a)*w*1.15,.09-comp*v+(v>.99?.13*(1-bonecoRasgo(u,dentes,sem)):0),s*Math.cos(a)*w-s*.08+.02*Math.sin(9*u+sem)*v];
    },.016);
    faixa(cinza,-1.75,1.75,.3,.15,6,2+s);
    faixa(cinzaL,-1.2,-.25,.3,.165,2,5+s);
    faixa(ferrugem,.05,1.15,.42,.17,3,8+s);
    if(s>0)faixa(ferrugemE,-.2,.2,.37,.178,1,4);
  },{peso:(x,y)=>['bacia',bonecoSuave(y,.74,.99),s>0?'saiaF':'saiaT']});
  const longo=(E,L,a,b,x=0,z=0)=>E.tube(osso,[[x,-L-.005,z,b*.9],[x,-L+.04,z,b],[x,-L+.1,z,a],[x,-.1,z,a],[x,-.045,z,b],[x,.02,z,b*.8]],6);
  for(const s of [-1,1]){
    const l=s<0?'A':'B';
    peca('braco'+l,E=>{longo(E,.32,.027,.047);E.oval(claro,0,-.01,0,.056,.05,.056,7);});
    peca('ante'+l,E=>{
      E.tube(osso,[[-.02,-.28,0,.022],[-.022,-.14,.005,.02],[-.012,.005,0,.036]],5);
      E.tube(sombra,[[.026,-.28,0,.02],[.03,-.14,-.01,.017],[.02,0,-.02,.03]],5);
      E.loft(couro,[[0,-.262,0,.055,.055],[0,-.17,0,.066,.064],[0,-.085,0,.076,.073]],7);
      E.band(escuro,-.268,.061,.06,.028,0,0,7);E.band(escuro,-.115,.08,.077,.03,0,0,7);
      E.clasp(0,-.185,.062,.024,.02,latao,escuro);
    });
    peca('coxa'+l,E=>{longo(E,.41,.033,.056);E.oval(claro,0,0,0,.062,.06,.062,7);});
    peca('canela'+l,E=>{
      longo(E,.38,.028,.052);
      E.tube(sombra,[[s*.036,-.33,-.01,.016],[s*.045,-.2,-.012,.014],[s*.03,-.03,-.01,.022]],5);
      E.oval(claro,0,.015,.048,.044,.05,.03,6);
      E.loft(couro,[[0,-.37,0,.066,.075],[0,-.27,0,.062,.066],[0,-.15,0,.078,.08]],7);
      for(const y of [-.33,-.245])E.loft(escuro,[[0,y,0,.072,.076],[0,y+.03,0,.071,.075]],7);
      E.loft(0x8A5636,[[0,-.165,0,.09,.092],[0,-.118,0,.084,.086]],7);
    });
    peca('pe'+l,E=>{
      E.loft(escuro,[[0,-.09,.035,.066,.115],[0,-.062,.035,.069,.12]],8);
      E.loft(couro,[[0,-.064,.03,.062,.108],[0,-.012,.015,.06,.09],[0,.04,0,.062,.068]],8);
      for(let i=-1;i<=1;i++){E.oval(osso,i*.036+s*.004,-.058,.155-.012*Math.abs(i),.018,.02,.034,5);}
      E.oval(claro,0,-.03,.105,.05,.025,.03,6);
    });
  }
  peca('maoA',E=>{
    E.oval(osso,0,-.04,0,.036,.045,.046,6);
    for(let i=0;i<4;i++)E.tube(i%2?osso:claro,[[-.03,-.045,-.034+i*.024,.013],[-.036,-.08,-.034+i*.024,.014],[.002,-.098,-.034+i*.024,.013],[.028,-.075,-.034+i*.024,.011]],4);
    E.tube(osso,[[.02,-.035,.03,.014],[.036,-.058,.055,.012],[.01,-.078,.062,.011]],4);
    // Sabre curvo: aço gasto, fio claro com dentes e guarda de latão.
    E.tube(couro,[[0,-.068,-.09,.021],[0,-.066,.09,.023]],6);
    E.oval(latao,0,-.068,-.108,.03,.032,.026,6);
    E.tube(latao,[[0,-.07,-.105,.012],[0,-.135,-.07,.015],[0,-.155,.02,.016],[0,-.125,.095,.017]],5);
    const m=E.mark(),giz=p=>p.map(([z,y])=>[y-.066,z]);
    E.panel(latao,0,0,-.045,giz([[.088,.075],[.1,.09],[.122,.03],[.122,-.05],[.1,-.085],[.086,-.06]]),.09);
    E.panel(aco,0,0,-.015,giz([[.115,.036],[.4,.022],[.66,.05],[.86,.125],[1.03,.245],[.93,.08],[.76,-.03],[.45,-.055],[.115,-.03]]),.03);
    E.panel(fio,0,0,-.006,giz([[.12,0],[.45,.0],[.86,.1],[1.06,.262],[1.0,.1],[.9,-.01],[.8,-.068],[.775,-.036],[.74,-.092],[.56,-.108],[.53,-.068],[.5,-.104],[.3,-.08],[.12,-.046]]),.012);
    E.transform(m,(x,y,z)=>[z,x,y]);
  });
  peca('maoB',E=>{
    E.oval(osso,0,-.045,0,.03,.045,.046,6);
    for(let i=0;i<4;i++){const z=-.036+i*.025;E.tube(i%2?osso:claro,[[0,-.075,z,.014],[-.008,-.12,z*1.35,.012],[-.035,-.158,z*1.5,.011],[-.062,-.172,z*1.5,.005]],4);}
    E.tube(osso,[[-.01,-.04,.038,.014],[-.03,-.07,.07,.012],[-.058,-.098,.075,.005]],4);
  });
}
PEDRA_ATORES.osso=()=>{
  const b=prisaoBoneco('osso',.68,()=>pedraBoneco('osso',PEDRA_OSSO.ossos,pedraEscultOsso,.62)),{root,o}=b;
  const base=bonecoPose(null,{quadril:[0,.76,-.03],bacia:[.16,.3,0],torso:[.24,-.12,.03],cabeca:[-.36,-.18,-.04],
    maoA:[-.47,.82,.2],giraA:[.42,-.42,.5],maoB:[.42,.9,.24],giraB:[-.75,.1,-.3],
    peA:[-.2,0,.2],rotA:[0,-.2,0],peB:[.2,0,-.26],rotB:[.12,.65,0],extra:[.05,-.45,.5]});
  const corre=bonecoPose(base,{quadril:[0,.755,0],bacia:[.24,0,0],torso:[.36,.05,0],cabeca:[-.5,0,0],
    maoA:[-.45,.86,-.02],giraA:[.25,-.5,.5],maoB:[.36,1,.3],giraB:[-1.1,0,-.2]});
  const arma=bonecoPose(base,{quadril:[-.05,.68,-.17],bacia:[.06,-.35,0],torso:[-.02,-.62,-.1],cabeca:[-.08,.85,0],
    maoA:[-.5,1.62,-.2],giraA:[-2.1,-.35,.4],maoB:[.3,1.24,.5],giraB:[-1.5,-.2,0],
    peA:[-.22,0,.12],peB:[.2,0,-.34],extra:[-.05,-.9,.6]});
  const toca=bonecoPose(base,{quadril:[.02,.65,.2],bacia:[.24,-.12,0],torso:[.4,-.2,.05],cabeca:[-.5,.25,0],
    maoA:[-.3,1.12,.72],giraA:[.02,-.5,1.35],maoB:[.44,1,.05],giraB:[-.4,.3,-.6],
    peA:[-.18,0,.56],peB:[.2,0,-.34],rotB:[.55,.5,0],extra:[.42,-.8,.6]});
  const corta=bonecoPose(toca,{quadril:[.06,.62,.24],bacia:[.28,.4,0],torso:[.42,.55,.08],cabeca:[-.5,-.7,0],
    maoA:[.36,.86,.62],giraA:[.2,1.25,1.5],maoB:[.42,.95,-.32],giraB:[.7,.3,-.7]});
  const tonto=bonecoPose(base,{quadril:[0,.7,-.05],bacia:[.2,.1,0],torso:[.5,.05,0],cabeca:[.35,.1,.2],
    maoA:[-.36,.62,.22],giraA:[.9,-.2,.2],maoB:[.34,.6,.24],giraB:[-.1,0,0],peA:[-.2,0,.1],peB:[.2,0,-.12],extra:[.3,0,0]});
  const alvo=bonecoPose(base),m=bonecoMarionete(b,PEDRA_OSSO.med,base),fita=[1,2,3].map(()=>({x:-.4,v:0})),lado={x:0,v:0};
  let fase=0,ultimaY=null;
  root.userData.orderPose=(e,dt)=>{
    const t=e.technique,aviso=t?.stages[t.index]?.warn??.58;
    let taxa=13;
    if(e.st.stun>0){bonecoMistura(alvo,tonto,tonto,0);alvo[6]+=.08*Math.sin(S.clock*5+e.wob);alvo[8]=.16*Math.sin(S.clock*3.4+e.wob);alvo[11]+=.2*Math.sin(S.clock*4+e.wob);}
    else if(t){
      taxa=42;
      if(!t.struck){
        const k=t.elapsed/aviso;
        bonecoLinha(alvo,[[0,base],[.5,arma,BONECO_CURVA.solta],[.8,arma],[1,toca,BONECO_CURVA.cai]],k);
        // Um tremor curto segura a tensão antes de soltar.
        if(k>.45&&k<.8)alvo[13]+=.02*Math.sin(k*70);
      }else{
        const s=t.recover?.24+1.05-t.recover:t.elapsed-aviso;
        bonecoLinha(alvo,[[0,toca],[.13,corta,BONECO_CURVA.solta],[.42,corta],[1.05,base]],s);
        if(fase!==2)pedraSom('osso-ataque',{x:e.pos.x,z:e.pos.z});
      }
    }else bonecoMistura(alvo,base,corre,m.ritmo);
    fase=t?t.struck?2:1:0;
    if(!t&&e.st.stun<=0){
      const r=Math.sin(S.clock*2.6+e.wob);
      alvo[1]+=.012*r;alvo[6]+=.025*r;alvo[13]+=.018*r;alvo[19]+=.02*Math.sin(S.clock*2.6+e.wob-.6);alvo[11]+=.05*Math.sin(S.clock*1.3+e.wob);
    }
    m.chega(alvo,dt,taxa);
    m.passos(e,dt);m.golpe(e,dt);m.olha(e);m.aplica();m.saia(dt);
    // A faixa cai parada e abre com a corrida. Cada trecho chega depois do anterior.
    const y=root.rotation.y,gira=dt>0?clamp((((y-(ultimaY??y)+Math.PI*3)%TAU)-Math.PI)/dt,-6,6):0;ultimaY=y;
    bonecoMola(lado,-gira*.09+(m.C[7]-m.P[7])*.4,dt,60,8);
    fita.forEach((f,i)=>{
      const vento=m.ritmo*(.1+.16*Math.sin(S.clock*9-i*1.4+e.wob))+(1-m.ritmo)*.05*Math.sin(S.clock*2-i+e.wob);
      const x=bonecoMola(f,[-.62,-.38,-.2][i]*(1-m.ritmo*.95)-(i?0:.62*(m.C[3]+m.C[6])*m.ritmo+.4*(m.C[3]+m.C[6]-.4)*(1-m.ritmo))+vento,dt,[90,60,45][i],[10,8,7][i]);
      o['cauda'+(i+1)].rotation.set(x,lado.x*(1+i*.5),0);
    });
    b.mat.userData.luz.value=t&&!t.struck?1.7:e.st.stun>0?.35:1+.12*Math.sin(S.clock*3+e.wob);
  };
  m.aplica();
  // Cada articulação cede em seu tempo, das pernas para cima, e o crânio rola um pouco.
  root.userData.quedaDur=1.5;
  let pecas;
  const cai=(e,q)=>{
    root.updateWorldMatrix(true,true);
    const chao=-.88,um=(nome,espera,cx,cz,altura,rot,meio)=>{
      const n=o[nome];b.salto.attach(n);
      const q1=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ'));
      const fim=new THREE.Vector3(...meio).applyQuaternion(q1).negate();
      fim.x+=cx+q.lx*.3;fim.z+=cz+q.lz*.3;fim.y=chao+altura;
      const p0=n.position.clone(),h=Math.max(.02,p0.y-fim.y);
      return {n,p0,longe:new THREE.Vector3(...meio).multiplyScalar(nome==='maoA'?2.6:2),q0:n.quaternion.clone(),p1:fim,q1,espera,dura:Math.sqrt(2*h/15)};
    };
    const L=q.lado,deita=Math.PI/2;
    pecas=[
      um('maoA',.03,-.46,.22,.05,[0,-.5+.3*L,deita],[0,-.07,.4]),
      um('maoB',.08,.42,.3,.05,[.1,.6,-deita],[0,-.08,0]),
      um('anteA',.06,-.4,-.1,.07,[0,.9,-deita],[0,-.14,0]),
      um('anteB',.1,.36,.02,.07,[0,-.7,deita],[0,-.14,0]),
      um('bracoA',.07,-.2,.3,.052,[0,.35,-deita],[0,-.16,0]),
      um('bracoB',.11,.22,-.3,.052,[0,2.2,deita],[0,-.16,0]),
      um('canelaA',.03,-.3,.44,.078,[0,-.55,-deita],[0,-.2,0]),
      um('canelaB',.07,.4,-.12,.078,[0,1.1,deita],[0,-.2,0]),
      um('coxaA',0,-.16,.1,.058,[0,-1.2,-deita],[0,-.2,0]),
      um('coxaB',.03,.2,.24,.058,[0,.5,deita],[0,-.2,0]),
      um('bacia',.01,.02,.06,.12,[-.35,.4*L,.1],[0,0,0]),
      um('torso',.03,.02,-.2,.15,[-1.36,.35*L,.08*L],[0,.25,0]),
      um('cabeca',.1,.1*L,.2,.085,[-.3,.5*L,-1.15*L],[0,.23,-.04])
    ];
    pecas.at(-1).rola=L;
  };
  const giro=new THREE.Quaternion(),frente=new THREE.Vector3(0,0,1),centro=new THREE.Vector3(),c0=new THREE.Vector3(),vira=new THREE.Quaternion(),solto=new THREE.Euler();
  let sons=0,pano;
  root.userData.queda=(e,t,q)=>{
    if(!pecas){
      cai(e,q);
      sons=0;
    }
    b.mat.userData.luz.value=1-bonecoSuave(t,.05,.6);
    for(const p of pecas){
      const s=t-p.espera,k=clamp(s/p.dura,0,1),pos=p.n.position;
      const bate=clamp((s-p.dura)/.2,0,1),quica=.055*Math.sin(Math.PI*bate)*(p.dura>.2?1:.4);
      const passo=clamp(s/(p.dura*1.15),0,1);
      p.n.quaternion.copy(p.q0).slerp(p.q1,bonecoSuave(passo,0,1));
      pos.x=p.p0.x+(p.p1.x-p.p0.x)*passo;pos.z=p.p0.z+(p.p1.z-p.p0.z)*passo;
      pos.y=p.p0.y+(p.p1.y-p.p0.y)*k*k+quica;
      // A ponta que gira para baixo empurra a peça em vez de atravessar o piso.
      if(!p.rola)pos.y=Math.max(pos.y,-.85-c0.copy(p.longe).applyQuaternion(p.n.quaternion).y);
      if(p.rola&&s>0){
        const r=.18,volta=1-(1-clamp((s-p.dura)/.75,0,1))**2,ang=(1-volta)*1.9*p.rola;
        giro.setFromAxisAngle(frente,ang*clamp(s/p.dura,0,1));
        c0.set(0,.23,-.04);centro.copy(c0).applyQuaternion(p.n.quaternion).add(pos);
        p.n.quaternion.premultiply(giro);
        centro.x+=(1-volta)*1.9*p.rola*r*clamp(s/p.dura,0,1);
        pos.copy(centro).sub(c0.applyQuaternion(p.n.quaternion));
      }
    }
    o.saiaF.rotation.x+=(-1.15-o.saiaF.rotation.x)*bonecoSuave(t,.1,.5);
    o.saiaT.rotation.x+=(1.6-o.saiaT.rotation.x)*bonecoSuave(t,.1,.5);
    o.queixo.rotation.x=.5*bonecoSuave(t,.1,.5);
    // A faixa sobe com a queda e depois se estende rente ao piso, qualquer que seja o giro do tronco.
    if(!pano)pano=[1,2,3].map(i=>o['cauda'+i].quaternion.clone());
    const cede=bonecoSuave(t,0,.16),pousa=bonecoSuave(t,.3,.85);
    giro.setFromEuler(solto.set(.95*(1-pousa)+.13,.35*q.lado,0,'YXZ'));
    o.cauda1.quaternion.copy(pano[0]).slerp(vira.copy(o.torso.quaternion).invert().multiply(giro),cede);
    for(const i of [2,3])o['cauda'+i].quaternion.copy(pano[i-1]).slerp(vira.identity(),cede);
    const x=root.position.x,z=root.position.z;
    if(sons<1&&t>.3){sons=1;pedraSom('queda-osso',{x,z});emit(x,.12,z,0xb9a78c,7,{speed:1.6,up:1.1,life:.4,size:.42});}
    if(sons<2&&t>.36){sons=2;pedraSom('queda-metal',{x,z,vol:.6,tom:1.2});}
    if(sons<3&&t>.55){sons=3;pedraSom('queda-osso',{x,z,vol:.6,tom:1.25});}
  };
  return root;
};

/* ---------- Corrompido ---------- */
const PEDRA_PRESO={
  ossos:{bacia:[null,0,.84,0],torso:['bacia',0,.94,0],cabeca:['torso',.03,1.45,.08],queixo:['cabeca',.03,1.51,.17],
    bracoA:['torso',-.4,1.38,0],anteA:['bracoA',-.4,.99,0],maoA:['anteA',-.4,.64,0],
    bracoB:['torso',.35,1.36,0],anteB:['bracoB',.35,.95,0],maoB:['anteB',.35,.55,0],
    coxaA:['bacia',-.17,.8,0],canelaA:['coxaA',-.17,.44,0],peA:['canelaA',-.17,.09,0],
    coxaB:['bacia',.17,.8,0],canelaB:['coxaB',.17,.44,0],peB:['canelaB',.17,.09,0],
    saiaF:['bacia',0,.88,.1],saiaT:['bacia',0,.88,-.1],elo1:['bacia',.01,.84,.27],elo2:['elo1',.05,.62,.27]},
  med:{braco:[.39,.35],bracoB:[.41,.4],perna:[.36,.35],tornozelo:.09,sola:.17,ciclo:1.5,apoio:.58,largura:.19,ergue:.12,balanca:.035,bracos:.1,joelho:.35}
};
function pedraEscultPreso(peca){
  const pele=0x957A85,peleL=0xAE9196,peleE=0x69505F,fundo=0x24141F,ocre=0xA96F22,ocreL=0xC4862C,ocreE=0x6E4318;
  const ferro=0x68728D,ferroE=0x38374A,aro=0xD8D4CC,couro=0x674137,faixa=0x8A6A50,faixaL=0xAE8C68;
  const roxo=0x7A35B5,roxoL=0xB667F0,roxoE=0x4B1E7C;
  const perfil=[[-.06,.235,.185,0],[.1,.25,.2,.01],[.28,.34,.25,-.02],[.42,.39,.265,-.045],[.53,.27,.2,-.04]];
  const no=y=>{let i=1;while(i<perfil.length-1&&y>perfil[i][0])i++;const a=perfil[i-1],b=perfil[i],k=clamp((y-a[0])/(b[0]-a[0]),0,1);return a.map((v,j)=>v+(b[j]-v)*k);};
  peca('torso',E=>{
    E.loft(pele,perfil.map(([y,w,d,z])=>[0,y,z,w,d]),10);
    for(const s of [-1,1]){
      E.oval(peleL,s*.13,.31,.17,.13,.085,.07,7);
      E.oval(peleE,s*.07,.13,.175,.055,.05,.03,6);E.oval(pele,s*.07,.03,.175,.05,.045,.03,6);
    }
    E.loft(pele,[[.02,.47,-.02,.16,.15],[.03,.58,.05,.1,.105]],8);
    E.oval(pele,-.2,.42,-.13,.24,.2,.2,8);
    for(let i=0;i<4;i++)E.oval(peleL,-.01,.5-i*.075,-.235-.015*Math.sin(i),.035,.03,.04,5);
  });
  peca('torso',E=>{
    // Túnica sem mangas, aberta no peito e desfiada nos ombros.
    const veste=(cor,a0,a1,y0,y1,n,folga,sem)=>bonecoPano(E,cor,n*2,5,(u,v)=>{
      const a=a0+(a1-a0)*u,borda=bonecoRasgo(u,n,sem),y=y1-(y1-y0)*v,[,w,d,z]=no(y);
      const corc=Math.max(0,-Math.sin(a))*Math.max(0,-Math.cos(a)*.7+.3)*bonecoSuave(y,.15,.42)*.13;
      return [Math.sin(a)*(w+folga+corc),y+(v<.01?.09*borda-.03:0),z+Math.cos(a)*(d+folga+corc)];
    },.024);
    veste(ocre,.42,TAU-.42,-.06,.5,13,.03,2);
    veste(ocreE,.36,.62,-.04,.47,1,.045,3);veste(ocreE,TAU-.62,TAU-.36,-.04,.47,1,.045,5);
    veste(ocreL,2.2,3.2,.06,.3,3,.06,8);
    E.tube(couro,[[-.17,.12,.225,.012],[.02,.2,.235,.012],[.2,.12,.22,.012]],4);
    E.tube(couro,[[-.17,.21,.255,.012],[.03,.13,.235,.012],[.2,.22,.25,.012]],4);
  });
  peca('cabeca',E=>{
    E.loft(pele,[[0,-.03,.02,.085,.085],[0,.045,.055,.105,.12],[0,.11,.06,.14,.155],[0,.2,.03,.165,.185],[0,.285,-.005,.145,.165],[0,.35,-.03,.075,.09]],10);
    E.loft(peleL,[[0,.055,.15,.055,.05],[0,.1,.165,.075,.055],[0,.15,.15,.08,.06]],7);
    for(const s of [-1,1]){
      E.oval(fundo,s*.066,.158,.172,.045,.036,.034,7);
      E.tube(peleL,[[s*.008,.172,.216,.02],[s*.07,.206,.206,.028],[s*.135,.19,.13,.018]],5);
      E.tube(peleL,[[s*.04,.105,.195,.014],[s*.105,.11,.15,.026],[s*.145,.14,.06,.015]],5);
      E.tube(pele,[[s*.14,.09,.0,.028],[s*.185,.14,-.02,.032],[s*.2,.215,-.045,.007]],5);
      E.oval(peleE,s*.115,.055,.09,.03,.045,.05,5);
    }
    E.tube(pele,[[0,.165,.2,.014],[0,.118,.236,.025],[0,.1,.2,.012]],5);
    E.panel(fundo,0,.045,.19,[[-.055,-.03],[.055,-.03],[.062,.02],[0,.03],[-.062,.02]],.016);
    for(let i=-2;i<=2;i++)E.panel(0xE9D9B4,i*.023,.058,.2-.004*Math.abs(i),[[-.009,.013],[.009,.013],[0,i%2?-.026:-.014]],.012);
  });
  peca('cabeca',E=>{
    for(const s of [-1,1])E.oval(0xC66BFF,s*.064,.158,.202,.024,.016,.012,6);
  },{brilho:1.6});
  peca('cabeca',E=>{
    E.tube(roxoL,[[-.09,.21,.185,.004],[-.11,.255,.135,.009],[-.08,.31,.09,.009],[-.105,.335,.03,.007],[-.07,.35,-.02,.003]],4);
    E.tube(roxoL,[[-.11,.255,.135,.006],[-.15,.26,.07,.007],[-.165,.23,.01,.003]],4);
  },{brilho:.9});
  peca('queixo',E=>{
    E.tube(pele,[[-.12,.02,-.05,.03],[-.09,-.045,.02,.034],[-.035,-.07,.075,.034],[.035,-.07,.075,.034],[.09,-.045,.02,.034],[.12,.02,-.05,.03]],6);
    for(const i of [-1.6,-.6,.6,1.6])E.panel(0xE9D9B4,i*.025,-.035,.085-.008*Math.abs(i),[[-.009,-.016],[.009,-.016],[0,.022]],.012);
  });
  peca('bacia',E=>{
    E.loft(pele,[[0,-.08,0,.2,.17],[0,.08,0,.235,.19]],10);
    E.loft(couro,[[0,.01,0,.262,.215],[0,.06,0,.27,.222],[0,.105,0,.258,.21]],10);
    E.band(0x3B2527,.004,.268,.22,.016,0,0,10);
    E.clasp(-.03,.057,.216,.07,.055,ferro,ferroE);
    E.tube(aro,[[.05,.03,.225,.013],[.02,-.015,.245,.013],[.05,-.045,.25,.013],[.08,-.015,.245,.013],[.05,.03,.225,.013]],5);
    for(const s of [-1,1])for(const a of [.75,1.25,1.8])E.oval(ferro,s*Math.sin(a)*.268,.06,Math.cos(a)*.22,.018,.018,.018,5);
  });
  for(const s of [1,-1])peca(s>0?'saiaF':'saiaT',E=>{
    const faixaS=(cor,a0,a1,comp,r,n,sem)=>bonecoPano(E,cor,n*2,3,(u,v)=>{
      const a=a0+(a1-a0)*u,w=r+.09*v;
      return [Math.sin(a)*w*1.18,.03-comp*v+(v>.99?.14*(1-bonecoRasgo(u,n,sem)):0),s*Math.cos(a)*w-s*.1+.022*Math.sin(10*u+sem)*v];
    },.02);
    faixaS(ocreE,-1.72,1.72,.33,.2,6,1+s);
    faixaS(ocre,-1.5,-.15,.4,.216,3,4+s);faixaS(ocre,.3,1.6,.37,.216,3,7+s);
    faixaS(ocreL,-.35,.5,.43,.222,2,11+s);
  },{peso:(x,y)=>['bacia',bonecoSuave(y,.68,.9),s>0?'saiaF':'saiaT']});
  // Braço direito: carne inchada até a algema de ferro e o punho de cristal.
  peca('bracoA',E=>{
    E.oval(peleL,0,-.01,0,.165,.165,.165,8);
    E.loft(pele,[[0,-.42,.01,.095,.1],[0,-.28,.015,.13,.14],[0,-.12,0,.135,.145],[0,.02,0,.1,.1]],8);
    E.oval(peleL,.01,-.22,.085,.075,.1,.065,6);
  });
  peca('anteA',E=>{E.loft(pele,[[0,-.33,0,.17,.165],[0,-.16,0,.15,.15],[0,0,0,.105,.11],[0,.04,0,.07,.08]],8);
    E.oval(peleL,0,.005,-.085,.055,.055,.045,6);});
  peca('anteA',E=>{
    for(const [x,z,dx,dy,dz,l,r] of [[-.12,.03,-.5,1,.15,.34,.075],[-.05,.12,-.12,1,.55,.36,.085],[.08,.1,.35,1,.5,.26,.065],[-.1,-.1,-.4,1,-.5,.29,.07],[.1,-.07,.5,1,-.3,.22,.06]])
      bonecoCristal(E,Math.abs(x)>.09?roxo:roxoL,x,-.26,z,dx,dy,dz,l,r);
  },{brilho:.42});
  peca('maoA',E=>{
    E.loft(ferroE,[[0,-.112,0,.225,.215],[0,.108,0,.24,.23]],10);
    E.loft(ferro,[[0,-.075,0,.256,.246],[0,0,0,.272,.262],[0,.07,0,.262,.252]],10);
    E.band(aro,-.1,.262,.252,.03,0,0,10);E.band(aro,.066,.268,.258,.03,0,0,10);
    for(let i=0;i<10;i++){const a=(i+.5)/10*TAU;E.oval(i%5?ferro:aro,Math.sin(a)*.27,-.006,Math.cos(a)*.26,.03,.03,.03,5);}
    E.clasp(-.02,-.005,.258,.05,.05,ferroE,ferro);
  });
  peca('maoA',E=>{
    E.oval(roxoE,0,-.29,0,.215,.215,.205,7);
    // Dedos em blocos fechados, polegar e lascas nas costas da mão.
    const bloco=(cor,x,y,z,w,h,d,g)=>{const m=E.mark();E.loft(cor,[[0,-h,0,w*.62,d*.6],[0,-h*.45,0,w,d*.95],[0,h*.5,0,w*.94,d],[0,h,0,w*.5,d*.62]],5);
      const c=Math.cos(g),q=Math.sin(g);E.transform(m,(a,b,e)=>[x+a,y+b*c-e*q,z+b*q+e*c]);};
    for(let i=0;i<3;i++){
      const x=-.145+i*.145,h=i===1?.03:0;
      bloco(i%2?roxoL:roxo,x,-.25,.17+h*.6,.088,.12,.085,.35);
      bloco(i%2?roxo:roxoL,x*1.03,-.4-h,.17,.092,.09,.095,-.15);
      bloco(i%2?roxoL:roxoE,x*.95,-.47-h,.03,.085,.07,.1,.2);
    }
    bloco(roxoL,.225,-.3,.08,.075,.13,.08,-.5);
    for(const [x,y,z,dx,dy,dz,l,r] of [[-.16,-.24,-.05,-1,-.25,-.2,.22,.085],[-.08,-.28,-.14,-.3,-.5,-1,.22,.095],[.09,-.25,-.13,.4,-.2,-1,.2,.08],[-.17,-.36,.05,-1,-.8,.2,.16,.07],[.15,-.36,-.05,1,-.7,-.2,.15,.07]])
      bonecoCristal(E,Math.abs(dx)>.5?roxo:roxoL,x,y,z,dx,dy,dz,l,r);
  },{brilho:.34});
  // Braço esquerdo longo e seco.
  peca('bracoB',E=>{
    E.oval(peleL,0,-.005,0,.105,.115,.115,8);
    E.loft(pele,[[0,-.41,0,.052,.056],[0,-.24,.006,.07,.076],[0,-.08,0,.078,.085],[0,.02,0,.06,.06]],7);
    E.oval(peleL,0,-.19,.045,.042,.08,.036,6);
  });
  peca('anteB',E=>{
    E.oval(peleL,0,0,-.03,.055,.06,.055,6);
    E.loft(pele,[[0,-.41,0,.04,.042],[0,-.28,0,.052,.054],[0,-.12,.005,.07,.072],[0,.02,0,.055,.058]],7);
    for(let i=0;i<4;i++)E.loft(i%2?faixa:faixaL,[[.003*(i%2),-.37+i*.052,0,.058+i*.003,.06+i*.003],[0,-.325+i*.052,0,.061+i*.003,.063+i*.003]],7);
  });
  peca('maoB',E=>{
    E.oval(pele,0,-.06,.005,.036,.065,.062,6);
    for(let i=0;i<4;i++){
      const z=-.048+i*.034,l=i===1||i===2?1.15:1;
      E.tube(i%2?pele:peleL,[[0,-.1,z,.019],[.004,-.165*l,z*1.5,.018],[-.022,-.225*l,z*1.75,.016],[-.055,-.262*l,z*1.8,.012]],5);
      E.tube(fundo,[[-.052,-.258*l,z*1.8,.01],[-.082,-.285*l,z*1.8,.002]],4);
    }
    E.tube(peleL,[[-.005,-.045,.05,.02],[-.012,-.095,.1,.018],[-.035,-.14,.115,.013]],5);
  });
  for(const s of [-1,1]){
    const l=s<0?'A':'B',g=s<0?1.08:.96;
    peca('coxa'+l,E=>{E.loft(pele,[[0,-.36,.01,.078*g,.085*g],[0,-.22,.01,.105*g,.12*g],[0,-.05,0,.128*g,.14*g],[0,.04,0,.11*g,.12*g]],8);
      E.oval(peleL,s*.02,-.19,.075,.065,.11,.05,6);});
    peca('canela'+l,E=>{
      E.oval(peleL,0,.0,.05,.06,.066,.045,6);
      E.loft(pele,[[0,-.35,0,.055,.062],[0,-.23,-.012,.072,.085],[0,-.1,-.018,.087,.1],[0,.02,0,.076,.082]],7);
      for(let i=0;i<4;i++)E.loft(i%2?faixa:faixaL,[[0,-.345+i*.05,-.004,.07+i*.004,.078+i*.005],[.004,-.3+i*.05,-.006,.073+i*.004,.081+i*.005]],7);
    });
    peca('pe'+l,E=>{
      E.loft(pele,[[0,-.09,.045,.075,.14],[0,-.05,.035,.075,.125],[0,.0,.01,.06,.08],[0,.04,0,.055,.06]],8);
      E.loft(faixa,[[0,-.092,.02,.083,.075],[0,-.02,.01,.075,.077]],7);
      for(let i=0;i<4;i++)E.oval(i%2?pele:peleL,s*(-.05+i*.034),-.063,.19-i*.012,.023-i*.002,.026,.038,5);
    });
  }
  const elo=(E,y,vira)=>{const p=[];for(let i=0;i<=8;i++){const a=i/8*TAU,u=Math.sin(a)*.036,v=Math.cos(a)*.056;p.push(vira?[0,y+v,u,.013]:[u,y+v,0,.013]);}E.tube(ferro,p,5);};
  peca('elo1',E=>{for(let i=0;i<3;i++)elo(E,-.045-i*.082,i%2);});
  peca('elo2',E=>{for(let i=0;i<3;i++)elo(E,-.07-i*.082,!(i%2));});
}
PEDRA_ATORES.preso=()=>{
  const b=prisaoBoneco('preso',.72,()=>pedraBoneco('preso',PEDRA_PRESO.ossos,pedraEscultPreso,.66)),{root,salto,o}=b;
  root.scale.setScalar(1.12);
  const base=bonecoPose(null,{quadril:[.04,.68,-.12],bacia:[.3,.16,-.03],torso:[.42,-.1,-.1],cabeca:[-.62,-.05,.1],
    maoA:[-.56,.62,.34],giraA:[-.12,.15,-.08],maoB:[.52,.62,.36],giraB:[-.35,.1,.12],
    peA:[-.25,0,.12],rotA:[0,-.3,0],peB:[.25,0,-.16],rotB:[0,.45,0],extra:[.1,-.5,.6]});
  const anda=bonecoPose(base,{quadril:[.02,.69,-.06],bacia:[.36,0,0],torso:[.44,0,-.08],cabeca:[-.7,0,.06],
    maoA:[-.55,.63,.26],maoB:[.46,.72,.36]});
  const junta=bonecoPose(base,{quadril:[-.02,.47,-.16],bacia:[.5,-.3,-.05],torso:[.55,-.42,-.16],cabeca:[-.95,.6,.1],
    maoA:[-.76,.68,-.38],giraA:[.55,-.2,-.35],maoB:[.42,.42,.58],giraB:[-.75,0,.1],
    peA:[-.3,0,-.02],peB:[.28,0,.04],extra:[-.02,-.9,.7]});
  const voa=bonecoPose(base,{quadril:[0,.78,0],bacia:[.05,-.1,0],torso:[-.22,-.2,-.1],cabeca:[-.15,.25,0],
    maoA:[-.4,1.72,.0],giraA:[-2.7,0,-.1],maoB:[.62,1.32,.25],giraB:[-1.6,0,.5],
    peA:[-.22,.14,.16],rotA:[.6,-.2,0],peB:[.22,.05,-.32],rotB:[1.1,.2,0],extra:[.55,-.5,.6]});
  const bate=bonecoPose(base,{quadril:[.05,.5,-.02],bacia:[.62,.1,-.05],torso:[.72,.2,-.12],cabeca:[-1,-.2,.1],
    maoA:[-.2,.47,.78],giraA:[-.28,.1,0],maoB:[.7,.72,-.05],giraB:[.5,.2,.6],
    peA:[-.3,0,.3],peB:[.32,0,-.42],rotB:[.5,.4,0],extra:[.5,-.8,.8]});
  const tonto=bonecoPose(base,{quadril:[0,.6,-.08],torso:[.6,0,.1],cabeca:[-.1,.1,.3],maoA:[-.5,.6,.36],maoB:[.4,.42,.3],giraB:[-.1,0,0],extra:[.35,-.3,.3]});
  const alvo=bonecoPose(base),m=bonecoMarionete(b,PEDRA_PRESO.med,base),elo=[1,2].map(()=>[{x:0,v:0},{x:0,v:0}]);
  const qi=new THREE.Quaternion(),qe=new THREE.Quaternion(),eu=new THREE.Euler(),pe=new THREE.Vector3();
  // A corrente pende na vertical do mundo e atrasa em relação ao quadril.
  const corrente=(dt,cai=0)=>{
    const zf=-.5*(m.C[2]-m.P[2])+m.ritmo*.14*Math.sin(m.anda*4.2),x=.3*m.C[5]+m.ritmo*.12*Math.cos(m.anda*4.2);
    elo.forEach((s,i)=>{bonecoMola(s[0],(i?1.3:1)*(zf-.16-.9*cai-Math.max(0,.62-m.C[1])*(i?3.2:1)),dt,55-i*20,5);bonecoMola(s[1],x,dt,55-i*20,5);});
    // Perto do piso ela se deita para a frente em vez de atravessá-lo.
    const h=m.C[1]+pe.copy(o.elo1.position).applyQuaternion(m.qB).y,deita=-Math.acos(clamp((h-.05)/.5,0,1));
    for(const s of elo)if(s[0].x>deita){s[0].x=deita;s[0].v=Math.min(0,s[0].v);}
    qe.setFromEuler(eu.set(elo[0][0].x,0,elo[0][1].x));
    o.elo1.quaternion.copy(qi.copy(m.qB).invert()).multiply(qe);
    o.elo2.rotation.set(elo[1][0].x-elo[0][0].x,0,elo[1][1].x-elo[0][1].x);
  };
  let aviso=0,depois=9,saltou=false;
  root.userData.orderPose=(e,dt)=>{
    const dura=Math.max(.42,1/tempoNow());
    let taxa=10;
    if(e.prep){aviso+=dt;depois=0;}
    else if(aviso){
      aviso=0;saltou=false;
      if(e.st.stun<=0){
        const x=e.pos.x+Math.sin(root.rotation.y)*.75,z=e.pos.z+Math.cos(root.rotation.y)*.75;
        pedraSom('corrompido-impacto',{x,z});
        emit(x,.25,z,0xc37bff,14,{speed:3.2,up:3.6,life:.5,size:.5});
        emit(x,.1,z,0x8d8594,8,{speed:2.4,up:1.2,life:.45,size:.6});
      }else depois=9;
    }else depois+=dt;
    if(e.st.stun>0){bonecoMistura(alvo,tonto,tonto,0);alvo[8]+=.12*Math.sin(S.clock*2.6+e.wob);alvo[11]+=.2*Math.sin(S.clock*3.2+e.wob);}
    else if(e.prep){
      const k=aviso/dura;taxa=26;
      bonecoLinha(alvo,[[0,base],[.4,junta,BONECO_CURVA.solta],[.56,junta],[.74,voa,BONECO_CURVA.solta],[.86,voa],[1,bate,BONECO_CURVA.cai]],k);
      if(k>.3&&k<.56)alvo[13]+=.018*Math.sin(k*80);
      if(k>.56&&!saltou){saltou=true;pedraSom('corrompido-salto',{x:e.pos.x,z:e.pos.z});}
    }else{
      bonecoMistura(alvo,base,anda,m.ritmo);
      const r=Math.sin(S.clock*1.9+e.wob);
      alvo[1]+=.014*r;alvo[6]+=.04*r;alvo[19]+=.02*r;alvo[9]-=.03*r;alvo[36]+=.05*r;
      if(depois<.8){taxa=30;bonecoMistura(alvo,bate,alvo,bonecoSuave(depois,.24,.8));}
    }
    m.chega(alvo,dt,taxa);
    m.passos(e,dt);
    // O punho sai do chão devagar e cai no fim da passada: é ele quem dita o peso da marcha.
    const t=m.anda/PEDRA_PRESO.med.ciclo*TAU;
    m.C[13]+=m.ritmo*.09*Math.max(0,Math.sin(t+.6));m.C[8]-=m.ritmo*.09*Math.cos(t);m.C[0]-=m.ritmo*.045*Math.cos(t);
    m.golpe(e,dt,.75);m.olha(e);m.aplica();m.saia(dt);corrente(dt);
    b.mat.userData.luz.value=e.prep?1+1.5*bonecoSuave(aviso/dura,0,.9):depois<.5?2.4-2.8*depois:1+.16*Math.sin(S.clock*2.2+e.wob);
  };
  m.aplica();corrente(1/60);
  // O punho toca primeiro e puxa o corpo, que termina de bruços ao lado dele.
  root.userData.quedaDur=1.15;
  let inicio,y0,sons=0;
  const puxa=bonecoPose(base,{quadril:[-.04,.56,.02],bacia:[.55,-.25,.1],torso:[.6,-.3,.22],cabeca:[-.3,.2,.1],
    maoA:[-.52,.5,.72],giraA:[-1.1,-.2,0],maoB:[.55,.9,.2],giraB:[-.6,0,.5],peA:[-.26,0,.05],peB:[.26,0,-.3],rotB:[.6,.3,0],extra:[.4,-.6,.6]});
  const joelhos=bonecoPose(puxa,{quadril:[-.08,.38,.02],bacia:[.95,-.3,.12],torso:[.42,-.12,.2],cabeca:[-.1,.3,.2],
    maoA:[-.76,.42,.72],giraA:[-1.3,-.5,0],maoB:[.62,.42,.5],giraB:[-1,0,.3],peA:[-.24,0,-.4],rotA:[1.2,-.1,0],peB:[.24,0,-.5],rotB:[1.25,.1,0]});
  const chao=bonecoPose(joelhos,{quadril:[-.08,.265,-.1],bacia:[1.4,-.28,.1],torso:[.12,.12,.1],cabeca:[-.45,.8,.2],
    maoA:[-.92,.4,.62],giraA:[-1.38,-.75,.05],maoB:[.72,.135,.5],giraB:[-1.5,.5,0],peA:[-.24,.05,-.72],rotA:[1.5,-.25,0],peB:[.2,.01,-.76],rotB:[1.5,.3,0],extra:[.3,-1.1,1.2]});
  root.userData.queda=(e,t,q)=>{
    if(!inicio){inicio=Float32Array.from(m.C);y0=salto.position.y;}
    bonecoLinha(m.C,[[0,inicio],[.24,puxa,BONECO_CURVA.cai],[.5,joelhos],[.82,chao,BONECO_CURVA.cai],[1.15,chao]],t);
    if(t>.82)m.C[1]+=.03*Math.sin(Math.PI*clamp((t-.82)/.2,0,1));
    salto.position.y=.88+(y0-.88)*(1-clamp(t/.24,0,1)**2);
    m.P.set(m.C);m.ritmo=0;
    m.aplica();m.saia(1/60);corrente(1/60,bonecoSuave(t,.4,.8));
    o.saiaF.rotation.x+=(.3-o.saiaF.rotation.x)*bonecoSuave(t,.3,.7);
    b.mat.userData.luz.value=1-.85*bonecoSuave(t,.2,1);
    const x=root.position.x,z=root.position.z;
    if(sons<1&&t>.23){sons=1;pedraSom('queda-pesada',{x,z,vol:.8});emit(x-.4,.12,z,0x9b90a0,7,{speed:2,up:1,life:.42,size:.5});}
    if(sons<2&&t>.8){sons=2;pedraSom('queda-corpo',{x,z});emit(x,.1,z,0x8d8594,6,{speed:1.5,up:.7,life:.45,size:.55});}
  };
  return root;
};

/* ---------- Necromante ---------- */
const PEDRA_MAGO={
  ossos:{bacia:[null,0,1.16,0],torso:['bacia',0,1.22,0],cabeca:['torso',0,1.79,.05],queixo:['cabeca',0,1.89,.11],mitra:['cabeca',0,2.05,0],
    bracoA:['torso',-.25,1.68,0],anteA:['bracoA',-.25,1.39,0],maoA:['anteA',-.25,1.1,0],lanterna:['maoA',-.25,1.03,0],
    bracoB:['torso',.25,1.68,0],anteB:['bracoB',.25,1.39,0],maoB:['anteB',.25,1.1,0],
    manto1:['bacia',0,1.12,0],manto2:['bacia',0,.86,0],manto3:['bacia',0,.6,0],
    estola1:['bacia',0,1.2,.2],estola2:['estola1',0,.86,.3],fumo:['bacia',0,.4,0]},
  med:{braco:[.29,.29]}
};
function pedraEscultMago(peca,tons={}){
  const {roxo=0x6E3472,roxoL=0x8F4A8C,roxoE=0x44203F}=tons,forro=0x24122B,vinho=0x74233C,ouro=0xEAAF58,ouroE=0xB9772F;
  const couro=0x674137,osso=0xCDBB9C,claro=0xE9DBBC,sombra=0x8A7462,fundo=0x1C1020,negro=0x33203F;
  bonecoCaveira(peca,'cabeca','queixo',{osso,claro,sombra,fundo},0xB43CFF,.94);
  peca('cabeca',E=>{
    // Véu escuro que desce da mitra e emoldura o rosto.
    bonecoPano(E,negro,10,3,(u,v)=>{const a=1.05+u*(TAU-2.1),r=.185+.02*v;return [Math.sin(a)*r,.29-.3*v,-.03+Math.cos(a)*(r+.015)];},.022);
  });
  peca('mitra',E=>{
    E.loft(ouroE,[[0,-.03,-.03,.197,.215],[0,.0,-.03,.202,.22]],10);
    E.loft(negro,[[0,-.005,-.03,.19,.208],[0,.13,-.04,.222,.212],[0,.3,-.06,.19,.15],[0,.45,-.08,.075,.08],[0,.52,-.09,.012,.02]],10);
    E.band(ouro,-.012,.205,.223,.055,0,-.03,10);
    // Arestas douradas das duas folhas da mitra.
    for(const z of [1,-1])for(const s of [-1,1])E.tube(ouro,[[s*.2,.06,-.035+z*.075,.018],[s*.215,.15,-.04+z*.08,.02],[s*.155,.33,-.065+z*.075,.02],[0,.54,-.09+z*.02,.02]],5);
    E.panel(ouro,0,0,.135,[[-.03,.03],[.03,.03],[.024,.25],[-.024,.25]],.045);
    E.panel(ouro,0,.17,.14,[[-.08,-.018],[.08,-.018],[.08,.022],[-.08,.022]],.04);
    E.panel(ouro,0,0,-.262,[[-.026,.03],[.026,.03],[.02,.25],[-.02,.25]],.03);
    E.oval(ouro,0,.55,-.09,.03,.035,.03,6);
  });
  peca('mitra',E=>E.oval(0xB65CFF,0,.172,.186,.03,.04,.016,6),{brilho:1.3});
  peca('torso',E=>{
    E.loft(roxo,[[0,-.1,0,.19,.155],[0,.04,0,.165,.135],[0,.28,0,.235,.18],[0,.44,0,.25,.175],[0,.54,0,.12,.115]],10);
    for(const s of [-1,1]){
      E.panel(roxoE,0,0,.125,[[s*.012,.04],[s*.1,.08],[s*.17,.4],[s*.05,.42]],.06);
      E.panel(ouro,0,0,.14,[[s*.0,.06],[s*.022,.04],[s*.15,.36],[s*.12,.385]],.055);
    }
    for(const y of [.15,.24])E.panel(ouro,0,y,.17,[[-.045,-.012],[.045,-.012],[.045,.012],[-.045,.012]],.028);
    // Capa de ombros em pontas, com orla.
    const capa=(cor,folga,grosso,v0,sem)=>bonecoPano(E,cor,20,3,(u,v)=>{
      const a=u*TAU,w=v0+(1-v0)*v,r=.13+.2*w,ponta=Math.max(0,Math.cos(4*a))**2;
      return [Math.sin(a)*(r*1.12+folga),.545-.05*w-.13*w*w-.12*ponta*w*w+folga*.6,Math.cos(a)*(r*.9+folga)];
    },grosso);
    capa(roxoL,.012,.024,0);
    E.tube(ouro,Array.from({length:33},(_,i)=>{const a=i/32*TAU,ponta=Math.max(0,Math.cos(4*a))**2;return [Math.sin(a)*.382,.367-.12*ponta,Math.cos(a)*.314,.015];}),4);
    // Faixa escura da frente e das costas da capa, entre dois frisos.
    for(const c of [0,Math.PI]){
      const pt=(u,v,g)=>{const a=c+(u-.5)*.95,w=.02+.98*v,r=.13+.2*w,ponta=Math.max(0,Math.cos(4*a))**2;return [Math.sin(a)*(r*1.12+g),.545-.05*w-.13*w*w-.12*ponta*w*w+g*.9,Math.cos(a)*(r*.9+g)];};
      bonecoPano(E,roxoE,6,4,(u,v)=>pt(u,v,.03),.014);
      for(const l of [0,1])E.tube(ouro,Array.from({length:6},(_,i)=>[...pt(l,i/5,.036),.0095]),4);
    }
    const m=E.mark();capa(roxoE,-.006,.012,0);E.transform(m,(x,y,z)=>[x*1.04,y-.03,z*1.04]);
    // Gola alta aberta na frente.
    const gola=(cor,r,y0,y1)=>bonecoPano(E,cor,12,2,(u,v)=>{const a=1.1+u*(TAU-2.2),h=1-v,q=r+.1*h;
      return [Math.sin(a)*q*1.05,y0+(y1-y0)*h*(.62+.38*Math.max(0,-Math.cos(a-.0)+.3)/1.3),-.01+Math.cos(a)*q];},.022);
    gola(roxoL,.14,.5,.7);gola(vinho,.125,.5,.692);
    E.tube(ouro,Array.from({length:13},(_,i)=>{const a=1.1+i/12*(TAU-2.2);return [Math.sin(a)*.252,.5+.2*(.62+.38*Math.max(0,-Math.cos(a)+.3)/1.3),-.01+Math.cos(a)*.24,.014];}),5);
    E.clasp(0,.41,.215,.045,.045,ouro,vinho);
  });
  peca('bacia',E=>{
    E.loft(couro,[[0,-.03,0,.196,.165],[0,.02,0,.204,.172],[0,.075,0,.19,.158]],10);
    E.band(ouro,-.036,.202,.17,.014,0,0,10);E.band(ouro,.066,.196,.164,.014,0,0,10);
    E.clasp(0,.022,.17,.07,.058,ouro,fundo);
    for(const s of [-1,1])E.clasp(s*.135,.022,.115,.022,.03,ouro,couro);
  });
  const dobra=(x,y)=>y>.86?['manto1',bonecoSuave(y,.84,1.14),'manto2']:['manto2',bonecoSuave(y,.5,.88),'manto3'];
  peca('manto1',E=>{
    bonecoPano(E,forro,20,5,(u,v)=>{const a=u*TAU,r=.17+.2*v+.02*Math.cos(7*a)*v;return [Math.sin(a)*r,.02-.5*v-(v>.99?.1*bonecoRasgo(u,10,2):0),Math.cos(a)*r*.88];},.02);
    // Pétalas em duas camadas, com pontas em alturas diferentes.
    const petala=(cor,a0,larg,comp,abre,sem,orla)=>{
      const fn=folga=>(u,v)=>{
        const w=larg*(1-.92*v**3)*(1+.25*Math.sin(v*3)),a=a0+(u-.5)*w,r=.185+abre*v**1.25+.035*Math.sin(v*6+sem)*v+folga;
        const prega=.028*Math.cos((u-.5)*9)*Math.sin(v*2.4);
        return [Math.sin(a+.12*v*Math.sin(sem))*(r+prega),.06-comp*v-.02*Math.cos(u*TAU)*v,Math.cos(a+.12*v*Math.sin(sem))*(r+prega)*.9];
      };
      bonecoPano(E,cor,4,7,fn(0),.022);
      if(orla)for(const l of [0,1]){const f=fn(.008);E.tube(ouro,Array.from({length:7},(_,i)=>[...f(l,.12+i*.147),.011]),4);}
    };
    [[.62,.95],[1.65,1.02],[2.62,.98],[3.62,1.04],[4.62,.96],[5.66,1]].forEach(([a,c],i)=>petala(i%2?roxoE:roxo,a,1.25,c*.86,.33,i*1.7));
    [[.5,.74],[1.32,.83],[2.25,.7],[3.14,.86],[4.03,.7],[4.96,.83],[5.78,.74]].forEach(([a,c],i)=>petala(i%2?roxo:roxoL,a,.98,c*.93,.4,i*2.3+1,i===0||i===6));
  },{peso:dobra});
  // Estola com a fechadura da Ordem.
  peca('estola1',E=>{
    const faixa=(cor,k,z,g,y0=.02)=>bonecoPano(E,cor,2,6,(u,v)=>{const y=y0-(.66-(1-k)*.12)*v-(v>.99?.1*k*(1-Math.abs(2*u-1)):0);
      return [(u-.5)*(.15+.09*v)*k,y,z+.27*Math.max(0,-y)**1.1/.6];},g);
    faixa(ouro,1,0,.02);faixa(vinho,.74,.017,.02,0);
    E.keyhole(0,-.5,.265,.36,ouro);E.keyhole(0,-.17,.12,.2,ouro);
  },{peso:(x,y)=>['estola1',bonecoSuave(y,.7,1.02),'estola2']});
  for(const s of [-1,1]){
    const l=s<0?'A':'B';
    peca('braco'+l,E=>E.loft(roxo,[[0,-.31,0,.088,.095],[0,-.15,0,.098,.105],[0,.03,0,.085,.09]],8));
    peca('ante'+l,E=>{
      // Manga em sino com avesso escuro.
      E.loft(osso,[[0,-.29,0,.03,.032],[0,-.1,0,.042,.044]],6);
      const boca=(cor,k,desce)=>bonecoPano(E,cor,14,4,(u,v)=>{const a=u*TAU,r=(.085+.095*v**1.4)*k,cauda=Math.max(0,-Math.cos(a));
        return [Math.sin(a)*r,.04-(.235+desce)*v-.17*cauda*cauda*v*v,Math.cos(a)*r*1.12-.03*v];},.018);
      boca(roxoL,1,0);boca(forro,.84,-.012);
      E.tube(ouro,Array.from({length:13},(_,i)=>{const a=i/12*TAU,r=.186,c=Math.max(0,-Math.cos(a));return [Math.sin(a)*r,.04-.235-.17*c*c,Math.cos(a)*r*1.12-.03,.015];}),5);
    });
  }
  peca('maoA',E=>{
    E.oval(osso,0,-.035,0,.03,.042,.042,6);
    for(let i=0;i<4;i++)E.tube(i%2?osso:claro,[[-.024,-.045,-.032+i*.022,.012],[-.03,-.078,-.032+i*.022,.012],[.004,-.09,-.032+i*.022,.011],[.022,-.068,-.032+i*.022,.007]],4);
    E.tube(osso,[[.018,-.03,.028,.012],[.034,-.055,.045,.01],[.012,-.08,.05,.006]],4);
  });
  peca('maoB',E=>{
    E.oval(osso,0,-.045,0,.026,.048,.044,6);
    for(let i=0;i<4;i++){const z=-.036+i*.025,k=i===1||i===2?1.12:1;E.tube(i%2?osso:claro,[[0,-.08,z,.0125],[.006,-.135*k,z*1.7,.0115],[-.006,-.185*k,z*2.2,.0095],[-.026,-.222*k,z*2.4,.003]],4);}
    E.tube(osso,[[-.006,-.035,.036,.013],[-.016,-.075,.078,.011],[-.034,-.105,.096,.004]],4);
  });
  const anelL=(E,y,r,g)=>E.tube(ouro,Array.from({length:7},(_,i)=>{const a=(i+.5)/6*TAU;return [Math.sin(a)*r,y,Math.cos(a)*r,g];}),4);
  peca('lanterna',E=>{
    const elo=(y,vira)=>E.tube(ouroE,Array.from({length:7},(_,i)=>{const a=i/6*TAU,u=Math.sin(a)*.022,v=Math.cos(a)*.033;return vira?[0,y+v,u,.008]:[u,y+v,0,.008];}),4);
    elo(-.03,0);elo(-.08,1);elo(-.13,0);
    E.loft(ouro,[[0,-.225,0,.1,.1],[0,-.2,0,.095,.095],[0,-.165,0,.035,.035],[0,-.145,0,.02,.02]],6);
    E.loft(ouroE,[[0,-.25,0,.118,.118],[0,-.222,0,.122,.122]],6);
    E.loft(ouro,[[0,-.58,0,.012,.012],[0,-.535,0,.035,.035],[0,-.505,0,.105,.105],[0,-.475,0,.112,.112]],6);
    for(let i=0;i<6;i++){const a=i/6*TAU,x=Math.sin(a),z=Math.cos(a);E.tube(ouro,[[x*.096,-.485,z*.096,.011],[x*.112,-.37,z*.112,.01],[x*.1,-.235,z*.1,.011]],4);E.oval(ouro,x*.122,-.235,z*.122,.013,.02,.013,4);}
    anelL(E,-.37,.112,.007);
  });
  peca('lanterna',E=>{
    E.loft(0x9B3DF0,[[0,-.475,0,.05,.05],[0,-.41,0,.068,.068],[0,-.33,0,.045,.045],[0,-.255,0,.004,.004]],6);
    E.loft(0xE9B8FF,[[0,-.47,.0,.03,.075],[0,-.42,0,.036,.08],[0,-.36,0,.02,.05],[0,-.32,0,.003,.004]],6);
  },{brilho:2.2});
  // Névoa em fitas que nascem das pontas do manto e se enrolam perto do piso.
  peca('fumo',E=>{
    const fita=(a,abre,vira,desce,esp)=>E.tube(0xffffff,Array.from({length:13},(_,i)=>{const t=i/12,b=a+vira*(1.5*t+.35*Math.sin(t*6)),r=.3-.2*Math.sin(t*2.2)+abre*t*t*t;
      return [Math.sin(b)*r,.14-desce*Math.sin(Math.min(1,t*1.35)*1.57)+.2*Math.max(0,t-.62),Math.cos(b)*r,.004+esp*Math.sin(Math.PI*t**.8)];}),6,.5);
    [[0,.42,1,.44],[1.1,.3,-1,.38],[2.2,.5,1,.46],[3.3,.36,-1,.42],[4.3,.46,1,.4],[5.3,.3,-1,.45]].forEach(([a,o,g,d],i)=>{fita(a,o,g,d,.062);if(i%2)fita(a+.12,o,g,d-.02,.028);});
  },{nevoa:true});
}
// Retoque da página de teste: braço de osso dentro das mangas e costas com capa bordada, pregas e estola.
function pedraEscultMagoRetoque(peca){
  // Roxo mais fechado, perto da imagem aprovada.
  const tons={roxo:0x4F2648,roxoL:0x653457,roxoE:0x331829};pedraEscultMago(peca,tons);
  const {roxo,roxoL,roxoE}=tons,forro=0x24122B,vinho=0x74233C,ouro=0xEAAF58,ouroE=0xB9772F,osso=0xCDBB9C,claro=0xE9DBBC,sombra=0x8A7462;
  const costas=(E,fn)=>{const m=E.mark();fn();E.transform(m,(x,y,z)=>[-x,y,-z]);};
  for(const l of ['A','B'])peca('ante'+l,E=>{
    // Forro fechado no fundo da manga, dois ossos e punho enfaixado.
    E.loft(forro,[[0,-.12,0,.1,.108],[0,-.07,0,.09,.098],[0,.01,0,.074,.08]],10);
    for(const [x,z,r,cor] of [[-.021,.006,.021,claro],[.022,-.008,.018,osso]])E.tube(cor,[[x*1.1,-.06,z,r*1.2],[x,-.16,z,r*.86],[x*1.15,-.262,z,r*1.15]],6);
    E.oval(claro,0,-.272,0,.042,.026,.038,7);E.oval(sombra,.03,-.255,-.014,.018,.02,.018,5);
    for(const [y,r,inc] of [[-.19,.046,.008],[-.215,.047,-.009],[-.238,.045,.007]])E.tube(vinho,Array.from({length:9},(_,i)=>{const a=i/8*TAU;return [Math.sin(a)*r,y+inc*Math.sin(a),Math.cos(a)*r*.86,.0125];}),4);
    E.tube(vinho,[[.03,-.2,-.036,.012],[.045,-.25,-.06,.013],[.034,-.31,-.066,.004]],4);
  });
  peca('torso',E=>{
    // Capa de trás: fechadura bordada, friso em volta e pontos de ouro.
    const capa=(a,w,g)=>{const r=.13+.2*w,p=Math.max(0,Math.cos(4*a))**2;return [Math.sin(a)*(r*1.12+g),.545-.05*w-.13*w*w-.12*p*w*w+g*.9,Math.cos(a)*(r*.9+g)];};
    costas(E,()=>{const [,y,z]=capa(0,.62,.05);E.keyhole(0,y,z,.42,ouro);});
    for(const s of [-1,1]){
      E.tube(ouro,[.1,.35,.6,.82].map(w=>[...capa(Math.PI+s*(.8+.12*w),w,.026),.009]),4);
      E.tube(roxoE,[.08,.35,.65,.94].map((w,i)=>[...capa(Math.PI+s*(1.12+.1*w),w,.02),[.006,.018,.02,.006][i]]),5);
      E.tube(roxoE,[.08,.35,.65,.94].map((w,i)=>[...capa(Math.PI+s*(1.55-.1*w),w,.018),[.006,.016,.018,.006][i]]),5);
      for(const w of [.4,.72])E.oval(ouro,...capa(Math.PI+s*.62,w,.034),.014,.014,.012,5);
    }
    // Pregas que juntam o pano das costas na cintura.
    for(let i=-3;i<=3;i++){
      const a=Math.PI+i*.3,q=(y,rx,rz,g)=>[Math.sin(a)*(rx+.008),y,Math.cos(a)*(rz+.008),g];
      E.tube(i%2?roxoL:roxoE,[q(.36,.24,.18,.008),q(.2,.21,.162,.024),q(.06,.17,.14,.019),q(-.08,.184,.152,.012)],5);
    }
    costas(E,()=>{E.tube(ouro,[[0,.32,.196,.008],[0,.18,.176,.011],[0,.02,.156,.009]],4);for(const y of [.1,.18,.26])E.oval(ouro,0,y,.158+.12*(y-.04),.017,.017,.013,6);});
  });
  peca('bacia',E=>costas(E,()=>{
    E.clasp(0,.022,.17,.05,.045,ouro,vinho);
    for(const s of [-1,1])E.clasp(s*.12,.022,.122,.02,.028,ouro,forro);
  }));
  // Estola de trás, em três camadas, acompanha o manto.
  peca('manto1',E=>{
    const r=v=>.24+.37*v**1.25,pano=(cor,k,g,v1)=>bonecoPano(E,cor,4,8,(u,v)=>{const t=v*v1,x=(u-.5)*(.13+.14*t)*k;
      return [x,.05-.8*t-(v>.99?.09*k*(1-Math.abs(2*u-1)):0),-(r(t)+.035+g+.012*Math.cos((u-.5)*12))*.9];},.018);
    pano(ouro,1.12,0,.72);pano(vinho,.86,.017,.7);
    costas(E,()=>{E.keyhole(0,-.46,r(.64)*.9+.075,.3,ouro);});
    for(const s of [-1,1])for(const [a,c,cor] of [[.55,.82,roxoL],[1.0,.7,roxo]])E.tube(cor,[.05,.3,.55,.8].map((t,i)=>{const b=Math.PI+s*(a+.12*t);return [Math.sin(b)*(r(t*c)+.02),.05-.8*t*c,Math.cos(b)*(r(t*c)+.02)*.9,[.008,.022,.026,.004][i]];}),5);
  },{peso:(x,y)=>y>.86?['manto1',bonecoSuave(y,.84,1.14),'manto2']:['manto2',bonecoSuave(y,.5,.88),'manto3']});
}
PEDRA_ATORES.mago=()=>{
  const b=pedraBoneco('mago',PEDRA_MAGO.ossos,emTeste&&expedicao?pedraEscultMagoRetoque:pedraEscultMago,.68,0x7a35e0),{root,salto,o}=b;
  const base=bonecoPose(null,{quadril:[0,1.2,0],bacia:[.04,.12,0],torso:[.05,-.06,0],cabeca:[-.1,-.04,0],
    maoA:[-.55,1.5,.28],giraA:[-.9,-.4,0],maoB:[.5,1.52,.34],giraB:[-2.3,.35,.25],extra:[.03,-.6,.7]});
  const vai=bonecoPose(base,{bacia:[.22,.05,0],torso:[.12,0,0],cabeca:[-.3,0,0],maoA:[-.52,1.46,.2],maoB:[.46,1.42,.36],giraB:[-1.5,.2,.2]});
  const chama=bonecoPose(base,{quadril:[0,1.36,-.08],bacia:[-.1,-.1,0],torso:[-.16,-.25,0],cabeca:[-.2,.2,0],
    maoA:[-.62,2.4,.2],giraA:[-2.4,-.3,.2],maoB:[.42,1.3,.5],giraB:[-2.6,.1,.1],extra:[.25,-.9,.8]});
  const ergue=bonecoPose(chama,{quadril:[0,1.3,.06],bacia:[.12,.15,0],torso:[.2,.2,0],cabeca:[-.35,-.25,0],
    maoA:[-.56,1.62,.3],giraA:[-1,-.4,0],maoB:[.3,1.98,.5],giraB:[-2.9,.1,.1],extra:[.5,-.6,.8]});
  const tonto=bonecoPose(base,{quadril:[0,1.08,-.05],torso:[.4,0,.1],cabeca:[.3,.1,.2],maoA:[-.42,1.3,.25],giraA:[-.4,0,0],maoB:[.4,1.2,.25],giraB:[-.5,0,0]});
  const alvo=bonecoPose(base),m=bonecoMarionete(b,PEDRA_MAGO.med,base);
  const pan=[0,1,2].map(()=>[{x:0,v:0},{x:0,v:0}]),lan=[{x:0,v:0},{x:0,v:0}],est={x:0,v:0};
  const qi=new THREE.Quaternion(),qe=new THREE.Quaternion(),eu=new THREE.Euler(),ant=new THREE.Vector3();
  const pp=new THREE.Vector3(),dd=new THREE.Vector3();
  let aviso=0,depois=9,frio=0,py=null,poz=0,vx=0,vz=0,ux=null,uz=0,comeca=false;
  // Trechos do manto independentes: cada um pende do anterior com atraso maior.
  const panos=(vira)=>{
    pp.set(0,-.04,0);
    let x=0,z=0;
    pan.forEach(([a,c],i)=>{
      x+=a.x;z+=c.x;
      const n=o['manto'+(i+1)];n.position.copy(pp);n.rotation.set(x,vira*(i+1)*.35,z);
      pp.add(dd.set(0,-.26,0).applyEuler(n.rotation));
    });
    o.fumo.position.set(pp.x*.8,-.76,pp.z*.8);
  };
  const solta=()=>{
    qe.setFromEuler(eu.set(lan[0].x,0,lan[1].x));
    // A lanterna pende na vertical, qualquer que seja o ângulo da mão.
    qi.copy(m.qT).multiply(o.bracoA.quaternion).multiply(o.anteA.quaternion).multiply(o.maoA.quaternion).invert();
    o.lanterna.quaternion.copy(qi).multiply(qe);
  };
  root.userData.orderPose=(e,dt)=>{
    const dura=Math.max(.42,1/tempoNow());
    let taxa=7;
    if(e.prep){if(!aviso)pedraSom('invocacao',{x:e.pos.x,z:e.pos.z});aviso+=dt;depois=0;}
    else if(aviso){aviso=0;if(e.st.stun>0)depois=9;}
    else depois+=dt;
    if(e.st.stun>0){bonecoMistura(alvo,tonto,tonto,0);alvo[8]+=.14*Math.sin(S.clock*3+e.wob);alvo[11]+=.18*Math.sin(S.clock*3.6+e.wob);}
    else if(e.prep){
      taxa=22;const k=aviso/dura;
      bonecoLinha(alvo,[[0,base],[.5,chama],[.84,chama],[1,ergue,BONECO_CURVA.cai]],k);
      alvo[19]+=.02*Math.sin(aviso*22);alvo[12]+=.012*Math.sin(aviso*17);
    }else{
      bonecoMistura(alvo,base,vai,m.ritmo);
      if(depois<1){taxa=16;bonecoMistura(alvo,ergue,alvo,bonecoSuave(depois,.3,1));}
    }
    const f=Math.sin(S.clock*1.7+e.wob);
    alvo[1]+=.045*f;alvo[13]+=.02*Math.sin(S.clock*1.7+e.wob-.7);alvo[19]+=.03*Math.sin(S.clock*1.7+e.wob-1);alvo[21]+=.08*Math.sin(S.clock*1.1+e.wob);
    m.chega(alvo,dt,taxa);m.passos(e,dt);
    const g=m.golpe(e,dt,.9);m.olha(e);m.aplica();
    // Velocidade no espaço do corpo empurra pano, estola e lanterna para trás.
    const a=root.rotation.y,s=Math.sin(a),c=Math.cos(a);
    if(ux!==null&&dt>0){const dx=(e.pos.x-ux)/dt,dz=(e.pos.z-uz)/dt,k=1-Math.exp(-9*dt);vx+=(clamp(dx*c-dz*s,-6,6)-vx)*k;vz+=(clamp(dx*s+dz*c,-6,6)-vz)*k;}
    ux=e.pos.x;uz=e.pos.z;
    const gira=py===null||dt<=0?0:clamp((((a-py+Math.PI*3)%TAU)-Math.PI)/dt,-5,5);py=a;poz+=(gira*-.06-poz)*(1-Math.exp(-6*dt));
    const sobe=dt>0?clamp((m.C[1]-(m.uy??m.C[1]))/dt,-3,3):0;m.uy=m.C[1];
    pan.forEach(([x,z],i)=>{
      bonecoMola(x,(i?.035:.05)*vz-(i?0:m.C[3]*.75)+.05*Math.sin(S.clock*1.9-i*.9+e.wob)-.1*g,dt,60-i*14,8-i);
      bonecoMola(z,-(i?.035:.05)*vx+.045*Math.sin(S.clock*1.4-i*1.1+e.wob),dt,60-i*14,8-i);
    });
    panos(poz);
    bonecoMola(est,.1*vz-.8*m.C[3]-.04*sobe+.04*Math.sin(S.clock*2+e.wob),dt,55,7);
    // Pano pesado: a estola nunca entra no manto.
    o.estola1.rotation.x=Math.min(.02,-Math.abs(est.x)*.5+est.x*.5+pan[0][0].x*.6);o.estola2.rotation.x=Math.min(.12,est.x*.7);
    if(ant.lengthSq()&&dt>0){
      const px=clamp((m.C[12]-ant.x)/dt,-4,4),pz=clamp((m.C[14]-ant.z)/dt,-4,4);
      bonecoMola(lan[0],.1*vz+.13*pz+.05*Math.sin(S.clock*1.7+e.wob),dt,38,2.6);bonecoMola(lan[1],-.1*vx-.13*px+.06*Math.sin(S.clock*1.35+e.wob),dt,38,2.6);
    }
    ant.set(m.C[12],m.C[13],m.C[14]);solta();
    o.fumo.rotation.y=S.clock*.7+e.wob;o.fumo.scale.set(1+.08*f,1,1+.08*f);
    b.veu.opacity=e.prep?.5:.32+.06*f;
    b.mat.userData.luz.value=e.prep?1+1.3*bonecoSuave(aviso/dura,0,.8):depois<.4?2.2-2.6*depois:1+.1*Math.sin(S.clock*9+e.wob)+.08*Math.sin(S.clock*23);
    frio-=dt;
    if(frio<=0){frio=e.prep?.06:.17;
      emit(e.pos.x,.28,e.pos.z,0x9b52ff,1,{speed:.5,up:.5,life:.7,size:.5,grav:.4,spread:.7});
      if(e.prep){const x=m.C[18],z=m.C[20];emit(e.pos.x+x*c+z*s,m.C[19]+.2,e.pos.z-x*s+z*c,0xc77bff,1,{speed:.5,up:.9,life:.4,size:.38,grav:.5});}
    }
  };
  m.aplica();panos(0);solta();
  // A chama morre, o manto vazio se junta na base e a mitra tomba por último.
  root.userData.quedaDur=1.5;
  let inicio,mitra,cai,sons=0;
  const mole=bonecoPose(base,{quadril:[0,.86,-.03],bacia:[.1,.1,0],torso:[.3,0,.1],cabeca:[.35,.1,.15],maoA:[-.5,1.0,.3],giraA:[-.5,-.3,0],maoB:[.45,1.0,.3],giraB:[-.6,.2,0],extra:[.4,-.6,.6]});
  const monte=bonecoPose(mole,{quadril:[0,.19,-.12],bacia:[.5,.15,.08],torso:[.75,.1,.14],cabeca:[-.95,.45,.2],maoA:[-.5,.12,.42],giraA:[-1.4,-.5,.3],maoB:[.46,.14,.4],giraB:[-1.45,.4,-.2],extra:[.45,-1.2,1.2]});
  root.userData.queda=(e,t,q)=>{
    if(!inicio){
      inicio=Float32Array.from(m.C);
      root.updateWorldMatrix(true,true);
      salto.attach(o.lanterna);
      const voo=(n,x,y,z,rot,espera)=>({n,p:n.position.clone(),q:n.quaternion.clone(),f:new THREE.Vector3(x,y-.88,z),r:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),espera});
      cai=voo(o.lanterna,-.74,.125,.12,[Math.PI/2,0,-.9],.14);
      inicio.voo=voo;
    }
    bonecoLinha(m.C,[[0,inicio],[.32,mole],[.8,monte,BONECO_CURVA.cai],[1.5,monte]],t);
    m.aplica();
    // O manto encolhe como fole à medida que a cintura desce e nunca se separa dela.
    const topo=m.C[1]-.04,vao=Math.min(.26,Math.max(.045,(topo-.02)/3.2)),k=1-(vao-.045)/.215,abre=1+.42*k;
    // Os trechos do manto ficam na vertical do piso enquanto o tronco se inclina sobre eles.
    qi.copy(m.qB).invert();
    for(let i=0;i<3;i++){
      const n=o['manto'+(i+1)],y=topo-vao*i;
      n.position.set(0,y-m.C[1],.1*k).applyQuaternion(qi);
      n.quaternion.copy(qi).multiply(qe.setFromEuler(eu.set(pan[i][0].x*(1-k),.25*i*k,pan[i][1].x*(1-k))));
      n.scale.set(abre+i*.1*k,vao/.26,abre+i*.1*k);
    }
    o.estola1.rotation.x=-1.85*k;o.estola2.rotation.x=-.1*k;
    // A mitra só se solta quando a cabeça já está caindo.
    if(!mitra&&t>.5){root.updateWorldMatrix(true,true);salto.attach(o.mitra);mitra=inicio.voo(o.mitra,.52,.19,.42,[1.3,0,-1],.5);}
    for(const p of [cai,mitra])if(p){
      const s=t-p.espera,u=clamp(s/.36,0,1),r=clamp((s-.36)/.4,0,1);
      p.n.position.lerpVectors(p.p,p.f,u);
      p.n.position.y=THREE.MathUtils.lerp(p.p.y,p.f.y,u*u)+.05*Math.sin(Math.PI*clamp((s-.36)/.2,0,1));
      p.n.quaternion.copy(p.q).slerp(p.r,bonecoSuave(u,0,1));
      if(r>0&&r<1)p.n.quaternion.premultiply(qe.setFromEuler(eu.set(0,.35*(r-1)*Math.sin(r*7),0)));
    }
    const brasa=1-bonecoSuave(t,.05,1.3);
    b.mat.userData.luz.value=brasa*(.75+.25*Math.sin(t*38))+.06;
    b.veu.opacity=.32*(1-bonecoSuave(t,.1,.8));o.fumo.scale.setScalar(1+t);
    const x=root.position.x,z=root.position.z;
    if(sons<1&&t>.56){sons=1;pedraSom('queda-metal',{x,z,vol:.7,tom:1.4});}
    if(sons<2&&t>.78){sons=2;pedraSom('queda-corpo',{x,z,vol:.7});emit(x,.15,z,0x7d47b8,12,{speed:1.6,up:.7,life:.7,size:.6});}
    if(sons<3&&t>.94){sons=3;pedraSom('queda-metal',{x,z,vol:.5,tom:1.1});}
  };
  return root;
};
