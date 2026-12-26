---
name: cripta-environment
description: Criar e revisar mapas, salas, biomas, decoração, iluminação e colisões de Pedra Negra na Cripta Arcana.
---

# Cripta Arcana · environment

Exemplo de pedido — Revisar a Galeria com a ponte, entradas e saídas visíveis.

Comece na raiz do projeto. Leia [regras](../../../AGENTS.md), [estado](../../../PLANO.md), [direção](../../../docs/art-bible/README.md), [capítulo](../../../docs/art-bible/ambientes.md) e [materiais](../../../docs/art-bible/materiais.md). Siga o [protocolo](../../../docs/referencias/README.md). Para uma direção inédita, apresente a imagem antes de construir. Para correção já coberta use o conceito aprovado. Preserve a campanha e as mudanças locais.

## Execução

1. Abra pedra-negra.png e salas-v1.png. Descreva função narrativa, marco da sala, rota principal, perigo e saída. Marque o piso livre antes de acrescentar decoração.
2. Na expedição siga pedraEnter e pedraDecor em src/mapas/expedicao.js. Para campanha procedural consulte src/mapas/geracao.js e src/config/masmorra.js somente quando esse escopo for solicitado. Não misture os dois percursos.
3. Reaproveite módulos de pedra, escala das portas, materiais e fontes de luz. Distribua detalhe na periferia e reserve contraste para ação. Teste oclusão no sul e cantos. Evite repetição de um objeto como única diferença entre salas.
4. Em Salas, atravesse os dois sentidos com WASD, confira a grade e os limites especiais da ponte. Compare a Forja com e sem resgate. Valide evento, dano, grades, retorno e saída na expedição normal. Reprove passagem aparentemente livre que bloqueia o jogador ou piso perigoso indistinguível.

## Entrega

Use o [laboratório e comandos de teste](../../../docs/desenvolvimento/como-comecar.md). Em mudanças, regenere os arquivos afetados, faça o teste em partida e atualize PLANO.md, docs/pedra-negra e a [ficha](../../../docs/revisoes-visuais/modelo.md). Informe arquivos alterados, imagens comparáveis, testes efetivos, diferenças e próxima decisão. Se algo não foi testado, declare a lacuna.
