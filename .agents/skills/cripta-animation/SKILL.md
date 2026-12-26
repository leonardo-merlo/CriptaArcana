---
name: cripta-animation
description: Ajustar poses, marcha, ataques, animações de armas, peso, defesa, avisos, morte, queda, corpos no chão e transições na Cripta Arcana.
---

# Cripta Arcana · animation

Exemplo de pedido — Corrigir o deslizamento dos pés durante uma investida.

Comece na raiz do projeto. Leia [regras](../../../AGENTS.md), [estado](../../../PLANO.md), [direção](../../../docs/art-bible/README.md), [capítulo](../../../docs/art-bible/animacoes.md) e [materiais](../../../docs/art-bible/materiais.md). Siga o [protocolo](../../../docs/referencias/README.md). Para uma direção inédita, apresente a imagem antes de construir. Para correção já coberta use o conceito aprovado. Preserve a campanha e as mudanças locais.

## Execução

1. Localize o dono do movimento no código e o ponto de giro no modelo. Liste partes filhas, eixos locais, pose de origem, tempo de preparação e momento do dano. Confirme se a ação é cancelável.
2. Planeje poses de apoio, antecipação, contato, extensão e recuperação. Mantenha o centro de massa sobre o pé de apoio e faça a mão conduzir a arma. Derive a marcha da distância percorrida. Evite somar rotações residuais a cada atualização.
3. Extraia o progresso do relógio da ação. Não use o número de quadros renderizados. Alinhe som, partículas e colisão ao evento de combate. Restaure os canais de pose em interrupção, morte, troca de arma e nova sala.
4. Reproduza em 1× e ¼×. Pause e avance um quadro no contato. Compare frente e perfil por três ciclos. Registre instante medido, pé que desliza, parte que atravessa o corpo e comportamento ao interromper. Reprove pose que antecipa dano inexistente.

## Movimento e derrota

Siga o [repertório por personagem](../../../docs/art-bible/animacoes.md). Conduza a queda a partir da última pose, com perda de apoio, contato escalonado, repouso e retirada. Compare baixa junto à parede e em grupo. Separe morte lógica de permanência visual e preserve ondas e recompensas.

## Entrega

Use o [laboratório e comandos de teste](../../../docs/desenvolvimento/como-comecar.md). Em mudanças, regenere os arquivos afetados, faça o teste em partida e atualize PLANO.md, docs/pedra-negra e a [ficha](../../../docs/revisoes-visuais/modelo.md). Informe arquivos alterados, imagens comparáveis, testes efetivos, diferenças e próxima decisão. Se algo não foi testado, declare a lacuna.
