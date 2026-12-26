# Direção e andamento do jogo

**Última atualização:** 24/12/2026, 16h43
**Próximo passo do Léo:** gerar as duas imagens do acampamento e dar o ok na proposta da Floresta. Depois, enfrentar o Skarn, quando chegar o aviso de que o botão está pronto.

Este é o plano único do jogo novo: para onde ele vai e em que ponto está. O acabamento de cada peça segue o [padrão de produção](padrao-de-producao.md).

**Em uma frase:** até quatro amigos saem do acampamento, vencem um mapa, voltam mais fortes e escolhem o próximo.

## Andamento

| Etapa | Feito | Em andamento | Falta | Espera o Léo |
|---|---|---|---|---|
| **1. Mapa contínuo** | Direção definida | Vem logo depois do Skarn, em uma conversa nova | Prova com duas salas da Prisão e uma escada | Jogar a prova e dar o ok |
| **2. Levar a todos os mapas** | Nada ainda | Desenho das salas do Deserto, já com alturas e escadas | Prisão, Esgotos, Geleira e Deserto na base nova | Nada agora |
| **3. Níveis com cartas** | Proposta das regras | Experiência e nível que ficam guardados | Efeito das cartas, tela para 1 a 4 jogadores, testes | Julgar jogando, inclusive começar com dois poderes |
| **4. Prêmios, acampamento e história** | [Pedido de imagens do acampamento](referencias/pedido-imagens-v8-acampamento.md), com a ferreira | Nada | Tudo | Gerar as 2 imagens, já liberadas. Decidir quando a ferreira aparece |
| **5. Floresta, Cavernas de Lava e Cume** | [Proposta e pedido de imagens da Floresta](referencias/pedido-imagens-v7-floresta.md), o quinto mapa | Nada | Construir os três, um por vez | Dar o ok na proposta da Floresta. Depois, gerar as 10 imagens |

A etapa 1 vem antes de ligar salas novas. Só a conversa principal liga peças no jogo. As outras preparam em cópia ou em arquivos novos.

## Os sete mapas

| Mapa | Papel | Situação |
|---|---|---|
| **Prisão** | Começo | No jogo principal. Inimigos sendo refeitos. Falta o mapa contínuo |
| **Esgotos** | Segundo | No jogo principal, com a Vexa, tudo aprovado. Falta o mapa contínuo |
| **Geleira** | Ordem livre, uma chama | Aprovada, no testar.html. O chefe Skarn está entrando lá. Falta o mapa contínuo |
| **Deserto** | Ordem livre, uma chama | Imagens prontas, 42 peças de cenário feitas, seis salas em ajuste. Faltam paisagem, inimigos, chefe Sekhet e sons |
| **Floresta** | Ordem livre, uma chama | Quinto mapa, com a chefe Sylvara. Proposta e pedido de 10 imagens prontos, à espera do ok do Léo |
| **Cavernas de Lava** | Ordem livre, uma chama | Não começou. Existe só na campanha antiga. Falta o pedido de imagens |
| **Cume** | Final, abre com as quatro chamas | Não começou. Existe só na campanha antiga. Falta o pedido de imagens |

## Inimigos da Prisão

As imagens novas já chegaram, inclusive as duas do Carcereiro. Golpes, tempos e dificuldade não mudam.

| Inimigo | Situação |
|---|---|
| Arqueiro | Primeira versão feita, em ajuste pela imagem |
| Guarda | Próximo |
| Corrompido, Executor, Esqueleto, Carcereiro | Na fila, nesta ordem |
| Necromante | Na fila, só retoque |

## Quem cuida de quê

| Conversa | Cuida de |
|---|---|
| Ligar o mapa contínuo ao jogo (principal) | Skarn no testar.html, resumo para o mapa contínuo e tudo o que entra no jogo |
| Construir o Templo no Deserto | Deserto |
| Refazer os inimigos da prisão | Inimigos da Prisão |
| Criar níveis com cartas | Níveis com cartas |
| Definir referências visuais dos personagens | Pedidos de imagem. Floresta e acampamento entregues |
| Tornar o jogo divertido com amigos | Este plano |

## O jogo que queremos

**Uma noite de jogo**, aprovada pelo Léo
1. Acampamento: gastar ouro na ferreira, treinar e escolher o destino.
2. Mapa: salas ligadas, passagens que fecham na luta e abrem na vitória, chefe no fim.
3. Subiu de nível: cada jogador escolhe uma entre três cartas, com imagem do poder, nome e uma frase sobre o que ele faz.
4. Venceu: volta com ouro, um prêmio próprio do mapa e um pedaço da história.
5. Morreu: o mapa recomeça do início, com o que o grupo tinha ao entrar. Níveis, poderes e mapas vencidos ficam.

**Mapas**, aprovado pelo Léo
- Sete no lugar de 16, organizados por mapa e não por capítulo.
- As salas ficam juntas no mesmo espaço, como na campanha antiga. O jogador anda de uma para a outra, sem marca que transporta e sem tela escura.
- Cada sala é plana. A diferença de altura fica no caminho entre elas, com escada ou rampa.
- Paisagem em volta da área de andar, sem deixar o jogo pesado.

**Em teste, sem ok do Léo**
- Começar com dois poderes por arma e liberar os outros por nível. Hoje os cinco já vêm abertos.
- Quem chega depois entra no nível do grupo.
- A força dos inimigos sobe principalmente com o mapa e só em parte com o nível, para o personagem se sentir mais forte.

**Ponto em aberto**
- A ferreira aparece no acampamento desde o começo ou só depois de ser salva nas Celas?

## Guardado para depois: poderes novos

Nenhum poder atual sai.

| Arma | Poder |
|---|---|
| Espada | Escudo Errante |
| Adagas | Lâminas envenenadas, com sinal sutil |
| Martelo | Boliche de Gelo |
| Arco | Coruja da Lua e flecha de fogo |
| Lança | Espetinho |
| Foice | Bola Humana |
| Cajado | Forma Arcana, com três monstros sorteados. Faltam as imagens de cada um |

Flecha Viva fica anotada, sem decisão.

## Notas técnicas

- Hoje só uma sala existe por vez, montada em volta do ponto zero. O `corredores.patch` ainda começa numa marca no chão e conduz o grupo sozinho (`corredorAnda`). Serve só de referência.
- Vencer ou perder apaga a partida (`endGame` chama `pedraApaga`).
- Os cinco lendários e tudo o que se compra com ouro estão na Prisão.
