"""jogo() do tools/prova.py apontado para a página da prova. itens='antes' ou 'sem=nevoa,pano' desliga o acabamento."""
from pathlib import Path
import os, sys
RAIZ = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(RAIZ/'estudos/mapa-continuo'), str(RAIZ/'tests')]
import abre as _a
def jogo(**op): return _a.jogo('skarn', os.getenv('PROVA', 'estudos/skarn-prova/skarn.html'), **op)
