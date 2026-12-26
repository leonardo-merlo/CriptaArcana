"""Mesma cena no modo cheio e no modo rápido, na tela de 1920x1080, com o placar. LIGADA=<testar.html> python estudos/campanha/rapido.py"""
from campanha import robo, grupo, SAIDA
with robo.jogo('prisao', semente=5, tamanho=(1920, 1080)) as j:
    grupo(j, 2, 5); j('jornada.abriu=1;pedraMenuFecha()')
    for mapa, sala in (('prisao', 1), ('floresta', 1), ('geleira', 5)):
        j(f"pedraMuda('{mapa}');pedraEnter({sala})"); j(f'joga(5,2)')
        for nome in ('cheio', 'rapido'):
            j(f"pedraAjustes.rapido={'true' if nome == 'rapido' else 'false'};for(let i=0;i<2;i++){{leveQuadro();renderer.render(scene,camera);}}")
            j.page.wait_for_timeout(300)
            j('leveQuadro();renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera)')
            j.page.screenshot(path=str(SAIDA/f'{nome}-{mapa}.png'))
    j("pedraMenuAbre('pausa');pmEstado.aba='ajustes';pmPinta()"); j.page.wait_for_timeout(300)
    j("DBG.steps=1;DBG.noRender=false"); j.page.wait_for_timeout(1200); j.page.screenshot(path=str(SAIDA/'ajustes.png'))
    assert not j.erros
