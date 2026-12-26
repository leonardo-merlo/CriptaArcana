"""Salvar e retomar a expedição, sem tocar no progresso da campanha.

    PYTHONUTF8=1 python tests/retomada.py
"""
from pathlib import Path
import json, os, sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

# O testar.html guarda em chave própria.
CHAVE = 'cripta-arcana-expedicao'+('-teste' if os.getenv('PAGINA') == 'testar.html' else '')
CAMPANHA = '{"crystals":77,"chap":3}'
VENCE = """globalThis.vence=(n=60)=>{for(let k=0;k<n;k++){for(const e of enemies.slice())if(!e.dead)killEnemy(e);for(let i=0;i<20;i++)tick(.05);}};
// Com níveis, a tela de cartas abre sozinha. Aqui a escolha fica para depois.
if(typeof crtAbre==='function')crtAbre=()=>{X.jorSobe=0;};
globalThis.faz=k=>{const a=pedraActions().find(a=>a.key===k);if(!a)throw Error('Sem ação '+k);a.run();};"""
RETRATO = """JSON.stringify({sala:X.room,semente:X.semente,ondas:X.ondas,ouro:S.gold,abates:S.kills,salas:S.rooms,limpas:[...X.cleared].sort(),vistas:[...X.seen].sort(),rel:[...X.relics].sort(),
  feitos:[...X.feitos].sort(),selos:[...X.selos],tempera:X.tempera,frascos:X.frascos,baus:X.baus,vida:X.vida,key:!!X.key,saved:!!X.saved,refused:!!X.refused,rest:!!X.rest,
  p:[players[0].corpo||'',players[0].weapon.type,players[0].maxHp,players[0].hp,players[0].pd.page,players[0].pd.tempera||{}]})"""

with jogo() as j:
    pagina = j.page
    def le(chave=CHAVE): return pagina.evaluate('k=>localStorage.getItem(k)', chave)
    def recarrega():
        pagina.reload(wait_until='commit'); pagina.wait_for_function('window.__pronto===true', timeout=90000); j(VENCE)
    pagina.evaluate("v=>localStorage.setItem('cripta-arcana-v2',v)", CAMPANHA)
    j(VENCE)
    assert le(), 'Entrar na primeira sala já salva'

    # Partida com um pouco de tudo, guardada com a sala calma.
    j("players[0].invuln=9999;vence();pedraTrocaCorpo(players[0],'toran');pedraArma(players[0],1);pedraViraPagina(players[0]);pedraEnter(1);vence();pedraEnter(2);vence();faz('T');vence();"
      "X.selos.add(0).add(2);S.gold=200;pedraEnter(4);vence();faz('T');players[0].maxHp+=20;X.vida+=20;players[0].hp=77;for(let i=0;i<30;i++)tick(.05);")
    antes = j(RETRATO)
    recarrega()
    assert j(RETRATO) == antes, f'A partida volta igual\n{antes}\n{j(RETRATO)}'
    assert not j('enemies.length') and j('portasLivres() && portasDaSala().length>0'), 'Volta com o caminho aberto'

    # No meio da luta: volta à entrada da mesma sala, com as mesmas ondas e a vida com que entrou.
    j("players[0].hp=60;pedraEnter(3);for(let i=0;i<60;i++)tick(.05);players[0].hp=20;players[0].invuln=9999;for(let i=0;i<60;i++)tick(.05);")
    assert j('!players[0].dead&&enemies.length>0')
    ondas = j('JSON.stringify(X.ondas)')
    recarrega()
    v = j('[X.room,X.wave,players[0].hp]'); assert v[0] == 3 and v[1] < 2 and v[2] == 60 and j('JSON.stringify(X.ondas)') == ondas, v

    # A ronda da Galeria não some para quem sai durante ela.
    j("players[0].invuln=9999;vence();for(let i=0;i<260&&!X.cleared.has(3);i++){for(const s of X.ev?.selos||[]){players[0].pos.set(s.x-Math.sign(s.x)*1.9,0,s.z);for(let k=0;k<50;k++)tick(.05);}vence(2);}pedraEnter(1);for(let i=0;i<40;i++)tick(.05);")
    assert j("!!X.luta&&X.feitos.has('ronda')")
    recarrega(); j('for(let i=0;i<10;i++)tick(.05);')
    assert j("X.room===1&&!!X.luta"), 'A ronda recomeça'

    # Quem estava no grupo recupera o que tinha ao entrar de novo.
    j("players[0].invuln=9999;vence();{const q=pedraEntra(0);q.invuln=9999;pedraArma(q,2);q.pd.tempera={cajado:1};q.hp=33;}for(let i=0;i<30;i++)tick(.05);")
    recarrega()
    assert j('players.length') == 1 and j('!!X.grupo[1]')
    j('for(let i=0;i<30;i++)tick(.05);')
    j('{const q=pedraEntra(0);pedraRelembra(q);}')
    assert j('[players[1].weapon.type,players[1].hp,players[1].pd.tempera.cajado]') == ['cajado', 33, 1], 'O segundo jogador volta'

    # Partida estragada ou de outra versão: começa do zero e guarda uma cópia.
    for ruim in ('{quebrado', '{"v":99,"sala":3}'):
        pagina.evaluate('([k,v])=>localStorage.setItem(k,v)', [CHAVE, ruim]); recarrega()
        assert j('X.room') == 0 and le(CHAVE+'-copia') == ruim

    # Cair vale já na queda, antes da tela final: apaga a partida ou, com níveis, volta ao começo do mapa. Escapar apaga.
    niveis = j("typeof jorLigada==='function'&&jorLigada()")
    j("pedraVez(players[0],()=>{players[0].invuln=0;hurtPlayer(9999,null)});tick(.05)")
    guardada = json.loads(le() or 'null')
    assert ([guardada['sala'], guardada['cleared']] == [0, []] if niveis else guardada is None) and j('S.mode') == 'play', 'Recarregar não desfaz a derrota'
    recarrega(); assert j('X.room') == 0 and le()
    j('endGame(true)'); assert le() is None
    assert le('cripta-arcana-v2') == CAMPANHA, 'O progresso da campanha não muda'

    # Nada vencido ainda: abre como partida nova, sem perguntar.
    recarrega(); assert le() and j('X.cleared.size') == 0 and j('X.retoma') is None

    # Na abertura: Continuar vem primeiro, e começar outra pede dois toques.
    recarrega(); j("players[0].invuln=9999;vence();pedraEnter(1);X.inicio=true;X.retoma=pedraLeSalvo();S.mode='play';pedraMenuAbre('escolha')")
    botoes = lambda: pagina.locator('#pm nav button').all_inner_texts()
    assert len(botoes()) == 2 and pagina.evaluate('document.activeElement.textContent') == 'Continuar · Galeria, 1 sala vencida', botoes()
    pagina.click('#pm [data-a=nova]'); assert j('pmEstado.tela') == 'escolha' and 'Confirmar' in botoes()[0]
    pagina.click('#pm [data-c="1"][data-d="1"]'); assert 'Confirmar' not in botoes()[0], 'Mexer em outra coisa desiste'
    pagina.click('#pm [data-a=nova]'); pagina.click('#pm [data-a=nova]')
    assert j('[S.mode,X.room,X.retoma]') == ['play', 0, None]

# Menu inicial: leva à prisão, mostra onde ela parou e recebe quem volta. A campanha segue logo abaixo.
with jogo('') as j:
    pagina = j.page
    espera = lambda: pagina.wait_for_function('window.__pronto===true', timeout=90000)
    textos = lambda: pagina.locator('#menu .title-menu button').all_inner_texts()
    texto = lambda b: pagina.inner_text('#'+b)
    assert 'Expedição' in texto('prisao') and texto('esgotos').startswith('Esgotos') and 'Jogar campanha' in textos(), textos()
    assert pagina.evaluate("localStorage.getItem('%s')" % CHAVE) is None, 'O menu não cria partida'
    pagina.click('#prisao'); pagina.wait_for_url('**/*.html?sala&expedicao', wait_until='commit'); espera()
    j("players[0].invuln=9999;X.cleared.add(0);pedraEnter(1);pedraMenuAbre()")
    pagina.click('#pm [data-a=sai]'); pagina.wait_for_url(lambda u: 'sala' not in u, wait_until='commit'); espera()
    assert 'Continuar em Galeria · 1 sala vencida' in texto('prisao'), textos()
    pagina.click('#prisao'); pagina.wait_for_url('**/*.html?sala&expedicao', wait_until='commit'); espera()
    assert j('X.room') == 1, 'Volta para a sala guardada'
print('Retomada OK')
