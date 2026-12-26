"""Campanha inteira pelo acampamento, jogada pelo robô, sem dar nenhum mapa por vencido: cinco mapas em ordem, volta, história e fechamento.

    LIGADA=<testar.html> PYTHONUTF8=1 python estudos/campanha/campanha.py jogadores semente [mapa...]

Com mapas escolhidos, os anteriores contam como vencidos: serve para dividir o teste em partes.
"""
import json, os, sys, time, importlib.util
from pathlib import Path
from playwright.sync_api import Page
RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ/'estudos/mapa-continuo'))
_e = importlib.util.spec_from_file_location('robo', RAIZ/'estudos/mapa-continuo/jornada.py'); robo = importlib.util.module_from_spec(_e); _e.loader.exec_module(robo)
ida = Page.goto
Page.goto = lambda self, url, **k: ida(self, url+'&acampamento', **k)
TODOS = ['prisao', 'esgotos', 'geleira', 'deserto', 'floresta']
SAIDA = Path(os.getenv('SAIDA', Path(__file__).parent/'rascunho')); SAIDA.mkdir(parents=True, exist_ok=True)

def grupo(j, n, semente):
    j(robo.T); j(robo.CAMINHOS); j(robo.MANETES); j(f'N.segredo={semente % 2}')
    j(f"N.volta=()=>{{while(players.length<{n}){{const i=[0,1,2].find(k=>!players.some(p=>p.input===k)),p=pedraEntra(i);pedraTrocaCorpo(p,['grum','toran','lira','kael'][p.slot]);pedraArma(p,[0,3,2,5][p.slot]+{semente}%3);}}}};N.volta()")

# Anota cada chama que apareceu na tela, e se alguma carta abriu por cima dela.
CHAMA = r"""{const de=tick;N.chamas=[];tick=dt=>{de(dt);const el=document.querySelector('#acaChama');
  if(el&&!el.hidden){if(N.chamas.at(-1)?.t!==el.textContent)N.chamas.push({t:el.textContent,s:0,tapa:false});N.chamas.at(-1).s+=dt;if(pmEstado.tela)N.chamas.at(-1).tapa=pmEstado.tela;}};}"""
CARTAS = "crtTela.trava=0;for(let n=0;n<200&&pmEstado.tela==='cartas';n++){const p=players.find(q=>crtFaltam(q)&&!crtVaga(q).pronto);if(!p)break;crtPega(p,Math.random()*3|0);}if(pmEstado.tela==='cartas')pedraMenuFecha();"
if __name__ == '__main__':
    n, semente, mapas = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3:] or TODOS
    with robo.jogo('prisao', semente=semente) as j:
        avisos = []; j.page.on('console', lambda m: avisos.append(m.text) if 'Som ' in m.text else None)
        j.page.mouse.click(640, 360); grupo(j, n, semente)
        assert j('acampamento&&!CT.ligado')
        j.passo(1.2); assert j('pmEstado.tela') == 'aca-abertura', 'Sem a história do começo'
        j.page.wait_for_timeout(200); j.foto(str(SAIDA/f'abertura-{n}.jpg'), interface=True)
        j("document.querySelector('#pm nav .ouro').click()"); assert not j("pmEstado.tela||''") and j('jornada.abriu') == 1
        j(CHAMA)
        for m in TODOS[:TODOS.index(mapas[0])]: j(f"jornada.voltas.{m}??=1;acaSoma=null")
        for mapa in mapas:
            assert j('acaDestino().id') == mapa, 'A mesa sugere '+j('acaDestino().id')
            j("for(const c of ['pri','des','esg','gel','flr'])delete N[c];if(N.segredo)N.flr=[1,2,3,4,5];N.feito=new Set();N.rota=[];N.pior=null;N.alvo=null;N.idas=0")
            # A descida é andada, como no jogo, e não chamada direto.
            j("players.forEach((p,i)=>p.pos.set((i-(players.length-1)/2)*.6,0,-6.4));{const b=window.__bot;window.__bot=(p,I)=>{I.mz=-1;return I};for(let i=0;i<400&&acampamento;i++)tick(1/60);window.__bot=b;}")
            assert j(f"pedraOnde()==='{mapa}'&&CT.ligado"), 'Não entrou em '+mapa
            nivel, ouro, ini = j('jorNivel()'), j('S.gold'), time.time()
            for _ in range(90):
                v = j(f'joga(20,{n})')
                if v.get('travou') or v['modo'] != 'play' or j('acampamento||N.fora||N.fugiu'): break
            fora = j('[N.fora||0,N.fugiu||0]')
            print(n, mapa, round(time.time()-ini), 's', 'nível', nivel, '>', j('jorNivel()'), 'ouro', ouro, '>', j('S.gold'), json.dumps(v, ensure_ascii=False), fora, flush=True)
            if not j('acampamento') or fora != [0, 0]: j.foto(str(SAIDA/f'erro-{n}-{mapa}.jpg'), interface=True)
            assert j('acampamento') and fora == [0, 0], 'Não voltou de '+mapa
            c = j('N.chamas.splice(0)'); assert len(c) == 1 and c[0]['s'] > 1.5 and not c[0]['tapa'], ('chama', c); print('   ', c[0], flush=True)
            assert j(f'jornada.chamas.{mapa}') == 1
            j.passo(2.5)
            assert j("pmEstado.tela") == 'aca-conto', j('pmEstado.tela')
            j.page.wait_for_timeout(200); j.foto(str(SAIDA/f'conto-{n}-{mapa}.jpg'), interface=True)
            j("document.querySelector('#pm nav .ouro').click()"); j.passo(.5)
            if mapa == 'floresta':
                assert j('pmEstado.tela') == 'aca-fim'
                j.page.wait_for_timeout(200); j.foto(str(SAIDA/f'fim-{n}.jpg'), interface=True)
                j("document.querySelector('#pm nav .ouro').click()"); j(CARTAS); j.passo(2)
            j(CARTAS); j.passo(.3)
            assert not j("pmEstado.tela||''"), 'Tela que não fecha: '+j('pmEstado.tela')
            # Gasta o ouro, como um grupo faria.
            j("for(const l of ACA_LOJA)while(acaCompra(l.id));acaLigaBonus()"); j.passo(.3)
        assert not j.erros and not avisos, avisos[:3]
        if mapas[-1] == 'floresta':
            j("acaAbre('aca-mapa')"); j.page.wait_for_timeout(200); j.foto(str(SAIDA/f'mesa-{n}.jpg'), interface=True)
    print('Campanha OK', n, flush=True)
