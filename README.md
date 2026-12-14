# Pollos Kiky — sitio web

Sitio estático (HTML/CSS/JS sin framework) servido como Cloudflare Worker con static assets.

- `public/` — sitio (index, estilos, JS, imágenes y fuentes de marca: Ruina + Signika)
- `wrangler.jsonc` — config del Worker `pollos-kiky`

```bash
npm install
npm run dev      # local
npm run deploy   # producción (requiere CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID)
```

Las promos del día, combos y sucursales están en `public/index.html` y `public/app.js` (lista `P`).
