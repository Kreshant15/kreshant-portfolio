// nightScene.ts
// Small drawing helpers for the painted night scene on the homepage.
// Everything is drawn once per resize onto canvases; only fireflies animate.

export type Pt = [number, number];

/** Seeded random numbers, so the hills look the same on every visit. */
export const rng = (seed: number) => {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Ridge points across a width. baseY and amp are in pixels. */
export function ridge(width: number, baseY: number, amp: number, seed: number, step: number): Pt[] {
  const r = rng(seed);
  const pts: Pt[] = [];
  for (let x = -120; x < width + 240; x += step * (0.6 + r() * 0.8)) {
    pts.push([x, baseY - r() * amp]);
  }
  return pts;
}

/** Height of a ridge at x, eased between points so it matches the drawn curve. */
export function ridgeY(p: Pt[], x: number): number {
  for (let i = 1; i < p.length; i++) {
    if (p[i][0] >= x) {
      const [ax, ay] = p[i - 1];
      const [bx, by] = p[i];
      const t = (x - ax) / (bx - ax);
      return ay + (by - ay) * (1 - Math.cos(Math.PI * t)) / 2;
    }
  }
  return p[p.length - 1][1];
}

export function ridgePath(c: CanvasRenderingContext2D, p: Pt[], bottom: number) {
  c.beginPath();
  c.moveTo(p[0][0], bottom);
  c.lineTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1];
    const [bx, by] = p[i];
    const m = (ax + bx) / 2;
    c.bezierCurveTo(m, ay, m, by, bx, by);
  }
  c.lineTo(p[p.length - 1][0], bottom);
  c.closePath();
}

/** Paper-like grain laid only over what is already painted on the canvas. */
export function grain(c: CanvasRenderingContext2D, w: number, h: number, alpha: number) {
  const n = document.createElement("canvas");
  n.width = n.height = 180;
  const g = n.getContext("2d");
  if (!g) return;
  const r = rng(7);
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${alpha * r()})` : `rgba(10,10,40,${alpha * r()})`;
    g.fillRect(r() * 180, r() * 180, 1 + r() * 1.4, 1 + r() * 1.4);
  }
  const pattern = c.createPattern(n, "repeat");
  if (!pattern) return;
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = pattern;
  c.fillRect(0, 0, w, h);
  c.restore();
}

/** A soft round glow, used for fireflies. */
export function glowSprite(hex: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, "#fffbe6");
    q.addColorStop(0.18, hex + "dd");
    q.addColorStop(0.5, hex + "3a");
    q.addColorStop(1, hex + "00");
    g.fillStyle = q;
    g.fillRect(0, 0, 64, 64);
  }
  return c;
}

/** The current time in Dharamshala, e.g. "6:42 pm". */
export function dharamshalaTime(date = new Date()) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\s?(am|pm)$/i, (_m, a: string) => " " + a.toLowerCase());
}
