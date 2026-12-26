"""Confere o acampamento montado. Partes: fluxo, partida, grupo, fotos, prisao, peso.

    PASTA=<pasta> node estudos/acampamento/montar.mjs
    PASTA=<pasta> PYTHONUTF8=1 python estudos/acampamento/conferir.py fluxo
"""
import base64, os, sys
from pathlib import Path
from provar import acampamento
AQUI = Path(__file__).resolve().parent
SAIDA = Path(os.getenv('SAIDA', os.environ['PASTA']))
AJUDA = """globalThis.vence=(n=60)=>{for(let k=0;k<n;k++){for(const e of enemies.slice())if(!e.dead&&!e.treino)killEnemy(e);for(let i=0;i<20;i++)tick(.05);}};
if(typeof crtAbre==='function')crtAbre=()=>{X.jorSobe=0;};"""
CLIQUE = "document.querySelector('#pm [data-a={}][data-v={}]').click()"
MANETES = """()=>{window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
  navigator.getGamepads=()=>__m;window.__aperta=(i,b,v)=>{__m[i].buttons[b]={pressed:!!v,value:v?1:0};}}"""

def fluxo():
    with acampamento() as j:
        j(AJUDA); j.passo(1)
        assert j('acampamento&&S.gold===300&&enemies.length===4&&acaDestino().id==="prisao"')
        # Lugares que precisam ser alcançados andando, e a corda que não se atravessa.
        chega = "(x,z)=>X.livre[pedraNo(Math.round(x/.25),Math.round(z/.25))]"
        for n, x, z in (('forja', -6.3, 1.2), ('mesa', 0, -1.5), ('treino', 8.5, 1.2), ('escada', 0, -8.4), ('norte da mesa', 0, -7.4)):
            assert j(f'!!({chega})({x},{z})'), 'Não chega em '+n
        # Entra no treino andando em linha reta, da fogueira para o boneco.
        assert j(f'[...Array(12)].every((_,i)=>({chega})(4+i*.35,2.2))'), 'A abertura da corda está fechada'
        assert not j('blocked(4.2,4.6,.45)')
        # Treino: o boneco balança, não cai, não anda, e a soma aparece.
        j('players[0].pos.set(7.3,0,1)'); j.passo(.1)
        j('globalThis.a=enemies[0];hurtEnemy(a,20,{})'); j.passo(.12)
        assert j('Math.hypot(a.treino.x,a.treino.z)>.03&&a.treino.soma>=20&&!a.dead'), 'O boneco reage'
        j('hurtEnemy(a,5e5,{})'); j.passo(3)
        assert j('!a.dead&&a.hp===a.maxHp&&a.treino.soma===0&&Math.hypot(a.treino.x,a.treino.z)<.02&&a.pos.x===a.treino.casa[0]&&X.cleared.has(0)&&portasLivres()'), 'O boneco volta'
        # Os poderes da arma acertam os bonecos e ninguém ganha experiência por isso.
        xp = j('jornada.xp'); j('for(let i=0;i<5;i++){players[0].mana=100;pedraCast(players[0],i)}'); j.passo(3)
        assert j('jornada.xp') == xp and j('enemies.length') == 4
        # Loja: compra, cobra, muda a luta e não compra sem ouro.
        j("acaAbre('aca-loja')"); vida = j('players[0].maxHp')
        j(CLIQUE.format('aca-compra', 'couraca')); assert j('[S.gold,players[0].maxHp]') == [220, vida+10]
        j(CLIQUE.format('aca-compra', 'fio')); j(CLIQUE.format('aca-compra', 'couraca')); assert j('S.gold') == 0
        j(CLIQUE.format('aca-compra', 'luvas')); assert j('[S.gold,acaNivel("luvas"),acaNivel("couraca"),players[0].maxHp]') == [0, 0, 2, vida+20]
        assert abs(j('acaBonus().dano')-1.08) < 1e-9
        j('pedraMenuFecha()'); j.passo(.2)
        # Mesa: lugar fechado não é escolhido.
        j("acaAbre('aca-mapa')"); j(CLIQUE.format('aca-vai', 'geleira')); assert j('acaDestino().id') == 'prisao'
        j('pedraMenuFecha()')
        # A escada leva ao mapa. A Prisão começa inteira.
        j("X.feitos.add('provacao');X.saved=true;X.vida=20;players[0].maxHp+=20;players[0].pos.set(0,0,-7.2)"); j.passo(.3)
        j("globalThis.anda=(z)=>{for(let i=0;i<150&&acampamento;i++){players[0].pos.z-=.05;tick(1/60);}}"); j('anda()'); j.passo(1)
        assert j('[acampamento,esgotos,X.room,X.saved,X.vida,X.feitos.size,enemies.some(e=>e.treino)]') == [False, False, 0, False, 0, 0, False], j('[acampamento,esgotos,X.room,X.saved,X.vida,X.feitos.size]')
        assert j('players[0].maxHp') == vida+20
        # Vencer cada mapa traz de volta, com ouro, prêmio e história uma vez só.
        ouro, esperado = 0, {}
        for mapa, fim in (('prisao', 9), ('esgotos', 5), ('geleira', 5), ('deserto', 5)):
            if mapa != 'prisao':
                assert j('acaDestino().id') == mapa, 'Destino sugerido: '+j('acaDestino().id')
                j('acaParte()'); j.passo(.5)
            assert j('pedraOnde()') == mapa
            saida = j(f'(()=>{{S.gold=0;X.cleared.add({fim});const d=pedraDestinos({fim});return [d.length,d[0].nome,d[0].lado]}})()')
            assert saida == [1, 'Voltar ao acampamento', 'sul' if mapa == 'esgotos' else 'norte'], saida
            j(f'pedraDestinos({fim})[0].run()'); j.passo(2)
            assert j('[acampamento,S.gold,pmEstado.tela]') == [True, 100, 'aca-conto'], mapa
            j("document.querySelector('#pm nav .ouro').click()"); j.passo(2)
            assert j('[pmEstado.tela||"",X.acaConta]') == ['', None]
        assert j('document.querySelectorAll("#pedraMap .acesa").length') == 2
        assert abs(j('acaBonus().poder')-.95) < 1e-9 and abs(j('acaBonus().dano')-1.13) < 1e-9 and j('acaBonus().vida') == 30
        j('S.gold=0;X.acaDestino="geleira";acaParte()'); j.passo(.3); j('acaVolta("geleira")'); assert j('S.gold') == 50
        assert j('ACA_MAPAS.filter(acaAberto).length') == 4
    print('fluxo OK')

def partida():
    with acampamento() as j:
        j(AJUDA); j('S.gold=500;acaCompra("fio");acaCompra("luvas");acaCompra("couraca")'); j.passo(.3)
        j("jornada.voltas.prisao=1;acaSoma=null;jorSalva();X.acaDestino=null;"); j.passo(2)
        ouro = j('S.gold')
        def recarrega():
            j.page.reload(wait_until='commit'); j.page.wait_for_function('window.__pronto===true', timeout=90000); j(AJUDA); j.passo(.5)
        recarrega()
        print('retomou', j('[acampamento,S.gold,pmEstado.tela||"",acaNivel("fio"),acaBonus().vida,players[0].maxHp,enemies.length].join()'))
        assert j('[acampamento,acaNivel("fio"),enemies.length,S.gold]') == [True, 1, 4, ouro]
        # Partida dentro de um mapa volta para o mapa, não para o acampamento.
        j('pedraMenuFecha();acaParte()'); j.passo(1); assert j('pedraOnde()') == 'esgotos'
        recarrega(); assert j('[pedraOnde(),acampamento,S.gold]') == ['esgotos', False, ouro], j('pedraOnde()')
        # Cair devolve ao começo do mapa com o ouro da entrada. A loja fica.
        j('pedraMenuFecha();S.gold=999;jorCaiu()'); recarrega()
        assert j('[pedraOnde(),X.room,S.gold,acaNivel("fio")]') == ['esgotos', 0, ouro, 1]
    print('partida OK')

def grupo():
    with acampamento() as j:
        j(AJUDA); j.page.evaluate(MANETES)
        def aperta(m, b):
            for v in (1, 0): j.page.evaluate(f'__aperta({m},{b},{v})'); j.passo(1/60)
        for m in range(3): aperta(m, 0); j.passo(.2)
        j.passo(1); print('grupo', j('players.map(p=>p.input).join()'), j('pmEstado.tela||""'))
        assert j('players.length') == 4
        # A manete abre a loja, compra e fecha.
        j('players.forEach((p,i)=>p.pos.set(-6.6+i*.7,0,2.2+i*.4))'); j.passo(.3)
        print('ações', j('pedraActions().map(a=>a.key+" "+a.label).join()'))
        vidas = j('players.map(p=>p.maxHp)')
        def escolhe():
            for b in (3, 2, 1, 0, 5, 4):
                aperta(0, b); j.passo(.1)
                if j('pmEstado.tela||""').startswith('aca'): return b
        print('botão', escolhe()); assert j('pmEstado.tela') == 'aca-loja'
        j.page.wait_for_timeout(150); print('foco', j('document.activeElement.dataset.v'))
        aperta(0, 15); j.passo(.2); print('foco', j('document.activeElement.dataset.v')); aperta(0, 0); j.passo(.3)
        print('comprou', j('JSON.stringify(jornada.loja)+S.gold')); assert j('S.gold') == 220
        aperta(0, 1); j.passo(.3); assert not j('pmEstado.tela')
        # Quem entra depois da compra recebe o mesmo que os outros.
        j('acaCompra("couraca")'); j.passo(.2); print(vidas, j('players.map(p=>p.maxHp)'))
        assert j('new Set(players.map(p=>p.acaVida)).size') == 1
        j('S.gold=0;players.forEach((p,i)=>p.pos.set((i-1.5)*1.2,0,-1.7))'); j.passo(.3); escolhe(); assert j('pmEstado.tela') == 'aca-mapa'
        j.page.wait_for_timeout(200); j.foto(str(SAIDA/'mapa-4.jpg'), interface=True); aperta(0, 1); j.passo(.3)
        j('players.forEach((p,i)=>p.pos.set((i-1.5)*3,0,i%2?6:1))'); j.passo(2); j.foto(str(SAIDA/'quatro.jpg'), interface=True)
        # O grupo inteiro muda de mapa junto.
        j('acaParte()'); j.passo(1); assert j('[pedraOnde(),players.length]') == ['prisao', 4]
    print('grupo OK')

def cru(j, nome):
    (SAIDA/nome).write_bytes(base64.b64decode(j.page.evaluate("(()=>{__game.render();return __game.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]})()")))

def fotos():
    with acampamento() as j:
        j.passo(2); j.foto(str(SAIDA/'jogo.jpg'))
        j('players[0].pos.set(-1.6,0,-7.2)'); j.passo(1.2); j.foto(str(SAIDA/'norte.jpg'))
        j('players[0].pos.set(-5.6,0,.7)'); j.passo(1); j('camera.position.set(-6.2,2.5,5.2);camera.lookAt(-6.9,1.05,-.6)'); cru(j, 'fer.jpg')
        j('camera.position.set(10.4,5,9.6);camera.lookAt(9.8,.9,.4)'); cru(j, 'treino.jpg')
        for t in ('aca-loja', 'aca-mapa'):
            j(f"acaAbre('{t}')"); j.page.wait_for_timeout(250); j.foto(str(SAIDA/f'{t}.jpg'), interface=True); j('pedraMenuFecha()')
        j('for(const m of ["geleira","deserto","floresta","lava"])jornada.voltas[m]=1;acaSoma=null;pedraEnter(0)'); j.passo(4); j.foto(str(SAIDA/'chamas.jpg'))
    print('fotos OK')

def prisao():
    with acampamento() as j:
        # A ferreira dentro da Prisão, presa e depois solta.
        j("pedraMuda('prisao');pedraEnter(2);players[0].pos.set(-5,0,-6)"); j.passo(1); j('camera.position.set(-6.2,3,-4);camera.lookAt(-7.7,1.2,-11)'); cru(j, 'celas.jpg')
        j('X.saved=true;for(const e of enemies.slice())if(!e.dead)killEnemy(e);pedraEnter(7)'); j.passo(1); print('sala com a forja', j('pedraRooms[7]'))
        j("pedraEnter(pedraRooms.findIndex(n=>/Forja/.test(n)))"); j.passo(1); j('camera.position.set(7.5,3,-2);camera.lookAt(10.6,1.2,-7.4)'); cru(j, 'forja.jpg')
        j("enemies.slice().forEach(e=>{if(!e.dead)killEnemy(e)});pedraMuda('acampamento')"); j.passo(1)
    print('prisao OK')

def peso():
    with acampamento(tamanho=(1920, 1080)) as j:
        j.page.evaluate(MANETES)
        for m in range(3):
            for v in (1, 0): j.page.evaluate(f'__aperta({m},0,{v})'); j.passo(1/60)
        j('DBG.noRender=false;players.forEach((p,i)=>{p.pos.set((i-1.5)*3,0,i%2?6:1);p.invuln=999})'); j.passo(1)
        mede = "(()=>{const g=renderer.getContext(),px=new Uint8Array(4),t=[];for(let i=0;i<90;i++){const a=performance.now();tick(1/60);renderer.render(scene,camera);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);t.push(performance.now()-a);}t.sort((a,b)=>a-b);return [t[45].toFixed(1),t[81].toFixed(1),renderer.info.render.calls,renderer.info.render.triangles].join(' ')})()"
        # Alterna os dois lugares, para o que mais estiver rodando no computador pesar igual nos dois.
        for volta in range(3):
            print('acampamento:', j(mede)); j("X.acaDestino='prisao';acaParte()"); j('players.forEach(p=>p.invuln=999)'); j.passo(3)
            print('Prisão, sala 1:', j(mede)); j("pedraMuda('acampamento')"); j.passo(1)

globals()[sys.argv[1]]()
