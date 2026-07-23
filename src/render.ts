import type { Article } from "./types";
import { CATEGORY_ORDER } from "./seed";

const WHATSAPP_NUMBER = "50683621785";

export const CATEGORY_COLOR: Record<string, string> = {
  "Área de lavandería": "#4fa8d9",
  "Área de cocina": "#e8b13b",
  "Área de oficina": "#4fae6b",
  "Dormitorio": "#d97fae",
  "Otros": "#d94f3d",
};

export const CATEGORY_SLUG: Record<string, string> = {
  "Área de lavandería": "lavanderia",
  "Área de cocina": "cocina",
  "Área de oficina": "oficina",
  "Dormitorio": "dormitorio",
  "Otros": "otros",
};

export const CATEGORY_LABEL_SHORT: Record<string, string> = {
  "Área de lavandería": "Lavandería",
  "Área de cocina": "Cocina",
  "Área de oficina": "Oficina",
  "Dormitorio": "Dormitorio",
  "Otros": "Otros",
};

export function esc(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function formatPrice(n: number): string {
  return "₡" + n.toLocaleString("es-CR");
}

// Rutas subidas desde el admin viven en KV y se sirven vía /uploads/<id>;
// las rutas sembradas son archivos estáticos en /img/<archivo>.
export function imgSrc(name: string): string {
  if (name.startsWith("uploads/")) return "/" + name;
  return "/img/" + name;
}

export function descriptionHtml(desc: string): string {
  return esc(desc)
    .split("\n")
    .map((line) => line.replace(/^([A-ZÁÉÍÓÚÑ][a-záéíóúñA-ZÁÉÍÓÚÑ ]*:)/, "<strong>$1</strong>"))
    .join("<br/>");
}

function waLink(nombre: string): string {
  const text = encodeURIComponent(`Hola, quiero consultar por: ${nombre}`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

function carousel(a: Article): string {
  const imgs = a.imagenes.length ? a.imagenes : [];
  const imagesJson = esc(JSON.stringify(imgs.map(imgSrc)));
  if (imgs.length <= 1) {
    const src = imgs[0] ? imgSrc(imgs[0]) : "";
    return `
      <div class="carousel single">
        <img src="${esc(src)}" alt="${esc(a.nombre)}" loading="lazy"
          data-lightbox-open data-images="${imagesJson}" data-index="0" data-nombre="${esc(a.nombre)}" />
        ${a.vendido ? `<div class="sold-badge">VENDIDO</div>` : ""}
      </div>`;
  }
  const slides = imgs
    .map(
      (img, i) => `
      <div class="slide">
        <img src="${esc(imgSrc(img))}" alt="${esc(a.nombre)}" loading="lazy"
          data-lightbox-open data-images="${imagesJson}" data-index="${i}" data-nombre="${esc(a.nombre)}" />
      </div>`
    )
    .join("");
  const dots = imgs.map((_, i) => `<span class="dot" data-dot="${i}"></span>`).join("");
  return `
    <div class="carousel multi">
      <div class="track">${slides}</div>
      <button class="car-arrow prev" type="button" aria-label="Anterior">&#8249;</button>
      <button class="car-arrow next" type="button" aria-label="Siguiente">&#8250;</button>
      <div class="dots">${dots}</div>
      ${a.vendido ? `<div class="sold-badge">VENDIDO</div>` : ""}
    </div>`;
}

function articleCard(a: Article): string {
  return `
    <article class="card" data-id="${esc(a.id)}">
      ${carousel(a)}
      <div class="card-body">
        <div class="card-top">
          <h3 class="nombre">${esc(a.nombre)}</h3>
          <span class="precio">${formatPrice(a.precio)}</span>
        </div>
        <button class="toggle-details" type="button" data-toggle>Ver detalles</button>
        <div class="desc" hidden>
          <p>${descriptionHtml(a.descripcion)}</p>
          <a class="desc-whatsapp" href="${waLink(a.nombre)}" target="_blank" rel="noopener">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.42 1.32 4.9L2 22l5.32-1.4a9.9 9.9 0 0 0 4.72 1.2h.01c5.46 0 9.9-4.45 9.9-9.9C21.95 6.45 17.5 2 12.04 2Zm0 18.06h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.15.83.84-3.07-.2-.32a8.14 8.14 0 0 1-1.26-4.35c0-4.52 3.69-8.2 8.26-8.2 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.8c0 4.52-3.69 8.22-8.24 8.22Zm4.5-6.16c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.45-1.37-1.7-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.23.25-.86.84-.86 2.05 0 1.2.88 2.37 1 2.53.12.17 1.73 2.64 4.2 3.7.59.25 1.05.4 1.41.52.59.19 1.13.16 1.55.1.47-.07 1.46-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.28Z"/>
            </svg>
            Consultar este artículo
          </a>
        </div>
      </div>
    </article>`;
}

const BASE_STYLES = `
  :root {
    --cream: #efe6da;
    --red: #d94f3d;
    --ink: #2b2420;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: 'Poppins', 'Segoe UI', sans-serif;
    background: var(--cream);
    color: var(--ink);
  }
  h1, h2, h3 { font-family: 'Quicksand', 'Poppins', sans-serif; margin: 0; }
  a { color: inherit; }
  img { max-width: 100%; display: block; }

  .topbar { background: var(--red); position: sticky; top: 0; z-index: 20; color: #fff; }
  .topbar .location {
    display: flex; align-items: center; gap: 6px;
    font-size: 13px; padding: 8px 14px; opacity: 0.95;
  }
  .cat-nav { display: flex; gap: 8px; overflow-x: auto; padding: 0 10px 10px; scrollbar-width: none; }
  .cat-nav::-webkit-scrollbar { display: none; }
  .chip {
    flex: 0 0 auto; background: rgba(255,255,255,0.16); color: #fff;
    border: none; border-radius: 999px; padding: 8px 14px; font-size: 13px;
    font-weight: 600; text-decoration: none; white-space: nowrap;
  }

  .hero { background: var(--cream); padding: 24px 16px 10px; text-align: center; }
  .icon-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 6px;
    max-width: 420px;
    margin: 0 auto 18px;
  }
  .icon-grid .tile { border-radius: 10px; overflow: hidden; background: #ddd; aspect-ratio: 1; }
  .icon-grid .tile img { width: 100%; height: 100%; object-fit: cover; }
  .tile-cama { grid-column: 1; grid-row: 1; }
  .tile-flor { grid-column: 2; grid-row: 1; }
  .tile-lampara { grid-column: 3; grid-row: 1 / 3; }
  .tile-refri { grid-column: 4; grid-row: 1; }
  .tile-silla { grid-column: 5; grid-row: 1; }
  .tile-cocina { grid-column: 1 / 3; grid-row: 2; }
  .tile-lavadora { grid-column: 4; grid-row: 2; }
  .tile-star { grid-column: 5; grid-row: 2; background: var(--red); }

  .hero h1 { color: var(--red); font-size: 28px; font-weight: 800; letter-spacing: 0.5px; }
  .hero .subtitle { font-size: 15px; margin-top: 6px; }
  .hero .contact { font-size: 13px; margin-top: 10px; opacity: 0.85; }

  .cat-section { padding: 20px 14px 6px; scroll-margin-top: 96px; }
  .cat-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 14px;
  }
  .cat-header h2 { color: var(--red); font-size: 21px; font-weight: 800; text-transform: uppercase; }
  .cat-header img.star { width: 34px; height: 34px; }

  .grid-cards {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
  }
  @media (min-width: 640px) { .grid-cards { grid-template-columns: 1fr 1fr; } }
  @media (min-width: 980px) { .grid-cards { grid-template-columns: 1fr 1fr 1fr; } }

  .card {
    background: #fff; border-radius: 14px; overflow: hidden;
    box-shadow: 0 2px 10px rgba(0,0,0,0.08);
  }
  .carousel { position: relative; aspect-ratio: 4/3; background: #eee; }
  .carousel.single img, .carousel .track { width: 100%; height: 100%; }
  .carousel.single img { object-fit: cover; cursor: zoom-in; }
  .carousel .track {
    display: flex; overflow-x: auto; scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
  }
  .carousel .slide { flex: 0 0 100%; scroll-snap-align: start; height: 100%; }
  .carousel .slide img { width: 100%; height: 100%; object-fit: cover; cursor: zoom-in; }
  .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%);
    width: 30px; height: 30px; border-radius: 50%; border: none;
    background: rgba(0,0,0,0.4); color: #fff; font-size: 16px; cursor: pointer;
    opacity: 0; transition: opacity 0.15s;
  }
  .carousel:hover .car-arrow { opacity: 1; }
  .car-arrow.prev { left: 8px; }
  .car-arrow.next { right: 8px; }
  @media (hover: none) { .car-arrow { display: none; } }
  .dots {
    position: absolute; bottom: 8px; left: 0; right: 0;
    display: flex; justify-content: center; gap: 5px;
  }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,0.6); }
  .dot.active { background: #fff; }
  .sold-badge {
    position: absolute; top: 14px; right: -30px; background: var(--red); color: #fff;
    font-weight: 800; font-size: 13px; padding: 4px 40px; transform: rotate(35deg);
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  }

  .card-body { padding: 12px 14px 16px; }
  .card-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .nombre { font-size: 16px; font-weight: 700; }
  .precio { font-size: 15px; font-weight: 800; color: var(--red); white-space: nowrap; }
  .toggle-details {
    margin-top: 8px; background: none; border: none; color: var(--red);
    font-weight: 600; font-size: 13px; padding: 0; cursor: pointer;
  }
  .desc { margin-top: 8px; font-size: 13px; line-height: 1.5; }
  .desc-whatsapp {
    display: inline-flex; align-items: center; gap: 6px; margin-top: 12px;
    background: #25D366; color: #fff; padding: 8px 14px; border-radius: 999px;
    font-size: 13px; font-weight: 600; text-decoration: none;
  }

  .wa-float {
    position: fixed; bottom: 18px; right: 18px; width: 56px; height: 56px;
    border-radius: 50%; background: #25D366; display: flex; align-items: center;
    justify-content: center; box-shadow: 0 4px 14px rgba(0,0,0,0.3); z-index: 15;
  }
  .wa-float svg { width: 28px; height: 28px; fill: #fff; }

  .lightbox {
    position: fixed; inset: 0; background: rgba(0,0,0,0.92); z-index: 100;
    display: none; align-items: center; justify-content: center; flex-direction: column;
  }
  .lightbox.open { display: flex; }
  .lb-img { max-width: 92vw; max-height: 72vh; object-fit: contain; }
  .lb-close, .lb-arrow {
    position: absolute; background: rgba(255,255,255,0.15); border: none; color: #fff;
    border-radius: 50%; cursor: pointer;
  }
  .lb-close { top: 16px; right: 16px; width: 38px; height: 38px; font-size: 20px; }
  .lb-arrow { top: 50%; transform: translateY(-50%); width: 44px; height: 44px; font-size: 22px; }
  .lb-arrow.prev { left: 12px; }
  .lb-arrow.next { right: 12px; }
  .lb-dots { display: flex; gap: 6px; margin-top: 14px; }
  .lb-dots .dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,0.4); }
  .lb-dots .dot.active { background: #fff; }
  .lb-whatsapp {
    margin-top: 16px; display: inline-flex; align-items: center; gap: 8px;
    background: #25D366; color: #fff; padding: 10px 18px; border-radius: 999px;
    font-weight: 700; font-size: 14px; text-decoration: none;
  }

  footer { text-align: center; padding: 30px 16px 60px; font-size: 12px; opacity: 0.7; }
`;

function catNavHtml(): string {
  return CATEGORY_ORDER.map(
    (c) => `<a class="chip" href="#cat-${CATEGORY_SLUG[c]}">${esc(CATEGORY_LABEL_SHORT[c])}</a>`
  ).join("");
}

function heroHtml(): string {
  return `
    <section class="hero">
      <div class="icon-grid">
        <div class="tile tile-cama"><img src="/deco/tile-cama.jpg" alt="" /></div>
        <div class="tile tile-flor"><img src="/deco/tile-flor.jpg" alt="" /></div>
        <div class="tile tile-lampara"><img src="/deco/tile-lampara.jpg" alt="" /></div>
        <div class="tile tile-refri"><img src="/deco/tile-refri.jpg" alt="" /></div>
        <div class="tile tile-silla"><img src="/deco/tile-silla.jpg" alt="" /></div>
        <div class="tile tile-cocina"><img src="/deco/tile-cocina.jpg" alt="" /></div>
        <div class="tile tile-lavadora"><img src="/deco/tile-lavadora.jpg" alt="" /></div>
        <div class="tile tile-star"><img src="/deco/tile-star-bg.jpg" alt="" /></div>
      </div>
      <h1>ARTÍCULOS EN VENTA</h1>
      <p class="subtitle">Electrodomésticos, muebles y hogar</p>
    </section>`;
}

export function renderCatalog(articles: Article[]): string {
  const visible = articles.filter((a) => !a.oculto);
  const byCategory: Record<string, Article[]> = {};
  for (const c of CATEGORY_ORDER) byCategory[c] = [];
  for (const a of visible) {
    if (!byCategory[a.categoria]) byCategory[a.categoria] = [];
    byCategory[a.categoria].push(a);
  }
  for (const c of Object.keys(byCategory)) byCategory[c].sort((x, y) => x.orden - y.orden);

  const sections = CATEGORY_ORDER.filter((c) => byCategory[c] && byCategory[c].length)
    .map((c) => {
      const cards = byCategory[c].map(articleCard).join("");
      return `
      <section class="cat-section" id="cat-${CATEGORY_SLUG[c]}">
        <div class="cat-header">
          <h2>${esc(c)}</h2>
          <img class="star" src="/deco/star.png" alt="" />
        </div>
        <div class="grid-cards">${cards}</div>
      </section>`;
    })
    .join("");

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Artículos en venta</title>
<meta name="description" content="Electrodomésticos, muebles y artículos de hogar en venta." />
<meta property="og:title" content="Artículos en venta" />
<meta property="og:description" content="Electrodomésticos, muebles y hogar en venta." />
<meta property="og:image" content="https://venta-casa-esteban.ventacasa.workers.dev/deco/og-image.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="491" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700;800&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${BASE_STYLES}</style>
</head>
<body>
  <header class="topbar">
    <div class="location">San José, Costa Rica &nbsp;·&nbsp; ${WHATSAPP_NUMBER}</div>
    <nav class="cat-nav">${catNavHtml()}</nav>
  </header>
  ${heroHtml()}
  ${sections}
  <a class="wa-float" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener" aria-label="WhatsApp">
    <svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.42 1.32 4.9L2 22l5.32-1.4a9.9 9.9 0 0 0 4.72 1.2h.01c5.46 0 9.9-4.45 9.9-9.9C21.95 6.45 17.5 2 12.04 2Z"/></svg>
  </a>
  <footer>Página creada para facilitar la consulta de artículos en venta.</footer>

  <div class="lightbox" id="lightbox">
    <button class="lb-close" id="lbClose" type="button">&times;</button>
    <button class="lb-arrow prev" id="lbPrev" type="button">&#8249;</button>
    <img class="lb-img" id="lbImg" src="" alt="" />
    <button class="lb-arrow next" id="lbNext" type="button">&#8250;</button>
    <div class="lb-dots" id="lbDots"></div>
    <a class="lb-whatsapp" id="lbWhatsapp" href="#" target="_blank" rel="noopener">Consultar por WhatsApp</a>
  </div>

<script>
  // --- Carruseles: flechas + arrastre con mouse (desktop) ---
  document.querySelectorAll('.carousel.multi').forEach(function (car) {
    var track = car.querySelector('.track');
    var dots = car.querySelectorAll('.dot');
    function updateDots() {
      var idx = Math.round(track.scrollLeft / track.clientWidth);
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }
    track.addEventListener('scroll', updateDots);
    updateDots();
    var prev = car.querySelector('.car-arrow.prev');
    var next = car.querySelector('.car-arrow.next');
    if (prev) prev.addEventListener('click', function () {
      track.scrollBy({ left: -track.clientWidth, behavior: 'smooth' });
    });
    if (next) next.addEventListener('click', function () {
      track.scrollBy({ left: track.clientWidth, behavior: 'smooth' });
    });
    var isDown = false, startX = 0, startScroll = 0;
    track.addEventListener('mousedown', function (e) {
      isDown = true; startX = e.pageX; startScroll = track.scrollLeft;
      track.style.scrollSnapType = 'none';
    });
    window.addEventListener('mouseup', function () {
      if (!isDown) return;
      isDown = false; track.style.scrollSnapType = 'x mandatory';
      track.scrollTo({ left: Math.round(track.scrollLeft / track.clientWidth) * track.clientWidth, behavior: 'smooth' });
    });
    window.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      track.scrollLeft = startScroll - (e.pageX - startX);
    });
  });

  // --- Ver detalles ---
  document.querySelectorAll('[data-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var desc = btn.nextElementSibling;
      var open = !desc.hidden;
      desc.hidden = open;
      btn.textContent = open ? 'Ver detalles' : 'Ocultar detalles';
    });
  });

  // --- Lightbox ---
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbDots = document.getElementById('lbDots');
  var lbWhatsapp = document.getElementById('lbWhatsapp');
  var curImages = [], curIndex = 0;
  function renderLb() {
    lbImg.src = curImages[curIndex];
    lbDots.innerHTML = '';
    curImages.forEach(function (_, i) {
      var d = document.createElement('span');
      d.className = 'dot' + (i === curIndex ? ' active' : '');
      lbDots.appendChild(d);
    });
  }
  document.querySelectorAll('[data-lightbox-open]').forEach(function (img) {
    img.addEventListener('click', function () {
      curImages = JSON.parse(img.getAttribute('data-images'));
      curIndex = parseInt(img.getAttribute('data-index'), 10) || 0;
      var nombre = img.getAttribute('data-nombre') || '';
      lbWhatsapp.href = 'https://wa.me/${WHATSAPP_NUMBER}?text=' + encodeURIComponent('Hola, quiero consultar por: ' + nombre);
      renderLb();
      lb.classList.add('open');
    });
  });
  document.getElementById('lbClose').addEventListener('click', function () { lb.classList.remove('open'); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
  document.getElementById('lbPrev').addEventListener('click', function () {
    curIndex = (curIndex - 1 + curImages.length) % curImages.length; renderLb();
  });
  document.getElementById('lbNext').addEventListener('click', function () {
    curIndex = (curIndex + 1) % curImages.length; renderLb();
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lb.classList.remove('open');
    if (e.key === 'ArrowLeft') { curIndex = (curIndex - 1 + curImages.length) % curImages.length; renderLb(); }
    if (e.key === 'ArrowRight') { curIndex = (curIndex + 1) % curImages.length; renderLb(); }
  });

  // --- Smooth scroll con offset por barra fija ---
  document.querySelectorAll('.cat-nav a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
</script>
</body>
</html>`;
}

export function renderLogin(error?: string): string {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Admin - Iniciar sesión</title>
<style>
  body { font-family: sans-serif; background: #efe6da; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
  form { background: #fff; padding: 28px; border-radius: 14px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); width: 90%; max-width: 320px; }
  h1 { font-size: 18px; margin: 0 0 16px; color: #d94f3d; }
  label { display: block; font-size: 13px; margin: 12px 0 4px; }
  input { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
  button { width: 100%; margin-top: 18px; padding: 10px; border: none; border-radius: 8px; background: #d94f3d; color: #fff; font-weight: 700; cursor: pointer; }
  .error { color: #d94f3d; font-size: 13px; margin-top: 10px; }
</style>
</head>
<body>
  <form method="POST" action="/api/login">
    <h1>Panel de administración</h1>
    <label>Usuario</label>
    <input type="text" name="user" autocomplete="username" required />
    <label>Contraseña</label>
    <input type="password" name="password" autocomplete="current-password" required />
    <button type="submit">Ingresar</button>
    ${error ? `<div class="error">${esc(error)}</div>` : ""}
  </form>
</body>
</html>`;
}

function adminCategoryOptions(selected?: string): string {
  return CATEGORY_ORDER.map(
    (c) => `<option value="${esc(c)}"${c === selected ? " selected" : ""}>${esc(c)}</option>`
  ).join("");
}

function adminItemHtml(a: Article): string {
  const thumb = a.imagenes[0] ? imgSrc(a.imagenes[0]) : "";
  return `
  <div class="item" data-id="${esc(a.id)}">
    <img class="thumb" src="${esc(thumb)}" alt="" />
    <div class="fields">
      <label>Categoría</label>
      <select data-field="categoria">${adminCategoryOptions(a.categoria)}</select>
      <label>Nombre</label>
      <input type="text" data-field="nombre" value="${esc(a.nombre)}" />
      <label>Precio (₡)</label>
      <input type="number" data-field="precio" value="${a.precio}" />
      <label>Descripción</label>
      <textarea data-field="descripcion" rows="3">${esc(a.descripcion)}</textarea>
      <label class="checkbox"><input type="checkbox" data-field="vendido" ${a.vendido ? "checked" : ""}/> Vendido</label>
      <label class="checkbox"><input type="checkbox" data-field="oculto" ${a.oculto ? "checked" : ""}/> Oculto</label>
      <div class="actions">
        <button type="button" class="save" data-action="save">Guardar</button>
        <button type="button" class="delete" data-action="delete">Eliminar</button>
      </div>
    </div>
  </div>`;
}

export function renderAdmin(articles: Article[]): string {
  const items = articles
    .slice()
    .sort((a, b) => {
      const catDiff = CATEGORY_ORDER.indexOf(a.categoria) - CATEGORY_ORDER.indexOf(b.categoria);
      return catDiff !== 0 ? catDiff : a.orden - b.orden;
    })
    .map(adminItemHtml)
    .join("");

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Admin - Artículos en venta</title>
<style>
  body { font-family: sans-serif; background: #efe6da; margin: 0; padding: 16px; }
  h1 { color: #d94f3d; font-size: 20px; display: flex; justify-content: space-between; align-items: center; }
  .logout { font-size: 13px; background: none; border: 1px solid #d94f3d; color: #d94f3d; border-radius: 6px; padding: 6px 10px; cursor: pointer; }
  .add-toggle {
    display: block; width: 100%; margin: 14px 0; padding: 12px; border: none; border-radius: 10px;
    background: #d94f3d; color: #fff; font-weight: 700; font-size: 14px; cursor: pointer;
  }
  .add-form {
    background: #fff; border-radius: 12px; padding: 16px; margin-bottom: 18px; display: none;
  }
  .add-form.open { display: block; }
  .add-form label { display: block; font-size: 13px; margin: 10px 0 4px; }
  .add-form input, .add-form select, .add-form textarea {
    width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px;
  }
  .previews { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
  .previews img { width: 64px; height: 64px; object-fit: cover; border-radius: 6px; }
  .add-form .checkbox { display: flex; align-items: center; gap: 6px; margin-top: 10px; font-size: 13px; }
  .add-form .checkbox input { width: auto; }
  .add-submit {
    margin-top: 14px; width: 100%; padding: 10px; border: none; border-radius: 8px;
    background: #2b2420; color: #fff; font-weight: 700; cursor: pointer;
  }
  .status { font-size: 13px; margin-top: 8px; }

  .item { background: #fff; border-radius: 12px; padding: 12px; margin-bottom: 12px; display: flex; gap: 12px; }
  .thumb { width: 72px; height: 72px; object-fit: cover; border-radius: 8px; background: #eee; flex: 0 0 auto; }
  .fields { flex: 1; min-width: 0; }
  .fields label { display: block; font-size: 12px; margin: 6px 0 2px; }
  .fields input, .fields select, .fields textarea {
    width: 100%; padding: 7px; border: 1px solid #ddd; border-radius: 6px; font-size: 13px;
  }
  .checkbox { display: inline-flex; align-items: center; gap: 6px; margin-top: 8px; margin-right: 14px; font-size: 13px; }
  .checkbox input { width: auto; }
  .actions { margin-top: 10px; display: flex; gap: 8px; }
  .save { background: #d94f3d; color: #fff; border: none; border-radius: 6px; padding: 8px 14px; font-size: 13px; cursor: pointer; }
  .delete { background: none; border: 1px solid #b33; color: #b33; border-radius: 6px; padding: 8px 14px; font-size: 13px; cursor: pointer; }
</style>
</head>
<body>
  <h1>Panel de administración <button class="logout" id="logout">Cerrar sesión</button></h1>

  <button class="add-toggle" id="addToggle" type="button">Agregar artículo</button>
  <form class="add-form" id="addForm">
    <label>Categoría</label>
    <select id="newCategoria">${adminCategoryOptions()}</select>
    <label>Nombre</label>
    <input type="text" id="newNombre" required />
    <label>Precio (₡)</label>
    <input type="number" id="newPrecio" required />
    <label>Descripción</label>
    <textarea id="newDescripcion" rows="3"></textarea>
    <label>Fotos</label>
    <input type="file" id="newFotos" accept="image/*" multiple />
    <div class="previews" id="newPreviews"></div>
    <label class="checkbox"><input type="checkbox" id="newVendido" /> Vendido</label>
    <label class="checkbox"><input type="checkbox" id="newOculto" /> Oculto</label>
    <button type="button" class="add-submit" id="addSubmit">Guardar artículo</button>
    <div class="status" id="addStatus"></div>
  </form>

  <div id="items">${items}</div>

<script>
  document.getElementById('logout').addEventListener('click', function () {
    fetch('/api/logout', { method: 'POST' }).then(function () { location.href = '/admin'; });
  });

  document.querySelectorAll('.item').forEach(function (item) {
    var id = item.getAttribute('data-id');
    item.querySelector('[data-action="save"]').addEventListener('click', function () {
      var payload = { id: id };
      item.querySelectorAll('[data-field]').forEach(function (f) {
        var field = f.getAttribute('data-field');
        if (f.type === 'checkbox') payload[field] = f.checked;
        else if (field === 'precio') payload[field] = parseInt(f.value, 10) || 0;
        else payload[field] = f.value;
      });
      fetch('/api/articles', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([payload])
      }).then(function (r) { if (r.ok) location.reload(); else alert('Error al guardar'); });
    });
    item.querySelector('[data-action="delete"]').addEventListener('click', function () {
      if (!confirm('¿Eliminar este artículo? Esta acción no se puede deshacer.')) return;
      fetch('/api/articles/' + encodeURIComponent(id), { method: 'DELETE' })
        .then(function (r) { if (r.ok) location.reload(); else alert('Error al eliminar'); });
    });
  });

  document.getElementById('addToggle').addEventListener('click', function () {
    document.getElementById('addForm').classList.toggle('open');
  });

  function resizeImage(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var reader = new FileReader();
      reader.onload = function (e) { img.src = e.target.result; };
      reader.onerror = reject;
      img.onload = function () {
        var maxSide = 1000;
        var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        var canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        canvas.toBlob(function (blob) { resolve(blob); }, 'image/jpeg', 0.82);
      };
      img.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  var pendingFiles = [];
  document.getElementById('newFotos').addEventListener('change', function (e) {
    pendingFiles = Array.from(e.target.files);
    var previews = document.getElementById('newPreviews');
    previews.innerHTML = '';
    pendingFiles.forEach(function (f) {
      var img = document.createElement('img');
      img.src = URL.createObjectURL(f);
      previews.appendChild(img);
    });
  });

  document.getElementById('addSubmit').addEventListener('click', function () {
    var status = document.getElementById('addStatus');
    var nombre = document.getElementById('newNombre').value.trim();
    var precio = parseInt(document.getElementById('newPrecio').value, 10);
    if (!nombre || !Number.isFinite(precio) || precio < 0) {
      status.textContent = 'Completa nombre y precio válidos.';
      return;
    }
    status.textContent = 'Subiendo fotos...';
    Promise.all(pendingFiles.map(function (f) {
      return resizeImage(f).then(function (blob) {
        return fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob })
          .then(function (r) { return r.json(); })
          .then(function (j) { return j.path; });
      });
    })).then(function (paths) {
      status.textContent = 'Guardando artículo...';
      return fetch('/api/articles', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre,
          precio: precio,
          descripcion: document.getElementById('newDescripcion').value,
          categoria: document.getElementById('newCategoria').value,
          imagenes: paths,
          vendido: document.getElementById('newVendido').checked,
          oculto: document.getElementById('newOculto').checked
        })
      });
    }).then(function (r) {
      if (r.ok) location.reload();
      else { status.textContent = 'Error al guardar el artículo.'; }
    }).catch(function () { status.textContent = 'Error al subir fotos.'; });
  });
</script>
</body>
</html>`;
}
