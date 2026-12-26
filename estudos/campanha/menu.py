"""Menu inicial do testar.html: só a campanha, Controles e Sair. Com ?teste, os botões de mapa e de chefe voltam e abrem. PYTHONUTF8=1 python estudos/campanha/menu.py página.html"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]/'tools'))
from prova import vaga
from playwright.sync_api import sync_playwright
alvo = Path(sys.argv[1]).resolve().as_uri(); fotos = Path(__file__).parent/'rascunho'; fotos.mkdir(exist_ok=True)
MAPAS = {'prisao': '', 'esgotos': '&esgotos', 'geleira': '&geleira', 'skarn': '&geleira&skarn', 'deserto': '&deserto', 'sekhet': '&deserto&sekhet', 'floresta': '&floresta', 'sylvara': '&floresta&sylvara'}
with vaga(), sync_playwright() as a:
    b = a.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--ignore-gpu-blocklist']); erros = []
    def abre(q=''):
        p = b.new_context(viewport=dict(width=1280, height=720)).new_page(); p.on('pageerror', lambda e: erros.append(str(e)[:200]))
        p.goto(alvo+q, wait_until='commit'); p.locator('#acampamento').wait_for(timeout=90000); p.wait_for_timeout(500); return p
    vistos = lambda p: [t.split('\n')[0] for t in p.locator('#menu .title-menu button:visible').all_inner_texts()]
    p = abre(); print(vistos(p)); p.screenshot(path=str(fotos/'menu.png')); assert vistos(p) == ['Campanha', 'Controles', 'Sair do jogo'], vistos(p)
    for t in ('ArrowDown', 'ArrowUp'): p.keyboard.press(t)
    p.click('#menu [data-page=controls]'); p.wait_for_timeout(300); p.locator('#menu section:visible [data-page=home]').click(); p.click('#acampamento')
    p.locator('button:visible', has_text='Começar').first.wait_for(timeout=90000); assert p.url.endswith('?sala&expedicao&acampamento'), p.url; p.context.close()
    p = abre('?teste'); print(vistos(p)); assert len(vistos(p)) == 13, vistos(p); p.context.close()
    ids = p and list(MAPAS); p = abre('?teste')
    destinos = p.evaluate("ids=>{const v=[];return ids.map(i=>!!document.getElementById(i).onclick&&!document.getElementById(i).disabled)}", ids); assert all(destinos)
    # Um de verdade, com a volta: a aba continua no modo de teste.
    p.click('#skarn'); p.wait_for_url('**?sala&expedicao&geleira&skarn', wait_until='commit'); p.locator('button:visible', has_text='Começar').first.wait_for(timeout=90000)
    p.goto(alvo, wait_until='commit'); p.locator('#skarn').wait_for(timeout=90000); assert not erros, erros
print('Menu inicial OK')
