#!/usr/bin/env bash
# Restaura una copia cifrada en una base de datos VACÍA (un proyecto Supabase nuevo o de pruebas).
# Uso:  bash scripts/restaurar-copia.sh copia.tar.gz.age ~/clave-copias.txt "postgresql://...destino..."
# Nunca la lances contra la base de datos de producción.
set -euo pipefail
COPIA="$1"; CLAVE="$2"; DESTINO="$3"
case "$DESTINO" in *gqwismkvvzzmpxkjrjzh*) echo "Esa es la base de producción. Usa un proyecto nuevo."; exit 1;; esac
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
age -d -i "$CLAVE" "$COPIA" | tar -C "$WORK" -xzf -
DIR=$(ls -d "$WORK"/vconcierge-*)
( cd "$DIR" && sha256sum -c comprobacion.sha256 )
psql --single-transaction --variable ON_ERROR_STOP=1 \
     --file "$DIR/roles.sql" --file "$DIR/esquema.sql" \
     --command 'SET session_replication_role = replica' \
     --file "$DIR/datos.sql" --dbname "$DESTINO"
# Los archivos (fotos, contratos, documentos) se guardan fuera de la carpeta temporal,
# porque esta se borra al terminar. Contienen datos personales SIN cifrar: bórralos después.
SALIDA="$PWD/archivos-restaurados-$(date +%Y%m%d-%H%M%S)"
mv "$DIR/archivos" "$SALIDA"
echo "Base restaurada."
echo "Archivos de la copia en: $SALIDA"
echo "Súbelos a los buckets del mismo nombre del proyecto nuevo (panel de Supabase o rclone) y después borra esa carpeta: no está cifrada."
