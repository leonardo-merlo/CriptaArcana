# Toran e Martelo, versão 2

Situação em 23/12/2026: prontos e testados numa cópia do jogo. **Esperam o ok do Léo em movimento.** A versão 1 continua guardada em `estudos/toran` e `estudos/armas-blender`.

- Vídeo com as duas versões lado a lado: [v1-v2-em-movimento.mp4](v1-v2-em-movimento.mp4). Nas cenas do Toran, o martelo da esquerda é o que está no jogo hoje. As versões 1 e 2 do martelo aparecem no fim, com a Aventureira.
- Comparação com as imagens: [comparacao-v1-v2.jpg](comparacao-v1-v2.jpg)

## O que mudou

| Peça | Versão 1 | Versão 2 |
|---|---|---|
| Ombreiras | Uma cúpula lisa | Duas placas angulares em degrau, com borda dourada |
| Gola de pelo | Espinhos soltos | Tufos largos que se cobrem |
| Saia do Toran | A ponta de trás furava a capa parada | Placa curta, colada ao corpo |
| Arco parado, no Toran | A haste atravessava a ombreira | Fica à frente do corpo |
| Cabo do martelo | Fino | Mais grosso, com o fecho e a ponta maiores |
| Runas do martelo | Apagadas com ele parado | Acesas também com ele parado |

## O que ainda difere da imagem

- Toran: cabeça maior, mesma altura de ombro dos outros heróis, barra da capa sem recortes em degrau, cores mais quentes por causa da luz da prisão. Os tufos da gola são mais regulares que os da imagem.
- Martelo: cabeça um pouco mais estreita e pedra rosada pela luz.

O Toran tem 18.514 triângulos. Nenhuma medição de desempenho foi refeita na versão 2, que tem quase o mesmo tamanho da versão 1.

## Como ligar, depois do ok

1. Ligue antes `estudos/armas-aprovadas`.
2. Copie `novos/` para a raiz. O `armas.glb` daqui troca o anterior e inclui o martelo.
3. Rode `git apply estudos/toran-e-martelo-v2/ligacoes.patch` e `node build.mjs`.
4. Rode `armas-novas.py`, `grupo.py` e `combate-v2.py`.

Numa cópia do commit `95f8f77` com as armas aprovadas já ligadas, os três testes passaram com este patch.

Use só este patch. Os de `estudos/toran` e `estudos/armas-blender` são da versão 1.
