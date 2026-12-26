# Armas e equipamento

[Guia](README.md) · [Armas e poderes V2](../referencias/combate-v2.html) · [Comparativo](../pedra-negra/combate-v2.html)

| Família | Forma e gesto | Comprovação |
|---|---|---|
| [Espada e escudo](../referencias/espada-v2.png) | Sulco turquesa, guarda de latão e broquel azul com aro. Escudo no antebraço oposto | Dois cortes e final pesado. Verificar faísca na defesa e arco na resposta |
| [Adagas](../referencias/adagas-v2.png) | Par curvo espelhado, duas mãos fora do tronco, base baixa | Alternar braço, cruzar apenas no final e separar no repouso. Conferir as duas pontas contra piso claro e escuro |
| [Cajado e grimório](../referencias/grimorio-v2.png) | Haste de madeira, garfo dourado, cristal separado e livro com lombada e páginas | Manter a mão do cajado nas quatro vistas. Página, fio de energia, disparo e apagamento devem ser distinguíveis |

## Produção

1. Desenhar perfil, vista na mão e sequência na câmera real. Definir pivô na empunhadura, direção do gume e ponta, raio de movimento, tamanho relativo à mão e o que pode ser visto atrás do corpo.
2. Para peças permanentes detalhadas, usar Blender e formas.py. Modelar cabo, topo, guarda, lâmina ou haste e incrustações. Para revisão das peças V2, preservar os nomes e encaixes de src/personagens/armas-pedra.js até comprovar a substituição. As adagas V2 atuais são construídas no Three.js.
3. Usar grupos separados por mão. Reutilizar geometria espelhada com normais corretas. Fazer a pose dirigir o movimento da lâmina. Evitar duplicar o acessório a cada troca. O grimório exige pivô próprio na página e posição lateral independente do cajado.
4. Manter arma equipada como fonte do tipo. A campanha registra tipos em src/itens/arsenal.js. A prévia especializa o carregamento e as habilidades em src/itens/arsenal-pedra.js. Alterar dados persistidos ou tabelas de saque exige decisão específica. Não inferir estilo pelo personagem narrativo.
5. Uma arma lendária precisa de perfil identificável mesmo apagada, alteração no gesto ou no efeito e indicação do benefício. Os cinco passivos atuais ainda não são cinco modelos exclusivos.

## Bateria de jogo

- Trocar espada, adagas e cajado dez vezes. Conferir uma arma por mão esperada, ausência de rastros órfãos, recarga preservada e punhos estáveis em movimento.
- Medir alcance no centro e na borda contra alvo parado e em deslocamento. Distinguir posição do centro do projétil do contato com o raio do inimigo.
- Comparar no mesmo encontro tempo, dano recebido, interrupções, energia restante, distância média e oportunidades de resposta. Manter constantes dificuldades, aliados e itens. Testar o mago parado no limite e recuando. Comparar também o custo de um erro corpo a corpo.
- O cajado V2 tem 100 de mana, custo básico 12, alcance nominal 10,5 e preparação de 0,23 s. A mana volta após pausa. Registrar mudanças junto da justificativa. Cancelar por defesa, esquiva ou dano não deve cobrar um disparo inexistente.
