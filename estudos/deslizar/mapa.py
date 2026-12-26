"""Planta de uma sala com o piso, os obstáculos e os pontos em que o personagem para. Uso: python mapa.py mapa sala saida.png"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'mapa-continuo'))
from abre import jogo
from importlib import import_module
import math
ANDA = import_module('provar-mapa').ANDA
mapa, sala, saida = sys.argv[1], int(sys.argv[2]), sys.argv[3]
with jogo(mapa, pagina=f'estudos/deslizar/{mapa}.html', semente=3) as j:
    j(ANDA)
    r = j("""(()=>{const i=%d,todas=[...Array(Object.keys(CT.mapa.salas).length).keys()],p=players[0];p.invuln=1e9;livra(...todas);poe(i);const l=CT.salas.get(i).livre,piso=[],chao=[];
      for(let a=-68;a<=68;a++)for(let b=-44;b<=44;b++){if(l[pedraNo(a,b)])piso.push([a,b]);if(isFloor(Math.floor(a/4+.01),Math.floor(b/4+.01)))chao.push([a,b]);}
      const par=[];for(const lig of [false,true]){DESLIZA.ligado=lig;let s=5;const rnd=()=>(s=(s*16807)%%2147483647)/2147483647,q0=[];
        for(let k=0;k<90;k++){const [a,b]=piso[Math.floor(rnd()*piso.length)],an=rnd()*TAU;if(X.room!==i)poe(i);p.pos.set(a/4,0,b/4);p.bom=null;p.contorno=null;p.alt=0;let vel=0,nq=0;window.__bot=(b,I)=>{I.mx=Math.cos(an);I.mz=Math.sin(an);return I;};
          let V=0;for(let t=0;t<110&&X.room===i;t++){const x=p.pos.x,z=p.pos.z;tick(1/60);if(X.room!==i)break;const d=Math.hypot(p.pos.x-x,p.pos.z-z);if(t>90)vel+=d;}
          if(X.room===i&&vel<.12)q0.push([p.pos.x,p.pos.z,an]);}par.push(q0);}
      return {piso,chao,par,obs:obstacles.map(o=>[o.x,o.z,o.r]),r:p.r};})()""" % sala)
    o=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-17 -11 34 22" width="1190" height="770" style="background:#222">']
    for cor,l in (('#555',r['chao']),('#8a9a8a',r['piso'])): o+=[f'<rect x="{a/4-.12}" y="{b/4-.12}" width=".24" height=".24" fill="{cor}"/>' for a,b in l]
    o+=[f'<circle cx="{x}" cy="{z}" r="{q}" fill="none" stroke="#ffb040" stroke-width=".07"/>' for x,z,q in r['obs']]
    # Vermelho: onde para sem o ajuste. Azul: com o ajuste. O traço é o rumo.
    for cor,t,l in (('#ff2020',.15,r['par'][0]),('#2050ff',.25,r['par'][1])): o+=[f'<g stroke="{cor}" stroke-width=".07" fill="none"><circle cx="{x}" cy="{z}" r="{t}"/><path d="M{x} {z}l{.7*math.cos(a)} {.7*math.sin(a)}"/></g>' for x,z,a in l]
    g=j.page.context.browser.new_page(); g.set_content('<body style="margin:0">'+''.join(o)+'</svg>'); g.locator('svg').screenshot(path=saida); print([len(x) for x in r['par']])
