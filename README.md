# Himmel — Estudio digital

Landing de **Himmel**: diseño web, desarrollo SaaS, TMS (sistemas de gestión de transporte), diseño gráfico y publicidad.

**Web publicada:** https://supermansincapa.github.io/himmel/

## Estructura

```
index.html          Landing de Himmel
css/style.css       Estilos
js/main.js          Interacciones y datos del porfolio (array `webClients`, `webConcepts`, branding y 3D)
img/thumbs, large   Imágenes de branding y 3D (miniatura / lightbox)
img/web/            Miniaturas de los proyectos web
webs/<slug>/        Cada proyecto web como sitio real y navegable
```

En el porfolio, los proyectos de **Diseño web** abren el sitio real (`webs/<slug>/`) en una pestaña nueva; los de branding y 3D abren el visor de imágenes.

- **Proyectos reales:** DM2GO, Del Río Law Group, Mindlock, Dicom, Beauty Store, Scrap Foam, Writing Jobs, HQ Parfums y Laptop Battery HQ, reconstruidos como webs funcionales a partir de sus diseños originales (marcados como demo de porfolio, no son los sitios oficiales).
- **Conceptos:** 20 landing pages de marcas ficticias, cada una con temática y estilo propios.

## Añadir un proyecto web

1. Crea `webs/<slug>/index.html`.
2. Añade una miniatura 800×600 en `img/web/<slug>.jpg`.
3. Añade una línea `web('<slug>', 'Nombre', 'Tipo', 'Descripción', 'client' | 'concept')` en `js/main.js`.

Sitio estático sin dependencias ni proceso de build: se publica con GitHub Pages desde la rama `main`.
