---
name: cripta-vfx
description: Criar ou revisar poderes, efeitos visuais, magia, partículas e som na Cripta Arcana, incluindo a nuvem de Tempestade Arcana.
---

# Cripta Arcana · vfx

Exemplo de pedido — Transformar a tempestade em vapor iluminado reconhecível na câmera de combate.

Comece na raiz do projeto. Leia [regras](../../../AGENTS.md), [estado](../../../PLANO.md), [direção](../../../docs/art-bible/README.md), [capítulo](../../../docs/art-bible/efeitos-especiais.md) e [materiais](../../../docs/art-bible/materiais.md). Siga o [protocolo](../../../docs/referencias/README.md). Para uma direção inédita, apresente a imagem antes de construir. Para correção já coberta use o conceito aprovado. Preserve a campanha e as mudanças locais.

## Execução

1. Localize o índice em src/itens/arsenal-pedra.js e a prancha poderes da família em docs/referencias. Leia o caso em src/combate/poderes-pedra.js. Registre duração, área, pulsos, custo, alvo e cancelamentos antes da mudança.
2. Esboce origem, antecipação, forma dominante, impacto e dissipação. Distinga dois poderes da mesma família pela trajetória e pelo ritmo em preto e branco. Escolha um som para a causa e outro para o impacto. Respeite preferências de áudio.
3. Para a Tempestade, índice 10, examine a captura antiga. Diferencie vapor de pedra por borda descontínua, transparência em camadas e luz interna antes do raio. Ligue a descarga ao pulso existente. Confira ordenação de superfícies transparentes, contato no chão e visibilidade do arqueiro.
4. Na aba Poderes teste isolado, grupo, alvo móvel, conjuração interrompida e repetição sem custo. Repita com custo real na expedição. Conte objetos e chamadas após dez lançamentos e troca de sala. Descarte só recursos próprios. Reprove brilho que esconde o aviso inimigo ou sobra de partículas após o fim.

## Entrega

Use o [laboratório e comandos de teste](../../../docs/desenvolvimento/como-comecar.md). Em mudanças, regenere os arquivos afetados, faça o teste em partida e atualize PLANO.md, docs/pedra-negra e a [ficha](../../../docs/revisoes-visuais/modelo.md). Informe arquivos alterados, imagens comparáveis, testes efetivos, diferenças e próxima decisão. Se algo não foi testado, declare a lacuna.
