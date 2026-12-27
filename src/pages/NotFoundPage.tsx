// NotFoundPage.tsx
// Shown for any address that doesn't exist. Mini-me has wandered off the map.

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { NightNav } from "../components/home/NightNav";
import { HomeFooter } from "../components/home/HomeFooter";

export const NotFoundPage = () => {
  useEffect(() => {
    document.body.classList.add("is-night");
    return () => document.body.classList.remove("is-night");
  }, []);
  return (
    <div className="night nt-404">
      <NightNav away />
      <main id="main" className="nt-404-main">
        <img src="/images/me/mini-me-half.png" alt="" width={120} height={120} className="pixelated nt-404-me" />
        <h1 className="font-serif-display">Lost in the hills</h1>
        <p className="nt-lead">This page doesn't exist, or it moved. The fireflies know the way back.</p>
        <p className="nt-404-links">
          <Link to="/" className="nt-btn nt-btn-primary">Back home</Link>
          <Link to="/projects" className="nt-textlink">See all projects</Link>
        </p>
      </main>
      <HomeFooter />
      <div className="nt-grain" aria-hidden />
    </div>
  );
};

export default NotFoundPage;
