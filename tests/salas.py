"""Ondas, reforços e eventos das dez salas da expedição.

    PYTHONUTF8=1 python tests/salas.py
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

# Vence o que estiver em campo, como um golpe forte, e deixa o relógio seguir.
VENCE = """globalThis.vence=(n=40)=>{for(let k=0;k<n;k++){for(const e of enemies.slice())if(!e.dead)killEnemy(e);for(let i=0;i<20;i++)tick(.05);}};
globalThis.passa=s=>{for(let i=0;i<s*20;i++)tick(.05);};
globalThis.entra=i=>{for(const e of enemies){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();if(e.line)scene.remove(e.line);}enemies.length=0;
  pedraEnter(i);players[0].invuln=9999;};
globalThis.faz=k=>{const a=pedraActions().find(a=>a.key===k);if(!a)throw Error('Sem ação '+k+': '+pedraActions().map(a=>a.key+' '+a.label));a.run();};
globalThis.ate=(f,s=60)=>{for(let i=0;i<s*20;i++){if(f())return true;tick(.05);}return false;};"""

with jogo(semente=5) as j:
    j(VENCE)
    # Toda alternativa sorteada usa inimigos que existem e tem no máximo quatro por grupo.
    assert j("pedraWaves.flat(2).every(o=>o.split(' + ').every(g=>g.split(' ').length<=4&&g.split(' ').every(t=>ETYPES[t])))")

    # Reforço: chega quando sobra um inimigo, longe de quem joga e em piso alcançável.
    j("X.cleared=new Set();entra(4);X.ondas[4]=['osso osso + pr_guarda pr_besteiro'];passa(2.5)")
    assert j('enemies.length') == 2, 'O reforço espera'
    j("killEnemy(enemies[0]);passa(.1)")
    assert j("enemies.filter(e=>!e.dead).length") == 3, 'O reforço entra quando sobra um'
    assert j("enemies.slice(-2).every(e=>Math.hypot(e.pos.x-players[0].pos.x,e.pos.z-players[0].pos.z)>4)")
    j('vence(4)')
    assert j('X.cleared.has(4)'), 'A sala termina depois do reforço'

    # Portaria: o vigia calado paga, o vigia esquecido chama gente.
    j("X.cleared=new Set();entra(0);X.wave=2;ate(()=>X.ev)")
    assert j("X.ev.tipo") == 'vigia'
    ouro = j('S.gold')
    j('killEnemy(X.ev.e);tick(.05)')
    assert j('S.gold') >= ouro+15 and j('X.ev') is None
    j("entra(0);X.wave=2;ate(()=>X.ev);X.resto=null;globalThis.n=enemies.length;ate(()=>!X.ev,16)")
    assert j('enemies.length-n') == 2, 'O alarme traz dois'
    j('vence(6)')

    # Ossário: sem selar, a sala não acaba.
    j("X.cleared=new Set();entra(3);X.wave=2;ate(()=>X.ev);vence(3)")
    assert not j('X.cleared.has(3)') and j("X.ev.tipo") == 'selos'
    j("for(const s of X.ev.selos){players[0].pos.set(s.x-Math.sign(s.x)*2.1,0,s.z);passa(2);}")
    assert j('X.ev') is None, 'Ficar ao lado sela os três túmulos'
    j('vence(8)')
    assert j('X.cleared.has(3)')

    # Tribunal: o Executor só se fere sem os dois elos.
    j("X.cleared=new Set();entra(8);X.wave=3;ate(()=>X.ev);passa(1.5);globalThis.a=X.ev.alvo;hurtEnemy(a,50)")
    assert j('a.hp===a.maxHp'), 'Protegido pelo elo'
    j("for(const e of enemies.slice())if(e.type==='mago')killEnemy(e);passa(.5);hurtEnemy(a,50)")
    assert j('a.hp<a.maxHp') and j('X.ev') is None
    j('vence(6)')
    assert j('X.key')

    # Lutas opcionais: fecham as passagens, terminam e pagam uma vez.
    j("X.cleared=new Set([0,1,2,3,4,5,6,7,8]);X.saved=false;S.gold=0;entra(2);faz('G');tick(.05)")
    assert j('pedraActions().length') == 0
    j('vence(10)')
    assert j("S.gold>=35&&X.feitos.has('cela')&&X.gates.find(g=>g.position.x>0).position.y===3.5&&X.gates.find(g=>g.position.x<0).position.y===0")
    j("faz('T');vence(5)")
    assert j("X.saved&&X.gates.every(g=>g.position.y===3.5)")
    j("entra(5);globalThis.v=players[0].maxHp;faz('G');vence(14)")
    assert j("players[0].maxHp-v") == 20 and j("pedraActions().every(a=>a.key!=='G')")
    j("entra(4);S.gold=90;globalThis.d=pedraGanho(players[0]);faz('T');faz('T')")
    assert j('S.gold') == 0 and abs(j('pedraGanho(players[0])')-1.24) < 1e-6 and j('d') == 1
    j("entra(6);S.gold=15;players[0].hp=20;faz('G')")
    assert j('players[0].hp') == 65 and j('S.gold') == 0
    j("entra(7);faz('G');vence(6);faz('G');vence(8);faz('G');vence(8)")
    assert j("X.baus===3&&S.gold>=115&&pedraActions().every(a=>a.key!=='G')")

    # Ronda e batida acontecem uma vez.
    j("X.relics.add(2);entra(6);vence(9);entra(6)")
    assert j("X.feitos.has('batida')&&!X.luta&&pedraActions().length>0")
    j("entra(1)")
    assert j('!!X.luta')
    j("vence(6);entra(1)")
    assert not j('!!X.luta')

    # Segredos: só aparecem de perto, contam uma vez e abrem a porta redonda.
    j("X.cleared=new Set([0,1,2,3,4,5,6,7,8]);S.gold=0;globalThis.procura=i=>{entra(i);const s=pedraSegredos[i];if(pedraActions().some(a=>a.key==='H'))throw Error('de longe');"
      "for(let r=s.alcance-.05;r>.5;r-=.05)for(let a=0;a<TAU;a+=.2){const x=s.x+r*Math.cos(a),z=s.z+r*Math.sin(a);if(X.livre[pedraNo(Math.round(x*4),Math.round(z*4))]){players[0].pos.set(x,0,z);passa(.2);if(pedraActions().some(a=>a.key==='H')){faz('H');vence(4);return;}}}throw Error('inalcançável '+i);}")
    for sala in (0, 2, 3, 4, 5):
        j(f'procura({sala})')
        assert j(f"X.selos.has({sala})&&!pedraActions().some(a=>a.key==='H')"), sala
        if sala == 3:
            j("entra(7);globalThis.o=S.gold;faz('H')")
            assert j('S.gold===o&&!X.bencao'), 'A porta espera os cinco selos'
    j("entra(7);globalThis.o=S.gold;globalThis.v=players[0].maxHp;globalThis.d=pedraGanho(players[0]);faz('H')")
    assert j('S.gold-o') == 100 and j('players[0].maxHp-v') == 20 and abs(j('pedraGanho(players[0])/d')-1.1) < 1e-6
    assert j("!pedraActions().some(a=>a.key==='H')")
print('Salas OK')
