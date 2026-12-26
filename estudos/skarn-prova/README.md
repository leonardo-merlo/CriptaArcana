# Prova de acabamento com o Skarn

**Situação:** o Léo jogou em 25/12/2026 e achou o novo Skarn muito bom. Só o rugido não agradou, e ele está em outra frente. Continua fora do `testar.html` e do `index.html`: o pacote para ligar está pronto em `ligar.md`.

- Montar: `node estudos/skarn-prova/montar.mjs` gera `skarn.html`, que abre direto na luta. O jogo vem do commit fixo escrito em `montar.mjs` (`BASE=<commit>` troca). A partida guardada é separada.
- Comparar: `skarn.html?antes` abre sem o acabamento. `?sem=nevoa,pano` tira só alguns itens (`cor`, `relevo`, `canto`, `particulas`, `nevoa`, `pano`, `entrada`).
- Conferir, com `PYTHONUTF8=1`: `provar.py luta 1`, `provar.py luta 4`, `provar.py som`, `medir.py`, `fotos.py pasta`.
- Vida, dano, tempo dos golpes e dificuldade não mudaram.

## Custo de cada item

1920x1080, 4 jogadores, Skarn na tela, Intel UHD, tempo mediano de um quadro em ms. O rodízio liga e desliga na mesma cena.

| Caso | Quadro |
|---|---|
| Sem nada | 25,1 |
| Com tudo | 26,0 |
| Só sem a cor por mapa | 26,3 |
| Só sem relevo e sombra dos cantos | 29,2 |
| Só sem névoa e feixes | 25,1 |
| Só sem panos | 25,6 |
| Com tudo e a explosão de partículas no auge | 25,3 |

A medida varia mais do que os itens custam (tirar o relevo não pode deixar o quadro mais lento). O total fica perto de 1 ms ou menos, e não dá para separar o custo de cada um. Não testado: outro notebook e a página aberta por muito tempo.

## O que levar para os outros

1. **Cor por mapa:** a que mais muda a imagem. Um conjunto de valores por mapa em `acbCor`. Efeitos e avisos não passam por ela.
2. **Entrada do chefe:** luz baixa, sinal da chegada, quebra e urro. Cada chefe precisa da sua, com som próprio.
3. **Partículas com corpo:** `acpSolta` serve a qualquer chefe. Falta desenhar pedra, areia e madeira.
4. **Panos:** servem às bandeiras de qualquer mapa.
5. **Relevo e sombra dos cantos:** o modelo passa por `modelo/skarn-relevo.py`. Da câmera de jogo quase não se vê.
6. **Névoa e feixes:** da câmera de jogo quase não aparecem. Só para mapas com fundo à vista.

## Rugido

A voz do Skarn está sendo refeita em outra frente. O urro da entrada é a constante `ACB_RUGIDO`, em `novos/acabamento-skarn.js`: basta trocar o nome do som. O som novo do gelo, `skarn-gelo`, foi conferido só por medida (volume e duração). Ninguém o ouviu ainda.

## Tela preta na abertura: não se repetiu, causa não provada

Em 25/12/2026, entre 17:50 e 21:00, a parte 3D do Chrome caiu (código -1073741819) em parte das aberturas desta cópia. Em 26/12, das 0:14 às 2:30, foram quase 300 aberturas e nenhuma queda:

| Página | Como | Quedas |
|---|---|---|
| Final, com os consertos | uma por vez | 0 em 79 |
| Final, com os consertos | lutas inteiras, com mais dois navegadores ao lado | 0 em 42 |
| Sem os consertos | uma por vez | 0 em 61 |
| Antiga, sem relevo e sem cor (a que mais caía: 3 em 9 no dia 25) | uma por vez | 0 em 30 |
| A mesma | três ao mesmo tempo | 0 em 30 |
| A mesma, com o roteiro exato do dia 25 | três ao mesmo tempo | 0 em 30 |
| A mesma, com o roteiro exato do dia 25 | com duas lutas de 4 jogadores ao lado | 0 em 24 |

- **O que isso mostra:** a mesma página e o mesmo roteiro caíam no dia 25 e não caem no dia 26. Então a página sozinha não explica a queda. Algo no estado do computador naquele período participou. Não sei o quê: o Chrome e o driver são os mesmos, o computador não foi reiniciado e a troca entre tomada e bateria não coincide.
- **O que isso não mostra:** que os meus consertos resolveram. Sem eles também não caiu.
- 0 em 79 deixa como possível, com 95% de confiança, uma falha de até cerca de 4%.
- Nenhuma tela vazia com a página viva nas 79 aberturas da versão final, que já tem a correção do primeiro quadro em `loop.js`.
- Continuam na página a espera dos materiais e a rede de segurança: se a parte 3D cair nos primeiros 90 segundos, ela se abre de novo sozinha, uma vez.
- Se voltar a acontecer: anotar a hora e o que estava aberto, e rodar `aberturas.py`, que guarda em `quedas/` o registro do Chrome com a peça que caiu.

## Achado no jogo atual

No `testar.html`, o Skarn aparece inteiro sobre o gelo por cerca de meio segundo antes da própria entrada. Aqui está corrigido.
