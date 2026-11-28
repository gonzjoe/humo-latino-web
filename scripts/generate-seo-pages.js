const fs = require("node:fs");
const path = require("node:path");
const { CATEGORIES, BRANDS, PRODUCTS } = require("../assets/js/data.js");
const { buildStructuredData } = require("../assets/js/seo.js");

const ROOT = path.resolve(__dirname, "..");
const SITE_URL = "https://humolatino.com.co";
const indexTemplate = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

function slugify(value){
  return value.toString().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function productPath(product){
  return `/producto/${slugify(`${product.categoria_nombre}-${product.modelo}-${product.marca_slug}`)}-${product.cod}/`;
}

function html(value){
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function price(value){
  return `$${Number(value).toLocaleString("es-CO")} COP`;
}

function markdownLink(label, route){
  const safeLabel = label.replace(/([\\[\]])/g, "\\$1");
  return `- [${safeLabel}](${SITE_URL}${route})`;
}

function description(product){
  const prefix = `${product.modelo} ${product.marca}: `;
  const suffix = `. Precio ${price(product.precio)} en Humo Latino, Colombia.`;
  const details = (product.features || []).join(". ");
  const available = Math.max(0, 160 - prefix.length - suffix.length - 3);
  const summary = details.slice(0, available).replace(/[\s.,;:]+$/, "");
  return `${prefix}${summary}${summary.length < details.length ? "..." : ""}${suffix}`;
}

function title(product){
  const value = `${product.modelo} ${product.marca} | Ref. ${product.cod} - Humo Latino`;
  return value.length > 60 ? `${value.slice(0, 57).trimEnd()}...` : value;
}

function pageWithMetadata(template, { pageTitle, metaDescription, canonical, image, imageAlt, imageType, type, schema }){
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${html(pageTitle)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${html(metaDescription)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canonical}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${html(pageTitle)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${html(metaDescription)}">`)
    .replace(/<meta property="og:type" content="[^"]*">/, `<meta property="og:type" content="${type}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${canonical}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${image}">`)
    .replace(/<meta property="og:image:secure_url" content="[^"]*">/, `<meta property="og:image:secure_url" content="${image}">`)
    .replace(/<meta property="og:image:type" content="[^"]*">/, `<meta property="og:image:type" content="${imageType}">`)
    .replace(/<meta property="og:image:alt" content="[^"]*">/, `<meta property="og:image:alt" content="${html(imageAlt)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${html(pageTitle)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${html(metaDescription)}">`)
    .replace(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${image}">`)
    .replace(/<meta name="twitter:image:alt" content="[^"]*">/, `<meta name="twitter:image:alt" content="${html(imageAlt)}">`)
    .replace(
      /<script type="application\/ld\+json" id="seo-schema">[\s\S]*?<\/script>/,
      `<script type="application/ld+json" id="seo-schema">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>`
    );
}

function breadcrumbs(items){
  return items.map(([name, route]) => ({ name, url: `${SITE_URL}${route}` }));
}

const applicationMap = {
  laser: ["Discotecas", "Conciertos", "Festivales", "Escenarios"],
  "cabezas-moviles": ["Escenarios", "Producciones en vivo", "Discotecas", "Iglesias"],
  "pares-led": ["Bodas y eventos", "Discotecas", "Fachadas", "Escenarios"],
  efectos: ["Fiestas", "Discotecas", "Eventos sociales"],
  blinder: ["Conciertos", "Momentos climáticos", "TV y video"],
  "barras-led-paneles": ["Fondos de escenario", "Washes de color", "Discotecas"],
  "maquinas-de-humo-y-burbujas": ["Conciertos", "Discotecas", "Fiestas infantiles", "Producciones audiovisuales"],
  "controladores-dmx": ["Shows de luces", "Escenarios", "Discotecas", "Eventos"],
  "equipos-dj": ["Clubes", "Festivales", "DJs profesionales", "Estudios"],
  "cabinas-y-bajos": ["Conciertos", "Eventos en vivo", "Discotecas", "Iglesias"],
  "amplificadores-y-potencias": ["Sistemas de touring", "Grandes escenarios", "Instalaciones fijas"],
  microfonos: ["Transmisiones", "Podcasts", "Conferencias", "Grabación en vivo"],
  "accesorios-y-bases": ["Montajes", "Cabinas de DJ", "Tarimas"],
};

function featureRow(feature){
  const index = feature.indexOf(":");
  if(index > -1 && index < 28){
    const key = feature.slice(0, index).trim();
    const value = feature.slice(index + 1).trim();
    if(key && value) return `<div class="spec-row"><span class="k">${html(key)}</span><span class="v">${html(value)}</span></div>`;
  }
  return `<div class="spec-row"><span class="v" style="text-align:left;">${html(feature)}</span></div>`;
}

function productCard(product){
  return `<a class="product-card" href="${productPath(product)}">
    <div class="product-media">
      <span class="brand-tag">${html(product.marca)}</span>
      <img src="assets/img/${product.cod}.webp" alt="${html(`${product.categoria_nombre} ${product.modelo} ${product.marca} · Iluminación profesional en Colombia - Humo Latino`)}" width="1000" height="1000" loading="lazy" style="width:100%;height:100%;object-fit:contain;padding:14px;">
    </div>
    <div class="product-body">
      <span class="product-cat">${html(product.categoria_nombre)}</span>
      <h4>${html(product.modelo)}</h4>
      <span class="product-cod">Ref. ${product.cod}</span>
      <span class="product-price">${price(product.precio)}</span>
      <div class="product-actions"><span class="btn btn-outline btn-sm btn-block">Ver producto</span></div>
    </div>
  </a>`;
}

function productMarkup(product){
  const related = PRODUCTS.filter(item =>
    item.categoria_slug === product.categoria_slug && item.cod !== product.cod
  ).slice(0, 4);
  const tags = applicationMap[product.categoria_slug] || ["Eventos", "Escenarios"];
  const message = `Hola, estoy interesado en el producto ${product.modelo} (${product.marca}) de Humo Latino:\n${SITE_URL}${productPath(product)}\n\nQuisiera conocer disponibilidad y realizar una consulta.`;
  const whatsapp = `https://wa.me/573136517482?text=${encodeURIComponent(message)}`;
  const imageAlt = `${product.categoria_nombre} ${product.modelo} ${product.marca} · Iluminación profesional en Colombia - Humo Latino`;

  return `<div class="section section-tight">
    <div class="container">
      <div class="breadcrumb"><a href="/">Inicio</a> / <a href="/catalogo">Catálogo</a> / <a href="/categoria/${html(product.categoria_slug)}">${html(product.categoria_nombre)}</a> / ${html(product.modelo)}</div>
      <div class="pd-wrap">
        <div class="pd-media"><img src="assets/img/${product.cod}.webp" alt="${html(imageAlt)}" title="${html(`${product.modelo} ${product.marca} | Ref. ${product.cod} · ${price(product.precio)} - Humo Latino`)}" width="1000" height="1000" style="width:100%;height:100%;object-fit:contain;padding:28px;"></div>
        <div class="pd-info">
          <span class="pd-brand">${html(product.marca)}</span>
          <h1 class="pd-title">${html(product.modelo)}</h1>
          <span class="pd-cod">Referencia ${product.cod} · ${html(product.categoria_nombre)}</span>
          <div class="pd-price"><span>Precio público</span>${price(product.precio)}</div>
          <div class="pd-cta">
            <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="${html(whatsapp)}">Consultar por WhatsApp</a>
            <a class="btn btn-outline" href="/categoria/${html(product.categoria_slug)}">Ver más de ${html(product.categoria_nombre)}</a>
          </div>
          <div class="pd-section">
            <h3>Especificaciones técnicas</h3>
            <div class="spec-list">${(product.features || []).map(featureRow).join("") || '<div class="spec-row"><span class="v">Especificaciones disponibles por consulta directa.</span></div>'}</div>
          </div>
          <div class="pd-section">
            <h3>Aplicaciones</h3>
            <div class="pd-applications">${tags.map(tag => `<span class="tag">${html(tag)}</span>`).join("")}</div>
          </div>
        </div>
      </div>
      ${related.length ? `<div class="related-strip">
        <div class="section-head"><div><span class="eyebrow">También te puede interesar</span><h2 style="font-size:24px;">Más de ${html(product.categoria_nombre)}</h2></div></div>
        <div class="product-grid">${related.map(productCard).join("")}</div>
      </div>` : ""}
    </div>
  </div>`;
}

function pageFor(product){
  const pageTitle = title(product);
  const metaDescription = description(product);
  const canonical = `${SITE_URL}${productPath(product)}`;
  const image = `${SITE_URL}/assets/img/${product.cod}.webp`;
  const imageAlt = `${product.categoria_nombre} ${product.modelo} ${product.marca} | Humo Latino`;
  const metaSchema = buildStructuredData({
    siteUrl: SITE_URL,
    title: pageTitle,
    description: metaDescription,
    url: canonical,
    image,
    product,
    breadcrumbs: breadcrumbs([
      ["Inicio", "/"],
      ["Catálogo", "/catalogo/"],
      [product.categoria_nombre, `/categoria/${product.categoria_slug}/`],
      [`${product.modelo} ${product.marca}`, productPath(product)],
    ]),
  });
  let page = pageWithMetadata(indexTemplate, {
    pageTitle,
    metaDescription,
    canonical,
    image,
    imageAlt,
    imageType: "image/webp",
    type: "product",
    schema: metaSchema,
  }).replace(/<main id="app">[\s\S]*?<\/main>/, `<main id="app">${productMarkup(product)}</main>`);
  if(!page.includes(productMarkup(product))) throw new Error(`No se pudo prerenderizar el producto ${product.cod}`);
  return page;
}

const staticPages = [
  {
    route: "/catalogo/",
    pageTitle: "Catálogo profesional | Humo Latino",
    metaDescription: "Explora equipos profesionales de iluminación, sonido y efectos para eventos, escenarios y discotecas en Colombia.",
    eyebrow: "Catálogo completo",
    heading: "Todos los productos",
    pageType: "CollectionPage",
    breadcrumbs: breadcrumbs([["Inicio", "/"], ["Catálogo", "/catalogo/"]]),
  },
  {
    route: "/categorias/",
    pageTitle: "Categorías | Humo Latino",
    metaDescription: "Explora las categorías de iluminación profesional, máquinas de humo, sonido y efectos para eventos.",
    eyebrow: "Explora por categoría",
    heading: "Todas las categorías",
    pageType: "CollectionPage",
    breadcrumbs: breadcrumbs([["Inicio", "/"], ["Categorías", "/categorias/"]]),
  },
  {
    route: "/marcas/",
    pageTitle: "Marcas | Humo Latino",
    metaDescription: "Conoce las marcas de equipos profesionales disponibles en el catálogo de Humo Latino.",
    eyebrow: "Explora por marca",
    heading: "Todas las marcas",
    pageType: "CollectionPage",
    breadcrumbs: breadcrumbs([["Inicio", "/"], ["Marcas", "/marcas/"]]),
  },
  {
    route: "/nosotros/",
    pageTitle: "Nosotros | Humo Latino",
    metaDescription: "Más de 15 años ofreciendo iluminación, máquinas de humo y efectos profesionales para eventos en Colombia.",
    eyebrow: "Nosotros",
    heading: "Más de 15 años dando luz a los eventos",
    pageType: "AboutPage",
    breadcrumbs: breadcrumbs([["Inicio", "/"], ["Nosotros", "/nosotros/"]]),
  },
  {
    route: "/contacto/",
    pageTitle: "Contacto | Humo Latino",
    metaDescription: "Contacta a Humo Latino para recibir asesoría sobre iluminación, sonido, máquinas de humo y efectos.",
    eyebrow: "Contacto",
    heading: "Hablemos de tu evento",
    pageType: "ContactPage",
    breadcrumbs: breadcrumbs([["Inicio", "/"], ["Contacto", "/contacto/"]]),
  },
  ...Object.entries(CATEGORIES).map(([slug, category]) => ({
    route: `/categoria/${slug}/`,
    pageTitle: `${category.nombre} | Humo Latino`,
    metaDescription: `${category.desc} Encuentra equipos ${category.nombre.toLowerCase()} en Humo Latino, Colombia.`,
    eyebrow: "Categoría",
    heading: category.nombre,
    pageType: "CollectionPage",
    breadcrumbs: breadcrumbs([
      ["Inicio", "/"],
      ["Categorías", "/categorias/"],
      [category.nombre, `/categoria/${slug}/`],
    ]),
  })),
  ...Object.entries(BRANDS).map(([slug, brand]) => ({
    route: `/marca/${slug}/`,
    pageTitle: `${brand} | Humo Latino`,
    metaDescription: `Consulta equipos ${brand} de iluminación y efectos profesionales en Humo Latino, Colombia.`,
    eyebrow: "Marca",
    heading: brand,
    pageType: "CollectionPage",
    breadcrumbs: breadcrumbs([
      ["Inicio", "/"],
      ["Marcas", "/marcas/"],
      [brand, `/marca/${slug}/`],
    ]),
  })),
];

const logoImage = `${SITE_URL}/assets/img/logo-humo-latino.png`;
for(const pageData of staticPages){
  const canonical = `${SITE_URL}${pageData.route}`;
  const metaSchema = buildStructuredData({
    siteUrl: SITE_URL,
    title: pageData.pageTitle,
    description: pageData.metaDescription,
    url: canonical,
    image: logoImage,
    pageType: pageData.pageType,
    breadcrumbs: pageData.breadcrumbs,
  });
  const mainMarkup = `<div class="section section-tight">
    <div class="container">
      <div class="section-head">
        <div><span class="eyebrow">${html(pageData.eyebrow)}</span><h1>${html(pageData.heading)}</h1></div>
      </div>
    </div>
  </div>`;
  const page = pageWithMetadata(indexTemplate, {
    ...pageData,
    canonical,
    image: logoImage,
    imageAlt: "Humo Latino · Sin humo no hay luces",
    imageType: "image/png",
    type: "website",
    schema: metaSchema,
  }).replace(/<main id="app">[\s\S]*?<\/main>/, `<main id="app">${mainMarkup}</main>`);
  const destination = path.join(ROOT, pageData.route.slice(1), "index.html");
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, page);
}

const productUrls = new Set();
for(const product of PRODUCTS){
  const route = productPath(product);
  if(productUrls.has(route)) throw new Error(`URL de producto duplicada: ${route}`);
  productUrls.add(route);
  const destination = path.join(ROOT, route.slice(1), "index.html");
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, pageFor(product));
}

const otherRoutes = ["/", ...staticPages.map(page => page.route)];
const sitemapUrls = [...new Set([...otherRoutes, ...productUrls])];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
  .map(route => `  <url><loc>${SITE_URL}${route}</loc></url>`).join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const llms = [
  "# Humo Latino",
  "",
  "> Tienda colombiana de iluminación profesional, sonido, equipos para DJ y efectos para eventos, escenarios y discotecas.",
  "",
  "## Información principal",
  "",
  markdownLink("Inicio", "/"),
  markdownLink("Catálogo de productos", "/catalogo/"),
  markdownLink("Categorías", "/categorias/"),
  markdownLink("Marcas", "/marcas/"),
  markdownLink("Nosotros", "/nosotros/"),
  markdownLink("Contacto y asesoría", "/contacto/"),
  "",
  "## Categorías",
  "",
  ...Object.entries(CATEGORIES).map(([slug, category]) =>
    `${markdownLink(category.nombre, `/categoria/${slug}/`)} — ${category.desc}`
  ),
  "",
  "## Marcas",
  "",
  ...Object.entries(BRANDS).map(([slug, brand]) =>
    markdownLink(brand, `/marca/${slug}/`)
  ),
  "",
  "## Productos",
  "",
  "Los precios publicados pueden cambiar; confirma precio y disponibilidad directamente con Humo Latino.",
  "",
  ...PRODUCTS.map(product =>
    `${markdownLink(`${product.modelo} — ${product.marca} (Ref. ${product.cod})`, productPath(product))} — ${product.categoria_nombre}; ${price(product.precio)}.`
  ),
  "",
  "## Otras fuentes",
  "",
  markdownLink("Sitemap XML", "/sitemap.xml"),
].join("\n");
fs.writeFileSync(path.join(ROOT, "llms.txt"), `${llms}\n`);
console.log(`Generadas ${PRODUCTS.length} fichas de producto, ${staticPages.length} páginas de ruta y ${sitemapUrls.length} URLs en sitemap.xml.`);
