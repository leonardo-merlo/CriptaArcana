// Esqueleto de quatro patas para modelos do Blender. As juntas vêm do próprio arquivo, então mudar a proporção não muda o código.
// Juntas esperadas: corpo, peito, pescoco, cabeca, queixo, orelhaA/B, cauda c1.. e, por lado (A direita, B esquerda):
//   frente fX ombro, gX cotovelo, pX pata · trás tX quadril, jX joelho, kX calcanhar
// Os pés ficam presos no chão e só saem para dar o passo. Os canais de pose são os mesmos de ESG_QUATRO.
// O modelo novo só abre com &vexa=nova, até o ok do Léo em movimento.
const esgGlbVexa=cisNova?await loadPreviewModel('__ESG_VEXA__'):null;
const esgGlbRato=cisNova?await loadPreviewModel('__ESG_RATO__'):null;
const esgGlbAfogado=cisNova?await loadPreviewModel('__ESG_AFOGADO__'):null;
const esgGlbEscafandro=cisNova?await loadPreviewModel('__ESG_ESCAFANDRO__'):null;
const ESG_PERNAS=[['fA','gA','pA',0],['fB','gB','pB',1],['tA','jA','kA',1],['tB','jB','kB',0]];
// Lê malha e juntas do glb e devolve no formato de pedraBoneco, com todas as juntas sem rotação no repouso.
// brilhoDe(r,g,b): luz própria de uma cor do corpo, para quem acende sem ter peça de luz.
function esgBonecoGlb(chave,cena,rugosidade,brilhoDe){
  const dados=G('glb-'+chave,()=>{
    cena.updateMatrixWorld(true);const malhas=[];cena.traverse(o=>{if(o.isSkinnedMesh)malhas.push(o);});
    const v=new THREE.Vector3(),ossos={},nomes=malhas[0].skeleton.bones.map(j=>j.name),g=new THREE.BufferGeometry(),junto={position:[],normal:[],color:[],brilho:[],skinWeight:[],skinIndex:[]};
    for(const j of malhas[0].skeleton.bones){j.getWorldPosition(v);ossos[j.name]=[nomes.includes(j.parent?.name)?j.parent.name:null,v.x,v.y,v.z];}
    // Corpo e peças de luz viram uma malha só. O que emite luz guarda a própria cor em brilho.
    for(const m of malhas){
      const s=m.geometry.index?m.geometry.toNonIndexed():m.geometry,at=s.attributes,luz=/_luz/.test(m.name)?1.1:0,meus=m.skeleton.bones.map(j=>nomes.indexOf(j.name));
      for(let i=0;i<at.position.count;i++){
        junto.position.push(at.position.getX(i),at.position.getY(i),at.position.getZ(i));junto.normal.push(at.normal.getX(i),at.normal.getY(i),at.normal.getZ(i));
        const c=[at.color.getX(i),at.color.getY(i),at.color.getZ(i)];junto.color.push(...c);const k=luz||brilhoDe?.(...c)||0;junto.brilho.push(...c.map(x=>x*k));
        for(let k=0;k<4;k++){junto.skinWeight.push(at.skinWeight.getComponent(i,k));junto.skinIndex.push(meus[at.skinIndex.getComponent(i,k)]);}
      }
    }
    for(const [n,l] of Object.entries(junto))g.setAttribute(n,n==='skinIndex'?new THREE.Uint16BufferAttribute(l,4):new THREE.Float32BufferAttribute(l,n==='skinWeight'?4:3));
    return {g,ossos,nomes};
  });
  const root=new THREE.Group(),salto=new THREE.Group(),o={};root.add(salto);salto.position.y=.88;
  for(const n of dados.nomes)o[n]=new THREE.Bone();
  for(const n of dados.nomes){const [pai,x,y,z]=dados.ossos[n],de=pai?dados.ossos[pai]:[0,0,.88,0];o[n].position.set(x-de[1],y-de[2],z-de[3]);(pai?o[pai]:salto).add(o[n]);}
  root.updateMatrixWorld(true);
  const mat=bonecoPele(rugosidade,false),esqueleto=new THREE.Skeleton(dados.nomes.map(n=>o[n])),m=new THREE.SkinnedMesh(dados.g,mat);
  m.castShadow=true;m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),7);root.add(m);m.bind(esqueleto,m.matrixWorld);
  root.addEventListener('removed',()=>{mat.dispose();esqueleto.dispose();});
  return {root,salto,o,mat,ossos:dados.ossos};
}
// passo: comprimento da passada. ergue: altura do pé no passo. pesado: quanto o tronco afunda a cada apoio.
function esgAndar(b,{passo,ergue,pesado=.3}){
  const {root,salto,o,ossos}=b,P=esgPose(),y0=o.corpo.position.y,z0=o.corpo.position.z;
  const cauda=Object.keys(o).filter(n=>/^c\d+$/.test(n)).sort((a,c)=>+a.slice(1)-+c.slice(1)).map(n=>({n,x:0,v:0,y:0,w:0}));
  const orelha={x:0,v:0},chaves={x:0,v:0},chavesL={x:0,v:0},V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();
  const pernas=ESG_PERNAS.map(([n1,n2,n3,par],i)=>{
    const p=n=>V().set(...ossos[n].slice(1)),r1=p(n2).sub(p(n1)),r2=p(n3).sub(p(n2)),reto=p(n3).sub(p(n1)).normalize(),L=r1.length(),M=r2.length();
    return {n1,n2,n3,par,frente:i<2,lado:i%2?1:-1,L,M,d1:r1.clone().normalize(),d2:r2.clone().normalize(),polo:r1.clone().addScaledVector(reto,-r1.dot(reto)).normalize(),
      casa:p(n3),chao:V(),de:V(),s:1,alto:0,solto:0};
  });
  const T=V(),H=V(),u=V(),perp=V(),C=V(),lar=V(),vel=V(),antes=V(),qp=Q(),q1=Q(),q2=Q(),q3=Q(),qr=Q(),qf=Q(),inv=new THREE.Matrix4(),eul=new THREE.Euler();
  let ritmo=0,tempo=0,vez=0,primeiro=true,yAntes=0,guina=0;
  const onde=(l,frente,saida)=>{
    // Ponto de apoio ideal no mundo, já adiantado na direção do movimento.
    saida.copy(l.casa).multiplyScalar(root.scale.x).applyQuaternion(root.quaternion).add(root.position);saida.y=root.position.y+l.casa.y*root.scale.x;
    return saida.addScaledVector(vel,frente);
  };
  return {P,get ritmo(){return ritmo;},pernas,
    aplica(e,dt,alvo,taxa,vivo=1){
      const h=1-Math.exp(-taxa*dt);for(const c of ESG_QUATRO)P[c]+=(alvo[c]-P[c])*h;
      tempo+=dt;
      const dx=root.position.x-antes.x,dz=root.position.z-antes.z,salta=primeiro||Math.hypot(dx,dz)>1.2;antes.copy(root.position);
      let dy=root.rotation.y-yAntes;dy=Math.atan2(Math.sin(dy),Math.cos(dy));yAntes=root.rotation.y;
      if(dt>0&&!salta){const k=1-Math.exp(-14*dt);vel.x+=(dx/dt-vel.x)*k;vel.z+=(dz/dt-vel.z)*k;guina+=(clamp(dy/dt,-5,5)-guina)*k;}else vel.set(0,0,0);
      const v=Math.hypot(vel.x,vel.z)*vivo,noAr=(e?.alto||0)>.05,k=root.scale.x;
      ritmo+=((v>.25?1:0)-ritmo)*(1-Math.exp(-10*dt));
      // Passos: um par em diagonal de cada vez. Quanto mais rápido, mais curto o tempo no ar.
      const dura=clamp(passo*.5*k/Math.max(v,.01),.085,.26),folga=(.1+.12*Math.min(1,v/2))*passo*k,anda=[0,1].map(q=>pernas.some(l=>l.par===q&&l.s<1));
      for(const l of pernas){
        if(salta||noAr||vivo===0){onde(l,0,l.chao);l.s=1;l.alto=0;continue;}
        if(l.s<1){
          l.s=Math.min(1,l.s+dt/dura);onde(l,dura*(1-l.s)+dura*.5,lar);
          const f=l.s*l.s*(3-2*l.s);l.chao.lerpVectors(l.de,lar,f);l.chao.y=lar.y;l.alto=ergue*Math.sin(Math.PI*l.s);
        }else l.alto=0;
      }
      if(!salta&&!noAr&&vivo)for(const q of [vez,1-vez])if(!anda[0]&&!anda[1]){
        const par=pernas.filter(l=>l.par===q);
        if(par.some(l=>onde(l,0,lar).distanceTo(l.chao)>folga)){for(const l of par){l.de.copy(l.chao);l.s=0;}vez=1-q;anda[q]=true;}
      }
      primeiro=false;
      // Tronco: respira parado, sobe e afunda com os passos e cede para dentro da curva.
      const ar=pernas.reduce((s,l)=>s+l.alto,0)/4,frente=(pernas[0].alto+pernas[1].alto-pernas[2].alto-pernas[3].alto)/2,lado=(pernas[0].alto+pernas[2].alto-pernas[1].alto-pernas[3].alto)/2;
      const resp=vivo*Math.sin(tempo*2.3+(e?.wob||0));
      o.corpo.position.y=y0+P.y+pesado*(ar-ergue*.3*ritmo)+.012*resp;o.corpo.position.z=z0+P.z;
      o.corpo.rotation.set(P.inclina-frente*.25,P.gira,P.rola+lado*.35-guina*.02*vivo,'YXZ');
      o.peito.rotation.set(P.peito+.02*resp+frente*.2,guina*.035*vivo,-lado*.3,'YXZ');
      const olha=e?clamp(((e.face-root.rotation.y+Math.PI*3)%TAU)-Math.PI,-.7,.7)*vivo:0;
      const pesc=o.pescoco,meio=pesc?.45:0;
      pesc?.rotation.set(P.cab*meio,(P.cabY+olha)*meio,0,'YXZ');
      o.cabeca.rotation.set(P.cab*(1-meio)-P.inclina*.35-frente*.25+.03*resp,(P.cabY+olha)*(1-meio),0,'YXZ');
      if(o.queixo)o.queixo.rotation.x=P.queixo;
      bonecoMola(orelha,-.25*ritmo-P.queixo*.35,dt,120,10);
      for(const s of 'AB')o['orelha'+s]?.rotation.set(orelha.x+.05*Math.sin(tempo*(s==='A'?1.9:2.3)),0,0);
      salto.updateMatrixWorld(true);
      root.getWorldQuaternion(qr);
      for(const l of pernas){
        const a=o[l.n1],c=o[l.n2],d=o[l.n3],alca=P[l.n1],abre=l.frente?P[l.n1+'z']:0;
        // Pata livre quando a pose a levanta de verdade, no salto e na queda. Nos outros casos ela apoia.
        const quer=noAr?1:clamp((Math.abs(alca)-.6)/.35,0,1);l.solto+=(quer-l.solto)*(1-Math.exp(-26*dt));if(taxa>=99)l.solto=quer;
        inv.copy(a.parent.matrixWorld).invert();T.copy(l.chao);T.y+=l.alto*k;T.applyMatrix4(inv);
        H.copy(a.position);u.copy(T).sub(H);const D=clamp(u.length(),Math.abs(l.L-l.M)*1.05+.01,(l.L+l.M)*.995);u.normalize();
        perp.copy(l.polo).addScaledVector(u,-l.polo.dot(u)).normalize();
        const cs=clamp((l.L*l.L+D*D-l.M*l.M)/(2*l.L*D),-1,1),sn=Math.sqrt(1-cs*cs);
        C.copy(u).multiplyScalar(cs).addScaledVector(perp,sn);q1.setFromUnitVectors(l.d1,C);
        // Direção do segundo trecho a partir do cotovelo encontrado.
        u.multiplyScalar(D).addScaledVector(C,-l.L).normalize();q2.setFromUnitVectors(l.d2,u);
        a.quaternion.copy(q1).slerp(qf.setFromEuler(eul.set(alca,0,abre)),l.solto);
        q2.premultiply(q3.copy(q1).invert());c.quaternion.copy(q2).slerp(qf.setFromEuler(eul.set(l.frente?-.45:.55,0,0)),l.solto);
        a.parent.getWorldQuaternion(qp).multiply(a.quaternion).multiply(c.quaternion).invert();
        q3.copy(qp).multiply(qr).multiply(qf.setFromEuler(eul.set(l.alto/ergue*(l.s<.5?.7:-.15),0,0)));
        d.quaternion.copy(q3).slerp(qf.setFromEuler(eul.set(l.frente?.35:.5,0,0)),l.solto);
      }
      cauda.forEach((c,i)=>{
        bonecoMola(c,P.caudaY*(.6+.2*i)*Math.min(1,4.5/cauda.length)-guina*.05+vivo*(.09+.05*ritmo)*Math.sin(tempo*(1.7+2.5*ritmo)-i*.8),dt,Math.max(26,70-10*i),8);
        o[c.n].rotation.set(P.cauda*(i?2/cauda.length:1)-(i?0:P.inclina),c.x,0,'YXZ');
      });
      // A cauda nunca atravessa o piso: a junta sobe o que faltar e a seguinte volta a seguir reta.
      let sobra=0;const piso=root.position.y;
      cauda.forEach((c,i)=>{
        const b0=o[c.n],prox=cauda[i+1]&&o[cauda[i+1].n];b0.rotation.x-=sobra*.85;sobra=0;if(!prox)return;
        b0.updateWorldMatrix(true,false);H.copy(prox.position).applyMatrix4(b0.matrixWorld);T.setFromMatrixPosition(b0.matrixWorld);
        const comp=H.distanceTo(T),falta=piso+(.24-.02*i)*k-H.y;
        if(falta>0){sobra=Math.asin(clamp(falta/comp,0,.95));b0.rotation.x+=sobra;}
      });
      // Chaves balançam com o corpo e as guinadas.
      if(o.chaves){bonecoMola(chaves,clamp(v*.1+frente*2,-.6,.6),dt,90,5);bonecoMola(chavesL,clamp(guina*.12+lado*2,-.6,.6),dt,90,5);o.chaves.rotation.set(chaves.x-P.inclina-P.peito-P.cab*.45,0,chavesL.x);}
      salto.updateMatrixWorld(true);
    }};
}
