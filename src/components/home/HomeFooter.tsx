// HomeFooter.tsx
// Quiet footer used across the site.

import { Link } from "react-router-dom";

export const HomeFooter = () => (
  <footer className="nt-footer">
    <div className="nt-wrap">
      <p>© {new Date().getFullYear()} Kreshant Kumar, graphic designer in Dharamshala.</p>
      <nav aria-label="Footer">
        <ul>
          <li><Link to="/projects">All projects</Link></li>
          <li><Link to="/posters">Posters</Link></li>
          <li><Link to="/sketchbook">Sketchbook</Link></li>
          <li><a href="/doc/Kreshant_Fresher_Designer_CV.pdf" download>Resume</a></li>
          <li>
            <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>
              Back to the top
            </a>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
);

export default HomeFooter;
