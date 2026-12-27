import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { HomePage } from "./pages/HomePage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ScrollToTop } from "./components/ScrollToTop";
import { BackToTop } from "./components/BackToTop";
import SketchbookPage from './pages/SketchbookPage';
import { AuraPrototypePage } from "./pages/AuraPrototypePage";
import { ProjectRouter } from "./ProjectRouter";
import { PostersPage } from "./pages/PostersPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { Seo } from "./components/Seo";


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
        <Routes>
          <Route path="/"          element={<HomePage />} />
          <Route path="/aura"      element={<AuraPrototypePage />} />
          <Route path="/projects"  element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectRouter />} />
          <Route path="/sketchbook" element={<SketchbookPage />} />
          <Route path="/posters" element={<PostersPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </MotionConfig>
  );
}
