# Cripta Arcana | Plano e continuidade

Última revisão em 20/12/2026. Ponto de trabalho local em `codex/sala-pedra-negra`. Consulte `git status --short --branch` antes de editar. O estado do disco pode estar à frente do GitHub e da Vercel.

**Onde estamos** — Uma sala de teste jogável com aventureiro, espada, guarda e arqueiro. Leo gostou do combo e do guarda. Leo aprovou a [prancha do elenco v1](docs/referencias/elenco-v1.png). Remodelagem aprovada. Materiais, dobras e luz aguardam [revisão na sala](docs/pedra-negra/elenco-luz.jpg). A primeira região completa ainda está em desenvolvimento.

**Próxima ação sugerida** — Testar um arqueiro e dois guardas juntos. Avaliar a leitura da mira, se os guardas se amontoam e se há espaço para esquivar. Antes do próximo modelo, criar uma referência individual e uma visão dele na arena. O próximo inimigo sugerido é o prisioneiro corrompido. A escolha está aberta.

## Entrega 1 em sessões curtas

As 12 fases são áreas de trabalho. A Entrega 1 reúne as fases 1 a 8 em uma expedição completa. Hoje há uma sala de teste com dois dos cinco inimigos comuns. O checklist numerado mais abaixo detalha as metas de conteúdo. As letras aqui indicam a ordem sugerida das próximas sessões.

| Ordem | Tarefa aberta | Como saber que terminou |
|---|---|---|
| A | Revisar materiais e combate em grupo | Chamar G, G e H. Ver se dá para ler a mira atrás do escudo, desviar e distinguir os três personagens. Registrar o que Leo aprovou ou pediu para ajustar |
| B | Escolher o próximo inimigo e criar a prancha | Proposta inicial de prisioneiro corrompido, com silhueta, pose de ataque e vista na sala aprovadas antes do Blender |
| C | Implementar um inimigo por vez | Para cada um dos quatro restantes do item 4, repetir referência, modelo, movimento, aviso de ataque, dano, reação, morte e teste em grupo |
| D | Revisar o arsenal | Listar o que já funciona, selecionar o conteúdo do item 5 e testar uma família de cada vez. Registrar os poderes e lendários escolhidos |
| E | Expandir a prisão | Aprovar uma planta visual, testar duas salas conectadas, depois completar os dez ambientes e o evento do item 6 |
| F | Construir o encontro final | Aprovar conceito e arena do Carcereiro. Testar cada fase, recompensa e saída |
| G | Fechar a entrega | Completar o item 8, validar a duração, a retomada e o cooperativo local. Combinar integração à campanha e publicação separadamente |

Ao encerrar uma sessão, anotem tarefa, responsável, versão ou branch, teste, pendência e próxima ação. Para trabalhar em paralelo agora, uma pessoa pode executar A e outra preparar a proposta de B sem alterar o código.

**Pedidos prontos para a IA**

> Leia AGENTS.md, PLANO.md e docs/referencias/README.md. Faça somente a revisão A. Compare as imagens com a câmera normal, teste G, G e H e liste os três ajustes mais importantes. Não altere o jogo.

> Leia o plano e abra as imagens da prisão e do elenco. Prepare apenas a prancha B com pose neutra, preparação do ataque e visão na escala de jogo. Diferencie o inimigo do guarda e do arqueiro. Aguarde aprovação antes de modelar.

## Retomar em outra sessão

1. Ler [AGENTS.md](AGENTS.md) e este arquivo. Para detalhes da sala, abrir [histórico, capturas e medições](docs/pedra-negra/README.md).
2. Abrir [Pedra Negra](pedra-negra.html) no Chrome ou usar `index.html?sala`. A prévia não lê nem grava o progresso. O [index.html](index.html) sem parâmetros abre a campanha. O motor e as fontes usam endereços externos.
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
| 1. Direção artística | Paleta e proporções reconhecíveis na câmera real. Conceito de cada peça salvo | Sala aprovada como direção. Prancha e modelos aprovados. Acabamento em avaliação |
| 2. Aventureiro e câmera | Silhueta, caminhada, postura, esquiva e leitura de equipamento | Base jogável. Revisar acabamento com a prancha do elenco |
| 3. Armas e impacto | Anatomia, antecipação, contato, recuperação, trilha da lâmina, som e resposta do alvo | Combo de espada testado. Faltam outras armas e áudio |
| 4. Inimigos | Ataques legíveis, defesa, reação, funções complementares e esquiva possível | Guarda e arqueiro na prévia. Próxima revisão |
| 5. Cenário, luz e áudio | Peças modulares, caminhos claros, sombras, ambiente e sons de superfície | Uma sala. Áudio e expansão pendentes |
| 6. Carcereiro | Apresentação, três fases, arena e recompensa | Proposta de evolução do chefe existente |
| 7. Equipamentos e poderes | Três estilos viáveis com combinações que mudam como se joga | Arsenal existente. Curadoria da entrega pendente |
| 8. Exploração e variedade | Aplicar a arte às salas procedurais, segredos, escolhas de rota e eventos | Gerador existente. Arte nova ainda isolada |
| 9. Refúgio | Ferreiro, alquimista, treinamento e desbloqueios entre partidas | Ideia futura |
| 10. Narrativa dinâmica | Escolhas com consequências em expedições posteriores | Ideia futura sobre a história existente |
| 11. Biomas e conteúdo | Repetir o processo visual e os testes por região | Futuro, depois de validar a prisão |
| 12. Cooperativo online | Avaliar sincronização, custos, persistência e testes antes de escolher tecnologia | Futuro. Preservar o cooperativo local |

## Primeira entrega jogável | Prisão de Pedra Negra

Meta de 15 a 20 minutos. Os números abaixo são objetivos de conteúdo para a experiência revisada. A duração ainda não foi medida.

- [x] **0. Diagnóstico inicial** — registrar o jogo anterior, os recursos reutilizados e uma medição de referência.
- [x] **1. Laboratório gráfico** — sala isolada, selo, alvenaria, grades, braseiros, profundidade, luzes e sombras. As escadas são decorativas.
- [x] **2. Aventureiro inicial** — modelo articulado, com trança, faixa e equipamento. Remodelagem aprovada na direção da prancha. Revisar o acabamento na tarefa A.
- [x] **3. Espada inicial** — dois cortes e um golpe pesado. Dano base 12, 12 e 18. A preparação pode ser interrompida pela defesa ou esquiva. Testar novamente ao mudar o ritmo.
- [ ] **4. Cinco inimigos comuns e um de elite** — guarda com escudo e arqueiro jogáveis. Faltam esqueleto espadachim, prisioneiro corrompido, necromante e Executor de elite. Testar grupos mistos, corredores e posições bloqueadas.
- [ ] **5. Três famílias de armas, 15 poderes e cinco lendários** — completar espada e escudo, adagas duplas e cajado. Rever o que o arsenal já oferece. Testar sinergias e distinguir cada estilo por pose, alcance e som.
- [ ] **6. Dez ambientes e um evento com consequência** — selecionar salas, corredores, segredos, descanso, loja, armadilhas e tesouros. Verificar portas, chaves, minimapa, patrulhas e retomada em plantas diferentes.
- [ ] **7. Um chefe com múltiplas fases** — prototipar o Carcereiro com correntes e investidas, abertura de celas e fase final sem armadura. Testar avisos, espaços seguros, vitória e saída.
- [ ] **8. Acabamento** — interface, áudio, música, equilíbrio, configurações gráficas e teste de uma expedição inteira. Registrar duração e desempenho. Decidir com Leo quando integrar à campanha.

## Evidências e riscos

No Chrome automatizado em 1280 × 720, a última amostra de 90 quadros com três arqueiros e dois guardas registrou 25,4 quadros/s antes e 27,9 depois do acabamento. A variação do combate impede concluir ganho de velocidade. A meta proposta é 60 em computador intermediário e 30 em computador modesto. Falta medir com hardware identificado e uma partida mais longa. Repetir nas mesmas condições antes de atribuir mudanças a uma otimização.

A suíte versionada de masmorra cobre geração e progressão. Os testes específicos de animação e combate foram executados em scripts temporários. Para repetir sem eles, testar a sequência de espada, cancelamento, guarda bloqueando, mira fixa, disparo duplo, reflexão, interrupção e morte. Alvo futuro de manutenção — guardar testes reproduzíveis de combate no repositório.

## Ideias para depois da primeira entrega

Ordem sugerida, ainda sem compromisso de escopo. Na fase 9, testar um resgate que muda o refúgio. Na 10, mostrar uma consequência na expedição seguinte. Na 11, validar um novo bioma em uma sala com referência própria antes de ampliar o mapa. Na 12, avaliar o cooperativo online com dois jogadores em uma sala. Decidir sobre cada expansão depois de jogar a anterior.

- **Ecos da Cripta** — resgatar o ferreiro para o refúgio, encontrar um equipamento perdido ou enfrentar um eco de uma expedição anterior. Definir o impacto no salvamento antes de implementar.
- **Expedições** — rotas alternativas, facções, maldições, salas opcionais, enigmas, resgates, clima e objetivos secundários. Combinar módulos desenhados à mão com geração por semente.
- **Equipamentos** — Lamento do Carcereiro prende inimigos, Coração do Inverno congela o chão, Pacto da Viúva cria uma sombra e Último Juramento devolve o dano bloqueado. Quinto lendário em aberto.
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
