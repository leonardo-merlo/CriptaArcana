# Entorno 3D da Floresta, prova em cópia

**Situação:** em teste, fora do jogo. Falta o ok do Léo em movimento. Página: `estudos/entorno-3d/floresta.html`. A tecla **O** troca entre o entorno de hoje e o novo.

## O que é

A câmera olha de cima, então o horizonte nunca aparece. O que se vê em volta das salas é o vale lá embaixo. Por isso o trabalho foi para ele, em três partes:

1. **Vale:** montado no Blender (rios, cachoeiras, arbustos, pedras, ruínas) e fotografado na mesma inclinação da câmera do jogo, com sol, céu e sombra. O jogo cola essa foto em um relevo de verdade, então ele se desloca como 3D quando a câmera anda.
2. **Peças 3D:** árvores, árvores gigantes, árvores roxas perto da Sylvara, pedras e os paredões que seguram as salas. A luz e a sombra delas já vêm gravadas na cor.
3. **Movimento barato:** água correndo, respingo no pé das cachoeiras, vento nas copas, manchas de sol que andam devagar e pequenos bandos de pássaros abaixo do piso.

Nada disso usa as luzes nem as sombras do jogo. A volta é desenhada depois das salas, para a placa de vídeo não pintar o que elas cobrem.

A primeira versão tinha as árvores dentro da foto. De frente ficava bonito, mas nos cantos da tela elas borravam. Por isso viraram peças 3D.

## Referência

`docs/referencias/caminho-da-floresta-v1.png`, já aprovada: copas em camadas, rio, cachoeiras, paredão de basalto e samambaias. Não foi preciso imagem nova.

Diferenças que restam em relação à imagem: as copas têm menos folhas e menos volume que o desenho, os arbustos do chão continuam um pouco borrados nos cantos da tela, e os raios de sol são os que o jogo já tinha.

## Medidas

Quatro jogadores e seis inimigos, 1920x1080, no notebook do Léo. A mesma página desenha um quadro com cada entorno, alternando, e força a placa a terminar cada um. Outras frentes usavam o computador ao mesmo tempo, então o que vale é a diferença, não o número absoluto.

| Sala | Hoje, por quadro | Novo, por quadro | Diferença |
|---|---|---|---|
| 1 | 39,7 ms | 44,8 ms | 3,0 ms |
| 3 | 35,2 ms | 39,1 ms | 3,1 ms |
| 5 | 37,6 ms | 39,4 ms | 1,7 ms |

As duas primeiras colunas são a mediana de cada entorno, e a última é a mediana das diferenças entre quadros vizinhos. Três rodadas depois de aliviar as árvores deram entre 1,7 e 3,7 ms, perto de 5 a 10% do quadro.

**A meta de custo quase zero não foi atingida.** Onde o jogo roda a 25 quadros por segundo, a conta dá perto de 23 ou 24. A primeira versão com árvores 3D custava 7,8 ms. O que baixou: menos folhas por árvore, volta desenhada depois das salas e peças repetidas sem pontos duplicados. O maior peso que resta são as árvores. Dá para cortar mais, com menos árvores na tela.

A volta também escurece junto com a sala quando a câmera se afasta, para a luta continuar em destaque. Esse ajuste já está nas medidas da tabela.

## Testes

- `partida.py floresta-caminho 4`: quatro jogadores por todos os caminhos, com chave, trilha escondida e saída. Passou, sem erro na página.
- `partida.py floresta-luta`: as seis salas até o fim, com um e com quatro jogadores, incluindo a segunda fase da Sylvara. Passou.
- `partida.py floresta-perigos`: raízes vivas e as três dificuldades. Passou.
- O teste das lutas rodou antes dos últimos ajustes, que só mexeram no desenho da volta. Caminhos e perigos rodaram na página final.
- `link.py`: aberta direto do arquivo, a luta começa, a tecla O troca os dois entornos e não há erro. Abriu em 31 segundos com o computador ocupado.
- `confere.py`: luta com quatro jogadores nas salas 1, 2 e 5, câmera 15% mais perto, grupo espalhado e trilha escondida. Nada da volta cobre jogador, inimigo ou saída nas fotos.
- Com a câmera no afastamento máximo aparecem ao fundo paredões de uma sala que o jogo ainda não mostra. A outra frente, que deixa todas as salas à vista, resolve isso.
- Não testado: uma pessoa jogando com controle de verdade, e outro computador. Não há som novo.

## Como refazer

| Comando | O que faz |
|---|---|
| `bash tudo.sh 4096 16` | Foto final, peças e página. Levou 41 minutos com o computador ocupado |
| `bash tudo.sh 2048 10` | Rascunho, cerca de 6 minutos |
| `bash so-pagina.sh` | Cor, peças e página, sem refazer a foto |
| `node montar.mjs [origem] [saida]` | Só a página. Troca apenas a função `flrVolta` |
| `python ver.py antes\|depois pasta` | Fotos na câmera do jogo |
| `python medir.py 1 3 5` | Velocidade, antes e depois na mesma página |
| `python confere.py pasta` | Fotos de luta, câmera e trilha |
| `python compara.py pasta saida.jpg` | Antes e depois lado a lado |
| `python partida.py teste` | Roda um teste da Floresta nesta página |

## Como levar para os outros mapas

O que muda de um mapa para outro é o conteúdo do vale. A técnica, a página e as medidas são as mesmas.

1. Tirar a planta do mapa com `campo.py` (onde há piso e em que altura).
2. Trocar em `vale.py` o relevo, os rios e o plantio, e em `pecas.py` as peças.
3. Gerar foto e peças com `tudo.sh` e chamar a nova volta no lugar da atual daquele mapa.

| Mapa | Vale sugerido | Imagem |
|---|---|---|
| Deserto | Dunas, ruínas meio enterradas, oásis, areia ao vento | Precisa de aprovação do Léo |
| Geleira | Fendas azuis, picos, rio congelado, neve ao vento | Precisa de aprovação do Léo |
| Prisão | Poço de pedra com andares, correntes, tochas e água no fundo | Precisa de aprovação do Léo |
| Esgotos | Galerias em camadas, canos, quedas de água verde | Precisa de aprovação do Léo |

Cada mapa soma perto de 3 MB ao arquivo do jogo.

## Para entrar no jogo

1. Ok do Léo em movimento.
2. Mover `entorno.js` e os dados para a fonte da Floresta e apagar o entorno antigo. Hoje a página carrega os dois, só para comparar.
3. Repetir as medidas e os testes sobre a versão da Floresta que estiver valendo, com a câmera mais perto da outra frente.
4. Anotar o entorno na ficha da Floresta, em `docs/fichas/floresta.md`.
