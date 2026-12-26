# Ficha da arena de treino

Feita em 25/12/2026, a pedido do Léo: um lugar no acampamento para um jogador lutar contra o outro. **Em cópia, ainda sem teste no navegador.** Não está no `testar.html` nem no `index.html`. Modelo e regras no [padrão de produção](../padrao-de-producao.md). O código e os números estão em `estudos/arena/arena.js`.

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
| Limite de uma vez | 35% da vida, e volta 25% por segundo | Nenhum golpe derruba sozinho |
| Queimadura e choque | Tiram pouco e nunca derrubam | A queda vem sempre de um golpe |
| Atordoar e congelar | Viram lentidão, até meio segundo no atordoar | Ninguém perde o comando |
| Interromper magia | Uma vez a cada 1,2 segundo | O cajado consegue lançar |

- Escudo, aparar, esquiva e barreira funcionam contra os golpes dos outros.
- A dificuldade e a força do mapa não entram na conta.
- As melhorias da ferreira, os prêmios e as cartas do grupo continuam valendo. As cartas são de cada jogador, então quem tem mais cartas leva vantagem.
- **Os números são uma primeira proposta.** Falta medir quanto tempo cada arma leva para derrubar e falta o Léo jogar.

## Sons e música
Só sons que o jogo já tem: grade no começo da luta, a voz de queda e a música de luta da Prisão. **Ninguém conferiu de ouvido na arena.**

## O que não cumpre o padrão
1. Não há imagem de referência aprovada para a arena nem para o placar. Foram usadas só peças do acampamento, já aprovado em movimento pelo Léo.
2. Falta o teste no navegador, com fotos e medida de velocidade.
3. Falta o ok do Léo em movimento.
4. Falta ouvir os sons.
