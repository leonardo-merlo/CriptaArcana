# Revisão visual da Cripta Arcana

[Art Bible](../art-bible/README.md) · [Ficha para copiar](modelo.md) · [Laboratório](../desenvolvimento/como-comecar.md)

A pergunta central é se, no meio da luta, o jogador reconhece quem age, o que vai acontecer e como pode responder. Só depois avaliar o acabamento de perto. Comparar com a imagem aprovada de cada peça e com a qualidade do trio inicial.

## Método de avaliação proposto

1. Crie uma cópia da ficha com nome e versão. Registre o arquivo de conceito e sua aprovação, versão do código e captura anterior. Se a direção for inédita, apresente a imagem a Leo antes de implementá-la.
2. Fixe navegador, resolução 1280 × 720, câmera de partida, luz original, velocidade 1×, arma, inimigos, sala e distância. Recrie o mais próximo possível o mesmo instante. Anote quando a posição ou o sorteio variar.
3. Compare os quadros em tamanho real lado a lado. Mostre a cena por um segundo a alguém sem explicar o ataque. Pergunte qual é o alvo e onde ficaria seguro. Registre a resposta literal ou marque teste humano pendente.
4. Use a inspeção para diagnosticar a causa. Repita com dois atacantes, outra direção e uma parede. Capture o estado depois da ação para detectar restos de efeitos. Em ambiente estático avalie a travessia, as interações e as ameaças que passam por ele.
5. Cada teste abaixo vale 5 pontos se demonstrado, 3 se parcialmente atendido e 0 se falhar. Documente o motivo. Use pendente se faltar prova e deixe a soma em aberto. Não use a própria imagem conceitual como prova da implementação.

| Critério | Máximo | Testes de cinco pontos cada |
|---|---:|---|
| Fidelidade | 25 | Silhueta, proporção, paleta, detalhe de identificação, gesto ou composição |
| Coerência | 20 | Escala junto ao trio, materiais, luz, linguagem das formas |
| Construção | 15 | Volumes em três ângulos, encaixes ou camadas, ausência de interseções indevidas |
| Movimento | 15 | Preparação ou entrada, contato ou interação, recuperação ou saída |
| Leitura | 10 | Reconhecimento em um segundo, perigo legível em grupo |
| Efeitos e áudio | 10 | Sinais sincronizados ou silêncio intencional, cena compreensível sem áudio |
| Desempenho | 5 | Sem regressão relevante nem acúmulo após repetição |

**90 a 100** permite apresentar para avaliação. **75 a 89** pede correções dirigidas. **Abaixo de 75** pede rever as formas principais e o movimento. Leo decide a aprovação. Estes cortes orientam a equipe e podem ser calibrados com as primeiras revisões.

## Falhas que impedem recomendar a peça

Referência sem aprovação, herói ou aviso crítico oculto, alcance visual enganoso, dano fora do aviso, arma solta, travessia impossível, erro de execução, recurso sem licença identificada ou regressão grave reproduzível. Uma nota alta não elimina uma falha dessas. Descreva como reproduzir e reteste.

## Custo

Aqueça a sala por 10 s. Em primeiro plano, faça três amostras de 30 s com a cena vazia, durante o efeito e com inimigos. Compare a mediana de quadros por segundo e as chamadas de desenho com a versão anterior na mesma máquina. Repita dez vezes e volte à sala. Observe se chamadas e memória se estabilizam. O painel exibe amostras curtas, portanto registre também o navegador, a aceleração gráfica e o equipamento. Investigue quedas persistentes. Não transforme o FPS de Chrome automatizado em meta do jogador.

## Revisão de personagem em movimento

Aplicar os 15 pontos de movimento à preparação, contato e saída do repertório inteiro. Marcar pendente se faltar evidência de alguma ação aplicável. Verificar a derrota até o repouso. Desaparecimento instantâneo sem justificativa, defesa visual enganosa, golpe cancelado que ainda causa dano e corpo que prende a próxima onda impedem recomendar a entrega. Usar o [repertório](../art-bible/animacoes.md) e registrar a falha na ficha sem criar pontos extras.
