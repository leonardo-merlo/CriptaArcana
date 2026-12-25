# Base do mapa contínuo

**Situação:** o Léo aprovou a prova da Portaria com a Galeria (`jogar.html`, 24/12/2026). Agora um mapa por vez, em cópia: Deserto, Prisão, Esgotos e Geleira prontos para ele jogar, o Léo jogou o Deserto e gostou (25/12/2026), e falta o ok dele na Prisão, nos Esgotos e na Geleira. Nada disso está no `testar.html` nem no `index.html`.

- Montar: `node estudos/mapa-continuo/montar.mjs deserto` gera `deserto.html`, que abre direto no mapa. O código do jogo vem do commit fixo escrito em `montar.mjs` (`BASE=<commit>` troca). Se um trecho tiver mudado, a montagem para e diz qual. A partida e as cartas guardadas são separadas das outras.
- Testar, dentro desta pasta e com `PYTHONUTF8=1`:
  - `python provar-mapa.py deserto caminhos grupo retoma medir`
  - `python jornada.py deserto 4 1` joga o mapa inteiro com lutas (jogadores, sementes; semente ímpar usa o segredo)
  - `python link.py deserto foto.jpg` abre o arquivo como o Léo abre
- `provar.py` é o teste da prova antiga e vale só para `jogar.html`.

- Para experimentar já ligada ao jogo: `LIGADO=<arquivo> node montar.mjs` grava o `testar.html` como ele ficaria.
- A Prisão tem quatro plantas: `PLANTA=0` a `PLANTA=3` escolhe a do teste.

## Ao ligar no jogo de verdade
- **Um mapa por vez.** `CT_LIGADOS`, no começo de `novos/continuo-base.js`, lista os mapas que usam as salas ligadas. Hoje só tem `'deserto'`. Quando o Léo aprovar outro, acrescentar o nome (`prisao`, `esgotos`, `geleira`, `floresta`). Os que estão fora da lista seguem como eram. Nas cópias desta pasta todos valem.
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
- O mapa inteiro é montado e desenhado uma vez na entrada (`ctAdianta`), e depois as salas e os caminhos só entram e saem da cena. Isso custa de 2 a 4 segundos de espera na entrada de cada mapa, uma vez, e guarda a pintura do chão de todas as salas na memória (até dez, na Prisão).
- Ao recomeçar ou voltar por porta, só as salas em que o grupo já esteve são montadas de novo, e a pintura do chão é aproveitada.
- Obstáculo criado durante a luta passa a ser da sala em que nasceu (`ctColhe`). Obstáculo que some tem `se()`, como a areia da escada secreta.
- Segredo achado chama `ctRefaz()` em vez de montar a sala de novo.
- As peças paradas de um caminho são juntadas em poucas malhas, uma por quadrado de 16 por 16 (`ctJunta`), e a placa pula as que estão fora da tela.
- `python andar-engasgo.py mapa` mede o pior quadro ao vencer cada sala e andar até a vizinha, com o desenho incluído.
- O letreiro de um caminho some para quem já está na boca dele.
- As saídas para outro mapa continuam sendo a porta com marca no chão.

## Entorno, câmera e travadinhas, 25/12/2026
Pedidos do Léo depois de jogar o Deserto, a Floresta e a Prisão.

- **Entorno sempre visível.** Antes, as salas dos lados só entravam em cena depois da vitória. Agora `ctMostra` põe tudo na chegada, com a passagem ainda fechada. `ctVolta(i)` escolhe o que aparece: as vizinhas e as salas a até 20 (lados) e 18 (norte e sul) da borda, que a câmera alcança. Sala de segredo não achado fica de fora. Colisão e caminhos dos inimigos só contam a sala atual e as vizinhas.
- **Câmera mais perto.** `CT_PERTO=.85` em `novos/continuo-base.js` (o acampamento usa .8). Só muda o limite de perto: com o grupo afastado ela abre como antes, e com chefe vivo não passa de 1. Com quatro jogadores a até 12,5 do centro, ninguém saiu da tela em nenhuma sala.
- **Travadinhas.** Eram quadros lentos ao montar as salas: o jogo avança no máximo 0,05 s por quadro, então um quadro longo deixa o personagem em câmera lenta. Na Prisão, com as mesmas idas e vindas, foram de 35 (ou 111 com o computador ocupado) para 6 quadros acima de 70 ms, em 540.
- **O personagem não fica preso.** Em 1.680 rumos sorteados na Prisão, nos Esgotos e no Deserto ele sempre sai mudando o rumo, e na troca de sala não há salto (maior passo 0,12 em todas as passagens).
- Conferir: `ver-entorno.py mapa pasta` (fotos e quem sai da tela), `prende.py mapa` (bordas e trocas), `andar-engasgo.py mapa` (quadros lentos).
- `tests/marcas.py` acusa a montagem das salas vizinhas como desenho no chão (`ctConstroi`). É alarme falso: é piso da sala, não golpe.

## Velocidade, 25/12/2026
1920x1080, 4 jogadores, Intel UHD. As medidas anteriores a esta versão ficam no histórico do git.

Pior quadro (um só, com outros testes rodando) ao vencer uma sala e andar até a vizinha, com o desenho incluído, em ms:

| Mapa | Antes | Agora |
|---|---|---|
| Geleira | 525 | 106 |
| Prisão | 560 | 264 |
| Esgotos | não medido assim | 96 |
| Deserto | não medido assim | 80 |

A primeira medida do engasgo (237 ms) não contava o desenho, por isso o valor de antes é maior aqui. No Deserto houve rodadas com picos de 306 e 585 ms, em quadros diferentes a cada vez e sem nada novo carregado. A leitura é de computador ocupado, e vale repetir com ele livre.

Tempo mediano por quadro na Geleira, com 6 inimigos, em ms:

| Sala | `testar.html` | Salas ligadas |
|---|---|---|
| Acampamento Abandonado | 27,1 | 29,9 |
| Encosta dos Lobos | 31,2 | 31,4 |
| Refúgio dos Peregrinos | 27,3 | 32,3 |
| Cemitério dos Mamutes | 25,2 | 29,7 |
| Lago Congelado | 26,4 | 26,1 |
| Coroa de Gelo | 32 | 22,3 |

**Falta medir com o computador livre:** Prisão, Esgotos e Deserto nesta versão. A rodada de 25/12 variou demais para comparar (a mesma sala foi de 17 a 70 ms). Na Prisão, desligar os caminhos na mesma página poupa de 1 a 6 ms por quadro. O resto do peso é das salas vizinhas.
