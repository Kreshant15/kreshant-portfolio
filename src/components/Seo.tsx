// Seo.tsx
// Keeps the page title, description, canonical link and share tags in step
// with the current route while people browse. The same data
// (src/seo-pages.json) is written into static HTML for each route at build
// time by scripts/prerender.mjs, so crawlers and link previews see it too.

import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import seo from "../seo-pages.json";

type Page = { title: string; description: string; image?: string };
const PAGES = seo.pages as Record<string, Page>;
const ALIASES: Record<string, string> = { "/projects/vexels": "/projects/vexel" };

/** Look up a route's tags; undefined means the route doesn't exist. */
export const pageFor = (path: string): Page | undefined => {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return PAGES[ALIASES[p] ?? p];
};

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.content = value;
}

export function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const key = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const page = pageFor(key);
    const url = `${seo.site}${ALIASES[key] ?? key}`;
    const t = page?.title ?? seo.notFound.title;
    const d = page?.description ?? seo.notFound.description;
    const img = `${seo.site}${page?.image ?? "/og/home.jpg"}`;
    document.title = t;
    setMeta("name", "description", d);
    setMeta("name", "robots", page ? "index, follow" : "noindex");
    setMeta("property", "og:title", t);
    setMeta("property", "og:description", d);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", img);
    setMeta("name", "twitter:title", t);
    setMeta("name", "twitter:description", d);
    setMeta("name", "twitter:image", img);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = url;
  }, [pathname]);
  return null;
}

export default Seo;
