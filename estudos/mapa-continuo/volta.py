"""Acampamento, mapa ligado e volta, jogado pelo robô: sai do acampamento, vence o mapa inteiro, atravessa a porta do chefe e chega ao acampamento.

    LIGADA=<página do testar com a base ligada> PYTHONUTF8=1 python estudos/mapa-continuo/volta.py jogadores semente mapa [mapa...]
"""
import importlib.util, json, os, sys, time
from pathlib import Path
from playwright.sync_api import Page
# Outro nome, porque tests/jornada.py também se chama jornada.
_e = importlib.util.spec_from_file_location('robo', Path(__file__).with_name('jornada.py')); robo = importlib.util.module_from_spec(_e); _e.loader.exec_module(robo)
jogo, T, CAMINHOS, MANETES = robo.jogo, robo.T, robo.CAMINHOS, robo.MANETES
ida = Page.goto
Page.goto = lambda self, url, **k: ida(self, url+'&acampamento', **k)
os.makedirs('rascunho', exist_ok=True)
n, semente, mapas = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3:]
with jogo('prisao', semente=semente) as j:
    j.page.mouse.click(640, 360); j(T); j(CAMINHOS); j(MANETES); j(f'N.segredo={semente % 2}')
    j(f"N.volta=()=>{{while(players.length<{n}){{const i=[0,1,2].find(k=>!players.some(p=>p.input===k)),p=pedraEntra(i);pedraTrocaCorpo(p,['grum','toran','lira','kael'][p.slot]);pedraArma(p,[0,3,2,5][p.slot]+{semente}%3);}}}};N.volta()")
    assert j('acampamento&&!CT.ligado'), 'Começa no acampamento, sem salas ligadas'
    for mapa in mapas:
        # O mapa anterior do roteiro conta como vencido, para este abrir na mesa.
        j(f"for(const m of acaMapaDe('{mapa}').depois)jornada.voltas[m]??=1;X.acaDestino='{mapa}';for(const c of ['pri','des','esg','gel'])delete N[c];N.feito=new Set();N.rota=[];N.pior=null;N.alvo=null;globalThis.decorDeAntes=X.decor;acaParte()"); j.passo(.5)
        assert j(f"pedraOnde()==='{mapa}'&&!acampamento"), 'Não entrou em '+mapa
        # Nada do lugar anterior pode ficar na cena.
        sobra = j("""(()=>{if(!CT.ligado)return scene.children.includes(X.decor)?0:1;const meus=new Set([...CT.salas.values(),...CT.ligas.values()].map(s=>s.g));if(CT.longe)meus.add(CT.longe.g);return decorDeAntes&&decorDeAntes.parent&&!meus.has(decorDeAntes)?1:0;})()""")
        assert not sobra, 'Ficou construção do lugar anterior em '+mapa
        j.foto(f'rascunho/entra-{mapa}.jpg', interface=True)
        ligado = j('CT.ligado'); antes = j(f"jornada.voltas['{mapa}']|0"); ini = time.time()
        for _ in range(60):
            v = j(f'joga(20,{n})')
            if v.get('travou') or v['modo'] != 'play' or j('acampamento||N.fora||N.fugiu'): break
        fora = j('[N.fora||0,N.fugiu||0]')
        print(mapa, 'ligado' if ligado else 'como era', round(time.time()-ini), 's', json.dumps(v, ensure_ascii=False), fora, flush=True)
        if not j('acampamento'): j.foto(f'{sys.argv[0]}.erro-{mapa}.jpg', interface=True)
        assert j('acampamento') and fora == [0, 0], 'Não voltou de '+mapa
        assert j(f"jornada.voltas['{mapa}']") == antes+1, 'A vitória não contou'
        j.passo(2)
        for _ in range(6):
            if not j("pmEstado.tela||''"): break
            j('pedraMenuFecha()'); j.passo(.5)
        assert j("!CT.ligado&&enemies.length===4&&enemies.every(e=>e.treino)&&players.every(p=>!p.dead&&!blocked(p.pos.x,p.pos.z,p.r*.3)&&Math.abs(p.alt||0)<.01)"), 'O acampamento não voltou inteiro'
        j.foto(f'rascunho/volta-{mapa}.jpg' if os.path.isdir('rascunho') else f'volta-{mapa}.jpg', interface=True)
    assert not j.erros, j.erros[:3]
print('Volta OK')
