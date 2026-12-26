"""Entrada direta para o Skarn, o Sekhet ou a Sylvara: botão, o que o grupo leva, vitória com som e partida guardada intacta.

    PYTHONUTF8=1 python tests/skarn.py [jogadores] [skarn|sekhet|sylvara]     NIVEL=dificil escolhe a dificuldade
"""
from pathlib import Path
import json, os, sys
sys.path[:0] = [str(Path(__file__).resolve().parents[1]/'tools'), str(Path(__file__).resolve().parent)]
from prova import jogo
import jornada

GUARDADA = '{"v":1,"prova":"nao mexer"}'
n = int(sys.argv[1]) if len(sys.argv) > 1 else 1
chefe = sys.argv[2] if len(sys.argv) > 2 else 'skarn'
with jogo(chefe, semente=200+n) as j:
    avisos = []; j.page.on('console', lambda m: avisos.append(m.text) if 'Som ' in m.text else None)
    j.page.evaluate("v=>{localStorage.setItem('cripta-arcana-expedicao-teste',v);localStorage.setItem('cripta-arcana-v2',v)}", GUARDADA)
    j.page.mouse.click(640, 360); j(jornada.PREPARA); j(f"pedraAjustes.nivel='{os.getenv('NIVEL', 'normal')}'")
    j("window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;tick(1/60);")
    j(f"for(let i=0;i<{n-1};i++)pedraEntra(i);const corpos=['','grum','lira','kael'];for(const p of players){{pedraTrocaCorpo(p,corpos[p.slot]);pedraArma(p,[0,3,2,5][p.slot]);}}")
    j({'skarn': 'gelLutaSkarn()', 'sekhet': 'desLutaSekhet()', 'sylvara': 'flrLutaSylvara()'}[chefe])
    print('leva', j('[X.room,players.length,players.map(p=>[p.weapon.type,p.hp,p.maxHp]),[...X.relics]]'))
    for _ in range(20):
        v = j(f'joga(20,{n})')
        if v.get('travou') or v['modo'] != 'play' or j('X.cleared.has(5)'): break
    fase = j('[X.boss?.type,X.boss?.phase,X.boss?.dead]'); print(n, 'jogador(es)', json.dumps(v, ensure_ascii=False), fase)
    assert fase == [{'skarn': 'skarn', 'sekhet': 'farao', 'sylvara': 'driade'}[chefe], 2, True], 'O chefe precisa cair depois da segunda fase'
    if v['modo'] == 'play': v = j(f'joga(30,{n})')
    assert v['modo'] == 'end', 'A saída encerra a partida'
    print(j.page.inner_text('#end')[:300].replace('\n', ' '))
    assert j.page.evaluate("[localStorage.getItem('cripta-arcana-expedicao-teste'),localStorage.getItem('cripta-arcana-v2')]") == [GUARDADA]*2, 'A partida guardada não muda'
    assert not avisos and j("pedraRig?.ctx.state==='running'"), avisos[:3]
print(chefe, 'OK')
