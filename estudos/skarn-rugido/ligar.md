# Ligar a voz do Skarn

Voz de tigre escolhida pelo Léo em 25/12/2026, "Tigre gigante". Não muda dano, tempos nem imagem.

## Como ligar

Sobre o 23c750e, depois das trocas de `estudos/sons-golpes/ligar.md`. A ordem entre as duas não importa.

1. `python estudos/skarn-rugido/ligar.py .`
2. `node build.mjs --testar`
3. `PAGINA=testar.html python tests/sons.py`, `tests/avisos.py` e `tests/skarn.py`
4. Copiar para o padrão de produção a exceção à regra "sem gravação". A origem e a licença já estão na ficha da Geleira

O script para sem gravar nada se algum trecho mudou. Ele leva 12 arquivos MP3 para `assets/sons` e `audio-gravacoes.js` para `src/core`. O HTML cresce 420 KB. As gravações vão dentro dele, sem pedido de rede.

## O que mudou

| Momento | Som | Antes |
|---|---|---|
| Chegada e troca de fase | `skarn-desperta`, 2 variantes | sintetizado |
| Chuva de gelo | `skarn-rugido`, 2 variantes | sintetizado |
| Emergir e esmagar | `skarn-brada`, 3 variantes | sintetizado |
| Aviso da garra e da mordida | `skarn-rosna`, 3 variantes | sintetizado |
| Queda | `skarn-agonia` | sintetizado |
| Sopro | garganta de `skarn-sopro` | sintetizada, o vento ficou |

- **Avisos:** `skarn-rosna` toca no mesmo instante de antes, fica forte em até 0,20 s e termina perto do contato. `skarn-puxa` e `skarn-trinca` não mudaram.
- **O Léo ouviu:** só a primeira variante de `desperta`, `brada` e `agonia`. As outras saem da mesma gravação, com o mesmo tratamento.
- **Eco:** ficou como no som que ele aprovou. Por cálculo, com e sem eco o agudo acima de 2 kHz quase não muda.

## Pendente

- Repetir `sons.py` e `skarn.py` no arquivo final da campanha. Na cópia passaram em 25/12/2026, com `avisos.py`, `prova-voz.py` e `prova-avisos.py`, por `file:///`.
- Ouvido do Léo na luta: volume, avisos e se algum trecho lembra ronco.
