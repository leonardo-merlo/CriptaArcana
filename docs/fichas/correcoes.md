# Correções por prioridade

Fechada em 23/12/2026. Saiu da comparação entre o código e o [padrão de produção](../padrao-de-producao.md). **Nada foi corrigido nesta etapa.** O levantamento leu o código, sem ouvir os sons nem jogar. O que depende de ouvido está marcado.

A ordem segue o que o jogador mais sente. Ao corrigir, atualize a ficha da peça e marque aqui.

## 1. Atrapalha jogar agora

| Item | O que não cumpre | O que o jogador percebe | Frente |
|---|---|---|---|
| ~~Guarda sem som de aviso~~ | **Feito em 23/12/2026.** `guarda-prepara` e `guarda-corta` | Aguarda o ouvido do Léo | Principal |
| ~~Esqueleto sem som de aviso~~ | **Feito em 23/12/2026.** `osso-prepara` | Aguarda o ouvido do Léo | Principal |
| Avisos curtos demais no Difícil | Guarda 0,35 s, Esqueleto 0,39 s, Rato 0,41 s. A proposta é 0,45 s | Parece injusto, não difícil | Principal e mapa. O limite é provisório, ainda sem o ok do Léo |
| ~~Grelhas da Forja sem som~~ | **Feito em 23/12/2026.** `grelha-aviso` e `grelha-fogo` | Aguarda o ouvido do Léo | Principal |
| ~~Investida do Carcereiro sem som no aviso~~ | **Feito em 23/12/2026.** `investida-prepara` | Aguarda o ouvido do Léo | Principal |

## 2. O Léo já pediu e falta fechar

| Item | O que não cumpre | O que o jogador percebe | Frente |
|---|---|---|---|
| ~~Som da flecha~~ | **Fechado.** Só com ar, aceito pelo Léo em 23/12/2026 | Antes lembrava chicote | Principal |
| Som da Vexa | Trocado por chiado e guincho, aguarda o ouvido do Léo | Antes lembrava ronco | Mapa |
| Sons da mesma família do ronco | `rugido`, `corrompido-salto` e `investida` refeitos sem o grave trêmulo em 23/12/2026. Falta `afogado-geme` | Os três aguardam o ouvido do Léo | Mapa |
| Lira e Kael | Corpo feito por código, com rosto parecido | Personagens com a mesma cara | Armas e personagens, com a imagem pronta |
| Toran e Martelo | Prontos no Blender, fora do jogo. Arco, Lança e Foice entraram em 23/12/2026 | Ainda vê os modelos antigos | Aguardam o ok do Léo |

## 3. Enfraquece o jogo

| Item | O que não cumpre | O que o jogador percebe | Frente |
|---|---|---|---|
| Lendários e armas novas | O Martelo só aproveita um dos cinco, e o Arco, dois | Ganha um prêmio raro e nada muda | Armas |
| Quantidade de inimigos em grupo | Só a vida aumenta com mais jogadores | Com quatro, a sala fica vazia e os inimigos demoram a cair | Principal. Testar com quatro |
| Duração da partida | De 7 a 9 minutos com jogador automático. A meta é de 15 a 20 | Acaba rápido | Principal |
| ~~Som do Arqueiro igual ao do jogador~~ | **Feito em 24/12/2026.** `flecha-inimiga`, só ar, mais grave | Aguarda o ouvido do Léo | Principal |
| ~~Salto do Corrompido~~ | **Feito em 23/12/2026.** `corrompido-prepara` toca no começo | Aguarda o ouvido do Léo | Principal |
| ~~Círculo do Necromante~~ | **Feito em 24/12/2026.** `invoca-abre` na explosão | Aguarda o ouvido do Léo | Principal |
| Heróis repetidos no grupo | Toran, Lira e Kael não mudam de cor | Dois iguais só se distinguem pelo anel e pela luz | Armas e personagens |

## 4. Acabamento

| Item | O que não cumpre | O que o jogador percebe | Frente |
|---|---|---|---|
| ~~Sons repetidos sem variante~~ | **Feito em 24/12/2026.** De duas a três variantes em `cajado-carga`, `aviso-leve`, `aviso-pesado`, `interacao` e `invocacao` | Cansa menos em partidas longas | Principal |
| Heróis sem som próprio | Toran soa igual à Lira | Personagens com menos identidade | Armas e personagens |
| Cajado sem combo | Os disparos são iguais | Luta mais parada que com as outras armas | Armas. **Decisão do Léo** |
| Traço do Kael | Só serve com o cajado | Com outra arma, o traço não faz nada | Armas. **Decisão do Léo** |
| Imagens que faltam | Dez poderes do Martelo e do Arco e cinco lendários | Efeitos sem direção aprovada | Referências |
| ~~Cofre repetido~~ | **Feito em 24/12/2026.** Três arranjos novos. A Galeria fica fixa: na ponte estreita, um móvel fecharia a passagem | Muda entre partidas | Principal |

## 5. Produção que ainda vai acontecer

| Item | O que falta | Frente |
|---|---|---|
| Esgotos | Rato, Afogado e Escafandrista no Blender. Cinco salas, chave, baú, passagem secreta e variação entre partidas | Mapa |
| Grum, Nix e Brasa | Ficha e modelo. A imagem já existe | Armas e personagens |
| Campanha antiga | Som, imagem e sistemas novos nos [mapas antigos](mapas-antigos.md) | Depois da união com a expedição |
