# Abre o acampamento montado e fotografa. O jogo montado fica na pasta dada por PASTA.
import os, sys, re
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1]/'tools'))
import prova
from contextlib import contextmanager

@contextmanager
def acampamento(extra='&prova', semente=7, tamanho=(1280, 720)):
    # prova.jogo escolhe o endereço pelo modo. Aqui o modo é a expedição, com o acampamento somado no endereço.
    ida = prova.sync_playwright
    class Pagina:
        pass
    from playwright.sync_api import Page
    antes = Page.goto
    def vai(self, url, **k):
        return antes(self, url + ('&acampamento' + extra if url.endswith('?sala&expedicao') else ''), **k)
    Page.goto = vai
    os.environ['PAGINA'] = 'testar.html'
    try:
        with prova.jogo('expedicao', os.environ['PASTA'], semente, tamanho) as j:
            yield j
    finally:
        Page.goto = antes
