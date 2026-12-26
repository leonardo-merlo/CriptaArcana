# Fichas dos poderes

Preenchidas em 23/12/2026 pela leitura do código, sem partida nova. Modelo e regras no [padrão de produção](../padrao-de-producao.md). Estão em tabela porque são 25 e compartilham as mesmas regras.

**Comum a todos.** A recarga começa no uso. No cajado, começa no fim do preparo, então um preparo interrompido não gasta nada. Tempos em segundos e distâncias em metros. "Raio" é o tamanho do círculo a partir do centro. Fontes: `src/combate/poderes-pedra.js`, `poderes-grimorio.js`, `poderes-martelo.js`, `poderes-arco.js` e `src/itens/arsenal-pedra.js`.

## Espada e escudo

[Imagem](../referencias/poderes-espada-v2.png). Implementados e aprovados na direção.

| Nº | Nome | Papel | Recarga | Dano e área | Detalhe |
|---|---|---|---|---|---|
| 0 | Crescente Esmeralda | Dano em linha | 4 | 29, onda de 7 m | O mais usado |
| 1 | Muralha dos Antigos | Proteção | 8 | Sem dano | Para projéteis por 3,2 s |
| 2 | Retaliação | Resposta | 6 | 41, raio 4,7 | Exige defender em até 1,15 s |
| 3 | Investida do Leão | Avanço | 6 | 31, 6 m | Protegido por 0,41 s |
| 4 | Julgamento Celestial | Dano em área | 12 | 55, raio 3 | Cai em 0,64 s |

## Adagas

[Imagem](../referencias/poderes-adagas-v2.png). Implementados e aprovados na direção.

| Nº | Nome | Papel | Recarga | Dano e área | Detalhe |
|---|---|---|---|---|---|
| 5 | Dança das Lâminas | Vários alvos | 5 | 33 em até três, a 5,7 m | Protegido por 0,53 s |
| 6 | Passo Sombrio | Surgir no alvo | 5 | 37 | Atordoa por 0,35 s, protegido por 0,4 s |
| 7 | Exército de Sombras | Ajuda | 12 | 4 por corte | Duas sombras por 5 s |
| 8 | Marca da Morte | Dano adiado | 7 | 17 e 48% do dano recebido, até 45, raio 2,7 | Explode em 3,4 s |
| 9 | Tempestade Carmesim | Área em volta | 10 | 11 por pulso | Dura 2,1 s |

## Cajado

[Imagem](../referencias/poderes-grimorio-v2.png). Implementados e aprovados na direção. Preparo de 0,4 s, ou 0,63 s no Meteoro e no Dragão.

| Nº | Nome | Papel | Recarga | Mana | Dano e área | Detalhe |
|---|---|---|---|---|---|---|
| 10 | Tempestade Arcana | Área que fica | 8 | 26 | 12 em cada uma de quatro descargas, raio 3,5 | Dura 2,6 s |
| 11 | Prisão Glacial | Congelar | 9 | 23 | 22, raio 2,2 | 2 s, ou 0,42 s em chefe |
| 12 | Meteoro Infernal | Dano e brasas | 10 | 32 | 38, raio 3. Brasas de 4 a cada 0,48 s | Cai em 0,64 s |
| 13 | Singularidade | Puxar e juntar | 10 | 28 | 34, raio 2,8. Puxa em raio 5 | 2,25 s. Chefe quase não é puxado |
| 14 | Dragão Astral | Linha longa | 13 | 38 | 54, 12 m sinuosos | O mais caro |

## Martelo Rúnico

**Falta imagem dos cinco.** Os desenhos dos ícones foram pintados por código.

| Nº | Nome | Papel | Recarga | Contato | Dano e área | Detalhe |
|---|---|---|---|---|---|---|
| 20 | Queda da Geleira | Salto | 8 | 0,62 | 36, raio 3,1, a até 6 m | Esfria por 2,4 s. Protegido no ar |
| 21 | Retorno do Trovão | Arremesso | 6 | 0,45 | 20 na ida e 20 na volta, 8,2 m | Fica sem martelo até voltar |
| 22 | Bigorna | Juntar e atordoar | 10 | 0,19 | 30, raio 3,4. Puxa em raio 5,6 | Atordoa por 0,8 s |
| 23 | Fenda Rúnica | Linha | 7 | 0,42 | 34, sete pedras | Boa em corredor |
| 24 | Avalanche | Empurrar | 9 | 0,12 | 19, e 24 na parede | Atordoa por 1 s na parede |

## Arco Lunar

**Falta imagem dos cinco.** Os desenhos dos ícones foram pintados por código.

| Nº | Nome | Papel | Recarga | Contato | Dano e área | Detalhe |
|---|---|---|---|---|---|---|
| 25 | Chuva de Estrelas | Área que fica | 10 | 0,47 | 9 a cada 0,27 s, raio 2,75 | Dura 2,25 s |
| 26 | Flecha da Lua | Linha | 8 | 0,61 | 46, até a parede | Alcance de até 24 m |
| 27 | Laço Lunar | Prender | 8 | 0,45 | 16 | 2,4 s, ou 1,4 s em chefe |
| 28 | Salto Crescente | Fugir | 5 | 0,42 | Cinco flechas de 13 | Recua 3,9 m, protegido por 0,46 s |
| 29 | Eclipse | Campo | 14 | 0,56 | 5 a cada 0,6 s, raio 3,5 | 5,2 s. Flechas ricocheteiam três vezes |

## Lendários

São efeitos fixos do grupo e não ocupam botão. **Falta imagem própria de cada um.**

| Nº | Nome | Onde | Efeito | Armas que aproveitam |
|---|---|---|---|---|
| 15 | Lamento do Carcereiro | Tribunal | O terceiro corte atordoa por 0,85 s | Espada |
| 16 | Coração do Inverno | Ossário | O disparo congela o chão em raio 2,8, por 1,7 s | Cajado e arco |
| 17 | Pacto da Viúva | Cofre | Uma sombra repete o terceiro golpe, com dano 15 | Adagas |
| 18 | Último Juramento | Mercado, 20 de ouro | Defender devolve o dano | Todas |
| 19 | Sino da Alvorada | Forja | Descarga extra na Tempestade Arcana, 17 em raio 3,5 | Cajado |

## Pendências do conjunto
- **Martelo Rúnico:** só aproveita um dos cinco lendários. Quem joga com ele recebe quatro prêmios sem efeito.
- **Dez poderes sem imagem**, do 20 ao 29.
- **Com quatro jogadores,** falta conferir se os efeitos de área cobrem o próximo golpe inimigo.
- **Sons:** cada poder tem o seu. Falta ouvir cada um sozinho e repetido. Depois do impacto, nada que pareça coisinhas caindo. O gelo se formando pode. **25/12/2026, no `testar.html`:** resto retirado de Julgamento Celestial, Marca da Morte, Tempestade Arcana, Meteoro, gelo quebrando e raio. Falta o ouvido do Léo ([detalhes](../../estudos/sons-golpes/ligar.md)). **26/12/2026, no `testar.html`:** saiu a batida de tambor do impacto do Meteoro, a pedido do Léo. O assobio da queda não muda. Som aprovado pelo Léo em 26/12/2026.
