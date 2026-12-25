"""Usa o tools/prova.py com as cópias do mapa contínuo: jogo('deserto') abre deserto.html direto no endereço do mapa."""
from pathlib import Path
import os, re, sys
RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ/'tools'))
import prova
_t = Path(prova.__file__).read_text(encoding='utf8')
_t, _n = re.subn(r"\('testar\.html' if modo in \([^)]*\) else os\.getenv\('PAGINA', 'index\.html'\)\)", "os.getenv('PAGINA', 'index.html')", _t)
assert _n == 1, 'prova.py mudou'
exec(compile(_t, prova.__file__, 'exec'), prova.__dict__)
def jogo(mapa='deserto', pagina=None, **op):
    os.environ['PAGINA'] = pagina or os.getenv('LIGADA') or f"estudos/mapa-continuo/{'rascunho/' if os.getenv('RASCUNHO') else ''}{mapa}.html"
    return prova.jogo('expedicao' if mapa == 'prisao' else mapa, **op)
# Na Prisão, PLANTA=0 a 3 escolhe a planta. São sementes que caem em cada uma.
def planta(j):
    k = os.getenv('PLANTA')
    if k: j(f"X.semente={[6, 4, 2, 1][int(k)]};pedraEnter(0);if(pedraPlantas.indexOf(pedraPlanta())!=={k})throw Error('planta')")
