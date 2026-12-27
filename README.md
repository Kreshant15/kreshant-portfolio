# kreshrts portfolio

Portfolio of **Kreshant Kumar**, graphic designer in Dharamshala, Himachal Pradesh.
Live at [kreshant-portfolio.vercel.app](https://kreshant-portfolio.vercel.app).

A night in the hills above Dharamshala: fireflies, a pixel mini-me, prayer flags, and a case study for each project in that project's own visual language.

## Stack

React 19, TypeScript, Vite, Tailwind 4, motion, React Router. Lenis (smooth scroll, home), OGL (card shader), three (DripHive merch rack), Remotion Player (DripHive intro). Formspree for the contact form. Deployed on Vercel.

## Run it

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # vite build, then scripts/prerender.mjs
npm run preview
```

## Where things live

| What | Where |
| --- | --- |
| Pages | `src/pages` (home, all projects, posters, sketchbook, Aura prototype, 404) |
| Project case studies | `src/projects/*Project.tsx`, styles in `src/projects/<name>/` |
| Project text | `src/data/projects.ts` (DripHive, Vexel, Aura) and `src/data/bananaQuest.ts`, `pixelEra.ts`, `antaryatra.ts` |
| Posters (Instagram) | `src/data/posters.ts`, images in `public/images/posters/<series>/` and `/thumb/` |
| Sketchbook drawings | `src/data/sketchbook.ts`, images in `public/sketchbook` |
| Page titles, descriptions, share images | `src/seo-pages.json`, images in `public/og` |
| Homepage styles | `src/night.css` |

## Adding things

- **A new poster:** export a web copy (about 1400px tall) and a thumbnail (about 700px tall) as `.webp` into `public/images/posters/<series>/` and `/thumb/`, then add `[title, file-name]` to that series in `src/data/posters.ts`. It appears on the Posters page and in the homepage slider.
- **A new page:** add the route in `src/App.tsx` and an entry in `src/seo-pages.json`. The build writes its HTML, share tags and sitemap entry.

## SEO

`scripts/prerender.mjs` runs after `vite build` and writes one HTML file per route with its own title, description, canonical link, Open Graph and X tags, and structured data, plus `404.html` and `sitemap.xml`. `src/components/Seo.tsx` keeps the same tags up to date while people browse. `vercel.json` sets clean URLs, caching and security headers.

## Fonts

Clash Display comes from the Fontshare CDN (its licence doesn't allow committing the files to a public repo). The rest come from Google Fonts, imported in `src/index.css`.
