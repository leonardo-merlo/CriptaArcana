# Entorno 3D da Floresta, prova em cópia

**Situação:** aprovado pelo Léo em 25/12/2026, depois de jogar ("ficou altíssimo nível"). Ainda fora do jogo. Levar aos outros mapas fica para depois da noite de 26/12. A página que o Léo tem para jogar é `estudos/entorno-3d/floresta.html`. Desde 25/12/2026 ela é a segunda versão, sobre a Floresta do commit f7ec70d. A primeira ficou ao lado, em `floresta-anterior.html`. A montagem sempre sai em `floresta-nova.html`, e só depois dos testes ela é copiada por cima. A tecla **O** troca entre o entorno de hoje e o novo.

## Ligar na campanha

1. Monte a página da campanha como sempre e guarde essa versão estável.
2. Rode, da raiz do projeto: `node estudos/entorno-3d/ligar-campanha.mjs campanha.html campanha-com-cenario.html`. Ele lê a primeira, grava a segunda e não toca em `src/`.
3. Se a planta da Floresta não for a mesma do cenário, ele para e avisa.

**Chave:** F9 desliga e liga o cenário na hora, e a escolha fica guardada no navegador. Pelo console, `entTroca(false)` desliga. Se os dados do cenário não abrirem, a Floresta usa o fundo antigo sozinha. A tecla O da página de prova não vale aqui, porque no jogo ela troca a arma do segundo jogador no teclado.

**Peso:** 2 MB a mais no arquivo e até 1,7 ms a mais por quadro na Floresta. Nos outros mapas nada é desenhado, mas os dados são abertos junto com o jogo.

**Testado sem navegador:** a montagem sobre a `floresta.html` do commit f7ec70d, a sintaxe da página gerada e as duas paradas de segurança. **Falta testar na campanha:**
- entrar na Floresta vindo do Deserto e do acampamento, sair para outro mapa e voltar a ela;
- morrer na Floresta e continuar, e fechar a página e retomar;
- F9 no meio de uma luta, com dois jogadores;
- `python estudos/entorno-3d/abre-varias.py 12 pagina.html` aperta a tecla O, que aqui não troca o cenário. Para esta página, use `TECLA=F9`.

**Cuidado:** a página de prova ficou com a tela parada em 1 de 46 aberturas, sem causa conhecida. Mantenha a versão sem o cenário ao lado, pronta para abrir.

## O que é

A câmera olha de cima, então o horizonte nunca aparece. O que se vê em volta das salas é o vale lá embaixo. Por isso o trabalho foi para ele, em três partes:

1. **Vale:** montado no Blender (rios, cachoeiras, pedras baixas) e fotografado na mesma inclinação da câmera do jogo, com sol, céu e sombra. O jogo cola essa foto em um relevo de verdade, então ele se desloca como 3D quando a câmera anda.
2. **Peças 3D:** árvores, árvores gigantes, árvores roxas perto da Sylvara, arbustos, samambaias, ruínas, pedras e os paredões que seguram as salas. Só vai para a placa de vídeo o que aparece na tela. A luz e a sombra delas já vêm gravadas na cor.
3. **Movimento barato:** água correndo, respingo no pé das cachoeiras, vento nas copas, manchas de sol que andam devagar e pequenos bandos de pássaros abaixo do piso.

Nada disso usa as luzes nem as sombras do jogo. A volta é desenhada depois das salas, para a placa de vídeo não pintar o que elas cobrem.

A primeira versão tinha as árvores dentro da foto. De frente ficava bonito, mas nos cantos da tela elas borravam. Por isso viraram peças 3D. Na segunda versão o mesmo foi feito com arbustos, samambaias e ruínas.

## Referência

`docs/referencias/caminho-da-floresta-v1.png`, já aprovada: copas em camadas, rio, cachoeiras, paredão de basalto e samambaias. Não foi preciso imagem nova.

Diferenças que restam em relação à imagem: as copas têm menos folhas e menos volume que o desenho, o chão liso entre as plantas ainda aparece macio nos cantos da tela, e os raios de sol são os que o jogo já tinha.

## Medidas

Quatro jogadores e seis inimigos, 1920x1080, no notebook do Léo, na `floresta-nova.html`. A mesma página desenha um quadro com cada entorno, alternando, e força a placa a terminar cada um. O que vale é a diferença, não o número absoluto, que muda com o que mais estiver aberto.

| Sala | Diferença, rodada 1 | Diferença, rodada 2 | Primeira versão |
|---|---|---|---|
| 1 | 1,0 ms | 0,5 ms | 3,0 ms |
| 3 | 1,2 ms | 1,7 ms | 3,1 ms |
| 5 | -1,1 ms | -0,6 ms | 1,7 ms |

Na página entregue, sobre a base corrigida, uma rodada deu 0,9 ms na sala 1, 0,3 na sala 3 e -0,2 na sala 5.

Cada número é a mediana das diferenças entre quadros vizinhos. Negativo quer dizer que o novo saiu mais rápido que o de hoje. Um quadro leva perto de 30 ms, então o custo fica entre nada e uns 5%.

O que baixou: cada tipo de planta virou um desenho só, com a lista refeita quando a câmera anda, em vez de um desenho por pedaço do mapa. Os três rios, os respingos e os pássaros também viraram um desenho cada. As folhas usam menos pontos.

A volta também escurece junto com a sala quando a câmera se afasta, para a luta continuar em destaque. Esse ajuste já está nas medidas da tabela.

## Testes

- `invade.py`: confere os pontos das 1.233 peças 3D na linha de visão da câmera. Nenhuma passa na frente de um piso ou da trilha escondida.
- `partida.py floresta-caminho 4`: quatro jogadores por todos os caminhos, com chave, trilha escondida e saída. Passou em 4 de 5 rodadas. Na outra, a página não ficou pronta em dois minutos, sem erro, e o teste nem começou. A causa não foi achada. Depois disso a Floresta sem o entorno passou em 3 de 3 e a nova em 4 de 4.
- `partida.py floresta-luta`: as seis salas até o fim, com um e com quatro jogadores, incluindo a segunda fase da Sylvara. Passou.
- `partida.py floresta-perigos`: raízes vivas e as três dificuldades. Passou.
- `link.py`: aberta direto do arquivo, a luta começa, a tecla O troca os dois entornos e não há erro. Abriu em 33 segundos.
- `confere.py`: luta com quatro jogadores nas salas 1, 2 e 5, câmera mais perto, grupo espalhado e trilha escondida. Nada da volta cobre jogador, inimigo ou saída nas fotos.
- Página entregue (base f7ec70d): caminhos com 4 jogadores, perigos, lutas, `invade.py` e `confere.py` passaram de novo.
- `abre-varias.py`: a página foi aberta 46 vezes em um Chrome novo, com a tecla O. Em 45 deu certo. Na outra, a tela não mudou com a tecla O, sem erro e sem aviso de que a parte 3D tivesse caído. O registro do Chrome não estava ligado nessa vez, então a causa não foi achada. Nas 24 aberturas com registro, o processo da placa de vídeo não caiu.
- Não testado: uma pessoa jogando com controle de verdade, e outro computador. Não há som novo.

## Como refazer

| Comando | O que faz |
|---|---|
| `bash tudo.sh 4096 16` | Tudo, sobre a Floresta de agora: planta, foto final, peças e página. Levou 17 minutos |
| `bash tudo.sh 2048 8` | Rascunho, cerca de 6 minutos |
| `bash so-pagina.sh` | Só a página. Confere antes se a planta do mapa mudou e avisa se for preciso o `tudo.sh` |
| `bash so-pagina.sh pecas` | Cor, peças e página, sem refazer a foto |
| `node montar.mjs [origem] [saida]` | Só a página. Troca apenas a função `flrVolta` |
| `python ver.py antes\|depois pasta` | Fotos na câmera do jogo |
| `python medir.py 1 3 5` | Velocidade, antes e depois na mesma página |
| `python abre-varias.py 12` | Abre a página várias vezes e conta as falhas |
| `python invade.py` | Procura peça na frente de piso ou trilha |
| `python confere.py pasta` | Fotos de luta, câmera e trilha |
| `python compara.py pasta saida.jpg` | Antes e depois lado a lado |
| `python partida.py teste` | Roda um teste da Floresta nesta página |

As faixas da trilha escondida são lidas da própria página, então não há número para corrigir à mão quando ela muda. A saída é sempre `floresta-nova.html`. `ORIGEM=caminho` troca a Floresta de origem e `DEPOIS=caminho` troca a página testada.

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

1. Ok do Léo em movimento: dado em 25/12/2026.
2. Mover `entorno.js` e os dados para a fonte da Floresta e apagar o entorno antigo. Hoje a página carrega os dois, só para comparar.
3. Repetir as medidas e os testes sobre a versão da Floresta que estiver valendo, com a câmera mais perto da outra frente.
4. Anotar o entorno na ficha da Floresta, em `docs/fichas/floresta.md`.
