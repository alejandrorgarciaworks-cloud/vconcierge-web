#!/usr/bin/env bash
# Copia completa de V Concierge: usuarios, base de datos y archivos subidos.
# La ejecuta GitHub Actions (.github/workflows/copia-seguridad.yml). No guarda nada sin cifrar.
set -euo pipefail

for v in SUPABASE_DB_URL SUPABASE_PROJECT_REF SUPABASE_S3_REGION SUPABASE_S3_KEY_ID SUPABASE_S3_SECRET \
         AGE_PUBLIC_KEY R2_ACCOUNT_ID R2_KEY_ID R2_SECRET R2_BUCKET; do
  if [ -z "${!v:-}" ]; then echo "Falta $v: revisa docs/copias-de-seguridad.md"; exit 1; fi
done

STAMP=$(date -u +%Y%m%d-%H%M%S)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
OUT="$WORK/vconcierge-$STAMP"
mkdir -p "$OUT/archivos"

echo "1/4 Base de datos"
supabase db dump --db-url "$SUPABASE_DB_URL" -f "$OUT/roles.sql" --role-only
supabase db dump --db-url "$SUPABASE_DB_URL" -f "$OUT/esquema.sql"
supabase db dump --db-url "$SUPABASE_DB_URL" -f "$OUT/datos.sql" --use-copy --data-only
for f in roles esquema datos; do test -s "$OUT/$f.sql" || { echo "Copia vacía: $f.sql"; exit 1; }; done

echo "2/4 Archivos subidos (fotos, contratos, documentos)"
export RCLONE_CONFIG_SB_TYPE=s3 RCLONE_CONFIG_SB_PROVIDER=Other \
       RCLONE_CONFIG_SB_ENDPOINT="https://${SUPABASE_PROJECT_REF}.storage.supabase.co/storage/v1/s3" \
       RCLONE_CONFIG_SB_REGION="$SUPABASE_S3_REGION" \
       RCLONE_CONFIG_SB_ACCESS_KEY_ID="$SUPABASE_S3_KEY_ID" \
       RCLONE_CONFIG_SB_SECRET_ACCESS_KEY="$SUPABASE_S3_SECRET" \
       RCLONE_CONFIG_SB_FORCE_PATH_STYLE=true
export RCLONE_CONFIG_R2_TYPE=s3 RCLONE_CONFIG_R2_PROVIDER=Cloudflare \
       RCLONE_CONFIG_R2_ENDPOINT="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com" \
       RCLONE_CONFIG_R2_ACCESS_KEY_ID="$R2_KEY_ID" \
       RCLONE_CONFIG_R2_SECRET_ACCESS_KEY="$R2_SECRET" \
       RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true
rclone lsd sb: | awk '{print $NF}' | while read -r b; do
  rclone copy "sb:$b" "$OUT/archivos/$b" --transfers 8 --quiet
done

echo "3/4 Cifrar"
( cd "$OUT" && sha256sum roles.sql esquema.sql datos.sql > comprobacion.sha256 )
tar -C "$WORK" -czf - "vconcierge-$STAMP" | age -r "$AGE_PUBLIC_KEY" -o "$WORK/vconcierge-$STAMP.tar.gz.age"

echo "4/4 Subir a la copia externa"
DEST="r2:${R2_BUCKET}/$(date -u +%Y/%m)/vconcierge-$STAMP.tar.gz.age"
rclone copyto "$WORK/vconcierge-$STAMP.tar.gz.age" "$DEST"
rclone check "$WORK/vconcierge-$STAMP.tar.gz.age" "$(dirname "$DEST")" --one-way --include "vconcierge-$STAMP.tar.gz.age" --quiet
echo "Copia guardada: $DEST ($(du -h "$WORK/vconcierge-$STAMP.tar.gz.age" | cut -f1))"
