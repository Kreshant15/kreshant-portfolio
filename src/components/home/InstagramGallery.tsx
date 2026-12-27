// InstagramGallery.tsx
// Posters pegged like polaroids to a string of fairy lights that drifts past.
// Hover or focus pauses it, dragging flings it, the arrows nudge it, and the
// polaroids swing as the string moves. Each poster opens in a dialog.
// With reduced motion the string stays still and the arrows step through it.

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Instagram, Pause, Play, X } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { pauseScroll, resumeScroll } from "./smoothScroll";

const PROFILE = "https://instagram.com/kreshrts";

const posts = [
  { src: "/images/insta/Rebirth.webp", title: "Rebirth" },
  { src: "/images/insta/Ahinsa.webp", title: "Ahiṃsā" },
  { src: "/images/insta/Digital-Skin.webp", title: "Digital Skin" },
  { src: "/images/insta/antaryatra.webp", title: "Antaryātrā" },
  { src: "/images/insta/Ember.webp", title: "Ember" },
  { src: "/images/insta/krodh.webp", title: "Krodh" },
  { src: "/images/insta/Greed.webp", title: "Greed" },
  { src: "/images/insta/Lo-Fi-Utopia.webp", title: "Lo-Fi Utopia" },
  { src: "/images/insta/Maya.webp", title: "Maya" },
  { src: "/images/insta/Missing-Link.webp", title: "Missing Link" },
  { src: "/images/insta/Moksha.webp", title: "Moksha" },
  { src: "/images/insta/Pixelation.webp", title: "Pixelation" },
  { src: "/images/insta/Shakti.webp", title: "Shakti" },
  { src: "/images/insta/Wisdom.webp", title: "Wisdom" },
  { src: "/images/insta/Pixel-Drift.webp", title: "Pixel Drift" },
];

const BULBS = ["#f4c25a", "#e9a8c0", "#9fe0d0", "#c2b6f2", "#ffb86b"];
const TILT = [-3, 2.5, -1, 3, -2.2, 1.4];
const SPEED = 0.45; // px per frame at 60 fps

export const InstagramGallery = () => {
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const marqRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const st = useRef({
    off: 0, vel: 0, hover: false, paused: false, drag: null as null | { last: number; v: number },
    moved: 0, visible: false, raf: 0, last: 0, swing: [] as { a: number; v: number }[], reduced: false,
  });

  st.current.paused = paused;

  const step = useCallback((t: number) => {
    const s = st.current;
    s.raf = 0;
    const row = rowRef.current;
    if (!row) return;
    const dt = s.last ? Math.min(3, (t - s.last) / 16.67) : 1;
    s.last = t;
    const base = s.reduced ? 0 : SPEED;
    const target = s.paused || s.hover || s.drag ? 0 : base;
    if (!s.drag) {
      s.vel += (target - s.vel) * 0.04 * dt;
      s.off += s.vel * dt;
    }
    const half = row.scrollWidth / 2;
    if (half > 0) s.off = ((s.off % half) + half) % half;
    row.style.transform = `translate3d(${-s.off}px,0,0)`;
    const pull = Math.max(-14, Math.min(14, -s.vel * 1.3));
    let busy = Math.abs(s.vel - target) > 0.01 || target !== 0;
    const pins = row.children;
    for (let i = 0; i < pins.length; i++) {
      const w = (s.swing[i] ??= { a: 0, v: 0 });
      w.v += (pull - w.a) * 0.05 * dt;
      w.v *= Math.pow(0.9, dt);
      w.a += w.v * dt;
      if (Math.abs(w.v) > 0.01 || Math.abs(w.a - pull) > 0.05) busy = true;
      (pins[i] as HTMLElement).style.setProperty("--sw", `${w.a.toFixed(2)}deg`);
    }
    if (s.visible && (busy || s.drag)) s.raf = requestAnimationFrame(step);
    else s.last = 0;
  }, []);

  const wake = useCallback(() => {
    const s = st.current;
    if (!s.raf && s.visible) s.raf = requestAnimationFrame(step);
  }, [step]);

  useEffect(() => {
    const s = st.current;
    s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; if (s.visible) wake(); });
    if (marqRef.current) io.observe(marqRef.current);
    return () => { io.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; };
  }, [wake]);

  useEffect(() => { wake(); }, [paused, wake]);

  // Dialog open / close
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open !== null && !d.open) { d.showModal(); pauseScroll(); }
    if (open === null && d.open) d.close();
  }, [open]);

  const pitch = () => {
    const first = rowRef.current?.children[0] as HTMLElement | undefined;
    if (!first) return 270;
    const gap = parseFloat(getComputedStyle(rowRef.current!).columnGap || "40");
    return first.offsetWidth + gap;
  };
  const nudge = (dir: number) => {
    const s = st.current;
    if (s.reduced) s.off += dir * pitch();
    else s.vel += dir * 14;
    wake();
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const s = st.current;
    s.drag = { last: e.clientX, v: 0 };
    s.moved = 0;
    const move = (ev: PointerEvent) => {
      if (!s.drag) return;
      const dx = ev.clientX - s.drag.last;
      s.drag.last = ev.clientX;
      s.drag.v = dx;
      s.off -= dx;
      s.vel = -dx;
      s.moved += Math.abs(dx);
      marqRef.current?.classList.toggle("is-drag", s.moved > 6);
      wake();
    };
    const up = () => {
      if (s.drag) s.vel = Math.max(-28, Math.min(28, -s.drag.v));
      s.drag = null;
      marqRef.current?.classList.remove("is-drag");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.setTimeout(() => { s.moved = 0; }, 40);
      wake();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const show = (i: number, from: HTMLElement) => {
    if (st.current.moved > 6) return;
    returnTo.current = from;
    setOpen(i);
  };
  const stepPost = (dir: number) => setOpen((i) => (i === null ? i : (i + dir + posts.length) % posts.length));
  const close = () => { setOpen(null); resumeScroll(); returnTo.current?.focus(); };
  const current = open === null ? null : posts[open];

  return (
    <section id="instagram" aria-labelledby="ig-title" className="nt-section nt-insta">
      <div className="nt-wrap">
        <div className="nt-section-top">
          <div>
            <SectionHeading id="ig-title">On Instagram</SectionHeading>
            <p className="nt-lead">
              Personal poster work I share as @kreshrts. Hover to stop the string, drag to swing it, or open a poster.
            </p>
          </div>
          <a href={PROFILE} target="_blank" rel="noopener noreferrer" className="nt-btn nt-btn-ghost">
            <Instagram className="h-4 w-4" aria-hidden />
            Follow @kreshrts
            <span className="sr-only"> (opens Instagram in a new tab)</span>
          </a>
        </div>
      </div>

      <div
        ref={marqRef}
        className="nt-marq"
        onPointerDown={onPointerDown}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") { st.current.hover = true; wake(); } }}
        onPointerLeave={() => { st.current.hover = false; wake(); }}
        onFocus={() => { st.current.hover = true; wake(); }}
        onBlur={() => { st.current.hover = false; wake(); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); nudge(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); nudge(-1); }
        }}
      >
        <ul ref={rowRef} className="nt-row" aria-label="Instagram posters">
          {[0, 1].flatMap((copy) =>
            posts.map((p, i) => (
              <li
                key={`${copy}-${p.src}`}
                className="nt-pin"
                style={{ ["--r" as string]: `${TILT[i % TILT.length]}deg` }}
                aria-hidden={copy === 1 ? true : undefined}
              >
                <span className="nt-bulb" aria-hidden style={{ background: BULBS[i % BULBS.length], animationDelay: `${-(i * 0.7) % 2.6}s` }} />
                <button
                  type="button"
                  tabIndex={copy === 1 ? -1 : 0}
                  onClick={(e) => show(i, e.currentTarget)}
                  aria-label={`Open poster: ${p.title}`}
                >
                  <img src={p.src} alt="" width={1080} height={1350} loading="lazy" draggable={false} />
                  <span className="nt-pin-cap font-pixel">{p.title}</span>
                </button>
              </li>
            )),
          )}
        </ul>
      </div>

      <div className="nt-wrap nt-marq-ctl">
        <button type="button" className="nt-iconbtn" onClick={() => nudge(-1)} aria-label="Move the string back">
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <button type="button" className="nt-iconbtn" onClick={() => setPaused((v) => !v)} aria-pressed={paused} aria-label={paused ? "Play the slideshow" : "Pause the slideshow"}>
          {paused ? <Play className="h-5 w-5" aria-hidden /> : <Pause className="h-5 w-5" aria-hidden />}
        </button>
        <button type="button" className="nt-iconbtn" onClick={() => nudge(1)} aria-label="Move the string forward">
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className="nt-dialog"
        aria-label={current ? `Poster: ${current.title}` : "Poster"}
        onClose={close}
        onClick={(e) => { if (e.target === dialogRef.current) close(); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") stepPost(1);
          if (e.key === "ArrowLeft") stepPost(-1);
        }}
      >
        {current && (
          <figure>
            <img src={current.src} alt={current.title} />
            <figcaption>
              <span className="nt-dialog-title">{current.title}</span>
              <span className="nt-dialog-actions">
                <a href={PROFILE} target="_blank" rel="noopener noreferrer" className="nt-btn nt-btn-ghost nt-btn-sm">
                  View on Instagram<span className="sr-only"> (opens in a new tab)</span>
                </a>
                <button type="button" className="nt-iconbtn" onClick={() => stepPost(-1)} aria-label="Previous poster">
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button type="button" className="nt-iconbtn" onClick={() => stepPost(1)} aria-label="Next poster">
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
                <button type="button" className="nt-iconbtn" onClick={close} aria-label="Close" autoFocus>
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </section>
  );
};

export default InstagramGallery;
