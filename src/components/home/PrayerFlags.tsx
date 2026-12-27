// PrayerFlags.tsx
// A string of Tibetan prayer flags waving in the wind above the About section.
// Each flag is a small cloth mesh: pinned along its top edge, rippling more
// toward the free bottom edge, with gusts that come and go. Folds are shaded
// lighter and darker so the cloth reads as moving. Animates only while on
// screen; still with reduced motion.

import { useEffect, useRef } from "react";

// Traditional order: blue, white, red, green, yellow (muted for night)
const COLS: [number, number, number][] = [
  [91, 127, 209], [233, 228, 214], [208, 100, 90], [95, 164, 140], [232, 189, 82],
];
const NU = 6; // columns in each flag mesh
const NV = 7; // rows

export const PrayerFlags = ({ className = "" }: { className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const c = cv.getContext("2d");
    if (!c) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, visible = false;

    const size = () => {
      const b = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = b.width;
      h = b.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const draw = (t: number) => {
      const time = reduced ? 0 : t / 1000;
      c.clearRect(0, 0, w, h);
      // Gusts: a slow swell in wind strength
      const gust = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(time * 0.37) * Math.sin(time * 0.13 + 1.7));
      const y0 = h * 0.18, y1 = h * 0.3, sag = h * 0.22 + Math.sin(time * 0.6) * h * 0.015 * gust;
      const wire = (u: number) => (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag) + u * u * y1;

      c.strokeStyle = "rgba(246,236,216,0.35)";
      c.lineWidth = 1.2;
      c.beginPath();
      for (let i = 0; i <= 60; i++) { const u = i / 60; if (i) c.lineTo(u * w, wire(u)); else c.moveTo(0, wire(0)); }
      c.stroke();

      const fw = Math.max(22, Math.min(34, w / 34));
      const fh = fw * 1.3;
      const count = Math.floor(w / (fw * 1.35));
      const pts: [number, number][] = new Array((NU + 1) * (NV + 1));
      for (let f = 0; f < count; f++) {
        const u = (f + 0.5) / count;
        const ax = u * w - fw / 2;
        const ay = wire(u);
        const phase = f * 0.55;
        // Build the mesh. The wind blows to the right; the cloth bends and ripples.
        for (let j = 0; j <= NV; j++) {
          const v = j / NV;
          for (let i = 0; i <= NU; i++) {
            const s = i / NU;
            const wave = Math.sin(time * 3.1 - v * 3.2 - s * 2.4 + phase);
            const flutter = Math.sin(time * 7.3 - v * 6 + s * 3 + phase * 1.7) * 0.25;
            const bend = v * v * fw * 0.55 * gust;          // pushed downwind
            const dx = bend + (wave + flutter) * v * fw * 0.22 * gust;
            const dy = -v * v * fh * 0.18 * gust + Math.cos(time * 3.1 - v * 3 + phase) * v * fh * 0.05;
            pts[j * (NU + 1) + i] = [ax + s * fw + dx, ay + 1 + v * fh + dy];
          }
        }
        const [r, g, b] = COLS[f % 5];
        for (let j = 0; j < NV; j++) {
          for (let i = 0; i < NU; i++) {
            const p00 = pts[j * (NU + 1) + i], p10 = pts[j * (NU + 1) + i + 1];
            const p01 = pts[(j + 1) * (NU + 1) + i], p11 = pts[(j + 1) * (NU + 1) + i + 1];
            // Shade by how far the cell is stretched sideways: folds catch the moonlight.
            const slope = (p10[0] - p00[0]) / (fw / NU);
            const k = Math.max(0.55, Math.min(1.25, 0.6 + slope * 0.45));
            c.fillStyle = `rgba(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0},0.85)`;
            c.beginPath();
            c.moveTo(p00[0], p00[1]);
            c.lineTo(p10[0] + 0.4, p10[1]);
            c.lineTo(p11[0] + 0.4, p11[1] + 0.4);
            c.lineTo(p01[0], p01[1] + 0.4);
            c.closePath();
            c.fill();
          }
        }
        // A faint printed mark in the middle of each flag (follows the cloth)
        const m = pts[Math.round(NV * 0.45) * (NU + 1) + NU / 2];
        c.fillStyle = "rgba(16,22,58,0.2)";
        c.beginPath();
        c.arc(m[0], m[1], fw * 0.17, 0, Math.PI * 2);
        c.fill();
      }
    };

    const loop = (t: number) => {
      raf = 0;
      draw(t);
      if (visible && !reduced) raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduced && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return <canvas ref={ref} className={`nt-scenery ${className}`} aria-hidden />;
};

export default PrayerFlags;
