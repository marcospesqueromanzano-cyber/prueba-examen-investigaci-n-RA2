#!/bin/bash
# Instala dependencias y arranca la aplicación
set -e

echo "==> Instalando dependencias..."
pip install -r requirements.txt

echo "==> Iniciando FacturApp en http://localhost:5000"
python app.py
