# Como ligar o acabamento do Skarn no testar.html

A tela preta de 25/12 não se repetiu em quase 300 aberturas, mas a causa não foi provada. Leia essa parte no `README.md` antes de ligar.

1. Conferir, sem gravar nada: `node estudos/skarn-prova/ligar.mjs`. Se algum trecho do jogo mudou, ele diz qual e para.
2. Ligar: `node estudos/skarn-prova/ligar.mjs --aplicar`.
3. Montar só a página de teste: `node build.mjs --testar`. O `index.html` fica para depois do ok do Léo.
4. Conferir: `PYTHONUTF8=1`, `tests/skarn.py`, `tests/sons.py` com `PAGINA=testar.html` e as aberturas: `python estudos/skarn-prova/aberturas.py testar.html ligado 70`.
5. Atualizar `docs/fichas/geleira.md`, `docs/fichas/chefes.md` e `PLANO.md`.

Para ensaiar em outra cópia do projeto: `--em=<pasta>`. Ensaiado em 26/12/2026: a página montada saiu igual à da prova, menos o nome da partida guardada e um som que mudou no jogo depois.

## O que entra

| Onde | O quê |
|---|---|
| `src/core/acabamento-base.js` (novo) | Cor por mapa, relevo, partículas, espera dos materiais, recarga se a parte 3D cair na abertura |
| `src/mapas/acabamento-skarn.js` (novo) | Entrada, bandeiras, névoa, momentos fortes da luta e o som `skarn-gelo` |
| `loop.js`, `leve.js`, `esgotos-quadrupede.js`, `geleira-skarn.js`, `geleira-salas.js` | Ligações de uma linha |
| `build.mjs`, `assets/texturas` | Duas texturas, cerca de 0,6 MB |
| `assets/modelos-low-poly/criaturas/skarn.glb` | O mesmo modelo, com relevo e sombra dos cantos. O anterior fica no git |

- O rugido do tigre continua: a entrada usa o som `skarn-desperta`. Para trocar, `ACB_RUGIDO` em `acabamento-skarn.js`.
- Para desligar um item: valor inicial em `ACB`, ou `?sem=nevoa,pano` e `?antes` no endereço.
- Vida, dano, tempo dos golpes e dificuldade não mudam. Os outros mapas ficam com a cor de hoje.
- Para desfazer: voltar esses arquivos pelo git e apagar os dois novos.
