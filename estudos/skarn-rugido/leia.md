# Rugido do Skarn, em estudo

Em 25/12/2026 o Léo pediu um rugido mais parecido com o de um dragão de verdade. Foi o segundo pedido, então a abordagem mudou. Nada aqui está no jogo.

Para ouvir, abra `ouvir.html`.

**Resultado:** o Léo ouviu e reprovou as quatro versões no mesmo dia: todas soam chiadas e longe de boa qualidade. O próximo passo é a versão com gravações reais de animais, à espera do ok dele para baixar os arquivos.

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

## Gravações reais, nada baixado

Todas pedem o ok do Léo antes de baixar.

| Som | Licença | Conta |
|---|---|---|
| [Tigre, schots](https://commons.wikimedia.org/wiki/File:439280_schots_angry-tiger.wav) | CC0 | não |
| [Urso-pardo, Yellowstone](https://commons.wikimedia.org/wiki/File:Yellowstone_sound_library_-_Grizzly_Bear_vocalizations_-_001.mp3) | domínio público | não |
| [Lionroar.wav](https://commons.wikimedia.org/wiki/File:Lionroar.wav) | CC BY 4.0, a confirmar na página | não |
| [Leões, craigsmith](https://freesound.org/people/craigsmith/sounds/437980/) | CC0 | sim |
