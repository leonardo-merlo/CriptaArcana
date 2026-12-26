"""Fotos do Skarn com e sem o acabamento, na mesma página e no mesmo instante.
    PYTHONUTF8=1 python estudos/skarn-prova/fotos.py PASTA"""
import sys, time
from pathlib import Path
from pagina import jogo
saida = Path(sys.argv[1]); saida.mkdir(parents=True, exist_ok=True)
LIGA = 'for(const n of ACB_ITENS)ACB[n]=%d;acbTick(0);'
t0 = time.time()
with jogo(semente=201) as j:
    print('abriu', round(time.time()-t0), 's')
    j('gelLutaSkarn();for(const p of players)p.invuln=1e9;')
    print(j('[X.room,S.mode,ACB,X.boss&&X.boss.type,X.boss&&X.boss.sob]'))
    # Entrada: um quadro a cada pedaço, até ele começar a luta.
    q = []
    for i in range(16):
        j.passo(.3); j.desenhar(); q.append((f'{(i+1)*.3:.1f} s', j._quadro(None, 640)))
    j.folha(saida/'entrada.jpg', q, 4)
    print('entrou', j('[X.boss.sob,X.boss.phase,acp.length]'))
    j.passo(2)
    for nome, foco in [('jogo', None), ('perto', ('X.boss.pos', 25, 8, .35, 1.6)), ('lado', ('X.boss.pos', 80, 8, .3, 1.6))]:
        j.foco = foco; par = []
        for n, v in [('antes', 0), ('depois', 1)]:
            j(LIGA % v); j.foto(saida/f'{nome}-{n}.jpg'); par.append((n, saida/f'{nome}-{n}.jpg'))
        j.folha(saida/f'{nome}.jpg', par, 2)
    print('chamadas', j('[renderer.info.render.calls,renderer.info.render.triangles]'))
print('fim', round(time.time()-t0), 's')
