# Cripta Arcana

[Produção de arte e laboratório](docs/desenvolvimento/como-comecar.md) · [Art Bible](docs/art-bible/README.md) · [Continuidade com Claude Code](docs/desenvolvimento/continuidade-claude.md)

RPG de ação e aventura em expedições. A primeira entrega em desenvolvimento é a Prisão de Pedra Negra.

**[Comece pelo PLANO.md](PLANO.md)** para escolher uma tarefa e ver o que já funciona. Trabalhamos a partir da branch (linha de desenvolvimento) `codex/sala-pedra-negra` no [repositório de Leo](https://github.com/leonardo-merlo/CriptaArcana/tree/codex/sala-pedra-negra).

| [Conceito da prisão](docs/referencias/pedra-negra.png) | [Sala jogável](docs/pedra-negra/elenco-luz.jpg) |
|---|---|
| ![Arte da prisão](docs/referencias/pedra-negra.png) | ![Câmera de jogo](docs/pedra-negra/elenco-luz.jpg) |
| [Prancha aprovada](docs/referencias/elenco-v1.png) | [Modelos atuais vistos de perto](docs/pedra-negra/elenco-materiais.jpg) |
| ![Conceito do elenco](docs/referencias/elenco-v1.png) | ![Modelos em inspeção](docs/pedra-negra/elenco-materiais.jpg) |

Consulte o [guia de arte](docs/referencias/README.md) antes de modelar e o [histórico da prévia](docs/pedra-negra/README.md) para comparar versões.

## Jogar

Baixe esta branch e abra `pedra-negra.html` no Chrome com internet. Em uma prévia hospedada, acrescente `/pedra-negra.html` ao endereço do site. A sala começa vazia. Aperte G para chamar um guarda e H para chamar um arqueiro. WASD move, o mouse mira, segurar o clique esquerdo faz o combo, o direito defende e Espaço esquiva. F5 reinicia. A campanha continua em `index.html`.

## Trabalhar em dupla

1. Combinem uma tarefa por pessoa no [plano](PLANO.md). Quem usa uma cópia própria do repositório precisa buscar a branch de Leo antes de começar.
2. Criem uma branch por tarefa a partir da mesma versão. Leiam [AGENTS.md](AGENTS.md) com a IA. O [CLAUDE.md](CLAUDE.md) aponta para o mesmo plano.
3. Editem as fontes e gerem o jogo com `node build.mjs`. Rodem `node tests/masmorra.cjs` e testem a sala e a campanha no navegador.
4. Atualizem o plano e abram uma proposta de alteração no GitHub para `leonardo-merlo/CriptaArcana`, com destino a `codex/sala-pedra-negra`. Incluam como testar e imagens quando houver mudança visual. Se houver conflito no HTML, conciliem as fontes e gerem o arquivo outra vez.

## Página publicada

O endereço para compartilhar é https://cripta-arcana.vercel.app. Ele abre a mesma campanha do `testar.html`. O `node publicar.mjs` monta a pasta `publico/`, com o jogo comprimido, e a Vercel roda esse mesmo comando a cada envio ao GitHub. A branch `main` atualiza o endereço principal. As outras geram uma prévia, que pede login da Vercel.
