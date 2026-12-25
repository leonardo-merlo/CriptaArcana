"""Floresta Antiga: joga as seis salas do começo ao fim, com um e com quatro jogadores, com o som ligado.

    PYTHONUTF8=1 python tests/floresta-luta.py

Entra em cada sala direto, sem depender das passagens, que mudam com a base de mapa contínuo.
"""
from pathlib import Path
import sys
sys.path[:0] = [str(Path(__file__).resolve().parents[1]/'tools')]
from prova import jogo
MANETES = "()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;}"
LUTA = """globalThis.__sala=i=>{
  for(let k=0;k<i;k++)X.cleared.add(k);X.key=true;pedraEnter(i,true);const nomes=new Set(),golpes=new Set();let t=0,fase=0,raiz=0,sono=0;
  for(;t<9000&&!X.cleared.has(i);t++){
    for(const p of players){p.hp=p.maxHp;if(p.dead)revive(p,1);const a=t/70+players.indexOf(p)*1.6;if(t%4===0&&!blocked(4*Math.cos(a),1+3*Math.sin(a),.5)){p.pos.x=4*Math.cos(a);p.pos.z=1+3*Math.sin(a);}}
    for(const e of enemies){nomes.add(e.type);if(e.acao)golpes.add(e.acao.nome);if(e===X.boss){fase=Math.max(fase,e.phase||1);if(t%30===0&&e.levantou&&golpes.size<14)e.hp-=e.maxHp*.012;}}
    // Cada um luta um pouco antes de cair.
    if(t%420===419)for(const e of enemies.slice())if(!e.dead&&e.spawnT<=0&&e!==X.boss)hurtEnemy(e,99999,{pl:players[0]});
    if(X.boss&&!X.boss.dead&&X.boss.hp<X.boss.maxHp*.12)hurtEnemy(X.boss,99999,{pl:players[0]});
    if(X.vivas?.sala===i&&X.vivas.L.some(q=>q.fase==='alta'))raiz=1;if(players.some(p=>p.sono>0)||enemies.some(e=>e.sonado))sono=1;
    tick(1/30);if(pmEstado.tela==='cartas')pedraMenuFecha();
    for(const e of enemies)if(!Number.isFinite(e.pos.x+e.pos.z+e.hp))throw Error('posição quebrada: '+e.type);
  }
  for(let k=0;k<75;k++){tick(1/30);if(pmEstado.tela==='cartas')pedraMenuFecha();}
  return [X.cleared.has(i),[...nomes],[...golpes],fase,Math.round(t/30),raiz,sono];}"""
for n in (1, 4):
    with jogo('floresta', semente=2+n) as j:
        avisos = []; j.page.on('console', lambda m: avisos.append(m.text) if 'Som ' in m.text else None); j.page.mouse.click(640, 360)
        if n > 1:
            j.page.evaluate(MANETES)
            for i in range(n-1):
                for v in (1, 0): j.page.evaluate(f'()=>{{__m[{i}].buttons[0]={{pressed:!!{v},value:{v}}}}}'); j.passo(1/30)
        assert j('players.length') == n
        j(LUTA); nomes, golpes = set(), set(); vivas = dormiu = 0
        for i in range(6):
            ok, a, b, fase, t, raiz, sono = j(f'__sala({i})'); nomes |= set(a); golpes |= set(b); print(n, 'sala', i, t, 's', a, b, 'fase', fase, 'raiz', raiz, 'sono', sono, flush=True)
            assert ok, f'A sala {i} não termina'
            assert j('obstacles.every(o=>!X.vivas||X.vivas.sala!==X.room||X.vivas.L.every(q=>!q.obs.includes(o)))'), 'Raiz sem dono no caminho'
            vivas += raiz; dormiu += sono
        assert nomes >= {'javali', 'cogumelo', 'vagalume', 'ent', 'driade'}, nomes
        assert vivas, 'Nenhuma raiz viva subiu'
        assert fase == 2, 'Sylvara troca de fase'
        assert not avisos, avisos[:3]
        assert not j.erros, j.erros[:3]
print('Floresta OK')
