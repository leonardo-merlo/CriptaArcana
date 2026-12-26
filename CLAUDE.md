# Cripta Arcana

**Antes de criar ou mudar qualquer peça do jogo, siga o [padrão de produção](docs/padrao-de-producao.md).**

Vale para personagem, inimigo, chefe, arma, poder e mapa, tanto os que já existem quanto os próximos:

- Toda peça tem uma **ficha** de mecânica, combos, sons e ritmo. O modelo está no padrão e as preenchidas em `docs/fichas`. Abra a ficha antes de começar e atualize na mesma tarefa em que o valor mudar no código.
- Ao mexer em uma peça que não cumpre o padrão, corrija ou registre a pendência na ficha dela.
- Nada entra no jogo sem a imagem aprovada, a ficha completa, a conferência final do padrão e o ok do Léo em movimento.

**Para saber a direção do jogo e o andamento, leia [docs/direcao-do-jogo.md](docs/direcao-do-jogo.md).**

@AGENTS.md

Comece pelo [PLANO.md](PLANO.md). Ele reúne o estado jogável, as decisões, as tarefas e a próxima revisão. Para trabalho visual, siga [o processo de referência antes da implementação](docs/referencias/README.md). Mantenha esses documentos compartilhados com o Codex atualizados, sem criar um plano paralelo.


## Retomar a produção visual

Quando Leo pedir para continuar, avançar ou executar o que o ChatGPT deixou, leia o [roteiro de continuidade](docs/desenvolvimento/continuidade-claude.md) após o PLANO.md. Execute a primeira pendência e prossiga conforme o escopo solicitado. O roteiro aponta para os sete SKILL.md locais em .claude/skills. Leia diretamente o arquivo pertinente mesmo se não aparecer no menu. Use a [Art Bible](docs/art-bible/README.md), o [laboratório](docs/desenvolvimento/como-comecar.md) e a revisão cripta-visual-review. Preserve a distinção entre conceito aprovado, implementação testada e avaliação artística pendente.
