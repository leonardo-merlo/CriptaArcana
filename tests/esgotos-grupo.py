"""Esgotos inteiros com 2, 3 e 4 jogadores no mesmo computador: portas pelo controle, chave, baú, volta de quem caiu e vitória.

    PYTHONUTF8=1 python tests/esgotos-grupo.py [salas|salas2]
"""
from pathlib import Path
import sys
sys.path[:0] = [str(Path(__file__).resolve().parents[1]/'tools')]
from prova import jogo
MODO = sys.argv[1] if len(sys.argv) > 1 else 'esgotos'
MANETES = """()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
  navigator.getGamepads=()=>__m;window.__aperta=(i,b,v)=>{__m[i].buttons[b]={pressed:!!v,value:v?1:0};}}"""

def partida(n):
    with jogo(MODO, semente=3+n) as j:
        j.page.evaluate(MANETES)
        def aperta(i, b):
            for v in (1, 0): j.page.evaluate(f'__aperta({i},{b},{v})'); j.passo(1/30)
        for i in range(n-1): aperta(i, 0)
        assert j('players.length') == n
        ultimo = n-1
        def solto():
            r = j("players.map(p=>!blocked(p.pos.x,p.pos.z,p.r*.8))")
            assert all(r), ('Alguém nasceu preso', j('X.room'), r)
        def luta(cai=False):
            solto()
            if cai:
                j(f"pedraVez(players[{ultimo}],()=>{{P.invuln=0;P.dash=null;hurtPlayer(9999,null)}})"); j.passo(.2)
                assert j(f'players[{ultimo}].dead'), 'O último caiu'
            # Todos correm em direções diferentes pelos controles enquanto a sala é vencida.
            j("""(()=>{for(let i=0;i<9000&&!X.cleared.has(X.room);i++){for(const p of players)if(!p.dead)p.invuln=9;
              __m.forEach((m,k)=>{m.axes[0]=Math.sin(i/40+k*2);m.axes[1]=Math.cos(i/55+k);m.buttons[2]={pressed:i%20<10,value:i%20<10?1:0};});
              if(i%90===0)for(const e of enemies.slice())if(!e.dead&&e.spawnT<=0){P=players[i/90%players.length|0];e.inv=0;hurtEnemy(e,e.maxHp*.5);}tick(1/30);}
              __m.forEach(m=>{m.axes[0]=m.axes[1]=0;m.buttons[2]={pressed:false,value:0};});})()""")
            assert j('X.cleared.has(X.room)'), ('Sala não terminou', j('X.room'))
            j.passo(.3); assert not j('players.some(p=>p.dead)'), 'Quem caiu volta no fim da sala'
        def porta(nome):
            # Pelo controle: escolhe na lista e confirma com Y.
            k = j(f"pedraActions().findIndex(a=>a.label.includes('{nome}'))")
            if k >= 0: j(f'X.escolha={k}'); aperta(0, 3)
            else:
                assert j(f"(()=>{{const d=pedraDestinos(X.room).find(d=>d.nome.includes('{nome}')&&!d.trancada);if(d)d.run();return !!d;}})()"), (nome, j('X.room'))
            j.passo(.1); return j('X.room')
        def leva(x, z): j(f'players[{ultimo}].pos.set({x},0,{z})'); j.passo(.1)
        luta(); assert porta('Galeria') == 1
        luta(cai=True); assert porta('Cisterna Antiga') == 2
        luta(); assert porta('Capela') == 4
        luta(cai=True); leva(9.4, -1.2); ouro = j('S.gold'); porta('baú'); assert j('S.gold') == ouro+60, 'Baú pelo último jogador'
        assert porta('Cisterna Antiga') == 2 and porta('Ninho') == 3
        luta(); leva(0, -1); assert j('X.key') is True, 'Chave pelo último jogador'
        assert porta('Afogados') == 5
        luta(cai=True); porta('Sair'); j.passo(1); assert j('S.mode') == 'end'
        print(n, 'jogadores: vitória,', j('S.rooms'), 'salas, erros', j.erros, flush=True); assert not j.erros
for n in (2, 3, 4): partida(n)
print('Esgotos em grupo OK')
