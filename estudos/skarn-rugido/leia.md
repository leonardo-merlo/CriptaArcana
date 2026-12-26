# Rugido do Skarn, em estudo

Em 25/12/2026 o Léo pediu um rugido mais parecido com o de um dragão de verdade. Foi o segundo pedido, então a abordagem mudou. Nada aqui está no jogo.

Para ouvir, abra `ouvir.html`.

**Resultado:** o Léo ouviu e reprovou as quatro versões no mesmo dia: todas soam chiadas e longe de boa qualidade. Ele ouviu as gravações e liberou baixar só a do tigre, a mais parecida com o que quer. `ouvir.html` agora traz três versões feitas dela, ao lado do rugido de hoje. **Ele escolheu a segunda, "Tigre gigante".** Para levar ao jogo, veja [ligar.md](ligar.md).

## Por que o rugido atual não convence

- **Boca de gente.** O `brado` usa três filtros com medidas próximas às de uma pessoa dizendo "a". Um bicho grande tem a garganta longa, com muitas ressonâncias mais juntas.
- **Regular demais.** A semelhança de cada ciclo com o seguinte é de 0,56 a 0,74, sendo 1 uma nota de instrumento. A irregularidade é um traço conhecido de rugidos e gritos de alarme.
- **Abafado.** Só de 1% a 2% da energia fica acima de 2 kHz. Falta o rasgado.

## O que mudou

`garganta.js` simula o ar passando por um tubo do tamanho do bicho, da corda vocal à boca que abre e fecha. Cada batida da corda sai diferente da anterior. `versoes.js` tem as quatro direções.

- **Deve parecer:** fera enorme, com ataque, auge rasgado e descida.
- **Não pode parecer:** ronco, pum, chicote, pessoa gritando ou motor.

## Refazer

1. `node gerar.cjs` gera o som seco. `python medidas.py` mede.
2. `python mesa.py --mesa` passa tudo pelo som do jogo e repete a regra do `tests/sons.py`.
3. `python pagina.py` monta a página.

## Antes de ligar ao jogo

- Montar um rugido leva de 0,1 a 3,8 s neste computador ocupado. O jogo já grava as receitas em segundo plano, mas isso pode travar a tela. Montar fora da linha principal, ou em fatias.
- A versão escolhida vale para `skarn-desperta`, `skarn-rugido`, `skarn-brada`, `skarn-rosna`, `skarn-agonia` e o urro do `skarn-sopro`.
- Passar em `tests/sons.py` de verdade, atualizar a ficha e pedir o ok do Léo na luta.

## Versões com o tigre

`tigre.py` corta três trechos da gravação e os toca mais devagar, com o mesmo tigre mais grave por baixo. Não há som sintetizado.

| Versão | Velocidade | Camada grave | Peso no jogo |
|---|---|---|---|
| Tigre de verdade | natural | não | 103 KB |
| Tigre gigante | 0,76 | 0,50 | 134 KB |
| Dragão | 0,62 | 0,42 | 164 KB |

**Falta conferir:** os botões da página no navegador, o compressor do jogo (`python mesa.py --mesa` e `python pagina.py`) e, de ouvido, se as versões mais lentas lembram ronco. A oscilação grave do volume é de 0,18 a 0,24, contra cerca de 0,10 no rugido de hoje.

**Ao ligar ao jogo:** o padrão diz que todo som é uma receita sem gravação. O rugido será a primeira exceção, então registrar isso no padrão junto com o ok do Léo.

## Origem da gravação

- **Arquivo:** [439280_schots_angry-tiger.wav](https://commons.wikimedia.org/wiki/File:439280_schots_angry-tiger.wav), de schots, publicado antes no [Freesound](https://freesound.org/people/schots/sounds/439280/).
- **Licença:** CC0 1.0, uso livre sem citar o autor. Conferida na página em 25/12/2026.
- **Baixado em** 25/12/2026, com ok do Léo, para `gravacoes/tigre-schots-439280.wav`. Fica fora do git. SHA-1 `d23e3cd7a0a8348c88313cd9f252eaff1740fea2`, igual ao da página.
- Urso-pardo e leão não foram baixados nem liberados.
