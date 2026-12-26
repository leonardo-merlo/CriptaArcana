# Campanha: versões guardadas

Feitas em 25/12/2026, para jogar em 26/12.

- **estavel-1.html**, só neste computador: campanha de cinco mapas, história, chamas, modo rápido e som dos golpes. Sem o rugido do tigre, o som novo dos inimigos e a arena de treino.
- **fontes-estavel-1.tar.gz:** `src`, `build.mjs`, `tests` e `tools` dessa página. A página já tem a correção da câmera de 26/12 em `src/core/loop.js`, que falta nessas fontes. Os modelos da Floresta estão em `estudos/floresta/novos/assets`. Para refazer: copiar os dois sobre uma cópia do projeto e rodar `node build.mjs --testar`.

## Testes

Todos com `LIGADA=<página> PYTHONUTF8=1 python estudos/campanha/<nome>.py`.

- `campanha.py jogadores semente [mapa...]`: do zero ao fim dos cinco mapas.
- `guarda.py [mapa...]`: morrer, fechar a página e continuar.
- `entradas.py`: teclado, segundo jogador no teclado e controles.
- `chama.py`: chama de cada chefe, passagem trancada e campanha nova.
- `rapido.py`: a mesma cena com e sem o modo rápido.
- `velocidade.py`: quadros por segundo com o jogo correndo. Só vale com a máquina livre.
- `abre.py página [vezes]`: abre pelo arquivo, joga e escolhe Nova campanha, sem ajuda de teste.
- `junta.py antiga nova`: progresso de uma versão na outra, e fechar a página dentro da arena.
- `cenario.py`: Floresta 3D, na página feita por `estudos/entorno-3d/ligar-campanha.mjs`.
- `menu.py página`: menu só com a campanha, e `testar.html?teste` com todos os mapas e chefes.
- `cajado.py`: luta curta com os cinco poderes do cajado.
- `manete.py página`: entrar e jogar só com manetes, LB, LT, direcional por eixo e progresso.
- `giro-som.py`: giro do corpo sem salto, golpe na direção exata, nenhum som de coisa caindo no ambiente e o trecho de mistério. Usa `PAGINA=testar.html` na pasta do jogo.
