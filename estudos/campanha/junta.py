"""Fechar a página dentro da arena e reabrir, e o progresso de uma versão guardada continuar em outra, pelo arquivo, como o Léo abre.
    PYTHONUTF8=1 python estudos/campanha/junta.py antiga.html nova.html"""
import sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]/'tools'))
from prova import vaga
from playwright.sync_api import sync_playwright
velha, nova = [Path(p).resolve().as_uri() for p in sys.argv[1:3]]
with vaga(), tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as perfil, sync_playwright() as a:
    def navegador(): return a.chromium.launch_persistent_context(perfil, channel='chrome', headless=True, viewport=dict(width=1280, height=720), args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
    def botao(p, nome): x = p.locator('button:visible, a:visible', has_text=nome).first; x.wait_for(timeout=90000); return x
    def painel(p): return p.locator('#pedraMap').inner_text().replace('\n', ' | ')
    def espera(p, texto): p.locator('#pedraMap', has_text=texto).wait_for(timeout=30000)
    b = navegador(); p = b.pages[0]; erros = []; p.on('pageerror', lambda e: erros.append(str(e)[:200]))
    p.goto(velha, wait_until='commit'); botao(p, 'Campanha').click(); botao(p, 'Começar').wait_for(timeout=90000); p.wait_for_timeout(1500); botao(p, 'Começar').click()
    p.get_by_text('A última fogueira').wait_for(timeout=20000); p.wait_for_timeout(500); botao(p, 'Começar').click(); p.wait_for_timeout(1500)
    # Progresso como o de quem venceu a Prisão, gravado pela própria versão antiga.
    p.evaluate("(()=>{const k=Object.keys(localStorage).find(k=>k.endsWith('jornada-teste')),j=JSON.parse(localStorage[k]);j.xp=300;j.voltas={prisao:1};j.chamas={prisao:1};localStorage[k]=JSON.stringify(j);})()")
    p.reload(wait_until='commit'); p.wait_for_function("!!document.querySelector('#pedraMap')", timeout=90000); p.wait_for_timeout(4000); antes = painel(p); b.close()
    # Navegador fechado e aberto de novo, na versão nova.
    b = navegador(); p = b.pages[0]; p.on('pageerror', lambda e: erros.append(str(e)[:200])); p.goto(nova, wait_until='commit'); botao(p, 'Campanha').click(); p.wait_for_timeout(12000)
    if p.locator('#pm nav .ouro').is_visible(): p.locator('#pm nav .ouro').click(); p.wait_for_timeout(1000)
    depois = painel(p); print('antiga:', antes); print('nova:  ', depois); chamas = p.locator('.aca-chamas .acesa').count(); print('chamas', chamas)
    nivel = lambda t: [x for x in t.upper().split(' | ') if 'NÍVEL' in x]
    antes = antes.replace('Ouro', ' | Ouro').replace('Nível', ' | Nível').replace('Há cartas', ' | Há cartas')
    assert chamas == 1 and nivel(antes) and nivel(antes) == nivel(depois), (antes, depois)
    # Anda com o teclado até a porta da arena, fecha lá dentro e volta.
    p.evaluate('(()=>{const g=__game.players[0];g.pos.set(8.2,0,-4.2)})()')
    for _ in range(40):
        q = p.evaluate("(()=>{const g=__game.players[0].pos;return [g.x,g.z]})()")
        if 'ARENA' in painel(p).upper(): break
        p.keyboard.down('KeyW'); p.wait_for_timeout(250); p.keyboard.up('KeyW')
    print('na arena:', painel(p), q); assert 'ARENA DE TREINO' in painel(p).upper()
    # Dois lutando de verdade, com o laço da tela.
    p.keyboard.press('Period'); p.wait_for_timeout(4500); p.mouse.move(640, 300); p.mouse.down(); p.keyboard.down('Period')
    v = p.evaluate("new Promise(f=>{const v=[];let a=0;const p=t=>{if(a)v.push(t-a);a=t;v.length<400?requestAnimationFrame(p):f(v)};requestAnimationFrame(p)})")
    p.mouse.up(); p.keyboard.up('Period'); v.sort(); print('arena com dois:', round(len(v)*1000/sum(v)), 'quadros por segundo, 95% dos quadros até', round(v[int(len(v)*.95)]), 'ms'); p.screenshot(path=str(Path(__file__).parent/'rascunho'/'arena-dois.png'))
    b.close(); b = navegador(); p = b.pages[0]; p.on('pageerror', lambda e: erros.append(str(e)[:200])); p.goto(nova, wait_until='commit'); botao(p, 'Campanha').click(); p.wait_for_timeout(12000)
    fim = painel(p); print('reaberta:', fim); assert 'ACAMPAMENTO' in fim.upper() and p.locator('.aca-chamas .acesa').count() == 1 and not erros, erros
    b.close()
print('Junta OK')
