"""Esgotos: maré, água, marcas por dificuldade, quatro jogadores, derrota, recomeço e vitória.

    PYTHONUTF8=1 python tests/esgotos-fluxo.py
"""
from pathlib import Path
import os, sys, time
sys.path[:0] = [str(Path(__file__).resolve().parents[1]/'tools')]
from prova import jogo

MANETES = """()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
  navigator.getGamepads=()=>__m;window.__aperta=(i,b,v)=>{__m[i].buttons[b]={pressed:!!v,value:v?1:0};}}"""
LIMPA = "for(const e of enemies){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();}enemies.length=0;"

MODO = os.environ.get('ESGOTOS_MODO', 'esgotos')
CANAL = (7.3, 2) if MODO in ('cisterna', 'rato', 'afogado', 'escafandro') else (6, 3.7)
with jogo(MODO, semente=3) as j:
    j.page.evaluate(MANETES)
    j("players[0].invuln=9999")
    # Canais atrasam, a esquiva não.
    def anda(x, z):
        return j(f"(()=>{{const p=players[0];p.pos.set({x},0,{z});tick(1/60);tick(1/60);return p.speedMul}})()")
    assert anda(0, 6.5) == 1 and anda(*CANAL) == .62, 'O canal atrasa e o seco não'
    if MODO in ('cisterna', 'rato', 'afogado', 'escafandro'):
        j("esgMare.fase='cheia';esgMare.t=20;esgMare.nivel=1")
        assert anda(0, .5) == 1 and anda(9.3, -5.6) == 1 and anda(0, 7) == .84, 'As duas ilhas ficam secas na maré alta'
        j("esgMare.fase='baixa';esgMare.t=1;esgMare.nivel=0")
    # Um ciclo inteiro da maré.
    fases = j("(()=>{const v=new Set();for(let i=0;i<30*60;i++){players[0].invuln=9999;tick(1/60);v.add(esgMare.fase)}return [...v]})()")
    assert set(fases) == {'baixa', 'aviso', 'cheia'}, fases
    # A marca no chão existe só no Fácil.
    marcas = {}
    for nivel in ('facil', 'normal', 'dificil'):
        j(f"pedraAjustes.nivel='{nivel}';{LIMPA}X.wave=1;X.wait=99;players[0].pos.set(0,0,3);nasce('vexa',0,0);"
          "P=players[0];GIGANTE_GOLPES['vx-patada'](alvo,{dist:3,ux:0,uz:1});tick(1/60)")
        marcas[nivel] = j('!!alvo.acao?.mat')
    assert marcas == {'facil': True, 'normal': False, 'dificil': False}, marcas
    j("pedraAjustes.nivel='normal'")
    # A resposta a quem fica nas costas.
    nomes = j(LIMPA + "nasce('vexa',0,0);alvo.atk=99;alvo.mesh.rotation.y=0;(()=>{const v=new Set();for(let i=0;i<8*60;i++){const e=alvo,p=players[0];p.invuln=9999;"
              "p.pos.set(e.pos.x-Math.sin(e.mesh.rotation.y)*2.6,0,e.pos.z-Math.cos(e.mesh.rotation.y)*2.6);tick(1/60);if(e.acao)v.add(e.acao.nome)}return [...v]})()")
    assert 'vx-rabada' in nomes, f'A cauda responde a quem fica atrás: {nomes}'
    # Quatro jogadores e queda do grupo.
    for i in range(3):
        for v in (1, 0):
            j.page.evaluate(f'__aperta({i},0,{v})'); j.passo(1/60)
    assert j('players.length') == 4
    j('players.forEach(p=>p.invuln=9999)'); j.passo(4)
    j('for(const p of players)pedraVez(p,()=>{p.invuln=0;p.dash=null;hurtPlayer(9999,null)})'); j.passo(2.2)
    assert j('S.mode') == 'end', 'A derrota vem quando todos caem'
    print('derrota:', j("document.querySelector('#endP').textContent"))
    # Recomeçar recarrega a página, como na expedição.
    with j.page.expect_navigation(wait_until='commit', timeout=60000):
        j.page.evaluate("setTimeout(()=>document.querySelector('#again').click(),50)")
    j.page.wait_for_function('window.__pronto===true', timeout=90000); j.passo(.5)
    assert 'esgotos' in j.page.url
    assert j('S.mode') == 'play' and j('esgMare.fase') == 'baixa' and not j('X.boss'), 'O recomeço volta ao início'
    # Todas as levas até a vitória.
    vistos = j("(()=>{const v={};for(let i=0;i<150*60&&!X.cleared.has(0);i++){for(const p of players)p.invuln=9999;tick(1/60);"
               "for(const e of enemies)if(!e.dead&&e.spawnT<=0){v[e.type]=v[e.type]||new Set();v[e.type].add(e);if(i%120===0){P=players[0];e.inv=0;hurtEnemy(e,e.maxHp*.3)}}}"
               "return Object.fromEntries(Object.entries(v).map(([k,s])=>[k,s.size]))})()")
    assert j('X.cleared.has(0)') and vistos.get('vexa') == 1, vistos
    j.passo(3); print('levas:', vistos)
    j.page.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}))"); j.passo(.5)
    assert j('S.mode') == 'end'
    print('vitória:', j("document.querySelector('#endP').textContent"), '|', j("document.querySelector('#endS').textContent"))
print('Esgotos OK')
