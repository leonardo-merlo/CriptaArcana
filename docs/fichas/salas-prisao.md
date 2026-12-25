# Fichas da Prisão de Pedra Negra e das dez salas

Preenchidas em 23/12/2026 pela leitura do código, sem partida nova. Modelo e regras no [padrão de produção](../padrao-de-producao.md). Detalhes de eventos e segredos em [expedicao.md](../pedra-negra/expedicao.md). Fontes: `src/mapas/expedicao.js`, `salas-pedra.js`, `eventos-pedra.js`, `segredos-pedra.js`, `variacoes-pedra.js` e `src/core/audio-pedra.js`.

## Mapa
- **Identidade:** uma prisão de pedra escura e fogo laranja. A pessoa entra pela portaria e sai pela arena do dono das chaves.
- **Regra própria:** não há uma regra única de terreno. Cada sala tem a sua: ponte, grelhas de fogo, túmulos, celas.
- **Ritmo:** na planta original, aperta até a Forja, descansa na Capela e no Mercado, volta a apertar no Cofre e no Tribunal, e termina na Arena.
- **Duração:** o jogador automático levou de 401 a 565 s, ou de 7 a 9 minutos. **Abaixo da meta de 15 a 20 minutos do plano.** Ele venceu 2 de 10 partidas no Normal.
- **Elenco:** Esqueleto, Corrompido, Necromante, Guarda, Arqueiro, Executor e Carcereiro. [Inimigos](inimigos.md) · [chefes](chefes.md).
- **Segredos e prêmios:** cinco selos com brilho dourado abrem a porta redonda do Cofre. Ela dá 100 de ouro, 20 de vida máxima e 10% de dano.
- **Música:** exploração entre 46 e 76 batidas por minuto, combate entre 72 e 92, chefe em 80, 92 e 104. Refeita a pedido do Léo, falta ele ouvir.
- **De uma partida para outra:** as opções separadas por "/" são sorteadas. O caminho mais curto até a Arena tem quatro salas de luta em todas as plantas. Quatro plantas mudam o caminho entre as salas. A posição dos móveis varia em seis salas: 0, 2, 3, 4, 7 e 8. **Plantas e móveis já estão no jogo, sem o ok do Léo.**
- **De um a quatro jogadores:** só a vida dos inimigos aumenta. A quantidade não. **Pendência.**
- **Imagem, peças e situação:** [imagem das salas](../referencias/salas-v1.png). Cumpre na aparência.

**Como ler as ondas.** "/" separa as opções sorteadas. "+" é o reforço, que entra por outro lado quando sobra menos de dois inimigos ou depois de 9 s. No Difícil há um inimigo a mais por onda, menos na Arena. O Arqueiro aparece no código como besteiro.

## Salas ligadas, em teste
Acrescentado em 25/12/2026. Existe só na cópia `estudos/mapa-continuo/prisao.html`, sem o ok do Léo. As dez salas, as ondas, os prêmios e os eventos são os mesmos.

- **Caminho:** o grupo anda de uma sala para a outra por corredores de pedra. Cada sala é plana e a escada fica no corredor. Os degraus têm 0,24, como na escada da Portaria que o Léo aprovou.
- **Quatro plantas:** as mesmas do sorteio de hoje. Cada uma tem lugar, altura e corredores próprios.
- **Alturas, das plantas 1 a 4:** proposta desta frente.

| Sala | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Portaria | 0 | 0 | 0 | 0 |
| Galeria | 3,12 | 3,12 | 3,12 | 3,12 |
| Celas | 4,56 | 5,76 | 4,56 | 4,56 |
| Ossário | 3,36 | 4,56 | 3,36 | 3,36 |
| Forja | 5,76 | 4,56 | 6 | 2,16 |
| Capela | 2,16 | 2,16 | 3,6 | 5,76 |
| Mercado | 2,16 | 0,96 | 2,16 | 3,6 |
| Cofre | 0,24 | -0,96 | 0,24 | 1,68 |
| Tribunal | 6,96 | 6,24 | 6,96 | 6,96 |
| Arena | 5,04 | 5,04 | 5,04 | 5,04 |

- **Segredo:** investigar a fresta do Mercado derruba a parede e mostra o corredor do Cofre. Antes, a tecla levava direto à sala.
- **Chave e saída:** a grade da Arena continua pedindo a chave. A saída para os Esgotos continua sendo a porta com marca no chão.
- **Conferido em 25/12/2026:** todos os caminhos nas quatro plantas, partidas inteiras com 1, 2, 3 e 4 jogadores até os Esgotos, grupo separado e partida retomada.
- **Pendências:** a Prisão ligada pesa mais que a de hoje, com medidas em `estudos/mapa-continuo/ligar.md`. Os corredores e a grade que sobe não têm imagem de referência própria. O som da grade é o que o jogo já tinha, e ninguém ouviu nesta versão.

## 0 · Portaria
- **Função no ritmo:** apresentar o esqueleto, o guarda e o arqueiro, um de cada vez.

| Onda | Inimigos | O que ensina |
|---|---|---|
| 1 | 2 Esqueletos | Ler o aviso |
| 2 | Guarda e Arqueiro / 2 Esqueletos + Guarda | Escolher o alvo |
| 3 | Arqueiro e Esqueleto + Guarda | Pressão por dois lados |

- **Regra, segredo e prêmio:** na terceira onda, um arqueiro marcado dá o alarme em 14 s. Derrubá-lo antes dá 10 de ouro e 12 de vida. Primeiro selo.
- **Som ambiente:** tocha, corrente e goteira.

## 1 · Galeria da ponte
- **Função no ritmo:** apertar em espaço estreito.

| Onda | Inimigos | O que ensina |
|---|---|---|
| 1 | Corrompido e Esqueleto | Sair do ponto de queda |
| 2 | Guarda + Arqueiro e Esqueleto / 2 Esqueletos + Corrompido | Reforço pelas costas |
| 3 | 2 Guardas e Arqueiro / Necromante e 2 Esqueletos | Alvo prioritário |

- **Regra, segredo e prêmio:** a ponte tem 3,65 m para cada lado. Quem volta depois de limpar cinco salas enfrenta uma ronda, que dá 15 de ouro.
- **O que muda:** só as ondas.
- **Som ambiente:** vento forte, corrente e rangido. Conferir se o vento cobre o aviso do arqueiro.

## 2 · Celas
- **Função no ritmo:** apertar e oferecer uma escolha.

| Onda | Inimigos | O que ensina |
|---|---|---|
| 1 | Arqueiro, Corrompido e Esqueleto | Combinar perto e longe |
| 2 | 2 Corrompidos + 2 Esqueletos / Guarda e Corrompido + Arqueiro | Não parar |
| 3 | Guarda, Corrompido e Arqueiro | Os três juntos |

- **Regra, segredo e prêmio:** libertar a ferreira chama Guarda e Arqueiro, e muda a Forja. Uma cela guarda baú de 35 de ouro. Cura de 30. Segundo selo.
- **Som ambiente:** goteira, corrente e rangido.

## 3 · Ossário
- **Função no ritmo:** ensinar o Necromante e fechar com o Executor.

| Onda | Inimigos | O que ensina |
|---|---|---|
| 1 | Necromante e 2 Esqueletos | Derrubar quem ergue |
| 2 | Necromante, Corrompido e Guarda | Atravessar a defesa |
| 3 | 2 Esqueletos dos três túmulos | Tampar túmulo, 1,6 s cada |
| 4 | Executor, Necromante e Esqueleto | Primeiro golpe pesado |

- **Regra, segredo e prêmio:** Coração do Inverno. O terceiro selo exige uma luta.
- **Som ambiente:** vento, fundo grave, osso e goteira.

## 4 · Forja
- **Função no ritmo:** o ponto mais apertado da primeira metade.

| Onda | Inimigos | O que ensina |
|---|---|---|
| 1 | 2 Corrompidos | Mover-se entre as grelhas |
| 2 | 2 Guardas + 2 Arqueiros / Necromante e 2 Esqueletos + Corrompido | Cerco |
| 3 | Arqueiro e Executor | Golpe pesado com tiro |
| 4 | Guarda, Necromante e Arqueiro | Três prioridades |

- **Regra da sala:** três grelhas soltam fogo a cada 2,6 s, com aviso de 0,8 s, dano 13 e círculo de 1,65 m. As duas linhas se revezam. Depois de libertar a ferreira, só a linha do norte acende.
- **Sons das grelhas:** `grelha-aviso` com a brasa subindo e `grelha-fogo` na chama, um por fileira. **Pendência:** no Difícil o aviso cai para 0,63 s.
- **Segredo e prêmio:** têmpera de 12% de dano, duas vezes, por 30 e 60 de ouro. Sino da Alvorada. Quarto selo.
- **Som ambiente:** forno, tocha, bigorna e corrente.

## 5 · Capela
- **Função no ritmo:** descansar.
- **Ondas:** nenhuma. Uma provação opcional tem três ondas e dá 20 de vida máxima.
- **Regra, segredo e prêmio:** descanso cura tudo. Quinto selo.
- **Som ambiente:** água e goteira. Música em 54 batidas por minuto.

## 6 · Mercado
- **Função no ritmo:** gastar o ouro e respirar.
- **Ondas:** nenhuma. Depois do Pacto da Viúva, há uma batida da Ordem com duas ondas. Vencer dá 20 de ouro e cura 45.
- **Prêmio:** Último Juramento por 20 de ouro. Frasco que cura 45, a partir de 15 de ouro, 5 a mais por compra.
- **Som ambiente:** tocha, rangido e moeda.

## 7 · Cofre
- **Função no ritmo:** premiar com risco.

| Onda | Inimigos | O que ensina |
|---|---|---|
| 1 | Necromante, Guarda e Arqueiro | Prioridade |
| 2 | 2 Corrompidos + Necromante / 2 Guardas + Corrompido | Reforço |
| 3 | Esqueleto, Executor e Esqueleto | Golpe pesado com cerco |

- **Regra, segredo e prêmio:** Pacto da Viúva e 25 de vida máxima. Três baús de 20, 35 e 60 de ouro. Porta redonda dos cinco selos.
- **O que muda:** as ondas e os móveis.
- **Som ambiente:** fundo grave, moeda e goteira.

## 8 · Tribunal
- **Função no ritmo:** a prova antes do chefe.

| Onda | Inimigos | O que ensina |
|---|---|---|
| 1 | Guarda, Necromante e Corrompido | Aquecer |
| 2 | Guarda e Arqueiro + Guarda e Arqueiro / Corrompido e Esqueleto + Corrompido e Necromante | Duas frentes |
| 3 | Executor, Esqueleto e Arqueiro | Golpe pesado |
| 4 | Executor e 2 Necromantes | Quebrar o elo |

- **Regra da sala:** o Executor não recebe dano enquanto os Necromantes ligados a ele vivem.
- **Segredo e prêmio:** a chave do chefe, Lamento do Carcereiro e 40 de vida.
- **Som ambiente:** vento, corrente e rangido.

## 9 · Arena das Correntes
- **Função no ritmo:** o chefe.
- **Ondas:** só o [Carcereiro](chefes.md).
- **Regra, segredo e prêmio:** as paredes param a investida. 100 de ouro e a saída.
- **Espaço:** conferir os anéis de 7 m com quatro jogadores.
- **Som ambiente:** vento, forno, fundo grave, corrente e bigorna. Conferir se a bigorna e a corrente se confundem com o aviso `corrente-gira`.
