# Fichas dos Esgotos e da Vexa

Preenchidas em 23/12/2026 pela leitura da cópia de trabalho da frente de mapa, sem partida nova. **Fora do jogo.** Existe uma sala de teste. Modelo e regras no [padrão de produção](../padrao-de-producao.md). Os números podem mudar até a entrada no jogo, e a frente de mapa atualiza esta ficha junto.

## Mapa
- **Identidade:** cisternas de pedra e cobre com água verde. A água é o que só existe aqui.
- **Regra própria:** a maré. Baixa por 15 s, aviso de 2,6 s com espuma e o som `mare-sobe`, cheia por 8 s. Na água funda o jogador anda a 62% da velocidade. Na rasa, a 84%. A esquiva não muda. Duas áreas ficam secas na cheia, então o jogador escolhe onde lutar.
- **Ritmo:** só uma sala está pronta. Outras cinco têm imagem, mas não foram feitas.
- **Elenco:** Rato da Peste, Afogado, Escafandrista e Vexa.
- **Segredos e prêmios:** chave, baú e passagem secreta. O Léo aprovou os três. Ainda não foram feitos.
- **Música:** 50 batidas por minuto na calma, 72 no combate, 80 e 92 na Vexa. Falta o Léo ouvir.
- **Imagem:** [planta](../referencias/planta-dos-esgotos-v2.png) e [outras salas](../referencias/outras-salas-v2.png).

## Sala · Cisterna dos Afogados
- **Função no ritmo:** ensinar a maré e fechar com o chefe.

| Onda | Inimigos | De onde vêm | O que ensina |
|---|---|---|---|
| 1 | 3 Ratos | Quedas-d'água | Ler o bote |
| 2 | 2 Afogados e 2 Ratos | Canais e quedas | Afogado é mais rápido na água |
| 3 | Escafandrista, Afogado e 2 Ratos | Norte e canais | Sair da linha do arpão |
| 4 | Vexa | Norte | A luta do chefe |

- **Dificuldade medida:** jogador automático no Normal, com espada, cinco partidas em cada versão. Venceu 4 na sala nova e 2 na antiga. A amostra é pequena. O tamanho da ilha do centro espera a opinião do Léo.
- **De uma partida para outra:** nada muda. **Pendência.**
- **Som ambiente:** vento, água, tocha, fundo grave e gotas. Conferir se a água cobre os avisos.
- **De um a quatro jogadores:** só a vida dos inimigos aumenta. No Difícil há um inimigo a mais por onda.
- **Prêmio:** 100 de ouro. Cura entre as ondas, igual à das salas da prisão.
- **Imagem, peças e situação:** [maré baixa](../referencias/cisterna-mare-baixa-v2.png) e [maré alta](../referencias/cisterna-mare-alta-v2.png). Refeita pela imagem, com peças do Blender. Falta o ok do Léo.

## Rato da Peste
- **Papel e identidade:** rápido e em bando. Morde e foge.
- **Números:** vida 26, velocidade 5,1, dano 8, raio 0,42.
- **Como vencer:** dar um passo para o lado no guincho e bater enquanto ele se recupera.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|
| Bote | Encolhe | `rato-guincho` | 0,61 s | Faixa de 3,4 × 1,05 m | `rato-morde` | 0,45 s |

- **Menor aviso no Difícil:** 0,45 s. Cumpre a proposta, que ainda espera o ok do Léo.
- **Em grupo:** no máximo dois armam o bote ao mesmo tempo.
- **Imagem:** [rato](../referencias/rato-da-peste-v1.png). Refeito no Blender, na versão 2 (orelhas finas, para trás e rasgadas), com 7.200 triângulos. Falta o ok do Léo em movimento.

## Afogado
- **Papel e identidade:** lento no seco, rápido na água. Puxa quem acerta.
- **Números:** vida 62, velocidade 2,7, dano 13, raio 0,5. Na água, 1,75 vez mais rápido.
- **Como vencer:** lutar no seco.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|
| Croque | Gancho no alto | `afogado-geme` | 0,82 s | Leque estreito de 2,85 m | `machado-impacto` agudo. Puxa um passo | 1 s |

- **Menor aviso no Difícil:** 0,58 s. Cumpre.
- **Sons:** o `afogado-geme` parece sopro molhado com bolhas. Não pode parecer ronco. O antigo tinha o mesmo grave trêmulo da Vexa e foi trocado em 23/12/2026. Falta o Léo ouvir.
- **Imagem:** [afogado](../referencias/o-afogado-v1.png). Refeito no Blender, na versão 2 (rosto de lamento, algas soltas, corpo mais alto e magro, rede com nós), com 13.034 triângulos. Falta o ok do Léo em movimento.

## Escafandrista
- **Papel e identidade:** ameaça de longe que puxa o jogador para perto.
- **Números:** vida 118, velocidade 2,1, dano 15, raio 0,62. Atira a até 9 m.
- **Como vencer:** sair da linha quando o cano brilha. Esquivar solta o cabo.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|
| Arpão | Mira e o cano brilha | `arpao-arma` | 1,2 s | Faixa de 12 × 0,95 m | `arpao-solta`. Puxa | 1,2 s |
| Coronhada | Recua a arma | `aviso-leve` grave | 0,78 s | Leque de 2,7 m | `corte-pesado` | 0,9 s |

- **Menor aviso no Difícil:** 0,55 s. Cumpre.
- **Imagem:** [escafandrista](../referencias/o-escafandrista-v1.png). Refeito no Blender, com 8.540 triângulos. Falta o ok do Léo em movimento.

## Vexa, a Mãe dos Ratos

Ficha de exemplo para os próximos chefes.

- **Papel e identidade:** uma rata gigante que comanda a ninhada e a maré.
- **Reconhecer de cima:** corpo longo de quatro patas, pelo escuro e cauda.
- **Números:** vida 1.020, velocidade 3,9, dano 18.
- **Como vencer:** lutar no seco, guardar a esquiva para o bote e atacar no cansaço.
- **Entrada:** quarta onda, pelo túnel do norte.
- **Fases:** II · Enchente, com 52% da vida. Ela força a maré cheia e chama dois ratos, com `vexa-rugido` e `mare-sobe`. Na fase II, a maré baixa dura 62% do tempo normal.

| Fase | Golpe | Gesto | Som | Aviso | Área e lugar seguro | Recuperação |
|---|---|---|---|---|---|---|
| I e II | Mordida | Cabeça recua | `vexa-rosna` | 0,9 s | Leque de 4,3 m. Os lados | 0,95 s |
| I e II | Patada | Ergue a pata | `aviso-pesado` | 1,0 s | Leque largo de 4,5 m. Atrás dela | 1,0 s |
| I e II | Rabada | Cauda arma | `vexa-chicote` | 0,95 s | Volta de 5,2 m. O focinho | 1,0 s |
| I e II | Bote | Agacha e salta | `vexa-rosna` grave | 1,25 s | Círculo de 3,3 m, a até 10 m. Sair do ponto | 1,25 s |
| I e II | Corrida | Abaixa e trava o rumo | `vexa-rosna` agudo | 1,05 s | Faixa. Os lados | 1,1 s, ou 2,1 s na parede |
| I e II | Chamado | Ergue a cabeça | `vexa-chama` | 1,4 s | Sem dano. Traz dois ratos | 0,7 s |
| II | Mergulho | Some no canal, bolhas mostram a volta | `bolhas` | 1,1 e 1,55 s | Círculo de 3,6 m. Longe das bolhas | 1,3 s |

- **Golpe atrasado e finta:** seguem a regra dos chefes. Só a mordida e a patada corrigem a mira.
- **Emendas:** até três golpes.
- **Quem fica nas costas:** rabada, com aviso 25% mais curto.
- **Cansaço:** 2,5 s depois de quatro golpes no Fácil, ou de quatro a seis nas outras.
- **Chama ajuda:** a cada 13 s, só com menos de três inimigos vivos. Tirar 4,5% da vida dela interrompe e causa 1,5 s de cansaço.
- **Sala:** as ilhas secas são o lugar para fugir. A parede abre a melhor janela.
- **Fim:** a maré baixa e o grupo ganha 100 de ouro.
- **Sons:** chiado entre os dentes e guincho rouco. **Não pode parecer ronco nem barulho de pum.** O som antigo usava grave pulsado. A frente de mapa já o trocou por chiado e guincho. Falta o Léo ouvir. O nome `vexa-chicote` é da cauda e precisa ser conferido, já que o Léo não gostou de chicote na flecha.
- **De um a quatro jogadores:** só a vida aumenta. O mergulho volta sempre perto do jogador que ela persegue. Conferir com quatro.
- **Imagem, modelo e situação:** [imagem](../referencias/vexa-v1.png). Refeita no Blender. Léo viu em movimento e gostou muito. Só o som ficou pendente.
