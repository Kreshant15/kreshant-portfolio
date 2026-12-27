// ProjectRouter.tsx — All custom project pages registered

import React, { lazy, Suspense } from "react";
import { useParams } from "react-router-dom";
import { NotFoundPage } from "./pages/NotFoundPage";

const customProjectPages: Record<string, React.LazyExoticComponent<() => React.JSX.Element>> = {
  // Branding
  "driphive":     lazy(() => import("./projects/DripHiveProject").then(m => ({ default: m.DripHiveProject }))),
  "vexel":        lazy(() => import("./projects/VexelsProject").then(m => ({ default: m.VexelsProject }))),
  "vexels":       lazy(() => import("./projects/VexelsProject").then(m => ({ default: m.VexelsProject }))),
  // UI / Product
  "aura-app":     lazy(() => import("./projects/AuraProject").then(m => ({ default: m.AuraProject }))),
  "banana-quest": lazy(() => import("./projects/BananaQuestProject").then(m => ({ default: m.BananaQuestProject }))),
  // Poster Series
  "pixel-era":    lazy(() => import("./projects/PixelEraProject").then(m => ({ default: m.PixelEraProject }))),
  "antaryatra":   lazy(() => import("./projects/AntaryatraProject").then(m => ({ default: m.AntaryatraProject }))),
  // "vitl":      lazy(() => import("./projects/VITLProject").then(m => ({ default: m.VITLProject }))),
};

// ─── Loading fallback: the night sky, with a firefly ───────
const PageLoader = () => (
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
