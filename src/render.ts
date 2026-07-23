import type { Article } from "./types";
import { CATEGORY_ORDER } from "./seed";

const WHATSAPP_NUMBER = "50683621785";

export const CATEGORY_COLOR: Record<string, string> = {
  "Área de lavandería": "#f0cf5f",
  "Área de cocina": "#f2a49a",
  "Área de oficina": "#6fae8c",
  "Dormitorio": "#f6c9d9",
  "Otros": "#f0cf5f",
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

const WA_SVG_PATH =
  "M20.52 3.48A11.94 11.94 0 0 0 12.04 0C5.46 0 .13 5.33.13 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.29-1.65a11.86 11.86 0 0 0 5.75 1.47h.01c6.58 0 11.91-5.33 11.91-11.91 0-3.18-1.24-6.17-3.44-8.43zM12.05 21.6h-.01a9.7 9.7 0 0 1-4.94-1.35l-.35-.21-3.73.98.99-3.63-.23-.37a9.66 9.66 0 0 1-1.48-5.14c0-5.35 4.35-9.7 9.7-9.7a9.63 9.63 0 0 1 6.86 2.85 9.63 9.63 0 0 1 2.84 6.86c0 5.35-4.35 9.71-9.65 9.71zm5.32-7.27c-.29-.15-1.72-.85-1.98-.94-.27-.1-.46-.15-.66.15-.2.29-.76.94-.93 1.13-.17.2-.34.22-.63.07-.29-.15-1.22-.45-2.33-1.44-.86-.77-1.44-1.71-1.61-2-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.51-.07-.15-.66-1.59-.9-2.18-.24-.57-.48-.5-.66-.51h-.56c-.2 0-.51.07-.78.37-.27.29-1.02 1-1.02 2.44s1.05 2.83 1.2 3.03c.15.2 2.06 3.15 5 4.41.7.3 1.25.48 1.68.62.7.22 1.34.19 1.85.11.56-.08 1.72-.7 1.97-1.38.24-.68.24-1.26.17-1.38-.07-.13-.26-.2-.55-.35z";

function waSvg(): string {
  return `<svg viewBox="0 0 24 24"><path d="${WA_SVG_PATH}"/></svg>`;
}

export function esc(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Formato "₡ 135 000" (espacio irrompible como separador de miles).
export function formatPrice(n: number): string {
  const s = Math.round(n).toString();
  let out = "";
  let count = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    out = s[i] + out;
    count++;
    if (count % 3 === 0 && i !== 0) out = " " + out;
  }
  return "₡ " + out;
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
  const imgs = a.imagenes;
  if (imgs.length <= 1) {
    const src = imgs[0] ? imgSrc(imgs[0]) : "";
    const imagesJson = esc(JSON.stringify(imgs.map(imgSrc)));
    return `<img src="${esc(src)}" alt="${esc(a.nombre)}" loading="lazy" data-lightbox-open data-images="${imagesJson}" data-index="0" data-nombre="${esc(a.nombre)}" />`;
  }
  const imagesJson = esc(JSON.stringify(imgs.map(imgSrc)));
  const slides = imgs
    .map(
      (img, i) =>
        `<div class="slide"><img src="${esc(imgSrc(img))}" alt="${esc(a.nombre)}" loading="lazy" data-lightbox-open data-images="${imagesJson}" data-index="${i}" data-nombre="${esc(a.nombre)}" /></div>`
    )
    .join("");
  const dots = imgs.map((_, i) => `<span class="dot" data-i="${i}"></span>`).join("");
  return `
    <div class="carousel" data-carousel>
      <div class="slides">${slides}</div>
      <button class="car-arrow prev" type="button" aria-label="Anterior">‹</button>
      <button class="car-arrow next" type="button" aria-label="Siguiente">›</button>
      <div class="dots">${dots}</div>
    </div>
        `;
}

function articleCard(a: Article): string {
  const bg = CATEGORY_COLOR[a.categoria] || "#efe6da";
  return `
    <article class="card ${a.vendido ? "is-sold" : ""}">
      <div class="card-photo" style="background:${bg}">
        ${carousel(a)}
        ${a.vendido ? `<div class="sold-badge">VENDIDO</div>` : ""}
      </div>
      <div class="card-body">
        <h3>${esc(a.nombre)}</h3>
        <p class="price">${
          a.precioAnterior && a.precioAnterior > a.precio
            ? `<span class="price-old">${formatPrice(a.precioAnterior)}</span> `
            : ""
        }${formatPrice(a.precio)}</p>
        <button class="details-toggle" type="button">Ver detalles ▾</button>
        <div class="desc">
          ${descriptionHtml(a.descripcion)}
          <a class="desc-whatsapp" href="${waLink(a.nombre)}" target="_blank" rel="noopener">
            ${waSvg()}
            Consultar este artículo
          </a>
        </div>
      </div>
    </article>`;
}

const BASE_STYLES = `
  :root { --red: #d94f3d; --cream: #efe6da; --text: #2b2420; --green: #6fae8c; --yellow: #f0cf5f; --pink: #f2a49a; }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html { scroll-behavior: smooth; }
  body { margin: 0; font-family: "Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; background: var(--cream); color: var(--text); }
  h1, h2, h3 { font-family: "Baloo 2", "Poppins", sans-serif; }
  .wrap { max-width: 720px; margin: 0 auto; padding: 0 14px 100px; }

  .topbar { position: sticky; top: 0; z-index: 30; background: var(--red); box-shadow: 0 2px 10px rgba(0,0,0,0.15); }
  .bar { color: white; padding: 9px 14px 7px; text-align: center; font-weight: 600; font-size: 12px; line-height: 1.4; }
  .bar-sep { margin: 0 5px; opacity: 0.6; }
  .cat-nav { border-top: 1px solid rgba(255,255,255,0.25); }
  .cat-nav-scroll { display: flex; gap: 8px; overflow-x: auto; padding: 9px 14px; scrollbar-width: none; }
  .cat-nav-scroll::-webkit-scrollbar { display: none; }
  .chip { flex: none; background: rgba(255,255,255,0.16); color: white; font-weight: 700; font-size: 12.5px; padding: 7px 15px; border-radius: 999px; text-decoration: none; white-space: nowrap; }

  .hero { padding: 20px 0 8px; }
  .icon-grid { display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(2, 1fr); gap: 3px; border-radius: 14px; overflow: hidden; aspect-ratio: 828 / 330; }
  .tile { overflow: hidden; display: flex; }
  .tile img { width: 100%; height: 100%; object-fit: cover; }
  .tile-cama { grid-column: 1; grid-row: 1; }
  .tile-flor { grid-column: 2; grid-row: 1; }
  .tile-lampara { grid-column: 3; grid-row: 1 / 3; }
  .tile-refri { grid-column: 4; grid-row: 1; }
  .tile-silla { grid-column: 5; grid-row: 1; }
  .tile-cocina { grid-column: 1 / 3; grid-row: 2; }
  .tile-lavadora { grid-column: 4; grid-row: 2; }
  .tile-star { grid-column: 5; grid-row: 2; background: var(--red); }

  .hero-text { padding-top: 20px; text-align: left; }
  .hero-text h1 { font-size: 42px; line-height: 0.95; color: var(--red); margin: 0 0 10px; font-weight: 800; letter-spacing: 0.5px; }
  .hero-text h1 span { color: var(--text); font-size: 30px; font-weight: 700; }
  .hero-sub { font-size: 17px; margin: 0 0 18px; line-height: 1.3; }
  .hero-loc, .hero-contact { font-size: 13px; margin: 4px 0; }
  .hero-contact { border-top: 2px solid var(--red); padding-top: 10px; margin-top: 12px; }

  .cat-section { margin-top: 34px; scroll-margin-top: 96px; }
  .cat-section h2 { color: var(--red); font-size: 24px; font-weight: 800; text-transform: uppercase; border-bottom: 2px solid var(--red); padding-bottom: 8px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .cat-section h2 .star { width: 26px; height: 26px; object-fit: contain; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 14px; margin-top: 14px; }
  @media (max-width: 420px) { .grid { grid-template-columns: repeat(2, 1fr); } }

  .card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.08); display: flex; flex-direction: column; }
  .card-photo { position: relative; aspect-ratio: 1 / 1; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .card-photo > img { width: 100%; height: 100%; object-fit: cover; }
  .card.is-sold .card-photo img { filter: grayscale(60%) brightness(0.8); }
  .sold-badge { position: absolute; top: 14px; right: -34px; background: var(--red); color: white; font-weight: 800; font-size: 12px; letter-spacing: 1px; padding: 4px 38px; transform: rotate(35deg); box-shadow: 0 2px 6px rgba(0,0,0,0.3); z-index: 2; }

  .carousel { position: relative; width: 100%; height: 100%; }
  .slides { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; width: 100%; height: 100%; scrollbar-width: none; cursor: grab; }
  .slides::-webkit-scrollbar { display: none; }
  .slide { flex: none; width: 100%; height: 100%; scroll-snap-align: start; }
  .slide img { width: 100%; height: 100%; object-fit: cover; cursor: zoom-in; }
  .card-photo > img[data-lightbox-open] { cursor: zoom-in; }
  .dots { position: absolute; bottom: 8px; left: 0; right: 0; display: flex; justify-content: center; gap: 5px; z-index: 2; }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,0.6); cursor: pointer; }
  .dot.active { background: white; }
  .car-arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 26px; height: 26px; border-radius: 50%; border: none; background: rgba(0,0,0,0.35); color: white; font-size: 16px; line-height: 1; cursor: pointer; z-index: 3; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.15s; }
  .carousel:hover .car-arrow { opacity: 1; }
  .car-arrow.prev { left: 6px; }
  .car-arrow.next { right: 6px; }
  @media (hover: none) { .car-arrow { display: none; } }

  .card-body { padding: 12px 14px 14px; }
  .card-body h3 { margin: 0 0 2px; font-size: 15px; font-weight: 700; }
  .card-body .price { color: var(--red); font-weight: 700; font-size: 15px; margin: 0 0 6px; }
  .price-old { color: #8a7f72; font-weight: 500; font-size: 12.5px; text-decoration: line-through; }
  .details-toggle { background: none; border: none; color: #8a7f72; font-size: 12px; font-weight: 600; padding: 0; cursor: pointer; }
  .desc { display: none; font-size: 12.5px; line-height: 1.5; color: #5a5148; margin-top: 8px; }
  .desc.open { display: block; }
  .desc strong { color: var(--text); }
  .desc-whatsapp { margin-top: 12px; background: #25D366; color: white; padding: 8px 14px; border-radius: 999px; font-weight: 700; font-size: 12.5px; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
  .desc-whatsapp svg { width: 14px; height: 14px; fill: white; }

  footer { text-align: center; padding: 32px 14px 8px; font-size: 12.5px; color: #6b5f54; }
  .cta-float { position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); background: #25D366; color: white; padding: 13px 24px; border-radius: 999px; font-weight: 700; font-size: 15px; text-decoration: none; box-shadow: 0 6px 18px rgba(0,0,0,0.25); display: flex; align-items: center; gap: 8px; z-index: 20; white-space: nowrap; }
  .cta-float svg { width: 19px; height: 19px; fill: white; }

  .lightbox { position: fixed; inset: 0; background: rgba(20,16,12,0.94); z-index: 100; display: none; align-items: center; justify-content: center; }
  .lightbox.open { display: flex; }
  .lb-img { max-width: 92vw; max-height: 82vh; object-fit: contain; border-radius: 6px; }
  .lb-close { position: absolute; top: 16px; right: 16px; width: 40px; height: 40px; border-radius: 50%; border: none; background: rgba(255,255,255,0.15); color: white; font-size: 18px; cursor: pointer; }
  .lb-arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 46px; height: 46px; border-radius: 50%; border: none; background: rgba(255,255,255,0.15); color: white; font-size: 26px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .lb-prev { left: 12px; }
  .lb-next { right: 12px; }
  .lb-dots { position: absolute; bottom: 76px; left: 0; right: 0; display: flex; justify-content: center; gap: 6px; }
  .lb-dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,0.4); }
  .lb-dot.active { background: white; }
  .lb-whatsapp { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); background: #25D366; color: white; padding: 11px 22px; border-radius: 999px; font-weight: 700; font-size: 14px; text-decoration: none; display: flex; align-items: center; gap: 8px; white-space: nowrap; box-shadow: 0 4px 14px rgba(0,0,0,0.3); }
  .lb-whatsapp svg { width: 17px; height: 17px; fill: white; }
  @media (max-width: 600px) { .lb-arrow { width: 38px; height: 38px; font-size: 22px; } }
`;

function catNavHtml(): string {
  return CATEGORY_ORDER.map(
    (c) => `<a href="#${CATEGORY_SLUG[c]}" class="chip">${esc(CATEGORY_LABEL_SHORT[c])}</a>`
  ).join("");
}

function heroHtml(): string {
  return `
    <header class="hero">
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
      <div class="hero-text">
        <h1>ARTÍCULOS<br/><span>EN VENTA</span></h1>
        <p class="hero-sub">Electrodomésticos, muebles<br/>y hogar</p>
        <p class="hero-loc">📍 Mercedes de Montes de Oca, frente a Facultad de Farmacia, UCR</p>
        <p class="hero-contact"><strong>Contacto</strong> 8362-1785 (Esteban)</p>
      </div>
    </header>`;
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
      const cards = byCategory[c].map(articleCard).join("\n");
      return `
        <section class="cat-section" id="${CATEGORY_SLUG[c]}">
          <h2>${esc(c)}<img class="star" src="/deco/star.png" alt="" /></h2>
          <div class="grid">
            ${cards}
          </div>
        </section>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Artículos en venta — Electrodomésticos, muebles y hogar</title>
<meta name="description" content="Electrodomésticos, muebles y artículos de hogar en venta. Mercedes de Montes de Oca, frente a Facultad de Farmacia, UCR. Contacto: 8362-1785 (Esteban)." />
<meta property="og:title" content="Artículos en venta — Electrodomésticos, muebles y hogar" />
<meta property="og:description" content="Lavadora, secadora, refrigeradora, muebles de cocina, oficina y dormitorio. Mercedes de Montes de Oca, frente a Facultad de Farmacia, UCR." />
<meta property="og:image" content="https://venta-casa-esteban.ventacasa.workers.dev/deco/og-image.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="491" />
<meta name="twitter:card" content="summary_large_image" />
<meta property="og:type" content="website" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
${BASE_STYLES}
</style>
</head>
<body>
  <div class="topbar">
    <div class="bar">
      <span>📍 Mercedes de Montes de Oca, frente a Facultad de Farmacia, UCR</span>
      <span class="bar-sep">·</span>
      <span>📞 8362-1785 (Esteban)</span>
    </div>
    <nav class="cat-nav"><div class="cat-nav-scroll">${catNavHtml()}</div></nav>
  </div>

  <div class="wrap">
    ${heroHtml()}
    ${sections}
    <footer>
      Todos los artículos disponibles en Mercedes de Montes de Oca, frente a la Facultad de Farmacia, UCR.
    </footer>
  </div>

  <a class="cta-float" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">
    ${waSvg()}
    Escribir por WhatsApp
  </a>

  <div class="lightbox" id="lightbox">
    <button class="lb-close" type="button" aria-label="Cerrar">✕</button>
    <button class="lb-arrow lb-prev" type="button" aria-label="Anterior">‹</button>
    <img class="lb-img" id="lightbox-img" src="" alt="" />
    <button class="lb-arrow lb-next" type="button" aria-label="Siguiente">›</button>
    <div class="lb-dots" id="lightbox-dots"></div>
    <a class="lb-whatsapp" id="lightbox-whatsapp" href="#" target="_blank" rel="noopener">
      ${waSvg()}
      Consultar este artículo
    </a>
  </div>

  <script>
    // Carrusel: flechas + puntitos + arrastre con mouse/touch.
    document.querySelectorAll('[data-carousel]').forEach((el) => {
      const slidesEl = el.querySelector('.slides');
      const dots = el.querySelectorAll('.dot');
      const total = dots.length;
      if (total) dots[0].classList.add('active');

      const goTo = (i) => {
        i = Math.max(0, Math.min(total - 1, i));
        slidesEl.scrollTo({ left: i * slidesEl.clientWidth, behavior: 'smooth' });
      };
      const current = () => Math.round(slidesEl.scrollLeft / slidesEl.clientWidth);

      slidesEl.addEventListener('scroll', () => {
        const i = current();
        dots.forEach((d, idx) => d.classList.toggle('active', idx === i));
      });
      dots.forEach((d) => d.addEventListener('click', () => goTo(Number(d.dataset.i))));
      el.querySelector('.prev')?.addEventListener('click', (e) => { e.stopPropagation(); goTo(current() - 1); });
      el.querySelector('.next')?.addEventListener('click', (e) => { e.stopPropagation(); goTo(current() + 1); });

      // Arrastre con mouse (desktop no soporta swipe táctil).
      let dragging = false, startX = 0, startScroll = 0;
      slidesEl.addEventListener('mousedown', (e) => {
        dragging = true; startX = e.pageX; startScroll = slidesEl.scrollLeft;
        slidesEl.style.scrollSnapType = 'none';
      });
      window.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        slidesEl.scrollLeft = startScroll - (e.pageX - startX);
      });
      window.addEventListener('mouseup', () => {
        if (!dragging) return;
        dragging = false;
        slidesEl.style.scrollSnapType = 'x mandatory';
        goTo(current());
      });
    });

    // Descripción colapsable.
    document.querySelectorAll('.details-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const desc = btn.nextElementSibling;
        const open = desc.classList.toggle('open');
        btn.textContent = open ? 'Ocultar detalles ▴' : 'Ver detalles ▾';
      });
    });

    // Lightbox: ampliar foto con click.
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxDots = document.getElementById('lightbox-dots');
    const lightboxWhatsapp = document.getElementById('lightbox-whatsapp');
    let lbImages = [];
    let lbIndex = 0;
    let lbNombre = '';

    function openLightbox(images, index, nombre) {
      lbImages = images;
      lbIndex = index;
      lbNombre = nombre;
      lightboxWhatsapp.href = 'https://wa.me/${WHATSAPP_NUMBER}?text=' + encodeURIComponent('Hola, quiero consultar por: ' + nombre);
      renderLightbox();
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }
    function renderLightbox() {
      lightboxImg.src = lbImages[lbIndex];
      lightboxDots.innerHTML = lbImages.length > 1
        ? lbImages.map((_, i) => '<span class="lb-dot' + (i === lbIndex ? ' active' : '') + '"></span>').join('')
        : '';
    }
    function lbGo(delta) {
      lbIndex = (lbIndex + delta + lbImages.length) % lbImages.length;
      renderLightbox();
    }

    document.querySelectorAll('[data-lightbox-open]').forEach((img) => {
      img.addEventListener('click', () => {
        const images = JSON.parse(img.dataset.images);
        openLightbox(images, Number(img.dataset.index), img.dataset.nombre);
      });
    });
    document.querySelector('.lb-close').addEventListener('click', closeLightbox);
    document.querySelector('.lb-prev').addEventListener('click', () => lbGo(-1));
    document.querySelector('.lb-next').addEventListener('click', () => lbGo(1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lbGo(-1);
      if (e.key === 'ArrowRight') lbGo(1);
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
<title>Admin — Ventas Esteban</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; background: #efe6da; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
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

function categoryOptions(selected: string): string {
  return CATEGORY_ORDER.map(
    (c) => `<option value="${esc(c)}"${c === selected ? " selected" : ""}>${esc(c)}</option>`
  ).join("");
}

function adminItemHtml(a: Article): string {
  const thumb = a.imagenes[0] ? imgSrc(a.imagenes[0]) : "";
  return `
    <div class="item" data-id="${esc(a.id)}">
      <img src="${esc(thumb)}" alt="" />
      <div class="fields">
        <div class="row-top">
          <select class="category" data-field="categoria">${categoryOptions(a.categoria)}</select>
          <button type="button" class="btn-delete" data-action="delete">Eliminar</button>
        </div>
        <div class="row1">
          <input type="text" class="nombre" data-field="nombre" value="${esc(a.nombre)}" />
          <input type="number" data-field="precio" value="${a.precio}" step="1000" />
          <input type="number" class="precio-anterior" data-field="precioAnterior" value="${a.precioAnterior ?? ""}" step="1000" placeholder="Precio anterior (oferta)" />
        </div>
        <textarea data-field="descripcion">${esc(a.descripcion)}</textarea>
        <div class="toggles">
          <label><input type="checkbox" data-field="vendido" ${a.vendido ? "checked" : ""} /> Vendido</label>
          <label><input type="checkbox" data-field="oculto" ${a.oculto ? "checked" : ""} /> Ocultar del catálogo</label>
        </div>
      </div>
    </div>`;
}

export function renderAdmin(articles: Article[]): string {
  const ordered = articles
    .slice()
    .sort((a, b) => {
      const catDiff = CATEGORY_ORDER.indexOf(a.categoria) - CATEGORY_ORDER.indexOf(b.categoria);
      return catDiff !== 0 ? catDiff : a.orden - b.orden;
    });
  const items = ordered.map(adminItemHtml).join("\n");

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Admin — Ventas Esteban</title>
<style>
  body { margin:0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; background:#efe6da; color:#2b2420; padding-bottom: 80px; }
  .topbar { position:sticky; top:0; background:#d94f3d; color:white; padding:14px 20px; display:flex; justify-content:space-between; align-items:center; z-index:10; }
  .topbar h1 { font-size:18px; margin:0; }
  .topbar a { color:white; text-decoration:underline; font-size:14px; }
  .wrap { max-width: 900px; margin: 0 auto; padding: 20px 16px; }

  .add-toggle { display:block; width:100%; margin-bottom:16px; padding:12px; border:none; border-radius:10px; background:#2b2420; color:white; font-weight:700; font-size:14px; cursor:pointer; }
  .add-form { background:white; border-radius:10px; padding:16px; margin-bottom:20px; display:none; box-shadow:0 1px 6px rgba(0,0,0,0.08); }
  .add-form.open { display:block; }
  .add-form label { display:block; font-size:12px; font-weight:700; margin:10px 0 4px; color:#6fae8c; text-transform:uppercase; }
  .add-form input[type=text], .add-form input[type=number], .add-form select, .add-form textarea {
    width:100%; padding:7px 8px; border:1px solid #ddd; border-radius:6px; font-size:14px; font-family:inherit;
  }
  .add-form textarea { min-height:60px; }
  .add-previews { display:flex; gap:6px; flex-wrap:wrap; margin-top:8px; }
  .add-previews img { width:64px; height:64px; object-fit:cover; border-radius:6px; }
  .add-form .toggles { display:flex; gap:16px; font-size:13px; margin-top:10px; }
  .add-form .toggles label { display:flex; align-items:center; gap:4px; font-weight:400; text-transform:none; color:inherit; }
  .btn-add-submit { margin-top:14px; width:100%; padding:11px; border:none; border-radius:8px; background:#d94f3d; color:white; font-weight:700; font-size:14px; cursor:pointer; }
  .add-status { font-size:13px; margin-top:8px; min-height:16px; }

  .item { background:white; border-radius:10px; padding:16px; margin-bottom:14px; display:grid; grid-template-columns:90px 1fr; gap:14px; box-shadow:0 1px 6px rgba(0,0,0,0.08); }
  .item img { width:90px; height:90px; object-fit:cover; border-radius:8px; background:#eee; }
  .item .fields { display:flex; flex-direction:column; gap:6px; min-width:0; }
  .item .row-top { display:flex; justify-content:space-between; align-items:center; gap:10px; }
  .item .row1 { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
  .item input[type=text], .item input[type=number] { padding:6px 8px; border:1px solid #ddd; border-radius:6px; font-size:14px; }
  .item input[type=text].nombre { flex:1; min-width:180px; font-weight:600; }
  .item input[type=number] { width:110px; }
  .item input.precio-anterior { width:190px; }
  .item textarea { width:100%; min-height:60px; padding:6px 8px; border:1px solid #ddd; border-radius:6px; font-size:13px; font-family:inherit; }
  .item .toggles { display:flex; gap:16px; font-size:13px; }
  .item .toggles label { display:flex; align-items:center; gap:4px; }
  .category { color:#6fae8c; font-size:12px; font-weight:700; text-transform:uppercase; border:none; background:none; padding:0; }
  .btn-delete { background:none; border:1px solid #c0392b; color:#c0392b; border-radius:6px; padding:5px 10px; font-size:12px; font-weight:600; cursor:pointer; }
  .save-bar { position:fixed; bottom:0; left:0; right:0; background:white; padding:12px 16px; box-shadow:0 -2px 10px rgba(0,0,0,0.1); display:flex; justify-content:center; gap:12px; }
  .save-bar button { padding:12px 28px; border:none; border-radius:8px; font-weight:700; font-size:15px; cursor:pointer; }
  .btn-save { background:#d94f3d; color:white; }
  .status { font-size:13px; align-self:center; }
</style>
</head>
<body>
  <div class="topbar">
    <h1>Panel de administración — Ventas Esteban</h1>
    <div>
      <a href="/" target="_blank">Ver página pública</a> ·
      <a href="#" id="logout">Salir</a>
    </div>
  </div>
  <div class="wrap">
    <button type="button" class="add-toggle" id="addToggle">Agregar artículo</button>
    <div class="add-form" id="addForm">
      <label>Área</label>
      <select id="newCategoria">${categoryOptions(CATEGORY_ORDER[0])}</select>
      <label>Nombre</label>
      <input type="text" id="newNombre" />
      <label>Precio</label>
      <input type="number" id="newPrecio" step="1000" />
      <label>Precio anterior (opcional, para mostrar oferta tachada)</label>
      <input type="number" id="newPrecioAnterior" step="1000" />
      <label>Descripción</label>
      <textarea id="newDescripcion"></textarea>
      <label>Fotos</label>
      <input type="file" id="newFotos" accept="image/*" multiple />
      <div class="add-previews" id="newPreviews"></div>
      <div class="toggles">
        <label><input type="checkbox" id="newVendido" /> Vendido</label>
        <label><input type="checkbox" id="newOculto" /> Ocultar del catálogo</label>
      </div>
      <button type="button" class="btn-add-submit" id="addSubmit">Guardar artículo nuevo</button>
      <div class="add-status" id="addStatus"></div>
    </div>

    <div id="items">${items}</div>
  </div>
  <div class="save-bar">
    <span class="status" id="status"></span>
    <button class="btn-save" id="save">Guardar cambios</button>
  </div>
  <script>
    document.getElementById('logout').addEventListener('click', async (e) => {
      e.preventDefault();
      await fetch('/api/logout', { method: 'POST' });
      location.href = '/admin';
    });

    document.getElementById('save').addEventListener('click', async () => {
      const status = document.getElementById('status');
      const items = Array.from(document.querySelectorAll('.item')).map((el) => {
        const id = el.dataset.id;
        const categoria = el.querySelector('[data-field=categoria]').value;
        const nombre = el.querySelector('[data-field=nombre]').value.trim();
        const precio = Number(el.querySelector('[data-field=precio]').value);
        const precioAnteriorRaw = el.querySelector('[data-field=precioAnterior]').value.trim();
        const precioAnterior = precioAnteriorRaw === '' ? null : Number(precioAnteriorRaw);
        const descripcion = el.querySelector('[data-field=descripcion]').value;
        const vendido = el.querySelector('[data-field=vendido]').checked;
        const oculto = el.querySelector('[data-field=oculto]').checked;
        return { id, categoria, nombre, precio, precioAnterior, descripcion, vendido, oculto };
      });
      status.textContent = 'Guardando...';
      const res = await fetch('/api/articles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (res.ok) {
        status.textContent = 'Guardado';
        setTimeout(() => (status.textContent = ''), 2000);
      } else if (res.status === 401) {
        location.href = '/admin';
      } else {
        status.textContent = 'Error al guardar';
      }
    });

    document.querySelectorAll('.btn-delete').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const item = btn.closest('.item');
        const id = item.dataset.id;
        const nombre = item.querySelector('[data-field=nombre]').value;
        if (!confirm('¿Eliminar "' + nombre + '"? Esta acción no se puede deshacer.')) return;
        const res = await fetch('/api/articles/' + encodeURIComponent(id), { method: 'DELETE' });
        if (res.ok) location.reload();
        else alert('Error al eliminar.');
      });
    });

    document.getElementById('addToggle').addEventListener('click', () => {
      document.getElementById('addForm').classList.toggle('open');
    });

    function resizeImage(file) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        reader.onload = (e) => { img.src = e.target.result; };
        reader.onerror = reject;
        img.onload = () => {
          const maxSide = 1000;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.82);
        };
        img.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    let pendingFiles = [];
    document.getElementById('newFotos').addEventListener('change', (e) => {
      pendingFiles = Array.from(e.target.files);
      const previews = document.getElementById('newPreviews');
      previews.innerHTML = '';
      pendingFiles.forEach((f) => {
        const img = document.createElement('img');
        img.src = URL.createObjectURL(f);
        previews.appendChild(img);
      });
    });

    document.getElementById('addSubmit').addEventListener('click', async () => {
      const status = document.getElementById('addStatus');
      const nombre = document.getElementById('newNombre').value.trim();
      const precio = Number(document.getElementById('newPrecio').value);
      const precioAnteriorRaw = document.getElementById('newPrecioAnterior').value.trim();
      const precioAnterior = precioAnteriorRaw === '' ? null : Number(precioAnteriorRaw);
      if (!nombre || !Number.isFinite(precio) || precio < 0) {
        status.textContent = 'Completa nombre y precio válidos.';
        return;
      }
      try {
        status.textContent = 'Subiendo fotos...';
        const paths = [];
        for (const f of pendingFiles) {
          const blob = await resizeImage(f);
          const res = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
          const j = await res.json();
          paths.push(j.path);
        }
        status.textContent = 'Guardando artículo...';
        const res = await fetch('/api/articles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            categoria: document.getElementById('newCategoria').value,
            nombre,
            precio,
            precioAnterior,
            descripcion: document.getElementById('newDescripcion').value,
            imagenes: paths,
            vendido: document.getElementById('newVendido').checked,
            oculto: document.getElementById('newOculto').checked,
          }),
        });
        if (res.ok) location.reload();
        else status.textContent = 'Error al guardar el artículo.';
      } catch (err) {
        status.textContent = 'Error al subir fotos.';
      }
    });
  </script>
</body>
</html>`;
}
