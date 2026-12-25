#!/bin/bash
# Refaz a foto do vale e a página. bash tudo.sh [largura] [amostras]   Final: 4096 40
cd "$(dirname "$0")"; B="C:/Users/User/Tools/blender-4.2.0-windows-x64/blender.exe"; L=${1:-4096}; N=${2:-40}
roda(){ "$B" -b --factory-startup --python-exit-code 1 -P "$@" 2>&1 | grep -v "^Fra\|TBB\|INFO\|^$\|^Blender" ; return ${PIPESTATUS[0]}; }
roda vale.py -- gerado $L $N && roda revela.py -- gerado && roda perto.py -- gerado && node montar.mjs
