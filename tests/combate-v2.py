"""Valida ataques em uma cópia em memória da prévia, sem alterar a distribuição."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as a:
    b=a.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda e:(errors.append(e),print(e.stack[:460])))
    page.on('console',lambda m:print(m.text[:130]) if m.type=='error' else None)
    if os.getenv('THREE_MODULE'):
        page.route('**/three.module.js',lambda r:r.fulfill(path=os.environ['THREE_MODULE'],content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'}))
    html=(root/'index.html').read_text(encoding='utf8').replace('if (salaTeste) startGame();',
      """if (salaTeste) startGame();
      DBG.steps=0;DBG.noRender=true;pedraMenuFecha();
      Object.assign(window,{X,step(n){for(let i=0;i<n;i++)tick(.05)},p:players[0],projs,enemies,spawnEnemy,hurtPlayer,shoot,renderV2(){renderer.render(scene,camera)}});""")
    page.route('**/index.html*',lambda r:r.fulfill(body=html,content_type='text/html;charset=utf-8'))
    page.goto((root/'index.html').as_uri()+'?sala&expedicao&semente=62',wait_until='domcontentloaded',timeout=120000)
    page.wait_for_function('!!window.p',timeout=90000)
    ev=page.evaluate
    ev("""()=>{p.invuln=999;step(38);document.querySelector('#banner').classList.remove('go');
      window.resetV2=()=>{
        p.pos.set(0,0,1);p.kb.set(0,0,0);p.slice=p.cut=p.windup=null;p.cd.basic=0;
        p.mana=100;X.lock=0;X.ready.fill(0);
        enemies.forEach((e,i)=>{e.pos.set(i?1.3:-1,0,-2);e.hp=e.maxHp=10000;e.st.stun=100;e.kb.set(0,0,0)});
        step(16)
      }}""")
    def shot(name):
        ev('renderV2()')
        page.screenshot(path=root/'docs/pedra-negra'/('v2-'+name+'.jpg'),quality=93)
    def key(k):
        page.keyboard.press(k)
        ev('step(1)')
    page.mouse.move(640,268)
    for group,name in enumerate(['espada','adagas','grimorio']):
        if group:key('z')
        ev('resetV2()')
        shot(name)
        if group==1:
            assert ev("""p.mesh.getObjectByName('Fio curvo')!=null && p.mesh.userData.gear.left.visible && p.mesh.userData.gear.right.parent===p.mesh.userData.wpn""")
        page.mouse.down()
        ev('step(3)')
        shot(name+'-ataque')
        page.mouse.up()
        ev('step(24)')
        for j in range(5):
            i=group*5+j
            ev('resetV2()')
            key('q')
            if i==2:
                ev('p.shielding=true;p.invuln=0;hurtPlayer(9,enemies[0]);p.shielding=false;p.invuln=999')
            if i==1:
                assert ev('''()=>{const w=X.wall;
                  shoot({x:w.x+3*w.dx,z:w.z+3*w.dz,dx:-w.dx,dz:-w.dz,speed:10,dmg:5,owner:'e',color:0xff8800});
                  step(3);return !projs.some(o=>o.owner==='e')}''')
            frames={0:5,2:1,3:4,5:3,6:1,12:26,14:24}.get(i,14)
            ev(f'step({frames})')
            assert ev(f'X.ready[{i}]>__game.S.time'),i
            if i==7:
                ev('enemies[0].pos.set(1.55,0,1)')
                page.mouse.down()
                ev('step(3)')
                page.mouse.up()
                assert ev('enemies[0].hp<10000')
            print(i,ev('X.effects.length'))
            shot(str(i))
            ev('step(109)')
            if i!=1:
                assert ev('enemies.some(e=>e.hp<10000)'),i
            assert ev('X.effects.length===0'),i
            key('x')
    ev('resetV2()')
    page.mouse.down()
    ev('step(60)')
    page.mouse.up()
    print('Mana restante',ev('p.mana'))
    # O disparo básico custa 5 de mana desde o balanceamento de 23/12/2026. Gasta, mas não pode secar sozinho.
    assert ev('p.mana<100 && p.mana>40')
    ev('''()=>{resetV2();p.pos.set(0,0,6);enemies.forEach((e,i)=>e.pos.set(9+i,0,0));step(26)}''')
    page.mouse.move(640,100)
    page.mouse.down()
    ev('step(1)')
    page.mouse.up()
    assert ev('!!p.windup')
    ev('step(4)')
    assert ev('projs.some(o=>o.basic)')
    distance=ev('''()=>{let d=0;for(let i=0;i<20;i++){
      for(const o of projs)if(o.basic)d=Math.max(d,Math.hypot(o.x-p.pos.x,o.z-p.pos.z));
      step(1);
    }return d}''')
    print('Última posição visível do disparo',distance)
    assert 9<=distance<=10.51
    ev('resetV2();p.invuln=0')
    page.mouse.down()
    ev('step(1)')
    page.mouse.up()
    ev('hurtPlayer(5,null)')
    assert ev('!p.windup && p.mana===100')
    assert ev('enemies.every(e=>Number.isFinite(e.pos.x+e.pos.y+e.pos.z))')
    print('Teste de quadros')
    ev('p.invuln=999;X.ready.fill(0);X.lock=0;p.mana=100;step(12)')
    key('q')
    print(ev('''async()=>{const start=performance.now();
        for(let j=0;j<30;j++){await new Promise(requestAnimationFrame);step(1);renderV2()}
        return {fps:30000/(performance.now()-start),calls:__game.renderer.info.render.calls}}'''))
    assert not errors
    b.close()
