/* ---------- mapa contínuo: estado e altura do chão ---------- */
// A sala em que se luta fica sempre no ponto zero e na altura zero. Quem se desloca é o resto do mapa.
// Assim poderes, inimigos, eventos e chefes seguem com as coordenadas que já tinham.
// Mapas que já entraram com as salas ligadas, só no testar.html. Os outros seguem como eram. Cada um entra depois do ok do Léo.
const CT_LIGADOS=['prisao','esgotos','geleira','deserto','floresta'];
const ctNoJogo=nome=>emTeste&&CT_LIGADOS.includes(nome);
const CT={ligado:false,mapa:null,base:{x:0,y:0,z:0},salas:new Map(),ligas:new Map(),guarda:new Map(),guardaLigas:new Map(),pinturas:new Map(),abertas:new Set(),aberto:false,montando:null,longe:null,desl:null,telas:[],espera:null,parado:new Map(),nObs:-1,chave:''};
// Câmera mais perto, como a do acampamento. Quando o grupo se afasta ela abre igual a antes, e com chefe vivo não chega perto.
const CT_PERTO=.85;
const ctPerto=()=>CT.ligado&&!(X.boss&&!X.boss.dead)?CT_PERTO:1;
const ctCaixa=(s,x,z,folga=0)=>Math.abs(x-s.x)<=16-folga&&Math.abs(z-s.z)<=10-folga;
// Trecho de uma passagem em que o ponto está, nas coordenadas do mapa. Os trechos de uma passagem têm a mesma altura onde se encontram.
const ctTrecho=(def,x,z,folga=0)=>def.trechos.find(t=>x>=t.x0-folga&&x<=t.x1+folga&&z>=t.z0-folga&&z<=t.z1+folga);
// y é a altura do trecho. sobe=[eixo, onde começa, onde termina, altura final, degraus]: sempre da parte baixa para a alta. Zero degraus é rampa.
function ctAltura(t,x,z){
  if(!t.sobe)return t.y;
  const [eixo,de,ate,y2,n]=t.sobe,k=((eixo==='x'?x:z)-de)/(ate-de);
  return k<=0?t.y:k>=1?y2:t.y+(y2-t.y)*(n?Math.min(n,Math.floor(k*n)+1)/n:k);
}
const ctNaLiga=(l,x,z,folga=0)=>!!ctTrecho(l.def,x+CT.base.x,z+CT.base.z,folga);
// Altura do piso em um ponto. Dentro da sala atual é sempre zero.
function chaoY(x,z){
  if(!CT.ligado||Math.abs(x)<=16&&Math.abs(z)<=10)return 0;
  for(const l of CT.ligas.values()){const t=ctTrecho(l.def,x+CT.base.x,z+CT.base.z);if(t)return ctAltura(t,x+CT.base.x,z+CT.base.z)-CT.base.y;}
  for(const s of CT.salas.values())if(ctCaixa(s,x,z))return s.y;
  return 0;
}
// O corpo sobe de degrau em degrau sem tranco.
function ctAlt(p,dt){
  const alvo=chaoY(p.pos.x,p.pos.z);
  p.alt=(p.alt||0)+(alvo-(p.alt||0))*(1-Math.exp(-16*dt));
  if(Math.abs(alvo-p.alt)<.002)p.alt=alvo;
}
// Material de piso que muda de sala para sala. No mapa contínuo cada sala montada tem o seu, porque a pintura é dela.
const ctPiso=(chave,fn)=>CT.montando?.pintura?CT.montando.pintura.pisos[chave]??=fn():pedraFixo(chave,fn);
