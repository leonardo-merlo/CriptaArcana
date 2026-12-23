---
name: cripta-boss
description: Projetar e revisar chefes, minichefes, fases, avisos e padrões de ataque na Cripta Arcana.
---

# Cripta Arcana · boss

Exemplo de pedido — Revisar o machado e a postura do Executor sem mudar o dano.

Comece na raiz do projeto. Leia [regras](../../../AGENTS.md), [estado](../../../PLANO.md), [direção](../../../docs/art-bible/README.md), [capítulo](../../../docs/art-bible/chefes.md) e [materiais](../../../docs/art-bible/materiais.md). Siga o [protocolo](../../../docs/referencias/README.md). Para uma direção inédita, apresente a imagem antes de construir. Para correção já coberta use o conceito aprovado. Preserve a campanha e as mudanças locais.

## Execução

1. Use cripta-character para a base. Compare inimigos-v1.png ou carcereiro-v1.png com o guarda. Defina o elemento que permanece visível nas três fases. Liste as mudanças de postura e de equipamento.
2. Mapeie em src/inimigos/sentinelas.js cada condição, distância, início do aviso, instante do dano e recuperação. Cruze com grades e reforços em src/mapas/expedicao.js. Separe revisão de modelo e mudança de regras.
3. Na aba Chefes, repita perto e longe. Capture a primeira pose reconhecível, último quadro seguro, contato e abertura para contra-ataque. Teste as duas transições reais e o acesso direto a cada fase. Observe a arma atrás de pilares e com esqueletos no chão.
4. Para variar comportamento quando solicitado, ofereça escolhas com sinais próprios e contrajogo. Registre repetições em dez decisões sob distâncias variadas. Reprove dano sem aviso, teleporte de arma ou golpe que muda o destino após o ponto de compromisso. Valide derrota e saída na expedição.

## Movimento e derrota

Siga o [repertório por personagem](../../../docs/art-bible/animacoes.md). Separe postura por fase, ataque anunciado, defesa aplicável, vulnerabilidade, transição e derrota final. Teste a baixa durante o preparo e confirme que o corpo em repouso deixa a saída visível e livre.

## Entrega

Use o [laboratório e comandos de teste](../../../docs/desenvolvimento/como-comecar.md). Em mudanças, regenere os arquivos afetados, faça o teste em partida e atualize PLANO.md, docs/pedra-negra e a [ficha](../../../docs/revisoes-visuais/modelo.md). Informe arquivos alterados, imagens comparáveis, testes efetivos, diferenças e próxima decisão. Se algo não foi testado, declare a lacuna.
