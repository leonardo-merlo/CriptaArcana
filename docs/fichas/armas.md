# Fichas das armas

Preenchidas em 23/12/2026 pela leitura do código, sem partida nova. Modelo e regras no [padrão de produção](../padrao-de-producao.md). Os poderes estão em [poderes.md](poderes.md).

**Comum a todas.** Qualquer personagem usa qualquer arma. Esquivar, defender ou mudar de arma interrompe o golpe. A defesa funciona com todas e gasta energia. Só o cajado deixa passar parte do dano ao defender. Fontes: `src/itens/arsenal.js`, `arsenal-pedra.js`, `arsenal-novo.js`, `src/combate/espada-aventureiro.js`, `poderes-martelo.js` e `poderes-arco.js`.

## Espada e escudo
- **Papel e identidade:** a arma mais segura. Para quem gosta de defender e responder.
- **Números:** dano 14, intervalo 0,36 s, alcance 2,8 m, crítico 5% × 1,65. O escudo no braço absorve 20% do dano, e a guarda custa 45% menos.

| Passo do combo | Gesto | Duração | Contato | Dano | Efeito | Som |
|---|---|---|---|---|---|---|
| 1 | Corte lateral | 0,36 s | 32% | × 1 | Empurrão leve | `corte-leve` |
| 2 | Corte de volta | 0,36 s | 32% | × 1 | Empurrão leve | `corte-leve` |
| 3 | Corte pesado | 0,54 s | 44% | × 1,5 | Empurrão forte. Interrompe o tiro do arqueiro | `corte-pesado` |

- **Combo:** 0,4 s para emendar.
- **Acerto:** pausa de 0,035 s, ou 0,06 s no terceiro. O som muda entre osso, metal e corpo. No erro, só o vento.
- **Cinco poderes:** Crescente Esmeralda (dano em linha), Muralha dos Antigos (proteção), Retaliação (resposta), Investida do Leão (avanço), Julgamento Celestial (dano em área).
- **Sons:** lâmina no ar, seca. Não pode parecer chicote. **25/12/2026, no `testar.html`:** acerto em osso sem lascas soltas depois. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Mãos e corpos:** usada nos quatro personagens.
- **Imagem, modelo e situação:** [imagem](../referencias/espada-v2.png). Feita por código. Cumpre em parte. Léo jogou e gostou.

## Adagas
- **Papel e identidade:** colada no inimigo, muito rápida, com o maior crítico.
- **Números:** dano 8, intervalo 0,24 s, alcance 1,75 m, crítico 13% × 1,8.

| Passo do combo | Gesto | Duração | Contato | Dano | Efeito | Som |
|---|---|---|---|---|---|---|
| 1 | Uma adaga | 0,24 s | 42% | × 1 | Empurrão leve | `adaga` |
| 2 | A outra adaga | 0,24 s | 42% | × 1 | Empurrão leve | `adaga` |
| 3 | As duas | 0,24 s | 42% | × 1,55 | Com o Pacto da Viúva, uma sombra repete o golpe | `adaga` |

- **Combo:** os três golpes usam o mesmo som, só um pouco mais grave no último. Conferir de ouvido se ele se destaca.
- **Cinco poderes:** Dança das Lâminas (vários alvos), Passo Sombrio (surgir atrás), Exército de Sombras (ajuda), Marca da Morte (dano adiado), Tempestade Carmesim (área em volta).
- **Sons:** corte curto e agudo.
- **Mãos e corpos:** usada nos quatro personagens.
- **Imagem, modelo e situação:** [imagem](../referencias/adagas-v2.png). Feita por código. Cumpre em parte.

## Cajado
- **Papel e identidade:** magia de longe, com mana para administrar.
- **Números:** dano 18, intervalo 0,72 s, alcance 10,5 m, crítico 7% × 1,7. O disparo custa 5 de mana. Mana de 100, com volta de 14 por segundo.

| Passo do combo | Gesto | Duração | Contato | Dano | Efeito | Som |
|---|---|---|---|---|---|---|
| Único | Ergue e dispara | 0,72 s | Preparo de 0,23 s | × 1 | Projétil de safira | `cajado-carga`, `cajado-disparo`, `safira-impacto` |

- **Combo:** **não tem.** Os disparos são todos iguais. **Pendência:** decidir com o Léo se fica assim.
- **Andar durante o golpe:** 37% da velocidade no preparo.
- **O que interrompe:** dano, defesa e esquiva.
- **Cinco poderes:** Tempestade Arcana (área), Prisão Glacial (congelar), Meteoro Infernal (dano e brasas), Singularidade (puxar), Dragão Astral (linha longa).
- **Sons:** cristal que se abre. Não pode parecer laser. O `cajado-carga` toca em todo disparo e não tem variantes. **Pendência.** **25/12/2026, no `testar.html`:** brilho contínuo no disparo e estalo único no acerto. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Mãos e corpos:** usado nos quatro personagens.
- **Imagem, modelo e situação:** [imagem](../referencias/grimorio-v2.png). Feito por código. Cumpre em parte.

## Martelo Rúnico
- **Papel e identidade:** lento e pesado, controla a área à frente.
- **Números:** dano 24, intervalo 0,6 s, alcance 2,75 m, crítico 5% × 1,8. Absorve 20% do dano.

| Passo do combo | Gesto | Duração | Contato | Dano | Efeito | Som |
|---|---|---|---|---|---|---|
| 1 | Golpe lateral | 0,6 s | 42% | × 1 | Empurrão | `martelo-vento`, `martelo-golpe` |
| 2 | Golpe de volta | 0,6 s | 42% | × 1,1 | Empurrão | `martelo-vento`, `martelo-golpe` |
| 3 | Pancada no chão | 0,9 s | 50% | × 1,75 | Círculo de 2,05 m, esfria e deixa lento por 1,8 s | `martelo-vento`, `martelo-esmaga` |

- **Combo:** 0,42 s para emendar depois do golpe.
- **Andar durante o golpe:** 82% da velocidade, e 45% no terceiro.
- **Acerto:** pausa de 0,045 s, ou 0,07 s no terceiro.
- **Cinco poderes:** Queda da Geleira (salto), Retorno do Trovão (arremesso), Bigorna (juntar e atordoar), Fenda Rúnica (linha), Avalanche (empurrar contra a parede).
- **Sons:** peso, gelo e pedra. Não pode parecer lâmina. Não pode parecer coisinhas caindo depois da batida, por pedido do Léo. **25/12/2026, no `testar.html`:** fica só a batida. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)).
- **Mãos e corpos:** conferido com a Aventureira nos golpes comuns, e com o Toran novo nos golpes, na guarda e nos cinco poderes.
- **Imagem, modelo e situação:** [imagem](../referencias/martelo-runico-v2.png). Refeito no Blender. A versão 2 tem cabo mais grosso e runas mais acesas. Fora do jogo até o ok do Léo.
- **Lendários:** só aproveita o Último Juramento. Confirmado no código em 23/12/2026: os outros quatro procuram a espada, a adaga, um disparo ou o poder 10 do cajado.

**Proposta para os lendários.** Trocar a arma fixa por uma regra que serve a todas. Muda o equilíbrio, então precisa do ok do Léo e de uma rodada do `equilibrio.py`.

| Lendário | Regra nova | No Martelo | Armas que aproveitam |
|---|---|---|---|
| Lamento do Carcereiro | O último golpe do combo, de perto, atordoa 0,85 s. Em chefe, 0,42 s | A pancada no chão | Espada, adagas, martelo, lança e foice |
| Coração do Inverno | O primeiro acerto de tudo que voa congela o chão | O Retorno do Trovão | Cajado, arco, martelo e foice, no gancho |
| Pacto da Viúva | A sombra repete o último golpe do combo de perto, com dano 15, uma vez por golpe | A pancada no chão | Espada, adagas, martelo, lança e foice |
| Último Juramento | Como está | Como está | Todas |
| Sino da Alvorada | Descarga de 17 em raio 3,5 no fim de um poder de área de cada arma | A Bigorna | Todas |

## Arco Lunar
- **Papel e identidade:** preciso e móvel, longe do perigo.
- **Números:** dano 11, intervalo 0,55 s, alcance 12 m, crítico 10% × 1,7.

| Passo do combo | Gesto | Duração | Contato | Dano | Efeito | Som |
|---|---|---|---|---|---|---|
| 1 | Uma flecha | 0,55 s | 50% | × 1 | Um alvo | `arco-solta` |
| 2 | Duas flechas | 0,55 s | 50% | × 0,72 cada | Dois alvos | `arco-solta` |
| 3 | Tiro carregado | 0,88 s | 60% | × 2,1 | Alcance × 1,25, atravessa quatro | `arco-solta` grave |

- **Andar durante o golpe:** 45% da velocidade no tiro carregado.
- **Acerto:** toque curto no alvo. No fim do alcance, a flecha some em silêncio.
- **Cinco poderes:** Chuva de Estrelas (área), Flecha da Lua (linha), Laço Lunar (prender), Salto Crescente (fugir), Eclipse (campo que multiplica flechas).
- **Sons:** **só ar.** Sem estalo, sem chicote e sem batida no fim. Léo reprovou duas versões e aprovou a terceira, só de ar, em 23/12/2026. O `arco-tensao` ficou só no preparo dos poderes.
- **Imagem, modelo e situação:** [imagem](../referencias/arco-lunar-v2.png). Refeito no Blender. Aprovado em 23/12/2026: o Léo confiou na recomendação, **sem ver o vídeo**. Pacote para ligar em `estudos/armas-aprovadas`.

## Lança da Alvorada e Foice de Corrente
Aprovadas pelo Léo em 23/12/2026, faltando ligar no jogo. Têm [imagem da lança](../referencias/lanca-da-alvorada-v2.png) e [da foice](../referencias/foice-de-corrente-v2.png), modelo no Blender e vídeo. A [ficha das duas](armas-alvorada.md) é da frente de armas.
