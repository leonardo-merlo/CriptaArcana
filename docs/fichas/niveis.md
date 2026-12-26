# Níveis com cartas

**Situação:** no `testar.html`, em teste, à espera do Léo jogar. Fora do `index.html`. Sete das oito cartas do personagem já têm imagem. A Mão Pesada usa um símbolo provisório.

## Identidade
- **O que é:** o grupo ganha experiência, sobe de nível e cada jogador escolhe uma entre três cartas.
- **Para que serve:** o personagem fica mais forte aos poucos e do jeito que o jogador escolher.
- **Quem pediu:** Léo. A opção de começar com dois poderes é sugestão nossa, sem o ok dele, e vem desligada.

Vale na Prisão, nos Esgotos, na Geleira e no Deserto. A entrada direta para o Skarn e para a Sekhet não usa níveis.

## Experiência
| Regra | Valor |
|---|---|
| Mapa novo | 300 pontos: 180 divididos entre as salas de luta e 120 no chefe |
| Sala já vencida antes | Um quarto dos pontos |
| Custo do nível | 50 para o segundo, 100 para cada um dos outros |
| Nível máximo | 20 |
| Ritmo | Três a quatro níveis por mapa novo |

- O nível é do grupo. As cartas são de cada personagem.
- Quem chega depois entra no nível do grupo e escolhe as cartas que faltam na primeira pausa da luta. Quem sai deixa as cartas guardadas e as encontra ao voltar com o mesmo personagem.
- Dois jogadores com o mesmo personagem têm coleções separadas.
- Quando todos caem, o mapa recomeça com o ouro e os lendários que o grupo tinha ao entrar nele. Nível e cartas ficam.

## Cartas
Cada escolha tem três cartas diferentes. Pelo menos uma muda o jeito de jogar e no máximo uma é simples.

| Carta de poder | O que o jogador lê | Valor | Muda o jogo |
|---|---|---|---|
| Repete | Este poder acontece duas vezes. | Segunda vez com 55% do dano | Sim |
| Para trás | Este poder também sai para trás de você. | Mesmo dano | Sim |
| Lento | Este poder deixa os inimigos lentos. | 2,2 s | Sim |
| Volta | Derrotou alguém com este poder? Use de novo na hora. | Sem espera ao derrotar | Sim |
| Mais forte | Este poder bate muito mais forte. | 40% a mais | Não |
| Pronto antes | Este poder fica pronto bem mais cedo. | 35% menos espera | Não |

Cada poder só recebe as cartas que fazem sentido nele. São 99 combinações nos 35 poderes atuais. Nenhum poder extra do backlog entrou.

| Carta do personagem | O que o jogador lê | Valor | Vezes |
|---|---|---|---|
| Rastro de Brasas | Sua esquiva deixa fogo no chão. | 5 de dano por pulso, 2,2 s | 1 |
| Pés Ligeiros | Você pode esquivar duas vezes seguidas. | A segunda cobra a espera inteira | 1 |
| Golpe do Trovão | O último golpe da sequência empurra todos em volta. | Não aparece com o cajado | 1 |
| Guarda de Gelo | Quem bate na sua defesa fica congelado. | Preso por 0,8 s e lento por 2,4 s | 1 |
| Fome de Batalha | Cada inimigo que você derrota devolve vida. | 4 de vida | 1 |
| Última Chama | Uma vez por mapa, você cai e se levanta sozinho. | Volta com 40% da vida | 1 |
| Coração de Ferro | Você aguenta mais golpes. | 14 de vida | 3 |
| Mão Pesada | Seu golpe comum bate mais forte. | 10% a mais | 3 |

- As cartas de poder valem para a arma daquele poder. Ao trocar de arma elas ficam guardadas, sem efeito.
- Quem usa sempre a mesma arma esgota as cartas que mudam o jogo perto do nível 12. Aí entram cartas das outras armas que ele carrega, com o nome da arma escrito.

## Dificuldade
Dano médio medido em 20 segundos contra três alvos parados, sete armas, cartas ao acaso (`tests/niveis-forca.py`):

| Nível | Força do jogador | Vida dos inimigos, mapa novo | Vida dos inimigos, mapa vencido no nível 1 |
|---|---|---|---|
| 1 | 1,00 | 1,00 | 1,00 |
| 4 | 1,09 | 1,08 | 1,03 |
| 10 | 1,21 | 1,23 | 1,07 |
| 20 | 1,51 | 1,48 | 1,16 |

- Mapa novo: a luta dura o mesmo que hoje. O dano dos inimigos sobe 1,2% por nível.
- Da primeira sala vencida em diante, a força do mapa fica presa e só um terço do que o grupo subir é compensado.
- O Arco foge da média no nível 20, com 2,24 vezes a força. Precisa ser visto jogando.
- A medida é de robô com alvos parados. Falta o Léo sentir jogando.

## Controles
| Quem | Mover | Escolher |
|---|---|---|
| Teclado sozinho | Setas ou mouse | Enter, Espaço ou clique |
| Dois no teclado, primeiro | A e D | Espaço |
| Dois no teclado, segundo | Setas | Enter |
| Manete | Direcional ou alavanca | A |

- A tela abre com a sala calma, depois do aviso de vitória. Os botões esperam 0,65 s, para ninguém escolher sem querer.
- "Depois" guarda a escolha na pausa. "Escolher por mim" completa sozinho, dando preferência às cartas que mudam o jogo.

## Sons
Usa só sons que o jogo já tem: interação, gelo e os dos próprios poderes. Nenhum foi conferido de ouvido.

## Conferência
- [x] Efeito das 99 cartas de poder e das oito do personagem, medido por teste
- [x] Escolha com um e com quatro jogadores, entrada tardia, saída, queda e página recarregada
- [x] Partida guardada antes dos níveis continua abrindo
- [x] Telas vistas em tamanho real, com um e com quatro jogadores
- [x] Partida guardada na página anterior abre nos quatro mapas
- [x] Imagens de sete cartas do personagem
- [ ] Imagem da Mão Pesada
- [ ] Sons ouvidos
- [ ] Ok do Léo em movimento
