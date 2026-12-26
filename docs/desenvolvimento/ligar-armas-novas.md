# Personagens e armas da expedição

Toran, Lira, Kael, o Martelo Rúnico e o Arco Lunar estão ligados ao jogo desde 23/12/2026. Este guia mostra onde cada parte fica e como acrescentar outra.

| Arquivo | Conteúdo |
|---|---|
| `src/personagens/elenco-pedra.js` | Corpo e traços de Toran, Lira e Kael |
| `src/personagens/armas-novas.js` | Modelos, poses e vida do Martelo e do Arco |
| `src/combate/poderes-martelo.js` | Combo e poderes 20 a 24 |
| `src/combate/poderes-arco.js` | Combo e poderes 25 a 29 |
| `src/itens/arsenal-novo.js` | Registro, nomes, recargas e controle dos golpes |
| `src/core/audio-armas-novas.js` | Sons próprios |
| `assets/icones/poder-20..29.webp` | Desenhos dos poderes no menu e no canto esquerdo, gerados por `tools/pinta-poderes.py` |
| `tests/armas-novas.py` | Teste do conteúdo |

## Acrescentar um personagem

1. Inclua o corpo e uma linha em `TRACOS`, em `elenco-pedra.js`. O menu lista o personagem sozinho.
2. O aventureiro original não fica em `TRACOS`. O menu o lista à parte.
3. `pedraElenco.aplica(p)` pode ser chamado a cada troca. Ele desfaz o traço anterior.

## Acrescentar uma arma

1. Acrescente o tipo a `pedraTypes`, o registro em `ARSENAL` e cinco poderes. O número do primeiro vem de `pedraPrimeiro(i)`, em `arsenal-pedra.js`, que pula 15 a 19 porque são os lendários.
2. Aumente as posições de recarga em `pedraEstado`, em `grupo-pedra.js`, e a quantidade de desenhos em `build.mjs`.
3. Qualquer personagem usa qualquer arma. Confira a pose nos quatro corpos.
