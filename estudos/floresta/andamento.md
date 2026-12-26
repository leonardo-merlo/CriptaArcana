# Floresta Antiga: andamento e ponto de retomada

**Situação em 25/12/2026: pacote fechado, à espera de ligar ao `testar.html` e do ok do Léo em movimento.** Comece pelo [ligar.md](ligar.md). O que vem abaixo é o histórico.

**Depois do teste do Léo, no mesmo dia:** ele achou a Floresta bem legal. Saíram todas as marcas no chão. A visão dos lados durante a luta e a câmera mais próxima vêm na base nova do mapa contínuo. O cenário em volta tem frente própria. Próximo passo: refazer a cópia quando a base nova chegar.

## Peças prontas
- **Ficha** do mapa e do Javali em `docs/fichas/floresta.md`.
- **Javali de Espinhos:** modelo, golpes, queda e sons. Arquivos em `novos/`, comparação em `comp-javali.jpg`. Visto em quadros parados do jogo, ainda não em movimento.
- **Cogumelo Velho** e **Vagalume Lanterna:** modelo, golpes, queda, sons e ficha. Comparações em `comp-cogumelo.jpg` e `comp-vagalume.jpg`.
- **Ent Adormecido:** modelo, sono, golpes, queda, sons e ficha. Comparação em `comp-ent.jpg`.
- **Sylvara:** modelo, sono, seis golpes, segunda fase, queda, sons e ficha. Comparação em `comp-sylvara.jpg`. Tipo `driade` no código. Falta a parede de raiz viva (`flrErgue`) e o toco que quebra, que são da sala.
- **Peças de cenário:** 47 peças em `cenario/floresta.py` e `.glb`, 32.592 triângulos, conferidas em foto no Blender. 
- **Seis salas, raízes vivas, flor do sono, música e sons:** em `src/mapas/floresta-salas.js` e `floresta-musica.js`. Testadas em luta com um e quatro jogadores.
- **Mapa contínuo:** o Léo aprovou a base em 24/12. Lugar das salas, escadas, rampas, trilha escondida e mata em `src/mapas/floresta-caminhos.js`, sobre um retrato de `estudos/mapa-continuo` das 22h37 de 24/12 (`scratchpad/base-retrato`), depois atualizado para o commit `11daeaf`. Não há mais portas entre as salas.
- **Cópia de trabalho atual:** `scratchpad/cont`, feita do commit `7327a9e` com a base aplicada por `aplica-base.mjs` e a Floresta ligada por `liga3.py`. A pasta `jogo` ficou para trás.
- `tests/sons.py` passou com as cinco criaturas (540 receitas).
- O dano de cada golpe das cinco criaturas foi conferido no jogo, no Normal.

Os arquivos novos ficam em `novos/`, com os mesmos caminhos do jogo. As ligações nos arquivos que já existem só vivem na cópia de trabalho até o `ligacoes.patch`.

Os números e golpes abaixo são **propostas**: nada foi testado nem visto pelo Léo. A ficha oficial é `docs/fichas/floresta.md`.

## O que foi lido
Direção, padrão de produção, guia e receita de Blender, pedido v7, seção da Floresta nas referências, as dez imagens, ficha e código do Deserto (salas, música, Sekhet, Escaravelho), scripts de Blender do Deserto. Falta ler: `modelos-pedra.js`, `escorpiao`, `mumia`, `geleira-lobo.js` (quadrúpede, base para o Javali), o módulo com `giganteAcao` e `esgAcao`, e `criaturas/escultura.py`, que não é o mesmo arquivo de `assets/modelos-low-poly/escultura.py`.

## Cópia de trabalho
Feita com `git archive HEAD` no commit `baf5fdb`, em `C:/Users/User/AppData/Local/Temp/claude/s/177669125512/scratchpad/jogo`. Pode ser apagada pelo sistema: se sumir, refazer. Gerar a página com `node build.mjs --testar` dentro dela.

## Diferença importante em relação ao Deserto
O Deserto reaproveita `ESG_CAMINHOS` e o minimapa `SAL_PONTOS`: 0-1, 1-2, 2-3, 2-4, 3-5, 4-5. **A Floresta divide na sala 1 e junta na sala 4**, então precisa de caminhos, minimapa e regra de chave próprios. Os testes `jornada.py` e o robô usam `salDestinos` e também precisam de um caso novo.

| Nº | Sala | Liga com | Altura proposta |
|---|---|---|---|
| 0 | Boca da Gruta | 1 ao norte, por rampa de terra | 0 |
| 1 | Bosque dos Javalis | 0 ao sul, 2 a oeste, 3 a leste | 1,8 |
| 2 | Charco dos Cogumelos, com a chave | 1 a leste, 4 ao norte. Segredo no canto de cima à direita | 0,6 |
| 3 | Santuário Musgoso, com o baú | 1 a oeste, 4 ao norte. Segredo no canto de cima à esquerda | 4,2 |
| 4 | Clareira do Druida, descanso sem luta | 2 a oeste, 3 a leste, 5 ao norte | 6,6 |
| 5 | Coração de Sylvara, chefe | 4 ao sul, saída ao norte à direita do oco | 9 |

- A chave abre a passagem da Clareira para o Coração.
- O segredo é o tronco oco entre o Charco e o Santuário.
- As alturas seguem a ordem da planta. Conferir com a base do mapa contínuo, que ainda espera o ok do Léo.

## Cuidados tirados das imagens
- Sylvara: lado direito dela vivo, esquerdo morto. Escurecer a casca morta para não ficar roxa. Dorme de olhos fechados antes da luta, mesmo que a imagem a mostre acordada.
- Javali: veia dos dois lados. Presa direita dele bem maior.
- Cogumelo: mordida do chapéu do lado esquerdo dele.
- Vagalume: aros da lanterna como casca do inseto, sem metal nem rebites.
- Ent: três tufos de folhas, braço longo no lado esquerdo dele, ninho no alto. Precisa da pose de olhos fechados.
- Coração: afastar o toco de trás à direita, que tapa a escada de saída. Na segunda fase o toco da frente à esquerda se parte.
- Santuário: abrir o muro diante do tronco oco e conferir se o altar deixa espaço para lutar.

## Golpes propostos
Avisos antes do ritmo da dificuldade. Chefe e elite nunca abaixo de 0,55 s depois do ritmo.

| Quem | Golpes | Como responder |
|---|---|---|
| Javali | Investida em linha reta. Se bater em toco, raiz ou parede, fica tonto. Cabeçada curta de perto | Sair da linha e fazê-lo bater |
| Cogumelo Velho | Cai sentado e solta um anel baixo de esporos. Tapa lento com o braço | Sair do anel antes da queda |
| Vagalume | Vira a lanterna e atira três bolas em leque. Foge de quem chega perto | Passar entre as bolas |
| Ent | Parado como árvore até alguém chegar ou bater. Varrida em meia-lua, pisão de perto | Entrar pelo lado do braço curto |
| Sylvara | Fileira de raízes em linha, varrida de braço, raízes sob os pés, giro para quem fica nas costas. Na fase 2, levanta raízes vivas | Usar os tocos e contornar as raízes |

- **Raiz viva:** a terra racha e treme, a parede sobe, dura alguns segundos e desce. Nunca pode prender um jogador nem fechar a sala.
- **Flor do sono:** abre e brilha antes de soltar o pólen. Adormece jogadores e inimigos por pouco tempo, acorda com dano e dá um tempo de proteção depois.

## Próximos passos, em ordem
1. Ler o que falta da lista acima e criar `docs/fichas/floresta.md`.
2. Blender: Javali, Cogumelo, Vagalume, Ent, Sylvara e `cenario/floresta`. Comparar cada um com a imagem e com a aventureira.
3. Código em arquivos `floresta-*.js`: salas, caminhos próprios, raiz viva, flor do sono, inimigos, chefe, música e sons.
4. Paisagem com luz pintada nos vértices, como `desPaisagem`, e medição com quatro jogadores.
5. `tests/sons.py`, testes de luta e de portas, dificuldade comparada ao Deserto e a bateria completa no fim.
6. Pacote nesta pasta, com `ligacoes.patch` e `ligar.md`. Não ligar no testar.html antes do aviso da conversa principal.
