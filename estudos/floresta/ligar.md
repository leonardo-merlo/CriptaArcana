# Ligar a Floresta Antiga ao testar.html

**Situação:** pronta em cópia, feita sobre a base do mapa contínuo. Nada foi ligado ao `testar.html` nem ao `index.html`. Falta o ok do Léo em movimento.

## Do que depende
- Da base das salas ligadas do commit `7c722f9` (`estudos/mapa-continuo`), montada sobre o `27f6e76`, que já traz os golpes sem marca. **A Floresta não tem portas do modelo antigo:** sem a base ela não abre.
- O `ligacoes.patch` foi gerado sobre o `27f6e76` com essa base aplicada. Ele põe `'floresta'` em `CT_LIGADOS`, no `continuo-base.js`. Com isso o entorno fica visível na luta e a câmera fica 15% mais perto.
- **Se a base mudou depois, confira a linha do `CT_LIGADOS`:** cada mapa que entra mexe nela. Basta acrescentar `'floresta'` à lista.
- O commit `e2602d9`, do acampamento, veio depois. Não testei a Floresta junto com ele.

## Para jogar antes de ligar
`estudos/floresta/floresta.html` abre direto na Boca da Gruta, com dois cliques. Tem 123 MB e fica fora do git. Conferi que abre pelo arquivo, começa a luta e não dá erro. Guarda a partida separada da do `testar.html`.

## Como ligar
1. Ligar a base, como está em `estudos/mapa-continuo/ligar.md`. O `aplica-base.mjs` desta pasta mostra como fiz na cópia, mas aponta para uma pasta temporária.
2. Copiar o conteúdo de `novos/` por cima do projeto. São só arquivos novos.
3. Aplicar `ligacoes.patch`: 19 arquivos que já existem. Conferi que o pacote refaz a minha cópia, arquivo por arquivo.
4. Aplicar `jornada-continua.patch`, que ensina a chave e a trilha da Floresta ao robô de `estudos/mapa-continuo/jornada.py`.
5. `node build.mjs --testar`.

## O que muda
- Botões "Floresta Antiga" e "Sylvara", este direto na luta, no menu do `testar.html`, marcados em teste.
- A saída do Deserto passa a levar à Floresta, em vez de encerrar a partida.
- Tudo depende de `florNova`, que só vale no `testar.html`.
- O `testar.html` cresce 16 MB.

## Sem marca no chão
Pedido do Léo em 25/12/2026. A cópia usa a solução da frente que mexe no `testar.html`: `pedraMarca` desliga o desenho, e a chave `marca` do Fácil continua valendo só como regra. Ela já está no `27f6e76`.

Cinco avisos da Floresta não passavam por `pedraMarca` e saíram à parte:
- **Flor do sono:** o círculo do Fácil e os grãos na borda. O pólen agora escapa do sino.
- **Raiz viva:** a rachadura só aparece com a raiz já de pé.
- **Raízes sob os pés:** a rachadura saiu. Ficam grãos de terra no ponto e um estalo, como na areia do Sekhet.
- **Linha de raízes:** a terra salta só em volta de Sylvara. A linha não é mais desenhada antes de correr.

Dano, tempo de preparo e regras do Fácil não mudaram.

Conferi golpe por golpe nas três dificuldades com o `tests/marcas.py` da outra frente: nenhum golpe da Floresta desenha no chão e nenhum ficou sem som de aviso. O que sobra é a própria coisa: pólen, torrões da raiz e grãos sob os pés. Para incluir a Floresta nele, abra com `jogo('floresta')`, sala 1, e use: javali 2 e 6 m, cogumelo 1,8 e 3 m, vagalume 6 m, ent 2 e 3,4 m, e `driade` na fase 2 com `syl-varre syl-palma syl-gira syl-raizes syl-pes syl-cerca`.

## Como o fundo é feito
Para a frente que cuida do cenário em volta:
- **Onde:** `flrFazCampo` e `flrVolta`, em `novos/src/mapas/floresta-caminhos.js`. `flrMata`, `flrLonge`, `flrAguaMapa` e `flrRaios` ficam em `novos/src/mapas/floresta-salas.js`. A base chama `CONTINUO.floresta.longe`, uma vez para o mapa inteiro.
- **Chão da mata:** uma malha de 126 por 120 quadrados de 1,25 m, uns 6 m abaixo do piso mais perto. A cor é pintada em cada ponto e escurece com a distância.
- **Árvores:** três peças do Blender, `copas`, `arvoreA` e `arvoreB`, em `assets/modelos-low-poly/cenario/floresta.py`. São repetidas em lotes, com lugares sempre iguais. Quase tudo é `copas`, a mais leve.
- **Luz:** não há luz calculada nem sombra. O material é `MeshBasicMaterial` com a cor pronta, para pesar pouco.
- **Cachoeiras:** uma tira com desenho de água que rola, presa em três pedras. **Raios de sol:** folhas transparentes no alto.
- **Cuidados:** nada alto entra na frente de um piso, para não cobrir quem anda. O mapa é dividido em pedaços de 14 por 12 quadrados, e a câmera desenha só os que vê. Com mais árvores inteiras e pedaços maiores, quatro jogadores chegaram a 75 ms por quadro. Hoje são 33 a 56 ms.
- **O que mais mudaria, na minha opinião:** uma copa mais bem esculpida, com folhas pintadas em textura, e um rio no fundo do vale. Uma imagem pintada só ajuda no horizonte, que a câmera quase não mostra.

## Cuidados
- A chefe se chama `driade` no código. `sylvara` já é uma chefe da campanha antiga.
- Em `src/ordem.json`, os arquivos `mapas/floresta-*` vêm depois de `mapas/continuo-mapas.js`.
- A Clareira não tem luta e entra já vencida. Sem isso o caminho fechava com alguém ainda nele, quando o grupo era grande.
- As paredes de raiz viva entram e saem da lista de obstáculos no meio da luta e descem antes de a sala ser marcada como vencida.

## Testes
Rodados em cópia, sobre a base nova, em 25/12/2026:
- **Com o gesto novo de Sylvara:** `floresta-luta.py` (seis salas, um e quatro jogadores), `floresta-caminho.py` (todos os caminhos, a chave, a trilha e a saída, um e quatro jogadores), `sons.py` e `retomada.py` com `PAGINA=testar.html`, e golpe por golpe nas três dificuldades: nenhum golpe sem som de aviso.
- **Partida inteira com o gesto novo:** `jornada.py floresta 1 1` (pela trilha secreta) e `floresta 4 2`. **Antes dele, também na base nova:** `1 1`, `1 2`, `4 2` e `4 5` (pela trilha).
- **Antes do gesto novo:** `floresta-perigos.py` e `ver-entorno.py floresta`: com quatro jogadores em luta, ninguém fora da tela, 28 a 33 ms por desenho.
- `prende.py floresta`: não passou limpo. Sem erro de jogo e sem saltos. Na trilha do tronco oco, quem anda torto e força contra a borda da curva para no canto, nos dois sentidos. Dali conferi que sai virando para outro lado, e o robô que segue o caminho atravessa sempre. Vale o Léo reparar nisso ao jogar.

**Não rodei:**
- A partida inteira desde a Prisão, nem a saída do Deserto de novo na base nova. Na base anterior ela abria a Boca da Gruta, acionada direto.
- A medida de dificuldade, desde que as marcas saíram do chão.
- A velocidade comparada com o Deserto, na base nova.
- A Floresta junto com o acampamento do `e2602d9`.

**Ninguém ouviu** a música nem os sons.
