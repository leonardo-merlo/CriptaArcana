"""Passo a passo de um ponto: python traco.py mapa sala x z grau"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'mapa-continuo'))
from abre import jogo
from importlib import import_module
ANDA = import_module('provar-mapa').ANDA
with jogo(sys.argv[1], pagina=f'estudos/deslizar/{sys.argv[1]}.html', semente=3) as j:
    j(ANDA)
    for caso in sys.argv[2:]:
        i, x, z, g = map(float, caso.split(','))
        print(caso); [print(*v) for v in j(f"""(()=>{{const todas=[...Array(Object.keys(CT.mapa.salas).length).keys()],p=players[0],o=[];livra(...todas);poe({int(i)});p.pos.set({x},0,{z});p.bom=null;p.alt=0;p.contorno=null;const a={g}/57.2958;
          window.__bot=(b,I)=>{{I.mx=Math.cos(a);I.mz=Math.sin(a);return I;}};for(let t=0;t<44;t++){{tick(1/60);const c=p.contorno;if(t%2==0)o.push([t,p.pos.x.toFixed(2),p.pos.z.toFixed(2),c?c.lado+' rende '+c.rende.toFixed(2)+' canto '+c.canto+' ha '+(S.clock-c.t).toFixed(2):'-']);}}window.__bot=null;return o;}})()""")]
