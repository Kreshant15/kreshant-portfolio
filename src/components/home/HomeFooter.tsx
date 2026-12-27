// HomeFooter.tsx
// Quiet footer for the homepage. Other pages keep the shared Footer.

import { Link } from "react-router-dom";

export const HomeFooter = () => (
  <footer className="nt-footer">
    <div className="nt-wrap">
      <p>© {new Date().getFullYear()} Kreshant Kumar, graphic designer in Dharamshala.</p>
      <nav aria-label="Footer">
        <ul>
          <li><Link to="/projects">All projects</Link></li>
          <li><Link to="/sketchbook">Sketchbook</Link></li>
          <li><a href="/doc/Kreshant_Fresher_Designer_CV.pdf" download>Resume</a></li>
          <li><a href="#home">Back to the top</a></li>
        </ul>
      </nav>
    </div>
  </footer>
);

export default HomeFooter;
