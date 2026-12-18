# Copias de seguridad de V Concierge · guía de activación

Todo está preparado y **dormido**. Nada se ejecuta ni cuesta dinero hasta que sigas estos pasos.
Ninguna clave se pega en el chat: van solo en los paneles de Supabase, Cloudflare y GitHub.

## Qué protege cada capa

| Capa | Qué guarda | Para qué sirve | Coste |
|---|---|---|---|
| Copia diaria de Supabase (ya incluida en Pro) | Base de datos, 1 copia al día, 7 días | Volver al estado de ayer | Incluido |
| Recuperación a cualquier minuto (PITR) | Base de datos, minuto a minuto, 7 días | Deshacer un borrado o error de hace 20 minutos | 100 $/mes + servidor Small |
| Copia externa cifrada (GitHub → Cloudflare R2) | Base de datos **y archivos subidos** (fotos, contratos, DNI de empleados) | Si se pierde la cuenta de Supabase o hay un ataque | 5–20 €/mes |

Importante: las copias de Supabase **no incluyen los archivos** de los buckets (fotos de servicios, contratos firmados, documentos). Solo la copia externa los guarda.

## Paso 1 · Recuperación a cualquier minuto (cuando haya clientes reales)

1. Supabase → proyecto → **Settings → Compute and Disk** → subir a **Small**.
2. **Settings → Add-ons → Point in Time Recovery** → 7 días.
3. Comprobar en **Database → Backups** que aparece «Point in time».

## Paso 2 · Clave de cifrado (una sola vez, en tu ordenador)

1. Instalar `age` (Mac: `brew install age`; Windows: descargar de github.com/FiloSottile/age).
2. `age-keygen -o clave-copias-vconcierge.txt` → muestra una línea `Public key: age1...`
3. Guardar el archivo en 1Password **y** en un USB fuera de la oficina. **Sin este archivo las copias no se pueden abrir.**
4. La línea `age1...` es la clave pública: esa sí va a GitHub (no es secreta).

## Paso 3 · Almacén externo (Cloudflare R2)

1. Cloudflare → **R2** → Create bucket `vconcierge-copias`, ubicación **EU** (jurisdicción europea, RGPD).
2. Bucket → Settings → **Object lifecycle rules** → borrar objetos de más de **90 días**.
3. R2 → **Manage API tokens** → Create token, permiso *Object Read & Write*, solo ese bucket. Anotar Access Key ID, Secret y Account ID directamente en GitHub (paso 5).

## Paso 4 · Accesos de Supabase

1. **Connect** (arriba) → **Session pooler** → copiar la cadena `postgresql://postgres.gqwismkvvzzmpxkjrjzh:[CONTRASEÑA]@...:5432/postgres` con la contraseña de la base.
2. **Storage → Settings → S3 Connection** → anotar la **región** → *New access key* → Access key ID y Secret.

## Paso 5 · GitHub (repositorio vconcierge-web)

Settings → Secrets and variables → Actions.

**Secrets** (ocultos): `SUPABASE_DB_URL`, `SUPABASE_S3_KEY_ID`, `SUPABASE_S3_SECRET`, `R2_ACCOUNT_ID`, `R2_KEY_ID`, `R2_SECRET`

**Variables**: `SUPABASE_S3_REGION`, `AGE_PUBLIC_KEY` (la línea age1...), `R2_BUCKET` = `vconcierge-copias`, y por último `BACKUP_ENABLED` = `true`

## Paso 6 · Primera copia y comprobación

1. GitHub → **Actions → Copia de seguridad externa → Run workflow**.
2. Debe terminar en verde (2–5 minutos) y en R2 aparece `2027/01/vconcierge-....tar.gz.age`.
3. A partir de ahí se hace sola cada noche a las 04:17. Si falla, GitHub envía un email.

## Paso 7 · Simulacro de restauración (cada 3 meses)

Una copia que nunca se ha restaurado no es una copia. Con un proyecto Supabase **de pruebas, vacío**:

```
bash scripts/restaurar-copia.sh copia.tar.gz.age clave-copias-vconcierge.txt "postgresql://...proyecto-de-pruebas..."
```

El script se niega a restaurar sobre producción. Los archivos (fotos y documentos) nunca quedan sin cifrar en el disco:

- Si antes defines `DEST_PROJECT_REF`, `DEST_S3_REGION`, `DEST_S3_KEY_ID` y `DEST_S3_SECRET` del proyecto de pruebas, el script los sube directamente a sus buckets y los comprueba.
- Si no, los guarda cifrados con la misma clave en `archivos-restaurados-….tar.gz.age`. Para subirlos después: `bash scripts/restaurar-copia.sh --subir-archivos archivos-restaurados-….tar.gz.age clave-copias-vconcierge.txt` con esas cuatro variables definidas.

La carpeta temporal se crea en memoria cuando el sistema lo permite y se borra siempre al terminar. Anotar fecha y resultado en el registro de actividad.

## Archivos

- `.github/workflows/copia-seguridad.yml` · programación diaria (dormida sin `BACKUP_ENABLED`)
- `scripts/copia-seguridad.sh` · copia, cifra y sube
- `scripts/restaurar-copia.sh` · restaura en un proyecto vacío
