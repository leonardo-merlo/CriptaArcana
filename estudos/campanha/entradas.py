"""Quem entra e como, no acampamento da campanha: teclado, segundo jogador no teclado e até quatro manetes. LIGADA=<testar.html> python estudos/campanha/entradas.py"""
from campanha import robo
CTRL = """window.__m=[0,1,2,3].map(i=>({index:i,id:'manete',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;"""
with robo.jogo('prisao') as j:
    def aperta(m, b):
        for v in ('true', 'false'): j(f'__m[{m}].buttons[{b}]={{pressed:{v},value:{v}?1:0}};tick(1/60)')
    def quem(): return j('players.map(p=>p.input)')
    j(CTRL); j('pedraMenuAbre("escolha")'); j.passo(.1)
    # Quatro controles: o jogador 1 sai do teclado pelo botão "Usar manete" e os outros três entram com A.
    j("document.querySelector('#pm [data-a=controle]').click()"); assert quem() == [0], quem()
    for m in (1, 2, 3): aperta(m, 0)
    assert quem() == [0, 1, 2, 3], quem()
    corpo = j('players[2].corpo||""'); aperta(2, 15); assert j('players[2].corpo||""') != corpo, 'Cada um escolhe o próprio personagem'
    print('quatro controles OK', j("[...document.querySelectorAll('#pm .q')].map(e=>e.textContent)"))
    # A tela foi aberta no meio da partida, então o A volta para a pausa e daí para o jogo.
    aperta(0, 0); assert j('pmEstado.tela') == 'pausa'; j('pedraMenuFecha();jornada.abriu=1'); j.passo(.5)
    # Os quatro andam sozinhos.
    for m in range(4):
        a = j(f'players[{m}].pos.x'); j(f'__m[{m}].axes[0]=1'); j.passo(.3); j(f'__m[{m}].axes[0]=0'); assert abs(j(f'players[{m}].pos.x')-a) > .5, f'controle {m} não anda'
    # Sair: tira três e põe teclado + setas + dois controles.
    j('while(players.length>1)pedraSai(players.at(-1));players[0].input="kb"')
    j.page.keyboard.press('.'); j.passo(.1); aperta(0, 0); aperta(3, 0)
    assert quem() == ['kb', 'kb2', 0, 3], quem()
    print('teclado, setas e dois controles OK')
    for tecla, i in (('d', 0), ('ArrowRight', 1)):
        a = j(f'players[{i}].pos.x'); j.page.keyboard.down(tecla); j.passo(.3); j.page.keyboard.up(tecla); assert j(f'players[{i}].pos.x')-a > .5, tecla
    aperta(1, 0); assert len(quem()) == 4, 'O quinto não entra'
    # Um controle que desliga e volta com outro número continua com o mesmo jogador.
    j('__m[3].connected=false;navigator.getGamepads=()=>[__m[0]];tick(1/60)'); j('__m[2].index=2;navigator.getGamepads=()=>[__m[0],null,__m[2]];tick(1/60)'); aperta(2, 0)
    assert quem() == ['kb', 'kb2', 0, 2], quem()
    print('controle que cai e volta OK'); assert not j.erros
