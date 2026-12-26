# Fichas da lança e da foice

Escritas em 23/12/2026 com os valores do código em `estudos/armas-aprovadas`. O Léo aprovou as duas. Falta a frente principal ligar no jogo. Modelo e regras no [padrão de produção](../padrao-de-producao.md).

Durações sem bônus. A raridade e os modificadores da arma, a página de poderes e o herói mudam dano e ritmo.

**Vale para as duas armas**

- **Combo:** três golpes. Há 0,42 s depois do fim de um golpe para emendar o próximo. Passou disso, volta ao primeiro. Usar um poder também recomeça o combo.
- **O que interrompe:** esquiva, defesa, queda e troca de arma. Levar dano não interrompe. O efeito que já saiu da mão pode continuar.
- **Acerto do golpe comum:** o gesto para por 0,045 s ao acertar. Errar não para, não treme e não toca o som de acerto. No terceiro golpe da lança e no primeiro da foice o acerto vem depois do contato, então não há essa pausa.
- **Poderes:** custam só recarga. A recarga é gasta no começo, mesmo se o gesto for interrompido.
- **Defesa e esquiva:** iguais às das outras armas.
- **Dificuldade:** nada muda na arma. A vida dos inimigos muda pela tabela do padrão.

## Lança da Alvorada

- **Papel e identidade:** distância média e fila de inimigos. Para quem gosta de medir o espaço e acertar vários em linha reta. A haste estica no golpe.
- **Números:** dano 19, intervalo 0,47 s, alcance 3,9 m, crítico 10%, crítico × 1,7.

| Passo do combo | Gesto | Duração | Contato | Dano | Efeito | Som |
|---|---|---|---|---|---|---|
| 1 | Estocada que estica 1,5 m | 0,47 s | 0,17 s | 19 | Fura todos na linha até a parede | `lanca-vento`, `lanca-golpe` |
| 2 | Estocada que estica 1,9 m | 0,47 s | 0,17 s | 21,3 | Alcance 0,5 m maior | Os mesmos, mais agudos |
| 3 | Giro completo em volta do corpo | 0,78 s | 0,23 s até 0,60 s | 28,5 | Acerta cada um quando a haste passa | `lanca-giro`, `lanca-golpe` mais grave |

- **Andar durante o golpe:** 70% da velocidade nos dois primeiros, 55% no giro.
- **Acerto:** faísca dourada, clarão e tremor que cresce com o número de atingidos.
- **Mãos e corpos:** ver a situação, no fim.

| Poder | Quando escolher | Recarga | Duração e contato | Dano e efeito | Área | Som |
|---|---|---|---|---|---|---|
| 30 · Estandarte da Alvorada | Segurar um lugar e curar o grupo | 14 s | 0,8 s, contato em 0,38 s | 26 ao fincar e 6 a cada 0,6 s. Cura 1,2 por pulso | Raio 3 m por 4,6 s | `lanca-estandarte`, `lanca-pulso` |
| 31 · Lança do Horizonte | Acertar uma fila longa | 7 s | 0,95 s, contato em 0,39 s | 42 em cada um | Linha de 9 m ou até a parede | `lanca-horizonte` |
| 32 · Salto da Aurora | Fugir ou entrar na luta | 8 s | 0,92 s, pouso em 0,59 s | 34. Invulnerável do começo até 0,03 s depois de pousar | Salto de até 6,2 m, raio 2,8 m | `lanca-salto`, `lanca-queda` |
| 33 · Roda Solar | Empurrar o grupo e continuar lutando | 9 s | 0,7 s, contato em 0,29 s | 8 a cada 0,21 s. Empurra os leves | Raio 1,65 m, avança por 1,75 s | `lanca-roda` |
| 34 · Sete Estocadas | Muito dano de perto, seguindo a mira | 6 s | 1,12 s, começa em 0,17 s | Seis de 7,5 e uma de 16 | Linhas de 4,4 m em leque | `lanca-golpe`, `lanca-vento`, cada vez mais agudos |

- **Em chefe:** a Roda Solar não empurra. O dano é o mesmo.
- **Interrupção:** esquivar corta as Sete Estocadas e o Salto da Aurora. Depois do contato, o Estandarte, o Horizonte e a Roda seguem sozinhos.
- **Sons, parece com:** haste cortando o ar e metal encaixando. Nos poderes, sino claro. **Não pode parecer com:** flecha, corneta ou batida seca que irrita na repetição. Nem coisinhas caindo depois da batida. **25/12/2026, pronto em cópia:** a haste recolhe com um clique só, e a Queda e o Estandarte perderam os grãos soltos. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Imagem, modelo e situação:** [imagem](../referencias/lanca-da-alvorada-v2.png). Refeita no Blender. Aprovada em 23/12/2026: o Léo confiou na recomendação, **sem ver o vídeo**. Pacote para ligar em `estudos/armas-aprovadas`.

## Foice de Corrente

- **Papel e identidade:** puxar de longe e cortar de perto. Para quem gosta de escolher um alvo e trazer para a luta.
- **Números:** dano 14, intervalo 0,52 s, alcance do gancho 6 m, crítico 10%, crítico × 1,8.

| Passo do combo | Gesto | Duração | Contato | Dano | Efeito | Som |
|---|---|---|---|---|---|---|
| 1 | Gira a corrente e arremessa o gancho | 0,68 s | Sai em 0,26 s, voa a 36 m/s | 14 | Fisga o primeiro e puxa até a frente | `corrente-gira`, `corrente-lanca`, `corrente-fisga`, `corrente-puxa` |
| 2 | Corte de lado | 0,49 s | 0,20 s | 17,5 | Leque à frente, 2,6 m | `foice-vento`, `foice-corta` |
| 3 | Corte largo e pesado | 0,75 s | 0,34 s | 28 | Leque maior, 3,05 m. Atordoa por 0,35 s até quatro | `foice-vento`, `foice-corta` mais grave |

- **Andar durante o golpe:** 75% da velocidade nos dois primeiros, 55% no terceiro.
- **Acerto:** faísca vermelha, clarão e tremor, maiores no terceiro. O gancho que erra volta para a mão.
- **Mãos e corpos:** ver a situação, no fim.

| Poder | Quando escolher | Recarga | Duração e contato | Dano e efeito | Área | Som |
|---|---|---|---|---|---|---|
| 35 · Elo de Sangue | Juntar um grupo espalhado | 10 s | 0,85 s, contato em 0,42 s | 14 ao prender e 27 ao quebrar, 1,35 s depois. Até seis | Raio 3,9 m, até 5,5 m de distância | `foice-elo`, `foice-elo-quebra` |
| 36 · Arpão | Trazer uma fila inteira | 7 s | 1 s, sai em 0,42 s | 25 em cada um. Prende e puxa | Linha de 9,5 m | `corrente-lanca`, `corrente-fisga`, `corrente-puxa` |
| 37 · Ciranda Rubra | Estar cercado | 9 s | 1,55 s, começa em 0,19 s | 9,5 a cada 0,225 s. Arrasta para perto | Raio 3,3 m em volta | `corrente-roda`, `foice-corta` |
| 38 · Ceifa Carmesim | Recuperar vida acertando vários | 8 s | 0,8 s, contato em 0,37 s | 36 em cada um. Cura 2 por acerto, até 8 | Meia-lua que avança 8 m | `foice-ceifa`, `foice-corta` |
| 39 · Balanço | Chegar rápido a um lugar | 6 s | 0,95 s, corte em 0,74 s | 31. Invulnerável até 0,12 s depois da viagem | Até o ponto da mira, raio 2,8 m | `corrente-lanca`, `foice-corta` |

- **Em chefe:** não é puxado nem arrastado, e qualquer atordoamento dura 0,42 s. Inimigos pesados vêm só metade do caminho.
- **Interrupção:** esquivar corta a Ciranda e o Balanço. Depois do contato, o Elo, o Arpão e a Ceifa seguem sozinhos.
- **Sons, parece com:** elos de ferro correndo e lâmina cortando pano. **Não pode parecer com:** molho de chaves, moeda, ronco ou grave trêmulo de criatura. Nem coisinhas caindo depois da batida. **25/12/2026, pronto em cópia:** a corrente tilinta solta só no arremesso e no giro. Ao acertar e puxar, um tinido só. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Imagem, modelo e situação:** [imagem](../referencias/foice-de-corrente-v2.png). Refeita no Blender. Aprovada em 23/12/2026: o Léo confiou na recomendação, **sem ver o vídeo**. Pacote para ligar em `estudos/armas-aprovadas`.

## Situação e pendências das duas

- Teste automático `armas-novas.py`: combo e dez poderes com dano, recarga e fim do gesto. Passou.
- **Pendente:** o Léo ver e jogar com as duas.
- Conferidas com a Aventureira nos golpes comuns, e com o Toran novo nos golpes, na guarda e nos dez poderes, em imagens a cada 0,13 s. Nenhuma arma atravessou o corpo.
- **Lendários:** as duas só aproveitam um dos cinco. A proposta de correção está na ficha do Martelo, em [armas.md](armas.md).
- **Pendente:** ouvir cada som sozinho, na luta e repetido dez vezes. Só o Léo decide se ficou bom.
- **Pendente:** ver as duas nas mãos de Lira e Kael, depois que os corpos novos ficarem prontos.
- **Pendente:** partida inteira com quatro jogadores e estas armas.
- **Pendente:** as imagens dos dez poderes. Eles seguem a cor e a forma da arma, mas não têm ilustração própria.
