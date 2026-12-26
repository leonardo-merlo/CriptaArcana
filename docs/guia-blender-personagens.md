# Guia comum de Blender para os personagens

Vale para as duas frentes: personagens (Toran, Lira, Kael, Grum, Nix e Brasa) e Esgotos (Vexa, rato, afogado e escafandrista). Complementa o [padrão de produção](padrao-de-producao.md), que manda nas etapas. As medidas foram lidas nos modelos e no código em 23/12/2026. O que estiver marcado como **proposta** ainda não existe no jogo.

## Escala e eixos

- 1 unidade é 1 metro. O chão é y = 0 no jogo. No Blender, altura é Z e a frente do personagem olha para -Y. `formas.py` já faz essa conversão. Escultura feita à mão precisa sair no mesmo sentido.
- **+x é o lado ESQUERDO do personagem**, que aparece à direita na imagem de frente. -x é o lado direito dele. No jogo, os heróis seguram a arma em +x, ou seja, na mão esquerda. Conferido em 23/12/2026 com uma imagem de frente da aventureira e do guarda gerada no Blender. Na tabela de imagens, "direito" e "esquerdo" são sempre os lados do próprio personagem.
- Escala e rotação aplicadas antes de exportar. Altura medida até o topo do crânio, sem chifre, chapéu ou penas.

| Régua | Altura | Triângulos |
|---|---|---|
| Aventureira | 1,96 | 3.088, com a espada de viagem |
| Arqueiro | 1,98 até o capuz | 1.736 |
| Guarda | 2,41 até o penacho | 2.784 |

**Proposta de limite de triângulos:** herói 8.000, rato 3.000, afogado e escafandrista 6.000, Vexa 12.000. Gastar primeiro em rosto e mãos. O piloto do Toran confirma ou corrige esses números com medição no jogo.

## Esqueleto dos heróis

São peças separadas, sem ossos do Blender. O nome do objeto e a origem dele são o contrato com a animação. Modelar só a perna de +x: o jogo espelha.

| Objeto | Origem (x, y, z do jogo) | Observação |
|---|---|---|
| `coat` | 0, 0, 0 | Tronco e saia. O corpo dobra em y = 0,8 |
| `head` | 0, 1,533, 0 | Pescoço. Cabelo, barba, elmo e chapéu presos à cabeça |
| `braid` | 0, 1,891, -0,209 | Peça que balança atrás da cabeça. Sempre existe, mesmo pequena |
| `scarf` | 0, 1,51, -0,172 | Capa ou pano que balança |
| `weaponArm` e `freeArm` | ±ombro, 1,426, 0 | `weaponArm` em +x e `freeArm` em -x |
| `swordElbow` e `freeElbow` | ±ombro, 1,088, 0 | Antebraço e mão. O punho fica em y = -0,33 |
| `leg` e `knee` | x, 0,52, 0 | Coxa e joelheira. O y é o meio entre o quadril e o tornozelo |
| `boot` | x, 0,115, 0 | Tornozelo |

- **Não mudar a altura de ombro e cotovelo.** As poses de todas as armas contam com 1,426 e 1,088. O que pode variar é a largura do ombro, e as mãos se ajustam a ela. Valores atuais: aventureira 0,302, Toran 0,375, Lira 0,285, Kael 0,295.
- `head`, `braid` e `scarf` podem mudar um pouco. O Toran atual usa a cabeça em 1,56.
- Personagem mais baixo ou mais alto: resolver primeiro com proporção de pernas, tronco e largura. Se não bastar, testar a escala do corpo inteiro com todas as armas antes de adotar.
- Mãos vazias, meio fechadas, prontas para segurar um cabo. Aljava, frascos e asas ficam no `coat` e não podem atravessar o braço em nenhum golpe.
- `travelBlade` vem da aventureira. Não refazer.

## Esqueleto dos bichos e mortos-vivos

Cada inimigo é uma malha única com ossos, montada no jogo por `pedraBoneco` (`src/inimigos/modelos-pedra.js`). As tabelas com os ossos dos quatro ficam em `esgotos-modelos.js`, da sala de teste dos Esgotos: `ESG_RATO`, `ESG_AFOGADO`, `ESG_ESCAFANDRO` e `ESG_VEXA`.

- No Blender, um objeto por osso, com o **mesmo nome e a mesma origem** da tabela. O carregador junta tudo em uma malha. Isso mantém os movimentos prontos.
- Se a imagem pedir outra proporção, mudar a tabela e o modelo juntos, e refazer as poses.
- Pano, pele ou cauda que dobra entre dois ossos precisa de peso nas duas pontas. Definir isso na montagem, como já faz o parâmetro `peso`.
- As tabelas estão antes da escala final: rato e afogado são multiplicados por 1,08 e o escafandrista por 1,2.

## Rosto e forma

- Cabeça nova em cada um. Não usar a função `rosto()` de `elenco-pedra.js` nem copiar a cabeça da aventureira.
- `formas.py` serve para armadura, fivelas e placas. Rosto, mãos, barba, pelo e músculos precisam de malha própria, com pálpebra, nariz, lábio e maçã do rosto em volume, sem olho ou boca apenas colados na superfície.
- Manter facetas grandes e chanfros que pegam luz. Não suavizar até virar massa lisa.

## Materiais

- Cor pintada nos vértices, em um único atributo chamado `Color`. Sem textura, sem imagem e sem material exportado.
- Usar a função `finish` de `formas.py`, ou a mesma conta dela, para sombra na base, luz no alto e brilho no metal. Metal só ganha brilho se a cor estiver na lista dessa função. Cor de metal nova entra na lista da cópia usada pelo gerador novo.
- No jogo, o corpo usa `prisonFinish` e a capa dos heróis usa um material de pano visto dos dois lados. A luz do jogo esquenta as cores: comparar com a imagem sempre no jogo, nunca só no Blender.
- **Proposta:** o que emite luz (runa do Toran, frascos do Kael, olhos da Vexa, vidro do escafandro) sai em objeto separado, com o nome da peça e o final `_luz`, por exemplo `coat_luz`. Mesma origem da peça. As duas frentes usam o mesmo nome para um só carregador atender todos.

## Exportação

- Blender 4.2.0, no caminho do [padrão](padrao-de-producao.md). Um script por personagem em `assets/modelos-low-poly`, com o GLB de mesmo nome ao lado: `toran.py` gera `toran.glb`. O script precisa refazer o modelo sozinho, do zero.
- Usar exatamente:

```python
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_suffix('.glb')),
    export_format='GLB',export_materials='NONE',export_active_vertex_color_when_no_material=True)
```

- Conferir no arquivo: nomes e origens, atributos `POSITION`, `NORMAL` e `COLOR_0`, nenhum material, pé em y = 0 e quantidade de triângulos.
- `formas.py` é usado pelos modelos aprovados. Não alterar. Função nova vai em outro arquivo, combinado entre as duas frentes.
- Para entrar no jogo, o modelo ainda precisa ser ligado em `build.mjs`. Só depois do ok do Léo em movimento.

## Imagens conferidas

| Personagem | Imagem | Serve? | Decisão onde as vistas discordam |
|---|---|---|---|
| Toran | [toran-v1.png](referencias/toran-v1.png) | Sim | Cicatriz na bochecha esquerda dele, como na frente e no perfil |
| Lira | [lira-v1.png](referencias/lira-v1.png) | Sim | Trança pelas costas, como na vista de trás. Ponta grande da lua, capa e aljava no lado direito dela |
| Kael | [kael-v1.png](referencias/kael-v1.png) | Sim | Pena no lado direito e frascos no quadril esquerdo dele. Copa do chapéu dobrada para trás, como no close |
| Vexa | [vexa-v1.png](referencias/vexa-v1.png) | Sim | Olho leitoso no lado esquerdo dela e vermelho no direito, como na frente, no close e na pose. O perfil mostra o contrário. Rasgo maior na orelha direita. Três chaves. Bigodes grossos e poucos, sem fios de baba, porque linhas finas piscam na câmera do jogo |
| Rato da Peste | [rato-da-peste-v1.png](referencias/rato-da-peste-v1.png) | Sim | Faixa na pata dianteira esquerda, como na frente, no perfil e nas costas. A pose mostra na direita. Pernas longas e corpo magro, sem engordar para caber no esqueleto antigo. Bigodes grossos e poucos |
| Afogado | [o-afogado-v1.png](referencias/o-afogado-v1.png) | Sim | As vistas concordam. Croque na mão direita (`maoA`, em -x), rede no ombro esquerdo e cracas no olho esquerdo. Rede com poucas cordas grossas e sem gotas penduradas, porque linhas finas piscam na câmera do jogo |
| Escafandrista | [o-escafandrista-v1.png](referencias/o-escafandrista-v1.png) | Sim | Mão direita atrás do lançador (`maoA`, em -x) e esquerda apoiando na frente. A vista de costas esconde o lançador, sem problema. Rosto pálido por trás da grade, com o vidro em `_luz`. Mangueira cortada presa atrás do capacete |
| Grum | [grum-v1.png](referencias/grum-v1.png) | Sim | Ombreira no ombro esquerdo (+x), que é o braço da arma: conferir se os espinhos atravessam a cabeça nos golpes por cima. Pintura no ombro direito. Argola só na orelha direita, como no texto do pedido. Os braços são mais compridos que os do esqueleto atual: ganhar o tamanho na grossura e nas mãos, sem mudar ombro e cotovelo |
| Nix | [nix-v1.png](referencias/nix-v1.png) | Sim | Chifre grande e olho grande no lado direito (-x). Olhos, boca e joia em `_luz`. A fumaça é efeito do jogo, não entra no modelo. Capa em `scarf`. Corpo escuro: conferir se aparece bem sobre o piso da prisão |
| Brasa | [brasa-v1.png](referencias/brasa-v1.png) | Sim | As vistas concordam. Argola na orelha direita (-x). Olhos, rachaduras de lava, cabelo e cavanhaque em `_luz`. As asas podem usar `scarf`. O rabo não tem peça própria no esqueleto: decidir na modelagem se fica fixo no `coat` ou ganha movimento no código. Asas e rabo não podem atravessar as armas nas costas e nos giros |

## Armas e mapas conferidos, pedido v2

Os pontos de encaixe da lança e da foice estão em `estudos/alvorada/ligar-alvorada.md`. Os do martelo e do arco estão em `src/personagens/armas-novas.js`.

| Peça | Imagem | Serve? | Observação para modelar |
|---|---|---|---|
| Martelo Rúnico | [martelo-runico-v2.png](referencias/martelo-runico-v2.png) | Sim | Manter a mão em y = 0, o cabo de -0,62 a 0,86 e o centro da cabeça em y = 0,93, porque golpes e efeitos usam esses pontos. A cabeça da imagem é cerca de uma vez e meia mais larga que a do jogo: conferir se atravessa o corpo na guarda e nos giros. Runas na ordem da vista grande: losango, forquilha e cruz |
| Arco Lunar | [arco-lunar-v2.png](referencias/arco-lunar-v2.png) | Sim | O ChatGPT refez a imagem às 18:27 no mesmo arquivo. Seguir a vista grande: arco simétrico e **duas** pedras, uma acima e outra abaixo do punho. A vista fina ainda mostra uma pedra no meio, ignorar. Punho em y = 0. A corda é desenhada pelo jogo entre y = 0,9 e -0,9, em z = -0,3: as pontas precisam terminar ali |
| Lança da Alvorada | [lanca-da-alvorada-v2.png](referencias/lanca-da-alvorada-v2.png) | Sim | A forma da ponta, do sol e dos anéis vem da vista grande. O comprimento vem do jogo: na vista grande o cabo recolhido saiu curto e grosso demais, e a proporção certa é a da mão da aventureira. Tubo dourado em três segmentos, que sai da extremidade de cima do cabo. Mão em y = 0, haste de -1,02 a 1 e base da lâmina em y = 1,12 |
| Foice de Corrente | [foice-de-corrente-v2.png](referencias/foice-de-corrente-v2.png) | Sim | Seguir as vistas de cima: argola embaixo do cabo, corrente grossa e gancho com ponta para a frente e farpas para trás. Nos quadros pequenos a corrente e a foice trocam de lugar, então os golpes seguem o que já está pronto no jogo. Mão em y = 0, cabo de -0,3 a 0,55, corrente saindo de y = -0,36 e gancho apontando para +y |
| Cisterna, maré baixa | [cisterna-mare-baixa-v2.png](referencias/cisterna-mare-baixa-v2.png) | Sim | Túnel ao fundo, quatro canais, centro livre, barco, canos e entrada com duas tochas. Tem duas quedas-d'água a mais, nas laterais: aproveitar se o desempenho permitir. Ignorar o escudo da aventureira |
| Cisterna, maré alta | [cisterna-mare-alta-v2.png](referencias/cisterna-mare-alta-v2.png) | Sim | Mesma sala e mesma câmera. Versão refeita pelo ChatGPT às 18:32 no mesmo arquivo. Sobram duas ilhas secas: uma grande no centro e uma nos barris. Na sala de teste a água cobre o piso inteiro, então as ilhas são regra nova. Fazer o centro um pouco mais alto já na maré baixa, sem criar degrau que prenda o jogador. O barco flutua e balança quando a água sobe |
| Outras cinco salas | [outras-salas-v2.png](referencias/outras-salas-v2.png) | Sim | Cada sala tem forma própria. A imagem serve para aparência e clima, e as portas seguem a planta, porque quase todas aparecem com uma entrada só. Cisterna Antiga: o tanque ocupa o centro, então a água precisa ser rasa ou ter passagem em volta até as três saídas. Galeria do Canal: as duas pontes precisam caber quatro jogadores. Ninho e Capela: deixar o meio livre |
| Planta dos Esgotos | [planta-dos-esgotos-v2.png](referencias/planta-dos-esgotos-v2.png) | Sim | Vale para a posição das salas, as ligações, a chave, o baú e a passagem secreta. A aparência vem das outras imagens, então ignorar bandeiras e círculos do chão. Versão refeita pelo ChatGPT às 18:35 no mesmo arquivo, agora com as duas pontes da Galeria e as mesmas ligações. **Diferença a resolver:** na planta se entra na Cisterna dos Afogados pelos dois lados, e na vista da sala a entrada é uma escada embaixo. Recomendação: juntar os dois caminhos antes da sala e entrar pela escada, com a saída pelo túnel ao fundo |
