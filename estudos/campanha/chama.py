"""A chama de cada chefe na tela, o acampamento com as cinco, o aviso de passagem trancada e a campanha nova. LIGADA=<testar.html> python estudos/campanha/chama.py"""
from campanha import robo, grupo, TODOS, SAIDA
MATA = "for(let k=0;k<60&&!X.cleared.has(X.room);k++){for(const e of enemies.slice())if(!e.dead)killEnemy(e);for(let i=0;i<20;i++)tick(.05);}"
def foto(j, nome): j.page.wait_for_timeout(700); j.foto(str(SAIDA/f'{nome}.jpg'), interface=True)
with robo.jogo('prisao', semente=5) as j:
    grupo(j, 2, 5); j.passo(1); j('pedraMenuFecha();crtAbre=()=>{X.jorSobe=0;}')
    j('for(const p of players)p.invuln=9999')
    foto(j, 'acampamento-0')
    for k, mapa in enumerate(TODOS):
        j(f"X.acaDestino='{mapa}';acaParte()"); j.passo(.6); j('for(const p of players)p.invuln=9999')
        fim = j(f"acaMapaDe('{mapa}').fim")
        if mapa == 'floresta':
            # Letreiros: nenhum com o nome da próxima sala. Encostado na passagem trancada, só o aviso.
            j(MATA); j.passo(3)
            nomes = j("[...document.querySelectorAll('#pedraPortas div')].filter(e=>!e.hidden).map(e=>e.textContent)"); assert not nomes, nomes
            de = next(i for i in range(5) if j(f'pedraDestinos({i}).some(d=>d.trancada)')); j(f'X.cleared.add({de});pedraEnter({de})'); j(MATA); j.passo(3)
            j(f"{{const q=portasDaSala().find(q=>q.dest==={fim});players[0].pos.set(q.x-q.ux*2,0,q.z-q.uz*2);}}"); j.passo(.3)
            nomes = j("[...document.querySelectorAll('#pedraPortas div')].filter(e=>!e.hidden).map(e=>e.innerText)"); print('trancada', nomes); assert len(nomes) == 1 and 'Coração' not in nomes[0]
            foto(j, 'trancada')
        j(f'X.key=true;pedraEnter({fim})'); j.passo(2); j('for(const p of players)p.invuln=9999'); j(MATA.replace('i<20', "i<20&&!X.chama"))
        j.passo(2.6)
        el = j("(()=>{const e=document.querySelector('#acaChama');return e&&!e.hidden?e.innerText:''})()"); print(el.replace('\n', ' | ')); assert f'{k+1} de 5' in el
        assert not j('portasLivres()'), 'A saída espera a chama'
        # A animação da página corre no tempo real, não no do teste.
        foto(j, 'chama-'+mapa)
        j.passo(4.5); assert j("document.querySelector('#acaChama').hidden&&portasLivres()"), 'Some e abre a saída'
        j(f"acaVolta('{mapa}')"); j.passo(2.5); j('while(pmEstado.tela){pedraMenuFecha();for(let i=0;i<30;i++)tick(1/60)}')
        assert j("document.querySelectorAll('.aca-chamas .acesa').length") == k+1
    j('players.forEach((p,i)=>p.pos.set(i*2-1,0,-1))'); j.passo(1.5); foto(j, 'acampamento-5')
    j('players.forEach((p,i)=>p.pos.set(6+i,0,-3.5))'); j.passo(1.5); foto(j, 'acampamento-arena')
    # Campanha nova, pela tela do começo.
    j.page.reload(wait_until='commit'); j.page.wait_for_function('window.__pronto===true', timeout=90000)
    j("X.inicio=true;X.retoma=pedraLeSalvo();pedraMenuAbre('escolha')"); foto(j, 'escolha')
    nova = "document.querySelector('#pm [data-a=nova]')"
    assert j(nova+'.textContent') == 'Nova campanha', j(nova+'.textContent'); j(nova+'.click()'); assert 'Confirmar' in j(nova+'.textContent'); j(nova+'.click()'); j.passo(1.5)
    v = j('[acampamento,jorNivel(),S.gold,Object.keys(jornada.voltas).length,Object.keys(jornada.chamas||{}).length,players[0].maxHp,pmEstado.tela,acaDestino().id]'); print(v)
    assert v[:5] == [True, 1, 0, 0, 0] and v[6:] == ['aca-abertura', 'prisao']
    assert j("!!localStorage.getItem(JORNADA_SALVO+'-anterior')") and not j.erros
print('Chama OK')
