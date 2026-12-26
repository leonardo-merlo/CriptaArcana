# Fichas do acampamento e da ferreira

Feitas em 24/12/2026. **Em teste.** O Léo jogou em 25/12/2026 e gostou do acampamento. No `testar.html` desde então, no primeiro botão do menu. Modelo e regras no [padrão de produção](../padrao-de-producao.md). Os números estão em `src/config/acampamento.js`.

## Mapa · Acampamento
- **Identidade:** o lugar para onde o grupo volta entre um mapa e outro. Ruína no alto de um morro, à noite. O frio é azul e o quente é o fogo. Só aqui existem a mesa do mapa, o treino e a forja aberta.
- **Regra própria:** não tem luta e ninguém perde vida. A mana volta em quatro segundos, para testar poderes sem esperar.
- **Ritmo:** descanso. O grupo chega, lê um pedaço da história, gasta o ouro, testa os golpes, escolhe o destino e desce a escada. Quem tem pressa pode descer direto: a mesa já vem com o próximo mapa escolhido.
- **Caminho entre os mapas:** Prisão, depois Esgotos. Com os dois vencidos, abrem Geleira, Deserto e Floresta, em qualquer ordem. Lava e Cume aparecem na mesa como "Em breve". Com as chamas da Geleira, do Deserto, da Floresta e da Lava, abre o Cume, quando ele existir.
- **Chamas:** cada mapa tem a sua, ganha quando o chefe cai. Violeta para a Prisão, verde-água para os Esgotos, azul para a Geleira, dourada para o Deserto e verde para a Floresta. A vermelha é da Lava. Acendem os seis pedestais em volta da mesa. Os da Prisão e dos Esgotos são de 25/12/2026 e não estão na imagem aprovada.
- **Momento da chama:** 1,7 segundo depois da vitória aparece "Chama do Deserto", ou a do mapa, com a conta de quantas voltaram. Dura 4,2 segundos. A saída e as cartas de nível esperam. Repetir o mapa mostra que ela já arde no acampamento.
- **Segredos:** nenhum por enquanto.
- **Música:** `aca-calma`, a 58 batidas por minuto, com a melodia da feira, sem tambor. Usa instrumentos que o jogo já tem. **Ninguém ouviu ainda.**
- **Imagem:** [acampamento-v1](../referencias/acampamento-v1.png) e [lado a lado](../../estudos/acampamento/comparacao-acampamento.jpg).

## Sala · Acampamento
- **Função no ritmo:** descansar e premiar.
- **Ondas:** nenhuma.

| Lugar | O que faz | Como usa |
|---|---|---|
| Ferreira e bigorna | Abre a loja | Tecla T, ou o botão de ação da manete |
| Mesa do mapa | Abre a escolha do destino | A mesma tecla |
| Fogueira | Enche a vida do grupo, de graça | A mesma tecla, só quando alguém está ferido |
| Treino | Dois bonecos de palha, um de aço e um alvo | Entrar pela abertura da corda, do lado da fogueira, e bater |
| Escada, ao norte | Leva ao destino escolhido | Andar até ela, com o sistema de portas de sempre |

- **Treino:** todo golpe e todo poder vale nos bonecos. Eles balançam para longe do golpe e nunca caem. Um segundo e meio depois do último golpe aparece a soma do dano e o tempo da sequência.
- **O que muda de uma partida para outra:** as chamas acesas e o destino marcado na mesa.
- **Som ambiente:** vento fraco, sopro de fogueira e forja. O martelo do ferreiro só solta faíscas, sem batida. Em todos os mapas, nenhum som de coisa caindo toca sozinho, a pedido do Léo em 26/12/2026. De vez em quando, fora de luta, um trecho de 20 segundos de música de mistério sobe e volta para o fundo. Falta o ouvido do Léo.
- **Espaço:** o meio fica livre. A corda do treino tem uma abertura de cerca de 4 m do lado da fogueira. O vão que a imagem mostra no muro da frente foi fechado com pedras.
- **Câmera:** 20% mais perto que nas salas de luta. Ela não acompanha o grupo até a beira.
- **De um a quatro jogadores:** loja, mesa e fogueira valem para todos. Qualquer um abre e escolhe.
- **Diferenças da imagem:** o telhado da forja cobre a boca do forno, porque a câmera do jogo olha mais de cima. As pedras são mais arroxeadas e o muro da frente é mais regular. O rio e a vila aparecem só quando o grupo está perto da mesa ou da escada.

- **Peso, com 4 jogadores em 1920 por 1080, em 25/12/2026:** o quadro do meio levou 32, 36 e 40 milésimos de segundo no acampamento, ou de 25 a 31 quadros por segundo. Na primeira sala da Prisão, medida logo depois de cada uma, levou 31, 30 e 34, ou de 29 a 33 quadros. O notebook estava ocupado por outras frentes, com 10 a 11 programas de trabalho abertos. O acampamento ainda pesa um pouco mais que a sala, com cerca de 337 mil triângulos contra 217 mil. **Falta medir com o computador livre.**

## Loja da ferreira · proposta, em teste
Cada compra vale para o grupo inteiro e fica guardada, mesmo depois de cair.

| Melhoria | Nível 1 | Nível 2 | Nível 3 |
|---|---|---|---|
| Preço, em ouro | 80 | 140 | 200 |
| Fio de aço | +8% de dano | +16% | +24% |
| Couraça | +10 de vida máxima | +20 | +30 |
| Luvas de foco | Poderes prontos 6% mais cedo | 12% | 18% |

- Completar tudo custa 1.260 de ouro.
- Os inimigos ainda **não** ficam mais fortes por causa da loja. Falta medir a dificuldade com tudo comprado.

## Prêmios dos mapas · proposta, em teste
A primeira vitória dá 100 de ouro e o prêmio. Repetir o mapa dá 50 de ouro. O prêmio vale para o grupo inteiro.

| Mapa | Prêmio | Efeito | Situação |
|---|---|---|---|
| Prisão | Algema Partida | Esquiva pronta 10% mais cedo | Funciona |
| Esgotos | Escama da Vexa | +10 de vida máxima | Funciona |
| Geleira | Presa do Skarn | +5% de dano | Funciona |
| Deserto | Olho de Sekhet | Poderes prontos 5% mais cedo | Funciona |
| Floresta | Folha de Sylvara | Cada sala vencida devolve 10 de vida | Funciona |
| Lava | Brasa Eterna | Último golpe da sequência 10% mais forte | Só no papel, o mapa não existe |

## História
- **Começo:** a tela "A última fogueira" conta em três frases por que o grupo parte. Aparece uma vez por campanha e fecha com um botão.
- **Volta:** na primeira vitória de cada mapa a ferreira conta um trecho de duas partes curtas. São cinco: Prisão, Esgotos, Geleira, Deserto e Floresta.
- **Fim provisório:** com os cinco mapas vencidos, a tela "Cinco chamas acesas" fecha esta parte e avisa que falta a Lava. Mostra nível, tempo e inimigos derrotados. Volta a aparecer quando entrar um mapa novo.
- Todos os textos esperam a leitura do Léo.

## Partida guardada
- Loja, prêmios e mapas vencidos ficam junto com o nível do grupo. Cair não apaga.
- **Nova campanha:** botão na tela Escolha, com dois toques. Zera nível, cartas, loja, chamas e mapas. A campanha anterior fica em uma cópia no navegador.
- O acampamento tem partida guardada própria. Abrir um mapa direto pelo menu do testar.html não apaga a do acampamento. O nível e as cartas são os mesmos nos dois.
- O ouro continua na partida, como já era. Ao cair, o grupo volta ao começo do mapa com o ouro que tinha ao entrar.
- Voltar à Prisão começa a Prisão de novo: a ferreira está presa outra vez nas Celas, os eventos voltam, e as bênçãos ganhas nela saem para não somarem sem fim.
- Quem já tinha vencido um chefe antes de existir o acampamento entra com aquele mapa marcado como vencido.

## Personagem · A ferreira
- **Papel e identidade:** quem melhora o grupo e conta a história na volta. Foi presa e batia ferro para o Carcereiro.
- **Reconhecer de cima:** coque ruivo alto, óculos na testa, avental escuro e o martelo subindo. Só ela trabalha parada em um lugar.
- **Marcas:** algema partida no braço esquerdo e queimadura no direito, como na Prisão.
- **Movimentos:** bate três vezes, descansa e recomeça. A tenaz segura o ferro quente na bigorna. Quando alguém chega perto, vira a cabeça para a pessoa.
- **Na Prisão:** o mesmo corpo substitui o antigo nas Celas e na Forja, mas só com o acampamento ligado.
- **Não luta e não leva dano.**
- **Sons:** a batida na bigorna, com faísca no contato. Não tem voz.
- **Imagem e modelo:** [ferreira-v1](../referencias/ferreira-v1.png) e `assets/modelos-low-poly/ferreira.py`, com 18.420 triângulos. Feita no Blender 4.2.
- **Comparação:** [lado a lado](../../estudos/acampamento/comparacao-ferreira.jpg), com a imagem e com a aventureira.

## Interface
As cinco telas, começo, loja, mapa, volta e fim, e o aviso da chama usam a caixa da pausa. **Não têm imagem aprovada**, então estão fora do padrão nesse ponto. Os desenhos dentro dos círculos são provisórios.

## Decisões do Léo
- **A ferreira fica sempre no acampamento**, mesmo que o grupo não a tenha salvado nas Celas. Decidido em 25/12/2026.
- **A tela do mapa de destinos vai ser refeita**, com um mapa realista, a partir de uma imagem que ele vai gerar. A atual é provisória.

## Decisões provisórias, que são do Léo
1. Preços e números da loja e dos prêmios.
2. Não existe jeito de desistir de um mapa no meio e voltar ao acampamento. Quem fica preso em um mapa difícil não consegue ir gastar o ouro. Sugestão: um botão na pausa.
