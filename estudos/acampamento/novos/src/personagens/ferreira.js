/* ---------- a ferreira, pela imagem ferreira-v1 ---------- */
// Peças em ferreira.glb. A mão do martelo é a direita dela, do lado -x. A outra segura a tenaz.
const ferreiraGlb=acaNova?await loadPreviewModel('__FERREIRA__'):null;
const FERREIRA_PERNA=.235;
function ferreiraMonta(R,x,z,ry){
  const g=pedraJoint(R.g,x,0,z),mat=pedraBase.peca;g.rotation.y=ry;
  const peca=(pai,nome,espelho)=>{const m=part(pai,cisPecaDe('ferreira-',nome,ferreiraGlb,espelho),mat);m.receiveShadow=true;return m;};
  const no=(pai,[a,b,c],[u,v,w]=[0,0,0])=>pedraJoint(pai,a-u,b-v,c-w);
  for(const s of [1,-1])for(const [nome,y] of [['leg',.4775],['knee',.4775],['boot',.115]])peca(no(g,[s*FERREIRA_PERNA,y,0]),nome,s<0);
  // O tronco gira na cintura. Tudo acima dela vai junto.
  const eixo=[0,.86,0],tronco=no(g,eixo);peca(no(tronco,[0,0,0],eixo),'coat');
  const cabeca=no(tronco,[0,1.5,0],eixo);peca(cabeca,'head');const tranca=no(cabeca,[0,1.6,-.155],[0,1.5,0]);peca(tranca,'braid');
  const lado=(s,ombro,cotovelo)=>{const o=no(tronco,[s*.375,1.36,0],eixo),c=pedraJoint(o,0,-.31,0);peca(o,ombro);peca(c,cotovelo);o.rotation.z=s*.2;return [o,c];};
  const [tenazO,tenazC]=lado(1,'weaponArm','swordElbow'),[marteloO,marteloC]=lado(-1,'freeArm','freeElbow');
  const martelo=pedraJoint(marteloC,-.03,-.33,.03);
  return {g,tronco,cabeca,tranca,marteloO,marteloC,tenazO,tenazC,martelo,bracos:[tenazO,marteloO]};
}
// Uma batida: sobe devagar, desce rápido e descansa em cima do ferro. k vai de 0 a 1.
const ferreiraCurva=k=>k<.52?lamSuave(k,0,.52):k<.62?1-((k-.52)/.1)**2:0;
function ferreiraPose(f,sobe,olha=0,t=S.clock){
  const r=.012*Math.sin(t*2.1);
  f.g.position.y=0;f.tronco.rotation.set(.2-.16*sobe+r,.16-.22*sobe,0);
  f.cabeca.rotation.set(.16-.05*sobe-.2*Math.abs(olha>9?0:olha?1:0),olha>9?0:clamp(olha,-.9,.9),0);f.tranca.rotation.x=.08*Math.sin(t*1.7)-.12*sobe;
  f.marteloO.rotation.set(-.62-1.35*sobe,0,-.24-.1*sobe);f.marteloC.rotation.set(-.75-.75*sobe,0,.1);
  f.tenazO.rotation.set(-.5+r,0,.14);f.tenazC.rotation.set(-1.02,-.1,0);
}
// Nas Celas e na Forja da Prisão quem mexe os braços é a própria sala. Aqui só entram o corpo novo e o martelo na mão.
function ferreiraDaPrisao(R,x,z,ry){
  const f=ferreiraMonta(R,x,z,ry);ferreiraPose(f,0);f.tronco.rotation.set(0,0,0);f.cabeca.rotation.set(0,0,0);
  if(X.saved){const m=part(f.martelo,acaPeca('martelo'),pedraBase.peca);m.rotation.set(Math.PI/2,0,0);m.position.set(0,0,.1);}
  f.g.children.unshift(f.g.children.splice(f.g.children.indexOf(f.tronco),1)[0]);
  return f;
}
