"""Luta curta com o cajado contra a primeira onda da Floresta: os cinco poderes e o golpe comum, com os sons que tocaram. PYTHONUTF8=1 python estudos/campanha/cajado.py"""
import sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAIZ/'tools'))
from prova import jogo
with jogo('floresta', RAIZ, 5) as j:
    j.page.mouse.click(640, 360); j.passo(1); j('if(pmEstado.tela)pedraMenuFecha()'); j.passo(1)
    j("""globalThis.toques={};pedraSom=(o=>(n,...a)=>{toques[n]=(toques[n]||0)+1;return o(n,...a)})(pedraSom);
      readInput=(o=>pl=>{const r=o(pl),e=enemies.filter(e=>!e.dead).sort((a,b)=>a.pos.distanceTo(pl.pos)-b.pos.distanceTo(pl.pos))[0];if(e)pl.aim.copy(e.pos);return r;})(readInput);
      pedraVez(players[0],()=>equipWeapon(players[0],players[0].weapons.find(w=>w.type==='cajado')));X.jorSobe=0;""")
    for i in range(5):
        if j('enemies.filter(e=>!e.dead).length') < 2: j('X.cleared.delete(1);pedraEnter(1,true)'); j.passo(2.5)
        j('for(const e of enemies){e.maxHp=e.hp=9999}players[0].invuln=9999;players[0].hp=players[0].maxHp;toques={}')
        g = j("pedraTypes.indexOf('cajado')"); j(f'{{const p=players[0];p.pd.page[{g}]={i};p.pd.ready.fill(0);X.ready.fill(0);X.lock=0;p.mana=100;p.obra=null;pedraVez(p,()=>pedraCast(p,"q"));}}')
        j.passo(1.5)
        if i == 2: (Path(__file__).parent/'rascunho').mkdir(exist_ok=True); j.foto(str(Path(__file__).parent/'rascunho'/'meteoro.jpg'), interface=True)
        j.passo(3); d = j('enemies.reduce((t,e)=>t+Math.max(0,9999-e.hp),0)'); t = j('toques'); print(j(f'pedraNames[{g*5+i}]'), round(d), t, flush=True)
        assert d > 0
        if 'Meteoro' in j(f'pedraNames[{g*5+i}]'): assert t.get('meteoro-impacto'), 'O impacto não tocou'
    j('toques={};pedraVez(players[0],()=>pedraCast(players[0],"basic"))'); j.passo(1); print('golpe', j('toques'))
    assert not j.erros, j.erros
print('Cajado OK')
