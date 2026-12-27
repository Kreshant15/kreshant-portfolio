// NightNav.tsx
// Compact navigation for the homepage. Highlights the section in view.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "instagram", label: "Instagram" },
  { id: "contact", label: "Contact" },
];

export const NightNav = () => {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ["home", ...LINKS.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);

  return (
    <header className={`nt-nav ${scrolled ? "is-scrolled" : ""}`}>
      <a href="#home" className="nt-brand font-serif-display" aria-label="Kreshant Kumar, back to the top">
        KK<span className="sr-only"> home</span>
      </a>
      <nav aria-label="Main">
        <ul>
          {LINKS.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} aria-current={active === l.id ? "true" : undefined}>
                {l.label}
              </a>
            </li>
          ))}
          <li className="nt-nav-extra">
            <Link to="/sketchbook">Sketchbook</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default NightNav;
