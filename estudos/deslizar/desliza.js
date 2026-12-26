/* ---------- o personagem contorna o que está no caminho ---------- */
// Só vale para jogadores andando. Esquiva, investida, empurrão, golpes e inimigos seguem como eram.
const DESLIZA={ligado:true,anda:false,x:0,z:0,passo:.15,longe:2.7};
// O mesmo piso que pedraSegura aceita. Fora dele o jogador seria devolvido e ficaria parado.
function pisoVale(x,z){
  if(CT.ligado)return ctVale(x,z);
  const a=Math.round(x/PEDRA_PASSO),b=Math.round(z/PEDRA_PASSO);
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(Math.abs(a+i)<=80&&Math.abs(b+j)<=80&&X.livre[pedraNo(a+i,b+j)])return true;
  return false;
}
// Um passo de tamanho d encostado no obstáculo, desviando para um lado o mínimo necessário.
function deslizaPasso(q,r,x,z,ux,uz,lado,d){
  for(let g=0;g<=105;g+=15){
    const s=Math.sin(g*Math.PI/180)*lado,k=Math.cos(g*Math.PI/180);
    q.x=x+(ux*k-uz*s)*d;q.z=z+(uz*k+ux*s)*d;collide(q,r);
    const m=Math.hypot(q.x-x,q.z-z);
    if(m>=d*.8&&m<=d*1.05&&!blocked(q.x,q.z,r-.03)&&pisoVale(q.x,q.z))return true;
  }
  return false;
}
// Quanto se avança no rumo pedido para cada passo andado, contornando por esse lado. Parede de frente dá zero.
function deslizaRende(r,x,z,ux,uz,lado){
  const q={x,z};let andou=0,melhor=0;
  while(andou<DESLIZA.longe){
    if(!deslizaPasso(q,r,q.x,q.z,ux,uz,lado,DESLIZA.passo))break;
    andou+=DESLIZA.passo;
    const f=(q.x-x)*ux+(q.z-z)*uz;
    if(f>.75)melhor=Math.max(melhor,f/andou);
    if(f>1.1)break;
  }
  return melhor;
}
function desliza(p,dt){
  const {x,z,anda}=DESLIZA;DESLIZA.anda=false;
  if(!emTeste||!DESLIZA.ligado||!anda||!expedicao||!X?.livre||p.kb.lengthSq()>.25)return;
  const v=Math.hypot(p.iv.x,p.iv.z),d=v*dt;if(d<1e-4||!pisoVale(x,z))return;
  const ux=p.iv.x/v,uz=p.iv.z/v,vale=pisoVale(p.pos.x,p.pos.z);
  const andou=vale?Math.hypot(p.pos.x-x,p.pos.z-z):0;
  // O lado escolhido vale enquanto o rumo for quase o mesmo, para não tremer entre os dois.
  let c=p.contorno;const segue=c&&S.clock-c.t<=.2&&c.ux*ux+c.uz*uz>=.94;
  // Contornando, só solta quando o caminho em frente está livre. Escorregar de volta para o canto não conta.
  if(andou>d*.8&&(!segue||(p.pos.x-x)*ux+(p.pos.z-z)*uz>d*.9))return;
  if(!segue){
    // Se um contorno trouxe de volta ao mesmo ponto, ou não deu em nada, ali é canto: fica parado até sair de perto ou mudar o rumo.
    const mesmo=c&&c.ux*ux+c.uz*uz>=.94&&Math.hypot(x-c.x,z-c.z)<.9;
    if(mesmo&&c.canto){if(!vale){p.pos.x=x;p.pos.z=z;}return;}
    const e=deslizaRende(p.r,x,z,ux,uz,-1),f=deslizaRende(p.r,x,z,ux,uz,1);
    c=p.contorno={lado:e>f?-1:1,rende:Math.max(e,f),x,z,ux,uz,t:S.clock,canto:!!mesmo&&c.rende>.2&&S.clock-c.t<1.5};
    if(c.canto)c.t=-9;
  }else{
    c.t=S.clock;c.rende=deslizaRende(p.r,x,z,ux,uz,c.lado);
    if(c.rende<.2){c.t=-9;c.canto=true;c.x=x;c.z=z;}
  }
  const passo=clamp((c.rende-.15)/.3,0,1)*d,q={x,z};
  if((segue&&c.rende>.2||passo>andou)&&passo>1e-4&&deslizaPasso(q,p.r,x,z,ux,uz,c.lado,passo)){p.pos.x=q.x;p.pos.z=q.z;}
  else if(!vale){p.pos.x=x;p.pos.z=z;}
}
