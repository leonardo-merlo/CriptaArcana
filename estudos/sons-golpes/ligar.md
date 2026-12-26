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

## Inimigos e chefes

Decisão da coordenação em 25/12/2026, fácil de desfazer. Pode ser ligada junto ou depois, sempre após os passos 1 e 2 acima:

1. `python estudos/sons-golpes/trocas-inimigos.py .`
2. `git apply estudos/sons-golpes/teste-inimigos.patch`
3. `node build.mjs --testar`, depois `PAGINA=testar.html python tests/sons.py`

- **Mudou:** as pancadas do Corrompido, Executor, Carcereiro, Múmia, Escaravelho, Escorpião, Sekhet e Skarn. São 12 sons, mais a batida do Carcereiro na parede. Vexa e Escafandrista usam dois deles.
- **Ficou:** todos os avisos antes do golpe, os pingos de água, a couraça que se parte na troca de fase e as quedas na morte.
- **Floresta, ainda em cópia:** `syl-bate`, `syl-raizes`, `syl-pes` e `javali-bate` têm o mesmo resto. Não foram alterados.
- **Pendente:** teste no navegador, fichas dos inimigos e chefes e o ouvido do Léo.
