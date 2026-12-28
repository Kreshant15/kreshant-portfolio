// ProjectRouter.tsx — All custom project pages registered

import React, { lazy, Suspense } from "react";
import { useParams } from "react-router-dom";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PAGE_FONTS, loadPageFonts } from "./lib/pageFonts";

// Start a case study's own fonts downloading together with its code.
function withFonts<T>(page: keyof typeof PAGE_FONTS, chunk: Promise<T>): Promise<T> {
  loadPageFonts(PAGE_FONTS[page]);
  return chunk;
}

const customProjectPages: Record<string, React.LazyExoticComponent<() => React.JSX.Element>> = {
  // Branding
  "driphive":     lazy(() => withFonts("driphive", import("./projects/DripHiveProject").then(m => ({ default: m.DripHiveProject })))),
  "vexel":        lazy(() => withFonts("vexel", import("./projects/VexelsProject").then(m => ({ default: m.VexelsProject })))),
  "vexels":       lazy(() => withFonts("vexel", import("./projects/VexelsProject").then(m => ({ default: m.VexelsProject })))),
  // UI / Product
  "aura-app":     lazy(() => withFonts("aura", import("./projects/AuraProject").then(m => ({ default: m.AuraProject })))),
  "banana-quest": lazy(() => withFonts("bananaQuest", import("./projects/BananaQuestProject").then(m => ({ default: m.BananaQuestProject })))),
  // Poster Series
  "pixel-era":    lazy(() => withFonts("pixelEra", import("./projects/PixelEraProject").then(m => ({ default: m.PixelEraProject })))),
  "antaryatra":   lazy(() => withFonts("antaryatra", import("./projects/AntaryatraProject").then(m => ({ default: m.AntaryatraProject })))),
  // "vitl":      lazy(() => import("./projects/VITLProject").then(m => ({ default: m.VITLProject }))),
};

// ─── Loading fallback: the night sky, with a firefly ───────
export const PageLoader = () => (
  <div className="nt-loader" role="status">
    <span className="nt-loader-fly" aria-hidden />
    <span className="sr-only">Loading</span>
  </div>
);

// ─── The router component ──────────────────────────────────
export const ProjectRouter = () => {
  const { id } = useParams<{ id: string }>();
  const CustomPage = id ? customProjectPages[id] : undefined;

  if (!CustomPage) {
    return <NotFoundPage />;
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <CustomPage />
    </Suspense>
  );
};
