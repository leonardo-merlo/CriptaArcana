"""Floresta: tira o resto de coisinhas caindo das pancadas da Sylvara, do Ent e do Javali. Os avisos e as quedas na morte ficam.

    python estudos/sons-golpes/trocas-floresta.py estudos/floresta/novos     nos arquivos da Floresta em cópia
    python estudos/sons-golpes/trocas-floresta.py .                          se ela já estiver em src
"""
from aplica import aplica
S, J, E = 'inimigos/floresta-sylvara.js', 'inimigos/floresta-javali.js', 'inimigos/floresta-ent.js'
aplica([
    (S, 'syl-bate', "k.graos(12,.5,em=>k.modos(420+500*k.sorte(),'osso',.05,.28,{em:.04+em}),1);", "k.modos(420,'osso',.14,.4);", 1),
    (S, 'syl-raizes', "k.graos(24,.9,em=>k.modos(360+520*k.sorte(),'osso',.05,.3,{em:.03+em}));", "k.modos(380,'osso',.16,.45);k.modos(640,'osso',.1,.25);", 1),
    (S, 'syl-pes', "k.graos(7,.3,em=>k.modos(520+420*k.sorte(),'osso',.04,.24,{em:.02+em}));", "k.modos(560,'osso',.1,.35);", 1),
    (J, 'javali-bate', "k.graos(8,.35,em=>k.rui(.03,.3,{de:1900,q:1.4,em:.05+em}));", '', 1),
    (E, 'ent-varre', "k.graos(8,.35,em=>k.rui(.03,.25,{de:1800,q:1.4,em:.1+em}));", '', 1),
])
