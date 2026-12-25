"""testar.html: dois no mesmo teclado, manete que cai e volta, porta andando com comandos de verdade e retomada nas duas regiões.

    PYTHONUTF8=1 python tests/testar.py
"""
from pathlib import Path
import os, sys
os.environ.setdefault('PAGINA', 'testar.html')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

MANETES = """()=>{window.__m=[0,1,2,3].map(i=>null);window.__liga=i=>{__m[i]={index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}};
  navigator.getGamepads=()=>__m;window.__aperta=(i,b,v)=>{__m[i].buttons[b]={pressed:!!v,value:v?1:0};}}"""
LIMPA = "for(const e of enemies.slice())if(!e.dead)killEnemy(e);X.feitos.add('ronda').add('batida');"

with jogo(semente=5) as j:
    k, pg = j.page.keyboard, j.page
    pg.evaluate(MANETES)
    def aperta(m, b):
        for v in (1, 0): pg.evaluate(f'__aperta({m},{b},{v})'); j.passo(1/60)
    # Segundo jogador no teclado: entra com ponto, anda pelas setas, bate com ponto e troca de arma com O.
    k.press('Period'); assert j('players.map(p=>p.input)') == ['kb', 'kb2'], 'O ponto põe o segundo jogador'
    j('players.forEach(p=>p.invuln=9999)')
    antes = j('players.map(p=>p.pos.x)'); k.down('ArrowRight'); k.down('a'); j.passo(.5); k.up('ArrowRight'); k.up('a')
    depois = j('players.map(p=>p.pos.x)'); assert depois[1] > antes[1]+1 and depois[0] < antes[0]-1, ('Cada um anda com as suas teclas', antes, depois)
    k.press('l'); assert not j('X.low'), 'L é poder do segundo, não muda a qualidade'
    j.passo(.1); assert j('players[1].pd.ready.some(v=>v>S.time)') and not j('players[0].pd.ready.some(v=>v>S.time)'), 'L lança o poder do segundo'
    k.press('o'); assert j('players.map(p=>p.weapon.type)') == ['sword', 'dagger'], 'O troca só a arma do segundo'
    # Escolha: W A S D e setas mexem em cartas diferentes.
    j("pedraMenuAbre('escolha')"); k.press('ArrowRight'); k.press('d'); assert j("players.map(p=>p.corpo||'')") == ['toran', 'toran']
    k.press('d'); assert j("players.map(p=>p.corpo||'')") == ['lira', 'toran']; k.press('Enter'); j("pedraMenuFecha()")
    # Manete que some e volta com outro número continua com o mesmo jogador, até com o grupo cheio.
    for i in (0, 1): pg.evaluate(f'__liga({i})'); j.passo(1/60); aperta(i, 0)
    assert j('players.length') == 4
    j("players[3].hp=41"); pg.evaluate('__m[1]=null'); j.passo(.1); pg.evaluate('__liga(3)'); j.passo(1/60); aperta(3, 0)
    assert j('[players.length,players[3].input,players[3].hp]') == [4, 3, 41], 'A manete nova assume o jogador que ficou sem controle'
    # Porta: fechada na luta, aberta depois. Um anda até ela e os quatro chegam juntos.
    j(f"X.semente=5;pedraEnter(0);X.cleared.delete(0);players.forEach(p=>p.invuln=9999)"); assert not j('portasLivres()')
    j(f"for(let n=0;n<40&&!X.cleared.has(0);n++){{{LIMPA}for(let i=0;i<30;i++)tick(.05)}}"); assert j('portasLivres()')
    j("players[0].pos.set(0,0,-5);players.slice(1).forEach((p,i)=>p.pos.set(-3+i*3,0,6))")
    # Com as salas ligadas, o caminho até a próxima se anda de verdade.
    k.down('w'); j.passo(8); k.up('w'); j.passo(6)
    assert j('X.room') == 1, ('Atravessa andando', j('[players[0].pos.x,players[0].pos.z,X.portaPronta]'))
    assert j('players.every(p=>!blocked(p.pos.x,p.pos.z,p.r*.8)&&Math.abs(p.pos.x)<4)'), 'Todos chegam em piso livre'
    j.passo(1); assert j('X.room') == 1, 'Quem chega não volta sozinho pela mesma porta'
    assert not j("pedraActions().some(a=>a.key==='F')"), 'F não troca de sala'
    # Desce aos Esgotos com alguém caído e retoma depois de recarregar.
    j("S.gold=140;X.relics.add(1);X.cleared=new Set([0,1,2,3,4,5,6,7,8]);S.rooms=9;pedraEnter(9);X.cleared.add(9);S.rooms=10;players.forEach(p=>p.invuln=0);pedraVez(players[2],()=>hurtPlayer(9999,null));players[0].pos.set(0,0,-7)")
    assert j('players[2].dead'); k.down('w'); j.passo(1.6); k.up('w'); j.passo(.5)
    assert j('[esgotos,X.room,players.length,S.gold,X.percorridas,X.relics.has(1)]') == [True, 0, 4, 140, 10, True] and not j('players.some(p=>p.dead)')
    pg.reload(wait_until='commit', timeout=120000); pg.wait_for_function('window.__pronto===true', timeout=90000)
    assert j('[esgotos,X.room,S.gold,X.percorridas]') == [True, 0, 140, 10], 'Volta aos Esgotos, sem refazer a prisão'
    pg.evaluate(MANETES); pg.keyboard.press('Period'); assert j('[players[1].corpo,players[1].weapon.type]') == ['toran', 'dagger'], 'O segundo volta como era'
    # Derrota devolve o grupo ao começo do mapa, com o que tinha ao entrar, e não toca na partida do jogo aprovado.
    pg.evaluate("localStorage.setItem('cripta-arcana-expedicao','x')")
    j("for(const p of players)pedraVez(p,()=>{p.invuln=0;hurtPlayer(9999,null)})"); j.passo(2.4)
    assert j('S.mode') == 'end' and pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('cripta-arcana-expedicao-teste'));return [s.regiao,s.sala,s.cleared.length,localStorage.getItem('cripta-arcana-expedicao')]})()") == ['esgotos', 0, 0, 'x']
print('Testar OK')
