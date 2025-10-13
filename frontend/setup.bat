@echo off
echo =====================================
echo   Sistema Puma Katari - Frontend
echo =====================================
echo.

REM Verificar si Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js no está instalado.
    echo Por favor instala Node.js desde https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js detectado: 
node --version

echo.
echo Instalando dependencias...
echo.

REM Instalar dependencias
call npm install

if %errorlevel% neq 0 (
    echo.
    echo Error al instalar dependencias.
    pause
    exit /b 1
)

echo.
echo =====================================
echo   Dependencias instaladas correctamente
echo =====================================
echo.
echo El frontend está listo para ejecutarse.
echo.
echo Para iniciar el servidor de desarrollo:
echo   npm start
echo.
echo La aplicación se abrirá en http://localhost:3000
echo.
echo IMPORTANTE: Asegúrate de que el backend esté
echo ejecutándose en http://localhost:5001
echo.
pause