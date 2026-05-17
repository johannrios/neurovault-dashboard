/**
 * NeuroVault Dashboard — main.js
 * Actividad 3: Interactividad, accesibilidad y comportamiento UI
 */

'use strict';

/* ═══════════════════════════
   UTILIDADES
═══════════════════════════ */

/** Selecciona un elemento o lanza error */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ═══════════════════════════
   FECHA / HORA EN VIVO
═══════════════════════════ */
function updateClock() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-CO', {
    weekday: 'short', day: 'numeric', month: 'short'
  });
  const timeStr = now.toLocaleTimeString('es-CO', {
    hour: '2-digit', minute: '2-digit'
  });

  const dateEl = $('#liveDate');
  const updateEl = $('#lastUpdate');

  if (dateEl) dateEl.textContent = `${dateStr} · ${timeStr}`;
  if (updateEl) updateEl.textContent = timeStr;
}

updateClock();
setInterval(updateClock, 30_000);

/* ═══════════════════════════
   SIDEBAR — COLAPSAR (DESKTOP)
═══════════════════════════ */
const sidebar        = $('#sidebar');
const sidebarToggle  = $('#sidebarToggle');
const body           = document.body;

let sidebarCollapsed = false;

function setSidebarCollapsed(collapsed) {
  sidebarCollapsed = collapsed;
  body.classList.toggle('sidebar-collapsed', collapsed);
  sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
  sidebarToggle.setAttribute(
    'aria-label',
    collapsed ? 'Expandir menú lateral' : 'Colapsar menú lateral'
  );
  // Guardar preferencia
  try { localStorage.setItem('nv-sidebar', collapsed ? '1' : '0'); } catch {}
}

// Restaurar preferencia
try {
  const saved = localStorage.getItem('nv-sidebar');
  if (saved === '1') setSidebarCollapsed(true);
} catch {}

sidebarToggle?.addEventListener('click', () => setSidebarCollapsed(!sidebarCollapsed));

/* ═══════════════════════════
   SIDEBAR MÓVIL
═══════════════════════════ */
const mobileMenuBtn = $('#mobileMenuBtn');

// Crear overlay dinámicamente
const overlay = document.createElement('div');
overlay.className = 'sidebar-overlay';
overlay.setAttribute('aria-hidden', 'true');
document.body.appendChild(overlay);

function openMobileSidebar() {
  sidebar.classList.add('sidebar--mobile-open');
  overlay.classList.add('active');
  mobileMenuBtn.setAttribute('aria-expanded', 'true');
  mobileMenuBtn.setAttribute('aria-label', 'Cerrar menú');
  // Trap focus dentro del sidebar
  sidebar.querySelector('.nav-link')?.focus();
}

function closeMobileSidebar() {
  sidebar.classList.remove('sidebar--mobile-open');
  overlay.classList.remove('active');
  mobileMenuBtn.setAttribute('aria-expanded', 'false');
  mobileMenuBtn.setAttribute('aria-label', 'Abrir menú');
  mobileMenuBtn.focus();
}

mobileMenuBtn?.addEventListener('click', () => {
  const isOpen = sidebar.classList.contains('sidebar--mobile-open');
  isOpen ? closeMobileSidebar() : openMobileSidebar();
});

overlay.addEventListener('click', closeMobileSidebar);

// Cerrar con Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sidebar.classList.contains('sidebar--mobile-open')) {
    closeMobileSidebar();
  }
});

/* ═══════════════════════════
   NAV LINKS — activo
═══════════════════════════ */
$$('.nav-link').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    // Solo actualizar si no es móvil abierto
    $$('.nav-item').forEach(i => i.classList.remove('nav-item--active'));
    this.closest('.nav-item')?.classList.add('nav-item--active');
    // Cerrar sidebar en móvil tras navegar
    if (window.innerWidth <= 768) closeMobileSidebar();
  });
});

/* ═══════════════════════════
   TABS DEL GRÁFICO
═══════════════════════════ */
$$('.chart-tab').forEach(tab => {
  tab.addEventListener('click', function() {
    const tabs = $$('.chart-tab');
    tabs.forEach(t => {
      t.classList.remove('chart-tab--active');
      t.setAttribute('aria-selected', 'false');
    });
    this.classList.add('chart-tab--active');
    this.setAttribute('aria-selected', 'true');
    // Aquí iría la actualización real de datos del chart
    animateBars();
  });
});

/* ═══════════════════════════
   ANIMAR BARRAS AL CAMBIAR TAB
═══════════════════════════ */
function animateBars() {
  $$('.bar--curr').forEach(bar => {
    const originalH = bar.style.getPropertyValue('--h');
    bar.style.setProperty('--h', '0%');
    requestAnimationFrame(() => {
      setTimeout(() => bar.style.setProperty('--h', originalH), 50);
    });
  });
}

/* ═══════════════════════════
   FILTER CHIPS — tabla
═══════════════════════════ */
$$('.filter-chip').forEach(chip => {
  chip.addEventListener('click', function() {
    $$('.filter-chip').forEach(c => {
      c.classList.remove('filter-chip--active');
      c.setAttribute('aria-pressed', 'false');
    });
    this.classList.add('filter-chip--active');
    this.setAttribute('aria-pressed', 'true');
  });
});

/* ═══════════════════════════
   ORDENAR TABLA — accesibilidad
═══════════════════════════ */
$$('.th-sort').forEach(btn => {
  btn.addEventListener('click', function() {
    const th = this.closest('th');
    const currentSort = th.getAttribute('aria-sort');
    // Resetear otros
    $$('th[aria-sort]').forEach(t => t.setAttribute('aria-sort', 'none'));
    // Alternar
    if (currentSort === 'ascending') {
      th.setAttribute('aria-sort', 'descending');
    } else {
      th.setAttribute('aria-sort', 'ascending');
    }
    // Aquí iría la lógica real de ordenación
  });
});

/* ═══════════════════════════
   CONTRASTE Y ACCESIBILIDAD
   Asegurar foco visible en filas de tabla con teclado
═══════════════════════════ */
$$('tbody tr').forEach(row => {
  row.setAttribute('tabindex', '0');
  row.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      // Simular click / selección
      row.classList.toggle('tr--selected');
    }
  });
});

/* ═══════════════════════════
   BOTONES DE PAGINACIÓN
═══════════════════════════ */
$$('.page-btn:not(:disabled)').forEach(btn => {
  btn.addEventListener('click', function() {
    if (this.classList.contains('page-btn--active')) return;
    $$('.page-btn').forEach(b => {
      b.classList.remove('page-btn--active');
      b.removeAttribute('aria-current');
    });
    this.classList.add('page-btn--active');
    this.setAttribute('aria-current', 'page');
  });
});

/* ═══════════════════════════════════════════════════════════
   DONUT — tooltip hover
   FIX 4: Desacoplamiento de datos — los metadatos (label, pct,
   val) se leen directamente desde atributos data-* definidos en
   cada <circle class="donut-seg"> del HTML, eliminando el
   acoplamiento frágil por índice de array.
═══════════════════════════════════════════════════════════ */

/**
 * Actualiza el texto central del donut SVG.
 * @param {SVGElement} svg   - Elemento raíz del donut.
 * @param {string}     label - Texto de la línea secundaria (canal).
 * @param {string}     pct   - Texto de la línea principal (porcentaje).
 */
function setDonutCenter(svg, label, pct) {
  const centerLabel = svg.querySelector('.donut-center-label');
  const centerSub   = svg.querySelector('.donut-center-sub');
  if (centerLabel) centerLabel.textContent = pct;
  if (centerSub)   centerSub.textContent   = label;
}

/**
 * Restaura el texto central al estado por defecto (total agregado).
 * @param {SVGElement} svg
 */
function resetDonutCenter(svg) {
  const centerLabel = svg.querySelector('.donut-center-label');
  const centerSub   = svg.querySelector('.donut-center-sub');
  if (centerLabel) centerLabel.textContent = '$842k';
  if (centerSub)   centerSub.textContent   = 'total';
}

$$('.donut-seg').forEach(seg => {
  /*
   * FIX 4: los valores se extraen del elemento mismo, no de un array
   * indexado en JS. Añadir/reordenar segmentos en el HTML no rompe
   * esta lógica — cero acoplamiento estructural.
   */
  const label = seg.dataset.label ?? '—';
  const pct   = seg.dataset.pct   ?? '—';
  const val   = seg.dataset.val   ?? '—';

  seg.addEventListener('mouseenter', () => {
    seg.style.filter = 'brightness(1.3)';
    setDonutCenter(seg.closest('svg'), label, pct);
  });

  seg.addEventListener('mouseleave', () => {
    seg.style.filter = '';
    resetDonutCenter(seg.closest('svg'));
  });
});

/* ═══════════════════════════
   RESPONSIVE — escuchar resize
═══════════════════════════ */
let prevWidth = window.innerWidth;

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  // Cerrar sidebar móvil al pasar a desktop
  if (prevWidth <= 768 && w > 768) {
    closeMobileSidebar();
  }
  prevWidth = w;
});

/* ═══════════════════════════
   LOG de inicio (dev)
═══════════════════════════ */
console.log(
  '%cNeuroVault Dashboard%c\nActividad 3 – CSS3 / Flexbox / Grid\n',
  'color:#c8ff00;font-size:1.2rem;font-weight:800;',
  'color:#9aa3b8;font-size:.85rem;'
);
