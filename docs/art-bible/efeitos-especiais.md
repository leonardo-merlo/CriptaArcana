# Efeitos, poderes e som

[Guia](README.md) · [Conceitos dos quinze poderes](../referencias/combate-v2.html) · [Estado real](../pedra-negra/combate-v2.html)

## Gramática de efeitos

Definir primeiro quem lançou, onde atingirá, quando começa e quando acaba o dano. O desenho precisa sobreviver sem áudio. Uma ameaça usa borda âmbar ou laranja e direção reconhecível. O ataque do aventureiro usa sua família e o inimigo conserva uma marca de perigo mesmo compartilhando o elemento. Testar em escala de cinza.

| Elemento | Núcleo e borda | Movimento e fim |
|---|---|---|
| Fogo | Branco quente, amarelo e brasa | Sobe em línguas, quebra em fagulhas, sobra fumaça |
| Gelo | Ciano, facetas quase brancas | Cresce da base, fratura nas juntas e perde brilho |
| Eletricidade | Branco com halo azul | Descarga rápida ramificada com contato bem localizado |
| Sombra | Centro violeta escuro, recorte lilás | Dissolve de fora para dentro, deixa silhueta distinta |
| Arcano | Safira e glifos claros | Órbita, carga concentrada e apagamento do foco |
| Sagrado | Marfim e ouro | Feixe ou escudo com contorno definido, dispersão radial |
| Carmesim | Vermelho rubi com ponta clara | Cortes direcionais curtos, fragmentos que perdem velocidade |
| Natureza | Esmeralda, verde claro | Crescimento orgânico, ramificações, folhas em desaceleração |
| Gravidade | Centro quase preto e espiral violeta | Atração para núcleo único, contração e ponto de luz |

### Cinco tempos de produção

1. Antecipação. Gesto, som de carga e pista de direção. Definir o último instante de cancelamento.
2. Formação. Organizar formas grandes antes de faíscas. Mostrar fonte e vínculo com o corpo.
3. Percurso. Fazer o rastro acompanhar velocidade, curvatura e duração da ação. Nada estacionário em coordenadas antigas quando deveria acompanhar a mão.
4. Contato. Usar a mesma posição da colisão. Confirmar impacto com luz breve, reação do alvo, som e resíduo local. Distinguir acerto, erro e defesa.
5. Dissipação. Reduzir emissão, densidade e tamanho. Dispersar fumaça. Encerrar sons, marcadores e objetos em cancelamento, morte ou mudança de sala.

## Primeiro caso de produção · Tempestade Arcana

Conceito aprovado na primeira linha de [poderes do grimório](../referencias/poderes-grimorio-v2.png). A [captura atual](../pedra-negra/v2-10.jpg) documenta o problema. Em src/combate/poderes-pedra.js, localizar id 10 em pedraMagic. A implementação atual repete nove volumes rock. Manter a área, as quatro descargas, a duração e o custo enquanto se avalia apenas arte.

- **Forma**. Compor base larga um pouco achatada, miolo denso, topo irregular e fiapos que se desfazem. Evitar contornos idênticos e orlas duras. Ver o conjunto no mesmo ângulo da câmera antes de investir no detalhe.
- **Material**. Criar ruído suave em duas escalas com deslocamentos lentos e independentes. Usar máscara para apagar as bordas e variar a densidade. Testar primeiro algumas camadas orientadas para a câmera ou malha com transparência controlada. Evitar fundo retangular, interseção cortada no chão e repetição visível. Reservar a região clara para dentro da nuvem.
- **Descargas**. Aumentar luz interna logo antes de cada pulso. Fixar cada final no alvo real atingido. Tronco branco fino, halo azul mais largo e ramos progressivamente menores. Variar o traçado sem mover a colisão. Uma descarga sem alvo pode iluminar o interior sem anunciar acerto falso.
- **Chão e som**. Reflexo curto sobre pedra, faísca no ponto atingido, chuva esparsa na saída. Som de carga grave e estalo curto sincronizado. Controlar volume em vários alvos simultâneos. Respeitar M e a permissão de áudio do navegador.
- **Teste**. Observar contra dois alvos, com arqueiro mirando sob a nuvem, sem alvo e com outro poder no mesmo lugar. Congelar antes, no pico e depois. Verificar se o jogador distingue cabeça, pés e faixa de perigo. Rodar dez vezes e trocar sala durante a formação. Medir a mesma composição antes e depois.
- **Escala leve**. Primeiro reduzir partículas, camadas secundárias, subdivisões e luzes. Preservar duração, marcas, alvo, quantidade de impactos e alcance.

## Componentes existentes e próximos

Em efeitos-pedra.js, aproveitar pedraFx para o ciclo, arcRibbon para arcos, pedraGlow para brilho e burstStone para impacto. Em efeitos.js existem telegraph, teleLine, ringFx e bolt. Conferir se a forma comunica o poder antes de reaproveitar uma função. Usar tempo de simulação, geometria compartilhada em G, materiais compartilhados em BM quando imutáveis e descarte de materiais temporários privados. Texturas, buffers, áudio e temporizadores novos precisam de dono explícito. Evitar um emissor ou luz por fragmento.

O leão e o dragão precisam de anatomia, mandíbula, perfil e gesto próprios. Para levar ao padrão do elenco, criar volumes-base no Blender, preparar articulações e acrescentar energia no Three.js. Testar cabeça em três quartos e cauda em percurso lateral. Para sombras, verificar punhos e silhueta sem estourar o branco. Para gelo, testar se o alvo continua aparente. Para singularidade, conferir se a espiral converge onde o puxão termina.
