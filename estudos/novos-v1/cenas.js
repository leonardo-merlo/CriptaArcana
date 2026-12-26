// Quadros das armas: 0 vitrine, 1 antecipação, 2 contato, 3 recuperação, 4 poder de assinatura.
// Lança e foice têm seis: 4 é o golpe extra (giro esticado, corte depois do puxão) e 5 o poder.
globalThis.cena=(()=>{
const E=Estudo,F=Math.PI/2,X_=[1,0,0];
const C={
 martelo:{quem:'toran',o:.375,op:{rastro:[.05,.5,.8],alcance:1.3,largura:.62,cor:[[.1,.55,.75],[.9,1.35,1.45]]},q:[
   [0,{p:[0,0,-.08],t:[-.22,.35,0],M:[.2,2,-.02],g:[.1,.62,-.78],f:X_,haste:-.34,a:[.12,-.3],b:[-.1,.2],h:[-.1,0]}],
   [.27,{p:[0,-.08,.08],t:[.08,.12,0],M:[.12,1.85,.5],g:[.05,.86,.5],f:X_,haste:-.34,a:[.12,-.32],b:[-.1,.45]}],
   [.5,{p:[0,-.34,.24],t:[.55,-.1,0],M:[.06,.8,.82],g:[0,-.42,.9],f:X_,haste:-.34,a:[.12,-.36],b:[-.1,.56]}],
   [1,{p:[0,-.2,.08],t:[.3,.3,0],M:[.34,.8,.5],g:[.35,-.42,.8],f:X_,haste:-.34,a:[.12,-.3],b:[-.1,.36]}]]},
 lanca:{quem:'aventureira',o:.302,op:{},q:[
   [0,{p:[0,-.24,-.16],t:[.12,.95,0],M:[.2,1.06,-.36],g:[0,.03,1],f:X_,haste:.62,a:[.14,-.42],b:[-.08,.34]}],
   [.5,{p:[0,-.27,.28],t:[.34,.15,0],M:[.1,1.1,.8],g:[0,.02,1],f:X_,haste:-.42,a:[.14,-.5],b:[-.08,.6]}],
   [1,{p:[0,-.16,.04],t:[.14,.55,0],M:[.34,.96,.12],g:[-.1,.3,.94],f:X_,haste:.5,a:[.13,-.34],b:[-.08,.34]}]]},
 arco:{quem:'lira',o:.285,op:{},q:[
   [0,{p:[0,-.12,-.03],t:[.02,1.15,0],M:[.06,1.45,-.14],cm:[.6,.3,-1],g:[-.12,-.02,1],f:[0,1,0],O:[-.1,1.42,.9],e:[.1,1,0],ef:[0,0,1],a:[.12,-.34],b:[-.08,.34]}],
   [.5,{p:[0,-.12,-.08],t:[-.03,1.25,0],M:[.32,1.46,-.44],cm:[.6,.3,-1],g:[0,0,1],f:[0,1,0],O:[-.1,1.44,.9],e:[-.1,1,.12],ef:[0,0,1],a:[.12,-.36],b:[-.08,.36]}],
   [1,{p:[0,-.08,0],t:[.06,.6,0],M:[.3,1.05,.1],g:[.2,-.9,.3],f:[0,0,1],O:[-.3,1.12,.56],e:[.35,1,.1],ef:[0,-.1,1],a:[.12,-.24],b:[-.08,.24]}]]},
 foice:{quem:'aventureira',o:.302,op:{},q:[
   [0,{p:[0,-.2,-.08],t:[.1,-.5,0],M:[.5,1.05,.12],g:[.5,.8,.2],f:[0,0,1],O:[-.42,1.85,.05],a:[.13,.3],b:[-.1,-.3]}],
   [.5,{p:[0,-.24,.16],t:[.24,.6,0],M:[.5,1.12,-.26],g:[.5,.8,-.3],f:[0,0,1],O:[-.06,1.22,.86],a:[.13,-.4],b:[-.08,.5]}],
   [1,{p:[0,-.26,.12],t:[.3,-.5,0],M:[-.1,1.1,.68],g:[-.8,.2,.6],f:[0,1,0],O:[-.5,1,-.1],a:[.13,.4],b:[-.1,-.34]}]]}
};
const osso=(x,z)=>{const e=nasce('osso',x,z);e.st.stun=99;e.face=-F;e.mesh.rotation.y=-F;return e;};
const some=()=>{E.limpa();for(const e of enemies){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();}enemies.length=0;};
// Deixa sumir a poeira da chegada dos inimigos antes da foto.
const assenta=()=>{const q=enemies.map(e=>[e.pos.x,e.pos.z]);for(let i=0;i<50;i++)tick(.05);enemies.forEach((e,i)=>{e.pos.set(q[i][0],0,q[i][1]);e.mesh.position.set(q[i][0],e.mesh.position.y,q[i][1]);});};
const mao=(h,n)=>{const v=new THREE.Vector3(0,-.317,0);h.mesh.getObjectByName(n).localToWorld(v);return v.toArray();};
const arco=(x,y,z,r,l,span,cor,giro=0,o=.9)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=giro;scene.add(g);arcRibbon(g,r,l,span,cor,o);arcRibbon(g,r+.02,l*.22,span*.9,0xffffff,o);E.vivos[0].extra.push(g);return g;};
// Golpes de longo alcance: a lança que estica e a corrente que fisga e puxa.
const some1=()=>{p.mesh.visible=p.ring.visible=p.aimRing.visible=false;};
function alcance(a,k){
  const c=C[a],Q=v=>{const u=E.P(travGuarda,v,c.o);return [[0,u],[1,u]];},V=c.q.map(q=>q[1]),x0=-2.3;
  if(a==='lanca'){
    if(k===4){
      const roda=[0,1,2,3,4,5].map(i=>TAU*i/6+.2).map(t=>osso(2.15*Math.cos(t),1.75*Math.sin(t)));assenta();some1();
      roda.forEach(e=>{e.mesh.rotation.y=Math.atan2(-e.pos.x,-e.pos.z);e.mesh.rotation.x=-.3;});
      const h=E.heroi(c.quem,'lancaGiro',0,0,.75);h.pose(Q(V[1]),.5,{});
      arco(0,1.05,0,2.75,.5,4.9,0xffb52a,.75-2.45,.5);arco(0,1.0,0,2.2,.1,3.9,0xffe08a,.75-2,.6);
      const v=new THREE.Vector3(0,2.5,0);h.mesh.userData.wpn.localToWorld(v);E.brilho(v.x,v.y,v.z,0xffc04a,1.5);return;
    }
    const f=[-.1,1.05,2.2].map((x,i)=>osso(x,[.12,-.1,.08][i]));assenta();some1();
    const h=E.heroi(c.quem,k===2?'lancaLonga':'lanca',x0,0,F);h.pose(Q(V[k-1]),.5,{});
    const v=new THREE.Vector3(0,1.75,0);h.mesh.userData.wpn.localToWorld(v);
    if(k===1){E.brilho(v.x,v.y,v.z,0xffd65a,1.2,.9);}
    if(k===2){v.set(0,4.1,0);h.mesh.userData.wpn.localToWorld(v);const L=mao(h,'swordElbow');
      E.raio([L[0]+1.2,L[1],L[2]],[v.x+.7,v.y,v.z],0xffc83a,.13,0,.28);
      f.forEach(e=>{e.mesh.rotation.x=-.32;E.brilho(e.pos.x,v.y,.25,0xffc04a,1.3,.8);E.brilho(e.pos.x,v.y,.25,0xffffff,.4);});}
    if(k===3)f.forEach(e=>{e.mesh.rotation.x=-.2;E.brilho(e.pos.x,1.1,.2,0xffd65a,.8,.35);});
    return;
  }
  const puxa={p:[0,-.24,-.2],t:[-.1,-.5,0],M:[.44,1.62,-.2],g:[.25,.9,-.35],f:[0,0,1],O:[-.34,1.02,.34],a:[.14,-.42],b:[-.08,.46],h:[.05,0]};
  const e=osso([0,1.9,1.95,.15,-1.15][k],0);osso(2.3,-1.35);assenta();some1();
  const h=E.heroi(c.quem,'foice',x0,0,F);h.pose(Q(k===3?puxa:V[k===4?2:k-1]),.5,{});
  const O=mao(h,'freeElbow');
  if(k===1){arco(O[0],O[1]+.12,O[2],.78,.1,4.2,0xff2b4e,1,.7);E.corrente(O,[O[0]+.5,O[1]+.12,O[2]+.6],.02);}
  if(k===2){e.mesh.rotation.x=-.3;E.corrente(O,[1.72,1.2,.05],.05);E.brilho(1.85,1.2,.1,0xff2b4e,1.9);E.brilho(1.85,1.2,.1,0xffffff,.6);E.raio([O[0]+.3,O[1],O[2]],[1.7,1.2,.05],0xff2b4e,.1,.02,.3);}
  if(k===3){e.mesh.position.y=.55;e.mesh.rotation.x=.85;E.corrente(O,[-.62,.86,.12],.03);E.brilho(-.5,.86,.2,0xff2b4e,1.2,.8);
    for(const [y,z,o] of [[.7,.25,.4],[1.05,-.2,.3],[1.4,.1,.4]])E.raio([.4,y,z],[2.3,y,z],0xff5a74,.035,0,o);}
  if(k===4){e.mesh.rotation.x=-.45;e.mesh.position.y=.18;arco(x0,1.1,0,1.75,.34,2.3,0xb80f2c,F-.1,.85);E.corrente(O,[x0+.35,.12,.8],.1);E.brilho(-1.1,1.15,.2,0xff2b4e,1.7);E.brilho(-1.1,1.15,.2,0xffffff,.6);}
}
return (a,k)=>{
  some();
  if(k&&(a==='lanca'||a==='foice')){if(k<5)return alcance(a,k);k=4;}
  const c=C[a],op=c.op,x0=k===4?0:-1.15;
  if(a==='lanca'&&!k){E.vitrine('lanca',-1.75,.62,.7,[0,.3,-.62],.8);E.vitrine('lancaLonga',-1.0,.72,0,[0,.3,-.95],.8);E.brilho(.9,1.9,-.5,0xffc83a,2.6,.25);return;}
  if(!k){
    E.vitrine(a,{martelo:-.1,lanca:-.62,arco:0,foice:-.35}[a],{martelo:1,lanca:.62,arco:1.2,foice:.72}[a],0,{martelo:[0,.35,-.5],lanca:[0,.3,-.62],arco:[0,-.9,-.25],foice:[0,.2,-.35]}[a],{martelo:1.35,lanca:1.02,arco:1.2,foice:1.5}[a]);
    if(a==='foice')E.corrente([-.6,.28,.05],[1.1,.35,.4],.18);
    E.brilho(0,1.4,-.5,E.ARMAS[a].brilho,3.4,.22);return;
  }
  const q=c.q.map(([t,v])=>[t,E.P(travGuarda,v,c.o)]);
  if(k<4){
    const alvo=osso(k===3&&a==='foice'?.35:k===2&&a==='martelo'?.95:1.35,k===2&&a==='martelo'?-.55:0);
    if(a==='martelo'&&k<3)osso(1.7,.75);
    assenta();p.mesh.visible=p.ring.visible=p.aimRing.visible=false;
    const h=E.heroi(c.quem,a,x0,0,F),fase=[0,0,.5,1][k];
    h.pose(q,fase,{...op,solta:a==='arco'&&k>1});
    if(k===2)alvo.mesh.rotation.x=-.32;
    const L=mao(h,'swordElbow'),O=mao(h,'freeElbow');
    if(a==='martelo'){if(k===1)E.brilho(L[0]-.8,L[1]+.55,L[2],0x8fe9ff,1.8,.8);if(k===2){E.gelo(.55,0,.55,9,.75);E.brilho(.55,.4,0,0xffffff,1.5,.9);}if(k===3)E.gelo(.55,0,.6,7,.3);}
    if(a==='lanca'){if(k===1)E.brilho(L[0]+1.5,L[1]+.05,L[2],0xffd65a,1.1,.9);
      if(k===2){for(const [r,o,l] of [[.2,.3,2.5],[.12,.4,2.8],[.05,.9,3.1]]){E.raio([L[0]+.1,L[1],L[2]],[L[0]+.9,L[1]+.02,L[2]],0xffc83a,0,r,o);E.raio([L[0]+.9,L[1]+.02,L[2]],[L[0]+l,L[1]+.05,L[2]],0xffc83a,r,0,o);}E.brilho(1.3,L[1]+.03,L[2],0xffc04a,1.7,.8);E.brilho(1.3,L[1]+.03,L[2],0xffffff,.5);}
      if(k===3)E.brilho(1.3,1.1,0,0xffd65a,.9,.35);}
    if(a==='arco'){if(k===1){E.brilho(O[0]+.05,O[1],O[2],0xdfe6ff,1.3,.95);E.brilho(O[0]+.05,O[1],O[2],0xffffff,.5);}
      if(k===2){E.raio([O[0],O[1],O[2]],[1.3,1.25,0],0xcfd8ff,.015,.09,.8);E.raio([O[0]+.5,O[1],O[2]],[1.35,1.25,0],0xffffff,.012,.04,1);E.brilho(1.3,1.25,.05,0xdfe6ff,2);E.brilho(1.3,1.25,.05,0xffffff,.7);}
      if(k===3)E.brilho(1.3,1.2,0,0xcfd8ff,.8,.35);}
    if(a==='foice'){
      if(k===1){const g=arco(O[0],O[1]+.12,O[2],.72,.1,3.6,0xff2b4e,1,.7);E.corrente(O,[O[0]+.45,O[1]+.12,O[2]+.55],.02);}
      if(k===2){E.corrente(O,[1.32,1.15,.02],.06,0);E.brilho(1.3,1.15,.05,0xff2b4e,1.9);E.brilho(1.3,1.15,.05,0xffffff,.6);}
      if(k===3){E.corrente(O,[.3,.95,.05],.22,0);arco(x0,1.1,0,1.75,.24,1.9,0xb80f2c,F-.1,.75);}
    }
    return;
  }
  // Poder de assinatura.
  const roda=[0,1,2,3,4].map(i=>TAU*i/5+.5).map(t=>osso(2*Math.cos(t),1.7*Math.sin(t)));
  assenta();p.mesh.visible=p.ring.visible=p.aimRing.visible=false;
  roda.forEach(e=>e.mesh.rotation.y=Math.atan2(-e.pos.x,-e.pos.z));
  const h=E.heroi(c.quem,a,a==='arco'?-2.6:0,0,F);
  if(a==='martelo'){roda.forEach(e=>e.mesh.rotation.x=-.3);h.pose(q,.5,{});E.gelo(0,0,1.25,11,.55);E.gelo(0,0,1.85,17,1.05);E.brilho(.9,.35,0,0xffffff,1.3,.8);}
  if(a==='arco'){
    h.pose([[0,E.P(travGuarda,{p:[0,-.12,-.08],t:[-.4,1.1,0],M:[.26,1.4,-.4],g:[0,1,.4],O:[-.1,1.98,.5],e:[-.1,.45,-.9],ef:[0,.9,.45],a:[.12,-.36],b:[-.08,.36]},c.o)],[1,E.P(travGuarda,{p:[0,-.12,-.08],t:[-.4,1.1,0],M:[.26,1.4,-.4],g:[0,1,.4],O:[-.1,1.98,.5],e:[-.1,.45,-.9],ef:[0,.9,.45],a:[.12,-.36],b:[-.08,.36]},c.o)]],.5,{solta:true});
    for(let i=0;i<13;i++){const t=i*2.4,r=.45+1.6*Math.sqrt(i/13),x=.4+r*Math.cos(t),z=r*.8*Math.sin(t),y=i%3?.05:1.1+.3*(i%2);
      E.raio([x-.9,y+3.4,z],[x,y,z],0xaebcff,.0,.07,.6);E.raio([x-.35,y+1.3,z],[x,y,z],0xffffff,.0,.035,1);E.brilho(x,y+.05,z,0xdfe6ff,i%3?1:.6,.9);}
    const l=arco(.4,.08,0,2.15,.1,TAU*.999,0xcfd8ff,0,.7);
  }
  if(a==='lanca'){
    h.pose([[0,E.P(travGuarda,{p:[0,-.08,0],t:[.02,.2,0],M:[.34,1.5,.42],g:[0,1,0],f:[0,0,1],O:[-.5,1.75,.3],a:[.14,-.2],b:[-.1,.2],h:[-.15,0]},c.o)],[1,E.P(travGuarda,{p:[0,-.08,0],t:[.02,.2,0],M:[.34,1.5,.42],g:[0,1,0],f:[0,0,1],O:[-.5,1.75,.3],a:[.14,-.2],b:[-.1,.2],h:[-.15,0]},c.o)]],.5,{});
    arco(0,.08,0,2.2,.18,TAU*.999,0xffc83a,0,.8);arco(0,.09,0,1.2,.06,TAU*.999,0xffe08a,0,.7);
    for(let i=0;i<12;i++){const t=TAU*i/12;E.raio([2.2*Math.cos(t),0,2.2*Math.sin(t)],[2.3*Math.cos(t),i%2?1:1.7,2.3*Math.sin(t)],0xffc83a,.09,.0,.55);}
    const m=mao(h,'swordElbow');for(const [r,o] of [[.42,.12],[.24,.16],[.1,.3]])E.raio([m[0],0,m[2]],[m[0],5.5,m[2]],0xffc83a,r,r*.7,o);E.brilho(m[0],m[1]+1.15,m[2],0xffd27a,1.7);
  }
  if(a==='foice'){
    h.pose(q,.5,{});const O=mao(h,'freeElbow');E.corrente(O,[1.75,1,.95],.02,.12);
    arco(0,.95,0,2.15,.26,4.6,0xb80f2c,.9,.75);arco(0,.6,0,1.55,.09,3.4,0xb80f2c,2.2,.5);
    E.brilho(1.75,1,.95,0xff2b4e,1.6);
    // Elos de sangue ligam os alvos.
    roda.forEach((e,i)=>{const o=roda[(i+1)%5];E.raio([e.pos.x,1.1,e.pos.z],[o.pos.x,1.1,o.pos.z],0xff4a66,.018,.018,.75);E.brilho(e.pos.x,1.1,e.pos.z,0xff2b4e,.6,.8);});
  }
};
})();
