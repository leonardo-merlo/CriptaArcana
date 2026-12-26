# Ligar Arco, Lança e Foice

Em 23/12/2026 o Léo aprovou as três: "se você aprovaria as 3, eu confio em você. Pode seguir." **Ele não viu o vídeo.** A aprovação seguiu a recomendação do coordenador, então vale mostrar as três quando ele jogar. O martelo e o Toran ficam de fora, porque ainda esperam o ok.

Este pacote substitui os passos de `estudos/alvorada` e de `estudos/armas-blender` para estas três armas. Não aplique os patches daquelas pastas junto.

## Como ligar

1. Copie o conteúdo de `novos/` para a raiz do projeto. Todos os arquivos são novos.
2. Rode `git apply estudos/armas-aprovadas/ligacoes.patch`.
3. Rode `node build.mjs`.
4. Rode `python tests/armas-novas.py`, `grupo.py`, `combate-v2.py`, `expedicao.py` e `retomada.py`.

## O que muda no jogo

- Lança e Foice entram no arsenal, com combo, dez poderes, sons e ícones.
- Arco, Lança e Foice usam as formas do Blender, em `armas.glb`, com 7.530 triângulos no total.
- O Martelo continua com a forma atual. O jogo usa a forma antiga de toda peça que não estiver em `armas.glb`.
- O tiro comum do Arco continua só com o som da flecha, como o Léo aprovou.

## Conferido

Numa cópia limpa do commit `95f8f77`: aplica, monta, e passam os cinco testes acima. O patch também aplica sobre as mudanças ainda sem commit da pasta principal, mas os testes não rodaram com elas.

Não rodei `salas`, `semente`, `equilibrio`, `menu`, `laboratorio` e `masmorra`. O `equilibrio.py` muda neste patch, porque agora há sete armas.
