# Base do mapa contínuo

**Situação:** prova com a Portaria e a Galeria, à espera do Léo jogar. Não está no `testar.html` nem no `index.html`.

- Jogar: abra `estudos/mapa-continuo/jogar.html`. Já entra na prova. A partida guardada é separada das outras.
- Refazer: `node estudos/mapa-continuo/montar.mjs`. Usa o código atual do jogo em uma pasta temporária e não altera o jogo. Se um trecho tiver mudado, a montagem para e diz qual.
- Testar: `PYTHONUTF8=1 python estudos/mapa-continuo/provar.py andar grupo poderes retoma medir`.

## Como funciona
- **A sala em que se luta fica sempre no ponto zero e na altura zero.** Ao entrar em outra sala, o mapa inteiro se desloca junto com o grupo, a câmera e os efeitos, e nada se move na tela. Por isso ondas, eventos, segredos e chefes não precisam de coordenadas novas.
- Cada sala é dona do próprio piso, obstáculos, luzes, grades e pintura do chão. A sala atual e as vizinhas ficam montadas.
- `chaoY(x, z)` diz a altura do piso. Fora da sala atual, jogador, câmera, mira, projéteis, faíscas e efeitos somam essa altura.
- A passagem deixa de ser piso durante a luta e volta a ser na vitória.
- Sala com luta espera o grupo por 5 segundos a partir do primeiro que entra. Depois traz quem ficou e fecha.
- Com a passagem aberta, quem anda não se afasta mais de 13 passos do centro do grupo. Quem está parado longe é trazido depois de 1,5 segundo. Se quem anda chega ao limite, os parados a mais de 13 passos dele também são trazidos, mesmo com ele na escada.

## Como pôr outro mapa
Acrescente uma entrada em `CONTINUO`, em `novos/continuo.js`:
- `salas`: posição x, z (inteiros) e altura y de cada sala. `limite` é a meia largura de uma ponte.
- `ligas`: as duas salas, o retângulo por onde se anda, a altura em cada ponto e a função que desenha a escada ou rampa, nas coordenadas da sala `a`.
- As caixas de 32 por 20 das salas não podem se sobrepor.
- Enfeite que ocupa o lugar da passagem sai com `if(!CT.montando)`, como o pátio atrás da grade da Portaria.

## Falta para a etapa 2
- Obstáculo criado ou retirado no meio da partida (fendas, gelo, `pedraDecor(1)` das passagens secretas) precisa entrar em `obs` da sala, senão some quando a passagem abre.
- Salas dos Esgotos e da Geleira cujas falas leem a posição dos jogadores precisam descontar o deslocamento quando são vizinhas.
- Montar a vizinha no meio da partida leva cerca de 52 ms (um engasgo curto), uma sala por vez.
- As quatro plantas sorteadas da Prisão ligam salas que não cabem todas lado a lado. A posição das dez salas ainda precisa ser desenhada.
- Trocar de mapa dentro da partida (Prisão para Esgotos) precisa chamar `ctPrepara`.
- O robô de `tests/jornada.py` ainda usa as portas antigas.
- Grade baixa no alto da escada: feita com materiais da Prisão, sem imagem aprovada.

## Velocidade medida em 24/12/2026
1920x1080, 4 jogadores, 6 inimigos, Intel UHD, com outros trabalhos rodando no computador. Tempo mediano por quadro, em ms:

| Lugar | `testar.html` | Prova |
|---|---|---|
| Portaria em luta | 40,3 | 43 |
| Escada | não existe | 39,1 |
| Galeria em luta | 43,6 | 51 |

Na mesma página, com e sem a sala vizinha montada: Portaria 39,4 sem e 41,5 com; Galeria 40,9 sem e 42 com. A vizinha custa de 1 a 2 ms. Trocar de sala custa 38,8 ms, uma vez.
Repita com `provar.py medir comparar`, de preferência com o computador livre.
