# Personagens e inimigos

[Guia](README.md) · [Elenco](../referencias/elenco-v1.png) · [Propostas de inimigos](../referencias/inimigos-v1.png) · [Formas compartilhadas](../../assets/modelos-low-poly/formas.py)

## Construir a família

O aventureiro é a régua humana. O guarda ocupa mais largura pelos ombros e pelo escudo. O arqueiro tem tronco mais estreito, arco separado e penas altas. Colocar o novo ator ao lado destes três na mesma escala. Medir do piso ao topo do crânio, depois ao topo do acessório. Comparar largura de ombros, cabeça e passada. Evitar aumentar a cabeça para compensar uma pose ilegível.

1. Copiar para um novo arquivo o padrão de geração do ator mais próximo. Preservar importação de formas.py, inicialização em cena vazia e saída ao lado do script. Nunca rodar o script na sessão aberta de trabalho do artista.
2. Bloquear bacia, tronco, cabeça e pés. No aventureiro, a cintura parte de aproximadamente 0,83 e os ombros de 1,44 unidades no script. No arqueiro a base do tronco parte de 0,784 e o topo de 1,449. São exemplos de coordenadas, não metas rígidas. Verificar os eixos no arquivo exportado.
3. Usar loft para seções do volume, oval para formas facetadas, panel para placas, pleat para pano, band para anéis, clasp para fechos, keyhole para a Ordem e lower_body quando a anatomia permitir. finish separa conjuntos pelo pivô de animação. Preservar o contrato dos nomes lidos por getObjectByName.
4. Separar articulações em cabeça, ombros, antebraços, mãos ou punhos, pernas e elementos de movimento secundário. A joelheira acompanha a perna. O cabelo segue a cabeça. Uma capa não gira como placa rígida presa à arma.
5. Construir acessórios com massa legível, volumes aninhados e borda. Distribuir detalhes em torno de rosto, item funcional e distintivo. Manter descanso visual nas demais áreas. Testar mãos abertas, ataque máximo e retorno.
6. Exportar GLB com cores nos vértices, integrar pelo empacotamento existente e carregar uma vez. Conferir duplicação segura de materiais quando um dos dois atores pisca ao tomar dano. Inspecionar colisão e altura da barra separadamente da altura da arma.

## Identificação e comportamento

| Ator | Preservar | Falha a procurar |
|---|---|---|
| Aventureiro | Trança, faixa longa, arma visível | Trança atravessa capa ou as duas mãos parecem uma |
| Guarda | Penacho curvo, escudo vinho de ponta, armadura larga | A pose de guarda esconde a preparação do golpe |
| Arqueiro | Capuz profundo, penas quentes, arco com corda | Flecha flutua ou mira aparece atrás do corpo |
| Esqueleto | Vãos entre costelas, mandíbula, sabre gasto | Lê-se como o herói. Usar pano ferrugem e aviso âmbar |
| Corrompido | Assimetria, ombro curvado, algema com cristais | Mão gigante sem transferência de peso |
| Necromante | Mitra vertical, manto aberto, lanterna violeta | Invocação se confunde com poder aliado |
| Executor | Capuz triangular, placas largas, machado de duas mãos | Parece um guarda ampliado ou um Carcereiro menor |

## Prova de aceitação

Comparar parado em três quartos, de costas e em partida. Rodar aventureiro, guarda e arqueiro na sala original. Acrescentar o candidato no laboratório. Verificar mira entre aliados, mudança de direção, resistência ao empurrão, morte durante preparação, remoção de aviso e colisão na parede. Registrar o que permaneceu visível sem ampliar. Consultar também [animação](animacoes.md) e [materiais](materiais.md).
