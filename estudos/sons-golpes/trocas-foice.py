"""Foice: a corrente deixa de tilintar em elos soltos e dá um tinido só, como o puxão que o Léo já ouviu. Rode depois de trocas.py.

    python estudos/sons-golpes/trocas-foice.py <pasta do jogo>
O giro ganha nome próprio, porque o Carcereiro usa corrente-gira como aviso de golpe, e o aviso não muda.
"""
from aplica import aplica
A, P = 'core/audio-alvorada.js', 'personagens/armas-alvorada.js'
aplica([
    (A, 'corrente-lanca', "elos(k,15,.26,.15);", "k.modos(1900,'placa',.1,.2);", 1),
    (A, 'corrente-roda', "elos(k,4,.2,.08);", "k.modos(1900,'placa',.07,.1);", 1),
    (A, None, "    'corrente-roda':[", "    'foice-gira':[.62,1.15,{v:2,pri:2,min:.1},k=>{k.pulsa(9,.8).rui(.52,.8,{de:500,ate:1300,q:1.6,at:.1});k.modos(1900,'placa',.09,.1);}],\n    'corrente-roda':[", 1),
    (P, None, "vento:'corrente-gira'", "vento:'foice-gira'", 5),
])
