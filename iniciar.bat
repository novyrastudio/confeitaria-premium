@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==============================================
echo  Confeitaria Premium - iniciando o site
echo ==============================================
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js nao encontrado. Instale a versao LTS em https://nodejs.org e execute este arquivo de novo.
  pause
  exit /b 1
)
if not exist .env.local (
  copy .env.example .env.local >nul
  echo.
  echo Criei o arquivo .env.local. Abra-o no Bloco de Notas e cole a URL e a chave do Supabase
  echo ^(veja o README^). Depois execute este arquivo novamente.
  notepad .env.local
  pause
  exit /b 0
)
if not exist node_modules (
  echo Instalando dependencias ^(so na primeira vez^)...
  call npm install
  if errorlevel 1 (
    echo Falha ao instalar. Verifique sua internet.
    pause
    exit /b 1
  )
)
echo.
echo O site vai abrir em http://localhost:5173  ^(feche esta janela para parar^)
call npm run dev -- --open
pause
