# V Concierge · web

Web de vconcierge.es. Netlify la publica automáticamente con cada cambio en la rama `main`.

- No hay compilación: lo que hay en la carpeta raíz es lo que se publica.
- `netlify/edge-functions/coleccion.js` pone el nombre del hotel en los enlaces `/h/<hotel>`.
- La clave de `config.js` es la publicable (pública por diseño). Nunca subas aquí claves secretas.
