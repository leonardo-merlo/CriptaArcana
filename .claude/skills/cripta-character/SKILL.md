---
name: cripta-character
description: Criar ou refinar aventureiros, inimigos, aliados e elites da Cripta Arcana no padrão do trio Blender.
---

# Cripta Arcana · character

Exemplo de pedido — Criar um sentinela que continue legível ao lado do guarda.

Comece na raiz do projeto. Leia [regras](../../../AGENTS.md), [estado](../../../PLANO.md), [direção](../../../docs/art-bible/README.md), [capítulo](../../../docs/art-bible/personagens.md) e [materiais](../../../docs/art-bible/materiais.md). Siga o [protocolo](../../../docs/referencias/README.md). Para uma direção inédita, apresente a imagem antes de construir. Para correção já coberta use o conceito aprovado. Preserve a campanha e as mudanças locais.

## Execução

1. Abra elenco-v1.png e a prancha específica. Identifique papel, detalhe visto de cima, item empunhado e três massas da silhueta. Compare guarda e arqueiro na aba Elenco. Registre largura dos ombros, apoio dos pés e altura relativa.
2. Leia formas.py e o gerador mais próximo em assets/modelos-low-poly. Copie a base para uma área de trabalho separada. Preserve orientação, unidades, cores por vértice e nomes que o código anima. Modele primeiro cabeça, tronco, mãos e pés. Só avance ao reconhecer o papel sem detalhes.
3. Adicione planos de roupa, costuras estruturais, recortes, metal com borda e emblema. Gere o GLB de teste. Confira os pontos de giro e o caminho de empacotamento antes de trocar qualquer modelo. Evite uma segunda implementação para a prévia.
4. Verifique src/inimigos/ia.js e o construtor correspondente. Teste frente, costas, perfil, repouso, caminhada, golpe, dano e queda. Compare em partida com o modelo original na mesma luz. Reprove pés suspensos, acessórios atravessando o corpo e silhueta que depende da cor.

## Movimento e derrota

Siga o [repertório por personagem](../../../docs/art-bible/animacoes.md). Antes de modelar, liste ações por personagem, planeje articulações para flexionar quadris, joelhos, ombros e punhos e confira o apoio do corpo no chão. Demonstre repouso, alerta, deslocamento, ataque anunciado, defesa aplicável, dano e queda.

## Entrega

Use o [laboratório e comandos de teste](../../../docs/desenvolvimento/como-comecar.md). Em mudanças, regenere os arquivos afetados, faça o teste em partida e atualize PLANO.md, docs/pedra-negra e a [ficha](../../../docs/revisoes-visuais/modelo.md). Informe arquivos alterados, imagens comparáveis, testes efetivos, diferenças e próxima decisão. Se algo não foi testado, declare a lacuna.
