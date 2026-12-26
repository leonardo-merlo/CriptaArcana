@echo off
pushd "%~dp0" || exit /b 1
node build.mjs --lab
if errorlevel 1 (
  echo Falha ao gerar o laboratorio. Confira o Node.js e os arquivos da pasta.
  pause
  popd
  exit /b 1
)
start "" "laboratorio.html"
popd
