"""Menu da expedição: escolha, pausa e ajustes com teclado, mouse e manetes simuladas.

    PYTHONUTF8=1 python tests/menu.py
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from prova import jogo

MANETES = """()=>{window.__m=[0,1].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
  navigator.getGamepads=()=>__m;window.__aperta=(i,b,v)=>{__m[i].buttons[b]={pressed:!!v,value:v?1:0};}}"""
A, B, START, CIMA, BAIXO, ESQ, DIR = 0, 1, 9, 12, 13, 14, 15

with jogo(semente=5) as j:
    tecla = j.page.keyboard.press
    def aperta(manete, *botoes):
        for b in botoes:
            for v in (1, 0):
                j.page.evaluate(f'__aperta({manete},{b},{v})'); j.passo(1/60)
    def foco(): return j.page.evaluate('document.activeElement.textContent')
    j.passo(.3)

    # Escolha inicial: Esc não pula, setas trocam a arma, Enter começa.
    j('X.inicio=true;pedraMenuAbre("escolha")'); t = j('S.time'); j.passo(.5)
    assert j('S.time') == t, 'O relógio para com o menu aberto'
    tecla('Escape'); assert j('pmEstado.tela') == 'escolha'
    tecla('ArrowDown'); tecla('ArrowRight'); assert j('players[0].weapon.type') == 'dagger'
    tecla('ArrowUp'); tecla('ArrowRight'); assert j('[players[0].corpo,players[0].maxHp,players[0].hp]') == ['toran', 145, 145], 'Toran entra com a vida dele'
    j.page.evaluate(MANETES); aperta(0, A); aperta(1, A)
    assert j('players.map(p=>p.input)') == ['kb', 0, 1], 'As manetes entram pelo menu'
    aperta(0, BAIXO, DIR, DIR); aperta(1, BAIXO, DIR)
    assert j('players.map(p=>p.weapon.type)') == ['dagger', 'cajado', 'dagger'], 'Cada manete muda só a própria carta'
    aperta(1, B); assert j('players.length') == 2, 'B tira o próprio jogador'
    tecla('Enter'); assert j('S.mode') == 'play' and not j('X.inicio')
    assert j('pedraAjustes.escolhas.map(e=>e&&e.arma)')[:2] == ['dagger', 'cajado'], 'A escolha fica guardada'
    assert j('pedraAjustes.escolhas[0].corpo') == 'toran'

    # Pausa pela manete, navegação, dificuldade e volume.
    aperta(0, START); assert j('pmEstado.tela') == 'pausa' and foco() == 'Continuar'
    aperta(0, DIR); assert foco() == 'Ajustes'
    aperta(0, A); assert j('pmEstado.aba') == 'ajustes'
    j.page.click('#pm [data-v=dificil]'); assert j('pedraAjustes.nivel') == 'dificil'
    j.page.focus('#pm [data-som=musica]'); tecla('ArrowLeft'); assert abs(j('pedraAjustes.musica')-.65) < .001
    tecla('KeyM'); assert j('pedraAjustes.musica') == 0
    tecla('KeyM'); assert abs(j('pedraAjustes.musica')-.65) < .001, 'A música volta no volume escolhido'
    aperta(0, B); assert j('S.mode') == 'play'

    # A arma troca também o painel, e o jogador 1 pode passar para a manete.
    assert j.page.locator('#pedraBar .hj').count() == 2 and j.page.locator('#pedraBar .mana').count() == 1
    j.passo(.1); tecla('Escape'); j.page.click('#pm .vaga.on'); j.page.click('#pm [data-a=controle]')
    assert j('players[0].input') == 1
    j.page.click('#pm nav button'); assert j('pmEstado.tela') == 'pausa'
    tecla('Tab'); assert j('S.mode') == 'play'

    # Recarga individual no canto esquerdo.
    j('players[1].pd.ready[10]=S.time+4;0'); j.passo(.1)
    assert j.page.evaluate("[...document.querySelectorAll('#pedraBar .hj')].map(h=>h.querySelectorAll('.pod.espera').length)") == [0, 1]
print('Menu OK')
