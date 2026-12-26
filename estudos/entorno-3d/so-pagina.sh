#!/bin/bash
# Monta a página de novo sobre a Floresta de agora, sem refazer a foto. Serve quando a planta do mapa não mudou. Avisa e para se mudou.
# bash so-pagina.sh          usa as peças prontas
# bash so-pagina.sh pecas    refaz também a cor e as peças 3D no Blender
cd "$(dirname "$0")"; B="C:/Users/User/Tools/blender-4.2.0-windows-x64/blender.exe"; O=${ORIGEM:-estudos/floresta/floresta.html}
roda(){ "$B" -b --factory-startup --python-exit-code 1 -P "$@" 2>&1 | grep -v "^Fra\|TBB\|INFO\|^$\|^Blender" ; return ${PIPESTATUS[0]}; }
ORIGEM=$O PYTHONUTF8=1 python campo.py gerado/campo-agora.json || exit 1
cmp -s campo.json gerado/campo-agora.json || { echo "A planta do mapa mudou. Rode: bash tudo.sh"; exit 1; }
if [ "$1" = pecas ]; then roda revela.py -- gerado && roda perto.py -- gerado || exit 1; fi
node montar.mjs "../../$O"
