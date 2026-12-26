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
- **Testado em cópia:** `sons.py` e `avisos.py`. Antes e depois em `ouvir-inimigos.html`.
- **Pendente:** fichas dos inimigos e chefes e o ouvido do Léo.

## Foice e Floresta

Depois de tudo acima, nesta ordem:

1. `python estudos/sons-golpes/trocas-foice.py .`
2. `python estudos/sons-golpes/trocas-floresta.py estudos/floresta/novos`, ou `.` se a Floresta já estiver em `src`
3. `git apply estudos/sons-golpes/teste-foice-floresta.patch`
4. Montar e rodar o `tests/sons.py`, como acima

- **Foice:** no arremesso e no giro, a corrente soltava de 4 a 15 tinidos ao acaso, e eles seguiam depois do acerto de perto. Agora é um tinido só, como no puxão.
- **Carcereiro:** usa `corrente-gira` como aviso de golpe. Por isso a foice passou a ter o próprio `foice-gira`, e o aviso ficou igual.
- **Floresta:** mudam `syl-bate`, `syl-raizes`, `syl-pes`, `javali-bate` e `ent-varre`. Os avisos e as quedas na morte ficam.
- **Testado em cópia:** golpe comum e cinco poderes da foice, com dano e sons certos. Os sons da Floresta foram gravados e medidos, sem uma luta no mapa.
- **Pendente:** o ouvido do Léo.

## Prova do chiado

`python estudos/sons-golpes/eco.py <pasta do jogo>` monta `eco.html`, com o eco de hoje, um mais escuro e sem eco. É só prova: não vai para o jogo sem o ok do Léo. Falta abrir no navegador.
