# Ligar os níveis com cartas no testar.html

**Situação:** ligado ao `testar.html` em 24/12/2026, em teste, já com o Deserto. A página anterior é `testar-antes-dos-niveis.html`. No `index.html` o código fica desligado quando ele for gerado de novo. Os passos abaixo ficam como registro.

## Passos
1. `git apply --check estudos/niveis/ligacoes.patch` e, sem erro, `git apply estudos/niveis/ligacoes.patch`. O patch já traz os arquivos novos.
2. `node build.mjs --testar`.
3. `PAGINA=testar.html PYTHONUTF8=1 python tests/cartas.py` e `tests/testar.py`. O de cartas leva alguns minutos. Com `so-pessoais` no fim ele pula a partida e as 99 cartas de poder.
4. Copie `ficha-niveis.md` para `docs/fichas/niveis.md` e ponha a linha no `README.md` das fichas.

## Arquivos novos
| Arquivo | O que faz |
|---|---|
| `src/config/jornada.js` | Experiência, nível, força dos inimigos, começo do mapa e o que fica guardado |
| `src/itens/cartas.js` | Lista das cartas, valores e sorteio das três |
| `src/interface/cartas.js` | Tela de escolha, selos na pausa e nível no canto da tela |
| `src/combate/cartas-efeitos.js` | O que cada carta faz na luta |
| `tests/cartas.py`, `tests/niveis-forca.py` | Teste das regras e medida da força por nível |

Os poderes, golpes e inimigos existentes não foram editados. Os efeitos envolvem as funções atuais, então este arquivo precisa ficar depois de `arsenal-alvorada.js` em `src/ordem.json`. Arma ou poder novo só recebe carta se o número dele for posto em `CARTAS_PODER`.

## O que fica guardado
Chave própria: `cripta-arcana-jornada-teste`. O formato da partida guardada não mudou. Partida antiga abre no nível 1. Texto quebrado vai para uma chave terminada em `-copia`.

## Mudança de comportamento
Antes, a derrota apagava a partida guardada. Agora, no `testar.html`, ela volta ao começo do mapa. A última conferência de `tests/testar.py` foi atualizada por isso.

A tela de cartas pausa a partida sozinha. Robô de teste que vence salas no `testar.html` precisa escolher ou fechar a tela, como em `tests/jornada.py` e `tests/geleira-portas.py`. Vale para `estudos/mapa-continuo/provar.py`.

## Mapa contínuo
- A experiência está presa à sala vencida, não à porta. Basta manter `jorSalaVencida(i)` na linha em que `X.cleared.add(i)` acontece.
- Um mapa com outra divisão pode chamar direto `jorVenceu(mapa, sala, quantasSalasDeLuta, ehChefe)`.
- Ao entrar em um mapa novo, chame `jorComeco()` depois que a primeira sala estiver montada e a partida salva.

## Mudar a dificuldade
`JORNADA_INIMIGO`, em `src/config/jornada.js`, e `CARTAS_FORCA`, em `src/itens/cartas.js`. Depois de mudar, rode `tests/niveis-forca.py`.

## Falta
- Ok do Léo jogando, inclusive na opção de começar com dois poderes, em Pausa, Ajustes.
- As oito imagens de `pedido-imagens-cartas.md`. Hoje são símbolos provisórios em `CARTAS_SIMBOLO`.
- Sons conferidos de ouvido.
- Recarregar a página no meio do mapa devolve a Última Chama já usada.

## Imagens das cartas, 24/12/2026
**Situação:** no `testar.html` desde 25/12/2026. A página anterior é `testar-antes-das-cartas.html`.

1. `git apply estudos/niveis/imagens-cartas.patch` e `node build.mjs --testar`.
2. Sete imagens do Léo entram com 256 por 256, 67 KB no total. No `index.html` não entra nenhuma.
3. Falta a da Mão Pesada, que segue com o símbolo provisório. Quando `carta-golpe-v1.png` chegar, reduza e salve como `assets/icones/carta-golpe.webp`. Não precisa mudar código:
   `ffmpeg -i docs/referencias/carta-golpe-v1.png -vf scale=256:256:flags=lanczos -c:v libwebp -quality 82 assets/icones/carta-golpe.webp`
