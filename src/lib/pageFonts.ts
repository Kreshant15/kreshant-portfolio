// pageFonts.ts
// Loads Google Fonts that only one page uses, when that page opens, so the
// home page and every other page don't download them. The site-wide fonts
// (Space Grotesk, Caveat, Pixelify Sans, Clash Display) are linked in index.html.

import { useEffect } from "react";

export const PAGE_FONTS = {
  aura: "family=Syne:wght@500..800",
  vexel: "family=Bangers&family=Patrick+Hand",
  bananaQuest: "family=Fredoka:wght@400..700",
  pixelEra: "family=JetBrains+Mono:wght@500",
  antaryatra: "family=Noto+Sans+Devanagari:wght@500..700",
  driphive: "family=Poppins:wght@500;600;800;900&family=Rubik+Wet+Paint",
} as const;

/** Adds the stylesheet for `families` (a Google Fonts css2 query) once. */
export function loadPageFonts(families: string) {
  if (typeof document === "undefined") return;
  const href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
  if (document.head.querySelector(`link[data-page-fonts="${families}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.dataset.pageFonts = families;
  document.head.appendChild(link);
}

export function usePageFonts(families: string) {
  useEffect(() => { loadPageFonts(families); }, [families]);
}
