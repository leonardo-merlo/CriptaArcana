"""Como o Léo faz: abre a página pelo arquivo, clica em Campanha, começa, lê a história, anda, fecha, volta e escolhe Nova campanha. Sem nenhuma ajuda de teste dentro da página.
    PYTHONUTF8=1 python estudos/campanha/abre.py página.html [vezes]"""
import os, sys, tempfile, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]/'tools'))
from prova import vaga
from playwright.sync_api import sync_playwright
VIGIA = """{window.__q=0;const passo=()=>{__q++;requestAnimationFrame(passo);};requestAnimationFrame(passo);const g=HTMLCanvasElement.prototype.getContext;window.__caiu=0;HTMLCanvasElement.prototype.getContext=function(t,...a){const c=g.call(this,t,...a);if(/webgl/.test(t)){if(!c)__caiu++;else if(!this.__v){this.__v=1;this.addEventListener('webglcontextlost',()=>__caiu++);}}return c;};}"""
FLORESTA = os.getenv('FLORESTA')
alvo, vezes = Path(sys.argv[1]).resolve().as_uri(), int(sys.argv[2]) if len(sys.argv) > 2 else 3
falhas = 0
for n in range(1, vezes+1):
    with vaga(), tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as perfil, sync_playwright() as a:
        erros = []; t = time.time(); etapa = 'abrir'
        b = a.chromium.launch_persistent_context(perfil, channel='chrome', headless=True, viewport=dict(width=1280, height=720), args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
        try:
            p = b.pages[0]; p.add_init_script(VIGIA); p.on('pageerror', lambda e: erros.append(str(e)[:200])); p.on('crash', lambda _: erros.append('a aba caiu'))
            def botao(nome): x = p.locator('button:visible, a:visible', has_text=nome).first; x.wait_for(timeout=90000); return x
            def entra(): p.goto(alvo, wait_until='commit', timeout=60000); botao('Campanha').click()
            entra(); etapa = 'escolha'; botao('Começar').wait_for(timeout=90000); abriu = round(time.time()-t); p.wait_for_timeout(1500); botao('Começar').click()
            etapa = 'história'; p.get_by_text('A última fogueira').wait_for(timeout=20000); p.wait_for_timeout(600); botao('Começar').click()
            etapa = 'andar'; p.wait_for_timeout(500); x = p.evaluate('__game.players[0].pos.x'); p.keyboard.down('KeyD'); p.wait_for_timeout(1500); p.keyboard.up('KeyD'); assert p.evaluate('__game.players[0].pos.x') > x+1, 'não andou'
            # Um pouco de nível e ouro guardados, como quem já jogou, e a campanha nova por cima.
            etapa = 'guardar'; p.wait_for_timeout(700)
            p.evaluate("(()=>{const k=Object.keys(localStorage).find(k=>k.endsWith('jornada-teste')),j=JSON.parse(localStorage[k]);j.xp=300;j.voltas={prisao:1};j.chamas={prisao:1};localStorage[k]=JSON.stringify(j);const s=Object.keys(localStorage).find(k=>k.endsWith('expedicao-teste-acampamento'));if(s){const v=JSON.parse(localStorage[s]);for(const c of ['ouro','gold'])if(c in v)v[c]=500;localStorage[s]=JSON.stringify(v);}})()")
            etapa = 'nova'; entra(); botao('Nova campanha').wait_for(timeout=90000); p.wait_for_timeout(1000); botao('Nova campanha').click(); botao('Confirmar').click()
            p.get_by_text('A última fogueira').wait_for(timeout=20000); p.wait_for_timeout(400); botao('Começar').click(); p.wait_for_timeout(500)
            texto = p.locator('#pedraMap').inner_text(); assert 'Ouro 0' in texto and 'NÍVEL 1' in texto.upper() and p.locator('.aca-chamas .acesa').count() == 0, texto
            if FLORESTA:
                # FLORESTA=1: a tela continua desenhando dentro da Floresta. Na página com o cenário 3D, F9 desliga e liga.
                etapa = 'floresta 3D'; p.goto(alvo+'?sala&expedicao&floresta', wait_until='commit'); botao('Começar').wait_for(timeout=90000); p.wait_for_timeout(1000); botao('Começar').click(); p.wait_for_timeout(1500)
                fotos = [p.screenshot()]
                for _ in range(2): p.keyboard.press('F9'); p.wait_for_timeout(900); fotos.append(p.screenshot())
                G = Path(__file__).parent/'rascunho'; G.mkdir(exist_ok=True)
                for k, f in enumerate(fotos): (G/f'abre-3d-{k}.png').write_bytes(f)
                if len(set(fotos)) < 3:
                    antes = p.evaluate('__q'); p.wait_for_timeout(10000); print('  parou: quadros', antes, 'e dez segundos depois', p.evaluate('__q'), 'voltou', p.screenshot() not in fotos, 'caiu', p.evaluate('__caiu'), flush=True)
                assert len(set(fotos)) == 3, ('a tela parou', len(set(fotos))); assert not p.evaluate('__caiu'), 'a parte 3D caiu'
            assert not erros and not p.evaluate('__caiu'), 'erro na página'; print(n, 'ok, abriu em', abriu, 's', flush=True)
        except Exception as e: falhas += 1; print(n, 'FALHA em', etapa, str(e).splitlines()[0][:200], erros[:3], flush=True)
        finally: b.close()
print('Aberturas com falha:', falhas, 'de', vezes); sys.exit(bool(falhas))
