# Cripta Arcana · Direção de arte

[Começar a trabalhar](../desenvolvimento/como-comecar.md) · [Plano vivo](../../PLANO.md) · [Protocolo de referências](../referencias/README.md) · [Revisão](../revisoes-visuais/README.md)

## O que define Pedra Negra

A uma distância de combate, o jogador precisa localizar a faixa vermelha, distinguir o guarda do arqueiro, ver de onde vem o perigo e enxergar uma saída. A fantasia sombria vem da profundidade, da história dos objetos e do contraste entre pedra fria e chama. Conservar cores locais legíveis mesmo na sombra. Preferir poucos planos de cor bem desenhados, chanfros que pegam luz, peças sobrepostas e volumes com peso.

| Conceito escolhido | Execução de referência |
|---|---|
| ![Elenco](../referencias/elenco-v1.png) | ![Elenco em partida](../pedra-negra/elenco-luz.jpg) |
| ![Prisão](../referencias/pedra-negra.png) | ![Sala](../pedra-negra/blender.jpg) |

A prancha descreve a intenção. Para proporção em pixels, contraste e limites de detalhe, use a captura real. O trio é o padrão de produção. A sala define materiais e enquadramento. A [expedição](../pedra-negra/expedicao.md) e o [combate v2](../pedra-negra/combate-v2.html) são trabalhos em revisão. Evite perpetuar a nuvem de pedras, braços cilíndricos, adagas sobrepostas, escudos sem espessura e dez salas com o mesmo contorno.

## Roteiro por entrega

| Trabalho | Capítulo | Referência inicial |
|---|---|---|
| Elenco e NPC | [Personagens](personagens.md) | [Elenco](../referencias/elenco-v1.png) |
| Chefe ou elite | [Chefes](chefes.md) | [Carcereiro](../referencias/carcereiro-v1.png) e [Executor](../referencias/inimigos-v1.png) |
| Armas | [Equipamento](armas.md) | [Três famílias](../referencias/combate-v2.html) |
| Poderes e atmosfera | [Efeitos](efeitos-especiais.md) | [Sequências](../referencias/combate-v2.html) |
| Cenários | [Ambientes](ambientes.md) | [Dez salas](../referencias/salas-v1.png) |
| Movimento | [Animação](animacoes.md) | [Corte](../pedra-negra/corte.jpg) |
| Cor e luz | [Materiais](materiais.md) | [Elenco frontal](../pedra-negra/elenco-materiais.jpg) |

## Processo compartilhado

1. Ler AGENTS.md, PLANO.md e o capítulo. Registrar o pedido, a função em jogo, o comportamento atual e o que deve permanecer igual. Conferir git status e respeitar trabalho local.
2. Abrir a imagem específica. Escolher até três atributos observáveis, por exemplo, arco separado do corpo, capuz em ponta e penas laranja. Para direção nova, salvar conceito versionado em docs/referencias, registrar origem e uso, apresentar a Leo e esperar escolha antes de modelar. Se o recurso já tem direção aprovada, reutilizá-la. Sem gerador, usar desenho próprio, estudo no Blender ou material fornecido. Nunca confundir captura atual com conceito.
3. Registrar uma cena de controle antes da edição. Anotar a versão do jogo, distância, câmera, luz, resolução, contagem de atores e ação. Trabalhar em uma peça por vez. Isolar mudanças na prévia. Para novas formas persistentes detalhadas, seguir o fluxo Blender do elenco. Para fenômenos temporais, combinar geometria, materiais, partículas e som conforme o capítulo.
4. Conferir o ativo em repouso, em movimento e no grupo. Usar a câmera padrão de 45°, deslocamento (0,26,17), zoom 1 e 1280 × 720. A aproximação só ajuda no diagnóstico. A cena inteira decide a leitura. Repetir com fundo claro e escuro e arte acessória oculta.
5. Comparar antes e depois nas mesmas condições. Seguir a ficha de revisão, registrar diferenças e riscos no PLANO.md e guardar evidências. Se o resultado falhar, corrigir a causa e repetir a cena. Separar implementação, teste, aprovação humana e integração.
6. Apresentar a comparação a Leo. Uma aprovação de imagem libera a construção daquela direção. A aprovação de uma implementação é outra decisão. A solicitação de construir o laboratório e as skills não autoriza substituir as artes atuais, integrar a campanha ou publicar.

## Movimento de todo o elenco

Use o [repertório de movimentos e quedas](animacoes.md) desde o desenho do personagem. Valide cada ação aplicável em combate, incluindo interrupções e o que permanece na cena após a derrota.

## Curadoria

Nomear conceitos como assunto-v2.png e capturas como assunto-v2-partida-impacto.jpg. Incrementar a versão quando a direção mudar e preservar a anterior. Anotar autor, fonte, permissão, ferramenta, dimensões e destino. Registrar no catálogo do projeto se incorporar algo de terceiros. Não incorporar imagens conceituais ao HTML jogável. Os estudos e capturas já registrados seguem a origem declarada no índice de referências. Este guia usa links para esses arquivos.
