/* ---------- mapa contínuo: estado e altura do chão ---------- */
// A sala em que se luta fica sempre no ponto zero e na altura zero. Quem se desloca é o resto do mapa.
// Assim poderes, inimigos, eventos e chefes seguem com as coordenadas que já tinham.
const CT={ligado:false,aberto:false,mapa:null,salas:new Map(),ligas:[],montando:null,desl:null,telas:[],espera:null,parado:new Map()};
const ctCaixa=(s,x,z,folga=0)=>Math.abs(x-s.x)<=16-folga&&Math.abs(z-s.z)<=10-folga;
const ctNaLiga=(l,x,z,folga=0)=>x>=l.x+l.def.x0-folga&&x<=l.x+l.def.x1+folga&&z>=l.z+l.def.z0-folga&&z<=l.z+l.def.z1+folga;
// Altura do piso em um ponto. Dentro da sala atual é sempre zero.
function chaoY(x,z){
  if(!CT.ligado||Math.abs(x)<=16&&Math.abs(z)<=10)return 0;
  for(const l of CT.ligas)if(ctNaLiga(l,x,z))return l.y+l.def.altura(x-l.x,z-l.z);
  for(const s of CT.salas.values())if(ctCaixa(s,x,z))return s.y;
  return 0;
}
// O corpo sobe de degrau em degrau sem tranco.
function ctAlt(p,dt){
  const alvo=chaoY(p.pos.x,p.pos.z);
  p.alt=(p.alt||0)+(alvo-(p.alt||0))*(1-Math.exp(-16*dt));
  if(Math.abs(alvo-p.alt)<.002)p.alt=alvo;
}
