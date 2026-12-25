# Espada, adagas e cajado, versão 2

Situação em 25/12/2026: prontas em cópia, **fora do jogo**, sobre o commit `11daeaf`. Esperam o ok do Léo em movimento.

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

## Não conferido

- Velocidade com quatro jogadores. O notebook estava ocupado com outros testes.
- Os outros personagens com essas armas, e uma partida jogada por uma pessoa.

## O que ainda difere da imagem

- As adagas são maiores, no tamanho que o golpe já usa.
- O veio das adagas brilha menos que o de hoje, por ficar dentro da lâmina.
- O livro é maior e as folhas são mais grossas.
- O escudo parece mais escuro longe das tochas.
