# Fichas do Templo no Deserto

Começadas em 24/12/2026 pela frente de mapa. **No `testar.html`, em teste.** Fora do `index.html` até o ok do Léo. Modelo e regras no [padrão de produção](../padrao-de-producao.md), direção em [direcao-do-jogo.md](../direcao-do-jogo.md). Os números podem mudar até a entrada no jogo.

## Mapa
- **Identidade:** vale de rocha e dunas ao entardecer que sobe até um templo meio soterrado. Pedra cor de mel, pintura azul e vermelha gasta, sombra arroxeada. Em volta, dunas baixas e ruínas no lugar do escuro.
- **Regra própria:** areia movediça. Puxa para o meio e, no meio, fere. Depois de ferir, solta por 1,6 s. A esquiva sai dela.
- **Caminho:** Vale das Dunas, Mar de Dunas, Pórtico do Sol. Dali divide entre a Galeria das Lanças, que tem a chave, e a Câmara dos Sarcófagos, que tem o baú. As duas levam ao Santuário de Sekhet.
- **Segredo:** com o Mar de Dunas livre, a tecla H cava a escada soterrada no lado leste. Ela leva à Câmara dos Sarcófagos.
- **Elenco:** Escaravelho, Escorpião Gigante, Múmia, Sacerdote-Chacal e Sekhet, o faraó.
- **Imagem:** [planta](../referencias/planta-do-deserto-v1.png), [outras salas](../referencias/outras-salas-deserto-v1.png), santuário [antes](../referencias/santuario-de-sekhet-antes-v1.png) e [depois](../referencias/santuario-de-sekhet-depois-v1.png).
- **Entrada na campanha:** depois da Geleira, na ordem que o jogador escolher entre os mapas do meio.

## Alturas e ligações
Cada sala é plana. A altura muda só no caminho entre elas. Degrau de cerca de 0,3 de altura por 0,5 de fundo. **Montado em cópia (`estudos/mapa-continuo/deserto.html`), falta o ok do Léo em movimento.** Da Galeria e da Câmara o caminho dá a volta por trás do Pórtico até o Santuário. Na luta, lanças saem do piso e fecham as passagens. As lanças, os corredores murados e as dunas usam as peças já aprovadas do Deserto, sem imagem própria.

| De | Para | Altura | Ligação |
|---|---|---|---|
| Vale das Dunas (0) | Mar de Dunas (1,2) | sobe 1,2 | rampa de areia, larga |
| Mar de Dunas (1,2) | Pórtico do Sol (3) | sobe 1,8 | escada larga de pedra, 6 degraus, meio coberta de areia |
| Pórtico do Sol (3) | Galeria das Lanças (4,2) | sobe 1,2 | escada, 4 degraus, a oeste |
| Pórtico do Sol (3) | Câmara dos Sarcófagos (1,8) | desce 1,2 | escada, 4 degraus, a leste |
| Galeria das Lanças (4,2) | Santuário de Sekhet (6) | sobe 1,8 | escada, 6 degraus |
| Câmara dos Sarcófagos (1,8) | Santuário de Sekhet (6) | sobe 4,2 | escada longa, 14 degraus com um patamar no meio |
| Mar de Dunas (1,2) | Câmara dos Sarcófagos (1,8) | sobe 0,6 | passagem secreta, 2 degraus |

## Situação das salas

| Sala | Função no ritmo | Ondas provisórias | Situação |
|---|---|---|---|
| Vale das Dunas | Entrada, primeira luta curta | 3 Escaravelhos | Montada pela imagem |
| Mar de Dunas | Ensinar a areia movediça | 2 Escaravelhos e 1 Múmia, depois 1 Escorpião, 2 Escaravelhos e 1 Múmia | Montada pela imagem |
| Pórtico do Sol | Descanso, sem luta | Nenhuma | Montada pela imagem |
| Galeria das Lanças | Luta com a chave, entre placas de lanças | 1 Múmia, 1 Sacerdote e 1 Escaravelho, depois 1 Escorpião e 2 Múmias | Montada pela imagem |
| Câmara dos Sarcófagos | Sala do baú | 2 Múmias e 1 Sacerdote, depois 1 Múmia, 1 Escorpião, 1 Sacerdote e 1 Escaravelho | Montada pela imagem |
| Santuário de Sekhet | Chefe | 2 Escaravelhos, 1 Sacerdote e 1 Múmia, com ele dormindo no trono. Depois ele | Montada pela imagem |

## Perigos do chão
- **Areia movediça:** três poços no Mar de Dunas e dois nos cantos do Santuário, na segunda fase.
- **Placas de lanças:** seis na Galeria, em dois grupos que se alternam, e duas no Santuário. A placa estala, treme e só então as lanças sobem. Vale para jogadores e inimigos. Cada subida fere uma pessoa só uma vez.

## Inimigo · Escaravelho
- **Imagem:** [referência](../referencias/escaravelho-v1.png). Modelo próprio no Blender, 4.172 triângulos.
- **Papel:** enxame rápido. Obriga a olhar de onde vem a bola.
- **Atributos de base:** vida 60, velocidade 4,7, dano 13.
- **Movimento:** anda de costas, empurrando a bola em brasa com as patas de trás. De perto larga a bola e se vira de frente.
- **Golpe · chute:** entre 2,5 e 9 m. Abaixa a frente, a brasa da bola acende por 0,85 a 1,1 s e ele chuta em linha reta a 10,5 m/s. Leva 3,4 s para juntar outra bola.
- **Golpe · bote:** até 2,4 m. Abre as asas, zumbe por 0,62 a 0,78 s e salta com a cabeça, em uma faixa de 2,5 m, com 80% do dano.
- **Como responder:** sair da linha da bola ou devolver com o escudo. Sem a bola ele precisa chegar perto.
- **Sons:** `escaravelho-arma`, `-chuta`, `-quebra`, `-zumbe` e `-casca`.
- **Som das pancadas, 25/12/2026, no `testar.html` desde 26/12:** `escaravelho-quebra` com um estalo só. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Queda:** vira de barriga para cima, as patas encolhem e a bola se desfaz.

## Inimigo · Escorpião Gigante
- **Imagem:** [referência](../referencias/escorpiao-gigante-v1.png). Modelo próprio no Blender, 8.844 triângulos.
- **Papel:** inimigo grande. Perigoso de longe e de perto, lento para virar.
- **Atributos de base:** vida 270, velocidade 2,6, dano 18. Quase não é empurrado.
- **Golpe · jato:** entre 3,1 e 9,6 m. Firma as patas, a ponta da cauda acende por 1,05 a 1,3 s e jorra veneno em uma faixa de até 9 m por 1,25 m. Deixa uma poça que fere por cerca de 3 s. O jato tira 85% do dano.
- **Golpe · garra:** até 3,15 m, de frente. Recua a garra grande por 0,82 a 1,07 s e fecha em leque. Às vezes emenda no ferrão, que cai 2,5 m à frente depois de 0,62 s.
- **Golpe · cauda:** resposta a quem fica nas costas ou a dois jogadores perto. Enrola a cauda por 0,85 a 1 s e gira, em um círculo de 3,1 m.
- **Como responder:** andar para o lado durante o jato e entrar pelo lado da garra pequena. Depois de cada golpe fica cerca de 0,9 s parado.
- **Sons:** `escorpiao-pata`, `-estala`, `-carrega`, `-jorra`, `-fecha`, `-corta` e `-crava`.
- **Som das pancadas, 25/12/2026, no `testar.html` desde 26/12:** `escorpiao-corta` com um estalo só. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Queda:** as patas cedem e a cauda tomba por último.

## Inimigo · Múmia
- **Imagem:** [referência](../referencias/mumia-v1.png). Modelo próprio no Blender, 11.596 triângulos.
- **Papel:** muralha lenta. Fecha o caminho e pune quem fica parado, mesmo de longe.
- **Atributos de base:** vida 190, velocidade 2,7, dano 19.
- **Golpe · pancada:** até 3,2 m. Ergue o braço enorme por 0,95 a 1,28 s e bate no chão, com 120% do dano.
- **Golpe · fileira de pedras:** entre 3,4 e 7,6 m. A mesma pancada, com 1,15 a 1,44 s de preparo, levanta pedras em linha até o alvo, com 70% do dano.
- **Golpe · varrida:** até 2,9 m, ou contra quem fica nas costas. Torce o corpo por 0,78 a 0,94 s e varre em volta, com 80% do dano.
- **Como responder:** ver se o braço sobe ou se o corpo torce. Subiu, sair para o lado. Torceu, sair de perto.
- **Sons:** `mumia-passo`, `-geme`, `-bate`, `-varre` e `-pedras`.
- **Som das pancadas, 25/12/2026, no `testar.html` desde 26/12:** `mumia-bate` sem grãos e `mumia-pedras` com uma rachadura só. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Queda:** cai de joelhos e depois de bruços.

## Inimigo · Sacerdote-Chacal
- **Imagem:** [referência](../referencias/sacerdote-chacal-v1.png). Modelo próprio no Blender, 6.250 triângulos.
- **Papel:** frágil, fica atrás. Quem não o derruba luta duas vezes com os outros.
- **Atributos de base:** vida 80, velocidade 3, dano 13.
- **Rito:** se há aliado ferido por perto, ergue o cajado e abre um círculo dourado de 4,6 m por 1,9 s. No fim, cada aliado no círculo recupera 26% da vida. **Perder 16% da vida durante o rito quebra a cura e o deixa tonto.** O círculo aparece em qualquer dificuldade. Só um rito por vez na sala.
- **Golpe · disco de sol:** até 11 m. Recua o cajado por 0,9 a 1,24 s e lança. Às vezes três em leque, fora do Fácil.
- **Golpe · empurrão:** até 2,4 m. Onda curta que afasta, com 70% do dano. O escudo segura.
- **Como responder:** ir direto nele quando o círculo abrir.
- **Sons:** `sacerdote-canta`, `-cura`, `-quebra`, `-junta` e `-solta`.
- **Queda:** cai sobre o próprio cajado.

## Chefe · Sekhet, o Faraó do Sol Partido
- **Imagem:** [sekhet-v1](../referencias/sekhet-v1.png). Modelo próprio no Blender, 12.280 triângulos.
- **Papel:** dono do santuário. Dorme no trono durante a primeira onda. Vencida a onda, o disco acende e ele levanta.
- **Valores:** 1.480 de vida e 19 de dano base, antes do nível de dificuldade.

| Golpe | Aviso | Como se lê | Resposta |
|---|---|---|---|
| Cajado | 0,98 s, e 0,68 s na volta | recua o cajado para o lado e torce o tronco | esquivar ou sair do alcance de 4,7 m |
| Pancada | 1,12 s, e 0,58 s até as pedras | ergue o cajado acima da cabeça; depois força o cajado cravado, treme, o disco acende e a pedra range (`sekhet-racha`) antes de três fileiras de pedra, ou quatro na segunda fase | sair da frente e ficar entre as fileiras |
| Garra | 0,8 s | recua a mão esquerda aberta | esquivar para o lado |
| Raio de sol | 1,4 s | o disco gira e acende, com o som subindo (`sekhet-carrega`). A linha de luz no chão saiu em 25/12/2026, a pedido do Léo | ir para trás de uma coluna ou sair da linha |
| Areia | 0,95 s, e 0,84 s por queda | aponta a mão para cima, com um sopro antes de cada queda; só alguns grãos se mexem onde a coluna sobe. O desenho no chão saiu em 25/12/2026 | não parar |
| Giro | 0,92 s | torce o corpo inteiro | é a resposta a quem fica nas costas |

- **As colunas seguram o raio.** É a regra da sala.
- **Segunda fase, com 55% da vida:** ele quebra o próprio trono, uma coluna cai na frente, à esquerda, e a areia abre nos dois cantos do fundo. O raio passa a varrer a sala por 1,5 s.
- **Cansaço:** depois de quatro a seis golpes ele se apoia no cajado por 2,5 s. É a hora de bater.
- **Sons:** onze próprios, `sekhet-*`.
- **Som das pancadas, 25/12/2026, no `testar.html` desde 26/12:** `sekhet-bate` e `sekhet-areia` sem grãos. `sekhet-racha` ficou, porque avisa um golpe. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Queda:** cai de joelhos, o disco apaga e se solta das costas, e ele tomba.

## Música e som ambiente
- **Música:** própria, em `src/mapas/deserto-musica.js`. Batidas por minuto: 52 na calma, 60 no Pórtico, 88 na luta, 80 e 100 no Sekhet. No máximo quatro vozes. Enquanto ele dorme no trono toca a música calma. **Ninguém ouviu ainda.**
- **Ambiente:** vento com areia lá fora, areia que escorre do teto e pedra que se acomoda lá dentro.

## Comparação com as imagens
Folhas em `estudos/deserto`, com a imagem ao lado do jogo: [salas](../../estudos/deserto/comp-salas.jpg), [santuário](../../estudos/deserto/comp-santuario.jpg), [Escaravelho](../../estudos/deserto/comp-escaravelho.jpg), [Escorpião](../../estudos/deserto/comp-escorpiao.jpg), [Múmia](../../estudos/deserto/comp-mumia.jpg), [Sacerdote](../../estudos/deserto/comp-sacerdote.jpg) e [Sekhet](../../estudos/deserto/comp-sekhet.jpg).

Diferenças que ficaram:
- As cores estão mais claras e alaranjadas que nas imagens, por causa da luz de fim de tarde.
- As faixas da Múmia têm menos fios soltos e o metal tem menos marcas de uso.
- As laterais do Santuário são mais baixas, para a câmera ver a luta.

## Dificuldade medida
Jogador simulado que anda em círculo de perto e bate, duas partidas por caso, em 24/12/2026. Vidas perdidas no Fácil, no Normal e no Difícil. É uma medida pequena: serve para comparar, não para cravar.

| Luta | Fácil | Normal | Difícil |
|---|---|---|---|
| Lobos, da Geleira, para comparar | 0 | 0,15 | 0,80 |
| 3 Escaravelhos | 0,11 | 0,32 | 0,94 |
| Escorpião | 0,06 | 0,84 | 1,79 |
| Múmia e Sacerdote | 0 | 0,61 | 2,50 |
| Grupo misto | 0,17 | 0,84 | 3,22 |
| Sekhet | 0,90 | 2,48 | 6,75 |

Escorpião e Sekhet foram medidos antes do último ajuste, que baixou o dano do Escorpião de 20 para 18 e corrigiu as lanças.

## Velocidade
Quatro jogadores e seis inimigos, 1920x1080, Intel UHD, com o computador ocupado. Tempo mediano por quadro, três medidas: Câmara dos Sarcófagos 29, 34 e 34 ms; a quinta sala da Geleira 32, 29 e 28 ms. O fundo de dunas tem a luz pintada, para não pesar.

## O que falta
- Conferir cada golpe em movimento, jogando.
- Ok do Léo para as salas ligadas, na cópia, e depois a entrada no `testar.html`.
- Alguém ouvir a música e os sons. O teste só garante que nenhum está mudo ou com defeito.
- O ok do Léo, jogando.
