# Himmel — Estudio digital

Landing de **Himmel**: diseño web, desarrollo SaaS, TMS (sistemas de gestión de transporte), diseño gráfico y publicidad.

**Web publicada:** https://supermansincapa.github.io/himmel/

## Estructura

```
index.html          Landing de Himmel
css/style.css       Estilos
js/main.js          Interacciones y datos del porfolio (arrays `webMain`, `webClients`, branding y 3D)
img/thumbs, large   Imágenes de branding y 3D (miniatura / lightbox)
img/web/            Miniaturas de los proyectos web
webs/<slug>/        Cada proyecto web como sitio navegable
```

En el porfolio, los proyectos de **Diseño web** abren la web en una pestaña nueva; los de branding y 3D abren el visor de imágenes. Todas las tarjetas web tienen el mismo formato.

- `webMain` (aparecen primero): 20 landing pages, cada una con temática y estilo propios.
- `webClients` (aparecen al final): trabajos para clientes. DM2GO y Del Río Law Group enlazan a su web oficial. El resto se reconstruyeron como webs funcionales a partir de sus diseños (con una barra de "demo de porfolio", porque ya no tienen web oficial con ese diseño).

## Añadir un proyecto web

1. Crea `webs/<slug>/index.html` (o usa la URL de la web oficial).
2. Añade una miniatura 800×600 en `img/web/<slug>.jpg`.
3. Añade una línea `web('<slug>', 'Nombre', 'Sector', 'Descripción', 'https://url-oficial/')` en `webMain` o `webClients` de `js/main.js`. Sin URL, enlaza a `webs/<slug>/`.

Sitio estático sin dependencias ni proceso de build: se publica con GitHub Pages desde la rama `main`.
