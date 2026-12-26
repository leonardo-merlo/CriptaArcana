"""Ícones dos poderes 20 a 29: o próprio efeito do jogo, de perto, com brilho reforçado.

Uso, a partir da raiz de um jogo já ligado: python estudos/armas-novas/icones-novos.py destino folha.jpg [ids]
"""
import sys,base64;sys.path.insert(0,'tools')
from pathlib import Path
from prova import jogo
destino=Path(sys.argv[1]);destino.mkdir(parents=True,exist_ok=True);so=[int(x) for x in sys.argv[3:]]
# id: personagem, distância dos alvos, instante, foco, ângulo, distância, altura, y, exposição
I={20:('toran',3.2,.80,'({x:p.pos.x+.4,z:p.pos.z})',30,5.2,1.25,.6),
   21:('toran',2.6,.66,'(X.effects.find(f=>f.g.userData.martelo)?.g.position||p.pos)',20,2.5,1.0,1.05),
   22:('toran',2.0,1.02,'({x:p.pos.x+.5,z:p.pos.z})',30,4.3,1.1,.7),
   23:('toran',4.4,.60,'({x:p.pos.x+3.0,z:p.pos.z})',-28,4.0,.8,.8),
   24:('toran',3.0,.36,'({x:p.pos.x+.8,z:p.pos.z})',-20,3.7,1.1,.8),
   25:('lira',5,1.12,'({x:p.pos.x+5.4,z:p.pos.z-.2})',14,5.6,1.05,1.0),
   26:('lira',3.0,.66,'({x:p.pos.x+1.8,z:p.pos.z})',28,3.9,1.0,1.1),
   27:('lira',4,.62,'({x:p.pos.x+4,z:p.pos.z})',22,3.3,1.15,.8),
   28:('lira',6,.38,'({x:p.pos.x+1.2,z:p.pos.z})',38,3.5,1.0,1.1),
   29:('lira',5,1.4,'({x:p.pos.x+5.6,z:p.pos.z-1.6})',0,4.6,1.15,1.7)}
q=[]
with jogo(raiz='.',semente=8,tamanho=(1280,1280)) as j:
    j.limpar()
    j('''readInput=(o=>pl=>{const r=o(pl);if(pl===p)pl.aim.set(-2+mira,0,3.6);return r;})(readInput);globalThis.mira=4;
     globalThis.poe=(id,arma,l)=>{for(const e of [...enemies]){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();}enemies.length=0;for(const f of [...X.effects])f.animate=()=>true;for(const s of projs)s.life=0;mira=l+.6;
       pedraVez(p,()=>{scene.remove(p.mesh);p.mesh=pedraElenco.cria(id);scene.add(p.mesh);p.mesh.add(p.shield);equipWeapon(p,p.weapons.find(w=>w.type===arma));});
       p.obra=null;p.combo=0;X.ready.fill(0);X.lock=0;p.pos.set(-2,0,3.6);[[0,3.6],[.8,2.3],[.7,4.8]].forEach(([x,z])=>{const e=nasce('osso',-2+l+x,z);e.st.stun=99;e.hp=e.maxHp=9999;});snapCam();}''')
    for i,(quem,l,t,foco,ang,d,alto,y) in I.items():
        if so and i not in so:continue
        arma='martelo' if i<25 else 'arco'
        j(f"poe('{quem}','{arma}',{l})");j.passo(.5)
        j(f"p.pd.page[pedraTypes.indexOf('{arma}')]={i%5};pedraVez(p,()=>pedraCast(p,'q'))");j.passo(t)
        j('globalThis.luz=[];scene.traverse(o=>{if(o.isPointLight||o.isSpotLight){luz.push([o,o.intensity]);o.intensity*=o.color.r>o.color.b*1.15?0:.4;}});')
        j.camera(foco,ang,d,alto,y);j.desenhar()
        d64=j.page.evaluate('''async([f,id])=>{const im=new Image();im.src='data:image/jpeg;base64,'+f;await im.decode();const L=576,n=()=>{const c=document.createElement('canvas');c.width=c.height=L;return c;};
          const a=n(),g=a.getContext('2d');g.filter='saturate(1.1) contrast(1.22) brightness(.98)';g.drawImage(im,0,0,L,L);
          if(id===21){let s=7;const r=()=>(s=s*16807%2147483647)/2147483647,cx=L*.47,cy=L*.5;g.filter='none';
            for(let i=0;i<9;i++){const an=i*.698+.25;let x=cx+Math.cos(an)*70,y=cy+Math.sin(an)*60;const pts=[[x,y]];for(let k=0;k<6;k++){x+=Math.cos(an)*30+(r()-.5)*52;y+=Math.sin(an)*30+(r()-.5)*52;pts.push([x,y]);}
              for(const [w,c] of [[13,'#2f8dff55'],[6,'#7fd4ff'],[2.5,'#fff']]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='miter';g.beginPath();pts.forEach(([a,b],k)=>k?g.lineTo(a,b):g.moveTo(a,b));g.stroke();}}}
          const b=n(),h=b.getContext('2d');h.filter='brightness(.8) contrast(2.4) saturate(1.7)';h.drawImage(a,0,0);
          g.filter='blur(9px)';g.globalCompositeOperation='screen';g.globalAlpha=.6;g.drawImage(b,0,0);g.filter='blur(28px)';g.globalAlpha=.4;g.drawImage(b,0,0);
          g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='multiply';const v=g.createRadialGradient(L/2,L/2,L*.3,L/2,L/2,L*.74);v.addColorStop(0,'#fff');v.addColorStop(1,'#1c2340');g.fillStyle=v;g.fillRect(0,0,L,L);
          const o=document.createElement('canvas');o.width=o.height=144;const k=o.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(a,0,0,144,144);return [o.toDataURL('image/webp',.88),a.toDataURL('image/jpeg',.9)];}''',[base64.b64encode(j._quadro((0,0,1280,1280),720)).decode(),i]);j('for(const [o,v] of luz)o.intensity=v')
        (destino/f'poder-{i}.webp').write_bytes(base64.b64decode(d64[0].split(',')[1]));q.append((str(i),base64.b64decode(d64[1].split(',')[1])))
    j.foco=None;j.folha(sys.argv[2],q,colunas=5);print(j.erros)
