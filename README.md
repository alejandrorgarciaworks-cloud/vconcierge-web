# V Concierge

- `web/`: la web vconcierge.es. Netlify la publica sola con cada cambio en la rama `main` (sin compilación).
- `netlify/edge-functions/coleccion.js`: pone el nombre del hotel en los enlaces `/h/<hotel>`.
- `app/`: la app de iPhone, iPad y Mac (Capacitor). Abre la web en vivo con funciones nativas. Ver `app/README.md`.
- `codemagic.yaml`: compila la app en la nube (Codemagic). Un flujo para comprobar que compila sin cuenta de Apple y otro para TestFlight.

La clave de `web/config.js` es la publicable (pública por diseño). Nunca subas aquí claves secretas: van en Supabase o en Codemagic.
