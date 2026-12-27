// PostersPage.tsx
// The poster series from Instagram, hung in a gallery after dark.
// With the lights off, the pointer is a torch: posters show only where it
// shines (keyboard focus moves the torch too). "Lights on" shows everything,
// and touch screens and reduced motion start with the lights on.

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { Instagram, Lightbulb, LightbulbOff } from "lucide-react";
import { NightNav } from "../components/home/NightNav";
import { HomeFooter } from "../components/home/HomeFooter";
import { Lightbox, type BoxState } from "../components/project/Lightbox";
import { INSTAGRAM, POSTER_SERIES } from "../data/posters";

const ALL = "all";

export const PostersPage = () => {
  const [show, setShow] = useState(ALL);
  const [dark, setDark] = useState(false);
  const [box, setBox] = useState<BoxState>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const series = show === ALL ? POSTER_SERIES : POSTER_SERIES.filter((s) => s.id === show);

  useEffect(() => {
    document.title = "Posters: Kreshant Kumar (@kreshrts)";
    document.body.classList.add("is-night");
    // The torch needs a mouse; start with it on only where it can work.
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setDark(fine && !reduced);
    return () => { document.body.classList.remove("is-night"); cancelAnimationFrame(raf.current); };
  }, []);

  /** Point the torch at a spot on the page (client coordinates). */
  const aim = (x: number, y: number) => {
    const w = wallRef.current;
    if (!w) return;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const r = w.getBoundingClientRect();
      w.style.setProperty("--tx", `${x - r.left}px`);
      w.style.setProperty("--ty", `${y - r.top}px`);
    });
  };
  const onMove = (e: ReactPointerEvent) => { if (e.pointerType === "mouse") aim(e.clientX, e.clientY); };
  const onFocus = (el: HTMLElement) => { const r = el.getBoundingClientRect(); aim(r.left + r.width / 2, r.top + r.height / 2); };

  return (
    <div className="night nt-posters">
      <a href="#main" className="nt-skip">Skip to content</a>
      <NightNav away />
      <main id="main" tabIndex={-1}>
        <section className="nt-section pt-head" aria-labelledby="pt-title">
          <div className="nt-wrap">
            <div className="nt-heading"><h1 id="pt-title" className="font-serif-display">Posters</h1></div>
            <p className="nt-lead">
              Personal poster work I share as @kreshrts, newest series first.
              {dark ? " The lights are off: use your cursor as a torch, or switch the lights on." : ""}
            </p>
            <div className="pt-controls">
              <div className="nt-pj-filters" role="group" aria-label="Show a series">
                {[{ id: ALL, name: "All series", n: POSTER_SERIES.reduce((a, s) => a + s.posters.length, 0) }, ...POSTER_SERIES.map((s) => ({ id: s.id, name: s.name, n: s.posters.length }))].map((s) => (
                  <button key={s.id} type="button" className="nt-pj-chip" aria-pressed={show === s.id} onClick={() => setShow(s.id)}>
                    {s.name} <span aria-hidden>{s.n}</span><span className="sr-only">, {s.n} posters</span>
                  </button>
                ))}
              </div>
              <span className="pt-actions">
                <button type="button" className="pt-switch" aria-pressed={!dark} onClick={() => setDark((d) => !d)}>
                  {dark ? <Lightbulb className="h-4 w-4" aria-hidden /> : <LightbulbOff className="h-4 w-4" aria-hidden />}
                  {dark ? "Lights on" : "Lights off"}
                </button>
                <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="nt-btn nt-btn-ghost">
                  <Instagram className="h-4 w-4" aria-hidden /> Follow @kreshrts<span className="sr-only"> (opens Instagram in a new tab)</span>
                </a>
              </span>
            </div>
          </div>
        </section>

        <div ref={wallRef} className={`pt-wall ${dark ? "is-dark" : ""}`} onPointerMove={onMove}>
          {series.map((s) => (
            <section key={s.id} className="pt-series" aria-labelledby={`pt-${s.id}`} style={{ "--acc": s.accent } as CSSProperties}>
              <div className="nt-wrap">
                <h2 id={`pt-${s.id}`} className="pt-series-name">{s.name} <span>{s.posters.length} posters</span></h2>
                <ul className="pt-grid">
                  {s.posters.map((p, i) => (
                    <li key={p.src} style={{ "--r": `${((i * 37) % 7) - 3}deg` } as CSSProperties}>
                      <button
                        type="button"
                        className="pt-poster"
                        onClick={() => setBox({ list: s.posters.map((x) => ({ src: x.src, alt: `${x.title}, from ${s.name}` })), i })}
                        onFocus={(e) => onFocus(e.currentTarget)}
                      >
                        <img src={p.thumb} alt={`${p.title}, from ${s.name}`} loading="lazy" decoding="async" />
                        <span className="pt-cap">{p.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
          <div className="pt-torch" aria-hidden />
        </div>
      </main>
      <HomeFooter />
      <Lightbox box={box} setBox={setBox} />
      <div className="nt-grain" aria-hidden />
    </div>
  );
};

export default PostersPage;
