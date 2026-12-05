# REEVA — Upcycled streetwear from Panamá

Sitio web de REEVA: conecta a quienes donan ropa, a diseñadores emergentes y a compradores conscientes. Cada prenda es única ("one of one").

Sitio estático (HTML, CSS y JavaScript) publicado con GitHub Pages. Las cuentas usan Firebase.

## Qué incluye

- **Home**, **About**, **Blog**, **FAQ**, **Privacy** y **Terms**.
- **Marketplace**: piezas con filtros, favoritos, búsqueda y bolsa de compras.
- **Collections Centers**: closet interactivo y mapa 3D de puntos de donación (`mapa/`).
- **Cuentas**: inicio de sesión con correo o Google, con rol Client o Designer, y perfiles (`profile.html`, `u.html`).
- **Kit de costura**: botón de aguja en el menú para coser y estampar sobre la página.

## Estructura

```
index.html, collection-centers.html, about-reeva.html, marketplace.html, blog.html ...
css/       estilos (variables.css tiene colores y tipografía)
js/        scripts (products.js tiene el catálogo; account.js, el login)
mapa/      mapa 3D (puntos en data/lugares.js)
costura/   kit de costura
img/       imágenes en WebP
```
