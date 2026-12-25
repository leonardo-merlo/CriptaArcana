# Base do mapa contínuo

**Situação:** o Léo aprovou a prova da Portaria com a Galeria (`jogar.html`, 24/12/2026). Agora um mapa por vez, em cópia: Deserto, Prisão, Esgotos e Geleira prontos para ele jogar, falta o ok dele em cada um. Nada disso está no `testar.html` nem no `index.html`.

- Montar: `node estudos/mapa-continuo/montar.mjs deserto` gera `deserto.html`, que abre direto no mapa. O código do jogo vem do commit fixo escrito em `montar.mjs` (`BASE=<commit>` troca). Se um trecho tiver mudado, a montagem para e diz qual. A partida e as cartas guardadas são separadas das outras.
- Testar, dentro desta pasta e com `PYTHONUTF8=1`:
  - `python provar-mapa.py deserto caminhos grupo retoma medir`
  - `python jornada.py deserto 4 1` joga o mapa inteiro com lutas (jogadores, sementes; semente ímpar usa o segredo)
  - `python link.py deserto foto.jpg` abre o arquivo como o Léo abre
- `provar.py` é o teste da prova antiga e vale só para `jogar.html`.

- Para experimentar já ligada ao jogo: `LIGADO=<arquivo> node montar.mjs` grava o `testar.html` como ele ficaria.
- A Prisão tem quatro plantas: `PLANTA=0` a `PLANTA=3` escolhe a do teste.

## Ao ligar no jogo de verdade
- Usar `LIGACOES` e `NOVOS`, de `ligacoes.mjs`. Deixar de fora `SO_COPIA`, que só separa a partida guardada das cópias. Assim a chave continua a do `testar.html`, e `retomada.py` passa sem mudança.
- Em `tests/testar.py`, no trecho "Porta", trocar `j.passo(2.2); k.up('w'); j.passo(.6)` por `j.passo(8); k.up('w'); j.passo(6)`: agora há uma escada e a espera de 5 segundos. Com essa troca ele passou, com a base ligada em uma pasta à parte.
- O pacote da Floresta (`estudos/floresta/ligacoes.patch`) encaixa por cima desta versão, conferido em 25/12/2026.

## Como funciona
- **A sala em que se luta fica sempre no ponto zero e na altura zero.** Ao entrar em outra sala, o mapa inteiro se desloca junto com o grupo, a câmera e os efeitos, e nada se move na tela. Por isso ondas, eventos, segredos e chefes não precisam de coordenadas novas.
- Cada sala é dona do próprio piso, obstáculos, luzes, grades e pintura do chão. A sala atual e as vizinhas ficam montadas.
- `chaoY(x, z)` diz a altura do piso. Fora da sala atual, jogador, câmera, mira, projéteis, faíscas e efeitos somam essa altura.
- A passagem deixa de ser piso durante a luta e volta a ser na vitória.
- Sala com luta espera o grupo por 5 segundos a partir do primeiro que entra. Depois traz quem ficou e fecha.
- Entre salas sem luta, a sala atual passa a ser a de quem está andando. Quem parou há mais de 2 segundos não conta.
- Com a passagem aberta, quem anda não se afasta mais de 13 passos do centro do grupo. Quem está parado longe é trazido depois de 1,5 segundo. Se quem anda chega ao limite, os parados a mais de 13 passos dele também são trazidos, mesmo com ele na escada.

## Como pôr outro mapa
O que cada mapa declara está em [docs/mapa-continuo-base.md](../../docs/mapa-continuo-base.md). O Deserto, em `novos/continuo-mapas.js`, é o exemplo completo. As trocas de texto nos arquivos do jogo ficam em `ligacoes.mjs`.

## Detalhes da base
- A última sala visitada fica guardada pronta (até três), para voltar sem engasgo.
- Obstáculo criado durante a luta passa a ser da sala em que nasceu (`ctColhe`). Obstáculo que some tem `se()`, como a areia da escada secreta.
- Segredo achado chama `ctRefaz()` em vez de montar a sala de novo.
- As peças paradas de um caminho são juntadas em uma malha só (`ctJunta`). Isso tirou o peso extra do Pórtico do Sol.
- O letreiro de um caminho some para quem já está na boca dele.
- As saídas para outro mapa continuam sendo a porta com marca no chão.

## Velocidade no Deserto, 24/12/2026
1920x1080, 4 jogadores, 6 inimigos, Intel UHD, com outros trabalhos rodando. Tempo mediano por quadro, em ms:

| Sala | `testar.html` | Salas ligadas |
|---|---|---|
| Vale das Dunas | 36,1 | 28,2 |
| Mar de Dunas | 35,8 | 38 |
| Pórtico do Sol | 36 | 35,9 |
| Galeria das Lanças | 37,6 | 37,2 |
| Câmara dos Sarcófagos | 47,2 | 50,4 |
| Santuário de Sekhet | 41,3 | 31,3 |

As diferenças pequenas são do computador ocupado: leia como empate. Trocar de sala andando custa de 14 a 20 ms, uma vez. Montar uma sala nova ao fundo custa até 64 ms em um quadro, depois da vitória. Na entrada do mapa as salas levam menos tempo que antes.

## Velocidade na Prisão, 25/12/2026
Mesma medida e mesmo computador ocupado, na primeira planta. Tempo mediano por quadro, em ms:

| Sala | `testar.html` | Salas ligadas |
|---|---|---|
| Portaria | 38,1 | 36,4 |
| Galeria | 44,7 | 50,7 |
| Celas | 43,3 | 52,2 |
| Ossário | 36,7 | 43,2 |
| Forja | 41,3 | 43,6 |
| Capela | 35,8 | 55,2 |
| Mercado | 37,6 | 38,7 |
| Cofre | 35,8 | 45,6 |
| Tribunal | 34,9 | 52,7 |
| Arena | 43 | 47,1 |

A Prisão ligada pesa mais que a de hoje. Desligando as vizinhas e os corredores na mesma página, o desenho cai de 25 para 19 ms na Capela, de 33 para 26 no Tribunal e de 32 para 20 nas Celas. O peso está dividido entre salas vizinhas e corredores, sem um culpado só. Trocar de sala andando custa de 21 a 49 ms, uma vez, e montar uma sala ao fundo custa até 88 ms em um quadro.

## Velocidade nos Esgotos e na Geleira, 25/12/2026
Mesma medida, em ms:

| Esgotos | `testar.html` | Ligadas | Geleira | `testar.html` | Ligadas |
|---|---|---|---|---|---|
| Boca do Ralo | 37,9 | 43,9 | Acampamento | 30,7 | 47,5 |
| Galeria do Canal | 37,9 | 50,1 | Encosta | 33,5 | 43,3 |
| Cisterna Antiga | 33,1 | 32,3 | Refúgio | 28,8 | 47,2 |
| Ninho dos Ratos | 38,1 | 35,6 | Cemitério | 32,1 | 38,5 |
| Capela do Lodo | 39,3 | 33,2 | Lago | 34,2 | 44,9 |
| Cisterna dos Afogados | 44,2 | 38,9 | Coroa | 34,6 | 43,9 |

Os Esgotos ficam em empate, com a Galeria mais pesada. A Geleira pesa mais em todas as salas. Montar uma sala ao fundo chegou a 237 ms em um quadro nos Esgotos e 210 na Geleira, uma vez.

## Teste das portas dos Esgotos
`tests/esgotos-portas.py` passa no `index.html` e falha no `testar.html` porque a tela de cartas abre e pausa o jogo, e o roteiro não escolhe carta. O teste está desatualizado, não é defeito do jogo. Com as salas ligadas ele não se aplica: quem confere os caminhos é `provar-mapa.py esgotos caminhos`.
