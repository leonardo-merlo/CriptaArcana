# Resumo para fazer o mapa contínuo

Escrito em 24/12/2026 para a conversa que vai construir a base. A direção está em [direcao-do-jogo.md](direcao-do-jogo.md). Tudo em cópia até o ok do Léo.

## O que o Léo pediu
Andar livre de uma sala para a outra, como na campanha antiga, sem marca no chão que transporta. A passagem se fecha quando a luta começa e abre na vitória. Cada sala é plana, com altura própria. A escada ou rampa fica no caminho entre elas. Primeira prova: duas salas da Prisão ligadas por uma escada.

## Como é hoje
- Só existe uma sala por vez, montada em volta do ponto zero. `pedraEnter(i)` em `src/mapas/expedicao.js` limpa efeitos, projéteis e avisos, põe o grupo em (0, 5) e chama `pedraDecor(i)`.
- `pedraDecor(i)` em `src/mapas/salas-pedra.js` apaga a sala anterior e monta a nova com `pedraObra`. As salas são funções em `pedraSalas`, trocadas por região em `pedraRegiao` (`src/mapas/esgotos-salas.js`).
- As saídas ficam em `src/mapas/portas-pedra.js`. Parar na marca do chão escurece a tela e troca de sala.
- O estado da partida fica em `X` e a sala atual em `X.room`. `X.cleared`, `X.seen` e o salvamento usam esse número.

## O que supõe a sala no ponto zero
| Onde | O quê |
|---|---|
| `salas-pedra.js`, `pedraDecor` | Zera `obstacles`, `MAP.spots`, `X.gates` e luzes. Com vizinhas carregadas, cada sala precisa ser dona das suas |
| `expedicao.js`, `pedraAlcance` e `pedraNo` | Grade de piso alcançável de 161 por 161, passo 0,25: cobre só 20 unidades para cada lado do zero |
| `variacoes-pedra.js`, `pedraRumo` | Caminho dos inimigos, na mesma grade |
| `expedicao.js`, `pedraSegura` | Devolve à última posição boa quem sai dessa grade. Puxaria de volta quem entra na passagem |
| `expedicao.js`, `pedraEntradas` e `pedraOnda` | Posições fixas dos inimigos e reforços |
| `expedicao.js`, `pedraTick` | Trava em x entre -3,65 e 3,65 na Galeria |
| `eventos-pedra.js`, `segredos-pedra.js`, `esgotos-*.js`, `geleira-*.js` | Baús, selos, água, gelo e fendas em coordenadas fixas |
| `geleira-skarn.js` | Buraco, fendas e limites do mergulho (`SK_FENDAS`, `skCabe`) |

Uma saída a avaliar: guardar um deslocamento por sala e traduzir as coordenadas em um só lugar, em vez de mudar cada arquivo.

## O que supõe altura zero
- `src/core/loop.js`: a câmera olha para altura 0 (`camera.lookAt`), a luz do sol também, e a mira do mouse cruza o plano fixo `aimPlane`.
- Avisos no chão, sombras, anéis e efeitos são postos em alturas próximas de zero, em `src/combate` e `src/inimigos`.
- `collide` e `blocked` em `src/mapas/mundo.js` só olham x e z. Duas salas não podem ficar uma sobre a outra.

## Grupo
- A câmera segue o centro do grupo. Falta decidir o que acontece com quem fica para trás. A passagem só pode fechar com todos dentro, ou precisa trazer quem ficou.
- Quem entra pela manete nasce ao lado de outro jogador vivo (`pedraEntra`, em `src/personagens/grupo-pedra.js`).
- Queda, socorro e salvamento acontecem por sala.

## Armadilhas já encontradas
- `src/ordem.json` junta tudo em um módulo só. Usar um nome antes do arquivo que o cria derruba a abertura do jogo.
- Som com defeito já travou a partida. Teste com o som ligado.
- Cópia de `InstancedMesh` ou material por sala custa memória. A geometria marcada com `userData.unica` é apagada na troca.
- Mudar o número de luzes no meio do jogo obriga a placa a recompilar e dá engasgo. Prefira reaproveitar as mesmas luzes.
- Paredes altas ao norte de uma sala ficam na frente da vizinha de cima na câmera do jogo.
- Hoje, com 4 jogadores em 1080p, o quadro leva de 24 a 30 ms. Montar as vizinhas soma a isso.

## Como testar
- Copie o projeto e rode `node build.mjs --testar`. A bancada é `tools/prova.py` e agora abre a página direto do arquivo.
- Durante os ajustes, rode só o teste ligado à mudança. No fim: `tests/sons.py`, `testar.py`, `retomada.py`, `manetes.py` e `jornada.py`, com `PAGINA=testar.html`.
- `tests/jornada.py [jogadores] [sementes] [primeira]` joga os três mapas. O robô usa `portasDaSala`, `X.livre` e `pedraNo`: vai precisar mudar com a base nova.
- Neste computador, o programa que controla o navegador de teste às vezes cai com "Connection closed while reading from the driver". Acontece também com a página antiga e a causa não foi achada. Repita o teste antes de culpar o jogo, mas leia qualquer outra mensagem com atenção.

## Referência que não deve ser ligada
`estudos/mapa-conectado/` guarda os corredores anteriores. `corredores-com-geleira.patch` é a versão mais completa, para ser aplicada depois do commit do Skarn com ajuste manual. Neles o grupo é conduzido sozinho e a sala continua no ponto zero. Servem de exemplo para esconder paredes que caem na sala vizinha (`corredorApara`) e para a trilha de neve (`gelCorredor`).
