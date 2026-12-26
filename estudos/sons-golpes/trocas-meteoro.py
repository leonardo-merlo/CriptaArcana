"""Meteoro: sai a batida afinada de tambor que abria o impacto. O peso passa a ser um estrondo grave de ruído, sem nota. Rode por último.

    python estudos/sons-golpes/trocas-meteoro.py <pasta do jogo>
O assobio da queda, que anuncia o meteoro, é o poder-12 e não muda.
"""
from aplica import aplica
aplica([('core/audio-receitas.js', 'meteoro-impacto', "k.rui(.05,1,{de:1900,q:.4});k.baque(96,1,1.2,{ate:26});", "k.rui(.05,1,{de:1900,q:.4});k.rui(1.1,10,{de:230,ate:55,q:.6,filtro:'lowpass',at:.006});", 1)])
