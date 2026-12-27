// RidgeWalker.tsx
// The grassy ridge above the footer, with pixel Kreshant strolling along it.
// He walks, stops to look around, turns at the edges, and says hi when tapped.
// The sprite sheet /images/me/mini-me-walk.png has 5 frames of 22 × 36:
// four walking frames and one standing frame.

import { useEffect, useRef, useState } from "react";
import { Scenery, frontRidge } from "./Scenery";
import { ridgeY, type Pt } from "./nightScene";

const FW = 22;
const FH = 36;
const STAND = 4;
const LINES = ["Hi! Write to me up there.", "Nice night for a walk.", "Still carrying my fireflies.", "Psst. I read every email."];

export const RidgeWalker = () => {
  const boxRef = useRef<HTMLDivElement>(null);
  const meRef = useRef<HTMLButtonElement>(null);
  const sayRef = useRef<HTMLParagraphElement>(null);
  const [say, setSay] = useState("");
  const s = useRef({
    x: 0.7, dir: -1, frame: STAND, tick: 0, pause: 90, w: 0, h: 0, pts: [] as Pt[],
    scale: 3, visible: false, raf: 0, last: 0, hop: 0, reduced: false,
  });
  const sayTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const st = s.current;
    st.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = boxRef.current;
    const me = meRef.current;
    if (!box || !me) return;

    const measure = () => {
      const b = box.getBoundingClientRect();
      st.w = b.width;
      st.h = b.height;
      st.pts = frontRidge(b.width, b.height);
      st.scale = b.width < 600 ? 2 : 3;
      me.style.width = `${FW * st.scale}px`;
      me.style.height = `${FH * st.scale}px`;
      place();
    };

    const place = () => {
      const px = st.x * st.w;
      // Feet are 2px above the bottom of the frame; sink 1px into the grass.
      const ground = ridgeY(st.pts, px) + 4;
      const lift = st.hop > 0 ? Math.sin((st.hop / 24) * Math.PI) * 10 : 0;
      me.style.transform = `translate3d(${px - (FW * st.scale) / 2}px, ${ground - FH * st.scale + 2 * st.scale - lift}px, 0) scaleX(${st.dir})`;
      me.style.setProperty("--frame", String(st.frame));
      if (sayRef.current) {
        const bx = Math.min(Math.max(8, px - 30), st.w - 230);
        sayRef.current.style.transform = `translate3d(${bx}px, ${ground - FH * st.scale - 14}px, 0)`;
      }
    };

    const step = (t: number) => {
      st.raf = 0;
      const dt = st.last ? Math.min(3, (t - st.last) / 16.67) : 1;
      st.last = t;
      if (st.hop > 0) st.hop = Math.max(0, st.hop - dt);
      if (st.pause > 0) {
        st.pause -= dt;
        st.frame = STAND;
        if (st.pause <= 0 && Math.random() < 0.35) st.dir *= -1; // looks around, sometimes turns back
      } else {
        const speed = (0.55 * dt) / Math.max(st.w, 1);
        st.x += st.dir * speed * (st.scale / 3) * 1.4;
        st.tick += dt;
        if (st.tick > 7) { st.tick = 0; st.frame = (st.frame + 1) % 4; }
        const margin = 40 / Math.max(st.w, 1);
        if (st.x < margin || st.x > 1 - margin) { st.x = Math.min(1 - margin, Math.max(margin, st.x)); st.dir *= -1; st.pause = 50; }
        else if (Math.random() < 0.0025 * dt) st.pause = 80 + Math.random() * 140;
      }
      place();
      if (st.visible) st.raf = requestAnimationFrame(step);
      else st.last = 0;
    };

    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      st.visible = e.isIntersecting;
      if (st.visible && !st.reduced && !st.raf) st.raf = requestAnimationFrame(step);
    });
    io.observe(box);
    measure();
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(st.raf); st.raf = 0; window.clearTimeout(sayTimer.current); };
  }, []);

  const poke = () => {
    const st = s.current;
    st.hop = 24;
    st.pause = Math.max(st.pause, 150);
    if (st.reduced) st.hop = 0;
    setSay(LINES[Math.floor(Math.random() * LINES.length)]);
    window.clearTimeout(sayTimer.current);
    sayTimer.current = window.setTimeout(() => setSay(""), 2800);
  };

  return (
    <div ref={boxRef} className="nt-ridgebox">
      <Scenery kind="ridge" className="nt-ridge" />
      <button ref={meRef} type="button" className="nt-walker" onClick={poke} aria-label="Say hi to pixel Kreshant">
        <span className="nt-walker-sprite pixelated" aria-hidden />
      </button>
      <p ref={sayRef} className={`nt-walker-say ${say ? "is-on" : ""}`} aria-live="polite">{say}</p>
    </div>
  );
};

export default RidgeWalker;
