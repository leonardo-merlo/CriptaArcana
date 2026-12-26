# Lança da Alvorada e Foice de Corrente: como ligar

Situação em 23/12/2026: golpes, dez poderes, sons, ícones e testes prontos. A **forma das duas armas é provisória** e espera a imagem aprovada pelo Léo, como manda `docs/padrao-de-producao.md`. Não ligar na campanha antes disso.

## Passos

1. Copie o conteúdo de `novos/` para a raiz do projeto (cinco arquivos em `src/` e dez ícones em `assets/icones/`).
2. Aplique `ligacoes.patch` com `git apply estudos/alvorada/ligacoes.patch`. Feito sobre o commit `48c477f` e conferido também sobre o `2b05177`: aplica, monta e passa no teste das armas.
3. Rode `node build.mjs` e depois `python tests/armas-novas.py`.

## O que o patch muda

| Arquivo | Mudança |
|---|---|
| `src/ordem.json` | Entram os cinco arquivos novos |
| `build.mjs` | Lista de ícones vai de 30 para 40 |
| `src/personagens/grupo-pedra.js` | Recargas por jogador vão de 30 para 40 |
| `src/personagens/armas-novas.js` | Aceita armas feitas em outros arquivos e golpes que giram o corpo |
| `src/itens/arsenal-novo.js` | Golpe comum, som e mira passam a vir de uma tabela por arma |
| `tools/pinta-poderes.py` | Pinta também os desenhos 30 a 39 e repinta se o navegador devolver um desenho vazio |
| `tests/armas-novas.py`, `grupo.py`, `equilibrio.py` | Contam sete armas e testam as duas novas |

## Como trocar a forma depois

Só `src/personagens/armas-alvorada.js`, no trecho "modelos" e nas funções `equipa`. Mantenha estes pontos, porque golpes e efeitos dependem deles:

- **Lança:** a mão fica em y = 0, a haste vai de -1,02 a 1 e a base da lâmina fica em 1,12. `userData.poe(e)` estica a haste em `e` metros.
- **Foice:** a mão fica em y = 0, o cabo vai de -0,3 a 0,55, a corrente sai de y = -0,36 e o gancho aponta para cima (+y).

## Equilíbrio

Jogador automático, dificuldade normal, duas partidas por arma na mesma versão. É uma amostra pequena, serve só para ver se alguma destoa.

| Arma | Salas vencidas em média |
|---|---|
| Espada | 4,5 |
| Lança | 4,5 |
| Foice | 4,0 |
| Martelo | 3,5 |

## Pendências

- `tests/grupo.py` e `tests/expedicao.py` falham também no commit `48c477f` sem nada daqui. Os testes não acompanharam as lutas opcionais e os selos novos.
- As mãos foram vistas de perto só na aventureira. Nos outros corpos o teste confere se o golpe acerta, não a aparência. Conferir quando os corpos novos existirem.
- `corpos-pausados/` guarda Grum, Nix e Brasa feitos por código, fora do jogo. Os traços de cada um podem ser aproveitados. Os corpos serão refeitos no Blender a partir de imagem aprovada.
