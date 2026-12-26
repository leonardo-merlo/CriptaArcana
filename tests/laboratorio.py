"""Chrome + Playwright. Roteiro acelerado para testar a prévia local."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root = Path(__file__).resolve().parents[1]
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda e:(errors.append(e),print(e.stack[:520])))
    page.on('console',lambda m:print(m.text[:160]) if m.type=='error' else None)
    if os.getenv('THREE_MODULE'):
        page.route('**/three.module.js',lambda r:r.fulfill(path=os.environ['THREE_MODULE'],content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'}))
    page.goto((root/'laboratorio.html').as_uri(),wait_until='commit')
    page.wait_for_function('document.querySelector("#stats")?.textContent.includes("FPS")',timeout=45000)
    ev=page.evaluate
    def choose(key,index):
        page.select_option('#lab #'+key,index=index)
    def click(key):
        page.locator('#lab [data-do="'+key+'"]').click()
    def tab(key):
        page.locator('#lab [data-tab="'+key+'"]').click()
    choose('compare',2)
    choose('camera',1)
    page.wait_for_function('__game.S.time>1.5')
    if os.getenv('EVIDENCIA'):
        page.screenshot(path=root/'docs/pedra-negra/laboratorio.jpg',quality=87)
    click('pause')
    t=ev('__game.S.time')
    click('step')
    page.wait_for_function('__game.S.time>'+str(t))
    assert abs(ev('__game.S.time')-t-1/60)<.0001
    for key in ['move','strike','hurt','die','reset']: click(key)
    for i in range(1,8): choose('subject',i)
    tab('weapon')
    for i in range(3):
        choose('family',i)
        click('combo')
        page.wait_for_timeout(350)
    tab('power')
    for i in range(15):
        choose('spell',i)
        click('cast')
        print('Conjuração',i)
        page.wait_for_function('__game.labCooldown('+str(i)+')>0',timeout=10000)
        assert not errors
    tab('room')
    page.check('#lab #grid')
    for i in range(10): choose('place',i)
    tab('boss')
    for i in range(4):
        choose('phase',i)
        click('close')
        click('far')
        if i in (1,2):
            click('transition')
            page.wait_for_function('__game.enemies[0].phase==='+str(i+1),timeout=8000)
    with page.expect_download() as download: click('capture')
    assert download.value.suggested_filename.endswith('.png')
    print('Laboratório',errors)
    page.goto((root/'index.html').as_uri(),wait_until='commit')
    page.wait_for_function('!!window.__game && __game.S.mode==="menu"')
    assert not page.locator('#lab').count()
    ev('__game.startGame()')
    page.wait_for_function('__game.players.length>0')
    assert not errors
    print('Campanha OK')
    browser.close()
