"""Floresta Antiga: raízes vivas e flor do sono. Ninguém fica preso, o sono dura o tempo certo e um golpe acorda."""
from pathlib import Path
import sys
sys.path[:0] = [str(Path(__file__).resolve().parents[1]/'tools')]
from prova import jogo
with jogo('floresta', semente=5) as j:
    for i in (1, 3, 5):
        # Todas as raízes de uma vez, que é pior do que o jogo faz. Conta o piso que alguém deixaria de alcançar.
        r = j(f"""(()=>{{X.cleared=new Set();pedraEnter({i},true);X.wait=99;const p=players[0];p.invuln=99;const V=flrVivasDaSala();
          const conta=()=>{{const L=pedraAlcance(p);let n=0;for(const v of L)n+=v?1:0;return n;}},antes=conta();
          spawnEnemy('javali',9,5).atk=1e9;AI.javali=()=>{{}};X.wave=0;for(const q of V.L)flrSobe(q);for(let k=0;k<45;k++)tick(1/30);
          const alta=V.L.filter(q=>q.fase==='alta').length,durante=conta(),n0=obstacles.length,q=V.L[0];
          let area=0;for(let x=-16;x<16;x+=PEDRA_PASSO)for(let z=-10;z<10;z+=PEDRA_PASSO)if(X.livre[pedraNo(Math.round(x/PEDRA_PASSO),Math.round(z/PEDRA_PASSO))]&&blocked(x,z,p.r))area++;
          flrBateu(q.x,q.z);const quebrou=q.fase;for(let k=0;k<260;k++)tick(1/30);
          return [antes,durante,area,alta,V.L.length,quebrou,V.L.every(q=>q.fase==='baixa'&&!q.obs.length),conta()];}})()""")
        antes, durante, area, alta, n, quebrou, baixas, depois = r
        print('sala', i, 'raízes', alta, 'de', n, 'piso', antes, durante, 'tapado', area, 'depois', depois)
        assert alta == n and quebrou == 'desce' and baixas and depois == antes
        assert antes-durante <= area+12, 'As raízes fecham um canto'
    # Quem está em cima é empurrado, leva o dano uma vez e não fica dentro.
    r = j("""(()=>{pedraEnter(1,true);X.wait=99;X.cleared=new Set();const p=players[0],V=flrVivasDaSala(),q=V.L[0];spawnEnemy('javali',9,5).atk=1e9;X.wave=0;
      p.hp=p.maxHp;p.invuln=0;p.pos.set(q.x,0,q.z);flrSobe(q);for(let k=0;k<40;k++)tick(1/30);return [p.maxHp-p.hp,blocked(p.pos.x,p.pos.z,p.r*.9),q.fase];})()""")
    print('em cima da raiz', r); assert 0 < r[0] < 60 and not r[1] and r[2] == 'alta'
    for nivel, dura in (('facil', 1), ('normal', 1.5), ('dificil', 2)):
        r = j(f"""(()=>{{pedraAjustes.nivel='{nivel}';pedraEnter(2,true);X.cleared=new Set();X.wait=99;X.flores=null;const p=players[0],e=spawnEnemy('cogumelo',-5,4.6);AI.cogumelo=()=>{{}};
          e.spawnT=0;X.wave=1;p.invuln=0;p.desperto=0;p.hp=p.maxHp;flrFloresTick(0);const q=X.flores.L[0];X.flores.espera=99;p.pos.set(q.x+1,0,q.z-1);
          q.fase='abre';q.t=.1;let dormiu=0,inimigo=0;for(let k=0;k<150;k++){{tick(1/30);if(p.sono>0)dormiu+=1/30;if(e.sonado)inimigo+=1/30;}}
          const outra=S.time<p.desperto;q.fase='abre';q.t=.05;let de_novo=0;for(let k=0;k<20;k++){{tick(1/30);if(p.sono>0)de_novo=1;}}
          p.desperto=0;p.invuln=0;p.shielding=false;flrAdormece(p);const caiu=p.sono>0,livre=flrControle(p,{{mx:1,fire:true}});hurtPlayer.call(null,5,e);tick(1/30);
          return [dormiu,inimigo,outra,de_novo,caiu,livre.mx===0&&!livre.fire,p.sono>0];}})()""")
        print(nivel, r); assert abs(r[0]-dura) < .15 and r[1] > 1 and r[2] and not r[3] and r[4] and r[5]
    assert not j.erros, j.erros[:3]
print('Perigos OK')
