# Ligar o acampamento ao jogo

Pacote contra o commit `7327a9e`. Também foi aplicado sem conflito, em uma cópia, sobre o `64f03c8`, e a checagem do git diz que entra também no `217e5c1`. **Não ligar antes do ok do Léo.**

## Passos
1. Copiar os dois modelos:
   - `novos/assets/modelos-low-poly/ferreira.glb` e `ferreira.py` para `assets/modelos-low-poly/`
   - `novos/assets/modelos-low-poly/cenario/acampamento.glb` e `acampamento.py` para `assets/modelos-low-poly/cenario/`
2. `git apply estudos/acampamento/acampamento.patch`
3. `node build.mjs` e `node build.mjs --testar`

Se o jogo tiver mudado e o patch não entrar, `ligacoes.mjs` mostra cada troca com o trecho antigo e o novo. `BASE=<commit> node estudos/acampamento/montar.mjs` diz qual trecho não foi encontrado.

## Como abrir
Depois de aplicado, nada muda sem pedir: só abre com `testar.html?sala&expedicao&acampamento`. Isso mantém os testes de hoje valendo. O index.html não recebe os modelos.

Para o acampamento virar a entrada do testar.html, tirar `&&acaPede('acampamento')` da linha `acaNova` em `src/config/acampamento.js`. Junto com isso:
- Os testes que começam na primeira sala da Prisão (`jornada.py`, `retomada.py`, `cartas.py`, `grupo.py`, `menu.py`) passam a começar no acampamento e precisam ser adaptados.
- O menu inicial precisa mandar "Prisão" para o acampamento.
- `&prova` dá 300 de ouro e os botões que simulam vitória. Não usar no jogo.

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

Testes antigos na página montada, com o acampamento desligado, em 25/12/2026:
- Passaram: jornada, cartas, grupo, menu, sons, retomada, geleira-portas e deserto-portas.
- `retomada.py` estourou os 90 segundos de espera duas vezes com o computador cheio, uma delas com o notebook suspenso. Depois passou duas vezes seguidas. A página ficou 8 MB maior e demorou de 23 a 26 segundos para recarregar, contra 18 a 19 da original, na mesma hora.
- `esgotos-portas.py` falha no mesmo ponto no testar.html original, `(0, 1, 'fechada')`. Não vem do acampamento.

## Documentos do projeto a mudar na hora de ligar
- `docs/fichas/README.md`: ligar para a ficha do acampamento e da ferreira, a partir de [ficha.md](ficha.md).
- `docs/direcao-do-jogo.md`: etapa 4, acampamento em teste.
- `PLANO.md`: andamento e próxima revisão.
