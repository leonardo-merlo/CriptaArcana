"""Golpes, poderes, esquiva e inimigos têm de dar exatamente o mesmo resultado com o ajuste desligado e ligado, com o jogador sem andar.

    PYTHONUTF8=1 python iguais.py mapa
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'mapa-continuo'))
from abre import jogo
from importlib import import_module
ANDA = import_module('provar-mapa').ANDA
def roda(mapa, liga):
    with jogo(mapa, pagina=f'estudos/deslizar/{mapa}.html', semente=5) as j:
        j(ANDA); j(f'DESLIZA.ligado={liga}')
        return j("""(()=>{const n=Object.keys(CT.mapa.salas).length,todas=[...Array(n).keys()],p=players[0],o={golpes:[],inimigos:[]};let batida=0;
          const tipos={prisao:['osso','pr_guarda'],esgotos:['rato'],geleira:['lobo','estilhaco'],deserto:['mumia']}[pedraOnde()==='expedicao'?'prisao':pedraOnde()]||['osso'];
          livra(...todas);poe(2);const ob=obstacles.filter(b=>Math.abs(b.x)<11&&Math.abs(b.z)<7&&b.r>.3).slice(0,3);
          for(let w=0;w<9;w++){try{pedraArma(p,w);}catch{break;}
            for(const b of ob)for(const tecla of ['fire','q','e','r','dash']){
              for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;p.pos.set(b.x+b.r+.8,0,b.z);collide(p.pos,p.r);p.bom=null;p.kb.set(0,0,0);p.mana=p.energy=100;p.hp=p.maxHp;p.invuln=1e9;for(const k in p.cd)p.cd[k]=0;X.wait=99;
              const e=spawnEnemy(tipos[0],p.pos.x+1.6,p.pos.z+.4);e.spawnT=0;const h=e.hp;let q=0;
              window.__bot=(b2,I)=>{I[tecla]=q++<2;return I;};for(let t=0;t<70;t++)tick(1/60);
              o.golpes.push([w,tecla,p.pos.x,p.pos.z,h-e.hp,e.pos.x,e.pos.z]);}}
          window.__bot=null;const fora=[];
          for(const i of todas){livra(...todas);poe(i);X.wait=1e9;p.pos.set(0,0,3);collide(p.pos,p.r);p.invuln=1e9;for(let k=0;k<5;k++){const e=spawnEnemy(tipos[k%tipos.length],[-8,8,-5,5,0][k],[-4,-4,4,4,-6][k]);e.spawnT=0;}
            for(let t=0;t<360;t++){X.wait=1e9;tick(1/60);for(const e of enemies)if(!e.dead&&!e.sob&&!ctVale(e.pos.x,e.pos.z))fora.push(i);}
            o.inimigos.push(enemies.map(e=>[e.pos.x,e.pos.z,e.hp]));}
          o.fora=fora.length;return o;})()""")
if __name__ == '__main__':
    a, b = roda(sys.argv[1], 'false'), roda(sys.argv[1], 'true')
    dano = sum(1 for g in a['golpes'] if g[4] > 0)
    print(sys.argv[1], len(a['golpes']), 'golpes,', dano, 'com dano,', sum(map(len, a['inimigos'])), 'inimigos. Iguais:', a == b, '. Quadros com inimigo fora do piso:', a['fora'], b['fora'])
    assert a == b and dano
