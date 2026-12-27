// cardEffects.ts
// Small canvas effects that play over a project cover while it is hovered.
// One preset per project, each drawn from the project's own visual language:
//   drips   – DripHive: paint drips running from the top edge
//   burst   – Vexel: a comic starburst and sparkles
//   orb     – Aura: a soft mood orb that follows the pointer, sending out rings
//   bounce  – Banana Quest: pixel coins hopping up and bouncing
//   pixels  – Pixel Era: squares flickering around the pointer
//   embers  – Antaryatra: embers rising and swaying
// The loop runs only while something is on screen.

export type Preset = "drips" | "burst" | "orb" | "bounce" | "pixels" | "embers";

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; s: number; k?: number };

export class CardFx {
  private c: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private ps: P[] = [];
  private hover = false;
  private mx = 0;
  private my = 0;
  private ox = 0;
  private oy = 0;
  private raf = 0;
  private last = 0;
  private spawnT = 0;
  private alpha = 0;

  constructor(private canvas: HTMLCanvasElement, private preset: Preset, private color: string) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    this.c = ctx;
  }

  resize() {
    const b = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = b.width;
    this.h = b.height;
    this.canvas.width = Math.round(b.width * dpr);
    this.canvas.height = Math.round(b.height * dpr);
    this.c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  enter(x: number, y: number) {
    this.hover = true;
    this.mx = this.ox = x;
    this.my = this.oy = y;
    const r = Math.random;
    switch (this.preset) {
      case "drips":
        for (let i = 0; i < 7; i++) this.drip(r() * this.w);
        break;
      case "burst":
        this.ps.push({ x, y, vx: 0, vy: 0, life: 0, max: 46, s: 1, k: -1 });
        break;
      case "bounce":
        for (let i = 0; i < 5; i++) this.coin(this.w * (0.15 + r() * 0.7));
        break;
      default:
        break;
    }
    this.wake();
  }

  move(x: number, y: number) {
    const dx = x - this.mx, dy = y - this.my;
    this.mx = x;
    this.my = y;
    const dist = Math.hypot(dx, dy);
    if (this.preset === "burst" && Math.random() < dist / 40) this.spark(x, y);
    if (this.preset === "pixels") for (let i = 0; i < Math.min(4, dist / 8); i++) this.pixel(x, y);
    if (this.preset === "drips" && Math.random() < dist / 200) this.drip(x);
    this.wake();
  }

  leave() {
    this.hover = false;
    this.wake();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private wake() {
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.step);
    }
  }

  private drip(x: number) {
    const r = Math.random;
    this.ps.push({ x, y: 0, vx: 0, vy: 1.2 + r() * 1.6, life: 0, max: this.h * (0.12 + r() * 0.35), s: 3 + r() * 5 });
  }
  private spark(x: number, y: number) {
    const r = Math.random, a = r() * Math.PI * 2;
    this.ps.push({ x, y, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2 - 0.4, life: 0, max: 30 + r() * 20, s: 4 + r() * 5 });
  }
  private coin(x: number) {
    const r = Math.random;
    this.ps.push({ x, y: this.h + 10, vx: (r() - 0.5) * 1.6, vy: -(5 + r() * 3.5), life: 0, max: 140, s: 3, k: 0 });
  }
  private pixel(x: number, y: number) {
    const g = 14, r = Math.random;
    const cx = Math.floor((x + (r() - 0.5) * 70) / g) * g, cy = Math.floor((y + (r() - 0.5) * 70) / g) * g;
    this.ps.push({ x: cx, y: cy, vx: 0, vy: 0, life: 0, max: 26 + r() * 30, s: g });
  }
  private ember() {
    const r = Math.random;
    this.ps.push({ x: this.w * (0.1 + r() * 0.8), y: this.h + 6, vx: 0, vy: -(0.6 + r() * 1.1), life: 0, max: 120 + r() * 80, s: 1.5 + r() * 2.2, k: r() * 6 });
  }

  private step = (t: number) => {
    this.raf = 0;
    const dt = Math.min(2.5, (t - this.last) / 16.67);
    this.last = t;
    const c = this.c, col = this.color, r = Math.random;
    this.alpha += ((this.hover ? 1 : 0) - this.alpha) * 0.12;
    c.clearRect(0, 0, this.w, this.h);

    // continuous spawners while hovered
    this.spawnT += dt;
    if (this.hover) {
      if (this.preset === "embers" && this.spawnT > 3) { this.spawnT = 0; this.ember(); }
      if (this.preset === "bounce" && this.spawnT > 28) { this.spawnT = 0; this.coin(this.w * (0.1 + r() * 0.8)); }
      if (this.preset === "orb" && this.spawnT > 50) { this.spawnT = 0; this.ps.push({ x: this.ox, y: this.oy, vx: 0, vy: 0, life: 0, max: 70, s: 0, k: 1 }); }
    }

    if (this.preset === "orb") {
      this.ox += (this.mx - this.ox) * 0.12 * dt;
      this.oy += (this.my - this.oy) * 0.12 * dt;
      if (this.alpha > 0.01) {
        const R = Math.min(this.w, this.h) * 0.32;
        const g = c.createRadialGradient(this.ox, this.oy, 0, this.ox, this.oy, R);
        g.addColorStop(0, `rgba(255,255,255,${0.55 * this.alpha})`);
        g.addColorStop(0.25, hexA(col, 0.5 * this.alpha));
        g.addColorStop(1, hexA(col, 0));
        c.globalCompositeOperation = "lighter";
        c.fillStyle = g;
        c.fillRect(0, 0, this.w, this.h);
        c.globalCompositeOperation = "source-over";
      }
    }

    for (const p of this.ps) {
      p.life += dt;
      const f = 1 - p.life / p.max;
      switch (this.preset) {
        case "drips": {
          if (p.y < p.max) p.y = Math.min(p.max, p.y + p.vy * dt * (1 - p.y / (p.max * 1.15)));
          const a = this.hover ? 1 : Math.max(0, f);
          c.fillStyle = hexA(col, 0.92 * a);
          c.strokeStyle = `rgba(10,14,40,${0.5 * a})`;
          c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(p.x - p.s / 2, 0);
          c.lineTo(p.x - p.s / 2, p.y);
          c.arc(p.x, p.y, p.s * 0.75, Math.PI, 0, true);
          c.lineTo(p.x + p.s / 2, 0);
          c.closePath();
          c.fill();
          c.stroke();
          if (this.hover) p.life = Math.min(p.life, p.max * 0.5);
          break;
        }
        case "burst": {
          if (p.k === -1) {
            const k = Math.min(1, p.life / 10);
            const ease = 1 + 0.35 * Math.sin(k * Math.PI) ;
            const R = Math.min(this.w, this.h) * 0.3 * k * ease;
            const a = Math.max(0, Math.min(1, f * 2.2));
            starburst(c, p.x, p.y, R, R * 0.62, 14, hexA(col, 0.9 * a), `rgba(10,14,40,${0.9 * a})`);
            starburst(c, p.x, p.y, R * 0.55, R * 0.36, 14, `rgba(255,214,90,${a})`, "transparent");
          } else {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            sparkle(c, p.x, p.y, p.s * Math.max(0, f), `rgba(255,240,180,${Math.max(0, f)})`);
          }
          break;
        }
        case "orb": {
          const R = Math.min(this.w, this.h) * (0.12 + (p.life / p.max) * 0.5);
          c.strokeStyle = hexA(col, 0.6 * Math.max(0, f));
          c.lineWidth = 2;
          c.beginPath();
          c.arc(p.x, p.y, R, 0, Math.PI * 2);
          c.stroke();
          break;
        }
        case "bounce": {
          p.vy += 0.28 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > this.h - 8 && p.vy > 0) { p.y = this.h - 8; p.vy *= -0.55; p.k = (p.k || 0) + 1; if ((p.k || 0) > 2) p.life = Math.max(p.life, p.max - 20); }
          pixelCoin(c, p.x, p.y, p.s, Math.max(0, Math.min(1, f * 4)), p.life);
          break;
        }
        case "pixels": {
          const a = Math.max(0, f) * (0.5 + 0.5 * Math.sin(p.life * 0.8));
          c.fillStyle = hexA(col, 0.75 * a);
          c.fillRect(p.x + 1, p.y + 1, p.s - 2, p.s - 2);
          break;
        }
        case "embers": {
          p.y += p.vy * dt;
          p.x += Math.sin(p.life * 0.05 + (p.k || 0)) * 0.5 * dt;
          const a = Math.max(0, Math.min(1, f * 3)) * (0.6 + 0.4 * Math.sin(p.life * 0.3));
          const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 4);
          g.addColorStop(0, `rgba(255,236,180,${a})`);
          g.addColorStop(0.3, hexA(col, 0.7 * a));
          g.addColorStop(1, hexA(col, 0));
          c.globalCompositeOperation = "lighter";
          c.fillStyle = g;
          c.fillRect(p.x - p.s * 4, p.y - p.s * 4, p.s * 8, p.s * 8);
          c.globalCompositeOperation = "source-over";
          break;
        }
      }
    }
    this.ps = this.ps.filter((p) => p.life < p.max && p.y > -40);
    if (this.ps.length || this.hover || this.alpha > 0.01) this.raf = requestAnimationFrame(this.step);
    else c.clearRect(0, 0, this.w, this.h);
  };
}

function hexA(h: string, a: number) {
  const n = parseInt(h.replace("#", ""), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

function starburst(c: CanvasRenderingContext2D, x: number, y: number, R: number, r: number, n: number, fill: string, stroke: string) {
  if (R < 1) return;
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r : R * (0.9 + ((i * 37) % 10) / 50);
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke !== "transparent") { c.strokeStyle = stroke; c.lineWidth = 3; c.lineJoin = "round"; c.stroke(); }
}

function sparkle(c: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string) {
  if (s < 0.5) return;
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(x, y - s);
  c.quadraticCurveTo(x, y, x + s, y);
  c.quadraticCurveTo(x, y, x, y + s);
  c.quadraticCurveTo(x, y, x - s, y);
  c.quadraticCurveTo(x, y, x, y - s);
  c.fill();
}

// An 6 × 6 pixel coin that spins by changing width.
function pixelCoin(c: CanvasRenderingContext2D, x: number, y: number, px: number, a: number, t: number) {
  const spin = Math.abs(Math.cos(t * 0.15));
  const cols = Math.max(1, Math.round(6 * spin));
  const x0 = Math.round(x - (cols * px) / 2), y0 = Math.round(y - 3 * px);
  c.globalAlpha = a;
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < cols; i++) {
      const edge = (j === 0 || j === 5) && (i === 0 || i === cols - 1);
      if (edge) continue;
      const shine = i === 1 && j < 3;
      c.fillStyle = shine ? "#fff3b0" : j > 3 ? "#d9962a" : "#ffc94d";
      c.fillRect(x0 + i * px, y0 + j * px, px, px);
    }
  }
  c.globalAlpha = 1;
}
