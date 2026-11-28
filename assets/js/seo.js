function buildStructuredData({ siteUrl, title, description, url, image, pageType = "WebPage", product, breadcrumbs = [] }){
  const organizationId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;
  const pageId = `${url}#webpage`;
  const graph = [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: "Humo Latino",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/assets/img/logo-humo-latino.png`,
      },
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: "Humo Latino",
      url: siteUrl,
      inLanguage: "es-CO",
      publisher: { "@id": organizationId },
    },
  ];
  const page = {
    "@type": pageType,
    "@id": pageId,
    url,
    name: title,
    description,
    inLanguage: "es-CO",
    isPartOf: { "@id": websiteId },
    primaryImageOfPage: { "@type": "ImageObject", url: image },
  };
  graph.push(page);

  if(product){
    const productId = `${url}#product`;
    page.mainEntity = { "@id": productId };
    graph.push({
      "@type": "Product",
      "@id": productId,
      name: `${product.modelo} ${product.marca}`,
      description,
      image: [image],
      sku: String(product.cod),
      category: product.categoria_nombre,
      brand: { "@type": "Brand", name: product.marca },
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "COP",
        price: Number(product.precio),
        seller: { "@id": organizationId },
      },
    });
  }

  if(breadcrumbs.length){
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { buildStructuredData };
}
