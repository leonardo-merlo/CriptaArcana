"""Expedição com quatro jogadores: três manetes simuladas entram, trocam de arma, lançam poderes, socorrem e perdem juntas.

    PYTHONUTF8=1 python tests/grupo.py
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

MANETES = """()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
  navigator.getGamepads=()=>__m;window.__aperta=(i,b,v)=>{__m[i].buttons[b]={pressed:!!v,value:v?1:0};}}"""

with jogo(semente=3, saidas=True) as j:
    j.page.evaluate(MANETES)
    def aperta(manete, botao):
        for v in (1, 0):
            j.page.evaluate(f'__aperta({manete},{botao},{v})'); j.passo(1/60)
    j.limpar(1)
    for i in range(3): aperta(i, 0)
    assert j('players.map(p=>p.input)') == ['kb', 0, 1, 2], 'Cada manete entra uma vez'
    aperta(1, 15); aperta(1, 15); aperta(0, 15); aperta(0, 12)
    assert j('players.map(p=>p.weapon.type)') == ['sword', 'dagger', 'cajado', 'sword'], 'A troca de arma é de quem apertou'
    assert j('players.map(p=>p.pd.page.join(""))') == ['0000000', '0100000', '0000000', '0000000'], 'A página de poderes é de quem apertou'
    j("nasce('osso',-3,-2);nasce('pr_guarda',3,-3);players.forEach(p=>p.invuln=99)")
    aperta(1, 2); aperta(2, 2); j.passo(.6)
    recarga = j('players.map(p=>p.pd.ready.filter(v=>v>S.time).length)')
    assert recarga == [0, 0, 1, 1], f'A recarga é de quem lançou: {recarga}'
    j("for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;players.forEach((p,i)=>{p.pos.set([-3,3,3,0][i],0,[0,0,3,5][i]);p.dash=null;});"
      "globalThis.derruba=p=>pedraVez(p,()=>{p.invuln=0;p.dash=null;hurtPlayer(9999,null)});derruba(players[0])")
    j.passo(1)
    assert j('players[0].dead') and j('S.mode') == 'play', 'A partida segue com alguém de pé'
    j('players[1].pos.set(-3,0,1)'); j.passo(2.8)
    assert not j('players[0].dead'), 'O socorro levanta quem caiu'
    escolha = j('pedraActions().length')
    aperta(0, 13); aperta(0, 3)
    assert escolha > 1 and j('X.room') != 1, 'A manete escolhe o caminho'
    j('for(const p of players)derruba(p)'); j.passo(2.2)
    assert j('S.mode') == 'end', 'A derrota vem quando todos caem'

# A ronda e a batida fecham as saídas na volta. Vencida a luta, a manete volta a escolher o caminho e a aceitar as opções.
VENCE = "for(let k=0;k<60&&!pedraActions().some(a=>a.key==='F');k++){for(const e of enemies.slice())if(!e.dead)killEnemy(e);for(let i=0;i<20;i++)tick(.05);}"
with jogo(semente=3, saidas=True) as j:
    j.page.evaluate(MANETES)
    def aperta(manete, botao):
        for v in (1, 0):
            j.page.evaluate(f'__aperta({manete},{botao},{v})'); j.passo(1/60)
    j.limpar(1); aperta(0, 0)
    for sala, evento in ((1, 'ronda'), (6, 'batida')):
        j(f"X.feitos.delete('{evento}');X.ready.fill(0);X.lock=0;X.relics.add(2);players.forEach(p=>p.invuln=9999);pedraEnter({sala});for(let i=0;i<60;i++)tick(.05);")
        presa = j("[X.feitos.has('%s'),enemies.length]" % evento)
        aperta(0, 3)
        assert presa[0] and presa[1] and j('X.room') == sala, f'{evento}: a saída fecha durante a luta {presa}'
        j(VENCE)
        opcoes = j('pedraActions().map(a=>a.key)')
        assert 'F' in opcoes, f'{evento}: a saída abre depois da luta {opcoes}'
        for _ in range(len(opcoes)):
            if j("pedraActions()[Math.min(X.escolha||0,pedraActions().length-1)].key") == 'F': break
            aperta(0, 13)
        aperta(0, 3); j.passo(.2)
        assert j('X.room') != sala, f'{evento}: a manete sai da sala'
print('Grupo OK')
