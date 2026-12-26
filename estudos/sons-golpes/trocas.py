"""Tira o resto de coisinhas caindo dos golpes do jogador. Troca exata, linha por linha, e para se o jogo mudou no trecho.

    python estudos/sons-golpes/trocas.py <pasta do jogo>
"""
from pathlib import Path
import sys
R, A, L = 'audio-receitas.js', 'audio-armas-novas.js', 'audio-alvorada.js'
# (arquivo, som, trecho que sai, trecho que entra)
TROCAS = [
    (R, 'acerto-osso', "k.graos(4,.14,em=>k.modos(1100+900*k.sorte(),'osso',.03,.16,{em:.04+em}));", ''),
    # O brilho que acompanha o acorde é contínuo. Em gotas soltas, parecia algo caindo depois do disparo.
    (R, 'cajado-disparo', "k.graos(9,.5,em=>k.ton(f*[2,3,4,5][Math.floor(k.sorte()*4)],.16,.05,{em:.1+em,at:.006}),1);", "k.ton(f*2,.5,.05,{em:.06,at:.08});k.ton(f*3,.4,.03,{em:.08,at:.09});"),
    (R, 'safira-impacto', "k.graos(6,.24,em=>k.modos(2300+2200*k.sorte(),'vidro',.1,.09,{em:.02+em}));", ''),
    (R, 'poder-4', "k.graos(8,.7,em=>k.modos(1760+1500*k.sorte(),'vidro',.16,.05,{em,at:.007}),1);", ''),
    (R, 'poder-10', "k.graos(9,1.1,em=>k.rui(.018,.28,{de:4200+3000*k.sorte(),q:2,em:.2+em}),1);", ''),
    (R, 'raio', "k.graos(4,.18,em=>k.rui(.01,.45,{de:5000+3000*k.sorte(),q:1,em:.05+em}),1);", ''),
    # Uma rachadura só, com o tinido do gelo preso nela.
    (R, 'gelo-quebra', "k.graos(18,.58,(em,f)=>k.modos(4300-2500*f+900*k.sorte(),'vidro',.12,.2*(1-.6*f),{em:.01+em}));", "k.modos(2050,'vidro',.26,.3);k.modos(3100,'vidro',.16,.16);"),
    (R, 'meteoro-impacto', "k.graos(12,.7,em=>k.rui(.05,.4,{de:500+1300*k.sorte(),q:2.6,em:.08+em}));k.pulsa(23,.8).rui(", 'k.rui('),
    (R, 'espada-celeste', "k.graos(7,.4,em=>k.rui(.03,.25,{de:900+1500*k.sorte(),q:3,em:.05+em}));", ''),
    (R, 'explosao-rubi', "k.graos(9,.38,em=>k.modos(1700+1900*k.sorte(),'vidro',.11,.11,{em:.03+em}));", ''),
    (A, 'martelo-golpe', "k.graos(5,.16,em=>k.modos(2100+1700*k.sorte(),'vidro',.07,.1,{em:.02+em}));", ''),
    (A, 'martelo-esmaga', "k.graos(9,.34,em=>k.rui(.03,.42,{de:700+1500*k.sorte(),q:1.6,em:.03+em}));", ''),
    (A, 'martelo-esmaga', "k.graos(14,.6,em=>k.modos(1500+2700*k.sorte(),'vidro',.14,.13,{em:.03+em}));", ''),
    (A, 'martelo-avalanche', "k.graos(16,.7,em=>k.modos(1700+2100*k.sorte(),'vidro',.08,.09,{em}),1);", ''),
    (A, 'arco-lua', "k.graos(12,1.1,em=>k.modos(2100+2300*k.sorte(),'vidro',.16,.05,{em:.12+em}),1);", ''),
    # Lança: três cliques seguidos depois do golpe viram um encaixe só.
    (L, 'lanca-recolhe', "for(let i=0;i<3;i++){k.rui(.01,.5,{de:2400+900*i,q:2,em:.035*i});k.modos(1300+420*i,'placa',.07,.2,{em:.035*i});}", "k.rui(.01,.5,{de:2400,q:2});k.modos(1300,'placa',.07,.2);"),
    (L, 'lanca-estandarte', "k.graos(14,.7,em=>k.modos(2300+1900*k.sorte(),'vidro',.16,.05,{em:.06+em}));", ''),
    (L, 'lanca-queda', "k.graos(10,.35,em=>k.rui(.03,.32,{de:900+1500*k.sorte(),q:1.6,em:.03+em}));", ''),
    # Foice: depois do contato, um tinido só da corrente. Ela continua correndo solta apenas no arremesso e no giro.
    (L, 'corrente-fisga', "elos(k,5,.12,.14,.03);", ''),
    (L, 'corrente-puxa', "elos(k,17,.32,.14);", "k.modos(1900,'placa',.09,.2);"),
    (L, 'foice-elo', "elos(k,22,.55,.14);", "k.modos(1900,'placa',.12,.2);"),
    (L, 'foice-elo-quebra', "k.graos(16,.4,em=>k.modos(1500+2400*k.sorte(),'vidro',.12,.12,{em:.01+em}));elos(k,10,.3,.16,.03);", "k.modos(1700,'vidro',.2,.22);k.modos(1900,'placa',.1,.2);"),
]
SONS = list(dict.fromkeys(t[1] for t in TROCAS))
if __name__ == '__main__':
    raiz = Path(sys.argv[1])
    textos = {f: (raiz/'src/core'/f).read_bytes().decode('utf8') for f in {t[0] for t in TROCAS}}
    for f, som, de, para in TROCAS:
        t = textos[f]; i = t.index(f"'{som}':["); j = t.index(de, i)
        assert t.count(de) == 1 and "\n  }],\n" not in t[i:j].replace('\r', ''), (som, 'mudou')
        fim = j+len(de)
        # Linha que ficou vazia sai inteira.
        a, b = t.rindex('\n', 0, j)+1, t.index('\n', fim)+1
        textos[f] = t[:a]+t[b:] if not (t[a:j]+para+t[fim:b]).strip() else t[:j]+para+t[fim:]
    for f, t in textos.items(): (raiz/'src/core'/f).write_bytes(t.encode('utf8'))
    print(len(SONS), 'sons alterados')
