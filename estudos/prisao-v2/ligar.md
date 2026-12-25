# Corrompido, Executor, Esqueleto, Carcereiro e Necromante, versão 2

Situação em 24/12/2026: **ligados ao `testar.html`**, marcados "em teste", sobre o commit `baf5fdb`. Esperam o ok do Léo em movimento.

Base: imagens do [Corrompido](../../docs/referencias/corrompido-v2.png), do [Executor](../../docs/referencias/executor-v2.png), do [Esqueleto](../../docs/referencias/esqueleto-v2.png), do [Carcereiro](../../docs/referencias/carcereiro-v2.png), da [ruptura](../../docs/referencias/carcereiro-ruptura-v2.png) e do [Necromante](../../docs/referencias/inimigos-v1.png). Resultado: [comparação](comparacao.jpg).

## O que mudou

- **Corrompido:** corpo com músculos, rosto novo, túnica rasgada em camadas e punho de cristais lapidados. 17.841 triângulos.
- **Executor:** pele cinza e capuz preto, como na imagem. Ombreiras com moldura dourada, lâmina com espessura e fechadura. 17.595 triângulos.
- **Esqueleto:** costelas e bacia de verdade, cachecol, ombreira de couro, saiote e faixa vermelha em duas pontas. 23.319 triângulos.
- **Carcereiro:** armadura de ferro em placas, mãos com dedos. Na ruptura, corpo de blocos de rocha com veios de lava. 73.126 triângulos no arquivo, somando as duas formas. Só uma aparece por vez.
- **Necromante, só retoque:** braço de osso com punho enfaixado dentro das mangas, costas com capa bordada, pregas e estola, roxo mais escuro. Continua feito por código.
- Golpes, tempos, vida, dano e som não mudaram.

## Como ligar

1. Copie o conteúdo de `estudos/prisao-v2/novos/` para a raiz. São nove arquivos novos: nada é substituído.
2. Rode `git apply estudos/prisao-v2/ligacoes.patch`. Ele mexe em `build.mjs`, `src/ordem.json` e, em `src/inimigos`, em `esgotos-quadrupede.js`, `formas-pedra.js` e `modelos-pedra.js`.
3. Rode `node build.mjs --testar` e `node build.mjs`.

O `index.html` continua com os modelos atuais.

## Conferido

Por fotos no jogo: corpo, marcha, golpes, atordoado e queda de Corrompido, Executor e Esqueleto; corpo, marcha, magia e atordoado do Necromante; corpo, luta nas três fases, ruptura e queda do Carcereiro na forma de rocha. Sem erro no navegador.

O pacote foi aplicado em um clone limpo e as duas páginas foram geradas. No `testar.html`, `combate-v2` e `expedicao` passaram nesse clone. `avisos` passou na cópia anterior, com o mesmo código e um detalhe a menos na sobrancelha do Carcereiro. No `index.html`, `combate-v2` passou.

Peso em 1920 por 1080, neste notebook. O tempo oscila alguns milésimos de uma medida para outra:

| Cena | Triângulos antes | Triângulos agora | Desenho antes | Desenho agora |
|---|---|---|---|---|
| 4 Corrompidos e 4 Esqueletos | 217 mil | 436 mil | 23 a 28 ms | 25 a 26 ms |
| 4 Executores e 4 Necromantes | 246 mil | 386 mil | 28 a 33 ms | 25 a 28 ms |
| Carcereiro sozinho | 125 mil | 181 mil | 21 a 24 ms | 18 a 21 ms |
| Carcereiro na ruptura | 116 mil | 173 mil | 14 a 22 ms | 14 a 17 ms |

## Conferido ao ligar

- `combate-v2`, `avisos`, `expedicao`, `cartas` e `retomada` passaram no `testar.html`.
- Uma partida simulada de quatro jogadores, com som, foi da Prisão à Sekhet: 28 salas, sem travar.
- A queda do Necromante e os sete inimigos misturados com quatro jogadores, por fotos.
- O cinza do Executor e do Carcereiro ficou mais frio, só na cor deles.

## Não conferido

Uma partida jogada por uma pessoa.

## O que ainda difere da imagem

- Colado em uma tocha, o cinza do Executor e do Carcereiro ainda puxa para o marrom.
- O Executor segura a lâmina maior que na imagem, com o tamanho que o golpe já usa.
- O Carcereiro é mais largo e tem as pernas mais curtas, para manter o tamanho e o alcance de hoje.
- Na ruptura, os blocos de rocha são mais soltos que na imagem.
- O roxo do Necromante ainda aparece mais claro que na imagem quando a luz bate de frente.
