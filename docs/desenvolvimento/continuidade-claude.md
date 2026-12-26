# Continuidade da produção de arte

Mensagem curta para copiar em uma sessão nova na raiz do projeto

> Continue o trabalho visual da Cripta Arcana conforme CLAUDE.md e PLANO.md. Execute a fila de continuidade em ordem, usando as skills locais, a Art Bible e o laboratório. Comece pela primeira pendência, implemente e teste cada peça. Mostre as comparações e registre o que ficou pendente. Mantenha tudo local.

## Como interpretar um pedido de continuidade

Se Leo disser “vai”, “continua” ou “faz tudo que o ChatGPT deixou”, leia primeiro o [estado atual](../../PLANO.md), confira git status --short --branch e abra os arquivos presentes. Verifique a última ficha. Retome o primeiro trabalho incompleto. Preserve alterações existentes. O pedido específico mais recente prevalece. A infraestrutura já existe. Use-a para produzir as peças. Não recrie o guia em toda sessão.

| Quando | Instruções do projeto |
|---|---|
| Personagens, inimigos e aliados | [cripta-character](../../.claude/skills/cripta-character/SKILL.md) |
| Executor, Carcereiro e comportamento por fase | [cripta-boss](../../.claude/skills/cripta-boss/SKILL.md) |
| Armas e empunhadura | [cripta-weapon](../../.claude/skills/cripta-weapon/SKILL.md) |
| Poderes e efeitos sonoros | [cripta-vfx](../../.claude/skills/cripta-vfx/SKILL.md) |
| Biomas, salas e colisão | [cripta-environment](../../.claude/skills/cripta-environment/SKILL.md) |
| Movimento e sincronização | [cripta-animation](../../.claude/skills/cripta-animation/SKILL.md) |
| Toda entrega visual | [cripta-visual-review](../../.claude/skills/cripta-visual-review/SKILL.md) |

## Fila inicial de execução

O [PLANO.md](../../PLANO.md) mantém os estados. A ordem abaixo é a recomendação inicial para testar o método em cada categoria. Só execute arte nova quando houver pedido para avançar. As referências existentes permitem correções na mesma direção. Para mudança de direção, apresente o novo conceito antes de construir. Se faltar uma aprovação específica, avance nos trabalhos independentes já autorizados.

### 1 · Tempestade Arcana

- Abra [conceito do grimório](../referencias/poderes-grimorio-v2.png) e [resultado v2](../pedra-negra/v2-10.jpg). Leia a [gramática dos efeitos](../art-bible/efeitos-especiais.md). Use cripta-vfx e cripta-animation. O problema relatado é que a nuvem se parece com pedras.
- Encontre o índice 10 em src/combate/poderes-pedra.js e siga o custo e a preparação em src/itens/arsenal-pedra.js. Registre os números atuais. Preserve os pulsos, dano, alcance, custo e duração durante a troca visual.
- Faça uma camada inferior irregular e escura, massas de vapor sobrepostas com profundidade, recortes que se desfazem e clarão interno que viaja até a descarga. Evite esferas sólidas em fila e brilho uniforme. Use poucos planos de transparência e verifique a ordenação ao girar. Vincule cada raio ao local do impacto e à luz no piso. Dissipe sem esconder a próxima ameaça.
- Capture formação, carga, descarga e fim, com guarda isolado e com arqueiro ativo. Compare também com Meteoro e Singularidade sem depender de cor. Teste repetição, troca de sala, custo e visibilidade do chão. Entregue a ficha com a pergunta “Você identifica uma nuvem carregada antes do primeiro raio?”.

### 1B · Movimentos e derrota dos inimigos

Depois da Tempestade, aplicar cripta-character, cripta-animation e cripta-visual-review. Preencher a ficha de movimentos para o guarda e apresentar uma prancha de queda antes da nova animação. Usar o [repertório da Art Bible](../art-bible/animacoes.md). Validar o guarda como primeiro caso, seguir com o arqueiro e adaptar aos demais inimigos e chefes conforme cada revisão. Conferir o aventureiro separadamente para preservar o resgate. Comparar queda isolada e baixa real. Testar se os corpos no chão deixam a próxima onda, a recompensa e as grades funcionarem no tempo correto. Registrar lacunas do laboratório para defesa e interrupção e conferir essas ações em partida.

### 2 · Executor

Use cripta-character, cripta-boss e cripta-animation. Veja [inimigos](../referencias/inimigos-v1.png) e [elenco original](../pedra-negra/elenco-luz.jpg). Compare carrasco em src/inimigos/sentinelas.js com o guarda. Siga a produção de modelos do [capítulo de personagens](../art-bible/personagens.md). Comece por capuz, cintura, ombreiras, punhos e peso do machado. Confira apoio das duas mãos no arco completo. Examine recuperação, perfil e distância de combate. Evite alterar dano para compensar comunicação visual. Se Blender não estiver disponível, documente a limitação e preserve a versão existente até validar a nova malha.

### 3 · Adagas e grimório

Use [armas](../art-bible/armas.md). Confirme primeiro o que persiste na versão atual. Faça uma montagem de três momentos do combo mostrando as duas mãos e os rastros. Repita em sentido oposto. Para o grimório registre ataques de longe, recuo, mana e interrupção em partida normal. Compare com espada e adagas em encontros equivalentes. Se ainda for possível vencer sem risco, proponha e teste uma variável por vez, registrando antes e depois. Separe esses ajustes dos efeitos da tempestade.

### 4 · Galeria

Use [ambientes](../art-bible/ambientes.md) e [prancha das salas](../referencias/salas-v1.png). Demonstre a ponte como forma principal, a profundidade inferior e a rota legível nos dois sentidos. Valide o limite lateral real e o comportamento dos inimigos. Repita com efeitos grandes e um aviso no chão. Compare com a Portaria e preserve a luz do trio.

### 5 · Expandir o que funcionar

Revise os 14 poderes restantes por família e registre uma diferença de forma, movimento e função em cada um. Priorize os que falharem no teste sem cor. Revise Esqueleto, Corrompido e Necromante, depois o Carcereiro nas três fases. Para previsibilidade, registre decisões, distância e reação possível antes de trocar padrões. Aplique os aprendizados às outras nove salas, uma de cada vez. Refaça o percurso completo, incluindo consequência da ferreira, chave, chefe, saída e reinício. Preserve campanha e salvamento.

## Como encerrar ou retomar

A cada peça, use [testes e laboratório](como-comecar.md) e a [ficha](../revisoes-visuais/modelo.md). Em PLANO.md, indique a última peça implementada, evidências, resultado, falhas e próxima ação. Registre validação técnica e aprovação artística separadamente. Apresente a Leo as diferenças e pergunte sobre o ponto visual incerto. Nunca declare aprovação em nome dele. Não instale dependências, publique, envie ao GitHub ou altere a campanha por iniciativa própria.
