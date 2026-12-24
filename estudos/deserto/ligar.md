# Ligar o Templo no Deserto ao testar.html

**Situação:** ligado ao `testar.html` em 24/12/2026, em teste, com as portas atuais. Falta o ok do Léo e, depois, ligar as salas na base de mapa contínuo. O código está em `src/`.

## O que muda
- Botões "Templo no Deserto" e "Sekhet", este direto na luta, no menu do `testar.html`, marcado em teste.
- A saída da Geleira passa a levar ao Deserto, em vez de encerrar a partida.
- Tudo depende de `desNova`, que só vale no `testar.html`. No `index.html` o mapa não aparece.
- `testar.html` fica com 88 MB.
- `modelos-pedra.js` aceita braços de medidas diferentes, por causa da Múmia. Os outros bichos seguem iguais.
- `salas-pedra.js` aceita um piso próprio por sala (`R.piso`).

## Cuidados
- O chefe se chama `farao` no código. `sekhet` já é um chefe da campanha antiga.
- Na base contínua, `desPocosTick`, `desLancasTick` e o trono de Sekhet leem a posição dos jogadores na sala atual. As salas vizinhas precisam descontar o deslocamento.
- As alturas e as escadas de cada ligação estão na [ficha](../../docs/fichas/deserto.md).

## Testes
- `tests/deserto-luta.py`: as seis salas, com um e com quatro jogadores e som ligado.
- `tests/deserto-portas.py`: todas as passagens, a chave e a escada soterrada. Muda quando entrar a base contínua.
- `tests/dificuldade.py`: casos novos do Deserto.
- `tests/jornada.py`: partida inteira com um jogador, da Prisão até Sekhet, 28 salas sem erro.
- `tests/skarn.py`: a entrada direta do Skarn e a do Sekhet (`skarn.py 1 sekhet`) encerram a partida na saída.
- Também passaram, na página trocada: `geleira-portas.py`, `retomada.py`, `testar.py` e `menu.py`.
- `sons.py` passou na cópia, antes da troca.
- **Não rodei** `manetes.py` nem a `jornada.py` com quatro jogadores.
