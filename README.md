# NeuroVault · Analytics Dashboard

> **Actividad 3 — Taller práctico: CSS3, Flexbox y Grid**  
> Asignatura: Diseño Web I

---

## Descripción del proyecto

**NeuroVault** es un dashboard administrativo de analítica empresarial que permite visualizar métricas clave de negocio: ingresos, usuarios activos, órdenes y tasas de conversión. Incluye gráficos de barras y de anillos, tabla de transacciones reciente, feed de actividad del sistema y ranking de productos más vendidos.

La estética es **dark editorial / precision-industrial**: tipografía de display con Syne (800), código con Space Mono, acento chartreuse eléctrico `#c8ff00` sobre fondos casi negros `#0a0b0f`. El resultado es visualmente impactante y funcionalmente riguroso.

---

## Tecnologías usadas

| Tecnología | Uso |
|---|---|
| **HTML5 semántico** | `<header>`, `<main>`, `<aside>`, `<footer>`, `<section>`, `<article>`, `<nav>`, `<table>` |
| **CSS Grid** | Layout principal del dashboard (sidebar / header / main / footer con `grid-template-areas`) |
| **Flexbox** | Componentes internos: cards, nav, header, tabla, barras de producto |
| **CSS Custom Properties** | Sistema de design tokens para colores, tipografía, espaciado y transiciones |
| **CSS Transitions / Animations** | Efectos `:hover`, barras animadas (`@keyframes barGrow`, `fadeUp`) |
| **Media Queries** | Breakpoints en 1199px, 768px y 480px |
| **ARIA / Accesibilidad** | `role`, `aria-label`, `aria-current`, `aria-sort`, `aria-expanded`, `:focus-visible` |
| **JavaScript (ES6+)** | Sidebar colapsable, menú móvil con overlay, tabs interactivos, paginación, reloj en vivo |
| **Google Fonts** | Syne (display), Space Mono (mono), DM Sans (body) |

---

## Estructura del proyecto

```
dashboard-project/
├── index.html          # Estructura HTML5 semántica
├── styles.css          # CSS completo (Grid, Flexbox, variables, media queries)
├── main.js             # Interactividad JavaScript
├── README.md           # Este archivo
└── evidencias/
    ├── 1980 * 1080 desktop.png
    ├── 768 * 1024 tablet.png
    └── iPhone 12 Pro - mobile.png
```

---

## Decisiones de diseño

### Layout con CSS Grid

El layout principal utiliza `grid-template-areas` con dos columnas (`sidebar` + contenido) y tres filas (`header`, `main`, `footer`). Al colapsar el sidebar, se ajusta `grid-template-columns` vía clase en `<body>` — sin romper el flujo del resto.

```css
body {
  display: grid;
  grid-template-columns: var(--sidebar-w) 1fr;
  grid-template-rows: var(--header-h) 1fr auto;
  grid-template-areas:
    "sidebar  header"
    "sidebar  main"
    "sidebar  footer";
}
```

### Componentes con Flexbox

- Las **tarjetas KPI** usan `flex-direction: column` para apilar etiqueta, valor, delta y sparkline
- La **barra de navegación** usa Flexbox con `gap` para los ítems
- La **fila de analítica** mezcla Grid (para dividir chart/donut) con Flexbox (para las barras internas)

### Sistema de variables CSS

Más de 30 custom properties organizadas en: paleta de color, acentos, semánticos (success/warning/error/info), tipografía, espaciado, radios y transiciones. Esto permite cambiar el tema completo modificando el bloque `:root`.

### Responsividad

| Breakpoint | Comportamiento |
|---|---|
| **≥ 1200px** | Layout de 4 columnas para cards, sidebar completo, analytics en 2 columnas |
| **900–1199px (Tablet)** | Cards en 2×2, analytics en columna única, sidebar reducido a 200px |
| **≤ 768px (Móvil)** | Sidebar se convierte en drawer off-canvas con overlay, grid de cards 2×2, header simplificado |
| **≤ 480px** | Cards en columna única, todas las secciones apiladas |

### Accesibilidad

- Roles ARIA: `role="navigation"`, `role="main"`, `role="banner"`, `role="contentinfo"`, `role="search"`, `role="toolbar"`, `role="status"`
- `aria-label` descriptivo en todos los elementos interactivos
- `aria-current="page"` en el nav activo
- `aria-sort` en columnas ordenables de la tabla
- `aria-expanded` en botones de toggle
- Clase `.sr-only` para texto solo para lectores de pantalla
- `:focus-visible` con `outline` de alto contraste en todos los interactivos
- Contraste WCAG AA verificado: texto primario `#e8eaf0` sobre `#111318` → ratio ~11:1
- Navegación completa por teclado (Tab, Enter, Space, Escape)
- Atributo `alt` y `aria-hidden="true"` en íconos decorativos

---

## Capturas de pantalla

### Desktop (≥ 1200px)
![Dashboard en escritorio](evidencias/desktop.png)

### Tablet (768–1199px)
![Dashboard en tablet](evidencias/tablet.png)

### Móvil (≤ 768px)
![Dashboard en móvil](evidencias/mobile.png)

---

---

## Refactoring v2.5 — Optimizaciones de rendimiento y tipografía

Cambios aplicados según especificación de ingeniería senior:

| # | Área | Cambio |
|---|------|--------|
| **1a** | Tipografía | `Syne` → `Chakra Petch` en `--font-display`. Geométrica neo-grotesca de ancho controlado; elimina distorsión horizontal en pesos 800+. |
| **1b** | Tipografía | `font-variant-numeric: tabular-nums` + `letter-spacing: -0.02em` en `.card__value`, `.td-amount` y `.breakdown-val`. Evita jitter de layout en actualizaciones de métricas en tiempo real. |
| **2** | SVG | `preserveAspectRatio="xMidYMid meet"` en el `<svg>` del donut + `aspect-ratio: 1 / 1` en `.donut-svg`. Garantiza relación 1:1 estricta en cualquier contenedor flexible. |
| **3** | Rendimiento | Eliminada `transition: grid-template-columns` en `body` (causa layout thrashing global). El colapso del sidebar se delega a `transform: translate3d()` + `will-change: transform, width`, ejecutado en la capa de composición GPU. |
| **4** | JavaScript | Eliminado acoplamiento por índice de array en el tooltip del donut. Los metadatos (`data-label`, `data-pct`, `data-val`) se leen directamente desde atributos HTML del `<circle>`. Añadir/reordenar segmentos no requiere tocar JS. |


## Cómo ejecutar

```bash
# Opción 1: Abrir directamente
open index.html

# Opción 2: Con servidor local (recomendado)
npx serve .
# o
python -m http.server 8080
```

---

## Criterios cumplidos

- [x] **Layout avanzado**: CSS Grid con `grid-template-areas` para estructura principal + Flexbox en todos los componentes internos
- [x] **Interactividad visual**: Transiciones, `:hover` con glow, barras animadas con `@keyframes`, sidebar colapsable, tabs, donut interactivo
- [x] **Responsividad**: 4 breakpoints, sidebar se convierte en drawer móvil, cards reorganizan columnas
- [x] **Accesibilidad**: Roles ARIA, contraste WCAG AA, navegación por teclado, `aria-*` en todos los elementos interactivos
- [x] **Calidad del código**: Variables CSS, comentarios detallados por sección, BEM parcial, código organizado en 15 secciones
- [x] **Documentación**: README completo con decisiones de diseño, capturas y estructura del proyecto

---

*© 2026 Diseño Web I — NeuroVault Dashboard*
