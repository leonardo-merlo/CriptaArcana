# Animação e contato

[Guia](README.md) · [Espada](../../src/combate/espada-aventureiro.js) · [Guarda](../../src/inimigos/guarda.js) · [Arqueiro](../../src/inimigos/arqueiro.js)

## Contrato de movimento

Fixar o pivô onde a peça gira. Confirmar o ponto de contato no espaço do mundo depois de aplicar a cadeia pai e filho. Ombro conduz, cotovelo transfere força, punho orienta, ponta conclui. Pelve e tronco antecipam a passada, a faixa e a trança ficam ligeiramente atrás do gesto. Dar intenção aos dois braços. Ao espelhar uma arma, conferir mão dominante e a normal da face.

| Ação | Preparação | Contato | Saída |
|---|---|---|---|
| Andar | Troca de apoio e inclinação leve | Pé plantado durante o peso | Oscilação diminui ao parar |
| Espada | Recuo e rotação do tronco | Lâmina cruza a frente junto do dano | Recuperar ou encadear do lado correto |
| Guarda | Escudo sobe, pé de trás sustenta | Faísca no ponto defendido | Abrir a postura antes do ataque |
| Arqueiro | Separar mão e corda, fixar mira | Projétil sai da ponta na soltura | Corda relaxa e segunda flecha é anunciada |
| Adagas | Base baixa, punhos separados | Golpes alternados e terceiro cruzado | Ponta volta para fora do corpo |
| Conjuração | Folha vira e cristal recebe energia | Disparo, impulso do braço e luz | Cristal escurece, leitura de recarga |
| Golpe recebido | Manter pose até impacto | Recuar na direção física adequada | Recuperar sem deslizar ou travar a IA |
| Queda | Interromper golpe e aviso | Massa cede pela base | Remover efeitos e barra sem dano fantasma |

Usar o relógio da simulação. Expressar fases em segundos ou frações da duração e disparar o impacto na passagem pelo limiar, inclusive com quadros lentos. O combo atual da espada usa frações de contato de 0,32 e 0,44. Conferir no código antes de alterar. A pausa curta de contato afeta a pose local. Alterar toda a simulação pode modificar mira, colisão e tempo de defesa.

## Roteiro de avaliação

Registrar repouso, preparo máximo, primeiro contato, maior extensão e retorno. Rodar em velocidade normal e em ¼. Com o tempo pausado, avançar um quadro por vez. Verificar início parado, ataque em deslocamento, giro de 180°, colisão na parede, defesa ou esquiva imediatamente antes e depois do contato e morte na preparação. Repetir com baixa taxa de quadros. O gesto precisa continuar reconhecível quando a partícula for removida. Não aprovar a animação apenas por uma imagem bonita.

## Repertório de cada personagem

Antes de modelar, copie a [ficha](../revisoes-visuais/modelo.md) e preencha uma linha por ação e por variante de ataque. Para cada ação registre se existe, se precisa de ajuste, se falta ou se não se aplica, com justificativa. A defesa deve corresponder a uma mecânica real. Um arqueiro vulnerável pode tentar recuar se esse comportamento existir. Erguer o arco como se bloqueasse dano criaria uma promessa falsa.

| Estado | O que o jogador precisa perceber | Detalhe a verificar |
|---|---|---|
| Repouso e alerta | Percebeu o jogador | Respiração discreta, cabeça orienta antes do tronco, arma ganha prontidão |
| Partida, marcha, giro e parada | Direção e velocidade | Transferir peso antes do passo, plantar pé na freada, preservar impulso da roupa |
| Preparação de cada ataque | De onde vem, para onde vai e quando esquivar | Ler pelos ombros, base e arma mesmo sem marca no chão. Registrar o último instante de correção da mira |
| Execução e recuperação | Quando há dano e quando contra-atacar | Sincronizar gume, mão ou projétil. Completar o arco e retomar o equilíbrio inclusive ao errar |
| Defesa, bloqueio, esquiva e quebra | O que evitou o dano e quando a proteção acabou | Distinguir entrar em guarda, sustentar, absorver contato, perder apoio e baixar a arma |
| Ferimento, interrupção e atordoamento | Se o golpe em curso continua | Separar reação curta de cancelamento. Um impacto leve não cria uma pausa extra na inteligência do inimigo |
| Queda temporária e retorno | Se o personagem ainda pode voltar | Aventureiro derrubado conserva sinais de resgate quando aplicável. Retomar com mão de apoio, joelho e pé firmes |
| Derrota definitiva | Que a ameaça terminou e o corpo tem peso | Perda de sustentação, contato, movimento residual, repouso e retirada discreta |

## Morte dos inimigos

A direção proposta é deixar o corpo repousar no chão. Antes da implementação, apresentar uma prancha do guarda em sequência, junto ao [elenco](../referencias/elenco-v1.png), vista na câmera de jogo. Usar o mesmo golpe, piso e escala. Registrar as poses de perda de apoio, primeiro contato e repouso. Conservar a identidade de cada personagem durante a queda.

1. Partir da pose exata do último golpe recebido. Cancelar preparação, mira e avisos dependentes do atacante. Respeitar as regras dos projéteis que já partiram. Remover barra e capacidade de atacar no instante da derrota.
2. Escolher a direção pela origem do impacto e pelo espaço livre. Junto à parede ou à borda da ponte, usar queda curta de joelhos ou lateral. Flexionar quadris e joelhos antes do torso. Evitar girar o personagem inteiro como uma peça rígida.
3. Fazer quadril, ombro, arma e tecido assentarem em momentos diferentes. Apoiar o volume no piso sem enterrá-lo. Tocar o som do material no contato real, com poeira breve onde fizer sentido. Conferir se a mão acompanha a arma até soltá-la ou repousar.
4. Manter a pose final visível. Testar inicialmente queda de 0,5 a 0,9 s e repouso de 3 a 5 s para inimigos comuns. São valores para ensaio. Ajustar pela leitura em grupo. Retirar aos poucos sem encolher ou afundar em cena. Para chefes, experimentar permanência até a saída se a passagem continuar legível.
5. Separar o corpo visual do inimigo ativo. O corpo não recebe golpes, bloqueia caminhos, atrai mira ou segura ondas. Preservar o instante das recompensas, contagem de baixas e abertura de saída. Definir limite de corpos por sala a partir de medições, retirar primeiro os mais antigos e limpar ao trocar de sala, reiniciar e repor a cena. Preservar geometria e materiais compartilhados.

### Propostas por silhueta para a prancha

| Personagem | Preparação característica | Derrota |
|---|---|---|
| Guarda | Firma o pé e afasta o escudo para liberar a espada | Joelho cede, borda do escudo bate e o ombro assenta de lado |
| Arqueiro | Ombro abre, mão tensiona a corda e fixa o alvo | Corda relaxa, arco baixa e corpo cai de lado sobre o quadril |
| Esqueleto | Cotovelo ergue o sabre antes do corte | Articulações cedem em sequência e ossos ficam agrupados no ponto de queda |
| Corrompido | Ombro pesado recua e o tronco comprime | Braço pesado toca primeiro e puxa o restante do corpo |
| Necromante | Lanterna se eleva antes da conjuração | Luz enfraquece, joelhos cedem e manto se acumula na base |
| Executor | Duas mãos puxam o machado e abrem a base | Machado assenta, mãos perdem tensão e o torso acompanha o peso |
| Carcereiro | Cada fase anuncia o golpe com uma postura própria | Distinguir mudança de fase da derrota. Correntes perdem tensão e corpo se acomoda sem encobrir a saída |

### Pontos de integração e prova

Em [ia.js](../../src/inimigos/ia.js), conferir killEnemy, o ramo de morte e a remoção no fim da atualização. Na expedição o temporizador inicial é 0,35 s. Hoje os modelos com orderPose tombam e afundam e os demais encolhem. Em [expedicao.js](../../src/mapas/expedicao.js), enemies.length condiciona ondas e reforços. Aumentar apenas o temporizador pode atrasar o encontro. Preservar o comportamento da campanha ao desenvolver a prévia.

No laboratório usar Elenco → Queda para o ensaio isolado. Para testar direção e cancelamento, provocar também uma baixa real durante preparação, contato e recuperação. Comparar 1× e ¼×, frente e costas, junto ao pilar e no centro da ponte. Testar mortes simultâneas, último inimigo, passagem de fase, troca de sala e reinício. Registrar em vídeo ou sequência de quadros a passagem do golpe para o repouso e conferir uma única recompensa por baixa. O comando Queda sozinho não comprova a reação a um impacto real.
