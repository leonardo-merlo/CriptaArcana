"""Pinta os desenhos dos poderes 20 a 29 (Martelo Rúnico e Arco Lunar) sobre o piso das pranchas aprovadas.

Uso: python tools/pinta-poderes.py [pasta]    grava poder-20..29.webp (padrão: assets/icones)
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
  saida.push(pronto());return saida;
}
"""

def main(destino):
    destino.mkdir(parents=True, exist_ok=True)
    fontes = {n: 'data:image/png;base64,' + base64.b64encode((RAIZ/f'docs/referencias/poderes-{n}-v2.png').read_bytes()).decode() for n in ('espada', 'grimorio')}
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        for i, d in enumerate(b.new_page().evaluate(PINTURA, fontes)):
            (destino/f'poder-{20+i}.webp').write_bytes(base64.b64decode(d.split(',')[1]))
        b.close()

if __name__ == '__main__':
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ/'assets/icones')
