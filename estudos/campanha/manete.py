"""Só com manetes, pelo arquivo, como o Léo abre: "Só manetes" na Escolha, LB gira os poderes, LT defende, direcional por eixo e progresso guardado.
    PYTHONUTF8=1 python estudos/campanha/manete.py página.html"""
import sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]/'tools'))
from prova import vaga
from playwright.sync_api import sync_playwright
alvo = Path(sys.argv[1]).resolve().as_uri(); fotos = Path(__file__).parent/'rascunho'; fotos.mkdir(exist_ok=True)
# A manete 1 é a padrão. A 2 manda o direcional pelo eixo 9.
MANETES = """window.__m=[0,1].map(i=>({index:i,id:'manete',connected:true,mapping:i?'':'standard',axes:i?[0,0,0,0,0,0,0,0,0,9/7]:[0,0,0,0],buttons:Array.from({length:i?12:17},()=>({pressed:false,value:0}))}));window.__some=true;navigator.getGamepads=()=>window.__some?[]:__m;"""
with vaga(), tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as perfil, sync_playwright() as a:
    b = a.chromium.launch_persistent_context(perfil, channel='chrome', headless=True, viewport=dict(width=1280, height=720), args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
    p = b.pages[0]; erros = []; p.on('pageerror', lambda e: erros.append(str(e)[:200])); p.add_init_script(MANETES)
    botao = lambda nome: p.locator('#pm button:visible', has_text=nome).first
    def segura(i, n, v): p.evaluate('([i,n,v])=>{__m[i].buttons[n]={pressed:v,value:+v}}', [i, n, v]); p.wait_for_timeout(250)
    def aperta(i, n): segura(i, n, True); segura(i, n, False)
    entradas = lambda: p.evaluate('__game.players.map(p=>p.input)')
    poderes = lambda i: p.locator('#pedraBar .hj').nth(i).locator('.pod').evaluate_all('l=>l.map(x=>x.title)')
    escudo = lambda i: p.evaluate('i=>!!__game.players[i].shielding', i)
    p.goto(alvo, wait_until='commit'); p.locator('#acampamento').click(timeout=90000); botao('Começar').wait_for(timeout=90000); p.wait_for_timeout(1500)
    aviso = p.locator('#pm .sem-manete'); assert aviso.is_visible() and not botao('Usar manete').count(); p.screenshot(path=str(fotos/'sem-manete.png'))
    p.evaluate('__some=false'); aperta(0, 4); assert entradas() == ['kb'] and not aviso.count(), 'L1 não pode entrar como jogador 2'
    print('no começo:', entradas(), botao('Usar manete').count()); assert botao('Usar manete').is_visible(); p.screenshot(path=str(fotos/'usar-manete.png'))
    botao('Usar manete').click(); p.wait_for_timeout(300); assert entradas() == [0], 'sozinho com a manete'; botao('Usar teclado').click(); p.wait_for_timeout(300)
    aperta(0, 0); aperta(1, 0); print('as duas entraram:', entradas()); assert entradas() == ['kb', 0, 1]
    p.screenshot(path=str(fotos/'so-manetes.png')); botao('Só manetes').click(); p.wait_for_timeout(300); print('só manetes:', entradas()); assert entradas() == [0, 1]
    assert botao('Usar teclado').is_visible(); p.screenshot(path=str(fotos/'so-manetes-depois.png'))
    aperta(0, 0); p.get_by_text('A última fogueira').wait_for(timeout=20000); p.wait_for_timeout(500); botao('Começar').click(); p.wait_for_timeout(1500)
    for i in (0, 1):
        antes = poderes(i); aperta(i, 4); depois = poderes(i); print('LB, jogador', i+1, antes, '->', depois); assert antes != depois
        segura(i, 4, True); assert not escudo(i), 'LB ainda defende'; segura(i, 4, False)
        segura(i, 6, True); assert escudo(i), 'LT não defende'; segura(i, 6, False); assert not escudo(i)
    antes = poderes(1); p.evaluate('__m[1].axes[9]=-1'); p.wait_for_timeout(250); p.evaluate('__m[1].axes[9]=9/7'); p.wait_for_timeout(250); assert poderes(1) != antes, 'direcional por eixo'
    antes = poderes(0); aperta(0, 12); assert poderes(0) != antes, 'direcional padrão'; print('direcional: os dois formatos giram')
    p.screenshot(path=str(fotos/'manete-jogo.png'))
    # Progresso já guardado neste navegador, na mesma chave do testar.html.
    p.evaluate("(()=>{const k='cripta-arcana-jornada-teste',j=JSON.parse(localStorage[k]);j.xp=300;j.voltas={prisao:1};j.chamas={prisao:1};localStorage[k]=JSON.stringify(j);})()")
    p.goto(alvo, wait_until='commit'); p.locator('#acampamento').click(timeout=90000); p.wait_for_timeout(9000)
    if p.locator('#pm nav .ouro').is_visible(): p.locator('#pm nav .ouro').click(); p.wait_for_timeout(1000)
    painel = p.locator('#pedraMap').inner_text().replace('\n', ' | '); chamas = p.locator('.aca-chamas .acesa').count(); print('progresso:', painel, 'chamas', chamas, entradas())
    assert 'NÍVEL 4' in painel.upper() and chamas == 1 and not erros, erros
    b.close()
print('Manete OK')
