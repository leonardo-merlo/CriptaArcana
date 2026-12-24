"""Chrome + Playwright. Roteiro acelerado para testar a prévia local."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys, tempfile
root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root/'tools'))
from prova import SAIDAS
# Cópia da página com as saídas por tecla, que este roteiro usa para saltar de sala.
html = (root/'index.html').read_text(encoding='utf8')
fim = html.rindex('requestAnimationFrame(frame);')
copia = Path(tempfile.mkdtemp())/'expedicao-teclas.html'
copia.write_text(html[:fim]+'if(expedicao)'+SAIDAS+html[fim:], encoding='utf8')
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda e:(errors.append(e),print(e.stack[:520])))
    page.on('console',lambda m:print(m.text[:160]) if m.type=='error' else None)
    if os.getenv('THREE_MODULE'):
        page.route('**/three.module.js',lambda r:r.fulfill(path=os.environ['THREE_MODULE'],content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'}))
    # O roteiro anda por teclas, então usa uma semente da planta 1 com a Portaria vazia. As outras plantas ficam em variacoes.py.
    page.goto(copia.as_uri()+'?sala&expedicao&semente=62',wait_until='commit')
    def comeca():
        page.wait_for_selector('#pm .cj',timeout=60000)
        page.keyboard.press('Enter')
        page.wait_for_selector('#pedraBar .pod')
    comeca()
    ev=page.evaluate
    if os.getenv('MEDIR'):
        page.set_default_timeout(120000)
        for url in ['pedra-negra.html','expedicao.html']:
            page.goto((root/url).as_uri(),wait_until='commit')
            page.wait_for_function('!!window.__game && __game.players.length>0')
            if url=='expedicao.html': comeca()
            ev('__game.players[0].invuln=999')
            if url=='pedra-negra.html':
                for k in 'ggh': page.keyboard.press(k)
            page.wait_for_function('__game.S.time>2')
            print(url,ev('''async () => {
              const g=__game, gl=g.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
              const start=performance.now();
              for(let i=0;i<30;i++)await new Promise(requestAnimationFrame);
              return {fps:30000/(performance.now()-start),calls:g.renderer.info.render.calls,actors:g.enemies.length,
                device:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)};
            }'''))
        assert not errors
        browser.close()
        raise SystemExit
    if os.getenv('PARTIDA'):
        result=ev((root/'tests/partida-pedra.js').read_text(encoding='utf8'))
        print(result)
        assert not errors and result['rooms']==10 and not result['dead'] and result['mode']=='end'
        browser.close()
        raise SystemExit
    ev("""() => {const g=window.__game;g.DBG.steps=0;g.DBG.noRender=true;
    window.advance=n=>{for(let i=0;i<n;i++)g.tick(.05)};
    g.players[0].invuln=999;advance(90)}""")
    def shot(name):
        ev("""() => {document.querySelector('#banner').classList.remove('go');__game.render()}""")
        page.screenshot(path=root/'docs/pedra-negra'/('exp-'+name+'.jpg'),quality=86)
    shot('portaria')
    page.keyboard.press('Tab')
    assert ev('__game.S.mode')=='pause'
    page.keyboard.press('Tab')
    assert ev('__game.S.mode')=='play'
    page.mouse.move(640,150)
    page.mouse.down()
    ev("advance(75)")
    page.mouse.up()
    assert ev('__game.S.kills>0 || __game.enemies.some(e=>e.hp<e.maxHp)')
    print('Ataque manual OK')

    def key(k,n=2):
        page.keyboard.press(k)
        ev(f'advance({n})')
        assert not errors
    def clear(name):
        # Passa por todos os túmulos do Ossário, que só fecham com alguém ao lado.
        ev("""nome => {const g=__game,p=g.players[0],t=[[-8.8,-1.6],[8.8,-1.6],[-8.3,4.6],[8.3,4.6]];p.invuln=999;
        for(let j=0;j<40&&(j<2||!document.querySelector('#pedraRoute').innerText.includes('F ·'));j++){
        if(nome==='Ossário')p.pos.set(t[j%4][0],0,t[j%4][1]);
        advance(36);for(const e of g.enemies.slice())if(!e.dead)g.killEnemy(e)}
        if(nome==='Ossário')p.pos.set(0,0,5)}""",name)
        label=ev("document.querySelector('#pedraRoute').innerText")
        print(label)
        assert name in label and 'F ·' in label
    for family in range(3):
        assert ev('__game.players[0].weapon.type')==['sword','dagger','cajado'][family]
        page.mouse.down()
        ev('advance(14)')
        page.mouse.up()
        if family: shot(['','adagas','cajado'][family])
        for k in ['q','e','r','x','x','q','e','r','z']:
            ev("Object.assign(__game.players[0].cd,{q:0,e:0,r:0})")
            key(k,8)
    clear('Portaria')
    key('f',95)
    shot('galeria')
    clear('Galeria')
    key('v')
    clear('Capela')
    key('t')
    key('f')
    key('b')
    clear('Mercado')
    key('t')
    key('v')
    clear('Cofre')
    # Na volta, a batida no Mercado e a ronda na Galeria fecham as passagens até a vitória.
    key('f')
    clear('Mercado')
    key('f')
    clear('Galeria')
    key('f')
    clear('Celas')
    key('t')
    clear('Celas')
    key('v')
    ev("advance(65)")
    shot('forja')
    clear('Forja')
    key('v')
    key('f',95)
    shot('ossario')
    clear('Ossário')
    key('f')
    ev("advance(48)")
    shot('tribunal')
    clear('Tribunal')
    key('f',48)
    shot('chefe')
    for hp,ph in [(0.6,2),(0.25,3)]:
        ev(f"""() => {{let b=__game.enemies.find(e=>e.type==='chaves');b.hp=b.maxHp*{hp};advance(73);
        if(b.phase!=={ph})throw Error('fase')}}""")
        shot('fase'+str(ph))
    assert ev("document.querySelector('#pedraMap small').innerText.split('\\n').length")==5
    clear('Arena')
    key('f',40)
    # A Arena desce aos Esgotos na mesma partida. Parado e sem proteção, o jogador cai e a tela final aparece.
    assert 'Esgotos' in ev("document.querySelector('#pedraMap').innerText") and ev("__game.S.mode")=='play'
    ev("() => {const g=__game;g.players[0].invuln=0;for(let j=0;j<6000&&g.S.mode==='play';j++)g.tick(.05)}")
    assert ev("__game.S.mode")=='end'
    assert not errors
    page.locator('#again').click()
    comeca()
    ev("""() => {const g=__game;g.DBG.noRender=true;g.DBG.steps=0;
    for(let j=0;j<2200&&g.S.mode==='play';j++)g.tick(.05)}""")
    assert ev("__game.S.mode")=='end'
    page.goto((root/'index.html').as_uri(),wait_until='domcontentloaded')
    page.wait_for_function("!!window.__game && __game.S.mode==='menu'")
    ev('__game.startGame()')
    print('Campanha',ev('__game.S.mode'))
    assert not errors
    print('OK')
    browser.close()


