# Padrão de produção da Cripta Arcana

Vale para personagens, inimigos, chefes, armas, poderes, mapas e interface. Reúne o que estava espalhado no [plano](../PLANO.md), na [Art Bible](art-bible/README.md), no [processo de referências](referencias/README.md) e nas skills. Se outro documento disser algo diferente sobre as etapas, vale este. Os detalhes de cada tipo de peça continuam na Art Bible.

## As cinco etapas, sempre nesta ordem

1. **Imagem aprovada.** Uma ilustração de referência da peça, salva em `docs/referencias`, com o ok do Léo. A imagem que ele mesmo envia já vale como aprovada. Foto do próprio modelo, estudo em 3D ou captura do jogo não servem como referência.
2. **Modelo na ferramenta definida.** A tabela abaixo diz qual. Trocar de ferramenta exige o ok do Léo antes.
3. **Comparação lado a lado.** A peça ao lado da imagem aprovada e ao lado da aventureira, de perto e na câmera do jogo, com as diferenças escritas.
4. **Ok do Léo em movimento.** Ele vê a peça andando, atacando e caindo, em vídeo ou em uma sala de teste. Aprovar a imagem não aprova o modelo.
5. **Entrada no jogo.** Só depois do ok da etapa 4.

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

## Blender neste computador

Versão 4.2.0, a mesma dos modelos originais, em `C:\Users\User\Tools\blender-4.2.0-windows-x64`. Em 23/12/2026 ela refez os quatro modelos antigos em uma pasta separada, com arquivos idênticos aos do jogo. Para testar um gerador, copie os scripts de `assets/modelos-low-poly` para fora do projeto, porque eles gravam o modelo ao lado do script. Na pasta da cópia, rode em PowerShell:

```powershell
& "C:\Users\User\Tools\blender-4.2.0-windows-x64\blender.exe" -b --factory-startup --python-exit-code 1 -P aventureiro.py
```

## O que já existe contra o padrão, em 23/12/2026

| Prioridade | Peça | Imagem aprovada | Ferramenta | Situação |
|---|---|---|---|---|
| 1 | Toran, Lira, Kael | Não. Léo aprovou estudos em 3D | Código | Não cumpre. Refazer corpo e rosto. Já estão no jogo, então ficam até a troca |
| 2 | Vexa, rato, afogado, escafandrista | Não | Código | Não cumpre. Refazer. Ficam só na sala de teste |
| 3 | Grum, Nix, Brasa | Não | Código, modelagem pausada | Não cumpre. Fora do jogo. Recomeçar pela imagem |
| 4 | Martelo Rúnico, Arco Lunar | Não. Léo aprovou estudos em 3D | Código | Não cumpre na forma. Golpes e poderes podem ficar |
| 4 | Lança da Alvorada, Foice de Corrente | Não | Código | Não cumpre. Fora do jogo. Fazer imagem antes da forma final |
| 5 | Mapa dos Esgotos | Não. A base foi um estudo em 3D | Código | Não cumpre. Fazer imagem antes de ampliar |
| 6 | Dez poderes do Martelo e do Arco | Não | Código, como previsto | Falta imagem. Rever depois das armas |
| 7 | Cinco lendários | Só a proposta do guia v1 | Código | Falta imagem própria de cada um |
| 8 | Esqueleto, corrompido, necromante, Executor, Carcereiro | Sim | Código | Cumpre em parte. Léo jogou e gostou. Refazer no Blender só se destoarem dos novos |
| 8 | Espada, adagas e cajado | Sim | Código | Cumpre em parte. Mesma regra da linha anterior |
| Pronto | Aventureira, guarda, arqueiro | Sim | Blender | Cumpre. São a régua de acabamento |
| Pronto | Dez salas da prisão | Sim | Peças do Blender e código | Cumpre |
| Pronto | Quinze poderes de espada, adagas e cajado | Sim | Código, como previsto | Cumpre |
| Pronto | Menu e canto esquerdo | Sim | Código, como previsto | Prévia aprovada. Falta o ok do Léo no jogo |

## Por que o padrão antigo falhou

A ordem existia por escrito: imagem primeiro, ok do Léo e modelo no Blender. Ela não foi seguida nos personagens novos nem nos Esgotos. O texto também tinha brechas, fechadas aqui:

- As regras estavam divididas em mais de dez arquivos, sem uma lista única de etapas.
- A Art Bible pedia Blender para "formas persistentes detalhadas", mas aceitava armas feitas por código. Cada frente escolheu a sua leitura.
- O processo aceitava "estudo no Blender" ou desenho próprio no lugar da ilustração. Isso abriu espaço para usar o próprio modelo como referência.
- A ordem de parar quando faltasse o Blender aparecia só na tarefa do Executor.
