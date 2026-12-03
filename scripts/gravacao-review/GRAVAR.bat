@echo off
rem Grava o fluxo do painel em 1080p (ver README.md). Uso: GRAVAR.bat   ou   GRAVAR.bat --dry-run
chcp 65001 >nul
title Gravacao GuaraTracking
color 1F
mode con cols=90 lines=16
set "FRONT=%~dp0..\..\src\frontend"
set "SCRIPT=%~dp0cena.cjs"
set "OK="
for /l %%i in (1,1,2) do if not defined OK (
  for /f %%c in ('curl -s -o nul -w "%%{http_code}" --max-time 3 http://127.0.0.1:5178/') do if "%%c"=="200" set "OK=1"
)
if not defined OK (
  echo Subindo o painel na porta 5178...
  start "painel5178" /min cmd /c "cd /d "%FRONT%" && set VITE_DATA_SOURCE=mqtt&& set VITE_MQTT_SOMENTE_DISPOSITIVO=1&& set VITE_ALARME_AUTOMATICO=0&& npx vite --host 127.0.0.1 --port 5178 --strictPort"
  for /l %%i in (1,1,40) do if not defined OK (
    timeout /t 1 /nobreak >nul
    for /f %%c in ('curl -s -o nul -w "%%{http_code}" --max-time 3 http://127.0.0.1:5178/') do if "%%c"=="200" set "OK=1"
  )
)
if not defined OK echo O painel nao respondeu em 40 s (avance mesmo assim e veja o erro).
cd /d "%FRONT%"
node "%SCRIPT%" --url http://127.0.0.1:5178 --contagem 10 --espera 60 --nome cena %*
echo.
echo Terminou. Aperte uma tecla para fechar.
pause >nul
