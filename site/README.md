# `site/` — playground local

Demo web del player (no es el artefacto npm; eso vive en `dist/`).

| Ruta | Rol |
|------|-----|
| `index.html` | Playground (`?profile=`, `?config=`, `offline=1`) |
| `sw.js` / `offline.html` | Service Worker (scope `/site/`) |
| `favicon.ico` | Favicon multi-resolución |
| `demos/` | Páginas y configs de prueba |

```bash
npm start
# http://localhost:3000/site/?profile=auto
# http://localhost:3000/  → redirige a site/ (conserva query)
```

Serví siempre desde la **raíz del repo** para que `../dist/` y `../src/` resuelvan.
