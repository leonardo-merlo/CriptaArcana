# Ambientes e mapas

[Guia](README.md) · [Planta e propostas](../referencias/guia-v1.html) · [Salas](../referencias/salas-v1.png) · [Kit de pedra](../../assets/modelos-low-poly/pedra-negra.py)

## Arquitetura

A sala de controle ocupa 32 por 20 unidades, centrada na origem. A câmera vê mais piso que parede. Preservar passagem central, leitura nas bordas e silhueta do jogador perto da frente. Modelar um trecho modular e provar duas junções antes de multiplicá-lo. Trabalhar com medidas reais da grade em src/mapas/geracao.js e do kit existente. Registrar largura de porta, altura de parede, encaixe e centro de rotação. A variação de pedra nunca fecha uma rota.

| Ambiente | Diferenciar pela estrutura | Prova de percurso |
|---|---|---|
| Portaria | Portal monumental, dois estandartes e área de preparação | Identificar a saída desde o surgimento |
| Galeria | Ponte estreita, pilares, correntes suspensas e vão com profundidade | Testar esquiva lateral e inimigos nas bordas |
| Celas | Alas de grades e alavanca fora do corredor | Libertar e ignorar a ferreira em duas partidas |
| Ossário | Nichos altos, arcos funerários e sarcófagos | Ler lanterna do necromante e caminhos entre blocos |
| Forja | Boca da fornalha, chaminé, metal e canaletas | Ler aviso sobre grelha acesa e ramo da ferreira |
| Capela | Nicho vertical, estátua e fonte fria | Reconhecer descanso e estado usado |
| Mercado | Coberturas de tecido, balcão e mercadorias | Ver vendedor e passagem discreta ao Cofre |
| Cofre | Porta circular espessa, fechadura e piso falso | Reconhecer recompensa e caminho de volta |
| Tribunal | Degraus, pórtico, machado e pedestal da chave | Combater o Executor sem esconder o aviso |
| Arena | Selo largo, duas grades funcionais e escada norte | Reservar áreas seguras nas três fases e saída |

## Separação e validação

Na expedição v1/v2 a planta é fixa, as salas trocam por teclas e grande parte das peças é decorativa. O laboratório usa esses mesmos cenários. O controle de colisão mostra a grade existente e seus limites. Não declarar uma coluna sólida só porque aparece na cena. Antes de alterar topologia, portas ou fluxo da campanha, combinar escopo com Leo.

No mapa procedural, preservar entrada e saída, eixos cardeais e continuidade horizontal do piso por linha. Máscara de piso, colisão e minimapa têm de concordar. Separar descoberta de conclusão da luta. Patrulhas externas não podem reter a grade de outra arena. A semente precisa reproduzir caminhos, obstáculos e posições. Conferir passagem com o raio real de 0,55 do jogador. Testar corredores junto a cantos, portas abertas e fechadas, chave, mapas com desvio, saída e retomada. Rodar tests/masmorra.cjs após o build.

Para módulos de cenário, aproveitar peças do Blender, instanciar repetições e preservar a textura de desgaste. O objeto de interesse recebe contraste local. O cenário secundário deve ficar abaixo do brilho de um ataque. Testar o reconhecimento da sala sem HUD, depois caminhar pelos quatro extremos com a interface ligada.
