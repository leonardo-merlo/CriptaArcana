"""Abre a página várias vezes seguidas, cada uma em um Chrome novo, joga um pouco, troca o entorno com a tecla O e conta as falhas.
python abre-varias.py [vezes] [pagina]   TECLA=F9 na página da campanha. Se a tela não mudar com a tecla, guarda as fotos em gerado/ e olha de novo dez segundos depois.
Com DEBUG=pw:browser e a saída de erro em um arquivo, o registro do Chrome mostra se o processo da placa caiu (GPU process exited)."""
import os, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
TECLA = os.getenv('TECLA', 'KeyO'); vezes = int(sys.argv[1]) if len(sys.argv) > 1 else 12; alvo = Path(sys.argv[2] if len(sys.argv) > 2 else Path(__file__).parent/'floresta-nova.html').resolve(); falhas = 0
VIGIA = """{window.__q=0;const passo=()=>{__q++;requestAnimationFrame(passo);};requestAnimationFrame(passo);window.__gl={telas:[],caiu:0,nulo:0};const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){const c=g.call(this,t,...a);
  if(/webgl/.test(t)){if(!c)__gl.nulo++;else if(!__gl.telas.includes(c)){__gl.telas.push(c);this.addEventListener('webglcontextlost',()=>{__gl.caiu++;console.error('A PARTE 3D CAIU');});}}return c;};}"""
with sync_playwright() as a:
    for n in range(1, vezes+1):
        print('@@ abertura', n, file=sys.stderr, flush=True)
        avisos, t, etapa, dados = [], time.time(), 'abrir', None
        try:
            b = a.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-logging=stderr']); p = b.new_page(viewport=dict(width=1280, height=720)); p.add_init_script(VIGIA)
            p.on('crash', lambda _: avisos.append('a aba caiu')); p.on('pageerror', lambda e: avisos.append('erro: '+str(e)[:200])); p.on('console', lambda m: avisos.append(m.type+': '+m.text[:200]) if m.type == 'error' or 'ontext' in m.text else None)
            p.goto(alvo.as_uri(), wait_until='commit', timeout=60000); c = p.get_by_text('Começar', exact=True); c.wait_for(timeout=120000); abriu = round(time.time()-t); etapa = 'jogar'; p.wait_for_timeout(1500); c.click(timeout=20000); p.wait_for_timeout(4000)
            p.keyboard.down('KeyW'); p.wait_for_timeout(800); p.keyboard.up('KeyW'); etapa = 'tecla O'; antes = p.screenshot(timeout=20000); p.keyboard.press(TECLA); p.wait_for_timeout(900); depois = p.screenshot(timeout=20000); p.keyboard.press(TECLA); p.wait_for_timeout(400)
            dados = p.evaluate('({caiu:__gl.caiu,nulo:__gl.nulo,telas:__gl.telas.length,perdidas:__gl.telas.filter(c=>c.isContextLost()).length})'); certo = not avisos and not dados['caiu'] and not dados['nulo'] and not dados['perdidas'] and dados['telas'] > 0 and antes != depois
            if antes == depois:
                q = p.evaluate('__q'); p.wait_for_timeout(10000); outra = p.screenshot(timeout=20000); G = Path(__file__).parent/'gerado'
                for nome, foto in (('antes', antes), ('depois', depois), ('mais-tarde', outra)): (G/f'parada-{n}-{nome}.png').write_bytes(foto)
                print('  tela igual. quadros até ali', q, 'dez segundos depois', p.evaluate('__q'), 'voltou a mexer', outra != antes, 'foco', p.evaluate('[document.hasFocus(),document.visibilityState]'), 'texto', p.evaluate('document.body.innerText.slice(0,200)').replace(chr(10), ' | '))
            print(n, 'ok' if certo else 'FALHA', 'abriu em', abriu, 's', dados, avisos[:4], flush=True); falhas += not certo
        except Exception as e: falhas += 1; print(n, 'FALHA em', etapa, round(time.time()-t), 's', str(e).splitlines()[0][:200], avisos[:4], flush=True)
        finally:
            try: b.close()
            except Exception: pass
print('falhas', falhas, 'de', vezes)
