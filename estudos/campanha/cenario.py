"""Cenário 3D da Floresta na página da campanha: chegar do Deserto e do acampamento, sair, voltar e apertar F9 no meio da luta com dois jogadores. LIGADA=<página> python estudos/campanha/cenario.py"""
from campanha import robo, grupo, SAIDA
def tela(j, nome): j.page.wait_for_timeout(500); j.foto(str(SAIDA/f'{nome}.jpg'), interface=True)
def vai(j, mapa):
    j(f"X.acaDestino='{mapa}';acaParte()"); j.passo(.8); assert j('pedraOnde()') == mapa; j('for(const p of players)p.invuln=9999')
def volta(j, mapa): j(f"acaVolta('{mapa}')"); j.passo(2.5); j('while(pmEstado.tela){pedraMenuFecha();for(let i=0;i<30;i++)tick(1/60)}'); assert j('acampamento')
with robo.jogo('prisao', semente=5) as j:
    grupo(j, 2, 5); j.passo(1); j('pedraMenuFecha();crtAbre=()=>{X.jorSobe=0;}')
    j('jornada.voltas.prisao=jornada.voltas.esgotos=1;jornada.chamas={prisao:1,esgotos:1};acaSoma=null')
    assert j("typeof entTroca") == 'function', 'Esta página não tem o cenário'
    vai(j, 'deserto'); volta(j, 'deserto'); vai(j, 'floresta'); tela(j, '3d-vindo-do-deserto')
    volta(j, 'floresta'); vai(j, 'esgotos'); tela(j, '3d-esgotos'); volta(j, 'esgotos')
    vai(j, 'floresta'); j('pedraEnter(1)'); j.passo(2.5); assert j('enemies.filter(e=>!e.dead).length') > 0
    tela(j, '3d-luta-ligado'); j.page.keyboard.press('F9'); assert j("localStorage['cripta-cenario-3d']") == 'nao'; j.passo(.3); tela(j, '3d-luta-desligado')
    j.page.keyboard.press('F9'); assert j("localStorage['cripta-cenario-3d']") == 'sim'; j.passo(1)
    assert j('players.map(p=>p.dead)') == [False, False] and not j.erros, j.erros
    for sala in (3, 5): j(f'X.key=true;pedraEnter({sala})'); j.passo(2); tela(j, f'3d-sala-{sala}')
    assert not j.erros, j.erros
print('Cenário OK')
