# AVAL · Sitio de práctica (SED International)

Sitio de práctica de **AVAL**, la solución BPM de aprobaciones internas de SED International.

> ⚠️ **Todo es ficticio.** El catálogo, los costos y los tiempos son simulados. El pago **siempre** es simulado: no hay pasarela, no se cobra nada y solo se acepta la tarjeta de prueba `4242 4242 4242 4242`. Nada de lo que se escribe en la demo sale del navegador.

## Qué tiene

| Parte | Dónde |
|---|---|
| Landing (hero, beneficios, proceso) | `public/index.html` + `public/styles.css` |
| Catálogo conectado a Supabase | `public/app.js` → tabla `catalogo_items` |
| Demo: solicitud → pago simulado → comprobante PDF | `public/app.js` |
| Configuración pública (URL + llave publishable) | `public/config.js` |
| Esquema y datos de la base de datos | `supabase/migrations/` |

## Seguridad de la base de datos

- **RLS activado** en `catalogo_items`.
- Única política: `SELECT` para `anon` y `authenticated` (solo lectura pública).
- `INSERT / UPDATE / DELETE` **revocados** al público. Los datos de práctica se cargan por una conexión privilegiada (panel de Supabase o SQL con rol de servicio), nunca abriendo inserción pública.
- La llave de `config.js` es la *publishable*: es pública por diseño. **Nunca** subir la llave `service_role`/secreta.

## Despliegue

Sitio estático en Render:
- Build command: `echo "sitio estatico"`
- Publish directory: `public`
- Auto-deploy: activado en cada push a `main`.

## Correr en tu computador

```bash
cd public && python3 -m http.server 8080
# abre http://localhost:8080
```

---
SED International · TD&S · Sitio de práctica, información no real.
