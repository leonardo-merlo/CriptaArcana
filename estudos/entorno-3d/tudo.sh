#!/bin/bash
# Refaz tudo sobre a Floresta de agora. bash tudo.sh [largura] [amostras]   Final: 4096 16. Rascunho: 2048 10
# ORIGEM troca a página de origem (padrão: estudos/floresta/floresta.html). Sai floresta-nova.html.
cd "$(dirname "$0")"; B="C:/Users/User/Tools/blender-4.2.0-windows-x64/blender.exe"; O=${ORIGEM:-estudos/floresta/floresta.html}
roda(){ "$B" -b --factory-startup --python-exit-code 1 -P "$@" 2>&1 | grep -v "^Fra\|TBB\|INFO\|^$\|^Blender" ; return ${PIPESTATUS[0]}; }
ORIGEM=$O PYTHONUTF8=1 python campo.py && roda vale.py -- gerado ${1:-4096} ${2:-16} && roda revela.py -- gerado && roda perto.py -- gerado && node ligar-campanha.mjs --planta "../../$O" && node montar.mjs "../../$O"
