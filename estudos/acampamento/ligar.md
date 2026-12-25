# Ligar o acampamento ao jogo

Pacote contra o commit `515561e`. **Só entra no testar.html, em teste, e só quando o coordenador avisar.** A ferreira fica sempre no acampamento, por decisão do Léo em 25/12/2026.

## Passos
1. Copiar os dois modelos:
   - `novos/assets/modelos-low-poly/ferreira.glb` e `ferreira.py` para `assets/modelos-low-poly/`
   - `novos/assets/modelos-low-poly/cenario/acampamento.glb` e `acampamento.py` para `assets/modelos-low-poly/cenario/`
2. `git apply estudos/acampamento/acampamento.patch`
3. `node build.mjs` e `node build.mjs --testar`

Se o jogo tiver mudado e o patch não entrar, `ligacoes.mjs` mostra cada troca com o trecho antigo e o novo. `BASE=<commit> node estudos/acampamento/montar.mjs` diz qual trecho não foi encontrado.

## Como abrir
O acampamento é o primeiro botão do menu do testar.html e abre `?sala&expedicao&acampamento`. Sem esse nome no endereço nada muda: as entradas diretas de cada mapa e os testes delas continuam iguais. O index.html não recebe os modelos nem o botão.

- A partida do acampamento fica na chave `cripta-arcana-expedicao-teste-acampamento`. A jornada, com níveis, cartas, loja e prêmios, é a mesma do testar.html.
- `&prova` dá 300 de ouro e os botões que simulam vitória. Não usar no jogo.
- `tests/retomada.py` muda junto, porque procurava os botões do menu pela ordem.

## Onde encosta em outras frentes
- **Mapa contínuo:** o acampamento é uma região de uma sala, plana, com saída ao norte. As saídas dos chefes chamam `acaVolta(mapa)`, em `pedraDestinos`. No mapa contínuo, chamar a mesma função no fim do chefe.
- **Floresta e Lava:** quando a região existir em `PEDRA_REGIOES`, a mesa abre o mapa sozinha. Conferir o número da sala do chefe (`fim`), escrever o `conto` e ligar o efeito do prêmio.
- **Cartas:** os bônus de recarga multiplicam com a carta "cedo". O limite somado ainda não foi medido.
- **Partida guardada:** a mesma chave e o mesmo formato. A jornada ganha `loja` e `voltas`. Partida antiga continua abrindo.

## Conferir
```
PASTA=<pasta> node estudos/acampamento/montar.mjs
PASTA=<pasta> PYTHONUTF8=1 python estudos/acampamento/conferir.py fluxo
```
Partes: `fluxo`, `partida`, `grupo`, `fotos`, `prisao` e `peso`.

Em 25/12/2026, na página montada sobre o `515561e`, passaram as cinco partes acima fora `peso`, e também jornada, cartas, grupo, menu, sons, retomada, testar, esgotos-portas, geleira-portas e deserto-portas. O peso não foi medido de novo nesta base.

## Documentos do projeto a mudar na hora de ligar
- `docs/fichas/README.md`: ligar para a ficha do acampamento e da ferreira, a partir de [ficha.md](ficha.md).
- `docs/direcao-do-jogo.md`: etapa 4, acampamento em teste.
- `PLANO.md`: andamento e próxima revisão.
