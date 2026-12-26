# Golpes sem som de coisa caindo

Pedido do Léo em 25/12/2026: depois da batida, parecia que coisinhas caíam. Fica a batida. No gelo, pode ficar o som de gelo se formando.

## Como ligar

1. `python estudos/sons-golpes/trocas.py .`
2. `git apply estudos/sons-golpes/teste.patch`
3. `node build.mjs --testar`, depois `PAGINA=testar.html python tests/sons.py`
4. Atualizar os sons nas fichas de armas e de poderes

## O que mudou

São 21 sons, listados em `trocas.py`. Dano, tempos e imagem não mudam.

- **Sem alteração:** `gelo-cresce`, o som da flecha, o trovão, os passos e a corrente da foice enquanto está no ar.
- **Inimigos e chefes:** não mudaram.
- **Teste:** `tests/sons.py` passa a acusar grãos soltos em golpe do jogador.

## Conferência

`python estudos/sons-golpes/gravar.py <antes> <depois>` mede os sons e monta `ouvir.html`, com antes e depois. Falta o ouvido do Léo.
