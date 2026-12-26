# Arena de treino: como ligar

**Situação:** em cópia, em 25/12/2026. Monta sobre o commit `23c750e` e sobre a base da campanha, a que já tem a Floresta. Passou nas quatro partes do teste em 26/12/2026. Falta o ok do Léo. Regras e números na [ficha](../../docs/fichas/arena.md).

## Ligar
1. Copiar `arena.js` para `src/mapas/arena.js`.
2. Em `src/ordem.json`, pôr `mapas/arena.js` logo depois de `combate/acampamento-efeitos.js`. A posição importa: a arena embrulha funções que as cartas e o acampamento já embrulharam.
3. Aplicar as quatro trocas de `ligacoes.mjs`: três em `src/mapas/acampamento.js` e uma em `src/interface/hud-pedra.js`.

Os três passos juntos, em uma cópia: `FONTE=<pasta com src e build.mjs> node estudos/arena/montar.mjs`. Ele só lê a pasta e grava `estudos/arena/arena.html`.

**Quem já ligou o commit `7f23b21`:** só `arena.js` mudou. As trocas e a ordem são as mesmas.

## Desligar
`ligada:false` na primeira linha de `ARENA`. A porta some e o acampamento volta a ser o de antes.

## Onde encosta
- Porta no acampamento em x 8,2 z -6,2, com `dest:-2`. A escada continua `dest:-1`.
- `X.arena` só existe dentro da arena. O dano entre jogadores só vale com ela em `fase==='luta'`.
- `pedraEnter` desliga a arena em toda troca de lugar que não seja a dela, inclusive escolher um mapa.
- Dentro da arena a partida não é gravada. Fechar a página volta ao acampamento.

## Testar
`PYTHONUTF8=1 python estudos/arena/conferir.py regras`, e também `armas`, `grupo` e `desligada`. Uma pasta no fim do comando recebe as fotos.
