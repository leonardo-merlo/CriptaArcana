# Cripta Arcana | Plano e continuidade

Última revisão em 23/12/2026. Ponto de trabalho local em `codex/sala-pedra-negra`. Consulte `git status --short --branch` antes de editar. O estado do disco pode estar à frente do GitHub e da Vercel.

**Direção e andamento** — O plano atual do jogo novo, com etapas, mapas e responsáveis, está em [docs/direcao-do-jogo.md](docs/direcao-do-jogo.md).

**Onde estamos** — Leo aprovou o [guia v1](docs/referencias/guia-v1.html) e considerou bons por enquanto os materiais e a iluminação do elenco inicial. A [expedição solo](expedicao.html) já permite percorrer as dez salas, vencer o Carcereiro e sair. Permanece separada da [sala de teste](pedra-negra.html) e da campanha. [Controles, capturas, diferenças e medições](docs/pedra-negra/expedicao.md).

**Combate v2** — Leo aprovou as [referências](docs/referencias/combate-v2.html). Três famílias e 15 poderes implementados na expedição local. [Comparativo com o jogo](docs/pedra-negra/combate-v2.html) e [testes](docs/pedra-negra/README.md). O roteiro de combate no Chrome passou, assim como o percurso assistido, derrota, reinício e abertura da campanha. A medição de 3min33 é da v1.

**Sessão de 22 e 23/12/2026** — Leo pediu a execução completa do plano com subagentes e autonomia técnica e artística. O estado recebido do Codex está guardado localmente em `refs/backup/antes-da-noite` (`git show refs/backup/antes-da-noite --stat`). A versão 3 está no commit local `7d2bf46`. Nada foi enviado ou publicado. A bancada `tools/prova.py` abre o jogo, controla o relógio e monta folhas de quadros. `tests/equilibrio.py` joga a expedição inteira com um jogador automático.

**Implementado e testado nesta sessão, com avaliação artística do Leo pendente** — [Antes e depois](docs/pedra-negra/v3/antes-e-depois.jpg) e [ficha da rodada](docs/revisoes-visuais/2026-12-23-expedicao-v3.md).

| Frente | O que mudou | Onde editar |
|---|---|---|
| Poderes | Os 15 poderes redesenhados com volume, luz própria e som | `src/combate/efeitos-grimorio.js`, `poderes-grimorio.js`, `efeitos-laminas.js`, `poderes-pedra.js` |
| Aventureiro e armas | Três armas remodeladas, reação pela direção do golpe, troca, cansaço e derrota própria | `src/combate/armas-pedra.js`, `espada-aventureiro.js`, `src/personagens/jogadores.js` |
| Quedas | Corpos caem, repousam e somem após 4 s, até seis por sala | `src/inimigos/quedas.js` |
| Inimigos e chefes | Esqueleto, Corrompido, Necromante, Executor e Carcereiro refeitos | `src/inimigos/modelos-pedra.js`, `gigantes-pedra.js`, `sentinelas.js`, `src/combate/efeitos-lacaios.js` |
| Ambientes | Dez salas com planta, luz e objetos próprios | `src/mapas/salas-pedra.js`, `pedra-negra.js` |
| Áudio | Música por situação, eco por sala, passos e golpes sintetizados | `src/core/audio-pedra.js`, `audio-receitas.js`, `audio-musica.js` |
| Equilíbrio | Cura de até 18 após cada combate. Disparo do cajado com dano 18 e custo 5 de mana. Espada com dano 14, guarda mais barata e 20% menos dano recebido. Necromante ergue no máximo quatro servos | `src/mapas/expedicao.js`, `src/combate/ataques-e-defesa.js`, `src/inimigos/sentinelas.js` |
| Correção | Esquiva contra um móvel podia prender alguém no vão da parede e travar a sala. Todos voltam ao último ponto alcançável | `pedraSegura` em `src/mapas/expedicao.js` |

**Produção visual** — [Art Bible](docs/art-bible/README.md), [sete skills e roteiro de continuidade](docs/desenvolvimento/continuidade-claude.md), [laboratório](docs/desenvolvimento/como-comecar.md) e [ficha de revisão](docs/revisoes-visuais/README.md) disponíveis localmente. Para abrir, execute abrir-laboratorio.cmd. [Captura e diferenças da interface](docs/pedra-negra/README.md). O painel é exclusivo do build opcional. O elenco original é a régua de acabamento. A avaliação do laboratório por Leo está pendente.

**Verificação da etapa** — `node tests/masmorra.cjs`, `python tests/laboratorio.py`, `python tests/combate-v2.py`, `python tests/expedicao.py`, `python tests/grupo.py`, `python tests/menu.py` e `python tests/armas-novas.py`, com Chrome automatizado e Three.js local. As sete passaram em 23/12/2026 com os personagens e armas novos. Áudio de ouvido, partida manual e manetes físicas seguem sem validação.

**Movimento do elenco** — Padrão documentado na Art Bible. Quedas implementadas para os seis tipos. O arqueiro caído ainda lê pior que o guarda na câmera de partida.

**Avaliação do Leo em 23/12/2026** — Jogou a v3 e gostou muito do visual, das animações, dos inimigos, das quedas e do Carcereiro se libertando. Achou o jogo fácil demais, a música repetitiva, o som do disparo do grimório sem cara de magia, os ícones de poder feios e o menu e o canto esquerdo pouco modernos.

**Rodada em andamento, combinada com o Leo**

| Item | Estado | Onde editar |
|---|---|---|
| Fácil, Normal e Difícil. Marca no chão só no Fácil | Implementado, com escolha no menu e lembrança no navegador | `src/config/nivel-pedra.js` |
| Chefes com golpe atrasado, finta, sequência e virada contra quem fica nas costas | Implementado e medido nos três níveis | `src/inimigos/sentinelas.js` |
| Eventos, lutas opcionais, reforços e cinco selos secretos nas dez salas | Implementado e testado, sem avaliação do Leo | `src/mapas/eventos-pedra.js`, `segredos-pedra.js`, `expedicao.js` · [detalhes](docs/pedra-negra/expedicao.md) |
| Semente da partida, salvamento automático e botão Continuar na expedição | Implementado e testado, sem avaliação do Leo | `src/mapas/salva-pedra.js`, `expedicao.js` · [detalhes](docs/pedra-negra/expedicao.md) |
| Música refeita a pedido do Leo em 23/12: um manto, um grave, um pulso e uma melodia com pausas. Flecha com corda seca e ar cortado | Implementado e medido, sem validação de ouvido | `src/core/audio-musica.js`, `audio-armas-novas.js` |
| Música por sala, opcional (M), goteiras no lugar onde caem, novo disparo do grimório | Implementado, sem validação de ouvido | `src/core/audio-musica.js`, `audio-pedra.js`, `audio-receitas.js` |
| Dois a quatro jogadores com manetes no mesmo PC | Implementado, testado com manetes simuladas | `src/personagens/grupo-pedra.js` |
| Arqueiro caído, Executor, couraça do Carcereiro e cachecol | Ajustados, avaliação pendente | `src/inimigos/quedas.js`, `gigantes-pedra.js`, `src/personagens/modelos.js` |
| Menu e canto esquerdo | [Prévia](docs/referencias/menu-v2.html) aprovada em 23/12/2026 e implementada. [Capturas do jogo](docs/pedra-negra/v3/menu-pausa.jpg). Avaliação no jogo pendente | `src/interface/menu-pedra.js`, `hud-pedra.js`, `pedra.css` |

**Elenco e armas** — Personagem e arma são escolhas independentes: qualquer personagem usa qualquer arma. Desde 23/12/2026 a expedição tem a aventureira, Toran, Lira e Kael, com espada, adagas, cajado, Martelo Rúnico, Arco Lunar, Lança da Alvorada e Foice de Corrente. Arco, Lança e Foice usam formas do Blender (`assets/modelos-low-poly/armas.glb`). Leo as liberou sem ver o vídeo, então vale mostrar as três quando ele jogar. [Como funciona e como acrescentar](docs/desenvolvimento/ligar-armas-novas.md). Teste em `tests/armas-novas.py`. Os desenhos dos poderes 20 a 29 são pintados por `tools/pinta-poderes.py` sobre o piso das pranchas aprovadas. [Comparação](docs/pedra-negra/v3/poderes-pintados.jpg), avaliação do Leo pendente. Orc, sombra, demônio, lança e foice aguardam avaliação do Leo.

**Fichas de produção** — A pedido do Leo em 23/12/2026, toda peça tem [ficha de mecânica, combos, sons e ritmo](docs/fichas/README.md). As existentes foram preenchidas pela leitura do código, sem jogar nem ouvir. O que não cumpre está na [lista de correções](docs/fichas/correcoes.md), com a frente responsável. Nada foi corrigido ainda. O limite de 0,45 s para o aviso do inimigo comum é provisório, escolhido por nós, ainda sem o ok do Leo.

**testar.html, desde 24/12/2026** — Página única para o Leo experimentar, gerada por `node build.mjs --testar` e fora do git. Tem a prisão e os Esgotos na mesma partida, a Lira v2 e o Grum marcados "em teste" e tudo o que ainda espera o ok dele. O `index.html` segue só com o aprovado: `emTeste` separa os dois. A partida do teste é guardada em outra chave.

**Dificuldade nova, 24/12/2026** — Pedido do Leo: andar em volta e bater de longe bastava, mesmo no Difícil. A causa era a direção do golpe, travada no começo do preparo. Agora os inimigos miram onde o jogador vai estar, corrigem durante o preparo, travam só no fim (0,32 s antes no Normal, 0,24 s no Difícil), cortam o caminho e chegam por lados diferentes. No máximo dois comuns golpeiam ao mesmo tempo, mais um por jogador extra. O Fácil não mudou. Números em `src/config/nivel-pedra.js`, comportamento em `src/inimigos/caca-pedra.js`, medida em `tests/dificuldade.py`. Falta o ok do Leo jogando e a medida com pessoas de verdade em grupo.

**Novidades no testar.html, 24/12/2026** — Marcados "em teste", à espera do ok do Leo: Grum versão 2, Dara, Kael, Brasa, Nix e a Geleira (seis salas, sem o chefe Skarn; a Coroa termina com duas ondas). A porta da Vexa leva à Geleira. Partidas inteiras automáticas, da prisão à Coroa, com 1, 3 e 4 jogadores, e outras até a Vexa com cada corpo novo, chegaram ao fim. Com a Geleira o arquivo tem 70 MB, usa cerca de 11% mais memória que antes dos corpos novos e mantém a velocidade. Falta ouvir os sons novos, jogar com pessoas e medir o chefe da Geleira quando existir. No mesmo dia, o index.html recebeu o que o Leo aprovou: Lira, Grum versão 1, Rato, Afogado, Escafandrista, as salas dos Esgotos e as portas que se atravessam andando. Partidas inteiras com som, com 4 jogadores no Normal e 2 no Difícil, chegaram ao fim. Kael, Brasa, Nix, Dara versão 2, Grum versão 2 e a Geleira seguem só no testar.html. `tests/sons.py` toca todos os sons e deve rodar sempre que um som entrar: um som com defeito já travou a partida.

**Skarn no testar.html, 24/12/2026** — O chefe e a música da Geleira entraram, com um botão que leva direto à luta e não toca na partida guardada. Os quatro inimigos da Geleira ficaram com os valores que o Léo jogou e mandou manter. Falta o ok do Léo. Para voltar em um passo, a página anterior está em `testar-antes-do-skarn.html`, só neste computador. No código, a volta é o commit `98f70ac`.

**Aprovados por jogar, 24/12/2026** — Dara, Kael, Brasa e Nix, a Geleira e a dificuldade atual. Os quatro personagens já estão no `index.html`. O Grum versão 2 espera resposta do Léo. A Geleira vai junto com o Skarn, depois do ok dele.

**Voz do Skarn, 24/12/2026** — O Léo jogou contra o Skarn, gostou e pediu som de dragão. A voz nova está no `testar.html` e espera o ok dele de ouvido. A página anterior está em `testar-antes-da-voz-do-skarn.html`, só neste computador. No código, a volta é o commit `bb001e6`.

**Templo no Deserto no testar.html, 24/12/2026** — Quarto mapa, em teste, à espera do ok do Léo: seis salas, quatro inimigos e o chefe Sekhet, com as portas atuais. O menu tem um botão para o mapa e outro direto para o Sekhet. A saída da Geleira leva ao Deserto. Com quatro jogadores, em 1920x1080 e com o computador ocupado, a sala mais cheia ficou em cerca de 34 ms por quadro, contra 29 ms na Geleira. Falta alguém ouvir a música. A página anterior está em `testar-antes-do-deserto.html`, só neste computador. No código, a volta é o commit `fd739a7`. Ficha em [deserto.md](docs/fichas/deserto.md).

**Acampamento e ferreira no testar.html, 25/12/2026** — O Léo jogou na página de estudo e gostou. Agora é o primeiro botão do menu do `testar.html`, em teste: ferreira com loja, treino, mesa que escolhe o destino, prêmios e história na volta. A ferreira fica sempre lá, por decisão dele. A partida do acampamento é guardada à parte, e as entradas diretas de cada mapa não mudaram. O `index.html` não recebe o acampamento. Com quatro jogadores, em 1920x1080 e com o computador ocupado, o quadro do meio ficou entre 32 e 40 ms, contra 30 a 34 ms na primeira sala da Prisão. Falta: refazer a tela do mapa de destinos com imagem gerada pelo Léo, ouvir a música e o martelo, e o ok dele nos preços, prêmios e textos. A página anterior está em `testar-antes-do-acampamento.html`, só neste computador. No código, a volta é o commit `27f6e76`. Ficha em [acampamento.md](docs/fichas/acampamento.md).

**Chão sem marca de golpe no testar.html, 25/12/2026** — A pedido do Léo, nenhum inimigo ou chefe mostra no chão onde vai bater, em nenhuma dificuldade. Em teste, à espera do ok dele. O gesto e o som avisam, e os golpes em sequência que não tinham som próprio ganharam um. Tempos, dano e comportamento do Fácil não mudaram. Continuam no chão os perigos de verdade (fogo, veneno, lanças), a sombra do Skarn e dos pingentes e o círculo de cura do Sacerdote. O `index.html` e a campanha antiga seguem com as marcas. Prova: `python tests/marcas.py [região] [nível]`. O que os outros mapas precisam fazer está em [golpes-sem-marca.md](docs/desenvolvimento/golpes-sem-marca.md). A página anterior está em `testar-antes-das-marcas.html`, só neste computador. No código, a volta é o commit `515561e`.

**Espada, adagas e cajado novos no testar.html, 25/12/2026** — Modelos do Blender para a espada com escudo, as adagas e o cajado com grimório, em teste. Golpes, alcance, tempos e dano não mudaram. O `index.html` segue com os atuais. Com quatro jogadores lutando com essas armas, a sala mais lenta foi de 40 para 42 ms na Prisão e de 37 para 41 ms na Geleira, diferença do tamanho da oscilação da medida. Falta o ok do Léo em movimento. A página anterior está em `testar-antes-das-armas.html`, só neste computador. No código, a volta é o commit `679a3ce`. Detalhes em [ligar.md](estudos/armas-tres/ligar.md).

**Jogo mais leve no testar.html, 25/12/2026** — Mesma imagem, menos travadas com quatro jogadores, em teste, à espera do ok do Léo. Na sala mais cheia, em 1920x1080 e com o computador livre: Prisão de 27 para 36 quadros por segundo, Geleira de 25 para 35, Deserto de 28 para 30. Os soluços de 0,12 a 0,16 segundo (5% dos quadros) caíram para 0,04. A pior sala, medida quadro a quadro, ainda passa de 33 ms: 38 na Prisão, 40 na Geleira e 43 no Deserto, contra 42, 50 e 48. Os 30 quadros firmes não foram alcançados nelas, nem os 60. O que mudou: a barra dos jogadores só repinta a recarga dez vezes por segundo, os materiais são preparados na abertura (cerca de 3 segundos com o computador ocupado) e não são refeitos no meio da luta, e luz longe ou apagada não entra na conta. Nove fotos da cena nos três mapas saíram iguais às de antes. Passaram `combate-v2`, `cartas`, `retomada`, `menu`, `manetes`, `sons` e a noite de quatro jogadores da Prisão à Sekhet. Material novo que travar na primeira aparição entra na lista `leveAquece`, em `src/core/leve.js`. A página anterior está em `testar-antes-do-leve.html`, só neste computador. No código, a volta é o commit `bb77779`.

**Os outros cinco inimigos da Prisão no testar.html, 24/12/2026** — Corrompido, Executor, Esqueleto e Carcereiro com corpo novo, e retoque no Necromante, em teste. Golpes, vida e dano não mudaram. Os testes `combate-v2`, `avisos`, `expedicao`, `cartas` e `retomada` passaram, e uma partida simulada de quatro jogadores com som foi da Prisão à Sekhet. O `index.html` segue com os modelos atuais. Falta o ok do Léo em movimento. A página anterior está em `testar-antes-da-prisao.html`, só neste computador. No código, a volta é o commit `baf5fdb`. Detalhes em [ligar.md](estudos/prisao-v2/ligar.md).

**Arqueiro e Guarda novos no testar.html, 24/12/2026** — Os modelos da versão 2 aparecem só no `testar.html`, em teste. O `index.html` segue com os atuais. Falta o ok do Léo em movimento. A página anterior está em `testar-antes-do-arqueiro.html`, só neste computador. No código, a volta é o commit `b20ff74`.

**Corredores antigos** — Não ligar. O mapa contínuo vem no lugar deles: [resumo para quem vai fazer](docs/mapa-continuo-base.md).

- Portas: a sala muda ao andar até a porta iluminada, com o grupo todo (`src/mapas/portas-pedra.js`). F deixou de trocar de sala.
- Segundo jogador no mesmo teclado: ponto entra e ataca, setas andam, K L Ç são os poderes, vírgula esquiva.
- Com três ou quatro jogadores entram um ou dois inimigos leves a mais por onda, fora das lutas de chefe. A dificuldade em grupo ainda não foi medida.
- Testes: `python tests/testar.py` e `python tests/jornada.py [jogadores] [vezes] [semente]`, que joga prisão e Esgotos inteiros pelas portas, com quedas, saídas e voltas. O jogador automático recebe vida extra, então prova que nada trava e não mede dificuldade.
- Sem verificação: manetes físicas, pessoas jogando e som de ouvido.

**Sons de aviso** — Desde 23/12/2026, Guarda, Esqueleto, Corrompido, grelhas da Forja e investida do Carcereiro avisam com som no começo do gesto. `rugido`, `corrompido-salto` e `investida` perderam o grave trêmulo. Conferido por `python tests/avisos.py`. Falta o ouvido do Leo.

**Próxima ação** — Leo experimenta o menu, o som e as manetes de verdade. Depois, nesta ordem:

1. Corrigir o que Leo reprovar e registrar a decisão na ficha da rodada.
2. Criar um sinal visual da proteção curta após levar um golpe.
3. Ouvir com Leo a música mais calma e o novo som da flecha, e jogar as salas com eventos e segredos.
4. (Antigo) Unir a expedição à campanha. Ver a [direção do jogo](docs/direcao-do-jogo.md).

## Entrega 1 em sessões curtas

| Itens | Versão local v1 | Pendente para fechar |
|---|---|---|
| 4 | Guarda, arqueiro, esqueleto, corrompido, necromante e Executor. Grupo G, G, H verificado no Chrome | Revisão visual e de movimento. Colisões com elementos decorativos |
| 5 | Cinco armas, cinco poderes por família e cinco efeitos lendários. Tab abre a pausa com poderes e lendários | Modelos exclusivos dos lendários e teste de equilíbrio das cinco armas |
| 6 | Dez ambientes em planta fixa com desvios, ferreira, descanso, loja, chave e segredo. Ondas e eventos por semente, com retomada | Portas contínuas. Galeria sem móveis que variam, porque a ponte é estreita |
| 7 | Correntes, investida, abertura de celas, perda da couraça, ondas de impacto, recompensa e saída | Aprovar o resultado em movimento e medir a luta em máquina modesta |
| 8 | Interface, mapa, áudio sintetizado, ajuste de resolução, vitória, derrota e reinício | Duração e balanceamento manual, sons de superfície, cooperação e integração |

**Testes locais** — Build, suíte da masmorra e roteiro no Chrome com Playwright. O teste com controles automatizados venceu em 3min33s simulados com 67 abates, 51 de vida e dez salas. A meta de 15 a 20 minutos segue aberta. Ver [evidências](docs/pedra-negra/expedicao.md) para metodologia e limites.

## Unir a expedição à campanha

**Antigo, 24/12/2026.** Este trecho e a campanha de 16 mapas foram substituídos pela [direção do jogo](docs/direcao-do-jogo.md), com sete mapas. Fica como histórico.

| Etapa | Entrega | Estado |
|---|---|---|
| 1 | Semente própria da partida | Pronta em 23/12/2026 |
| 2 | Salvar e continuar a expedição, em chave separada da campanha | Pronta em 23/12/2026 |
| 3 | Menu do `index.html` com a Prisão de Pedra Negra em destaque e a campanha logo abaixo | Pronta em 23/12/2026 como primeiro passo. Escolha da coordenação, sem ok do Leo. Para desfazer, ver `src/interface/menu-inicial.js` |
| 4 | Quatro plantas e móveis que mudam em seis salas, sorteados pela semente, com as peças já aprovadas | Implementada em 23/12/2026 em `src/mapas/variacoes-pedra.js`. Sem avaliação do Leo |
| 5 | Prisão nova dentro da campanha, com cópia do salvamento `cripta-arcana-v2` antes de qualquer mudança nele | Não começada. Levantamento abaixo |

**O que falta para a prisão nova entrar na campanha**

Antes dos mapas, quatro diferenças valem para todos:

- **Armas e poderes** — a campanha usa Q, E e R de grimórios, com runas e níveis. A expedição usa cinco poderes por arma, em páginas. Decidir com Leo qual dos dois vale no jogo inteiro.
- **Dificuldade** — a campanha tem cinco níveis e a expedição três, com escalas diferentes.
- **Construção** — a campanha monta salas em grade com corredores. A expedição mostra uma sala por vez.
- **Progresso** — ouro, vida, armas, aliados e Cristais de Alma da campanha não existem na expedição, e os lendários e selos da expedição não existem na campanha.

| Capítulo | Mapa | O que falta |
|---|---|---|
| Prólogo | Templo do Véu | Ligar a saída à Portaria. Decidir se o visual atual fica |
| 1 | Prisão | Trocar pela expedição. Levar para ela as falas, a história e os aliados que hoje passam pela prisão antiga, e ligar a vitória ao Carcereiro da campanha, que libera heróis |
| 1 | Esgotos | Imagens enviadas por Leo. Refazer criaturas e salas pelo padrão, que está com outra frente |
| 1 | Cripta | Imagem de referência. Transição de armas e poderes vindos dos dois mapas anteriores |
| 2 | Minas, Cavernas de Lava, Lago | Imagem de referência de cada um. Até lá, funcionar com as armas novas no visual atual |
| 3 | Aurora, Floresta, Ruínas Élficas, Pântano | O mesmo do capítulo 2 |
| 4 | Vila, Deserto, Geleira, Desfiladeiro, Cume | O mesmo do capítulo 2, testando as duas rotas e o final |

O levantamento parte da leitura do código. Inimigos e chefes de cada mapa ainda precisam ser testados com as armas novas.

## Retomar em outra sessão

1. Ler [AGENTS.md](AGENTS.md) e este arquivo. Para detalhes da sala, abrir [histórico, capturas e medições](docs/pedra-negra/README.md).
2. Abrir [Expedição](expedicao.html) para jogar ou [Pedra Negra](pedra-negra.html) no Chrome ou usar `index.html?sala`. A prévia não lê nem grava o progresso. O [index.html](index.html) sem parâmetros abre a campanha. O motor e as fontes usam endereços externos.
3. WASD move, mouse mira, clique ataca, segurar encadeia golpes, botão direito defende e reflete, Espaço esquiva. G chama guarda e H chama arqueiro, até cinco inimigos juntos. F5 reinicia.
4. Para alterações visuais, abrir [referências e processo de revisão](docs/referencias/README.md). Registrar lá a imagem escolhida. Não depender da conversa anterior.
5. Editar as fontes. Rodar `node build.mjs` e `node tests/masmorra.cjs`. Abrir a campanha, começar uma partida e testar o fluxo alterado na prévia. Registrar a captura, a medição e os problemas ainda abertos.

**Mensagem curta para retomar**

> Leia AGENTS.md e PLANO.md e confira o estado do Git. Retome a próxima tarefa combinada comigo, começando pela referência visual. Preserve a campanha e deixe a prévia jogável. Atualize o plano e o histórico depois dos testes.

## Visão e escolhas

RPG de ação e aventura em fantasia sombria estilizada. Cada expedição deve combinar combate responsivo, descoberta, combinações de equipamentos, atmosfera e vontade de jogar outra vez. Buscar acabamento de alto nível numa experiência pequena antes de aumentar a escala.

Referências de estudo por aspecto — Hades II e Dead Cells para ritmo, Diablo IV e No Rest for the Wicked para atmosfera, Elden Ring para descoberta, V Rising para ataques direcionais, Risk of Rain 2 para sinergias, Baldur’s Gate 3 para consequências e Ravenswatch para cooperação. Criar personagens e arte próprios.

Manter Three.js no navegador, Blender para peças reutilizáveis, HTML gerado pelo Node e o salvamento existente. Reaproveitar câmera, movimentação, colisões, arsenal, geração procedural e campanha. Aprovar cada salto de qualidade na sala antes de espalhar a mudança pela prisão. Priorizar baixo custo de execução e de manutenção.

## Plano de 12 fases

Os estados descrevem a nova direção de qualidade. Vários sistemas já existem na campanha. A validação da prévia cobre apenas o conteúdo indicado.

| Fase | Entrega e critério de revisão | Estado |
|---|---|---|
| 1. Direção artística | Paleta e proporções reconhecíveis na câmera real. Conceito de cada peça salvo | Conceitos aprovados. Novas implementações em avaliação |
| 2. Aventureiro e câmera | Silhueta, caminhada, postura, esquiva e leitura de equipamento | Elenco inicial aceito por enquanto |
| 3. Armas e impacto | Anatomia, antecipação, contato, recuperação, trilha da lâmina, som e resposta do alvo | Três famílias e áudio na expedição |
| 4. Inimigos | Ataques legíveis, defesa, reação, funções complementares e esquiva possível | Seis tipos jogáveis na expedição |
| 5. Cenário, luz e áudio | Peças modulares, caminhos claros, sombras, ambiente e sons de superfície | Dez variações de sala e som sintetizado |
| 6. Carcereiro | Apresentação, três fases, arena e recompensa | Três fases e saída testadas |
| 7. Equipamentos e poderes | Três estilos viáveis com combinações que mudam como se joga | 15 poderes e cinco passivos na expedição |
| 8. Exploração e variedade | Aplicar a arte às salas procedurais, segredos, escolhas de rota e eventos | Gerador existente. Arte nova ainda isolada |
| 9. Refúgio | Ferreiro, alquimista, treinamento e desbloqueios entre partidas | Ideia futura |
| 10. Narrativa dinâmica | Escolhas com consequências em expedições posteriores | Ideia futura sobre a história existente |
| 11. Biomas e conteúdo | Repetir o processo visual e os testes por região | Futuro, depois de validar a prisão |
| 12. Cooperativo online | Avaliar sincronização, custos, persistência e testes antes de escolher tecnologia | Futuro. Preservar o cooperativo local |

## Primeira entrega jogável | Prisão de Pedra Negra

Meta de 15 a 20 minutos. Os números abaixo são objetivos de conteúdo para a experiência revisada. A duração manual ainda não foi medida.

- [x] **0. Diagnóstico inicial** — registrar o jogo anterior, os recursos reutilizados e uma medição de referência.
- [x] **1. Laboratório gráfico** — sala isolada, selo, alvenaria, grades, braseiros, profundidade, luzes e sombras. As escadas são decorativas.
- [x] **2. Aventureiro inicial** — modelo articulado, com trança, faixa e equipamento. Remodelagem aprovada na direção da prancha. Acabamento aceito por enquanto.
- [x] **3. Espada inicial** — dois cortes e um golpe pesado. Dano base 12, 12 e 18. A preparação pode ser interrompida pela defesa ou esquiva. Testar novamente ao mudar o ritmo.
- [ ] **4. Cinco inimigos comuns e um de elite** — os seis foram implementados na expedição. Testar grupos mistos, corredores e posições bloqueadas.
- [ ] **5. Três famílias de armas, 15 poderes e cinco lendários** — espada e escudo, adagas duplas e cajado disponíveis. Testar sinergias e distinguir cada estilo por pose, alcance e som.
- [ ] **6. Dez ambientes e um evento com consequência** — planta fixa jogável com duas rotas e o evento da ferreira. Verificar portas, chaves, minimapa, patrulhas e retomada em plantas diferentes.
- [ ] **7. Um chefe com múltiplas fases** — revisar o Carcereiro jogável com correntes e investidas, abertura de celas e fase final sem armadura. Vitória e saída verificadas. Rever avisos e espaços seguros.
- [ ] **8. Acabamento** — interface, áudio, música, equilíbrio, configurações gráficas e teste de uma expedição inteira. Registrar duração e desempenho. Decidir com Leo quando integrar à campanha.

## Evidências e riscos

No Chrome automatizado em 1280 × 720, a última amostra de 90 quadros com três arqueiros e dois guardas registrou 25,4 quadros/s antes e 27,9 depois do acabamento. A variação do combate impede concluir ganho de velocidade. A meta proposta é 60 em computador intermediário e 30 em computador modesto. Falta medir com hardware identificado e uma partida mais longa. Repetir nas mesmas condições antes de atribuir mudanças a uma otimização.

A suíte versionada de masmorra cobre geração e progressão. Os testes específicos de animação e combate foram executados em scripts temporários. Para repetir sem eles, testar a sequência de espada, cancelamento, guarda bloqueando, mira fixa, disparo duplo, reflexão, interrupção e morte. Alvo futuro de manutenção — guardar testes reproduzíveis de combate no repositório.

## Ideias para depois da primeira entrega

Ordem sugerida, ainda sem compromisso de escopo. Na fase 9, testar um resgate que muda o refúgio. Na 10, mostrar uma consequência na expedição seguinte. Na 11, validar um novo bioma em uma sala com referência própria antes de ampliar o mapa. Na 12, avaliar o cooperativo online com dois jogadores em uma sala. Decidir sobre cada expansão depois de jogar a anterior.

- **Ecos da Cripta** — resgatar o ferreiro para o refúgio, encontrar um equipamento perdido ou enfrentar um eco de uma expedição anterior. Definir o impacto no salvamento antes de implementar.
- **Expedições** — rotas alternativas, facções, maldições, salas opcionais, enigmas, resgates, clima e objetivos secundários. Combinar módulos desenhados à mão com geração por semente.
- **Equipamentos** — Lamento do Carcereiro prende inimigos, Coração do Inverno congela o chão, Pacto da Viúva cria uma sombra e Último Juramento devolve o dano bloqueado. Sino da Alvorada proposto no guia v1.
- **Sinergias** — água e eletricidade, gelo e impacto, óleo e fogo, invocações e sacrifícios. Testar uma combinação de cada vez, inclusive com dois jogadores.
- **Apresentação** — passos por superfície, temas de chefes, inventário com comparação, bestiário, histórico e resumo da expedição.

## Repositórios avaliados em 20/12/2026

Nenhuma dessas bibliotecas foi instalada. Avaliar um problema por vez, medir com a solução existente e manter a opção de remover o experimento.

| Projeto | Decisão e teste sugerido |
|---|---|
| [Recast Navigation](https://github.com/recastnavigation/recastnavigation) e [versão Web com integração Three.js](https://github.com/isaac-mason/recast-navigation-js) | Testar primeiro se inimigos travarem em quinas ou portas. Comparar busca de caminho na grade atual com uma malha de navegação. Medir tempo parado, custo de gerar a rota e abertura das grades |
| [Effekseer para WebGL](https://github.com/effekseer/EffekseerForWebGL) | Candidato para o cajado e ataques do chefe. Comparar um efeito com as partículas atuais. Verificar peso, tempo de carregamento, transparências e estado do renderizador |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics) e [versão JavaScript](https://github.com/jrouwe/JoltPhysics.js) | Reservar para correntes físicas, empurrões de objetos ou destroços com colisão. Testar uma interação antes de considerar qualquer mudança no motor |
| [Terrain3D](https://github.com/TokisanGames/Terrain3D) | Ferramenta de Godot 4. Referência para terreno e vegetação de exteriores |
| [Voxel Tools](https://github.com/Zylann/godot_voxel) | Módulo de Godot para terrenos volumétricos. Só revisitar se escavar o cenário virar parte da aventura |
