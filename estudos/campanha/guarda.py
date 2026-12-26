"""Morrer, recomeçar o mapa, fechar a página e continuar, em cada mapa da campanha. LIGADA=<testar.html> python estudos/campanha/guarda.py [mapa...]"""
import sys
from campanha import robo, TODOS
CENA = """if(typeof crtAbre==='function')crtAbre=()=>{X.jorSobe=0;};
globalThis.vence=(n=60)=>{for(let k=0;k<n&&!X.cleared.has(X.room);k++){for(const e of enemies.slice())if(!e.dead)killEnemy(e);for(let i=0;i<20;i++)tick(.05);}};"""
with robo.jogo('prisao') as j:
    def recarrega():
        j.page.reload(wait_until='commit'); j.page.wait_for_function('window.__pronto===true', timeout=90000); j(CENA); j.passo(.3)
    j(CENA); j.passo(.5)
    recarrega(); assert j('acampamento'), 'Continua no acampamento'
    for mapa in sys.argv[1:] or TODOS:
        for m in TODOS[:TODOS.index(mapa)]: j(f"jornada.voltas.{m}??=1;acaSoma=null")
        j(f"S.gold=333;X.acaDestino='{mapa}';acaParte()"); j.passo(.5)
        assert j('[pedraOnde(),CT.ligado,X.room]') == [mapa, True, 0]
        j('players[0].invuln=9999;vence()'); xp = j('jornada.xp'); ouro = j('S.gold'); j.passo(2)
        # Fechar a página com a sala vencida: volta ao mesmo mapa, com a sala vencida e o ouro.
        recarrega(); v = j('[pedraOnde(),CT.ligado,X.cleared.has(0),S.gold,jornada.xp]')
        assert v == [mapa, True, True, ouro, xp], ('retomada', v, ouro, xp)
        seguinte = j('pedraDestinos(0).find(d=>!d.trancada).dest'); j(f'pedraEnter({seguinte})'); j.passo(.5)
        # Fechar no meio da luta: volta à entrada da mesma sala.
        recarrega(); assert j('[pedraOnde(),X.room]') == [mapa, seguinte], ('luta', j('[pedraOnde(),X.room]'))
        # Cair recomeça o mapa com o ouro da entrada, e o nível fica.
        j('S.gold=999;pedraVez(players[0],()=>{const p=players[0];p.invuln=0;p.dash=null;p.shielding=false;p.barrier=0;hurtPlayer(99999,null)})'); j.passo(4)
        assert j('S.mode') == 'end' and j("$('#again').textContent") == 'Recomeçar o mapa', j('S.mode')
        j.page.evaluate("document.querySelector('#again').click()"); j.page.wait_for_timeout(1500)
        j.page.wait_for_function('window.__pronto===true', timeout=90000); j(CENA); j.passo(.5)
        v = j('[pedraOnde(),X.room,X.cleared.size,S.gold,jornada.xp>=%d,players[0].dead,!!pmEstado.tela]' % xp)
        assert v[:6] == [mapa, 0, 0, 333, True, False], ('queda', v)
        # Vencer e voltar, fechando a página no acampamento.
        j('acaVolta(pedraOnde())'); j.passo(3); j("pmEstado.tela&&document.querySelector('#pm nav .ouro').click()"); j.passo(1.2); recarrega()
        assert j('[acampamento,S.gold]') == [True, 433] and j(f"jornada.voltas.{mapa}") == 1, j('[acampamento,S.gold]')
        print('guarda', mapa, 'OK', flush=True)
    # Quem fechou a página antes de ler o fim ainda o vê.
    if len(sys.argv) < 2: j.passo(1); assert j("pmEstado.tela") == 'aca-fim' and not j.erros; print('Fim depois de recarregar OK')
