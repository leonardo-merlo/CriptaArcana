# Prisão de Pedra Negra · Expedição local v3

[Abrir a expedição](../../expedicao.html) · [Guia aprovado](../referencias/guia-v1.html) · [Sala de testes independente](../../pedra-negra.html)

Prévia para um a quatro jogadores no mesmo computador. Requer conexão para carregar Three.js e fontes. Abra pelo botão Prisão de Pedra Negra do `index.html` ou direto por `expedicao.html`. A campanha fica no mesmo menu. A expedição se salva sozinha neste navegador, em chave própria, e pode ser continuada. Cair ou escapar apaga a partida. O progresso da campanha não é lido nem alterado.

## Como jogar

- WASD move, mouse mira, clique ataca, botão direito defende e Espaço esquiva.
- Z alterna espada com escudo, adagas duplas e cajado. X gira a seleção de três dos cinco poderes da arma. As recargas ficam nas teclas Q, E e R. A partida abre na tela de escolha de personagem, arma e dificuldade. Esc ou Tab abre a pausa, com poderes, lendários, vagas e ajustes de volume.
- Depois de vencer, siga as opções F, V, B ou C no alto. T interage quando houver uma escolha. M liga ou desliga a música, N silencia tudo, L alterna a resolução de renderização e Esc pausa.
- Com manete, o botão A ou Start entra na partida. Analógico esquerdo move, direito mira, RT ataca, LT defende, A esquiva, X, Y e B lançam poderes. No direcional, esquerda e direita trocam a arma, cima gira os poderes e baixo escolhe o caminho, confirmado com Y. Start abre a pausa. No menu, cada manete muda a própria carta.
- Quem cai pode ser socorrido por outro jogador parado ao lado por 2,5 s e também levanta ao fim da sala. A derrota só vem quando todos caem.
- No Fácil, o dano aparece no piso antes de atingir. No Normal e no Difícil, a pista é o gesto e o som. Contra o Carcereiro, saia da faixa de investida, passe para trás da corrente e atravesse os anéis com esquiva. A onda final atravessa parte da defesa.

## Rotas e recompensas

| Local | Decisão ou recompensa |
|---|---|
| Portaria e Galeria | Atravesse a ponte. A Galeria leva às Celas, à Capela ou ao Mercado |
| Capela | Recuperação total uma vez. Pode valer a pena voltar mais tarde |
| Mercado e Cofre | Compre Último Juramento por 20 de ouro. A passagem opcional leva ao Pacto da Viúva |
| Celas | T liberta a ferreira e chama dois guardas da Ordem, um deles arqueiro. Sair sem agir encerra a escolha |
| Forja | Com a ferreira livre, só a linha norte dispara. Concede Sino da Alvorada |
| Ossário | Necromantes e patrulhas. Concede Coração do Inverno |
| Tribunal | Obtenha a chave, Lamento do Carcereiro e até 40 pontos de vida |
| Arena | Três fases, 100 de ouro e saída em F após eliminar os reforços |

## Salvar, retomar e repetir

- A partida é gravada ao entrar em cada sala e, com a sala calma, até um segundo depois de algo mudar. Quem fecha no meio da luta volta à entrada daquela sala, com a vida que tinha ao entrar.
- Com pelo menos uma sala vencida, a tela de escolha mostra Continuar. Nova expedição pede dois toques, porque apaga a anterior. Com manete, A continua e Y começa outra.
- Os outros jogadores entram de novo com A ou Start e recuperam personagem, arma, vida, mana e têmpera.
- As ondas, a ronda da Galeria e o terceiro túmulo do Ossário saem da semente da partida. `index.html?sala&expedicao&semente=123` repete um sorteio.
- Chave `cripta-arcana-expedicao`, versão 1, em `src/mapas/salva-pedra.js`. Uma gravação ilegível ou de outra versão vai para `cripta-arcana-expedicao-copia`. Testes em `tests/semente.py` e `tests/retomada.py`.

## O que muda a cada partida

- **Caminhos** — quatro plantas ligam as mesmas dez salas de formas diferentes. O mapa do canto mostra a planta da partida. O caminho mais curto até a Arena tem sempre quatro salas de luta. O Cofre continua atrás do Mercado, e a chave no Tribunal.
- **Móveis** — Portaria, Celas, Ossário, Forja, Cofre e Tribunal têm quatro arranjos cada, um deles igual ao de antes. O sorteio também vira o arranjo de lado. São caixotes, barris, bancos, fogaréus e pilares quebrados, feitos com as peças que as salas já usavam. Eles bloqueiam passagem e flechas.
- **Retomada** — a partida guardada volta com a mesma planta e os mesmos móveis. Partidas guardadas antes desta mudança continuam na prisão fixa.
- **Dificuldade** — com o mesmo jogador automático, sementes e armas, no Normal, a prisão fixa teve 3 vitórias em 12 e 6,0 salas em média. A variada teve 2 em 12 e 5,6 salas. Nenhuma partida travou. A amostra é pequena e foi feita antes de os inimigos aprenderem a contornar os móveis.
- **Inimigos** — com um móvel no meio, seguem uma trilha até o jogador, calculada sobre o piso livre da sala (`pedraRumo`). Investidas continuam retas e param nos móveis.
- **Testes** — `tests/variacoes.py` confere em cada combinação se há caminho livre, se inimigos e jogadores entram fora dos móveis e se segredos e túmulos ficam alcançáveis e se um trio de inimigos chega em quem está parado.

## Eventos e segredos

As ondas têm alternativas sorteadas a cada partida. Parte dos inimigos chega depois, por outro lado da sala. G aceita um risco ou compra algo e H examina o que estiver perto.

| Local | O que acontece |
|---|---|
| Portaria | Na terceira onda, um vigia marcado dá o alarme em 14 s. Derrubá-lo antes evita dois reforços |
| Galeria | Com cinco salas vencidas, uma ronda ocupa a ponte na volta |
| Celas | A segunda cela guarda um baú e quatro Corrompidos |
| Ossário | Três túmulos chamam esqueletos até alguém ficar ao lado e selar cada um |
| Forja | A ferreira livre tempera a arma na mão, 12% de dano por vez, até duas vezes |
| Capela | Provação de três ondas, com 20 de vida máxima de prêmio |
| Mercado | Frasco de cura à venda. Quem volta com o Pacto da Viúva encontra uma batida da Ordem |
| Cofre | Três baús extras, cada um com guarda maior. A porta redonda pede cinco selos |
| Tribunal | O Executor não se fere enquanto um Necromante sustentar o elo |

Os selos ficam na Portaria, Celas, Ossário, Forja e Capela. Um brilho dourado curto denuncia o lugar depois da luta. A porta do Cofre dá 100 de ouro, vida cheia, 20 de vida máxima e 10% de dano.

O jogador automático que aceita tudo venceu em 401 a 565 s no Normal, contra 329 s na única vitória da versão anterior. Ele não lê, não hesita e anda direto, então o tempo de uma pessoa precisa ser medido. No Normal venceu 2 de 10 partidas completas, contra 1 de 10 no caminho antigo. Espada e martelo caíram cedo, na Forja, quando aceitaram as lutas opcionais antes dela.

## Comparação na câmera de jogo

Capturas locais do Chrome em 1280 × 720, zoom padrão. O teste acelera o relógio e retira o título temporário para mostrar a cena. Miniaturas das pranchas à esquerda e da execução à direita.

| Conceito aprovado | Implementação |
|---|---|
| ![Inimigos](../referencias/inimigos-v1.png) | ![Portaria](exp-portaria.jpg) |
| ![Armas](../referencias/armas-v1.png) | ![Cajado](exp-cajado.jpg) |
| ![Salas](../referencias/salas-v1.png) | ![Ossário](exp-ossario.jpg) |
| ![Chefe](../referencias/carcereiro-v1.png) | ![Celas abertas](exp-fase2.jpg) |

Outros registros • [Adagas](exp-adagas.jpg) · [Galeria](exp-galeria.jpg) · [Forja](exp-forja.jpg) · [Tribunal](exp-tribunal.jpg) · [Correntes](exp-chefe.jpg) · [Ruptura](exp-fase3.jpg).

As capturas acima são da v1. A v3 está em [antes e depois](v3/antes-e-depois.jpg), [dez salas](v3/dez-salas.jpg), [poderes da espada e das adagas](v3/poderes-espada-adagas.jpg) e na pasta [v3](v3).

## Versão 3 • 23/12/2026

Cada sala tem planta, luz e objetos próprios. Personagens, armas e poderes foram refeitos em código, sem recursos externos. O áudio continua sintetizado no navegador.

Continuam simplificados o deslocamento entre salas por comando, os lendários como efeitos passivos sem modelo exclusivo e a planta fixa. A nuvem da Tempestade Arcana é menor que na pintura.

### Equilíbrio

`python tests/equilibrio.py 3 espada` joga três partidas completas. O jogador automático reage com 0,25 s de atraso, ignora parte dos avisos e não altera vida nem dano. Ele joga pior que uma pessoa atenta e serve para comparar versões.

| Arma | Antes dos ajustes | Depois | Tempo nas vitórias |
|---|---|---|---|
| Espada e escudo | 0 de 3, média de 5,7 salas | 1 de 3, média de 8,7 salas | 249 s |
| Adagas duplas | 0 de 3, média de 6,3 salas | 2 de 2 | 177 e 189 s |
| Cajado e grimório | 0 de 3, média de 4 salas | 2 de 3, média de 8,7 salas | 377 e 392 s |

Amostras pequenas. O jogador automático também foi corrigido durante a rodada para sair dos círculos de perigo, portanto parte do ganho vem dele. As adagas foram medidas antes dos últimos ajustes, que só alteram a espada, o cajado e o Necromante.

### Desempenho

`MEDIR=1` em Intel UHD Graphics 0x4628, Chrome sem janela, 1280 × 720 e 30 quadros. Grupo G, G, H passou de 34,9 para 51,8 quadros/s. Portaria contra dois esqueletos passou de 39,4 para 60,1, que é o teto da tela. As medições são de dias diferentes e com carga diferente no computador, portanto não provam o tamanho do ganho. A luta final não foi medida.

## Testes e limites

- Gerar com node build.mjs. Rodar node tests/masmorra.cjs e python tests/expedicao.py. Este último usa Chrome e Playwright disponíveis no ambiente. THREE_MODULE pode indicar uma cópia local de Three.js 0.169.0. Em terminal Windows, usar PYTHONUTF8=1 para imprimir os símbolos.
- O teste visual usa invulnerabilidade, limpa ondas pelo mecanismo de testes, ajusta a vida do chefe e verifica troca de arma, pausa, ataques, progressão, saída, derrota, reinício e começo da campanha. Não mede dificuldade.
- Com PARTIDA=1, o teste alternativo usa a entrada de jogador automatizado, sem modificar vida, dano ou recargas. Uma vitória com espada nas dez salas levou 212,6 segundos simulados, 67 abates e 51 de vida restante. Uma amostra não demonstra equilíbrio para as três armas. O tempo ficou abaixo da meta de 15 a 20 minutos. A IA mira automaticamente e escolhe rotas sem tempo de leitura.
- A medição de quadros da v1 deu 34,9 em G, G, H e 39,4 na Portaria. A comparação com a v3 está acima.
- Próxima revisão com Leo • fidelidade dos modelos, leitura do combate em movimento, áudio, duração manual e dificuldade por arma. A integração à campanha está no PLANO.md.

