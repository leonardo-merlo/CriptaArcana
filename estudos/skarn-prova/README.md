# Prova de acabamento com o Skarn

**Situação:** o Léo jogou em 25/12/2026 e achou o novo Skarn muito bom. Só o rugido não agradou, e ele está em outra frente. Continua fora do `testar.html` e do `index.html`: só entra depois de resolvida a tela preta na abertura.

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

## Tela preta na abertura: não resolvida na origem

- A parte 3D do Chrome cai (código -1073741819) em algumas aberturas desta cópia. Em um registro, a queda veio enquanto um material novo era preparado no meio de um quadro.
- O mapa ligado sem nada desta pasta abriu 39 de 39 vezes.
- Com os consertos daqui, falhou 1 de 23 em uma série e mais duas vezes em testes seguintes.
- Sem os consertos: completa 0 de 10, sem relevo 0 de 9, sem cor 2 de 10, sem os dois 3 de 9. Sem os dois e sem névoa 0 de 14, sem os dois e sem partículas 0 de 14, sem os dois e com o modelo antigo 1 de 14. Isso não aponta um culpado.
- Duas versões mais leves (uma sem névoa e panos, outra também sem relevo) estavam em teste quando a série foi interrompida: 7 e 6 aberturas, sem falha. É pouco para concluir.
- O Windows não registrou qual peça do Chrome caiu. O driver de vídeo do notebook é o Intel 30.0.101.2079, de maio de 2022. Um driver antigo é suspeito, sem prova.
- Próximo passo: 70 aberturas de cada versão leve, com o notebook livre. Com falha de 1 em 23, 20 aberturas limpas ainda acontecem por sorte em 4 de cada 10 séries. 40 limpas, em 2 de cada 10. 70, em menos de 1 de cada 20.
- Rede de segurança em `novos/acabamento-base.js`: se cair nos primeiros 90 segundos, a página se abre de novo sozinha, uma vez. Testada encerrando a placa do navegador de teste em dois momentos da abertura: voltou nas duas.
- **Antes de levar qualquer item para o jogo**, abrir o `testar.html` com ele ao menos 20 vezes.

## Achado no jogo atual

No `testar.html`, o Skarn aparece inteiro sobre o gelo por cerca de meio segundo antes da própria entrada. Aqui está corrigido.
