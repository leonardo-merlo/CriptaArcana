"""Abre uma página da Floresta com o tools/prova.py, já dentro do mapa. pagina: caminho a partir da raiz do projeto."""
from pathlib import Path
import os, re, sys
RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ/'tools'))
import prova
_t = Path(prova.__file__).read_text(encoding='utf8')
_t, _n = re.subn(r"\('testar\.html' if modo in \([^)]*\) else os\.getenv\('PAGINA', 'index\.html'\)\)", "os.getenv('PAGINA')", _t)
_t, _m = re.subn(r"\.get\(modo, ''\)", ".get(modo, '?sala&expedicao&'+modo)", _t)
assert _n == 1 and _m == 1, 'prova.py mudou'
exec(compile(_t, prova.__file__, 'exec'), prova.__dict__)
ANTES, DEPOIS = 'estudos/floresta/floresta.html', os.getenv('DEPOIS', 'estudos/entorno-3d/floresta-nova.html')
def jogo(pagina, **op):
    os.environ['PAGINA'] = pagina
    return prova.jogo('floresta', **{'semente': 3, 'tamanho': (1920, 1080), **op})
def vai(j, sala, x=None, z=None, luta=False):
    """Leva o grupo à sala, ou a um ponto do caminho dela, com as passagens abertas."""
    j(f"X.cleared=new Set({'[]' if luta else '[0,1,2,3,4]'});X.key=true;if({sala}===5)X.coracao={{}};pedraEnter({sala},true);X.wait=99;document.querySelector('#banner')?.classList.remove('go')")
    j.passo(1.2)
    if x is not None:
        j(f"{{const q=players[0];q.pos.set({x},0,{z});q.alt=chaoY({x},{z});q.bom=null;snapCam();}}"); j.passo(.7)
def grupo(j, n):
    """Entram mais jogadores, por manetes de mentira."""
    j.page.evaluate("()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;}")
    for i in range(n-1):
        for v in (1, 0): j.page.evaluate(f'()=>{{__m[{i}].buttons[0]={{pressed:!!{v},value:{v}}}}}'); j.passo(1/60)
    assert j('players.length') == n
