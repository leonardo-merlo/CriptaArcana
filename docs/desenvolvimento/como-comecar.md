# Trabalhar na Cripta Arcana

[Plano atual](../../PLANO.md) · [Roteiro para Claude](continuidade-claude.md) · [Art Bible](../art-bible/README.md) · [Referências](../referencias/README.md) · [Critérios](../revisoes-visuais/README.md)

## Primeiros cinco minutos

1. Abra a pasta completa que contém CLAUDE.md, AGENTS.md, src, docs, assets, .claude e .agents. Copie também as pastas ocultas se transferir o projeto. O HTML sozinho serve para jogar. Para criar e testar é preciso o projeto.
2. No Windows, dê dois cliques em [abrir-laboratorio.cmd](../../abrir-laboratorio.cmd). Ele chama o Node.js, gera laboratorio.html e abre o navegador. Alternativa em qualquer sistema — execute `node build.mjs --lab` na raiz e abra laboratorio.html. O arquivo gerado é local, ignorado pelo Git. Gere novamente após editar as fontes.
3. Em Elenco escolha Aventureiro e compare com Guarda. Troque Partida por Inspeção. Gire, aproxime e volte à luz original. Use H para esconder e reexibir os controles. Em telas pequenas faça a inspeção com o painel fechado. Role o painel até o fim para salvar uma imagem.
4. Em Poderes selecione Tempestade Arcana. Clique em Conjurar no alvo. Pause durante o primeiro clarão. Avance um quadro por vez. Salve a captura e compare com a [prancha](../referencias/poderes-grimorio-v2.png). Esta versão é o diagnóstico inicial.
5. Abra a [expedição](../../expedicao.html) após gerar a versão normal. Repita o teste em partida. Guarde imagens em docs/pedra-negra e copie [a ficha](../revisoes-visuais/modelo.md) para registrar o resultado.

![Comparação do aventureiro com o guarda](../pedra-negra/laboratorio.jpg)

## Como usar cada bancada

| Aba | Operação | O que conferir |
|---|---|---|
| Elenco | Escolha um dos oito atores e, opcionalmente, outro diferente. Use caminhar, atacar, receber golpe e queda | O primeiro é o sujeito. Compare a silhueta e os encaixes em repouso. Para ataque inimigo, o herói pode ser reposicionado como alvo |
| Armas | Selecione uma das três famílias e arraste a distância de 1,5 a 14 unidades. Teste golpe, combo, defesa e esquiva | A distância é inicial. Há deslocamento e empurrão. Reponha a cena entre medições |
| Poderes | Selecione um dos quinze. O laboratório equipa a família e aponta para o guarda. Adicione esqueleto e arqueiro. Ative a inteligência dos inimigos | A opção de recarga repõe mana e libera o lançamento ao clicar. Aguarde a preparação em curso. Desmarque para observar o gasto real. Para avaliar risco e interrupção entre na expedição |
| Salas | Selecione qualquer uma das dez. Use WASD. Alterne a condição da ferreira. Marque os bloqueios | Pontos vermelhos amostram o piso de meio em meio passo. A ponte possui limite adicional. A visita não percorre o evento, as ondas ou todas as armadilhas |
| Chefes | Selecione Executor ou uma das três fases do Carcereiro. Acione perto ou longe. Nas fases I e II use a transição | A distância provoca o comportamento da inteligência real. Repor cena restaura a fase selecionada. A transição por vida também permite examinar a chegada dos reforços |

**Câmera e luz.** Partida usa a câmera real. Inspeção enquadra o sujeito e seu par, com giro de 0 a 360° e distância ajustável. Neutra, Fria e Âmbar alteram a cor das luzes principais, mantendo as tochas. Só a configuração Original serve de comparação final.

**Tempo.** Pausar congela a simulação. Um quadro avança 1/60 de segundo simulado. A câmera continua disponível. A velocidade altera a simulação, sem retemporizar sons já disparados. Repor cena desfaz o ensaio atual. F5 recria o jogo e remove resíduos temporários.

**Evidência.** Salvar captura PNG baixa o desenho 3D sem o painel ou a interface. Para mostrar controles, use uma captura da janela. FPS indica quadros por segundo e chamadas indica quantas operações de desenho ocorreram na renderização. Registre velocidade e equipamento. Não conclua sobre desempenho usando uma única amostra.

**Limites.** O jogador é protegido, o alvo de armas e poderes tem vida aumentada e as salas são tratadas como concluídas. A comparação não simula uma expedição real. Use a expedição para dano recebido, progressão, áudio, custo sob pressão, reinício e saída. O laboratório usa o modo de prévia sem salvar na campanha.

## Ferramentas e verificação

Node.js gera o jogo sem instalar pacotes. A versão de trabalho usa Node 22. O navegador precisa carregar Three.js 0.169.0 pela internet e ter WebGL disponível. Blender é usado para produzir modelos e não é necessário para abrir o jogo. Para testar modelos, leia [personagens](../art-bible/personagens.md) antes de rodar geradores. Use uma cópia separada dos scripts e formas.py para não sobrescrever os GLB originais.

Na raiz, para uma alteração de jogo, execute na ordem abaixo.

```sh
node tools/skills.mjs
node build.mjs
node build.mjs --lab
node tests/masmorra.cjs
python tests/laboratorio.py
```

- O primeiro comando valida nomes, cabeçalhos, cópias e links locais dos guias. O segundo gera index.html. O terceiro só gera o laboratório. Os dois últimos usam Chrome. O último requer Python com Playwright já disponível. Se faltar uma ferramenta, registre a limitação e faça a parte manual. Não instale por conta própria.
- Se já houver cópia local do módulo Three.js 0.169.0, a variável THREE_MODULE aceita o caminho para os testes. Para atualizar deliberadamente a evidência do laboratório use EVIDENCIA=1 no ambiente do teste. Por padrão a imagem fica intacta.
- Para combate e percurso, confira tests/combate-v2.py e tests/expedicao.py antes de executar. Preserve as capturas históricas usando uma cópia de trabalho quando necessário. Faça também o percurso manual de abertura, início, ação afetada e reinício.
- Se o arquivo abrir vazio, veja o console do navegador, rede, WebGL e versão do Node. Se o gerador acusar junção ausente, revise src/laboratorio/montar.mjs contra o código atual. Não remova a proteção. A montagem opcional injeta o painel apenas no HTML local. Mantenha src/laboratorio fora do manifesto de campanha.

## Claude Code, Codex e trabalho manual

No Claude Code aberto na raiz, use a frase no [roteiro](continuidade-claude.md) ou chame, por exemplo, `/cripta-vfx revise a Tempestade Arcana`. O diretório fonte é .claude/skills. A [documentação do Claude Code](https://code.claude.com/docs/en/skills) explica as skills de projeto. No Codex use a cópia em .agents/skills. Se a ferramenta não descobrir uma skill, peça a leitura direta do SKILL.md indicado no roteiro. Os mesmos passos servem para artistas sem IA.

Ao atualizar uma skill edite a versão em .claude. Compare as duas árvores antes de sincronizar. Rode `node tools/skills.mjs --sync` para substituir as sete cópias do Codex e depois `node tools/skills.mjs`. Não mantenha instruções divergentes.
