"""Prova da página do Skarn.
    PYTHONUTF8=1 python estudos/skarn-prova/provar.py luta 1     luta inteira, 1 a 4 jogadores, com vitória
    PYTHONUTF8=1 python estudos/skarn-prova/provar.py som        o som novo, isolado, nas duas versões
"""
import importlib.util, json, sys
from pagina import jogo, RAIZ
# Há dois arquivos com o nome jornada.py. O que joga a luta é o de tests/.
_f = importlib.util.spec_from_file_location('jornada_do_jogo', RAIZ/'tests/jornada.py'); jornada = importlib.util.module_from_spec(_f); _f.loader.exec_module(jornada)

def luta(n=1):
    with jogo(semente=200+n) as j:
        avisos = []; j.page.on('console', lambda m: avisos.append(m.text) if 'Som ' in m.text else None)
        guarda = '{"v":1,"prova":"nao mexer"}'
        j.page.evaluate("v=>{for(const k of ['cripta-arcana-expedicao-teste','cripta-arcana-v2'])localStorage.setItem(k,v)}", guarda)
        j.page.mouse.click(640, 360); j(jornada.PREPARA); j("pedraAjustes.nivel='normal'")
        j("window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;tick(1/60);")
        j(f"for(let i=0;i<{n-1};i++)pedraEntra(i);const corpos=['','grum','lira','kael'];for(const p of players){{pedraTrocaCorpo(p,corpos[p.slot]);pedraArma(p,[0,3,2,5][p.slot]);}}")
        j('gelLutaSkarn()')
        # Antes de a sombra trazê-lo ele não pode aparecer. Depois da entrada a luz volta ao normal.
        visto = j("(()=>{let v=0,luz=0;for(let i=0;i<330;i++){tick(1/60);const e=X.boss;if(e&&!e.acordou&&e.sob&&e.mesh.visible)v++;if(e&&!e.chegou&&e.mesh.visible)v++;}return [v,ACB.quer,X.boss.sob]})()")
        assert visto == [0, 0, False], visto
        for _ in range(20):
            v = j(f'joga(20,{n})')
            if v.get('travou') or v['modo'] != 'play' or j('X.cleared.has(5)'): break
        fase = j('[X.boss?.type,X.boss?.phase,X.boss?.dead,acp.length]'); print(n, 'jogador(es)', json.dumps(v, ensure_ascii=False), fase)
        assert fase[:3] == ['skarn', 2, True], 'O chefe precisa cair depois da segunda fase'
        if v['modo'] == 'play': v = j(f'joga(30,{n})')
        assert v['modo'] == 'end', 'A saída encerra a partida'
        assert j.page.evaluate("['cripta-arcana-expedicao-teste','cripta-arcana-v2'].map(k=>localStorage.getItem(k))") == [guarda]*2, 'A partida do testar.html não muda'
        assert not avisos and not j('renderer.getContext().isContextLost()'), avisos[:3]
    print('luta', n, 'OK')

def som():
    with jogo(semente=3) as j:
        r = j.page.evaluate("""async()=>__J(`(async()=>{const mede=async(nome,i)=>{const b=await pedraRende(nome,i),d=b.getChannelData(0),sr=b.sampleRate;let pico=0,s=0,fim=0;d.forEach((x,k)=>{const a=Math.abs(x);pico=Math.max(pico,a);s+=x*x;if(a>.002)fim=k;});
          return [nome,i,'pico '+pico.toFixed(3),'médio '+Math.sqrt(s/d.length).toFixed(4),'dura '+(fim/sr).toFixed(2)+' s'];};
          return [await mede('skarn-gelo',0),await mede('skarn-gelo',1),await mede('skarn-esmaga',0),await mede('skarn-mergulha',0)];})()`)""")
        for x in r: print(*x)
        # Os dois últimos já são do jogo e servem só de comparação.
        assert all(.01 < float(x[2].split()[1]) <= 1 for x in r if x[0] == 'skarn-gelo')
    print('som OK')
if __name__ == '__main__':
    {'luta': lambda: luta(int(sys.argv[2]) if len(sys.argv) > 2 else 1), 'som': som}[sys.argv[1]]()
