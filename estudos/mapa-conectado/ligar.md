# Corredores entre as salas

Situação em 24/12/2026: pronto em uma cópia, fora das páginas do jogo. **Espera o ok do Léo em movimento.**

Patch sobre o commit `fb13794`. Da raiz: `git apply --3way estudos/mapa-conectado/corredores.patch`, depois `node build.mjs --testar`.

- Só aparece no `testar.html`, na prisão e nos Esgotos. A Geleira e a passagem entre regiões continuam com a tela escura.
- `&corredores=nao` no endereço volta à troca antiga. Se um corredor falhar, o jogo volta sozinho a ela.
- Conferido: 299 travessias em 15 plantas, manetes, retomada e partidas inteiras pelos três mapas com 1, 2, 3 e 4 jogadores.
- Falta: ver os encontros de sala com calma nas 15 plantas e o ok do Léo.
