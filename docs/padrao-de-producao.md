# Padrão de produção da Cripta Arcana

Vale para personagens, inimigos, chefes, armas, poderes, mapas e interface. Reúne o que estava espalhado no [plano](../PLANO.md), na [Art Bible](art-bible/README.md), no [processo de referências](referencias/README.md) e nas skills. Se outro documento disser algo diferente sobre as etapas, vale este. Os detalhes de cada tipo de peça continuam na Art Bible.

## As cinco etapas, sempre nesta ordem

1. **Imagem aprovada e ficha aberta.** Uma ilustração de referência da peça, salva em `docs/referencias`, com o ok do Léo. A imagem que ele mesmo envia já vale como aprovada. Foto do próprio modelo, estudo em 3D ou captura do jogo não servem como referência. A [ficha](#fichas-de-mecânica-combos-sons-e-mapa) da peça começa aqui.
2. **Modelo na ferramenta definida.** A tabela abaixo diz qual. Trocar de ferramenta exige o ok do Léo antes.
3. **Comparação lado a lado.** A peça ao lado da imagem aprovada e ao lado da aventureira, de perto e na câmera do jogo, com as diferenças escritas.
4. **Ok do Léo em movimento.** Ele vê a peça andando, atacando e caindo, em vídeo ou em uma sala de teste. Aprovar a imagem não aprova o modelo.
5. **Entrada no jogo.** Só depois do ok da etapa 4 e com a ficha completa.

**Se faltar imagem, ferramenta ou ok, o trabalho naquela peça para e o Léo é avisado.** Autonomia para avançar não dispensa nenhuma etapa. Enquanto espera, dá para adiantar regras, golpes, sons e testes, desde que a aparência possa ser trocada depois.

## O que muda em cada tipo de peça

| Peça | A imagem mostra | Ferramenta | Conferir antes de pedir o ok |
|---|---|---|---|
| Personagem, inimigo e chefe | Frente, perfil, costas, rosto e pose vista de cima | Blender 4.2 | Rosto e silhueta próprios, sem reaproveitar a cabeça de outro. Reconhecível só pela sombra |
| Arma | Perfil, tamanho na mão e três momentos do golpe | Blender 4.2 | Mãos no cabo em todos os corpos. Qualquer personagem usa qualquer arma |
| Poder e efeito | Preparação, impacto e fim | Código do jogo, com Blender para criaturas e formas sólidas | Entender o poder sem depender da cor, sem esconder o próximo ataque |
| Mapa | Vista de jogo e planta, com entrada, saída e pontos de interesse | Peças do cenário no Blender, montagem no código | Parecer um lugar próprio, caminho livre e leitura dos personagens sobre o piso |
| Interface | Tela sobre uma captura real de combate | Código do jogo | Leitura em tamanho real, com um e com quatro jogadores |

## Regras para rosto e forma

- Cada personagem tem cabeça própria: formato, nariz, olhos, boca e sobrancelhas. Mudar só a cor não conta.
- O Blender sozinho não garante qualidade. Montar o modelo com as mesmas formas simples de `formas.py` repete o aspecto geométrico. Rosto, mãos e corpo precisam de escultura e de mais planos onde a imagem pede.
- O esqueleto de animação pode ser compartilhado. A malha do corpo e do rosto, não.

## Fichas de mecânica, combos, sons e mapa

As cinco etapas acima cuidam da aparência. As fichas cuidam de como a peça joga e soa. **Toda peça tem uma ficha, a que já existe e a próxima.** As preenchidas ficam em [docs/fichas](fichas/README.md).

- A ficha nasce junto com o pedido da imagem e é conferida de novo antes do ok em movimento.
- Copie o modelo, apague as linhas que não servem e preencha com o valor do código. Escreva "não se aplica" quando for o caso. Campo vazio é pendência.
- Regra marcada como **proposta** ainda não foi aprovada pelo Léo. Todo o resto já está no jogo ou foi pedido por ele.
- Seguir a ficha garante que nada foi esquecido. Se ficou bom de jogar e de ouvir, quem decide é o Léo.

### Regras que valem para todas as fichas

**Tempo dos golpes inimigos.** Todo golpe tem quatro partes: aviso, impacto, recuperação e folga. Aviso é o preparo que o jogador vê e ouve. Recuperação é a janela para ele revidar.

| Regra | Valor |
|---|---|
| Menor aviso de golpe de chefe e elite, em qualquer dificuldade | 0,55 s |
| Menor aviso de inimigo comum, em qualquer dificuldade | **Proposta:** 0,45 s, valor provisório escolhido por nós, ainda sem o ok do Léo. Hoje não há limite e o Difícil chega a 0,35 s |
| Aviso e dano | A mesma área. O dano acontece uma vez, no fim do aviso |
| Som | O aviso toca no começo do preparo. O impacto toca no contato, nunca antes |
| Golpe seguido | O mesmo golpe não sai três vezes seguidas |
| Interrupção | Morte, atordoamento e troca de sala apagam o aviso |

**Dificuldade.** Valores de `src/config/nivel-pedra.js`. Não crie outra tabela por inimigo.

| | Fácil | Normal | Difícil |
|---|---|---|---|
| Vida do inimigo | × 1,1 | × 1,3 | × 1,55 |
| Dano no jogador | × 1,2 | × 1,7 | × 2,2 |
| Ritmo (andar, avisar, recuperar) | × 1 | × 1,14 | × 1,28 |
| Área do golpe marcada no chão | Sim | Não. Gesto e som avisam | Não. Gesto e som avisam |
| Inimigos a mais por onda | 0 | 0 | 1, menos na luta do Carcereiro |
| Cura ao fim da sala | 18 | 12 | 6 |
| Chefe e elite: golpe atrasado, até | 0 | 0,45 s | 0,6 s |
| Chefe e elite: chance de finta | 0 | 16% | 26% |
| Chefe e elite: chance de emendar golpes | 15% | 40% | 62% |
| Chefe e elite: tolera o jogador nas costas por | 9 s | 0,9 s | 0,45 s |

**Sons.** Todo som é uma receita em `src/core/audio-*.js`, sem gravação.

| Regra | Por quê |
|---|---|
| Ouvir cada som sozinho, depois na luta, depois repetido dez vezes | Um som que passa na luta pode irritar sozinho ou na repetição |
| Som que se repete tem duas ou mais variantes | O jogo já varia o tom em 4,5% e o volume em 10% |
| Escrever em uma frase com o que o som deve parecer e com o que não pode | Dá para conferir sem adivinhar |
| Flecha: só ar. Sem estalo, sem chicote e sem batida no fim | Pedido do Léo |
| Criatura: sem ronco nem barulho de pum. Evitar grave trêmulo e distorcido | Pedido do Léo sobre a Vexa. A causa provável é o grave trêmulo |
| Música: suave, com poucas vozes ao mesmo tempo e silêncios | Pedido do Léo. O limite no código é de quatro vozes no chefe |
| Aviso de perigo se ouve acima da música e dos poderes | No Normal e no Difícil ele substitui a marca no chão |

**Um a quatro jogadores.** Cada um tem sua recarga, página de poderes e defesa. Ouro, mapa e lendários são do grupo. Cada jogador a mais aumenta em 30% a vida dos inimigos. Confira a leitura e o espaço com quatro.

### Ficha de personagem

```markdown
## Nome · título
- **Papel e identidade:** o que muda ao jogar com ele, em uma frase. História em outra.
- **Reconhecer de cima:** silhueta, cor principal, um detalhe só dele.
- **Traço:** número e efeito. Vida base 120, velocidade base 7.
- **Armas:** todas. O traço não pode exigir uma arma.
- **Movimentos próprios:** parado, corrida, esquiva, defesa, dano, queda.
- **Sons próprios:** passo, esforço, dano, queda. Parece com / não pode parecer com.
- **No grupo:** como se distingue de outro igual a ele.
- **Imagem, modelo e situação:** links e data do ok do Léo.
```

### Ficha de inimigo

```markdown
## Nome
- **Papel e identidade:** que problema ele cria e com quem combina.
- **Reconhecer de cima:** silhueta, cor, diferença para os outros da mesma sala.
- **Números:** vida, velocidade, dano, tamanho, distância que prefere.
- **Como vencer:** a resposta que o jogador aprende.

| Golpe | Gesto do aviso | Som do aviso | Aviso | Área | Impacto e som | Recuperação |
|---|---|---|---|---|---|---|

- **Menor aviso no Difícil:** aviso dividido por 1,28, já com a variação.
- **Muda entre dificuldades:** só o que foge da tabela comum.
- **Em grupo:** quantos atacam juntos, quem ele protege.
- **Reações:** dano, atordoamento, empurrão, queda e corpo no chão.
- **Sons:** nome, parece com, não pode parecer com.
- **Imagem, modelo e situação:**
```

### Ficha de chefe

Use a ficha de inimigo e acrescente:

```markdown
- **Entrada:** o que mostra antes do primeiro golpe.
- **Fases:** em que vida muda, o que se quebra ou muda no corpo e na sala, som da troca.

| Fase | Golpe | Gesto | Som | Aviso | Área e lugar seguro | Recuperação |
|---|---|---|---|---|---|---|

- **Golpe atrasado:** quais seguram no alto. O gesto parado precisa ser visível.
- **Finta:** quais fingem, com que som, e o que vem depois. Nunca duas seguidas.
- **Emendas:** quais combinam, até quantos golpes.
- **Quem fica nas costas:** golpe de resposta.
- **Cansaço:** depois de quantos golpes, por quanto tempo.
- **Chama ajuda:** quantos, limite na sala, como interromper.
- **Sala:** regra que a luta usa e lugar para fugir.
- **Fim:** queda, som, prêmio.
- **De um a quatro jogadores:** quem ele escolhe, o que muda.
```

### Ficha de arma

```markdown
## Nome
- **Papel e identidade:** distância, peso, para quem gosta de quê.
- **Números:** dano, intervalo, alcance, crítico, defesa ou custo.

| Passo do combo | Gesto | Duração | Contato | Dano | Efeito | Som |
|---|---|---|---|---|---|---|

- **Combo:** tempo para emendar, o que interrompe, o que o último golpe entrega.
- **Andar durante o golpe:** velocidade.
- **Acerto:** pausa, faísca, tremor, empurrão. Diferença entre acertar e errar.
- **Cinco poderes:** nome e papel de cada um. Nada de cinco danos em área iguais.
- **Defesa e esquiva:** o que essa arma muda.
- **Sons:** preparo, movimento, acerto, final do combo.
- **Mãos e corpos:** conferida em quais personagens.
- **Imagem, modelo e situação:**
```

### Ficha de poder

```markdown
## Número · nome · arma
- **Papel:** dano, controle, defesa, fuga ou união. Quando escolher este e não os outros quatro.
- **Números:** recarga, mana, dano, área, duração, alcance.
- **Tempos:** preparo, contato, fim.
- **Cinco momentos do efeito:** antecipação, formação, percurso, contato, dissipação.
- **Cor e forma:** entende-se sem depender da cor.
- **Interrupção:** o que cancela, e se a recarga é gasta.
- **Em chefe:** o que é reduzido.
- **Sons:** parece com / não pode parecer com.
- **Leitura:** não cobre o próximo golpe inimigo, com um e com quatro jogadores.
- **Imagem e situação:**
```

### Ficha de mapa e de sala

```markdown
## Mapa
- **Identidade:** o lugar em uma frase, cor e luz, o que só existe aqui.
- **Regra própria:** o que o terreno faz, com que aviso, como o jogador usa a seu favor.
- **Ritmo:** ordem das salas, onde aperta, onde descansa, quanto dura.
- **Elenco:** inimigos próprios, chefe.
- **Segredos e prêmios:** quais, que pista dão.
- **Música:** batidas por minuto em exploração, combate e chefe. Suave, com silêncios.

## Sala
- **Função no ritmo:** apresentar, apertar, surpreender, descansar, premiar.

| Onda | Inimigos | De onde vêm | O que ensina ou combina |
|---|---|---|---|

- **Regra da sala, segredo e prêmio:**
- **O que muda de uma partida para outra:**
- **Som ambiente:** camadas. Não pode cobrir os avisos.
- **Espaço:** caminho livre, cantos, lugar para fugir. Corpo do jogador com raio de 0,55.
- **De um a quatro jogadores:** o que muda além da vida dos inimigos.
- **Imagem, peças e situação:**
```

### Conferência final, antes de pedir o ok do Léo

- [ ] Imagem aprovada, modelo comparado com ela e diferenças escritas.
- [ ] Ficha completa, com os números iguais aos do código.
- [ ] Cada golpe visto em Fácil, Normal e Difícil. No Normal e no Difícil, dá para reagir só pelo gesto e pelo som.
- [ ] Nenhum aviso abaixo do limite, já com ritmo e variação.
- [ ] Cada som ouvido sozinho, na luta e repetido. Nenhum lembra o que a ficha proíbe.
- [ ] Impacto do som junto com o contato na tela.
- [ ] Combo inteiro, interrompido por esquiva, por defesa e por dano.
- [ ] Um jogador e quatro jogadores, com leitura e desempenho aceitáveis.
- [ ] Partida do começo ao fim no trecho afetado, sem erro.
- [ ] Vídeo em movimento pronto. O que não foi testado está escrito.

## Blender neste computador

Versão 4.2.0, a mesma dos modelos originais, em `C:\Users\User\Tools\blender-4.2.0-windows-x64`. Em 23/12/2026 ela refez os quatro modelos antigos em uma pasta separada, com arquivos idênticos aos do jogo. Para testar um gerador, copie os scripts de `assets/modelos-low-poly` para fora do projeto, porque eles gravam o modelo ao lado do script. Na pasta da cópia, rode em PowerShell:

```powershell
& "C:\Users\User\Tools\blender-4.2.0-windows-x64\blender.exe" -b --factory-startup --python-exit-code 1 -P aventureiro.py
```

## O que já existe contra o padrão, em 23/12/2026

Esta tabela trata da aparência. Mecânica, sons e ritmo estão nas [fichas](fichas/README.md), e o que falta corrigir está na [lista por prioridade](fichas/correcoes.md).

| Peça | Imagem | Ferramenta | Situação |
|---|---|---|---|
| Aventureira, Guarda, Arqueiro | Sim | Blender | Cumpre. São a régua de acabamento |
| Vexa | Sim | Blender | Refeita. Léo viu em movimento e gostou. Falta o som |
| Toran | Sim | Blender | Refeito, fora do jogo. Falta o ok do Léo em movimento |
| Martelo Rúnico, Arco Lunar, Lança da Alvorada, Foice de Corrente | Sim | Blender | Refeitos, fora do jogo. Falta o ok do Léo em movimento |
| Lira, Kael | Sim | Código | Não cumpre. Refazer no Blender. Ficam no jogo até a troca |
| Rato, Afogado, Escafandrista | Sim | Código | Não cumpre. Fora do jogo. Refazer no Blender |
| Cisterna dos Esgotos | Sim | Peças do Blender e código | Refeita pela imagem. Falta o ok do Léo |
| Outras cinco salas dos Esgotos | Sim | Nenhuma | Falta fazer |
| Grum, Nix, Brasa | Sim | Nenhuma | Fora do jogo. Falta fazer |
| Dez poderes do Martelo e do Arco | Não | Código, como previsto | Falta imagem |
| Cinco lendários | Só a proposta do guia v1 | Código | Falta imagem própria de cada um |
| Esqueleto, Corrompido, Necromante, Executor, Carcereiro | Sim | Código | Cumpre em parte. Léo jogou e gostou. Refazer no Blender só se destoarem dos novos |
| Espada, adagas e cajado | Sim | Código | Cumpre em parte. Mesma regra da linha anterior |
| Dez salas da prisão | Sim | Peças do Blender e código | Cumpre |
| Quinze poderes de espada, adagas e cajado | Sim | Código, como previsto | Cumpre |
| Menu e canto esquerdo | Sim | Código, como previsto | Prévia aprovada. Falta o ok do Léo no jogo |

## Por que o padrão antigo falhou

A ordem existia por escrito: imagem primeiro, ok do Léo e modelo no Blender. Ela não foi seguida nos personagens novos nem nos Esgotos. O texto também tinha brechas, fechadas aqui:

- As regras estavam divididas em mais de dez arquivos, sem uma lista única de etapas.
- A Art Bible pedia Blender para "formas persistentes detalhadas", mas aceitava armas feitas por código. Cada frente escolheu a sua leitura.
- O processo aceitava "estudo no Blender" ou desenho próprio no lugar da ilustração. Isso abriu espaço para usar o próprio modelo como referência.
- A ordem de parar quando faltasse o Blender aparecia só na tarefa do Executor.
