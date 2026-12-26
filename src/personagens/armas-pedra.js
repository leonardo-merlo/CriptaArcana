// Armas da prévia. Toda lâmina ou haste aponta para +Y, com a face larga em +Z.
const PEDRA_AZUIS=[0x31498F,0x263A78],PEDRA_OURO=0xE9A64B,PEDRA_LATAO=0xFFB452;
// Cor própria, sem luz da cena: gemas, sulcos e páginas continuam legíveis no escuro.
const pedraBrilho=(brilho=1)=>{
  const m=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide});
  m.color.setScalar(brilho);return m;
};
// Perfil em losango com centro e largura próprios por altura. rows=[[y,centro,largura,espessura],...]
function pedraLamina(E,color,rows){
  const start=E.mark(),r=Math.SQRT1_2;
  E.loft(color,rows.map((_,i)=>[0,i,0,1,1]),4);
  E.transform(start,(x,i,z)=>{const [y,cx,w,d]=rows[Math.round(i)];return [cx+(x+z)*r*w,y,(z-x)*r*d];});
}
function pedraBroquel(E){
  const deitar=(x,y,z)=>[x,-z,y],domo=(x,y)=>.074+.062*(1-(x*x+y*y)/.144);
  let m=E.mark();
  E.loft(0x5A3524,[[0,-.045,0,.33,.33],[0,0,0,.43,.43]],16);
  E.loft(PEDRA_OURO,[[0,-.014,0,.43,.43],[0,.014,0,.474,.474],[0,.056,0,.466,.466],[0,.08,0,.42,.42],[0,.062,0,.38,.38]],16);
  E.loft(0x11162C,[[0,.05,0,.384,.384],[0,.068,0,.38,.38]],16);
  E.loft(PEDRA_OURO,[[0,.1,0,.165,.165],[0,.158,0,.157,.157],[0,.166,0,.128,.128]],8);
  E.loft(PEDRA_LATAO,[[0,.158,0,.118,.118],[0,.262,0,.012,.012]],8);
  E.transform(m,deitar);
  for(let i=0;i<8;i++){
    const a=TAU*i/8+.03,b=TAU*(i+1)/8-.03,c=(a+b)/2;
    m=E.mark();
    E.panel(PEDRA_AZUIS[i%2],0,0,0,[[.13,a],[.376,a],[.38,c],[.376,b],[.13,b]].map(([r,t])=>[r*Math.cos(t),r*Math.sin(t)]),.012);
    E.transform(m,(x,y,z)=>[x,y,z+domo(x,y)-.012]);
    E.oval(PEDRA_LATAO,.427*Math.cos(c),.427*Math.sin(c),.083,.027,.027,.021,6);
  }
  // Estrela da cripta: quatro raios de latão saindo do umbo.
  for(let i=0;i<4;i++){
    const t=TAU*i/4+Math.PI/2,c=Math.cos(t),s=Math.sin(t);
    m=E.mark();
    E.pleat(PEDRA_LATAO,0,0,0,[[.14,-.05],[.21,-.036],[.35,0],[.21,.036],[.14,.05]],.012);
    E.transform(m,(x,y,z)=>[x*c-y*s,x*s+y*c,z*.6+domo(x,y)]);
  }
  E.tube(0x6A3D26,[[-.02,.14,-.02,.026],[-.02,.1,-.1,.03],[-.02,-.1,-.1,.03],[-.02,-.14,-.02,.026]],5);
}
function pedraAdaga(E){
  E.loft(0x4A2A20,[[0,-.17,0,.044,.05],[0,.1,0,.05,.056]],6);
  for(const y of [-.12,-.055,.01])E.loft(0x7A4632,[[0,y,0,.052,.058],[0,y+.03,0,.054,.06]],6);
  E.loft(PEDRA_OURO,[[0,-.25,0,.05,.05],[0,-.235,0,.078,.078],[0,-.18,0,.078,.078],[0,-.165,0,.05,.05]],8);
  E.oval(PEDRA_LATAO,0,-.255,0,.035,.03,.035,6);
  E.loft(PEDRA_OURO,[[0,.09,0,.1,.07],[0,.105,0,.185,.092],[0,.155,0,.185,.092],[0,.172,0,.1,.07]],8);
  pedraLamina(E,0xE4E7F1,[[.16,0,.088,.034],[.3,-.018,.108,.034],[.52,-.03,.104,.031],[.74,.01,.084,.026],[.95,.095,.05,.017],[1.13,.215,.002,.002]]);
  pedraLamina(E,0x899AB9,[[.17,0,.056,.046],[.3,-.018,.06,.046],[.52,-.03,.054,.042],[.74,.01,.042,.035],[.95,.095,.02,.022],[1.05,.16,.002,.004]]);
}
// Veio ametista dos dois lados da lâmina.
function pedraVeio(E){
  for(const s of [1,-1]){
    const m=E.mark();
    E.panel(0xB45CFF,0,0,.041,[[-.022,.2],[.018,.23],[.012,.44],[.03,.6],[.012,.74],[-.028,.58],[-.052,.44]],.007);
    E.panel(0xF0D8FF,0,0,.049,[[-.014,.27],[-.004,.29],[-.012,.44],[.006,.62],[-.024,.45]],.003);
    if(s<0)E.transform(m,(x,y,z)=>[x,y,-z],true);
  }
}
function pedraSulco(E){
  for(const s of [1,-1]){
    const m=E.mark();
    E.panel(0x25D9C8,0,0,.062,[[-.026,.27],[.026,.27],[.022,.84],[0,.98],[-.022,.84]],.008);
    if(s<0)E.transform(m,(x,y,z)=>[x,y,-z],true);
  }
}
function pedraHaste(E){
  E.tube(0x6B3B24,[[0,-.93,0,.047],[.012,-.5,.008,.05],[-.008,0,-.006,.053],[.01,.5,.008,.05],[0,1.24,0,.052]],7);
  // Tira de couro em espiral no terço de cima e no apoio da mão.
  for(const [y,n] of [[-.2,5],[.62,8]])for(let i=0;i<n;i++){
    const m=E.mark();
    E.loft(i%2?0x3F2219:0x4E2B1E,[[0,0,0,.06,.06],[0,.034,0,.062,.062]],7);
    E.transform(m,(x,h,z)=>[x,y+.063*i+h+x*.42,z]);
  }
  for(const y of [-.86,-.4,.42,.5,1.16])E.loft(PEDRA_OURO,[[0,y,0,.058,.058],[0,y+.012,0,.074,.074],[0,y+.05,0,.074,.074],[0,y+.062,0,.058,.058]],8);
  E.loft(PEDRA_LATAO,[[0,-1.09,0,.006,.006],[0,-1,0,.066,.066],[0,-.9,0,.074,.074],[0,-.88,0,.05,.05]],8);
  E.loft(PEDRA_OURO,[[0,1.2,0,.06,.06],[0,1.25,0,.115,.115],[0,1.3,0,.12,.12],[0,1.36,0,.06,.06]],8);
  // Garfo: dois chifres que abrem e fecham sobre o cristal.
  for(const s of [-1,1]){
    E.tube(PEDRA_OURO,[[s*.02,1.3,0,.055],[s*.15,1.4,0,.078],[s*.275,1.56,0,.086],[s*.31,1.76,0,.07],[s*.265,1.95,0,.045],[s*.17,2.12,0,.004]],6,.62);
    E.tube(PEDRA_LATAO,[[s*.3,1.6,0,.05],[s*.41,1.68,0,.034],[s*.45,1.78,0,.003]],5,.6);
  }
}
function pedraCristal(E){
  const n=6,ys=[-.3,-.02,.33],r=.145;
  for(let i=0;i<n;i++){
    const p=k=>[r*Math.cos(TAU*k/n),r*Math.sin(TAU*k/n)],[a,b]=[p(i),p(i+1)],m=E.mark();
    // Cada faceta recebe um azul, como uma safira lapidada.
    E.panel([0x2F6BFF,0x7FC4FF,0x1C49D8,0xA9E0FF,0x3C86FF,0x1B3FC0][i],0,0,0,[[0,0],[1,0],[0,1]],.001);
    E.transform(m,(u,v)=>v>.5?[0,ys[2],0]:u>.5?[b[0],ys[1],-b[1]]:[a[0],ys[1],-a[1]]);
    const l=E.mark();
    E.panel([0x1B45C8,0x3E8CFF,0x14319C,0x64B0FF,0x2559DD,0x122C8E][i],0,0,0,[[0,0],[1,0],[0,1]],.001);
    E.transform(l,(u,v)=>v>.5?[0,ys[0],0]:u>.5?[b[0],ys[1],-b[1]]:[a[0],ys[1],-a[1]]);
  }
}
// Metade da capa. x cresce da lombada para fora, y é o lado das páginas.
function pedraCapa(E){
  const deitar=(x,y,z)=>[x,z,-y];
  const m=E.mark();
  E.panel(0x26356F,.03,0,-.062,[[0,-.39],[.56,-.39],[.56,.39],[0,.39]],.05);
  E.panel(0x31498F,.03,0,-.076,[[.06,-.32],[.5,-.32],[.5,.32],[.06,.32]],.016);
  for(const [x,y] of [[.555,.355],[.555,-.355]]){
    const sy=Math.sign(y);
    E.panel(PEDRA_OURO,x,y,-.082,[[.05,.05*sy],[-.13,.05*sy],[-.13,.0],[-.05,-.05*sy],[-.02,-.13*sy],[.05,-.13*sy]],.09);
    E.oval(PEDRA_LATAO,x-.02,y-.01*sy,-.086,.022,.022,.016,6);
  }
  for(const y of [-.26,.26])E.panel(PEDRA_OURO,0,y,-.075,[[-.05,-.045],[.12,-.045],[.12,.045],[-.05,.045]],.02);
  E.transform(m,deitar);
}
function pedraFolhas(E,lado){
  // Bloco de páginas com degraus e runas a tinta.
  const start=E.mark();
  for(const [i,w] of [[0,.5],[1,.48],[2,.45]])E.panel([0xD9A85C,0xF0C983,0xFFE3AE][i],.03,0,.03*i,[[0,-.35+.01*i],[w,-.35+.01*i],[w,.35-.01*i],[0,.35-.01*i]],.03);
  for(let i=0;i<6;i++)E.panel(0xA8652C,.09,.24-.085*i,.091,[[0,-.012],[.3-(i*7%3)*.06,-.012],[.3-(i*7%3)*.06,.012],[0,.012]],.002);
  E.transform(start,(x,y,z)=>[lado*x,z-.012,-y*(lado>0?1:1)],lado<0);
}
function pedraPagina(E){
  // Folha solta: curva para cima conforme se afasta da lombada.
  const n=5,m=E.mark();
  for(let i=0;i<n;i++)E.panel([0xFFE9BD,0xFFE1A6,0xFFD990,0xFFE4AF,0xFFEFCB][i],i,0,0,[[0,-.33],[1,-.33],[1,.33],[0,.33]],.004);
  for(let i=0;i<4;i++)E.panel(0xB06A2B,1,.2-.13*i,.006,[[0,-.014],[2.6-(i%2),-.014],[2.6-(i%2),.014],[0,.014]],.001);
  E.transform(m,(x,y,z)=>{const t=x/n;return [.47*t,.13*Math.sin(t*2.6)+z,-y];});
}
function pedraGrimorio(hero,mat,luz){
  const book=pedraJoint(hero,-.6,1.4,.5);book.name='Grimório';book.scale.setScalar(.82);
  const covers=[-1,1].map(s=>{
    const half=pedraJoint(book,0,0,0);
    const capa=pedraEsculpida(half,'grimorio-capa',mat,pedraCapa);
    if(s<0)capa.rotation.y=Math.PI;
    pedraEsculpida(half,'grimorio-folhas'+s,luz,E=>pedraFolhas(E,s)).castShadow=false;
    if(s>0)pedraEsculpida(half,'grimorio-fecho',mat,E=>{
      const m=E.mark();E.keyhole(.33,0,.078,.62,PEDRA_LATAO);E.transform(m,(x,y,z)=>[x,-z,y]);
    });
    return half;
  });
  pedraEsculpida(book,'grimorio-lombada',mat,E=>{
    const m=E.mark();
    E.loft(0x4B1C38,[[0,-.4,0,.055,.05],[0,.4,0,.055,.05]],6);
    for(const y of [-.36,-.2,.13,.29])E.loft(PEDRA_OURO,[[0,y,0,.068,.062],[0,y+.07,0,.068,.062]],6);
    E.transform(m,(x,y,z)=>[x,z-.045,-y]);
    E.panel(0xC72434,0,-.06,.4,[[-.05,0],[.05,0],[.05,-.3],[0,-.24],[-.05,-.3]],.012);
    E.panel(PEDRA_LATAO,0,-.06,.413,[[0,-.12],[.026,-.16],[0,-.2],[-.026,-.16]],.006);
  });
  const pages=[0,1,2].map(()=>{
    const page=pedraJoint(book,0,.06,0);
    pedraEsculpida(page,'grimorio-pagina',luz,pedraPagina).castShadow=false;
    return page;
  });
  return Object.assign(book,{userData:{covers,pages,page:pages[0]}});
}
function pedraLoadout(p){
  const u=p.mesh.userData,i=pedraTypes.indexOf(p.weapon.type),novo=!u.gear;
  if(novo){
    const mat=prisonFinish(.48),luz=pedraBrilho(.92),gema=pedraBrilho(1),fio=pedraBrilho(1);
    const off=p.mesh.getObjectByName('freeElbow');
    const shield=pedraJoint(off,0,-.2,0);shield.name='Broquel';
    pedraEsculpida(shield,'broquel',mat,pedraBroquel,0,0,.11);
    const knife=g=>{
      pedraEsculpida(g,'adaga',mat,pedraAdaga).name='Fio curvo';
      pedraEsculpida(g,'adaga-veio',fio,pedraVeio).castShadow=false;
      return g;
    };
    const left=knife(pedraJoint(off,0,-.317,0)),right=knife(new THREE.Group());
    left.scale.x=-1;
    const staff=new THREE.Group();staff.name='Cajado';staff.scale.setScalar(.84);
    pedraEsculpida(staff,'cajado',mat,pedraHaste);
    const crystal=pedraEsculpida(staff,'safira',gema,pedraCristal,0,1.74,0);crystal.castShadow=false;
    const glow=pedraGlow(staff,0x3d94ff,1.2,0,1.74,0);
    if(u.travelBlade)pedraEsculpida(u.travelBlade,'espada-sulco',fio,pedraSulco).castShadow=false;
    const book=pedraGrimorio(p.mesh,mat,luz),aura=pedraGlow(book,0xffa335,1.25,0,.2,0);
    // Fio de energia do livro ao cristal: uma só fita, refeita durante a carga.
    const line=new THREE.Mesh(new THREE.BufferGeometry(),fadeMat(0x3d9bff,.9));
    line.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(17*6),3).setUsage(THREE.DynamicDrawUsage));
    line.geometry.setIndex(Array.from({length:16},(_,k)=>[2*k,2*k+1,2*k+2,2*k+2,2*k+1,2*k+3]).flat());
    line.material.side=THREE.DoubleSide;line.material.blending=THREE.AdditiveBlending;
    line.frustumCulled=false;line.visible=false;p.mesh.add(line);
    u.gear={shield,right,left,staff,crystal,glow,book,aura,line,gema,luz,fio,bookV:0,bookY:1.4,open:.8,turn:0};
    p.mesh.addEventListener('removed',()=>{
      for(const m of [mat,luz,gema,fio,line.material,glow.material,aura.material])m.dispose();
      line.geometry.dispose();
    });
  }
  const {left,right,shield,staff,book,line}=u.gear;
  shield.visible=i===0;left.visible=i===1;book.visible=i===2;line.visible=false;
  if(i) {u.wpn.clear();u.wpn.add(i===1?right:staff);u.wpn.scale.setScalar(1);}
  p.windup=p.slice=p.gesture=p.solta=null;
  armasNovas.equipa(p);
  if(!novo)pedraSom('arma-troca',{x:p.pos.x,z:p.pos.z});
}

/* Posturas por arma. Canais explicados em espada-aventureiro.js. */
const adagaGuarda=travPose(null,{p:[.02,-.2,.03],t:[.36,-.3,0],m:[.5,.12,.36],cm:[1,.1,-.6],g:[.5,-.3,.82],f:[0,1,.3],
  o:[-.62,.34,-.08],co:[-.6,.4,-1],e:[-.86,-.12,-.4],ef:[0,1,0],a:[.13,.32],b:[-.14,-.36]});
const adagaCorrida=travPose(adagaGuarda,{p:[0,-.13,.04],t:[.34,0,0],m:[.52,.12,-.1],g:[.62,-.12,-.78],o:[-.52,.12,-.1],e:[-.62,-.12,-.78]});
const adagaDefesa=travPose(adagaGuarda,{p:[0,-.24,-.05],t:[.2,0,0],m:[.13,.4,.5],cm:[1,-.7,0],g:[-.62,.66,.42],f:[.1,.7,.7],
  o:[-.13,.38,.44],co:[-1,-.7,0],e:[.62,.66,.42],ef:[-.1,.7,.7],a:[.14,-.3],b:[-.12,.26]});
const adagaArranque=travPose(travArranque,{t:[1.05,0,0],m:[.4,.24,-.36],g:[.3,.06,-.95],o:[-.4,.24,-.36],co:[-.6,.6,-.6],e:[-.3,.06,-.95],ef:[0,1,0]});
const adagaCorte=[
  [0,travPose(adagaGuarda,{t:[.28,.42,0],m:[.64,.5,-.02],g:[.86,.32,-.38],f:[-.2,1,0],a:[.13,.2],b:[-.14,-.3]})],
  [.2,travPose(adagaGuarda,{t:[.28,.5,0],m:[.62,.5,.06],g:[.95,.26,-.1],f:[-.2,1,0],a:[.13,.38],b:[-.14,-.34]})],
  [.42,travPose(adagaGuarda,{p:[.02,-.24,.17],t:[.44,-.1,0],m:[.22,.4,.61],cm:[1,-.4,-.2],g:[.18,.02,1],f:[-.1,1,.1],a:[.13,.46],b:[-.14,-.42]})],
  [.66,travPose(adagaGuarda,{p:[-.02,-.23,.16],t:[.42,-.55,0],m:[-.08,.26,.54],cm:[1,-.6,0],g:[-.9,-.16,.4],f:[0,1,.1],a:[.13,.46],b:[-.14,-.42]})],
  [1,travPose(adagaGuarda,{p:[0,-.21,.09],t:[.38,-.5,0],m:[.02,.22,.46],cm:[1,-.5,-.1],g:[-.82,-.12,.3],a:[.13,.4],b:[-.14,-.38]})]];
const adagaCorteLivre=adagaCorte.map(([t,v])=>[t,travEspelho(v)]);
// Final cruzado: as duas lâminas descem em diagonais opostas e abrem do outro lado.
const adagaCruz=[
  [0,travPose(adagaGuarda,{p:[0,-.08,-.04],t:[-.04,0,0],m:[.6,.82,.02],cm:[1,0,-.6],g:[.66,.72,-.3],f:[-.5,.4,.6],o:[-.6,.82,.02],co:[-1,0,-.6],e:[-.66,.72,-.3],ef:[.5,.4,.6],a:[.13,.1],b:[-.14,-.26]})],
  [.22,travPose(adagaGuarda,{p:[0,-.08,.04],t:[.02,0,0],m:[.56,.86,.2],cm:[1,0,-.6],g:[.6,.8,.1],f:[-.5,.4,.6],o:[-.56,.86,.2],co:[-1,0,-.6],e:[-.6,.8,.1],ef:[.5,.4,.6],a:[.13,.42],b:[-.14,-.32]})],
  [.42,travPose(adagaGuarda,{p:[0,-.27,.24],t:[.5,0,0],m:[.1,.48,.62],cm:[1,-.4,0],g:[-.18,.12,1],f:[-.6,.8,.1],o:[-.1,.44,.58],co:[-1,-.4,0],e:[.18,.12,1],ef:[.6,.8,.1],a:[.13,.52],b:[-.14,-.44]})],
  [.68,travPose(adagaGuarda,{p:[0,-.31,.24],t:[.6,0,0],m:[-.2,.2,.5],cm:[1,-.4,0],g:[-.82,-.38,.42],f:[-.4,.9,.1],o:[.2,.12,.46],co:[-1,-.4,0],e:[.82,-.38,.42],ef:[.4,.9,.1],a:[.13,.52],b:[-.14,-.44]})],
  [1,travPose(adagaGuarda,{p:[.01,-.22,.1],t:[.4,-.12,0],m:[.3,.16,.44],o:[-.4,.26,.2],e:[-.8,-.1,.2],a:[.13,.4],b:[-.14,-.4]})]];
const adagaQueda=travQueda.map(([t,v])=>[t,travPose(v,t<.8?{e:[-.6,-.4,.7],ef:[0,1,.3]}:{e:[-.75,0,.66],ef:[0,1,0]})]);

const magoGuarda=travPose(null,{p:[.01,-.08,0],t:[.07,.34,0],m:[.56,.3,.04],cm:[.8,-.4,-.8],g:[.36,.92,.1],f:[0,0,1],
  o:[-.46,.34,.4],co:[-.8,-1,-.2],e:[0,1,0],ef:[0,0,1],a:[.12,-.24],b:[-.08,.22]});
const magoCorrida=travPose(magoGuarda,{p:[0,-.07,.02],t:[.14,.1,0],m:[.54,.12,.02],g:[.42,.72,-.5],o:[-.44,.26,.3]});
const magoDefesa=travPose(magoGuarda,{p:[0,-.2,-.04],t:[.12,.3,0],m:[.12,.38,.5],cm:[1,-.6,0],g:[-.62,.74,.2],f:[.1,0,1],o:[-.36,.62,.46],co:[-1,-.6,0],a:[.16,-.34],b:[-.1,.3]});
const magoArranque=travPose(travArranque,{m:[.42,.28,-.28],g:[.36,.12,-.92],f:[0,1,0],o:[-.36,.22,-.2]});
// Fase 0 a 1 é a carga; de 1 a 2, a soltura e a recuperação.
const magoPega={m:[.58,.44,-.16],cm:[1,-.2,-.6],g:[.4,.88,-.3]};
const magoAlto={p:[0,.02,.02],t:[-.2,.05,0],m:[.34,1.16,.14],cm:[1,.2,-.3],g:[.02,1,.04],o:[-.5,1.08,.16],co:[-1,.2,-.3],h:[-.32,0]};
const magoGestos={
  basico:[[0,travPose(magoGuarda,{t:[.02,.5,0],...magoPega,o:[-.42,.44,.46]})],
    [.62,travPose(magoGuarda,{p:[.03,-.12,-.07],t:[-.04,.72,0],m:[.56,.52,-.24],cm:[1,-.2,-.6],g:[.34,.84,-.46],o:[-.4,.56,.48],b:[-.08,.4]})],
    [1,travPose(magoGuarda,{p:[0,-.16,.14],t:[.24,-.12,0],m:[.24,.54,.56],cm:[1,-.5,0],g:[.02,.62,.8],o:[-.56,.32,-.02],b:[-.08,.46]})],
    [1.28,travPose(magoGuarda,{p:[0,-.17,.15],t:[.28,-.2,0],m:[.2,.52,.6],cm:[1,-.5,0],g:[-.03,.5,.88],o:[-.58,.3,-.06],b:[-.08,.46]})],
    [2,travPose(magoGuarda,{b:[-.08,.34]})]],
  10:[[0,travPose(magoGuarda,{p:[0,-.2,0],t:[.26,.2,0],m:[.44,.26,.34],g:[.12,.96,.2],o:[-.36,.2,.44]})],
    [.5,travPose(magoGuarda,{p:[0,-.24,0],t:[.3,.24,0],m:[.44,.24,.34],g:[.12,.96,.2],o:[-.36,.16,.44]})],
    [1,travPose(magoGuarda,magoAlto)],[1.6,travPose(magoGuarda,magoAlto)],[2,magoGuarda]],
  11:[[0,travPose(magoGuarda,{p:[0,-.02,-.04],t:[-.08,.3,0],m:[.42,.94,.26],g:[.08,1,0],o:[-.46,.8,.2]})],
    [.7,travPose(magoGuarda,{p:[0,.01,-.05],t:[-.14,.34,0],m:[.42,1.04,.22],g:[.08,1,0],o:[-.46,.92,.18]})],
    [1,travPose(magoGuarda,{p:[0,-.27,.08],t:[.36,.06,0],m:[.3,.4,.5],g:[.02,1,.03],o:[-.36,.06,.52],b:[-.08,.36]})],
    [1.6,travPose(magoGuarda,{p:[0,-.27,.08],t:[.38,.06,0],m:[.3,.4,.5],g:[.02,1,.03],o:[-.38,.02,.5],b:[-.08,.36]})],[2,magoGuarda]],
  12:[[0,travPose(magoGuarda,{p:[.02,-.24,-.04],t:[.26,.7,0],m:[.6,.12,-.16],g:[.72,.2,-.66],o:[-.4,.12,.4]})],
    [.3,travPose(magoGuarda,{p:[.03,-.22,-.05],t:[.2,.86,0],m:[.62,.24,-.24],g:[.8,.4,-.5],o:[-.46,.3,.4]})],
    [.75,travPose(magoGuarda,{...magoAlto,p:[0,.03,-.03]})],[1,travPose(magoGuarda,magoAlto)],
    [1.42,travPose(magoGuarda,{...magoAlto,t:[-.28,.05,0],p:[0,.03,-.04]})],
    [1.7,travPose(magoGuarda,{p:[0,-.32,.24],t:[.6,-.1,0],m:[.2,.42,.6],cm:[1,-.4,0],g:[0,.16,1],o:[-.2,.34,.56],b:[-.08,.54]})],
    [1.82,travPose(magoGuarda,{p:[0,-.32,.24],t:[.6,-.1,0],m:[.2,.42,.6],cm:[1,-.4,0],g:[0,.16,1],o:[-.2,.34,.56],b:[-.08,.54]})],[2,magoGuarda]],
  13:[[0,travPose(magoGuarda,{t:[-.06,.1,0],m:[.62,.6,.1],g:[.62,.78,.1],o:[-.62,.6,.1]})],
    [.55,travPose(magoGuarda,{p:[0,-.04,-.05],t:[-.12,.1,0],m:[.63,.64,.04],g:[.7,.7,0],o:[-.63,.64,.04]})],
    [1,travPose(magoGuarda,{p:[0,-.18,.05],t:[.22,.05,0],m:[.22,.46,.52],cm:[1,-.4,0],g:[-.1,.86,.5],o:[-.08,.4,.52]})],
    [1.6,travPose(magoGuarda,{p:[0,-.2,-.02],t:[.14,.1,0],m:[.24,.44,.44],cm:[1,-.4,0],g:[-.05,.92,.3],o:[-.12,.38,.36]})],[2,magoGuarda]],
  14:[[0,travPose(magoGuarda,{p:[-.04,-.18,0],t:[.2,-.6,0],m:[-.06,.24,.5],cm:[1,-.4,0],g:[-.8,.5,.2],o:[-.5,.2,.1]})],
    [.4,travPose(magoGuarda,{p:[.02,-.06,-.04],t:[-.08,.1,0],m:[.34,1,.1],cm:[1,0,-.3],g:[-.1,.98,-.2],o:[-.4,.5,.42]})],
    [.75,travPose(magoGuarda,{p:[.06,-.2,-.14],t:[.04,1,0],m:[.6,.5,-.24],cm:[1,0,-.6],g:[.62,.3,-.72],o:[-.24,.5,.54]})],
    [1,travPose(magoGuarda,{p:[0,-.34,.3],t:[.5,-.3,0],m:[.2,.52,.61],cm:[1,-.4,0],g:[.02,.18,1],o:[-.6,.42,-.2],co:[-1,.2,-.4],b:[-.08,.62],a:[.12,-.34]})],
    [1.6,travPose(magoGuarda,{p:[0,-.33,.3],t:[.48,-.34,0],m:[.2,.52,.61],cm:[1,-.4,0],g:[0,.22,1],o:[-.6,.44,-.2],co:[-1,.2,-.4],b:[-.08,.62],a:[.12,-.34]})],[2,magoGuarda]]};
const magoSolta=id=>id<0?.3:id===12?.92:id===14?.62:.45;

// Um gesto próprio por poder. dur em segundos; depois de .42 s um ataque básico assume.
const menta=[[.02,.75,.48],[.8,1.4,1.05]],ouroVivo=[[.7,.36,.05],[1.4,1.1,.6]],rubi=[[.75,.06,.14],[1.4,.7,.75]];
const pedraGestos={
  0:{dur:.46,rastro:[.02,.4,.72],alcance:1.72,largura:.72,cor:menta,q:[
    [0,travPose(travGuarda,{p:[.06,-.32,-.06],t:[.3,.95,0],m:[.52,.1,-.26],cm:[1,0,-.6],g:[.62,-.32,-.72],f:[0,1,.4],o:[-.24,.34,.32],b:[-.08,.36]})],
    [.18,travPose(travGuarda,{p:[.02,-.28,.18],t:[.24,.1,0],m:[.34,.36,.55],cm:[1,-.5,0],g:[.34,.04,.94],f:[.2,1,0],o:[-.4,.3,.12],b:[-.08,.56]})],
    [.42,travPose(travGuarda,{p:[-.04,-.12,.2],t:[-.02,-.7,.05],m:[-.1,.78,.46],cm:[1,-.4,0],g:[-.78,.56,.3],f:[.5,.8,0],o:[-.5,.24,-.12],b:[-.08,.56]})],
    [.66,travPose(travGuarda,{p:[-.05,-.1,.16],t:[-.06,-.8,.05],m:[-.14,.84,.38],cm:[1,-.4,0],g:[-.84,.6,.02],f:[.5,.8,0],o:[-.5,.24,-.12],b:[-.08,.56]})],[1,travGuarda]]},
  1:{dur:.62,q:[
    [0,travPose(travDefesa,{p:[0,-.06,-.12],t:[-.12,.7,0],o:[-.24,.74,.3],e:[-.1,.4,.9],m:[.52,.24,-.2],g:[.7,.36,-.6]})],
    [.2,travPose(travDefesa,{p:[0,-.33,.12],t:[.34,.46,0],o:[-.28,.42,.46],e:[0,.06,1],m:[.54,.3,-.3],g:[.62,.5,-.62],a:[.2,-.48],b:[-.1,.44]})],
    [.75,travPose(travDefesa,{p:[0,-.31,.1],t:[.32,.46,0],o:[-.28,.42,.46],e:[0,.06,1],m:[.54,.3,-.3],g:[.62,.5,-.62],a:[.2,-.48],b:[-.1,.44]})],[1,travGuarda]]},
  2:{dur:1.15,q:[
    [0,travPose(travDefesa,{t:[.1,.7,0],m:[.44,.8,-.12],cm:[1,.4,-.5],g:[-.12,-.04,1],f:[0,1,0]})],
    [.14,travPose(travDefesa,{p:[.03,-.26,-.08],t:[.12,.78,0],m:[.42,.82,-.18],cm:[1,.4,-.5],g:[-.14,-.06,1],f:[0,1,0]})],
    [.85,travPose(travDefesa,{p:[.03,-.29,-.1],t:[.13,.82,0],m:[.42,.8,-.2],cm:[1,.4,-.5],g:[-.14,-.06,1],f:[0,1,0]})],[1,travGuarda]]},
  resposta:{dur:.42,rastro:[.02,.36,.7],alcance:1.78,largura:.62,cor:ouroVivo,q:travCorte1.map(([t,v])=>[t*.8+(t===1?.2:0),v])},
  3:{dur:.42,q:[
    [0,travPose(travDefesa,{p:[0,-.26,.1],t:[.5,.4,0],o:[-.26,.44,.44],e:[0,.16,1],m:[.48,.16,-.32],g:[.5,.1,-.86]})],
    [.75,travPose(travDefesa,{p:[0,-.3,.16],t:[.62,.4,0],o:[-.26,.46,.48],e:[0,.22,1],m:[.48,.2,-.36],g:[.45,.16,-.88]})],
    [1,travPose(travDefesa,{p:[0,-.26,.02],b:[-.1,.44]})]]},
  4:{dur:.92,rastro:[.55,.72,.9],alcance:1.7,largura:.62,cor:ouroVivo,q:[
    [0,travPose(travGuarda,{p:[0,-.18,0],t:[.2,.3,0],m:[.4,.5,.3],g:[.1,.95,.2],f:[0,0,1]})],
    [.2,travPose(travGuarda,{p:[0,.03,-.03],t:[-.2,.2,0],m:[.32,1.2,.08],cm:[1,.2,-.2],g:[.02,1,-.02],f:[0,0,1],o:[-.52,.36,.24],e:[-.8,.3,.5],h:[-.34,0]})],
    [.56,travPose(travGuarda,{p:[0,.04,-.06],t:[-.26,.2,0],m:[.32,1.2,.02],cm:[1,.2,-.2],g:[.03,.98,-.2],f:[1,0,0],o:[-.52,.4,.2],e:[-.8,.3,.5],h:[-.34,0]})],
    [.7,travPose(travGuarda,{p:[0,-.34,.26],t:[.62,-.1,0],m:[.1,.24,.58],cm:[.8,-.4,-.2],g:[-.02,-.4,.92],f:[1,0,0],o:[-.5,.26,-.1],b:[-.08,.58]})],
    [.86,travPose(travGuarda,{p:[0,-.34,.26],t:[.62,-.1,0],m:[.1,.24,.58],cm:[.8,-.4,-.2],g:[-.02,-.4,.92],f:[1,0,0],o:[-.5,.26,-.1],b:[-.08,.58]})],[1,travGuarda]]},
  5:{dur:.55,rastro:[.02,.8,1],mao:'ambas',alcance:1.2,largura:.32,cor:travLilas,q:[
    [0,adagaCorte[1][1]],[.12,adagaCorte[2][1]],[.26,adagaCorte[3][1]],[.42,adagaCorteLivre[2][1]],[.56,adagaCorteLivre[3][1]],
    [.74,adagaCruz[2][1]],[.86,adagaCruz[3][1]],[1,adagaGuarda]]},
  6:{dur:.46,rastro:[.04,.32,.6],mao:'ambas',alcance:1.2,largura:.32,cor:travLilas,q:[
    [0,travPose(adagaCruz[0][1],{p:[0,.02,-.02],m:[.4,1.06,.02],g:[.2,.8,-.5],o:[-.4,1.06,.02],e:[-.2,.8,-.5]})],
    [.3,travPose(adagaGuarda,{p:[0,-.3,.22],t:[.6,0,0],m:[.26,.36,.6],cm:[1,0,0],g:[-.06,-.3,1],f:[1,.2,0],o:[-.26,.36,.6],co:[-1,0,0],e:[.06,-.3,1],ef:[-1,.2,0],a:[.14,.5]})],
    [.6,travPose(adagaGuarda,{p:[0,-.3,.2],t:[.58,0,0],m:[.26,.34,.58],cm:[1,0,0],g:[-.04,-.34,1],f:[1,.2,0],o:[-.26,.34,.58],co:[-1,0,0],e:[.04,-.34,1],ef:[-1,.2,0],a:[.14,.5]})],[1,adagaGuarda]]},
  7:{dur:.6,q:[
    [0,travPose(adagaGuarda,{p:[0,-.3,0],t:[.5,0,0],m:[-.16,.5,.36],cm:[1,-.4,.4],g:[-.5,.84,.1],f:[0,.1,1],o:[.16,.46,.3],co:[-1,-.4,.4],e:[.5,.84,.1],ef:[0,.1,1],h:[.4,0]})],
    [.3,travPose(adagaGuarda,{p:[0,-.32,0],t:[.54,0,0],m:[-.18,.5,.34],cm:[1,-.4,.4],g:[-.5,.84,.1],f:[0,.1,1],o:[.18,.46,.28],co:[-1,-.4,.4],e:[.5,.84,.1],ef:[0,.1,1],h:[.4,0]})],
    [.5,travPose(adagaGuarda,{p:[0,-.06,.04],t:[-.2,0,0],m:[.68,.8,.12],g:[.9,.42,.1],f:[-.3,.9,.2],o:[-.68,.8,.12],e:[-.9,.42,.1],ef:[.3,.9,.2],h:[-.16,0]})],
    [.75,travPose(adagaGuarda,{p:[0,-.08,.04],t:[-.18,0,0],m:[.68,.78,.12],g:[.9,.42,.1],f:[-.3,.9,.2],o:[-.68,.78,.12],e:[-.9,.42,.1],ef:[.3,.9,.2],h:[-.16,0]})],[1,adagaGuarda]]},
  8:{dur:.56,q:[
    [0,travPose(adagaGuarda,{t:[.1,.6,0],m:[.42,.6,-.1],g:[-.1,.3,.9],o:[-.2,.7,.36],e:[.7,.7,.1]})],
    [.25,travPose(adagaGuarda,{p:[0,-.2,.14],t:[.16,-.5,0],m:[.42,.66,.6],cm:[1,-.6,0],g:[.4,.06,.92],f:[0,1,0],o:[-.3,.7,.3],co:[-1,0,-.4],e:[.72,.68,.1],ef:[0,0,1],a:[.13,.44]})],
    [.7,travPose(adagaGuarda,{p:[0,-.2,.14],t:[.16,-.5,0],m:[.42,.66,.6],cm:[1,-.6,0],g:[.4,.06,.92],f:[0,1,0],o:[-.3,.7,.3],co:[-1,0,-.4],e:[.72,.68,.1],ef:[0,0,1],a:[.13,.44]})],[1,adagaGuarda]]},
  9:{dur:2.1,voltas:5,preso:true,q:[
    [0,travPose(adagaCruz[3][1],{p:[0,-.26,0],a:[.02,.1],b:[-.02,-.1]})],
    [.1,travPose(adagaGuarda,{p:[0,-.2,0],t:[.12,0,0],m:[.76,.56,.06],g:[.98,-.08,.1],f:[0,1,0],o:[-.76,.56,.06],e:[-.98,-.08,-.1],ef:[0,1,0],a:[.02,.12],b:[-.02,-.12],l:[0,.02]})],
    [.86,travPose(adagaGuarda,{p:[0,-.22,0],t:[.12,0,0],m:[.76,.56,.06],g:[.98,-.08,.1],f:[0,1,0],o:[-.76,.56,.06],e:[-.98,-.08,-.1],ef:[0,1,0],a:[.02,.12],b:[-.02,-.12],l:[0,.02]})],[1,adagaGuarda]]}};
const adagaEstilo={guarda:adagaGuarda,corrida:adagaCorrida,defesa:adagaDefesa,arranque:adagaArranque};
const magoEstilo={guarda:magoGuarda,corrida:magoCorrida,defesa:magoDefesa,arranque:magoArranque};
const pedraEstilo=p=>p.weapon.type==='dagger'?adagaEstilo:p.weapon.type==='cajado'?magoEstilo:armasNovas.estilo(p);
const pedraQueda=p=>p.weapon.type==='dagger'?adagaQueda:travQueda;

// Ação de arma ou poder do quadro. null devolve o corpo à guarda, à marcha ou à defesa.
function pedraPose(p){
  if(p.obra)return armasNovas.pose(p);
  const w=p.windup,s=p.slice;
  if(w)return {chave:w,mistura:Math.min(.12,w.duration*.35),q:magoGestos[w.id<0?'basico':w.id],fase:1-w.left/w.duration};
  if(p.solta){
    const k=(S.time-p.solta.at)/magoSolta(p.solta.id);
    if(k<1&&!p.shielding)return {chave:p.solta.chave,mistura:.04,q:magoGestos[p.solta.id<0?'basico':p.solta.id],fase:1+k};
    p.solta=null;
  }
  if(s)return {chave:s,mistura:.035,q:s.double?adagaCruz:s.side>0?adagaCorte:adagaCorteLivre,fase:Math.min(1,s.age/s.duration),
    rastro:[.12,.64,.98],mao:s.double?'ambas':s.side>0?'m':'o',alcance:1.24,largura:s.double?.4:.3,cor:travLilas};
  const g=p.gesture;
  if(!g||p.shielding||g.until<=S.time||p.cut)return null;
  let act=pedraGestos[g.id],start=g.at,key=g;
  if(g.id===2&&X.counter===0){
    act=pedraGestos.resposta;start=g.resposta??=S.time;key='resposta';
    if(S.time-start>=act.dur){p.gesture=null;return null;}
  }
  const fase=Math.min(1,(S.time-start)/act.dur);
  const giro=act.voltas?TAU*act.voltas*fase*(1.35-.35*fase*fase):0;
  return {...act,chave:key,mistura:.05,fase,giro};
}
const pedraPonta=new THREE.Vector3(),pedraMeio=new THREE.Vector3(),pedraLado=new THREE.Vector3();
// Vida própria das peças: cristal, livro, fio de energia e queda do grimório.
function pedraGear(p,est,v,dt){
  const g=p.mesh.userData.gear;
  if(p.weapon.type!=='cajado')return armasNovas.vida(p,dt);
  const k=p.windup?1-p.windup.left/p.windup.duration:0,big=p.windup?.id===12||p.windup?.id===14;
  const spent=!p.windup&&p.cd.basic>.12,time=S.clock,dead=p.dead,ease=1-Math.exp(-(p.windup?22:7)*dt);
  g.crystal.rotation.y+=dt*(dead?0:1.4+9*k);
  g.crystal.position.y=1.74+(dead?0:.025*Math.sin(time*2.2));
  g.crystal.scale.setScalar(1+.22*k*(big?1.6:1));
  const flash=p.solta?Math.max(0,1-(S.time-p.solta.at)/.09):0;
  const power=dead?.16:flash?2.6:p.windup?1+1.5*k:spent?.13:1;
  g.power=(g.power??1)+(power-(g.power??1))*(flash?1:1-Math.exp(-(spent?26:18)*dt));
  g.gema.color.setScalar(g.power);
  g.glow.material.opacity=Math.min(1,.62*(g.power-.25));g.glow.scale.setScalar(1.05+.5*k*(big?1.7:1)+flash*1.1);

  // Entreaberto em guarda, aberto na carga, quase fechado enquanto o cristal descansa.
  const book=g.book,data=book.userData,open=dead?1.45:p.windup||p.solta?.3:spent?.85:.62;
  g.open+=(open-g.open)*ease;
  data.covers[0].rotation.z=-g.open;data.covers[1].rotation.z=g.open;
  g.turn=(g.turn+dt*(dead?0:p.windup?4.6:.42))%1;
  const span=Math.PI-2*g.open-.16;
  data.pages.forEach((page,i)=>{
    const t=i?(i===1?.3+.05*Math.sin(time*1.7):.72+.05*Math.sin(time*1.3+2)):g.turn*g.turn*(3-2*g.turn);
    page.rotation.z=g.open+.08+span*t;page.visible=!dead;
    page.scale.x=1-.12*i;
  });
  g.luz.color.setRGB(1,.9,.72).multiplyScalar(dead?.3:.74+.5*k);
  g.aura.material.opacity=dead?0:.42+.45*k;
  const rise=.05*Math.sin(time*2)+.16*k;
  if(dead){
    g.bookV-=11*dt;g.bookY+=g.bookV*dt;
    if(g.bookY<.13){g.bookY=.13;g.bookV=g.bookV<-1.4?-g.bookV*.3:0;}
    g.tomba=Math.min(1,(g.tomba||0)+dt*2.6);
  }else{g.bookY+=(1.42+rise+v[1]*.6-g.bookY)*ease;g.bookV=g.tomba=0;}
  const inv=1-Math.exp(-9*dt),c=Math.cos(p.mesh.rotation.y),s=Math.sin(p.mesh.rotation.y);
  const lx=c*est.vx-s*est.vz,lz=s*est.vx+c*est.vz;
  if(!dead){
    book.position.x+=(-.62-.035*lx-book.position.x)*inv;
    book.position.z+=(.56-.035*lz+.12*k-book.position.z)*inv;
  }
  book.position.y=g.bookY;
  book.rotation.set(dead?0:.34+.06*Math.sin(time*1.6)-.02*lz,dead?.5:.32,dead?1.5*g.tomba*g.tomba:.07*Math.cos(time*1.9)-.025*lx);

  g.line.visible=k>0&&!dead;
  if(!g.line.visible)return;
  g.crystal.updateWorldMatrix(true,false);
  const tip=p.mesh.worldToLocal(pedraPonta.setFromMatrixPosition(g.crystal.matrixWorld)),a=book.position;
  const pos=g.line.geometry.attributes.position,reach=Math.min(1,k*2.4),wide=(big?.06:.036)*(.7+.5*k);
  pedraMeio.set((a.x+tip.x)/2+.1,Math.max(a.y,tip.y)+.34,(a.z+tip.z)/2+.3);
  for(let i=0;i<=16;i++){
    const t=reach*i/16,q=1-t,wave=Math.sin(Math.PI*t)*.09;
    pedraLado.set(q*q*a.x+2*q*t*pedraMeio.x+t*t*tip.x+wave*Math.sin(t*9-time*17),
      q*q*(a.y+.2)+2*q*t*pedraMeio.y+t*t*tip.y+wave*Math.cos(t*8-time*14),q*q*a.z+2*q*t*pedraMeio.z+t*t*tip.z);
    const w=wide*Math.sin(Math.PI*Math.min(1,.1+.8*i/16));
    pos.setXYZ(2*i,pedraLado.x-w*.5,pedraLado.y+w,pedraLado.z);
    pos.setXYZ(2*i+1,pedraLado.x+w*.5,pedraLado.y-w,pedraLado.z);
  }
  pos.needsUpdate=true;
  if(Math.random()<dt*34){
    const w=g.crystal.getWorldPosition(pedraPonta);
    emit(w.x,w.y,w.z,0x8fd4ff,1,{speed:1.1,up:.8,life:.24,size:.3,grav:0,spread:.5});
  }
}
