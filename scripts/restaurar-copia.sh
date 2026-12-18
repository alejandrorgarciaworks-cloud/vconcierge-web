#!/usr/bin/env bash
# Restaura una copia cifrada en un proyecto Supabase VACÍO (nuevo o de pruebas). Nunca contra producción.
#
# Uso:
#   bash scripts/restaurar-copia.sh copia.tar.gz.age ~/clave-copias.txt "postgresql://...destino..."
#
# Archivos (fotos, contratos, documentos). En ningún caso quedan sin cifrar en el disco:
#   - Si defines las variables del almacenamiento del proyecto nuevo, se suben directamente a sus buckets
#     desde la carpeta temporal, que se borra al terminar:
#       DEST_PROJECT_REF   referencia del proyecto nuevo (la que va en su URL)
#       DEST_S3_REGION     región de su almacenamiento S3
#       DEST_S3_KEY_ID / DEST_S3_SECRET   clave S3 del proyecto nuevo (Ajustes > Storage > S3)
#   - Si no las defines, se guardan en un archivo CIFRADO con la misma clave de las copias:
#       archivos-restaurados-AAAAMMDD-HHMMSS.tar.gz.age
#     Para subirlo más tarde, define esas variables y ejecuta:
#       bash scripts/restaurar-copia.sh --subir-archivos archivos-restaurados-....tar.gz.age ~/clave-copias.txt
set -euo pipefail
umask 077

# Carpeta temporal privada; en memoria si el sistema lo permite, y se borra siempre al salir.
TMPBASE=/tmp; [ -d /dev/shm ] && [ -w /dev/shm ] && TMPBASE=/dev/shm
WORK=$(mktemp -d "$TMPBASE/vc-restaurar.XXXXXX"); trap 'rm -rf "$WORK"' EXIT

destino_listo() { [ -n "${DEST_PROJECT_REF:-}" ] && [ -n "${DEST_S3_REGION:-}" ] && [ -n "${DEST_S3_KEY_ID:-}" ] && [ -n "${DEST_S3_SECRET:-}" ]; }

subir() { # $1 = carpeta con un subdirectorio por bucket
  case "$DEST_PROJECT_REF" in gqwismkvvzzmpxkjrjzh) echo "Ese es el almacenamiento de producción. Usa el proyecto nuevo."; exit 1;; esac
  export RCLONE_CONFIG_DEST_TYPE=s3 RCLONE_CONFIG_DEST_PROVIDER=Other \
         RCLONE_CONFIG_DEST_ENDPOINT="https://${DEST_PROJECT_REF}.storage.supabase.co/storage/v1/s3" \
         RCLONE_CONFIG_DEST_REGION="$DEST_S3_REGION" \
         RCLONE_CONFIG_DEST_ACCESS_KEY_ID="$DEST_S3_KEY_ID" \
         RCLONE_CONFIG_DEST_SECRET_ACCESS_KEY="$DEST_S3_SECRET" \
         RCLONE_CONFIG_DEST_FORCE_PATH_STYLE=true
  for b in "$1"/*/; do
    b=$(basename "$b")
    rclone copy "$1/$b" "dest:$b" --transfers 8 --quiet
    rclone check "$1/$b" "dest:$b" --one-way --quiet
    echo "  Bucket $b: subido y comprobado."
  done
}

if [ "${1:-}" = "--subir-archivos" ]; then
  ARCH="$2"; CLAVE="$3"
  destino_listo || { echo "Define DEST_PROJECT_REF, DEST_S3_REGION, DEST_S3_KEY_ID y DEST_S3_SECRET."; exit 1; }
  age -d -i "$CLAVE" "$ARCH" | tar -C "$WORK" -xzf -
  subir "$WORK/archivos"
  echo "Archivos subidos. Ya puedes borrar $ARCH si no lo necesitas."
  exit 0
fi

COPIA="$1"; CLAVE="$2"; DESTINO="$3"
case "$DESTINO" in *gqwismkvvzzmpxkjrjzh*) echo "Esa es la base de producción. Usa un proyecto nuevo."; exit 1;; esac
age -d -i "$CLAVE" "$COPIA" | tar -C "$WORK" -xzf -
DIR=$(ls -d "$WORK"/vconcierge-*)
( cd "$DIR" && sha256sum -c --quiet comprobacion.sha256 )
psql --single-transaction --variable ON_ERROR_STOP=1 \
     --file "$DIR/roles.sql" --file "$DIR/esquema.sql" \
     --command 'SET session_replication_role = replica' \
     --file "$DIR/datos.sql" --dbname "$DESTINO"
echo "Base restaurada."

if destino_listo; then
  echo "Subiendo los archivos al proyecto nuevo…"
  subir "$DIR/archivos"
  echo "Archivos restaurados. No queda ninguna copia sin cifrar en este equipo."
else
  SALIDA="$PWD/archivos-restaurados-$(date +%Y%m%d-%H%M%S).tar.gz.age"
  PUB=$(age-keygen -y "$CLAVE")
  tar -C "$DIR" -czf - archivos | age -r "$PUB" -o "$SALIDA"
  echo "Archivos guardados CIFRADOS en: $SALIDA"
  echo "Para subirlos al proyecto nuevo:"
  echo "  DEST_PROJECT_REF=... DEST_S3_REGION=... DEST_S3_KEY_ID=... DEST_S3_SECRET=... \\"
  echo "  bash scripts/restaurar-copia.sh --subir-archivos \"$SALIDA\" \"$CLAVE\""
fi
