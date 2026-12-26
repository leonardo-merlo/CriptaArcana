# Fichas dos inimigos da prisão

Preenchidas em 23/12/2026 pela leitura do código, sem partida nova. Modelo e regras no [padrão de produção](../padrao-de-producao.md). Vida e dano são os de base, antes da tabela de dificuldade. Os inimigos dos Esgotos estão em [esgotos.md](esgotos.md).

Fontes: `src/mapas/expedicao.js`, `src/mapas/biomas/prisao.js`, `src/inimigos/ia.js`, `guarda.js`, `arqueiro.js`, `sentinelas.js` e `modelos-pedra.js`.

**Comum a todos.** Desde 25/12/2026, a pedido do Léo, o chão não mostra onde o golpe vai cair em nenhuma dificuldade. Vale no testar.html, em teste. O `index.html` ainda mostra no Fácil. Cada jogador a mais aumenta a vida em 30%. Fora do Fácil, o ritmo varia um pouco a cada golpe. Os corpos caem, ficam no chão e somem depois de 4 s.

## Esqueleto
- **Papel e identidade:** o inimigo básico, que cerca em número. Ensina a ler o aviso.
- **Reconhecer de cima:** ossos claros e corpo estreito.
- **Números:** vida 45, velocidade 4,5, dano 9, raio 0,45.
- **Como vencer:** sair da frente ou bloquear e revidar na pausa.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|
| Corte | Arma sobe e treme | `osso-prepara`, no começo | 0,58 s | Leque à frente, 2,2 m | `osso-ataque` | 1,48 s |

- **Menor aviso no Difícil:** 0,39 s. **Abaixo da proposta.** No Normal, 0,44 s.
- **Som do aviso:** desde 23/12/2026 as juntas estalam no começo do gesto. Aguarda o ouvido do Léo.
- **Reações:** cai e se desmonta, com `queda-osso` ou `queda-metal`.
- **Sons:** osso seco. Não pode parecer madeira nem estalo de chicote.
- **Imagem, modelo e situação:** [imagem](../referencias/inimigos-v1.png). Feito por código. Léo jogou e gostou.

## Corrompido
- **Papel e identidade:** cai em cima de quem fica parado.
- **Reconhecer de cima:** corpo largo e curvado.
- **Números:** vida 86, velocidade 3, dano 15, raio 0,68. Salta a até 6 m.
- **Como vencer:** sair do ponto de queda e bater na aterrissagem.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|
| Salto | Encolhe e sai do chão aos 58% | `corrompido-prepara` no começo, `corrompido-salto` ao sair do chão | 1 s, ou 0,9 a 1,25 s fora do Fácil | Círculo de 2,6 m | `corrompido-impacto` | 1,48 s |

- **Menor aviso no Difícil:** 0,70 s. Cumpre.
- **Sons:** pedra que racha e ar de um corpo pesado. Não pode parecer ronco. O grave trêmulo e distorcido saiu em 23/12/2026. Aguarda o ouvido do Léo.
- **Som das pancadas, 25/12/2026, no `testar.html`:** `corrompido-impacto` sem os grãos soltos no fim. O aviso não mudou. Nada pode parecer coisinhas caindo depois da batida, por pedido do Léo. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Imagem, modelo e situação:** [imagem](../referencias/inimigos-v1.png). Feito por código.

## Necromante
- **Papel e identidade:** fica atrás e ergue esqueletos. É o alvo prioritário da sala.
- **Reconhecer de cima:** manto e luz própria.
- **Números:** vida 70, velocidade 2,4, dano 11, raio 0,53. Alcance de 14 m.
- **Como vencer:** atravessar a sala e derrubá-lo primeiro.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|
| Círculo, sem a luz no chão antes do golpe | Ergue as mãos | `invocacao` | 1 s, ou 0,9 a 1,25 s fora do Fácil | Círculo de 2 m no alvo | `invoca-abre` | 3 s |

- **Menor aviso no Difícil:** 0,70 s. Cumpre.
- **Em grupo:** ergue no máximo quatro servos, e só com menos de cinco inimigos vivos. No Tribunal, protege o Executor pelo elo.
- **Sons:** sopro grave de magia, com duas variantes, e `invoca-abre` na explosão do círculo, desde 24/12/2026. Aguarda o ouvido do Léo.
- **Imagem, modelo e situação:** [imagem](../referencias/inimigos-v1.png). Feito por código.

## Guarda
- **Papel e identidade:** fecha a frente e ergue escudo. Obriga a esperar a hora.
- **Reconhecer de cima:** armadura, escudo e lâmina.
- **Números:** vida 44, velocidade 3,3, dano 9, raio 0,55.
- **Como vencer:** esperar o escudo baixar e bater na recuperação da técnica.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|
| Golpe comum | Braço recua | `guarda-prepara` | 0,45 s | Corpo a corpo | `guarda-corta` | 1,2 s |
| Golpe pesado, um a cada dois | Braço alto e anel | `guarda-prepara` grave | 0,85 s | Círculo de 1,15 m, dano × 1,25 | `guarda-corta` grave | 1,2 s |
| Técnica da lâmina, dois cortes | A lâmina aponta o lado livre | `guarda-prepara` em cada corte | 0,72 e 0,87 s | Leques de 3,6 e 4 m, dano × 0,82 e × 1,15 | `guarda-corta` | 1,05 s |

- **Menor aviso no Difícil:** 0,35 s no golpe comum. **O menor do jogo.** No Normal, 0,39 s.
- **Em grupo:** só um guarda usa a técnica por vez, a cada 5,2 a 6,7 s. Escudo de 1 s a cada 4,5 a 6,5 s.
- **Sons:** couraça e lâmina no preparo, corte pesado no contato e `bloqueio` no escudo. Desde 23/12/2026, aguardam o ouvido do Léo.
- **Imagem, modelo e situação:** cumpre na aparência. [Imagem](../referencias/elenco-v1.png), modelo do Blender.

## Arqueiro
- **Papel e identidade:** pressiona de longe e pune quem fica parado.
- **Reconhecer de cima:** arco e capuz.
- **Números:** vida 28, velocidade 3, dano 10, raio 0,5. Fica entre 6,5 e 11 m.
- **Como vencer:** sair da linha ou chegar perto. Golpe forte de espada e atordoamento interrompem o tiro.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|
| Uma flecha | Puxa a corda | `arco-tensiona` | 0,8 s | Linha, flecha a 16 m/s | `flecha-inimiga` | 2,3 a 3,1 s |
| Duas flechas, alternadas com a anterior | Puxa a corda | `arco-tensiona` | 0,8 s | Duas linhas abertas | `flecha-inimiga` | 2,3 a 3,1 s |

- **Menor aviso no Difícil:** 0,62 s. Cumpre.
- **Linha de mira:** no testar.html não aparece em nenhuma dificuldade, a pedido do Léo em 25/12/2026. O arco esticado e o `arco-tensiona` avisam o tiro.
- **Sons:** só ar. Desde 24/12/2026 a flecha dele é mais grave que a do jogador. Aguarda o ouvido do Léo.
- **Reações:** a queda ainda se lê pior que a do guarda na câmera do jogo.
- **Imagem, modelo e situação:** cumpre na aparência. [Imagem](../referencias/elenco-v1.png), modelo do Blender.
