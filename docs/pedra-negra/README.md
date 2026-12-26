# Pedra Negra • primeira sala jogável

[Plano e tarefas](../../PLANO.md) · [Conceitos aprovados e revisão visual](../referencias/README.md)

Abra [a prévia](../../pedra-negra.html) no navegador. WASD move, clique ataca, espaço esquiva e G chama um guarda (até cinco). Recarregue para limpar a arena. A prévia ignora o progresso salvo e não grava a partida.

## Combate v2 · Prévia solo

[Comparar as referências e as 21 capturas](combate-v2.html) · [Jogar](../../expedicao.html)

Tab mostra os cinco poderes da família. X gira a seleção e Z muda a arma. A recarga acompanha o poder. Para Retaliação, ative o poder e bloqueie em até 1,15 s. Para testar o grimório, observe a reserva roxa de mana e o cristal durante o disparo. O Sino da Alvorada agora reforça a Tempestade Arcana.

Os dois punhos recebem modelos curvos independentes com a mesma geometria. O terceiro ataque cruza os rastros. O cajado usa o braço da espada e o livro paira do lado oposto. As formas do leão e do dragão, os traços das páginas, as sombras e as partículas são mais simples na câmera de jogo. Os efeitos e as geometrias foram feitos em código para o projeto, sem recursos externos novos.

Valores da v2, revistos em 23/12/2026 na [expedição v3](expedicao.md). O ataque básico do cajado passou de 15 a 13 de dano, de 0,55 a 0,72 s por ciclo nominal e de cerca de 17 a 10,5 unidades de alcance configurado. A preparação de 0,23 s reduz a velocidade a 37% e pode ser interrompida. Cada disparo gasta 12 de 100 de mana. Recupera 14 por segundo após 0,75 s de descanso. Magias gastam 23 a 38. O alcance efetivo depende do intervalo entre quadros e do raio do alvo.

Teste local com Python e Playwright em tests/combate-v2.py. Usa cópia instrumentada em memória, câmera normal e passos de 50 ms. Verifica as três armas, ativação e efeitos dos 15 poderes, recargas, dissipação, interceptação, gasto e interrupção. Na amostra de 3 segundos de fogo contínuo sobraram 52 pontos. O último quadro visível do projétil foi a 9,75 unidades. A amostra curta de 30 quadros com Tempestade Arcana marcou 43,6 quadros/s. Não é uma comparação direta com a v1. O roteiro tests/expedicao.py força a conclusão de encontros para conferir a progressão. Falta uma partida manual por arma, inclusive contra o Carcereiro.

## Expedição v1

[Abrir expedição](../../expedicao.html) · [Consultar controles, testes e capturas](expedicao.md). Leo aprovou o guia e aceitou o acabamento do elenco inicial por enquanto.

## Acabamento do elenco · 20/12/2026

[Antes](elenco-novo.jpg) · [Depois](elenco-materiais.jpg) · [Em combate](elenco-luz.jpg)

Em formas.py, os relevos e as cores por vértice simulam dobras, sombras e reflexos. Em modelos.js, prisonFinish realça os contornos conforme a câmera. O guarda reflete mais luz que o arqueiro. Sem novas texturas, luzes ou simulação de tecidos.

Os três modelos somam 519.000 bytes (+4.492). No Chrome sem janela a 1280 × 720, dois guardas e três arqueiros, uma amostra de 90 quadros passou de 25,4 para 27,9 quadros/s. Os momentos de combate variaram. A medição serve para detectar quedas grandes.

## Elenco remodelado · 20/12/2026

[Antes](elenco-antes.jpg) · [Depois](elenco-novo.jpg) · [Câmera de jogo](elenco-jogo.jpg) · [Prancha aprovada](../referencias/elenco-v1.png)

Modelos originais do projeto, sem recursos externos novos. No Blender, os scripts aventureiro.py, guarda.py e arqueiro.py usam formas.py em assets/modelos-low-poly. Para regenerar, rode os três no Blender a partir da raiz e depois node build.mjs. A espada própria substitui a KayKit na prévia. Reaproveitamos as animações com ajustes de encaixe e postura.

Os três arquivos GLB somam 514.508 bytes, antes 369.532. Em uma amostra de 90 quadros por versão no Chrome sem janela, 1280 × 720, dois guardas e três arqueiros, vimos 26 quadros/s antes e 28 depois. A cena variou durante o combate. As chamadas de desenho no último quadro passaram de 133 para 145. Reavaliar a fluidez no computador de jogo antes de adicionar detalhes.

As capturas e medidas abaixo registram etapas anteriores.

## Arqueiro da Ordem

H chama o arqueiro e G chama o guarda. O limite de cinco inimigos vale para os dois juntos. Na prévia, o arqueiro ocupa o lugar do besteiro. O modelo da campanha permanece intacto.

![Linha de mira na prisão](mira.jpg)

O arqueiro tenta manter distância. A linha laranja mostra a direção fixada no começo da puxada. Ele alterna uma flecha direta com duas em leque, no lugar do ataque especial de faixas no chão. Esquive para o lado ou use a defesa para refletir. O golpe pesado da espada interrompe a preparação.

O [modelo](../../assets/modelos-low-poly/arqueiro.glb) e o [script Blender](../../assets/modelos-low-poly/arqueiro.py) são criações próprias, sem recursos de terceiros ou licença externa. Para regenerar, use o mesmo comando abaixo com arqueiro.py. A [animação](../../src/inimigos/arqueiro.js) usa os passos do guarda e move mãos, cotovelos, arco e corda conforme o tempo do disparo.

Chrome automatizado em 1280 × 720, 72 quadros por amostra e jogador invulnerável durante a medição. Um arqueiro registrou 30 quadros por segundo. Três arqueiros com dois guardas registraram 28. O arquivo do arqueiro ocupa 93.584 bytes.

## Guarda da Ordem

![Duelo na sala](duelo.jpg)

Pressione G para chamar um guarda. O escudo avança durante a defesa e solta faíscas ao bloquear. O guarda levanta a lâmina no golpe pesado e mira o ponto marcado no chão. A sequência especial usa dois setores consecutivos. Um golpe pesado do aventureiro provoca um recuo mais longo.

O [modelo do guarda](../../assets/modelos-low-poly/guarda.glb) é criação própria do projeto, sem recursos de terceiros ou licença externa. Para regenerá-lo, execute o comando do Blender abaixo com [guarda.py](../../assets/modelos-low-poly/guarda.py). Os dois personagens usam as formas de [formas.py](../../assets/modelos-low-poly/formas.py). A [animação](../../src/inimigos/guarda.js) acompanha os tempos de combate da IA. A campanha conserva o modelo anterior.

Uma amostra de 72 quadros por cenário no Chrome automatizado em 1280 × 720 registrou 34 quadros por segundo com um guarda e 29 com cinco. O teste manteve o jogador invulnerável durante a medição e os guardas ativos. O modelo ocupa 113.856 bytes.

## Espada de viagem

![Corte na sala de teste](corte.jpg)

Clique para atacar ou segure para encadear dois cortes alternados e um golpe pesado de cima para baixo. G chama um guarda. Durante a preparação, defenda com o botão direito ou esquive com Espaço para cancelar. O intervalo da arma continua contando após o cancelamento. A sequência reinicia quando você cancela, completa o terceiro golpe ou espera mais de 400 ms depois de a espada ficar pronta.

O Blender separa ombros e cotovelos. A espada fica presa ao antebraço, na posição da mão. O [código de pose e contato](../../src/combate/espada-aventureiro.js) controla tronco, guarda, avanço, recuperação e rastro. O jogador pode corrigir a mira até o contato. O primeiro quadro após esse instante aplica o dano uma vez. A pausa afeta só a pose do aventureiro e ocorre apenas se o alvo perder vida.

| Espada inicial | Intervalo | Contato | Dano antes de modificadores | Pausa máxima |
|---|---:|---:|---:|---:|
| Cortes 1 e 2 | 360 ms | 115 ms | 12 | 35 ms |
| Golpe 3 | 540 ms | 238 ms | 18 | 60 ms |

A mudança se aplica à espada básica na prévia. A campanha, as armas avançadas e os poderes mantêm o comportamento anterior.

## Primeira versão do aventureiro

![Aventureiro na câmera de jogo](aventureiro.jpg)

O [aventureiro](../../assets/modelos-low-poly/aventureiro.glb) é uma criação própria do projeto, sem recursos de terceiros ou licença externa. O [script do Blender](../../assets/modelos-low-poly/aventureiro.py) gera o arquivo com o mesmo comando abaixo, trocando pedra-negra.py por aventureiro.py. A espada continua sendo a arma KayKit equipada.

O modelo reaproveita o cálculo de passos do jogo. O braço leva a arma e a faixa vermelha e a trança giram conforme o movimento. O arquivo [detalhe.jpg](detalhe.jpg) mostra o modelo ampliado cinco vezes para inspeção. A escala da partida, o alcance e o dano continuam iguais.

Em uma amostra de 72 quadros com o personagem parado no Chrome automatizado a 1280 × 720, a cena passou de 50.774 para 51.810 triângulos e de 60 para 57 chamadas de desenho. As médias foram 31,9 e 31,1 quadros por segundo. A amostra não mede a fluidez em combate.

## Revisão com Blender

![Pedra Negra com as peças do Blender](blender.jpg)

O [modelo GLB](../../assets/modelos-low-poly/pedra-negra.glb) contém três variações de pedra, uma coluna, um portão, uma jaula, um estandarte e um braseiro. As cores ficam gravadas na malha. O Three.js acrescenta a textura de desgaste e desenha as cópias de cada peça em conjunto. O piso continua sendo uma superfície única. As escadas são decorativas. A sala é fechada.

Origem e licença do kit — criação própria de Cripta Arcana, sem conteúdo de terceiros ou licença externa. O uso segue os termos do projeto. A prévia usa as caixas e os barris KayKit já incorporados ao jogo.

Só para editar as peças, execute a partir da raiz com Blender 4.2 disponível no terminal.

```sh
blender -b --factory-startup --python-exit-code 1 -P assets/modelos-low-poly/pedra-negra.py
node build.mjs
```

O GLB pronto acompanha o código. Para jogar ou gerar o HTML basta manter o fluxo habitual. O GLB está embutido no HTML e só é convertido em objetos 3D quando a página abre com `?sala`.

## Direção de arte

Preservar a câmera de jogo, com campo de visão de 45° e deslocamento (0, 26, 17). A pedra azul-acinzentada e a luz âmbar trazem a atmosfera de B. As formas geométricas de D mantêm a leitura à distância. Reservar o turquesa e os clarões de C para ataques futuros. Manter os objetos altos nas bordas e o centro livre. O selo marca a área de duelo.

| Campanha | Sala experimental |
|---|---|
| ![Celas do Despertar](original.jpg) | ![Sala com selo](sala.jpg) |

## Inventário e decisões

- Motor, câmera, oito luzes de tocha, partículas, colisões, sombras e combate já existem. O gerador continua responsável pela campanha. A prévia fornece uma planta fixa à mesma grade.
- O pacote local KayKit fornece caixas e barris. Aventureiro, arma inicial e Guarda da Ordem usam os registros atuais. O projeto contém modelos em glTF, GLB, FBX e OBJ. A pasta assets é uma reserva. Nenhum recurso externo novo.
- Piso e selo usam uma textura gerada no navegador. Blocos e correntes compartilham geometria em lotes. Código original em src/mapas/pedra-negra.js. Blender só é necessário para regenerar as peças 3D.
- A sala não possui saída de campanha, chefe ou recompensa de conclusão. O menu de pausa permite voltar ao jogo normal.

## Medição da primeira versão, anterior ao Blender

Chrome automatizado, 1280 × 720, personagem parado, 24 quadros por amostra. Celas do Despertar registrou 56 chamadas de desenho, 102.006 triângulos e 38 quadros/s. A sala registrou 43 chamadas, 29.982 triângulos e 25 quadros/s. A amostra da sala coincidiu com os testes da masmorra. As cenas e a carga são diferentes. Repetir com o navegador em primeiro plano antes de concluir sobre desempenho.

Após editar, rodar node build.mjs e node tests/masmorra.cjs. Conferir a campanha sem parâmetros e a prévia com ?sala. Testar circulação junto aos pilares e leitura do guarda contra o piso. Antes de expandir para salas procedurais, validar a paleta e o desempenho, depois trabalhar o aventureiro e o golpe de espada.


## Laboratório de arte local

[Guia de uso](../desenvolvimento/como-comecar.md) · [Estudo inicial](../referencias/laboratorio-v1.html) · [Captura no Chrome](laboratorio.jpg)

![Inspeção do aventureiro e guarda](laboratorio.jpg)

Chrome automatizado a 1280 × 720, câmera de inspeção, luz original. A proposta de painel escuro à direita foi mantida. A implementação usa cinco abas, controles específicos, rolagem e ações de exportação abaixo da dobra. A primeira captura cortava a espada do guarda. O enquadramento de inspeção foi deslocado para a área livre. A captura acima comprova o encaixe dos dois personagens nessa condição. Falta avaliação de uso por Leo. A medição instantânea exibida não é um teste de desempenho da campanha.

O roteiro tests/laboratorio.py verificou inicialização, comparação, pausa e passo de 1/60 s, ações de elenco, três armas, recarga dos quinze lançamentos, seleção das dez salas, acesso ao Executor, três fases e duas transições do Carcereiro, download de PNG e começo da campanha sem painel. O teste verifica funcionamento. Aparência, som e equilíbrio ainda requerem revisão em partida.
