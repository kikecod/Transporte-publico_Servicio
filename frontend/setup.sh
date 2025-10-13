#!/bin/bash

echo "====================================="
echo "   Sistema Puma Katari - Frontend"
echo "====================================="
echo

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "Error: Node.js no está instalado."
    echo "Por favor instala Node.js desde https://nodejs.org/"
    exit 1
fi

echo "Node.js detectado: $(node --version)"
echo

echo "Instalando dependencias..."
echo

# Instalar dependencias
npm install

if [ $? -ne 0 ]; then
    echo
    echo "Error al instalar dependencias."
    exit 1
fi

echo
echo "====================================="
echo "   Dependencias instaladas correctamente"
echo "====================================="
echo
echo "El frontend está listo para ejecutarse."
echo
echo "Para iniciar el servidor de desarrollo:"
echo "  npm start"
echo
echo "La aplicación se abrirá en http://localhost:3000"
echo
echo "IMPORTANTE: Asegúrate de que el backend esté"
echo "ejecutándose en http://localhost:5001"
echo