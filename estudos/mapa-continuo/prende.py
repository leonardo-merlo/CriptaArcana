"""Onde o personagem prende ou salta. Anda colado nas duas bordas de cada passagem, nos dois sentidos, e em rumos sorteados dentro das salas.

    PYTHONUTF8=1 python prende.py mapa
"""
import sys
from collections import Counter
from abre import jogo, planta
from provar import entra
from importlib import import_module
ANDA = import_module('provar-mapa').ANDA
def prende(mapa, pagina=None):
    with jogo(mapa, pagina=pagina, semente=3) as j:
        planta(j); j(ANDA)
        r = j("""(()=>{const sai=[],n=Object.keys(CT.mapa.salas).length,todas=[...Array(n).keys()],p=players[0];p.invuln=1e9;
          globalThis.V=0;globalThis.onde=null;const antesS=pedraSegura;pedraSegura=a=>{const x=a.pos.x,z=a.pos.z;antesS(a);if(a===p&&Math.hypot(a.pos.x-x,a.pos.z-z)>.001){V++;if(!globalThis.onde)globalThis.onde=[+(x+CT.base.x).toFixed(2),+(z+CT.base.z).toFixed(2),X.room];}};
          const passo=(q)=>{const a=[p.pos.x+CT.base.x,p.pos.z+CT.base.z],y=p.alt+CT.base.y;tick(1/60);return [Math.hypot(p.pos.x+CT.base.x-a[0],p.pos.z+CT.base.z-a[1]),Math.abs(p.alt+CT.base.y-y)];};
          const nome=i=>pedraRooms[i];let teto=0;const antesE=pedraEnter;pedraEnter=(...a)=>{const t=performance.now();antesE(...a);if(a[2])teto=Math.max(teto,performance.now()-t);};
          for(const def of CT.mapa.ligas)for(const ida of [1,0])for(const lado of [-1,1]){
            const a=ida?def.a:def.b,b=ida?def.b:def.a;livra(...todas);poe(a);const T=ida?def.trechos:[...def.trechos].reverse(),pts=[];
            {const [x,z]=ctBoca(def,a);pts.push([x+CT.base.x,z+CT.base.z]);}
            T.forEach((t,k)=>{const q=T[k+1];if(q)pts.push([(Math.max(t.x0,q.x0)+Math.min(t.x1,q.x1))/2,(Math.max(t.z0,q.z0)+Math.min(t.z1,q.z1))/2]);});
            {const [x,z]=ctBoca(def,b),[ux,uz]=PORTA_LADOS[ctLado(def,b)];pts.push([x+CT.base.x-ux*1.5,z+CT.base.z-uz*1.5]);}
            p.pos.set(pts[0][0]-CT.base.x,0,pts[0][1]-CT.base.z);p.alt=0;p.bom=null;passa(.1);V=0;onde=null;
            let k=1,t=0,parado=0,pior=0,lugar=null,salto=0;
            window.__bot=(q,I)=>{const x=pts[k][0]-CT.base.x-q.pos.x,z=pts[k][1]-CT.base.z-q.pos.z,l=Math.hypot(x,z);if(l<2&&k<pts.length-1)k++;
              // Anda para a frente e força contra a borda do lado escolhido.
              const f=l<2?.0:.3;I.mx=x/l-z/l*lado*f;I.mz=z/l+x/l*lado*f;const m=Math.hypot(I.mx,I.mz);I.mx/=m;I.mz/=m;return I;};
            for(;t<16&&X.room!==b;t+=1/60){const [d]=passo();if(d<.012){parado+=1/60;if(parado>pior){pior=parado;lugar=[+(p.pos.x+CT.base.x).toFixed(1),+(p.pos.z+CT.base.z).toFixed(1),X.room];}}else parado=0;salto=Math.max(salto,d);}
            window.__bot=null;if(pior>.15||V||salto>.4||X.room!==b)sai.push(['caminho',nome(a)+' > '+nome(b),lado,X.room===b?'chegou':'NÃO CHEGOU','parado '+pior.toFixed(2)+'s',lugar,'devolvido '+V,onde,'maior passo '+salto.toFixed(2)]);}
          let semente=7;const rnd=()=>(semente=(semente*16807)%2147483647)/2147483647;
          for(const i of todas){livra(...todas);poe(i);const l=CT.salas.get(i)?.livre;let par=0,qt=0,dev=0,sal=0;const lug=[];
            for(let k=0;k<40;k++){let a,b;for(let q=0;q<400;q++){a=Math.floor(rnd()*127)-63;b=Math.floor(rnd()*79)-39;if(l[pedraNo(a,b)])break;}
              if(X.room!==i)poe(i);p.pos.set(a*.25,0,b*.25);p.bom=null;p.alt=0;const an=rnd()*TAU,gx=Math.cos(an),gz=Math.sin(an);window.__bot=(q,I)=>{I.mx=gx;I.mz=gz;return I;};V=0;onde=null;
              for(let q=0;q<70&&X.room===i;q++){const [d]=passo();if(q>3)sal=Math.max(sal,d);}
              if(V){dev+=V;qt++;lug.push(onde);}}
            window.__bot=null;if(qt||sal>.4)sai.push(['sala',nome(i),'rumos devolvidos '+qt+'/40','quadros '+dev,lug.slice(0,4),'maior passo '+sal.toFixed(2)]);}
          sai.push(['troca de sala andando, a mais demorada',Math.round(teto)+' ms']);return sai;})()""")
        for v in r: print(*v)
        print(mapa, len(r), 'achados', 'erros', j.erros[:2])
if __name__ == '__main__': prende(*sys.argv[1:])
