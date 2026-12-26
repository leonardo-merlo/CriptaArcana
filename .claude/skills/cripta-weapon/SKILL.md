---
name: cripta-weapon
description: Criar ou revisar armas, empunhaduras, adagas duplas, combos, cajado e grimório da Cripta Arcana.
---

# Cripta Arcana · weapon

Exemplo de pedido — Provar que cada adaga acompanha a mão correspondente enquanto o herói gira.

Comece na raiz do projeto. Leia [regras](../../../AGENTS.md), [estado](../../../PLANO.md), [direção](../../../docs/art-bible/README.md), [capítulo](../../../docs/art-bible/armas.md) e [materiais](../../../docs/art-bible/materiais.md). Siga o [protocolo](../../../docs/referencias/README.md). Para uma direção inédita, apresente a imagem antes de construir. Para correção já coberta use o conceito aprovado. Preserve a campanha e as mudanças locais.

## Execução

1. Selecione espada-v2.png, adagas-v2.png ou grimorio-v2.png. Desenhe mentalmente o eixo de cada mão até o gume ou foco mágico. Compare comprimento contra antebraço e contraste contra torso.
2. Confira equippedType, src/itens/arsenal.js e arsenal-pedra.js. Localize modelo e encaixes reais. Preserve identificadores de itens, sorteio e salvamento. Teste a troca nos dois sentidos para achar peças órfãs.
3. Na aba Armas, rode a câmera em quartos de volta. Pause cada extremo do combo. Confira punho preso, gume exposto, rastro seguindo a ponta e origem do projétil. Registre defesa e esquiva. Teste um passo dentro e fora do alcance.
4. Na expedição sem invulnerabilidade, compare as três famílias contra o mesmo encontro com equipamento equivalente. Registre tempo, dano recebido, mana, distância e interrupções em três tentativas por arma. Separe hipótese de balanceamento da correção de arte. Reprove duas mãos com uma só lâmina visível durante o combo inteiro.

## Entrega

Use o [laboratório e comandos de teste](../../../docs/desenvolvimento/como-comecar.md). Em mudanças, regenere os arquivos afetados, faça o teste em partida e atualize PLANO.md, docs/pedra-negra e a [ficha](../../../docs/revisoes-visuais/modelo.md). Informe arquivos alterados, imagens comparáveis, testes efetivos, diferenças e próxima decisão. Se algo não foi testado, declare a lacuna.
