// Scenery.tsx
// Painted strips that carry the night scene down the page.
//   meadow – the hero's meadow continuing and fading into the work section
//   flags  – a string of Himalayan prayer flags
//   ridge  – a grassy ridge at the bottom of the page
// Each strip is drawn once per size on a canvas; nothing animates.

import { useEffect, useRef } from "react";
import { grain, rng, ridge, ridgePath, ridgeY } from "./nightScene";

type Kind = "meadow" | "flags" | "ridge";

const FLOWERS = ["#f6ecd8", "#e9a8c0", "#f4c25a", "#c2b6f2"];

function flower(c: CanvasRenderingContext2D, x: number, y: number, size: number, col: string, stem = true) {
  if (stem) {
    c.strokeStyle = "#2f5a6a";
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x, y + size * 4);
    c.quadraticCurveTo(x + size, y + size * 2, x, y);
    c.stroke();
  }
  c.fillStyle = col;
  for (let k = 0; k < 5; k++) {
    c.beginPath();
    c.ellipse(x + Math.cos(k * 1.26) * size, y + Math.sin(k * 1.26) * size, size * 0.9, size * 0.62, k * 1.26, 0, 7);
    c.fill();
  }
  c.fillStyle = "#f4c25a";
  c.beginPath();
  c.arc(x, y, size * 0.45, 0, 7);
  c.fill();
}

function blade(c: CanvasRenderingContext2D, x: number, y: number, h: number, lean: number, col: string) {
  c.strokeStyle = col;
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + lean * 0.3, y - h * 0.6, x + lean, y - h);
  c.stroke();
}

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,236,170,${a})`);
  g.addColorStop(0.25, `rgba(255,214,120,${a * 0.5})`);
  g.addColorStop(1, "rgba(255,214,120,0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawMeadow(c: CanvasRenderingContext2D, w: number, h: number) {
  const r = rng(31);
  // Ground that starts as the hero's meadow colour and fades into the page.
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#16304f");
  g.addColorStop(0.45, "rgba(22,48,79,0.75)");
  g.addColorStop(1, "rgba(16,22,58,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.lineCap = "round";
  // Brush dabs, thinning out further down
  for (let i = 0; i < w * 0.35; i++) {
    const y = h * Math.pow(r(), 1.8);
    const x = r() * w;
    c.globalAlpha = (1 - y / h) * (0.2 + r() * 0.35);
    c.strokeStyle = "#23456a";
    c.lineWidth = 3 + r() * 5;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 8 + r() * 14, y - 2 - r() * 4);
    c.stroke();
  }
  c.globalAlpha = 1;
  // Grass and flowers: dense at the top, sparse lower down, thicker at the edges
  const n = Math.round(w / 6);
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const edge = Math.min(x, w - x) / (w / 2); // 0 at the edges, 1 in the middle
    const depth = Math.pow(r(), 1.4 + edge * 1.6);
    const y = 8 + depth * h * 0.9;
    const fade = 1 - y / h;
    c.globalAlpha = Math.min(1, fade * 1.3);
    blade(c, x, y, 8 + r() * 10, (r() - 0.5) * 10, r() > 0.5 ? "#2f5a6a" : "#3c6f78");
    if (r() < 0.45) flower(c, x + (r() - 0.5) * 6, y - 8 - r() * 6, 2.2 + r() * 1.6, FLOWERS[i % 4]);
  }
  c.globalAlpha = 1;
  // A few resting fireflies
  for (let i = 0; i < Math.max(4, w / 160); i++) glow(c, r() * w, 20 + r() * h * 0.6, 14 + r() * 8, 0.5 + r() * 0.3);
  grain(c, w, h, 0.18);
}

function drawFlags(c: CanvasRenderingContext2D, w: number, h: number) {
  // Traditional five colours: blue, white, red, green, yellow (muted for night)
  const cols = ["#5b7fd1", "#e9e4d6", "#d0645a", "#5fa48c", "#e8bd52"];
  const r = rng(9);
  const y0 = h * 0.22, y1 = h * 0.42, sag = h * 0.34;
  const at = (t: number) => {
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag) + t * t * y1;
    return y;
  };
  c.strokeStyle = "rgba(246,236,216,0.35)";
  c.lineWidth = 1.2;
  c.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    if (i) c.lineTo(t * w, at(t));
    else c.moveTo(0, at(0));
  }
  c.stroke();
  const fw = Math.max(22, Math.min(34, w / 34));
  const count = Math.floor(w / (fw * 1.35));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = t * w;
    const y = at(t);
    const fh = fw * 1.25;
    const tilt = (r() - 0.5) * 0.12;
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.globalAlpha = 0.78;
    c.fillStyle = cols[i % 5];
    c.beginPath();
    c.moveTo(-fw / 2, 0);
    c.lineTo(fw / 2, 0);
    c.lineTo(fw / 2 + (r() - 0.5) * 3, fh);
    c.quadraticCurveTo(0, fh - 3 + r() * 6, -fw / 2 + (r() - 0.5) * 3, fh);
    c.closePath();
    c.fill();
    // a faint printed mark in the middle of each flag
    c.globalAlpha = 0.18;
    c.fillStyle = "#10163a";
    c.beginPath();
    c.arc(0, fh * 0.45, fw * 0.18, 0, 7);
    c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
  grain(c, w, h, 0.2);
}

function drawRidge(c: CanvasRenderingContext2D, w: number, h: number) {
  const r = rng(44);
  const back = ridge(w, h * 0.55, h * 0.25, 5, 140);
  ridgePath(c, back, h + 10);
  c.fillStyle = "#1a2a5c";
  c.fill();
  const front = frontRidge(w, h);
  ridgePath(c, front, h + 10);
  c.fillStyle = "#16304f";
  c.fill();
  c.globalAlpha = 0.5;
  ridgePath(c, front, h + 10);
  c.strokeStyle = "#6f86c8";
  c.lineWidth = 1.6;
  c.stroke();
  c.globalAlpha = 1;
  for (let x = 0; x < w; x += 3 + r() * 5) {
    const y = ridgeY(front, x) + 2;
    blade(c, x, y + 4, 6 + r() * 12, (r() - 0.5) * 8, r() > 0.5 ? "#2f5a6a" : "#3c6f78");
    if (r() < 0.12) flower(c, x, y - 4 - r() * 6, 2 + r() * 1.5, FLOWERS[(x | 0) % 4]);
  }
  for (let i = 0; i < Math.max(3, w / 220); i++) glow(c, r() * w, h * (0.35 + r() * 0.4), 12 + r() * 8, 0.6);
  grain(c, w, h, 0.18);
}

/** The ridge line the walking mini-me stands on. */
export const frontRidge = (w: number, h: number) => ridge(w, h * 0.78, h * 0.18, 13, 110);

const DRAW: Record<Kind, (c: CanvasRenderingContext2D, w: number, h: number) => void> = {
  meadow: drawMeadow,
  flags: drawFlags,
  ridge: drawRidge,
};

export const Scenery = ({ kind, className = "" }: { kind: Kind; className?: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    let lastW = 0;
    const paint = () => {
      const b = cv.getBoundingClientRect();
      if (!b.width || Math.abs(b.width - lastW) < 1) return;
      lastW = b.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(b.width * dpr);
      cv.height = Math.round(b.height * dpr);
      const c = cv.getContext("2d");
      if (!c) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, b.width, b.height);
      DRAW[kind](c, b.width, b.height);
    };
    const ro = new ResizeObserver(paint);
    ro.observe(cv);
    return () => ro.disconnect();
  }, [kind]);

  return <canvas ref={ref} className={`nt-scenery nt-scenery-${kind} ${className}`} aria-hidden />;
};

export default Scenery;
