"""Pinta os desenhos dos poderes 20 a 39 (Martelo, Arco, Lança e Foice) sobre o piso das pranchas aprovadas.

Uso: python tools/pinta-poderes.py [pasta]    grava poder-20..39.webp (padrão: assets/icones)
"""
from pathlib import Path
import base64, sys
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1]
PINTURA = r"""
async fontes=>{
  const im={};for(const k in fontes){im[k]=new Image();im[k].src=fontes[k];await im[k].decode();}
  const L=576,K=4,TAU=Math.PI*2;let c,g,semente=7;
  const sorte=()=>(semente=(semente*16807)%2147483647)/2147483647,entre=(a,b)=>a+(b-a)*sorte();
  const tela=()=>{const t=document.createElement('canvas');t.width=t.height=L;const x=t.getContext('2d');x.scale(K,K);x.lineJoin=x.lineCap='round';x.imageSmoothingQuality='high';return [t,x];};
  const novo=(n,cor,a)=>{[c,g]=tela();semente=n*977+7;g.filter='blur(1px)';g.drawImage(im.espada,205,1405,100,100,-3,-3,150,150);g.filter='none';g.fillStyle=cor;g.globalAlpha=a;g.fillRect(0,0,144,144);g.globalAlpha=1;};
  const soma=(faz,modo='lighter')=>{g.save();g.globalCompositeOperation=modo;faz();g.restore();};
  const luz=(x,y,r,cor,a=1,ry=r)=>soma(()=>{g.translate(x,y);g.scale(1,ry/r);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,cor);q.addColorStop(.35,cor+'88');q.addColorStop(1,cor+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);});
  const caminho=(p,fecha=true)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(fecha)g.closePath();};
  const grad=(x0,y0,x1,y1,...cs)=>{const q=g.createLinearGradient(x0,y0,x1,y1);cs.forEach((k,i)=>q.addColorStop(i/(cs.length-1),k));return q;};
  const face=(p,...cs)=>{const a=p[0],b=p[Math.floor(p.length/2)];caminho(p);g.fillStyle=cs.length>1?grad(...a,...b,...cs):cs[0];g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=.3;g.stroke();};
  // Traço de luz: halo largo, corpo colorido e miolo quase branco, como nas pranchas.
  const fio=(p,cor,w=1.6,miolo='#ffffff',a=1)=>{g.save();for(const [lw,k,b,o] of [[w*5,cor,3,.42],[w*2,cor,.4,1],[w*.7,miolo,.15,.92]]){g.globalCompositeOperation=lw>w*4?'lighter':'source-over';g.filter=b?'blur('+b*K+'px)':'none';g.globalAlpha=o*a;g.strokeStyle=k;g.lineWidth=lw;if(typeof p==='function'){g.beginPath();p();}else caminho(p,false);g.stroke();}g.restore();};
  // Risco que nasce fino, engorda e some.
  const risco=(x0,y0,x1,y1,w,cor,miolo='#ffffff',a=1)=>{const l=Math.hypot(x1-x0,y1-y0),nx=-(y1-y0)/l,ny=(x1-x0)/l,mx=x0+(x1-x0)*.72,my=y0+(y1-y0)*.72;
    g.save();for(const [k,q,b,o] of [[2.4,cor,2.4,.45],[1,cor,.4,1],[.4,miolo,.1,.95]]){g.globalCompositeOperation=k>2?'lighter':'source-over';g.filter=b?'blur('+b*K+'px)':'none';g.globalAlpha=o*a;g.fillStyle=q;caminho([[x0,y0],[mx+nx*w*k,my+ny*w*k],[x1,y1],[mx-nx*w*k,my-ny*w*k]]);g.fill();}g.restore();};
  const raio=(x0,y0,x1,y1,cor,w=1.3,galhos=2)=>{const p=[[x0,y0]],n=7,l=Math.hypot(x1-x0,y1-y0);for(let i=1;i<n;i++){const k=i/n,d=entre(-.13,.13)*l;p.push([x0+(x1-x0)*k-(y1-y0)/l*d,y0+(y1-y0)*k+(x1-x0)/l*d]);}p.push([x1,y1]);fio(p,cor,w);
    for(let i=0;i<galhos;i++){const q=p[2+Math.floor(sorte()*4)],a=Math.atan2(y1-y0,x1-x0)+entre(.5,1)*(sorte()<.5?-1:1),d=l*entre(.2,.36);raio(...q,q[0]+Math.cos(a)*d,q[1]+Math.sin(a)*d,cor,w*.55,0);}};
  const fagulhas=(n,x,y,r0,r1,cor,ry=1)=>{for(let i=0;i<n;i++){const a=sorte()*TAU,r=entre(r0,r1),px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*ry,t=entre(.5,1.5);luz(px,py,t*3.2,cor,.8);soma(()=>{g.fillStyle='#fff';g.beginPath();g.arc(px,py,t*.42,0,TAU);g.fill();});}};
  const estrela=(x,y,r,cor)=>{luz(x,y,r*1.2,cor);for(const [dx,dy] of [[1,0],[0,1]]){fio([[x-dx*r,y-dy*r],[x+dx*r,y+dy*r]],cor,.5);}luz(x,y,r*.45,'#ffffff');};
  const recorte=(k,sx,sy,sw,sh,x,y,w,h,borda=.72)=>{const [t,x2]=tela();x2.drawImage(im[k],sx,sy,sw,sh,x,y,w,h);x2.globalCompositeOperation='destination-in';x2.translate(x+w/2,y+h/2);x2.scale(w/2,h/2);const q=x2.createRadialGradient(0,0,borda*.8,0,0,1);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');x2.fillStyle=q;x2.fillRect(-1,-1,2,2);g.drawImage(t,0,0,144,144);};
  const cristal=(x,y,h,w,incl=0,cs=['#e9fdff','#8fe6ff','#3fb4ee','#1768b4'])=>{g.save();g.translate(x,y);g.rotate(incl);
    face([[-w*.5,0],[-w*.62,-h*.58],[-w*.12,-h],[-w*.08,-h*.5],[-w*.1,h*.06]],cs[1],cs[2]);
    face([[-w*.1,h*.06],[-w*.08,-h*.5],[-w*.12,-h],[w*.3,-h*.72],[w*.26,0]],cs[0],cs[1],cs[2]);
    face([[w*.26,0],[w*.3,-h*.72],[w*.58,-h*.46],[w*.5,-h*.02]],cs[2],cs[3]);
    g.strokeStyle='#f4ffffcc';g.lineWidth=.45;caminho([[-w*.62,-h*.58],[-w*.12,-h],[w*.3,-h*.72],[w*.26,0]],false);g.stroke();caminho([[-w*.12,-h],[-w*.08,-h*.5],[-w*.1,h*.06]],false);g.stroke();g.restore();};
  const pedra=(x,y,r,luzCor='#8d9bb8',escuro='#1b2236')=>{const n=6,p=[],o=entre(0,1);for(let i=0;i<n;i++){const a=o+i/n*TAU,k=r*entre(.75,1.1);p.push([x+Math.cos(a)*k,y+Math.sin(a)*k*.8]);}
    face(p,escuro);const m=[x+r*.05,y-r*.1];for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],t=((a[1]+b[1])/2-y)/r;face([a,b,m],t<-.2?luzCor:t<.25?'#4a5675':escuro);}};
  const cracha=(x,y,r,n,cor,ry=.5)=>{for(let i=0;i<n;i++){const a=i/n*TAU+entre(-.2,.2),p=[[x,y]];for(let k=1;k<5;k++)p.push([x+Math.cos(a+entre(-.22,.22))*r*k/4,y+Math.sin(a+entre(-.22,.22))*r*ry*k/4]);g.strokeStyle='#050a18';g.lineWidth=2.4;caminho(p,false);g.stroke();fio(p,cor,.55);}};
  const elipse=(x,y,rx,ry,a0=0,a1=TAU)=>()=>g.ellipse(x,y,rx,ry,0,a0,a1);
  // Cabeça para cima quando ang=0. Mesmas cores do modelo: pedra clara, ouro, madeira e runa azul.
  const martelo=(x,y,ang,e=1)=>{g.save();g.translate(x,y);g.rotate(ang);g.scale(e,e);
    g.shadowColor='#02061499';g.shadowBlur=5*K;
    face([[-3.4,8],[3.4,8],[3,66],[-3,66]],'#7c4326');g.shadowColor='transparent';
    face([[-3.4,8],[-.6,8],[-.6,66],[-3,66]],'#c07a45','#7e4426');face([[1.2,8],[3.4,8],[3,66],[1.2,66]],'#4d2618');
    for(let i=0;i<5;i++)face([[-3.6,36+i*4.6],[3.6,38+i*4.6],[3.6,40+i*4.6],[-3.6,38+i*4.6]],i%2?'#6d2a24':'#8d3a2c');
    for(const y0 of [28,62])face([[-4.6,y0],[4.6,y0],[4.6,y0+4.4],[-4.6,y0+4.4]],'#fff0a8','#eaa53c','#8f5418');
    face([[-3,66],[3,66],[0,73]],'#f6c65c','#8f5418');
    g.shadowColor='#020614aa';g.shadowBlur=6*K;
    face([[-27,-9],[-21,-15],[21,-15],[27,-9],[27,9],[21,15],[-21,15],[-27,9]],'#8c98b8');g.shadowColor='transparent';
    face([[-27,-9],[-21,-15],[21,-15],[27,-9]],'#ffffff','#dfe8f8');
    face([[-27,-9],[27,-9],[27,5],[-27,5]],'#eef3ff','#aebbd8');face([[-27,5],[27,5],[27,9],[21,15],[-21,15],[-27,9]],'#7583a8','#46527a');
    for(const s of [-1,1]){face([[s*27,-9],[s*22,-11],[s*22,11],[s*27,9]],s<0?'#ffffff':'#6d7a9e');
      face([[s*18,-16.4],[s*12.5,-16.4],[s*12.5,16.4],[s*18,16.4]],'#fff3b4','#eba63d','#8a4e17');}
    face([[-6,-16],[6,-16],[0,-23]],'#ffe58c','#c07f28');
    face([[0,-10.5],[7.6,0],[0,10.5],[-7.6,0]],'#fff0a0','#d08d2f');face([[0,-7.4],[5.2,0],[0,7.4],[-5.2,0]],'#ffffff','#64e0ff');
    g.restore();luz(x,y,11*e,'#58d8ff',.35);};
  const flecha=(x0,y0,x1,y1,cor,w=1,rastro=1)=>{const a=Math.atan2(y1-y0,x1-x0);if(rastro)risco(x0,y0,x1,y1,2.6*w,cor,'#ffffff',.9);
    g.save();g.translate(x1,y1);g.rotate(a);g.scale(w,w);g.fillStyle='#ffe9ae';g.fillRect(-26,-.8,20,1.6);face([[3,0],[-9,-5],[-6,0]],'#ffffff','#dcecff');face([[3,0],[-9,5],[-6,0]],'#a9c4f4','#7f9fe6');
    for(const s of [-1,1])face([[-20,0],[-26,s*4.4],[-31,s*4.4],[-26,0]],s<0?'#ffffff':'#b3c5f6');g.restore();luz(x1,y1,8*w,cor,.8);};
  const lua=(x,y,r,ang,cor,fina=.36)=>{g.save();g.translate(x,y);g.rotate(ang);const f=()=>{g.beginPath();g.arc(0,0,r,-2.05,2.05);g.quadraticCurveTo(r*(2.46-2*fina),0,r*Math.cos(2.05),-r*Math.sin(2.05));g.closePath();};
    soma(()=>{g.filter='blur('+4*K+'px)';g.fillStyle=cor;f();g.fill();});g.filter='none';f();g.fillStyle=grad(-r*.3,-r,r,r*.6,'#ffffff','#fff6d8',cor);g.fill();
    g.save();f();g.clip();g.globalAlpha=.35;g.fillStyle=cor;for(const [a,b,d] of [[.75,-.35,.13],[.82,.25,.1],[.35,.78,.09],[.4,-.82,.07]]){g.beginPath();g.arc(r*a,r*b,r*d,0,TAU);g.fill();}g.restore();g.restore();};
  const pronto=()=>{ // mesma correção de cor dos outros quinze
    soma(()=>{const q=g.createRadialGradient(72,72,46,72,72,84);q.addColorStop(0,'#fff');q.addColorStop(1,'#6b7390');g.fillStyle=q;g.fillRect(0,0,144,144);},'multiply');
    const s=document.createElement('canvas');s.width=s.height=144;const x=s.getContext('2d');x.imageSmoothingQuality='high';x.filter='saturate(1.12) contrast(1.06)';x.drawImage(c,0,0,144,144);return s.toDataURL('image/webp',.88);};
  const saida=[];

  // 20 Queda da Geleira: o martelo desce no centro de uma coroa de gelo.
  novo(20,'#0a2a55',.35);luz(72,104,74,'#35bfff',.8,44);
  for(const [x,h,w,i] of [[24,34,13,-.62],[42,46,15,-.36],[120,34,13,.62],[102,46,15,.36]])cristal(x,102,h,w,i);
  for(let i=0;i<9;i++){const a=Math.PI*(1.06+i*.11);risco(72+Math.cos(a)*20,96+Math.sin(a)*16,72+Math.cos(a)*78,96+Math.sin(a)*76,1.4,'#7fe4ff');}
  martelo(72,76,Math.PI,1.18);luz(72,100,30,'#9fecff',.7,12);
  for(const [x,h,w,i] of [[14,30,13,-.75],[34,34,15,-.42],[56,24,13,-.14],[88,24,13,.14],[110,34,15,.42],[130,30,13,.75]])cristal(x,128,h,w,i);
  fagulhas(16,72,86,30,70,'#9beaff',.8);saida.push(pronto());

  // 21 Retorno do Trovão: o martelo gira no arco de volta, com raios amarelos.
  novo(21,'#1b1140',.5);luz(72,72,70,'#7a48ff',.45);
  fio(()=>g.arc(72,74,55,-2.75,1.75),'#ff9f1a',3,'#ffeaa0');
  soma(()=>{g.fillStyle='#ffe48a';});face([[47,121],[69,112],[67,134]],'#fff6c4','#ffb52e');luz(60,122,16,'#ffb52e',.8);
  for(const [a,b,e,f] of [[72,72,6,30],[72,72,30,138],[72,72,140,96],[72,72,112,4],[72,72,6,92]])raio(a,b,e,f,'#ffc21f',1.4,1);
  martelo(82,60,.82,1.22);raio(56,30,116,84,'#ffc21f',1,1);estrela(103,43,15,'#ffc94a');fagulhas(12,72,72,34,66,'#ffd86a');saida.push(pronto());

  // 22 Bigorna: cravado no chão, ondas âmbar puxam tudo para dentro.
  novo(22,'#2a1230',.45);luz(72,104,80,'#ff8a1e',.75,46);
  cracha(72,106,72,9,'#ff9d2e',.5);for(const [r,w] of [[62,1.5],[44,2],[27,2.4]])fio(elipse(72,106,r,r*.46),'#ff9a2a',w,'#ffe9b0');
  for(let i=0;i<10;i++){const a=i/10*TAU+.2,co=Math.cos(a),si=Math.sin(a)*.5;face([[72+co*46,106+si*46],[72+co*62-si*9,106+si*62+co*5],[72+co*57,106+si*57],[72+co*62+si*9,106+si*62-co*5]],'#fff0b8','#ff9a2a');}
  g.save();g.beginPath();g.rect(0,0,144,108);g.clip();martelo(72,92,Math.PI,1.2);g.restore();
  luz(72,108,26,'#ffb84d',.6,9);for(const s of [-1,1])for(let i=0;i<3;i++)pedra(72+s*(22+i*9),108+entre(-3,6),entre(4,7),'#ffcf8a','#3a2230');
  fagulhas(14,72,90,20,64,'#ffc04d',.8);saida.push(pronto());

  // 23 Fenda Rúnica: três marcos de pedra em fila, com runas verdes.
  novo(23,'#07242c',.45);luz(76,96,80,'#17d9a0',.5,46);
  {const p=[[4,136],[24,122],[40,118],[58,102],[80,94],[98,78],[120,70],[142,52]];g.strokeStyle='#03100f';g.lineWidth=13;caminho(p,false);g.stroke();fio(p,'#1fe0a4',4,'#d6ffee');}
  const marco=(x,y,h,w,r)=>{g.save();g.translate(x,y);g.rotate(r);face([[-w*.5,2],[-w*.56,-h*.72],[-w*.18,-h],[-w*.02,-h*.6],[0,4]],'#a9b8c9','#5c6c86');face([[0,4],[-w*.02,-h*.6],[-w*.18,-h],[w*.36,-h*.86],[w*.5,-h*.5],[w*.5,0]],'#73839e','#28344f');
    g.strokeStyle='#e4eeff';g.lineWidth=.7;caminho([[-w*.56,-h*.72],[-w*.18,-h],[w*.36,-h*.86]],false);g.stroke();
    const u=h/60;for(const q of [[[-1*u-3,-44*u],[-1*u-3,-14*u]],[[-1*u-3,-44*u],[7*u,-36*u],[-1*u-3,-28*u]],[[-1*u-3,-28*u],[7*u,-15*u]]])fio(q,'#2bf0ae',1.5*u,'#eafff7');g.restore();};
  marco(118,72,42,20,.1);marco(80,100,62,28,.03);marco(33,132,84,38,-.06);
  for(const [x,y,r] of [[12,134,6],[56,130,7],[60,108,5],[100,96,6],[104,80,4],[134,70,4]])pedra(x,y,r,'#9fd8cc');fagulhas(14,76,80,16,66,'#4dffc0');saida.push(pronto());

  // 24 Avalanche: uma onda de neve empurra tudo para a direita.
  novo(24,'#132a5c',.35);recorte('grimorio',134,126,58,56,96,74,50,48);
  for(let i=0;i<6;i++)risco(-6,30+i*18,entre(70,96),26+i*17,2.2,'#8fb9ff','#ffffff',.6);
  {// Muitos torrões pequenos, do fundo escuro à crista clara, em vez de uma nuvem lisa.
   face([[-4,148],[-4,64],[10,40],[34,24],[60,22],[82,36],[74,46],[62,50],[58,66],[64,92],[82,114],[104,130],[112,148]],'#a9c6f5','#4f78c8','#203a80');
   const torrao=(x,y,r,t)=>{const q=g.createLinearGradient(x-r*.3,y-r,x+r*.4,y+r);const cs=t>.6?['#ffffff','#e2eeff','#8fb0e6']:t>.3?['#e4efff','#9dbdee','#5078c4']:['#a4c1f0','#5f87d0','#2f4f9c'];cs.forEach((k,i)=>q.addColorStop(i/2,k));
     const p=[],n=7,o=sorte()*TAU;for(let i=0;i<n;i++){const a=o+i/n*TAU,k=r*entre(.72,1.1);p.push([x+Math.cos(a)*k,y+Math.sin(a)*k*.86]);}caminho(p);g.fillStyle=q;g.fill();};
   for(let i=0;i<150;i++){const y=entre(56,140),borda=y<66?58:y<92?60+(y-66)*.25:66+(y-92)*.95,x=borda-Math.pow(sorte(),1.6)*(borda+6);torrao(x,y,entre(2.5,7),sorte()*.55);}
   for(let i=0;i<8;i++){const o=i*8.5;g.strokeStyle=i%2?'#ffffffcc':'#cfe1ffaa';g.lineWidth=entre(.8,2.2);g.beginPath();g.moveTo(61-o,entre(46,60));g.quadraticCurveTo(54-o,92,entre(80,92)-o,130);g.stroke();}
   for(let i=0;i<70;i++){const k=i/69,a=-2.95+k*2.75;torrao(42+Math.cos(a)*44+entre(-5,5),64+Math.sin(a)*37+entre(-4,6),entre(4,9)*(1-k*.45),entre(.45,1));}
   for(let i=0;i<60;i++){const x=entre(-4,118);torrao(x,134+entre(-9,8)+Math.max(0,x-70)*.12,entre(4,9),entre(.4,1));}
   for(const [x,y,h,w,r] of [[84,50,17,7,2.2],[74,40,15,7,1.7],[92,122,20,9,1.1],[62,118,18,8,.8]])cristal(x,y,h,w,r);
   for(let i=0;i<26;i++)torrao(entre(74,138),entre(14,124),entre(1,3.4),entre(.6,1));}
  pedra(104,112,7,'#cfe0ff','#25355e');pedra(98,30,5,'#cfe0ff','#25355e');fagulhas(10,96,70,8,40,'#cfe4ff');saida.push(pronto());

  // 25 Chuva de Estrelas: flechas douradas caindo sobre o círculo.
  novo(25,'#141a56',.4);luz(76,114,72,'#ffc65a',.6,32);fio(elipse(74,114,58,20),'#ffc23f',1.7,'#fff3c8');fio(elipse(74,114,36,12),'#ffc23f',1,'#fff3c8');
  for(const [x,y,l,w] of [[112,56,52,.8],[34,62,58,.85],[128,96,66,1],[22,108,70,1.05],[74,104,96,1.5]])flecha(x+l*.3,y-l,x,y,'#ffc650',w);
  estrela(74,108,18,'#ffc23f');estrela(22,110,13,'#ffd873');estrela(128,98,13,'#ffd873');fagulhas(12,74,60,20,66,'#fff0b0');saida.push(pronto());

  // 26 Flecha da Lua: lua cheia de luz e um raio em diagonal.
  novo(26,'#0a1c5a',.45);luz(44,96,66,'#5f8dff',.7);risco(-20,164,150,-6,8,'#3f72ff','#a9c5ff',.8);for(const d of [-13,13])risco(20+d,124+d,132+d,12+d,1.2,'#6f9bff');
  fio([[21.5,69],[24,120],[75,122.5]],'#8fb2ff',.8);lua(47,97,43,-.785,'#6f98ff',.3);
  flecha(40,104,112,32,'#5f8dff',1.75,0);estrela(114,30,17,'#8fb2ff');fagulhas(12,80,64,14,60,'#c7d8ff');saida.push(pronto());

  // 27 Laço Lunar: três fios rosados presos ao chão seguram o esqueleto.
  novo(27,'#2a1048',.45);luz(72,100,66,'#ff3fb4',.4,40);recorte('grimorio',134,126,58,56,18,26,108,104,.9);
  for(const [x,y] of [[10,126],[134,126],[72,142]]){fio([[72,82],[x,y]],'#ff4fc0',1.1,'#ffe4f6');face([[x,y-9],[x+5,y-2],[x,y+6],[x-5,y-2]],'#ffffff','#ff7fd2');luz(x,y,13,'#ff62c8',.8);}
  fio(elipse(72,66,36,11,-.35,Math.PI+.35),'#ff4fc0',2,'#ffd9f1');fio(elipse(72,88,44,14,-.35,Math.PI+.35),'#ff4fc0',2.6,'#ffd9f1');fio(elipse(72,88,44,14,Math.PI+.35,TAU-.35),'#c0389a',1.2,'#ff9fdc');lua(72,34,24,-1.57,'#ff8fd8',.34);fagulhas(10,72,72,30,62,'#ff9fe0');saida.push(pronto());

  // 28 Salto Crescente: cinco flechas em leque saindo da lua.
  novo(28,'#062c44',.45);luz(36,108,72,'#2fe0e8',.6);
  for(let i=0;i<5;i++){const a=-1.5+i*.36;flecha(30+Math.cos(a)*24,114+Math.sin(a)*24,30+Math.cos(a)*98,114+Math.sin(a)*98,'#35e6ee',1.12);}
  lua(32,112,40,-.78,'#2fcfd8',.34);fagulhas(12,60,84,24,66,'#8ff6f8');saida.push(pronto());

  // 29 Eclipse: disco negro com coroa clara e flechas correndo na borda.
  novo(29,'#0c0a24',.6);luz(72,72,78,'#ff9a3c',.6);
  for(let i=0;i<30;i++){const a=i/30*TAU+entre(-.06,.06),r=entre(50,74);risco(72+Math.cos(a)*32,72+Math.sin(a)*32,72+Math.cos(a)*r,72+Math.sin(a)*r,entre(1,2.4),'#ff9d3a','#ffe9b8',.8);}
  luz(72,72,52,'#ffc878',.7);g.fillStyle='#04040d';g.beginPath();g.arc(72,72,33,0,TAU);g.fill();fio(()=>g.arc(72,72,34,0,TAU),'#ffe2b0',1.6);
  estrela(95,47,17,'#ffe0a0');
  for(let i=0;i<3;i++){const a=.95+i*TAU/3;fio(()=>g.arc(72,72,58,a-.75,a),'#b7a4ff',1.4);const x=72+Math.cos(a)*58,y=72+Math.sin(a)*58;flecha(x+Math.sin(a)*10,y-Math.cos(a)*10,x,y,'#b7a4ff',1.05,0);}
  saida.push(pronto());
  // ---------- Lança da Alvorada e Foice de Corrente ----------
  // Ponta para cima quando ang=0. (x,y) é a base da lâmina e cabo é o comprimento da haste.
  const lanca=(x,y,ang,e=1,cabo=90,ouro=.4)=>{g.save();g.translate(x,y);g.rotate(ang);g.scale(e,e);g.shadowColor='#02061499';g.shadowBlur=4*K;
    face([[-2.6,0],[2.6,0],[2.6,cabo],[-2.6,cabo]],'#7a3030');g.shadowColor='transparent';
    const o=cabo*ouro;for(let i=0;i<3;i++){const a=o/3*i,b=o/3*(i+1),w=2.1+i*.45;face([[-w,a],[-w*.1,a],[-w*.1,b],[-w,b]],'#fff3b8','#f0b040');face([[-w*.1,a],[w,a],[w,b],[-w*.1,b]],'#d08c2c','#7f4a18');}
    face([[-2.6,o],[-.3,o],[-.3,cabo],[-2.6,cabo]],'#b85a48','#7a3030');for(const y0 of [o,cabo-3])face([[-3.8,y0],[3.8,y0],[3.8,y0+3.4],[-3.8,y0+3.4]],'#fff0a8','#eaa53c','#8f5418');
    for(const s of [-1,1])for(const [a,l] of [[.35,17],[.85,14],[1.4,11]]){const c1=Math.cos(a),q=Math.sin(a);face([[s*(4*q-1.6*c1),-3-4*c1-1.6*q],[s*l*q*1.15,-3-l*c1*1.15],[s*(4*q+1.6*c1),-3-4*c1+1.6*q]],s<0?'#fff2ac':'#ffd35a',s<0?'#f2b33c':'#a86820');}
    face([[0,-4],[-8.5,-14],[-5.5,-27],[0,-46]],'#ffffff','#c8d3ea');face([[0,-4],[8.5,-14],[5.5,-27],[0,-46]],'#a3b0ce','#5f6c92');
    g.strokeStyle='#ffffffdd';g.lineWidth=.6;caminho([[-8.5,-14],[-5.5,-27],[0,-46],[0,-4]],false);g.stroke();
    face([[0,-9.5],[4.4,-4],[0,1.5],[-4.4,-4]],'#ffffff','#ffd24a');g.restore();luz(x,y,9*e,'#ffd45a',.5);};
  // Corrente ao longo de uma curva: elos de frente e de lado, alternados.
  const corrente=(f,n,e=1,cor='#ff5570')=>{const p=i=>f(i/n);for(let i=0;i<n;i++){const [x0,y0]=p(i),[x1,y1]=p(i+1),a=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0)*.66;
    g.save();g.translate((x0+x1)/2,(y0+y1)/2);g.rotate(a);const w=i%2?1.1*e:3.3*e;for(const [lw,k] of [[3.4*e,'#1a0a14'],[2.1*e,'#8c94ac'],[.9*e,'#f4f6ff']]){g.strokeStyle=k;g.lineWidth=lw;g.beginPath();g.ellipse(0,k==='#f4f6ff'?-.4*e:0,l,w,0,0,TAU);g.stroke();}g.restore();
    if(i%3===0)luz((x0+x1)/2,(y0+y1)/2,6*e,cor,.35);}};
  // Gancho de três farpas, ponta para cima quando ang=0.
  const gancho=(x,y,ang,e=1)=>{g.save();g.translate(x,y);g.rotate(ang);g.scale(e,e);g.shadowColor='#020614aa';g.shadowBlur=4*K;
    for(const s of [-1,1])face([[s*3,-6],[s*14,-3],[s*19,12],[s*11,5],[s*4,5]],s<0?'#ffffff':'#8f9cbc',s<0?'#aab7d4':'#475275');
    face([[0,-30],[-7,-10],[-4.5,8],[0,8]],'#ffffff','#b9c5de');g.shadowColor='transparent';face([[0,-30],[7,-10],[4.5,8],[0,8]],'#8d9abc','#4c587c');
    face([[-6,7],[6,7],[5,13],[-5,13]],'#fff0a8','#eaa53c','#8f5418');g.strokeStyle='#eaa53c';g.lineWidth=2.4;g.beginPath();g.arc(0,17,4.2,0,TAU);g.stroke();
    face([[0,-15],[2.6,-8],[0,0],[-2.6,-8]],'#ffc0ca','#e01c44');g.restore();luz(x,y,15*e,'#ff3a5c',.45);};
  // Foice: cabo para baixo e lâmina curvada para a direita quando ang=0.
  const foice=(x,y,ang,e=1)=>{g.save();g.translate(x,y);g.rotate(ang);g.scale(e,e);g.shadowColor='#020614aa';g.shadowBlur=5*K;
    face([[-3.2,-2],[3.2,-2],[3.2,52],[-3.2,52]],'#46222a');g.shadowColor='transparent';face([[-3.2,-2],[-.4,-2],[-.4,52],[-3.2,52]],'#8d4a4c','#55262c');
    for(let i=0;i<5;i++)face([[-3.8,20+i*5],[3.8,22+i*5],[3.8,24.5+i*5],[-3.8,22.5+i*5]],i%2?'#8f2f3c':'#b5404c');for(const y0 of [-4,14,49])face([[-4.8,y0],[4.8,y0],[4.8,y0+4],[-4.8,y0+4]],'#fff0a8','#eaa53c','#8f5418');
    const lam=(a,b,cs)=>{g.beginPath();g.moveTo(-4,-3);g.bezierCurveTo(0,-34+a,46,-44+a,66,2);g.bezierCurveTo(48,-20+b,24,-22+b,8,-3);g.closePath();g.fillStyle=grad(0,-34,40,0,...cs);g.fill();};
    lam(0,0,['#ffffff','#cdd7ec','#6c7a9f']);lam(9,-3,['#ff9aa8','#ff2b4e','#8e1030']);g.strokeStyle='#ffffff';g.lineWidth=1;g.beginPath();g.moveTo(-4,-3);g.bezierCurveTo(0,-34,46,-44,66,2);g.stroke();
    g.restore();};

  // 30 Estandarte da Alvorada: lança cravada de pé, bandeira clara, coluna e coroa de luz.
  novo(30,'#143a5c',.4);luz(72,118,76,'#ffc23a',.8,34);
  for(const [w,k,a] of [[34,'#ffb52e',.35],[20,'#ffe08a',.45],[8,'#ffffff',.55]])soma(()=>{g.globalAlpha=a;g.filter='blur('+3*K+'px)';g.fillStyle=k;g.fillRect(72-w,-20,w*2,140);});
  const coroa=(a0,a1)=>{for(let a=a0;a<a1;a+=.42){const x=72+Math.cos(a)*56,y=118+Math.sin(a)*18;face([[x-4,y],[x+Math.cos(a)*5,y-22],[x+4,y]],'#ffc53a','#fffbe0');}};
  coroa(Math.PI+.1,TAU);fio(elipse(72,118,56,18),'#ffc23a',2.2,'#fff6cf');
  face([[75,40],[122,48],[112,62],[126,78],[75,88]],'#ffffff','#f3e6c4','#c9a86c');face([[75,46],[104,51],[104,56],[75,53]],'#f0a52e');face([[75,76],[106,73],[106,78],[75,82]],'#f0a52e');
  luz(94,65,11,'#ffb52e',.7);g.fillStyle='#ef9a1f';g.beginPath();g.arc(94,65,6.5,0,TAU);g.fill();
  lanca(72,52,0,1.12,60,.2);coroa(.25,Math.PI);fagulhas(12,72,90,24,66,'#ffe08a',.6);saida.push(pronto());

  // 31 Lança do Horizonte: a haste cruza o desenho deitada sobre um sol nascente.
  novo(31,'#5a1c4a',.5);{g.save();g.beginPath();g.rect(0,0,144,82);g.clip();luz(56,82,84,'#ff7a3a',.95);for(let i=0;i<11;i++){const a=Math.PI+i/10*Math.PI;risco(56+Math.cos(a)*34,82+Math.sin(a)*34,56+Math.cos(a)*92,82+Math.sin(a)*92,3,'#ff8a3a','#ffd9a0',.7);}
   g.fillStyle=grad(56,46,56,82,'#fff4c0','#ffb03a','#ff6a3a');g.beginPath();g.arc(56,82,33,0,TAU);g.fill();g.restore();}
  for(let i=0;i<5;i++)fio([[56-46+i*7,92+i*10],[56+46-i*7,92+i*10]],'#ff7a4a',1.5-.15*i,'#ffd0a0',.75-.1*i);
  risco(-30,82,150,82,8,'#ffb52e','#fff6cf',.8);lanca(96,82,Math.PI/2,1.12,130,.72);estrela(139,82,14,'#ffe08a');for(const s of [-1,1])risco(134,82+s*3,96,82+s*30,1.5,'#ffd36a');saida.push(pronto());

  // 32 Salto da Aurora: arco verde-azul no céu e a queda em pé com a ponta no chão.
  novo(32,'#063c3e',.45);luz(96,124,66,'#ffbe3a',.75,30);cracha(98,122,54,8,'#ffb52e',.42);
  for(const [r,k,w] of [[74,'#23e0b0',4.4],[62,'#48c8ff',3],[84,'#a6ff7a',2]])fio(()=>g.ellipse(48,112,r*.68,r*1.22,0,-3.1,-.28),k,w,'#eafff6',.85);
  for(let i=0;i<9;i++){const a=Math.PI*(1.02+i*.12);risco(98+Math.cos(a)*10,120+Math.sin(a)*8,98+Math.cos(a)*50,120+Math.sin(a)*42,1.8,'#ffc23a');}
  lanca(98,78,Math.PI,1.2,66,.2);luz(98,122,22,'#fff0b0',.9,9);for(const s of [-1,1])for(let i=0;i<2;i++)pedra(98+s*(20+i*11),124+entre(-3,4),entre(4,7),'#ffdf9f','#1c3436');saida.push(pronto());

  // 33 Roda Solar: disco laranja dentado com duas lanças em cruz.
  novo(33,'#3a0f14',.5);luz(72,72,80,'#ff6a1a',.8);
  for(let i=0;i<14;i++){const a=i/14*TAU,b=a+.42,p=(r,q)=>[72+Math.cos(q)*r,72+Math.sin(q)*r];face([p(48,a-.2),p(68,b),p(48,a+.24)],'#ff7a1e','#ffe08a');}
  fio(()=>g.arc(72,72,49,0,TAU),'#ff7a1e',4.4,'#ffe6a0');g.save();g.globalAlpha=.75;g.fillStyle='#4a120e';g.beginPath();g.arc(72,72,43,0,TAU);g.fill();g.restore();
  for(let i=0;i<4;i++)fio(()=>g.arc(72,72,35-i%2*8,i*TAU/4,i*TAU/4+1.1),'#ff9a2e',1.8,'#fff0b8',.8);
  lanca(97,47,Math.PI/4,.92,76,.3);lanca(97,97,Math.PI*.75,.92,76,.3);luz(72,72,17,'#ffd86a',.9);saida.push(pronto());

  // 34 Sete Estocadas: sete pontas abertas em leque, a do meio à frente.
  novo(34,'#24185e',.5);luz(30,120,80,'#8f6aff',.7);
  for(const i of [0,6,1,5,2,4,3]){const a=.785+(i-3)*.235,r=i===3?80:66-Math.abs(i-3)*3,x=16+Math.sin(a)*r,y=128-Math.cos(a)*r;risco(16+Math.sin(a)*10,128-Math.cos(a)*10,16+Math.sin(a)*(r+58),128-Math.cos(a)*(r+58),i===3?4.4:2.6,'#a48aff','#f2ecff',.75);lanca(x,y,a,i===3?1.12:.74,i===3?70:80,.25);}
  estrela(110,34,13,'#d8caff');fagulhas(12,96,56,16,52,'#c9b8ff');saida.push(pronto());

  // 35 Elo de Sangue: quatro correntes prendem uma gota de sangue no centro.
  novo(35,'#3c0618',.55);luz(72,74,76,'#ff2148',.8);
  for(const [x,y] of [[-4,2],[148,2],[-4,146],[148,146]])corrente(k=>[x+(72-x)*k*.72,y+(76-y)*k*.72],6,2.1);
  fio(()=>g.arc(72,76,38,0,TAU),'#ff2b4e',2.6,'#ffc0cc');
  {const gota=(e)=>{g.beginPath();g.moveTo(72,76-44*e);g.bezierCurveTo(77*1,76-24*e,72+25*e,76-8*e,72+25*e,76+8*e);g.arc(72,76+8*e,25*e,0,Math.PI);g.bezierCurveTo(72-25*e,76-8*e,67,76-24*e,72,76-44*e);g.closePath();};
   g.save();g.shadowColor='#020614cc';g.shadowBlur=6*K;gota(1);g.fillStyle='#4a0618';g.fill();g.restore();gota(.92);g.fillStyle=grad(52,40,92,104,'#ff9cae','#f0204a','#8a0c2c','#5a0820');g.fill();
   g.save();gota(.92);g.clip();g.globalAlpha=.55;face([[72,30],[60,64],[58,92],[72,76]],'#ffd6de','#ff5a7a');face([[84,72],[92,88],[78,104],[72,92]],'#ff4a6c','#b0183c');g.restore();
   g.strokeStyle='#ffe0e6cc';g.lineWidth=1.1;g.beginPath();g.arc(72,84,18,2.3,3.5);g.stroke();}
  estrela(62,72,8,'#ffd0d8');fagulhas(14,72,76,42,64,'#ff8fa4');saida.push(pronto());

  // 36 Arpão: gancho de aço enorme em diagonal, com a corrente atrás.
  novo(36,'#12304a',.5);luz(92,50,64,'#ff2b4e',.6);risco(-14,150,136,8,9,'#ff2b4e','#ff9aac',.55);
  corrente(k=>[-6+k*74,146-k*66+Math.sin(k*5)*4],11,2);gancho(90,57,.82,1.55);estrela(124,26,12,'#ffd0d8');saida.push(pronto());

  // 37 Ciranda Rubra: a corrente fecha um círculo com o gancho na ponta.
  novo(37,'#34104a',.5);luz(72,72,72,'#d62bff',.4);for(let i=0;i<3;i++)fio(()=>g.arc(72,72,60-i*11,i*2.1,i*2.1+3.6),i%2?'#d94bff':'#ff2b6e',3.4-i*.7,'#ffd0ea',.8);
  corrente(k=>[72+Math.cos(-2.2+k*5.1)*45,74+Math.sin(-2.2+k*5.1)*43],26,1.5,'#ff4b9a');gancho(41,40,.3,1.15);
  luz(72,74,24,'#ff5aa0',.6);for(let i=0;i<3;i++){const a=i*TAU/3+.4,p=(r,q)=>[72+Math.cos(q)*r,74+Math.sin(q)*r];face([p(21,a),p(14,a+.7),p(4,a+1.6),p(9,a+.5)],'#ffffff','#ff5a9a');}saida.push(pronto());

  // 38 Ceifa Carmesim: a foice inteira e a meia-lua que ela solta.
  novo(38,'#2a0a12',.5);luz(92,52,78,'#ff1f3e',.7);
  for(const [r,w,a] of [[74,9,.95],[60,4,.6],[88,3,.5]])soma(()=>{g.globalAlpha=a;fio(()=>g.arc(40,104,r,-1.75,.18),'#ff2036',w*.75,'#ffd9d0');});
  foice(46,72,.12,1.32);fagulhas(16,92,48,16,56,'#ff6a5a');saida.push(pronto());

  // 39 Balanço: o gancho no alto, a corrente esticada e a foice pendurada no arco.
  novo(39,'#0d4454',.5);luz(114,28,44,'#ff3a5c',.65);luz(34,104,56,'#3fd0e8',.5);
  for(const [r,w] of [[104,2.6],[92,1.6]])fio(()=>g.arc(116,20,r,1.75,2.75),'#48d8f0',w,'#e4fbff',.8);
  pedra(122,14,24,'#9fc4d0','#122c38');pedra(136,30,15,'#7fa8b8','#122c38');corrente(k=>[96-k*52,46+k*48],9,1.6);gancho(103,39,.8,1.15);foice(42,92,2.5,.92);luz(46,92,12,'#ff5a76',.5);fagulhas(10,40,100,18,48,'#a8f0ff');
  saida.push(pronto());return saida;
}
"""

def main(destino):
    destino.mkdir(parents=True, exist_ok=True)
    fontes = {n: 'data:image/png;base64,' + base64.b64encode((RAIZ/f'docs/referencias/poderes-{n}-v2.png').read_bytes()).decode() for n in ('espada', 'grimorio')}
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        # Com a placa de vídeo ocupada, o navegador às vezes devolve um desenho todo preto (arquivo minúsculo). Pinta de novo.
        for _ in range(4):
            desenhos = [base64.b64decode(d.split(',')[1]) for d in b.new_page().evaluate(PINTURA, fontes)]
            if min(map(len, desenhos)) > 2000: break
        else:
            raise SystemExit('Desenho vazio depois de quatro tentativas. Feche outros navegadores e rode de novo.')
        for i, d in enumerate(desenhos):
            (destino/f'poder-{20+i}.webp').write_bytes(d)
        b.close()

if __name__ == '__main__':
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ/'assets/icones')
