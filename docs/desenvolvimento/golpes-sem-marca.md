# Golpes sem marca no chão

Pedido do Léo em 25/12/2026: nenhum golpe mostra no chão onde vai cair, nem no Fácil. O jogador lê o gesto e o som. Vale no `testar.html`, em teste.

## O que mudou no código

- `pedraMarca()`, em `src/config/nivel-pedra.js`, decide só o desenho e agora responde não no `testar.html`. A chave `marca` dos níveis continua, porque também escolhe o comportamento do Fácil. Não troque `marca:true` por `false`.
- Uma etapa de `giganteAcao` aceita `som:['nome',{tom,vol}]`, tocado quando a etapa começa. Use da segunda etapa em diante. A primeira já toca o som pedido junto com o golpe.
- Saíram também desenhos que apareciam em todas as dificuldades: rachaduras do Necromante, linha de luz, faíscas e disco de areia da Sekhet, e faíscas das fileiras do Skarn.

## O que cada mapa precisa fazer

| Pacote | O que fazer |
|---|---|
| `estudos/mapa-continuo` | Trocar a base `515561e` pelo commit desta mudança e montar de novo. Se uma troca de `ligacoes.mjs` não casar, o roteiro para e avisa |
| `estudos/acampamento` | O mesmo, em `montar.mjs` |
| `estudos/floresta` | Já tirou as marcas dela e deu som às etapas (commit `227dc05`). Falta montar sobre a base nova |
| Lava e Cume | Nascer sem marca: cada etapa que fere precisa de gesto e de som pelo menos 0,2 s antes do contato |

## Conferência

    PYTHONUTF8=1 python tests/marcas.py deserto facil

Regiões: `prisao`, `esgotos`, `geleira`, `deserto`. Níveis: `facil`, `normal`, `dificil`. Para um mapa novo, acrescente os inimigos e golpes em `CASOS`. `FICA` guarda as exceções, com o motivo. O roteiro não ouve: ele prova que o som foi pedido a tempo, não que está bom.
