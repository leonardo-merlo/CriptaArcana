# Materiais e iluminação

[Guia](README.md) · [Inspeção frontal](../pedra-negra/elenco-materiais.jpg) · [Mesmos personagens em jogo](../pedra-negra/elenco-luz.jpg)

## Amostras verificadas nos scripts do Blender

Cores abaixo são cores de autoria em hexadecimal, antes da iluminação. Os pixels finais dependem de luz, exposição e conversão de cor. Usar os scripts como fonte de verdade.

| Função | Tons existentes | Onde usar |
|---|---|---|
| Aventureiro | #322C42 tecido, #935034 couro, #8992A6 aço, #E1DAD1 aresta, #FFB452 ouro | Base neutra com áreas de descanso e detalhe metálico |
| Identificação do herói | #DB1436, #FF4935, #86132F | Corpo, luz e sombra da faixa. Evitar cauda vermelha longa no inimigo |
| Guarda | #38374A, #68728D, #D8D4CC, #ECA451, #902534 | Ferro escuro, aço, borda, latão e vinho no escudo |
| Arqueiro | #245548, #467663, #272536, #EAAF58, #FF741D | Verde profundo, luz, sombra, fivela e ponta das penas |

## Construção e prova

- Metal precisa de face larga, faixa de sombra e filete de borda. Curvar a borda para captar uma linha de luz. Manter metal gasto no corpo e metal limpo nas bordas de atrito. Conferir se o ouro ainda se distingue do fogo.
- Couro ganha forma na alça, fivela, costura larga e sombra de sobreposição. Tecido ganha planos largos com pregas triangulares. A cor muda nas dobras. Evitar linhas tão finas que piscam na distância de partida.
- Pedra recebe variação de dimensão, juntas, desgaste e borda irregular. Reservar fraturas brilhantes para ação ou magia. Madeira tem tábuas, topo, encaixes e ferragens em escalas coerentes.
- O elenco usa cores nos vértices. Em formas.py, conferir finish e o tratamento de cor. Validar COLOR_0 no GLB e o material de execução em prisonFinish e orderBody. Em modelos novos, evitar transformar o material inteiro em fonte de luz.
- Aproveitar luzes do motor. Manter o fundo frio e braseiros âmbar. Um clarão de impacto perde intensidade rapidamente. Não criar uma luz permanente por partícula. Destacar perigo com forma e movimento além da cor.
- No laboratório, comparar luz normal com variações diagnósticas. Capturar o mesmo ator de frente, costas e acima. Se a peça só funcionar em luz especial, corrigir a silhueta ou os valores de cor antes de ajustar a iluminação global.
- Medir chamadas de desenho e quadros por segundo com a mesma cena. Reutilizar geometrias e unir peças estáticas do mesmo material quando possível. Descartar apenas recursos privados, preservando os compartilhados.
