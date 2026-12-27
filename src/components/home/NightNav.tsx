// NightNav.tsx
// The homepage navigation, made to belong to the night scene:
//  - a pixel portrait of Kreshant (blinks now and then) takes you home
//  - a firefly flies to the link you hover, and rests over the section in view
//  - a moon waxes from new to full as you scroll down the page
//  - a little jar fills as fireflies are caught in the hero

import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { AnchorHTMLAttributes } from "react";
import { Link, NavLink } from "react-router-dom";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "instagram", label: "Instagram" },
  { id: "contact", label: "Contact" },
];

/** Moon phase path for progress 0 (new) → 1 (full), lit from the right. */
function moonPath(p: number, r = 9) {
  const k = Math.cos(Math.PI * p); // 1 → -1 as the moon fills
  const rx = Math.abs(k) * r;
  const sweep = k > 0 ? 0 : 1;
  return `M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${rx} ${r} 0 0 ${sweep} 0 ${-r} Z`;
}

/** A homepage section link: a plain #anchor at home, a router link back to /#section elsewhere. */
const Go = forwardRef<HTMLAnchorElement, { away: boolean; to: string } & AnchorHTMLAttributes<HTMLAnchorElement>>(
  ({ away, to, ...rest }, ref) => (away ? <Link ref={ref} to={to === "home" ? "/" : `/#${to}`} {...rest} /> : <a ref={ref} href={`#${to}`} {...rest} />),
);
Go.displayName = "Go";

/** On pages other than home, pass away so the links lead back to the homepage sections. */
export const NightNav = ({ away = false }: { away?: boolean }) => {
  const [active, setActive] = useState("");
  const [hover, setHover] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [jar, setJar] = useState({ caught: 0, goal: 5 });
  const [blink, setBlink] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const flyRef = useRef<HTMLLIElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ["home", ...LINKS.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > 40);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onJar = (e: Event) => setJar((e as CustomEvent<{ caught: number; goal: number }>).detail);
    window.addEventListener("nt:fireflies", onJar);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t: number | undefined;
    const blinkId = reduced ? 0 : window.setInterval(() => { setBlink(true); t = window.setTimeout(() => setBlink(false), 160); }, 4300);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("nt:fireflies", onJar);
      cancelAnimationFrame(raf);
      window.clearInterval(blinkId);
      window.clearTimeout(t);
    };
  }, []);

  // Move the firefly over the hovered link, or the active one.
  const target = hover ?? (LINKS.some((l) => l.id === active) ? active : null);
  const placeFly = useCallback(() => {
    const fly = flyRef.current;
    const list = listRef.current;
    if (!fly || !list) return;
    const el = target ? linkRefs.current[target] : null;
    if (!el) { fly.style.opacity = "0"; return; }
    const lb = list.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    fly.style.opacity = "1";
    fly.style.transform = `translate3d(${b.left - lb.left + b.width / 2}px, 0, 0)`;
  }, [target]);
  useLayoutEffect(() => { placeFly(); }, [placeFly]);
  useEffect(() => {
    window.addEventListener("resize", placeFly);
    return () => window.removeEventListener("resize", placeFly);
  }, [placeFly]);

  const full = jar.caught >= jar.goal;

  return (
    <header className={`nt-nav ${scrolled ? "is-scrolled" : ""}`}>
      <Go away={away} to="home" className="nt-avatar" aria-label={away ? "Kreshant Kumar, home" : "Kreshant Kumar, back to the top"}>
        <img src={blink ? "/images/me/mini-head-blink.png" : "/images/me/mini-head.png"} alt="" width={42} height={34} className="pixelated" />
      </Go>
      <nav aria-label="Main">
        <ul ref={listRef} onPointerLeave={() => setHover(null)}>
          {LINKS.map((l) => (
            <li key={l.id}>
              <Go
                away={away}
                ref={(el) => { linkRefs.current[l.id] = el; }}
                to={l.id}
                aria-current={active === l.id ? "true" : undefined}
                onPointerEnter={() => setHover(l.id)}
                onFocus={() => setHover(l.id)}
                onBlur={() => setHover(null)}
              >
                {l.label}
              </Go>
            </li>
          ))}
          <li className="nt-nav-extra">
            <NavLink to="/posters">Posters</NavLink>
          </li>
          <li className="nt-nav-extra">
            <NavLink to="/sketchbook">Sketchbook</NavLink>
          </li>
          <li ref={flyRef} className="nt-navfly" aria-hidden><i /></li>
        </ul>
      </nav>
      <span className="nt-navtools">
        <Go away={away} to="home" className={`nt-navjar ${full ? "is-full" : ""}`} aria-label={`${jar.caught}/${jar.goal} fireflies caught. Go to the fireflies.`}>
          <svg viewBox="0 0 16 22" width="14" height="19" className="pixelated" aria-hidden focusable="false" shapeRendering="crispEdges">
            <rect x="4" y="1" width="8" height="2" fill="#c8925a" />
            <rect x="2" y="4" width="12" height="16" fill="rgba(159,195,255,0.18)" />
            <rect x="2" y="4" width="1" height="16" fill="#cfe3ff" />
            <rect x="13" y="4" width="1" height="16" fill="#cfe3ff" />
            <rect x="2" y="19" width="12" height="1" fill="#cfe3ff" />
            {[[6, 16], [10, 15], [5, 12], [9, 11], [7, 8]].slice(0, jar.caught).map(([x, y]) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" fill="#fff6b0" />
            ))}
          </svg>
          <span className="font-pixel">{jar.caught}/{jar.goal}</span>
        </Go>
        <span className="nt-moon" role="img" aria-label={`Page scrolled ${Math.round(progress * 100)} percent`}>
          <svg viewBox="-11 -11 22 22" width="22" height="22" aria-hidden focusable="false">
            <circle r="9" fill="#2a3470" />
            <path d={moonPath(progress)} fill="#f6ecd8" />
          </svg>
        </span>
      </span>
    </header>
  );
};

export default NightNav;
