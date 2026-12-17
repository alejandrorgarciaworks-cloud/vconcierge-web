# V Concierge · App para iPhone, iPad, Mac y Apple Vision Pro

App nativa de iPhone (Capacitor 9) que abre https://vconcierge.es con funciones del teléfono:
avisos push nativos de Apple (APNs), pantalla de inicio y colores de la marca, cámara y fotos para subir
documentos a las reservas, página propia sin conexión y apertura de enlaces externos (WhatsApp, email) fuera de la app.

- Identificador: `es.vconcierge.app` (el mismo que la app de Android).
- App universal: iPhone (en vertical) e iPad (en cualquier orientación y en pantalla dividida), iOS/iPadOS 16 o superior.
  La misma app funciona en los Mac con chip de Apple («Diseñada para iPad») y en Apple Vision Pro: se activa en App Store Connect → Precios y disponibilidad.
  No es posible en Apple Watch ni Apple TV (no tienen navegador para mostrar la web).
- La web es la misma que vconcierge.es: lo que se publica en Netlify aparece en la app sin enviar versiones nuevas.
  Solo hace falta compilar otra vez si se cambia algo nativo (icono, permisos, plugins).

## Compilar sin Mac (Codemagic)
1. La app ya está en el repositorio vconcierge-web (carpeta `app/`), y `codemagic.yaml` está en la raíz.
2. En codemagic.io, entra con GitHub y añade el repositorio. Codemagic lee `codemagic.yaml`.
3. Añade la clave de API de App Store Connect (Integrations → App Store Connect) con el nombre «V Concierge ASC».
4. Pon en `codemagic.yaml` el ID de Apple de la app (APP_STORE_APPLE_ID). Sin cuenta de Apple ya se puede lanzar «Comprobar que compila».
5. Lanza el flujo «V Concierge iOS · TestFlight». Al terminar, la app aparece en TestFlight.

## Avisos push
La función `push-send` de Supabase envía a los iPhone con la clave de APNs de Apple. Secretos en
Supabase → Edge Functions → Secrets: `APNS_KEY_P8` (contenido del archivo .p8), `APNS_KEY_ID`, `APNS_TEAM_ID`.
Sin esos secretos, los avisos de iPhone simplemente no se envían (el resto sigue funcionando).

## Cambiar algo nativo
- Icono: `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png` (1024 × 1024, sin transparencia).
- Pantalla de inicio: `ios/App/App/Assets.xcassets/Splash.imageset/`.
- Permisos (textos de cámara y fotos): `ios/App/App/Info.plist`.
- Versión: `MARKETING_VERSION` en `ios/App/App.xcodeproj/project.pbxproj` (el número de compilación lo pone Codemagic).
