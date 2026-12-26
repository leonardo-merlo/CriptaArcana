# Fichas da Floresta Antiga

Começadas em 24/12/2026 pela frente de mapa. **No `testar.html` desde 26/12/2026, em teste, com salas ligadas e como quinto mapa da campanha.** Fora do `index.html`. Modelo e regras no [padrão de produção](../padrao-de-producao.md), direção em [direcao-do-jogo.md](../direcao-do-jogo.md). Números medidos em cópia. Continuam em teste até o ok do Léo.

## Mapa
- **Identidade:** floresta antiga e úmida, com troncos enormes, musgo e luz verde e dourada entre as copas. A corrupção aparece em rachaduras escuras com brilho magenta. Em volta, encosta, troncos e copas no lugar do escuro.
- **Regras próprias:** raízes que sobem e viram parede por alguns segundos, e a flor do sono, que adormece quem está perto.
- **Caminho:** Boca da Gruta, Bosque dos Javalis. Dali divide entre o Charco dos Cogumelos, que tem a chave, e o Santuário Musgoso, que tem o baú. As duas sobem até a Clareira do Druida e, com a chave, ao Coração de Sylvara.
- **Segredo:** um tronco oco no Charco esconde a trilha que leva ao Santuário.
- **Elenco:** Javali de Espinhos, Cogumelo Velho, Vagalume Lanterna, Ent Adormecido e Sylvara.
- **Imagem:** [planta](../referencias/planta-da-floresta-v1.png), [caminho](../referencias/caminho-da-floresta-v1.png), [outras salas](../referencias/outras-salas-floresta-v1.png), Coração [antes](../referencias/coracao-de-sylvara-antes-v1.png) e [depois](../referencias/coracao-de-sylvara-depois-v1.png). A planta manda na ordem e na altura das salas. A folha das salas manda na forma e nos objetos.
- **Entrada na campanha:** um dos mapas do meio, um pouco mais difícil que o Deserto.

## Alturas e ligações
Cada sala é plana. A altura muda só no caminho entre elas, ao ar livre, e o grupo anda por ele. Feito sobre a [base do mapa contínuo](../mapa-continuo-base.md). Cada lance de escada tem 8 degraus e sobe 2,4.

| De | Para | Altura | Ligação |
|---|---|---|---|
| Boca da Gruta (0) | Bosque dos Javalis (1,8) | sobe 1,8 | rampa de terra |
| Bosque dos Javalis (1,8) | Charco dos Cogumelos (0,6) | desce 1,2 | rampa de terra, a oeste |
| Bosque dos Javalis (1,8) | Santuário Musgoso (4,2) | sobe 2,4 | escada de pedra, a leste |
| Charco dos Cogumelos (0,6) | Clareira do Druida (6,6) | sobe 6 | dois lances de madeira com patamar, curva e rampa |
| Santuário Musgoso (4,2) | Clareira do Druida (6,6) | sobe 2,4 | escada de pedra, curva e caminho plano |
| Clareira do Druida (6,6) | Coração de Sylvara (9) | sobe 2,4 | escada de madeira, fechada até ter a chave |
| Charco dos Cogumelos (0,6) | Santuário Musgoso (4,2) | sobe 3,6 | segredo: trilha que começa no tronco oco e passa por trás do Bosque. Tem a largura dos outros caminhos e um barranco redondo por dentro de cada curva, para ninguém parar no canto |

- **Mudou da primeira proposta:** o Santuário, a Clareira e o Coração subiram, para todo lance de escada ter a mesma medida. A ordem das alturas da planta foi mantida.
- **Passagem fechada:** uma raiz viva sobe do chão na boca do caminho durante a luta, e na Clareira enquanto falta a chave.
- **Saída do mapa:** no Coração, ao pé da escada à direita da árvore, com marca no chão.

## Situação das salas

| Sala | Função no ritmo | Ondas | Situação |
|---|---|---|---|
| Boca da Gruta | Entrada, primeira luta curta | 2 Javalis | Pronta, à espera do Léo |
| Bosque dos Javalis | Ensinar a fazer o Javali bater nos tocos e nas raízes vivas | 2 Javalis e 1 Vagalume, depois 2 Javalis e 2 Vagalumes | Pronta, à espera do Léo |
| Charco dos Cogumelos | Luta com a chave e a flor do sono | 2 Cogumelos e 1 Vagalume, depois 2 Cogumelos, 1 Javali e 1 Vagalume | Pronta, à espera do Léo |
| Santuário Musgoso | Sala do baú, com raízes vivas | 1 Ent e 1 Vagalume, depois 1 Ent, 1 Cogumelo e 1 Javali | Pronta, à espera do Léo |
| Clareira do Druida | Descanso, sem luta | Nenhuma | Pronta, à espera do Léo |
| Coração de Sylvara | Chefe | 2 Javalis e 2 Vagalumes, com ela dormindo. Depois ela | Pronta, à espera do Léo |

- **Ouro por sala:** 25, 35, 40, 40, 0 e 140. O baú do Santuário dá 90 e vida cheia.
- **Quem entra pelo norte**, vindo da Clareira, encontra a onda do outro lado da sala.
- No Difícil cada onda ganha um Vagalume ou um Javali a mais, menos a da chefe.

## Perigo · Raiz viva
- **Imagem:** [Coração, depois](../referencias/coracao-de-sylvara-depois-v1.png). Peça `raiz_viva` do cenário.
- **Papel:** muda o caminho no meio da luta. Protege de golpes em linha e também atrapalha a fuga.
- **Onde:** duas no Bosque e duas no Santuário, uma de cada vez, a cada 4 a 6 s, da primeira onda em diante. No Coração são cinco lugares e só Sylvara as chama: duas por vez, três no Difícil.
- **Aviso:** a própria raiz força a terra, que solta torrões, e estala por 1,15 s. A rachadura magenta só aparece com a raiz já de pé.
- **Efeito:** sobe uma parede de 4,4 m por 6 s. Quem estava em cima é jogado para o lado livre e perde 14 de vida, antes da dificuldade.
- **Como responder:** sair de cima dos torrões. Fazer o Javali bater nela: ele fica tonto e a raiz quebra. A linha de Sylvara também quebra a raiz.
- **Garantias testadas:** nunca sobe embaixo do chefe ou do Ent, desce no fim da luta e, mesmo com todas em pé, nenhum canto da sala fica fechado.
- **Sons:** `raiz-treme`, `-sobe`, `-desce` e `-quebra`. São madeira e terra.

## Perigo · Flor do sono
- **Imagem:** [Coração, antes](../referencias/coracao-de-sylvara-antes-v1.png). Peças `flor_haste` e `flor_sino`.
- **Papel:** um lugar para não ficar, e uma arma para quem souber usar.
- **Onde:** uma no Bosque, uma no Charco e três no Coração, estas só depois que Sylvara se levanta. Uma abre a cada 6 a 9 s, quase sempre a mais perto de alguém.
- **Aviso:** o sino abre, brilha e toca quatro notas por 1,5 s. O pólen escapa do sino, sem desenhar o alcance no chão.
- **Efeito:** pólen em 2,9 m por 1,3 s. O jogador dorme 1 s no Fácil, 1,5 s no Normal e 2 s no Difícil. Qualquer golpe acorda. Depois são 7 s de proteção.
- **Nos inimigos:** os comuns dormem 2,6 s e acordam ao apanhar. Sylvara e o Ent que ainda dorme não sentem.
- **Como responder:** afastar-se da flor aberta, esquivar no momento em que solta ou levar os inimigos até ela.
- **Dificuldades:** no Fácil o aviso é um pouco maior. O chão não mostra a área em nenhuma dificuldade, a pedido do Léo em 25/12/2026.
- **Sons:** `flor-abre`, `flor-solta` e `sono-cai`.

## Inimigo · Javali de Espinhos
- **Imagem:** [referência](../referencias/javali-de-espinhos-v1.png). Modelo próprio no Blender, 11.578 triângulos.
- **Papel:** força bruta em linha reta. Ensina a usar o cenário.
- **Atributos de base:** vida 150, velocidade 3,6, dano 17. Quase não é empurrado.
- **Golpe · investida:** entre 2,6 e 10 m, com o caminho livre. Abaixa a cabeça, raspa o chão com a pata por 0,95 a 1,2 s e corre em linha reta a cerca de 11 m/s, até 9 m. Fere cada pessoa uma vez só.
- **Se bater em toco, raiz ou parede:** para com o impacto e fica tonto por 2,2 s. **É a hora de bater nele.** Se não bater em nada, freia e fica 0,8 s se recompondo.
- **Golpe · cabeçada:** até 2,4 m. Recua a cabeça por 0,6 a 0,75 s e joga as presas para cima, em leque à frente, com 70% do dano.
- **Combo:** nenhum. Entre um golpe e outro ele anda em volta, medindo a distância.
- **Como responder:** ficar de costas para um toco e sair da linha no fim do preparo.
- **Dificuldades:** no Fácil ele não corrige a direção. O chão não mostra a área em nenhuma dificuldade, a pedido do Léo em 25/12/2026. No Normal e no Difícil ele acompanha o alvo até a trava, e então a direção não muda mais.
- **Sons:** `javali-raspa`, `-corre`, `-bate`, `-cabeca` e `-bufa`. O bufo é curto e soprado, sem parecer ronco.
- **Som das pancadas, 25/12/2026, no `testar.html` desde 26/12:** `javali-bate` sem grãos. Medido e tocado em luta automática nas seis salas. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Queda:** dobra as patas da frente, escorrega e tomba de lado. A veia apaga.

## Inimigo · Cogumelo Velho
- **Imagem:** [referência](../referencias/cogumelo-velho-v1.png). Modelo próprio no Blender, 14.306 triângulos.
- **Papel:** lento e resistente. Toma conta de um pedaço do chão.
- **Atributos de base:** vida 215, velocidade 1,9, dano 15. Quase não é empurrado.
- **Golpe · anel de esporos:** até 3,7 m em volta dele. Ergue os braços por 1,15 a 1,45 s e cai sentado. A queda fere com 80% do dano. A nuvem fica 2,2 s no chão, entre 1,15 e 3,7 m, tira 16% do dano por segundo e deixa a pessoa um pouco lenta.
- **Golpe · tapa:** até 2,9 m, em leque à frente. Torce o corpo por 0,85 a 1,1 s e bate com 105% do dano.
- **Combo:** alterna os dois. Não repete o tapa.
- **Como responder:** sair do anel antes da queda. Depois dela ele fica sentado por quase 1,9 s: **é a hora de bater nele**, por dentro do anel, onde não há nuvem, ou de longe.
- **Dificuldades:** vida, dano, ritmo e pausa seguem a dificuldade. O chão não mostra a área em nenhuma dificuldade, a pedido do Léo em 25/12/2026.
- **Sons:** `cogumelo-passo`, `-geme`, `-incha`, `-senta`, `-sopra` e `-tapa`. O gemido é de resmungo cansado.
- **Queda:** senta, o chapéu escorrega para a frente e ele tomba de costas, com um último sopro de esporos.

## Inimigo · Vagalume Lanterna
- **Imagem:** [referência](../referencias/vagalume-lanterna-v1.png). Modelo próprio no Blender, 5.856 triângulos. As asas são opacas, e na imagem são um pouco transparentes.
- **Papel:** atira de longe e foge.
- **Atributos de base:** vida 95, velocidade 3,5, dano 18. Voa, mas é acertado como os outros.
- **Golpe · leque de luz:** de 2,8 a 10 m. Vira a lanterna para a frente por 0,95 a 1,25 s e solta três bolas em leque, com 75% do dano cada uma. No máximo dois Vagalumes preparam o tiro ao mesmo tempo.
- **Depois do tiro:** a lanterna apaga e ele desce por 1,25 s. **É a hora de bater nele.**
- **Fuga:** com alguém a menos de 3,2 m dá um arranco para trás e só consegue outro 2,2 s depois.
- **Combo:** nenhum.
- **Como responder:** passar entre as bolas e chegar nele com a lanterna apagada.
- **Dificuldades:** no Fácil ele trava a direção antes do fim do preparo. No Normal e no Difícil mira onde a pessoa vai estar.
- **Sons:** `vagalume-acende`, `-solta`, `-foge` e `-cai`.
- **Queda:** a luz pisca, ele gira e cai de costas.

## Inimigo · Ent Adormecido
- **Imagem:** [referência](../referencias/ent-adormecido-v1.png). Modelo próprio no Blender, 16.739 triângulos. Os olhos fechados não estão na imagem: são um pedido para a pose de sono.
- **Papel:** emboscada e força. Parece mais uma árvore da sala até acordar.
- **Atributos de base:** vida 360, velocidade 1,9, dano 22. Quase não é empurrado.
- **Sono:** fica de olhos fechados até alguém chegar a 3,3 m ou bater nele. Leva 1,35 s para acordar. Se for o último da sala, acorda sozinho depois de 16 s, para ninguém ficar procurando.
- **Golpe · varrida em meia-lua:** até 4,1 m. Leva o braço enorme para trás por 1,1 a 1,45 s e varre quase meia volta, com 110% do dano. Cobre mais o lado do braço enorme.
- **Golpe · pisão:** 2,7 m em volta. Ergue a perna da frente por 0,95 a 1,25 s e pisa, com 90% do dano.
- **Combo:** depois da varrida prefere o pisão em quem ficou colado.
- **Como responder:** entrar pelo lado do braço curto na varrida e sair de perto no pisão. **A hora de bater** é o 1 s depois de cada golpe.
- **Dificuldades:** vida, dano, ritmo e pausa seguem a dificuldade. O chão não mostra a área em nenhuma dificuldade, a pedido do Léo em 25/12/2026.
- **Sons:** `ent-passo`, `-acorda`, `-range`, `-varre`, `-pisa`, `-racha` e `-tomba`. São rangidos de madeira.
- **Som das pancadas, 25/12/2026, no `testar.html` desde 26/12:** `ent-varre` sem grãos. Medido e tocado em luta automática nas seis salas. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Queda:** os olhos fecham, as pernas cedem e ele tomba de lado, como árvore cortada.

## Chefe · Sylvara, o Coração da Floresta
- **Imagem:** [referência](../referencias/sylvara-v1.png). Modelo próprio no Blender. No código o tipo se chama `driade`, porque o jogo antigo já tem um `sylvara`.
- **Identidade:** metade viva, com folhas, flores brancas e olho dourado. Metade morta, quase preta, com veias magenta. Tem 4,8 m. No lugar das pernas, uma saia de raízes que rasteja.
- **Atributos de base:** vida 1.640, velocidade 2,4, dano 20.
- **Antes da luta:** dorme no oco da árvore, de olhos fechados, enquanto uma onda de inimigos é enfrentada. Depois abre os olhos e vem até a clareira. Leva 4 s, sem golpe.
- **Golpe · varrida do braço morto:** até 4,9 m, meia volta. Braço para trás por 1 s e 95% do dano. O braço cresce ao varrer. Pode voltar com a mão viva depois de 0,7 s, sempre na segunda fase.
- **Gesto que cresce:** desde 25/12/2026, o braço que vai bater quase dobra de tamanho durante o preparo e a mão solta brilho, dourado na viva e magenta na morta. Com a câmera de jogo o braço fino sumia contra o corpo. Tempo, alcance e dano não mudaram.
- **Golpe · palmas no chão:** círculo de 1,95 m, 3,1 m à frente. Ergue as duas mãos por 1 s, com 115% do dano.
- **Golpe · linha de raízes:** ergue a mão viva por 1,2 s com a terra saltando em volta dela, crava no chão e uma linha corre até 12,5 m a 15 m por segundo, com 105% do dano. Fora do Fácil vem uma segunda linha, mirada de novo. Na segunda fase a primeira sai em leque de três.
- **Golpe · raízes sob os pés:** três vezes (quatro na segunda fase), onde cada um vai estar. Ela baixa os braços e os joga para cima, grãos de terra saltam no ponto e a raiz estala por 0,86 s antes de subir, com 80% do dano.
- **Golpe · giro da saia:** 4,1 m em volta. Só para quem fica nas costas dela.
- **Segunda fase, com 55% da vida:** a terra racha em magenta, o toco da frente à esquerda quebra e as raízes vivas sobem duas a duas, a cada 14 s.
- **Como responder:** os tocos, as paredes e as raízes vivas seguram a linha. Sair de lado na linha, andar sem parar nas raízes dos pés e entrar por baixo do braço na volta. **A hora de bater** é o cansaço, depois de 4 a 6 golpes: ela se curva e as veias apagam.
- **Dificuldades:** no Fácil ela cansa a cada 4 golpes e não emenda a segunda linha. O chão não mostra a área em nenhuma dificuldade, a pedido do Léo em 25/12/2026. Vida, dano, ritmo e pausa seguem a dificuldade.
- **Golpes em sequência:** a volta da varrida, a segunda linha e a queda do toco têm rangido próprio.
- **Sons:** `syl-acorda`, `-passo`, `-canto`, `-range`, `-varre`, `-bate`, `-raizes`, `-pes`, `-parte` e `-dorme`. São madeira, folhas e notas longas.
- **Som das pancadas, 25/12/2026, no `testar.html` desde 26/12:** `syl-bate`, `syl-raizes` e `syl-pes` com um estalo de madeira só. Medido e tocado em luta automática nas seis salas. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Queda:** o lado doente pisca e apaga, a saia assenta, os olhos fecham e ela volta a dormir entre pétalas.

## Música e som ambiente
- **Música:** própria, em `src/mapas/floresta-musica.js`. Batidas por minuto: 58 na calma, 54 na Clareira, 92 na luta, 76 e 98 em Sylvara. No máximo quatro vozes. Enquanto ela dorme toca a música calma. **Ninguém ouviu ainda.**
- **Ambiente:** vento na copa, passarinho longe, madeira que se ajeita e gota nas poças do Charco.

## Comparação com as imagens
Folhas em `estudos/floresta`, com a imagem ao lado do jogo: [salas](../../estudos/floresta/comp-salas.jpg), [Coração](../../estudos/floresta/comp-coracao.jpg), [Javali](../../estudos/floresta/comp-javali.jpg), [Cogumelo](../../estudos/floresta/comp-cogumelo.jpg), [Vagalume](../../estudos/floresta/comp-vagalume.jpg), [Ent](../../estudos/floresta/comp-ent.jpg) e [Sylvara](../../estudos/floresta/comp-sylvara.jpg).

Diferenças que ficaram:
- **A mata em volta é mais verde e mais simples:** copas facetadas, com menos troncos à vista e menos azul ao longe.
- **Não há rio embaixo**, e as cachoeiras são curtas e poucas.
- **O barranco é mais baixo e arredondado** que os paredões das imagens. As pedras têm mais musgo e menos cinza.
- **O chão é mais escuro** e tem menos manchas de sol.
- **Santuário:** colunas e cervo são menores, para a câmera ver a luta.
- **Sylvara parece menor e mais fina** na câmera de jogo, que olha de cima. O rosto é mais simples. A câmera mais próxima da base nova não vale com chefe vivo: na luta ela volta à distância de antes.
- As escadas são mais curtas, para o grupo não andar demais entre as salas.

## Tamanho das salas
Chão desenhado, em metros quadrados, medido em 25/12/2026. Entre parênteses, o que sobra fora dos obstáculos. O Léo pediu salas um pouco maiores nos próximos mapas.

| Função | Deserto | Floresta |
|---|---|---|
| Entrada | Vale das Dunas, 245 (181) | Boca da Gruta, 267 (221) |
| Primeira luta grande | Mar de Dunas, 379 (316) | Bosque dos Javalis, 381 (343) |
| Descanso | Pórtico do Sol, 295 (209) | Clareira do Druida, 335 (279) |
| Lateral a oeste | Galeria das Lanças, 283 (233) | Charco dos Cogumelos, 344 (317) |
| Lateral a leste | Câmara dos Sarcófagos, 304 (222) | Santuário Musgoso, 334 (272) |
| Chefe | Santuário de Sekhet, 454 (383) | Coração de Sylvara, 460 (381) |

O Coração tinha 423 (348) e cresceu no mesmo dia, com os dois tocos da frente um pouco mais afastados. O Bosque é mais largo e 2,5 m mais raso que o Mar de Dunas.

## Dificuldade medida
Jogador simulado que anda em círculo de perto e bate, três partidas por caso, em 25/12/2026, na Boca da Gruta e no Coração. Vidas perdidas no Fácil, no Normal e no Difícil. É uma medida pequena: serve para comparar, não para cravar.

| Luta | Fácil | Normal | Difícil |
|---|---|---|---|
| Grupo misto do Deserto, para comparar | 0,17 | 0,84 | 3,22 |
| Sekhet, para comparar | 0,90 | 2,48 | 6,75 |
| 2 Javalis | 0,13 | 0,56 | 1,28 |
| 2 Cogumelos e Vagalume | 0,59 | 1,46 | 3,47 |
| Ent | 0,49 | 0,69 | 1,43 |
| Grupo misto da Floresta | 0,45 | 1,38 | 3,57 |
| Sylvara | 1,29 | 3,39 | 7,03 |

- O Cogumelo foi enfraquecido depois da primeira medida: dano de 18 para 15 e nuvem de 22% para 16% por segundo.
- **De longe, com arco, é bem mais difícil:** 2 Cogumelos e Vagalume custam 4,02 vidas no Normal, e Sylvara 5,44. O jogador simulado fica parado na nuvem mais do que uma pessoa ficaria. Conferir jogando.

## Velocidade
Quatro jogadores e seis inimigos, 1920x1080, Intel UHD, com o computador ocupado. Tempo mediano por quadro, medido em seguida no mesmo computador: Deserto de 44 a 63 ms, Floresta de 33 a 56 ms. A mata tem a luz pintada e é desenhada em pedaços, só onde a câmera vê.

## O que falta
- Conferir cada golpe em movimento, jogando.
- Alguém ouvir a música e os sons. O teste só garante que nenhum está mudo ou com defeito.
- O ok do Léo, jogando.
