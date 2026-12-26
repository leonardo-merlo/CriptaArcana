# Fichas dos heróis

Preenchidas em 23/12/2026 pela leitura do código, sem partida nova. Modelo e regras no [padrão de produção](../padrao-de-producao.md).

**Comum a todos.** Vida 120, velocidade 7. Qualquer um usa qualquer arma. Esquiva de 0,18 s com proteção de 0,32 s e recarga de 1,4 s. Depois de um golpe, 0,35 s de proteção. Para levantar um aliado, 2,5 s ao lado dele. Os movimentos vêm da arma e valem para todos os corpos. Os sons também são comuns: `passo-pedra`, `esquiva`, `bloqueio`, `ferido`, `queda-corpo` e `derrota`. Fontes: `src/personagens/elenco-pedra.js`, `catalogo.js` e `jogadores.js`.

## Aventureira
- **Papel e identidade:** o corpo de base, sem traço. É a régua de rosto e acabamento.
- **Reconhecer de cima:** cachecol, que muda de cor conforme o jogador.
- **Traço:** nenhum.
- **Movimentos próprios:** os da arma.
- **Sons próprios:** nenhum. **Pendência.**
- **No grupo:** cachecol, anel e luz na cor do jogador.
- **Imagem, modelo e situação:** cumpre. [Imagem](../referencias/elenco-v1.png), modelo do Blender. Léo a considera a melhor do elenco.

## Toran · Guardião Rúnico
- **Papel e identidade:** aguenta mais e recua menos. Indicado para quem luta de perto.
- **Reconhecer de cima:** o corpo mais largo do elenco, com armadura.
- **Traço:** vida +25, total 145. O empurrão some mais rápido.
- **Movimentos próprios:** os da arma.
- **Sons próprios:** nenhum. O passo de um corpo pesado soa igual ao dos outros. **Pendência.**
- **No grupo:** só anel e luz. A cor não chega à roupa. **Pendência.**
- **Imagem, modelo e situação:** [imagem](../referencias/toran-v1.png). Refeito no Blender. A versão 2 está em `estudos/toran-e-martelo-v2`, fora do jogo até o ok do Léo. Tem 18.514 triângulos. Limite proposto: 18.600.
- **Armas no corpo largo:** conferido com golpes, guarda e poderes das armas novas. O arco fica mais à frente nele, para a haste não entrar na ombreira.

## Lira · Arqueira Lunar
- **Papel e identidade:** rápida e melhor de longe.
- **Reconhecer de cima:** capa e silhueta estreita.
- **Traço:** ritmo × 1,08. Dano × 1,15 a mais de cerca de 5,5 m.
- **Movimentos próprios:** os da arma.
- **Sons próprios:** nenhum. **Pendência.**
- **No grupo:** só anel e luz. **Pendência.**
- **Imagem, modelo e situação:** [imagem](../referencias/lira-v1.png). O jogo ainda usa o corpo feito por código, com rosto parecido com o dos outros. Refazer no Blender.

## Kael · Elementalista
- **Papel e identidade:** recupera mana mais rápido.
- **Reconhecer de cima:** roupa de mago.
- **Traço:** mana +6 por segundo. Só faz diferença com o cajado, a única arma que gasta mana. **Pendência:** o padrão diz que o traço não pode exigir uma arma.
- **Movimentos próprios:** os da arma.
- **Sons próprios:** nenhum. **Pendência.**
- **No grupo:** só anel e luz. **Pendência.**
- **Imagem, modelo e situação:** [imagem](../referencias/kael-v1.png). Mesmo caso da Lira.

## Grum, Nix e Brasa
Fora do jogo. Têm imagem: [Grum](../referencias/grum-v1.png), [Nix](../referencias/nix-v1.png) e [Brasa](../referencias/brasa-v1.png). Falta definir traço, sons e modelo. Abrir a ficha de cada um antes de modelar.
