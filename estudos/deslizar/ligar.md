# O personagem contorna o que está no caminho

**Situação:** pronto em cópia, em 26/12/2026, sobre o commit 23c750e. Não está no `testar.html` nem no `index.html`. Falta o aviso para ligar e o ok do Léo em movimento.

## O que era a travada
O personagem parava em dois lugares:
- Na quina de um móvel com a parede ou com outro móvel.
- Em parede diagonal. Na tela ela é lisa, mas por dentro é feita de degraus quadrados de 1 passo, e ele encaixava em cada degrau.

## O que muda
`desliza.js` olha se dá para seguir no rumo pedido contornando por um dos lados, até 2,7 passos. Se dá, ele contorna, sempre na velocidade normal ou menor. Se é parede de frente ou canto sem saída, fica parado.

Vale só para jogador andando. Não entra em esquiva, investida, empurrão, golpes, nem nos inimigos.

Efeito que se percebe: quem empurra a parede bem ao lado de uma porta aberta é levado para dentro dela.

## Medidas
Rumos sorteados. Parada evitável é aquela com caminho curto ao lado, achado por uma busca no piso que não usa a conta do ajuste.

| Mapa | Rumos | Antes | Agora |
|---|---|---|---|
| Prisão | 400 | 15 | 0 |
| Esgotos | 360 | 17 | 4 |
| Geleira | 240 | 33 | 6 |
| Deserto | 240 | 30 | 3 |
| Os quatro, com 4 jogadores | 840 | 75 | 23 |

- Nenhum tremor. Ninguém saiu do piso nem passou a entrar mais nos móveis do que antes, e nenhum passo do ajuste passou da velocidade normal.
- Golpes, poderes, esquiva e inimigos: resultado idêntico com o ajuste desligado e ligado, com o jogador sem andar (`iguais.py`, quatro mapas).
- O robô terminou os quatro mapas com 1 e 4 jogadores, e o caminho acampamento, mapa e volta.
- Custo: cerca de 0,13 ms por jogador no quadro em que está contornando, com outros testes rodando.

**Continua parando:** no vão entre os bancos da Capela do Lodo. Ele cabe na entrada, mas o fundo é estreito demais para passar. Para resolver é preciso mudar o lugar dos bancos.

## Como montar, testar e ligar
- `node montar.mjs esgotos` gera `esgotos.html`. `LIGADO=<arquivo> node montar.mjs` grava o `testar.html` como ficaria.
- `PYTHONUTF8=1 python medir.py mapa rumos jogadores`, `iguais.py mapa` e `mapa.py mapa sala foto.png` (planta com os pontos de parada).
- Para ligar: copiar `desliza.js` para `src/personagens/`, pôr depois de `personagens/jogadores.js` em `src/ordem.json` e aplicar as duas trocas de `trocas.mjs`. O ajuste só age no `testar.html` (`emTeste`). Depois, acrescentar o contorno à ficha dos heróis.
