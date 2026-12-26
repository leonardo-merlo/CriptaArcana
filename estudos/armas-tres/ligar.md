# Espada, adagas e cajado, versão 2

Situação em 25/12/2026: **ligadas ao `testar.html`**, marcadas "em teste", sobre o commit `679a3ce`. Esperam o ok do Léo em movimento.

Base: imagens da [espada](../../docs/referencias/espada-v2.png), das [adagas](../../docs/referencias/adagas-v2.png) e do [cajado com grimório](../../docs/referencias/grimorio-v2.png). Resultado: [comparação](comparacao.jpg), que mostra também o martelo, o arco, a lança e a foice.

## O que mudou

- **Espada:** lâmina com fio e sulco fundo aceso, guarda grossa, couro enrolado no cabo. 1.620 triângulos.
- **Escudo:** tábuas de madeira, aro com rebites e centro facetado. Saiu a estrela, que não está na imagem. 2.080 triângulos.
- **Adagas:** lâmina inteira em vez de pedaços, veio roxo fundo, guarda em anel e rebites. 1.908 triângulos cada.
- **Cajado:** couro em espiral, anéis dourados e chifres mais largos em volta da safira. 3.884 triângulos.
- **Grimório:** capa com moldura, cantos e fechadura, maço de folhas em camadas e runas nas páginas. 3.896 triângulos no arquivo.
- Golpes, alcance, tempos, dano, poderes e som não mudaram.

## Como ligar

1. Copie o conteúdo de `estudos/armas-tres/novos/` para a raiz. São três arquivos novos: nada é substituído.
2. Rode `git apply estudos/armas-tres/ligacoes.patch`. Ele mexe em `build.mjs`, `src/ordem.json` e `src/inimigos/formas-pedra.js`.
3. Rode `node build.mjs --testar`.

Os modelos novos só aparecem no `testar.html`.

## Conferido

- `combate-v2`, `avisos`, `expedicao`, `armas-novas` e `retomada` passaram no `testar.html` da cópia.
- O pacote foi aplicado em um clone limpo e gerou o mesmo `testar.html` que passou nos testes.
- Por fotos, sem erro no navegador: golpes, defesa e caminhada com Dara na espada, Kael nas adagas e Nix no cajado, e as três armas com Toran.

## Conferido ao ligar

- `combate-v2`, `avisos`, `expedicao`, `armas-novas`, `retomada`, `cartas` e `testar` passaram, já com o jogo mais leve e as imagens das cartas.
- As armas novas não pedem material novo: nada a acrescentar em `leveAquece`.
- Velocidade em 1920 por 1080, quatro jogadores atacando com essas armas. O tempo oscila de uma medida para outra:

| Medida | Antes | Agora |
|---|---|---|
| Prisão, sala mais lenta | 39,8 ms | 42,3 ms |
| Geleira, sala mais lenta | 37,3 ms | 40,6 ms |
| Cena parada, três rodadas | 28,7, 30,0 e 28,6 ms | 18,9, 25,1 e 23,9 ms |

Lutando ficou um pouco mais lento e parado ficou mais rápido, então a medida não prova diferença. A luta não se repete igual entre as duas páginas. Roteiro em [medir-velocidade.py](medir-velocidade.py).

## Não conferido

- Os outros personagens com essas armas, e uma partida jogada por uma pessoa.

## O que ainda difere da imagem

- As adagas são maiores, no tamanho que o golpe já usa.
- O veio das adagas brilha menos que o de hoje, por ficar dentro da lâmina.
- O livro é maior e as folhas são mais grossas.
- O escudo parece mais escuro longe das tochas.
