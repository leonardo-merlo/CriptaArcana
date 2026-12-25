# Ligar a Floresta Antiga ao testar.html

**Situação:** pronta em cópia, feita sobre a base do mapa contínuo. Nada foi ligado ao `testar.html` nem ao `index.html`. Falta o ok do Léo em movimento.

## Do que depende
- Do mapa contínuo no jogo, na versão do commit `11daeaf` (`estudos/mapa-continuo`). **A Floresta não tem portas do modelo antigo:** sem a base ela não abre.
- O `ligacoes.patch` foi gerado sobre o commit `7327a9e` com a base já aplicada. Se o jogo mudou depois, confira os trechos que não encaixarem.

- A base continua mudando depois do `11daeaf`, para receber a Prisão, os Esgotos e a Geleira. Ela mexe em `esgotos-cisterna.js` e `esgotos-salas.js`, que o meu patch também muda. Confira esses dois ao ligar.

## Para jogar antes de ligar
`estudos/floresta/floresta.html` abre direto na Boca da Gruta, com dois cliques. Tem 123 MB e fica fora do git. Conferi que abre pelo arquivo, começa a luta e não dá erro.

## Como ligar
1. Ligar a base do mapa contínuo, como está em `estudos/mapa-continuo/ligar.md`. O `aplica-base.mjs` desta pasta mostra como fiz na cópia, mas aponta para uma pasta temporária.
2. Copiar o conteúdo de `novos/` por cima do projeto. São só arquivos novos.
3. Aplicar `ligacoes.patch`: 18 arquivos que já existem. Conferi que o pacote refaz a minha cópia, arquivo por arquivo.
4. Aplicar `jornada-continua.patch`, que ensina a chave e a trilha da Floresta ao robô de `estudos/mapa-continuo/jornada.py`.
5. `node build.mjs --testar`.

## O que muda
- Botões "Floresta Antiga" e "Sylvara", este direto na luta, no menu do `testar.html`, marcados em teste.
- A saída do Deserto passa a levar à Floresta, em vez de encerrar a partida.
- Tudo depende de `florNova`, que só vale no `testar.html`.
- O `testar.html` cresce 16 MB.

## Cuidados
- A chefe se chama `driade` no código. `sylvara` já é uma chefe da campanha antiga.
- Em `src/ordem.json`, os arquivos `mapas/floresta-*` vêm depois de `mapas/continuo-mapas.js`.
- A Clareira não tem luta e entra já vencida. Sem isso o caminho fechava com alguém ainda nele, quando o grupo era grande.
- As paredes de raiz viva entram e saem da lista de obstáculos no meio da luta e descem antes de a sala ser marcada como vencida.

## Testes
Rodados em cópia, em 24 e 25/12/2026:
- `floresta-luta.py`: as seis salas, com um e com quatro jogadores.
- `floresta-perigos.py`: raízes vivas e flor do sono nas três dificuldades.
- `floresta-caminho.py`: todos os caminhos, a chave, a trilha escondida e a saída, com um e com quatro jogadores.
- `estudos/mapa-continuo/jornada.py floresta`: partida inteira com um, dois e quatro jogadores (duas com quatro). A de quatro achou o defeito da Clareira, já corrigido.
- `estudos/mapa-continuo/provar-mapa.py floresta grupo retoma`.
- `sons.py` (568 receitas), `skarn.py 1 sylvara`, `manetes.py` e `menu.py`.
- `dificuldade.py`: a medida está na ficha.
- `testar.py` e `retomada.py`, que cuidam da partida salva: passaram depois de trocar neles o nome da chave. A base do mapa contínuo guarda a partida em `-continuo`, e os dois testes procuram `-teste`. **Do jeito que estão no projeto, falham com a base**, com ou sem a Floresta.
- Saída do Deserto para a Floresta: abre na Boca da Gruta, sem erro. Acionei a saída direto, sem andar até ela.

**Não rodei:**
- A partida inteira desde a Prisão, passando por todos os mapas até a Floresta.
- As lutas e os caminhos de novo depois de duas mudanças pequenas do fim: a Clareira já vencida e a cor da mata. As partidas inteiras rodaram com a primeira, e a de um jogador com as duas.

**Ninguém ouviu** a música nem os sons.
