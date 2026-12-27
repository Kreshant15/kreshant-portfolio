// prerender.mjs
// Runs after `vite build`. Writes one HTML file per route with its own title,
// description, canonical link, share tags and structured data, so search
// engines and link previews (WhatsApp, LinkedIn, X) see the right page
// before any JavaScript runs. Also writes 404.html and sitemap.xml.
// Page data lives in src/seo-pages.json, shared with src/components/Seo.tsx.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const dist = "dist";
const seo = JSON.parse(readFileSync("src/seo-pages.json", "utf8"));
const shell = readFileSync(join(dist, "index.html"), "utf8");
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const person = {
  "@type": "Person",
  "@id": `${seo.site}/#kreshant`,
  name: "Kreshant Kumar",
  alternateName: "kreshrts",
  url: `${seo.site}/`,
  jobTitle: "Graphic Designer",
  address: { "@type": "PostalAddress", addressLocality: "Dharamshala", addressRegion: "Himachal Pradesh", addressCountry: "IN" },
  sameAs: [
    "https://instagram.com/kreshrts",
    "https://www.linkedin.com/in/kreshant-kumar",
    "https://dribbble.com/Kresh_15",
    "https://www.behance.net/kreshantkumar",
    "https://x.com/kreshrts",
  ],
};

function ld(path, page) {
  const url = `${seo.site}${path}`;
  const graph = [person, { "@type": "WebSite", "@id": `${seo.site}/#site`, url: `${seo.site}/`, name: "Kreshant Kumar, graphic designer", publisher: { "@id": person["@id"] } }];
  if (page.kind === "project") {
    graph.push({
      "@type": "CreativeWork",
      name: page.title.split(":")[0].split(",")[0],
      description: page.description,
      url,
      image: `${seo.site}${page.image}`,
      creator: { "@id": person["@id"] },
    });
  }
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
}

function render(path, page, { noindex = false } = {}) {
  const url = `${seo.site}${path}`;
  const img = `${seo.site}${page.image ?? "/og/home.jpg"}`;
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="robots" content="${noindex ? "noindex" : "index, follow"}" />`,
    noindex ? "" : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Kreshant Kumar" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(page.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    noindex ? "" : ld(path, page),
  ].filter(Boolean).join("\n    ");
  return shell.replace(/<!-- seo:start -->[\s\S]*<!-- seo:end -->/, `<!-- seo:start -->\n    ${tags}\n    <!-- seo:end -->`);
}

if (!shell.includes("<!-- seo:start -->")) throw new Error("index.html is missing the <!-- seo:start --> / <!-- seo:end --> markers");

for (const [path, page] of Object.entries(seo.pages)) {
  // "/" → index.html; "/projects/vexel" → projects/vexel.html (served at /projects/vexel with cleanUrls)
  const file = path === "/" ? join(dist, "index.html") : join(dist, `${path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(path, page));
}
writeFileSync(join(dist, "404.html"), render("/404", seo.notFound, { noindex: true }));

const urls = Object.entries(seo.pages)
  .map(([path, p]) => `  <url>\n    <loc>${seo.site}${path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p.priority ?? "0.5"}</priority>\n  </url>`)
  .join("\n");
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);

console.log(`prerender: ${Object.keys(seo.pages).length} pages, 404.html and sitemap.xml written`);
