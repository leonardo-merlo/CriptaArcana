"""Tira o resto de coisinhas caindo das pancadas de inimigos e chefes. Os avisos e as quedas na morte ficam.

    python estudos/sons-golpes/trocas-inimigos.py <pasta do jogo>
Independe de trocas.py. Para sem gravar nada se o jogo mudou no trecho.
"""
from pathlib import Path
import re, sys
R, S = 'core/audio-receitas.js', 'inimigos/deserto-sekhet.js'
# (arquivo, som, trecho que sai, trecho que entra)
TROCAS = [
    (R, 'corrompido-impacto', "k.graos(8,.32,em=>k.rui(.025,.3,{de:800+1500*k.sorte(),q:3,em:.04+em}));", ''),
    (R, 'machado-impacto', "k.graos(9,.4,em=>k.rui(.03,.32,{de:900+1700*k.sorte(),q:3,em:.05+em}));", ''),
    # A corrente bate de uma vez, com um tinido grave.
    (R, 'corrente-impacto', "k.graos(15,.36,(em,f)=>k.modos(850+1500*k.sorte(),'placa',.13,.26*(1-.5*f),{em}));", "k.modos(880,'placa',.3,.32);k.modos(1430,'placa',.16,.2);"),
    (R, 'onda-chao', "k.graos(20,.8,em=>k.rui(.03,.55,{de:520+1500*k.sorte(),q:3,em}),1);", ''),
    ('inimigos/deserto-mumia.js', 'mumia-bate', "k.graos(6,.35,em=>k.modos(900+700*k.sorte(),'osso',.05,.28,{em:.04+em}),1);", ''),
    ('inimigos/deserto-mumia.js', 'mumia-pedras', "k.graos(11,.4,em=>k.modos(760+800*k.sorte(),'osso',.05,.3,{em}),1);", "k.modos(820,'osso',.12,.5);k.modos(1250,'osso',.08,.3);"),
    (S, 'sekhet-bate', "k.graos(8,.5,em=>k.modos(900+900*k.sorte(),'osso',.06,.22,{em:.05+em}),1);", ''),
    (S, 'sekhet-areia', "k.graos(6,.3,em=>k.rui(.03,.3,{de:2800,q:1.6,em:.1+em}));", ''),
    ('inimigos/deserto-escaravelho.js', 'escaravelho-quebra', "k.graos(7,.25,em=>k.rui(.03,.35,{de:2600,q:1.6,em}));", "k.modos(1100,'osso',.07,.35);"),
    ('inimigos/deserto-escorpiao.js', 'escorpiao-corta', "k.graos(4,.2,em=>k.modos(1100,'osso',.04,.3,{em}),1);", "k.modos(1100,'osso',.06,.35);"),
    ('inimigos/geleira-skarn.js', 'skarn-esmaga', "k.graos(9,.5,em=>k.modos(1300+1500*k.sorte(),'osso',.08,.24,{em:.05+em}),1);", ''),
    ('inimigos/geleira-skarn.js', 'skarn-racha', "k.graos(14,.55,em=>k.modos(1700+1700*k.sorte(),'osso',.09,.3,{em}),1);", "k.modos(1700,'osso',.16,.5);k.modos(2500,'osso',.1,.3);"),
    # Carcereiro contra a parede: uma batida de metal, em vez de cinco quiques.
    ('inimigos/sentinelas.js', None, "pedraSom(parede?'queda-metal':'passo-pedra'", "pedraSom(parede?'bloqueio':'passo-pedra'"),
]
SONS = [t[1] for t in TROCAS if t[1]]
if __name__ == '__main__':
    raiz = Path(sys.argv[1])/'src'
    textos = {f: (raiz/f).read_bytes().decode('utf8') for f in {t[0] for t in TROCAS}}
    for f, som, de, para in TROCAS:
        t = textos[f]; assert t.count(de) == 1, (som, 'mudou')
        j = t.index(de); fim = j+len(de)
        assert not som or re.findall(r"'([\w-]+)':\[", t[:j])[-1] == som, (som, 'fora do lugar')
        a, b = t.rindex('\n', 0, j)+1, t.index('\n', fim)+1
        textos[f] = t[:a]+t[b:] if not (t[a:j]+para+t[fim:b]).strip() else t[:j]+para+t[fim:]
    for f, t in textos.items(): (raiz/f).write_bytes(t.encode('utf8'))
    print(len(SONS), 'sons alterados, e a batida do Carcereiro na parede')
