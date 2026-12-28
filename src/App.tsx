import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { lazy, Suspense } from "react";
import { HomePage } from "./pages/HomePage";
import { ScrollToTop } from "./components/ScrollToTop";
import { BackToTop } from "./components/BackToTop";
import { PageLoader, ProjectRouter } from "./ProjectRouter";
import { NotFoundPage } from "./pages/NotFoundPage";
import { Seo } from "./components/Seo";

// Pages other than home load their code when they're opened.
const ProjectsPage = lazy(() => import("./pages/ProjectsPage").then((m) => ({ default: m.ProjectsPage })));
const SketchbookPage = lazy(() => import("./pages/SketchbookPage"));
const AuraPrototypePage = lazy(() => import("./pages/AuraPrototypePage").then((m) => ({ default: m.AuraPrototypePage })));
const PostersPage = lazy(() => import("./pages/PostersPage").then((m) => ({ default: m.PostersPage })));


export default function App() {
  return (
    // MotionConfig at root — all Framer Motion instances inherit this.
    // reducedMotion: "user" reads the OS prefers-reduced-motion setting
    // and disables animations automatically. No per-component checks needed.
    <MotionConfig reducedMotion="user">
      <Router>
        <Seo />
        <ScrollToTop />
        <BackToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/"          element={<HomePage />} />
            <Route path="/aura"      element={<AuraPrototypePage />} />
            <Route path="/projects"  element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectRouter />} />
            <Route path="/sketchbook" element={<SketchbookPage />} />
            <Route path="/posters" element={<PostersPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Router>
    </MotionConfig>
  );
}
