# Ficha da arena de treino

Feita em 25/12/2026, a pedido do Léo: um lugar no acampamento para um jogador lutar contra o outro. **No `testar.html` desde 26/12/2026, em teste. Passou no teste automático com 1, 2 e 4 jogadores, inclusive fechar a página lá dentro e voltar. Falta o ok do Léo.** Não está no `index.html`. Modelo e regras no [padrão de produção](../padrao-de-producao.md). O código e os números estão em `estudos/arena/arena.js`.

## Mapa · Arena de treino
- **Identidade:** uma roda de areia cercada de muro caído, no mesmo morro do acampamento, à noite. É o único lugar do jogo em que um jogador fere o outro.
- **Regra própria:** treinar não custa nada. Ouro, abates, nível, cartas e progresso saem como entraram, e todos voltam com a vida cheia.
- **Entrada:** porta com luz ao lado do treino, no canto direito do fundo do acampamento. Quando um para nela, o grupo inteiro entra junto.
- **Saída:** a escada ao norte, a qualquer momento. Também leva todos juntos.
- **Ritmo:** contagem de 3 segundos, luta, 3 segundos de descanso e outra rodada. Não tem número de rodadas para acabar.
- **De um a quatro jogadores:** com um, a arena espera e mostra como chamar outro. Com dois, um contra o outro. Com três ou quatro, todos contra todos, e o último de pé marca o ponto.
- **Quem cai:** fica no chão até o fim da rodada e volta cheio na seguinte. Ninguém levanta o colega na arena. Se todos caem juntos, ninguém marca e começa outra rodada.
- **Quem entra ou sai no meio:** entra valendo na mesma rodada. Se sobra um, a arena volta a esperar.
- **Segredos:** nenhum.
- **Fechar a página na arena:** a partida continua no acampamento.
- **Aviso de golpe no chão:** não tem.

## Dano entre jogadores
| Regra | Valor | Para quê |
|---|---|---|
| Parte do dano que vale | 50% | Os golpes foram feitos para a vida dos inimigos |
| Acerto por arma | Cajado 65%, arco 130%, foice 120%, as outras 100% | Todas levam um tempo parecido até derrubar |
| Limite de uma vez | 35% da vida, e volta 25% por segundo | Nenhum golpe derruba sozinho |
| Queimadura e choque | Tiram pouco e nunca derrubam | A queda vem sempre de um golpe |
| Atordoar e congelar | Viram lentidão, até meio segundo no atordoar | Ninguém perde o comando |
| Interromper magia | Uma vez a cada 1,2 segundo | O cajado consegue lançar |

- Escudo, aparar, esquiva e barreira funcionam contra os golpes dos outros.
- A dificuldade e a força do mapa não entram na conta.
- As melhorias da ferreira, os prêmios e as cartas do grupo continuam valendo. As cartas são de cada jogador, então quem tem mais cartas leva vantagem.
- **Os números são uma primeira proposta.** Falta o Léo jogar.

Medida de 26/12/2026: só o golpe comum, em um alvo parado, sem defesa, com 120 de vida. Cajado e arco a 6 passos, as outras a 1,6.

| Arma | Derruba em | Maior perda de uma vez | Poder que mais tira |
|---|---|---|---|
| Espada | 7,4 s | 9 | Julgamento Celestial, 23 |
| Adagas | 6,8 s | 5 | Passo Sombrio, 16 |
| Cajado | 5,9 s | 8 | Tempestade Arcana, 16 |
| Martelo | 7 s | 17 | Retorno do Trovão, 23 |
| Arco | 10,9 s | 12 | Chuva de Estrelas, 35 |
| Lança | 6,1 s | 15 | Sete Estocadas, 23 |
| Foice | 7,7 s | 14 | Ciranda Rubra, 30 |

Nenhum poder derruba sozinho. Muralha dos Antigos, Retaliação e Exército de Sombras não tiram vida quando lançados, porque são de defesa ou de apoio.

## Sons e música
Só sons que o jogo já tem: grade no começo da luta, a voz de queda e a música de luta da Prisão. **Ninguém conferiu de ouvido na arena.**

## O que não cumpre o padrão
1. Não há imagem de referência aprovada para a arena nem para o placar. Foram usadas só peças do acampamento, que o Léo jogou e gostou.
2. Falta medir a velocidade com o desenho na tela. Sem desenhar, a conta de quatro jogadores lutando levou 4,8 milésimos de segundo por passo, com o notebook ocupado.
3. Falta o ok do Léo em movimento.
4. Falta ouvir os sons.
5. O nome da saída cobre parte do aviso grande no topo, como já acontece no acampamento. O vencedor também aparece na linha de cima, que fica livre.
