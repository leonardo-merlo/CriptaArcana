# Fichas do Executor e do Carcereiro

Preenchidas em 23/12/2026 pela leitura de `src/inimigos/sentinelas.js`, sem partida nova. Modelo e regras no [padrão de produção](../padrao-de-producao.md). A Vexa está em [esgotos.md](esgotos.md).

**Comum aos chefes.** Nenhum aviso fica abaixo de 0,55 s, em nenhuma dificuldade. Os tempos abaixo são os do Fácil. Golpe atrasado: até 45% dos golpes que permitem. Nunca há duas fintas seguidas nem o mesmo golpe três vezes. A mira corrige no máximo duas vezes. Atordoamento de no máximo 0,85 s, com 4,5 s de imunidade depois. Quem fica nas costas recebe uma virada rápida, com intervalo de 4 a 7 s. Cada jogador a mais aumenta a vida em 30%.

## Executor
- **Papel e identidade:** o carrasco da prisão. Lento e pesado, prepara o jogador para o Carcereiro.
- **Reconhecer de cima:** o maior corpo da sala e um machado grande.
- **Números:** vida 290, velocidade 2,8, dano 22, raio 1.
- **Como vencer:** esquivar para o lado e bater na recuperação. No Tribunal, derrubar antes os Necromantes ligados a ele.
- **Entrada:** não tem apresentação própria. Entra na onda como os outros.

| Golpe | Gesto | Som | Aviso | Área e lugar seguro | Recuperação |
|---|---|---|---|---|---|
| Esmagar | Machado no alto | `aviso-pesado` | 0,92 s | Círculo de 3,4 m. Sair para trás ou para o lado | 1,15 s |
| Ceifa | Machado ao lado | `aviso-leve` grave | 0,98 s | Leque largo de 3 m. Só atrás dele | 0,95 s |
| Racha | Machado atrás da cabeça | `aviso-pesado` grave | 1,08 s | Faixa de 7,6 × 1,5 m. Os lados | 1,35 s |

- **Emendas:** até dois golpes.
- **Fim:** cai com `queda-pesada`.
- **Sons:** peso e metal. Usa os avisos genéricos do jogo, que não têm variantes. **Pendência.**
- **Som das pancadas, 25/12/2026, testado em cópia:** `machado-impacto` sem os grãos soltos no fim. Os avisos não mudaram. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Imagem, modelo e situação:** [imagem](../referencias/inimigos-v1.png). Feito por código. Léo jogou e gostou.

## Carcereiro
- **Papel e identidade:** o dono das chaves. Começa preso às correntes e termina solto.
- **Reconhecer de cima:** corrente, molho de chaves e couraça, que se quebra em etapas.
- **Números:** vida 1.360, velocidade 4, dano 23, raio 1,25.
- **Como vencer:** aprender um lado seguro por golpe e atacar no cansaço.
- **Entrada:** Arena das Correntes, sem onda antes.
- **Fases:** II com 68% da vida, III com 32%. Na primeira troca a couraça se quebra, as chaves caem e as celas abrem, com `couraca-quebra`, `chaves` e `grade`. Na segunda ele se solta, com `couraca-quebra` e `rugido`.

| Fase | Golpe | Gesto | Som | Aviso | Área e lugar seguro | Recuperação |
|---|---|---|---|---|---|---|
| I | Varredura | Corrente gira ao lado | `corrente-gira` | 1,05 s | Leque de 5,6 m. Atrás dele | 1,05 s |
| I | Vaivém | Corrente vai e volta | `corrente-gira`, e de novo mais agudo na volta | 1,0 e 0,72 s | Dois leques. O lado já varrido | 1,2 s |
| I | Martelo | Corrente no alto | `corrente-gira` grave | 1,15 s | Faixa de 9 m. Os lados | 1,7 s |
| II | Revés | Chaves ao lado | `chaves` baixo | 0,92 s | Leque de 4,7 m. Atrás dele | 0,95 s |
| II | Leque | Chaves no alto | `chaves` | 1,12 s | Três faixas. Os dois corredores | 1,25 s |
| II | Investida | Baixa o corpo | `investida-prepara`, depois `investida` na corrida | 0,98 s | Faixa. Os lados | 1,05 s, ou 2 s se bater na parede |
| II | Chamada | Balança as chaves | `chaves` subindo | 1,3 s | Sem dano | 0,8 s |
| III | Ondas | Soca o chão | `rugido` | 1,0, 0,65 e 0,65 s | Três anéis, até 7 m. Entrar no anel que já bateu | 1,15 s |
| III | Soco | Um punho, depois o outro | `aviso-pesado`, e `aviso-leve` no segundo | 0,86 e 0,64 s | Dois lados, 4,2 m | 1,0 s |
| III | Salto | Agacha e salta | `rugido` | 1,2, 0,65 e 0,65 s | Três anéis no ponto de queda | 1,2 s |

- **Sons refeitos em 23/12/2026:** aviso da investida, corrida e `rugido`, sem o grave trêmulo. Aguardam o ouvido do Léo.
- **Finta:** com `aviso-leve`. Só no Normal e no Difícil.
- **Emendas:** até dois golpes na fase I e até três depois.
- **Cansaço:** na fase III, 2,5 s depois de três golpes no Fácil ou de três a cinco nas outras.
- **Chama ajuda:** só com menos de quatro inimigos vivos. Tirar 4% da vida dele interrompe a chamada e causa 1,5 s de cansaço. Na fase II, um esqueleto a mais a cada 8 s, com o mesmo limite.
- **Sala:** a investida pode terminar na parede, o que abre a melhor janela para revidar.
- **Defesa:** na fase III, 25% do dano passa pelo escudo.
- **Fim:** abre a saída e dá 100 de ouro.
- **Sons:** corrente, chave e pedra. O `rugido` usa grave trêmulo e distorcido, parecido com o ronco reprovado na Vexa. **Ouvir sozinho.**
- **Som das pancadas, 25/12/2026, testado em cópia:** `corrente-impacto` dá um tinido só, `onda-chao` perdeu os grãos e a batida na parede usa `bloqueio` grave no lugar de `queda-metal`. Os avisos, a couraça que se parte e a queda na morte ficaram. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Imagem, modelo e situação:** [imagem](../referencias/carcereiro-v1.png). Feito por código. Léo jogou e gostou.
