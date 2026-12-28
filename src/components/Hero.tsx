// Hero.tsx
// A painted night over the hills. The name sits between the far range and the
// nearer hills, so the landscape moves around it as you scroll. Mini Kreshant
// sits on a rock with a jar; visitors can tap fireflies to fill it.

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import { Download } from "lucide-react";
import { MiniMe, SPRITE_H, SPRITE_W, JAR_CENTER, type Mood } from "./home/MiniMe";
import { clamp, dharamshalaTime, glowSprite, grain, rng, ridge, ridgePath, ridgeY, type Pt } from "./home/nightScene";

const DEPTH = [0.06, 0.3, 0.6, 1];
const JAR_GOAL = 5;
const LINES = [
  "Hi, I'm Kreshant.",
  "Tap a firefly. I'm collecting them.",
  "My work is just below.",
  "Say hi anytime. My email is at the bottom.",
];

type Fly = { x: number; y: number; vx: number; vy: number; ph: number };
type Flight = { x: number; y: number; k: number };

export const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLCanvasElement | null)[]>([]);
  const nameRef = useRef<HTMLDivElement>(null);
  const meLayerRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const meBoxRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  const [me, setMe] = useState({ left: 0, top: 0, scale: 2, ready: false, mobile: false });
  const [caught, setCaught] = useState(0);
  const [mood, setMood] = useState<Mood>("idle");
  const [bubble, setBubble] = useState("");
  const [clock, setClock] = useState(() => dharamshalaTime());

  const s = useRef({
    w: 0, h: 0, scene: 0, flies: [] as Fly[], flights: [] as Flight[],
    px: 0.5, py: 0.5, mx: -999, my: -999, visible: true, raf: 0, caught: 0, line: 0,
    sprite: null as HTMLCanvasElement | null,
  });
  const bubbleTimer = useRef<number | undefined>(undefined);

  const say = useCallback((text: string) => {
    setBubble(text);
    setMood("happy");
    window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => { setBubble(""); setMood("idle"); }, 3000);
  }, []);

  /* ── Parallax: move each layer by its depth ── */
  const place = useCallback(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const b = sec.getBoundingClientRect();
    const st = s.current;
    const sp = clamp(-b.top / Math.max(b.height, 1));
    const mv = reduced ? 0 : 1;
    const t = (d: number) =>
      `translate3d(${(0.5 - st.px) * d * 36 * mv}px, ${((0.5 - st.py) * d * 14 + sp * d * 130) * mv}px, 0)`;
    layers.current.forEach((cv, i) => { if (cv) cv.style.transform = t(DEPTH[i]); });
    if (nameRef.current) nameRef.current.style.transform = t(0.16);
    if (roleRef.current) roleRef.current.style.transform = t(0.16);
    if (meLayerRef.current) meLayerRef.current.style.transform = t(1);
  }, [reduced]);

  /* ── Paint the scene once per size ── */
  const paint = useCallback(() => {
    const sec = sectionRef.current;
    const fx = fxRef.current;
    if (!sec || !fx) return;
    const b = sec.getBoundingClientRect();
    const w = b.width, h = b.height, m = w < 768;
    // On phones the card sits at the bottom of the first screen, so the scene is everything above it.
    const card = sec.querySelector<HTMLElement>(".nt-herocard");
    const scene = m ? (card?.offsetTop || parseFloat(getComputedStyle(sec).paddingTop) || h) : h;
    // The hills keep the height they had when the scene filled the screen above the
    // card's old spot, so they stay below the name even though the card now sits higher.
    const hills = m ? Math.max(scene, window.innerHeight - 104) : scene;
    const W = w * 1.08, H = h * 1.08, R = hills * 1.08;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const ctx = layers.current.map((cv) => {
      if (!cv) return null;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      const c = cv.getContext("2d");
      c?.setTransform(dpr, 0, 0, dpr, 0, 0);
      return c;
    });
    fx.width = Math.round(w * dpr);
    fx.height = Math.round(h * dpr);
    fx.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    const [c0, c1, c2, c3] = ctx;
    if (!c0 || !c1 || !c2 || !c3) return;
    const r = rng(12);
    const B = m ? [0.5, 0.6, 0.78] : [0.56, 0.68, 0.88];

    // Sky, stars and moon
    let g = c0.createLinearGradient(0, 0, 0, R);
    g.addColorStop(0, "#0d1238");
    g.addColorStop(0.55, "#28357a");
    g.addColorStop(0.9, "#4d5598");
    c0.fillStyle = g;
    c0.fillRect(0, 0, W, H);
    for (let i = 0; i < W / 5; i++) {
      c0.globalAlpha = 0.25 + r() * 0.65;
      c0.fillStyle = r() > 0.82 ? "#ffe9b8" : "#f1eeff";
      c0.beginPath();
      c0.ellipse(r() * W, r() * R * 0.66, 0.6 + r() * 1.5, 0.6 + r() * 1.2, r() * 3, 0, 7);
      c0.fill();
    }
    c0.globalAlpha = 1;
    const mx = W * (m ? 0.82 : 0.8), my = R * (m ? 0.1 : 0.16), mr = Math.min(W, R) * (m ? 0.07 : 0.075);
    g = c0.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4.2);
    g.addColorStop(0, "#fff1d04a");
    g.addColorStop(1, "#fff1d000");
    c0.fillStyle = g;
    c0.fillRect(0, 0, W, H);
    c0.fillStyle = "#f8ecd2";
    c0.beginPath();
    c0.arc(mx, my, mr, 0, 7);
    c0.fill();
    for (let i = 0; i < 90; i++) {
      const a = r() * 7, d = Math.sqrt(r()) * mr * 0.9;
      c0.fillStyle = ["#fff8e6", "#eedcb0", "#ffe8c0"][i % 3];
      c0.beginPath();
      c0.ellipse(mx + Math.cos(a) * d, my + Math.sin(a) * d, 2 + r() * 5, 1.5 + r() * 3, r() * 3, 0, 7);
      c0.fill();
    }
    grain(c0, W, H, 0.28);

    const hill = (c: CanvasRenderingContext2D, base: number, amp: number, seed: number, step: number, col: string, dab: string, rim: string) => {
      const p = ridge(W, R * base, R * amp, seed, step);
      ridgePath(c, p, H + 30);
      c.fillStyle = col;
      c.fill();
      c.save();
      ridgePath(c, p, H + 30);
      c.clip();
      c.lineCap = "round";
      for (let i = 0; i < W * 0.3; i++) {
        const x = r() * W, y0 = ridgeY(p, x), y = y0 + r() * (H - y0);
        c.strokeStyle = dab;
        c.globalAlpha = 0.2 + r() * 0.4;
        c.lineWidth = 3 + r() * 6;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 8 + r() * 16, y - 2 - r() * 5);
        c.stroke();
      }
      c.restore();
      c.globalAlpha = 0.55;
      ridgePath(c, p, H + 30);
      c.strokeStyle = rim;
      c.lineWidth = 2;
      c.stroke();
      c.globalAlpha = 1;
      return p;
    };
    const pine = (c: CanvasRenderingContext2D, x: number, y: number, ph: number, col: string) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, y - ph);
      c.quadraticCurveTo(x + ph * 0.12, y - ph * 0.5, x + ph * 0.24, y);
      c.lineTo(x - ph * 0.24, y);
      c.quadraticCurveTo(x - ph * 0.12, y - ph * 0.5, x, y - ph);
      c.fill();
    };

    // Far range with snowy peaks (the Dhauladhars behind Dharamshala)
    let p: Pt[] = hill(c1, B[0], 0.15, 3, m ? 120 : 170, "#384890", "#495fa6", "#aeb8f0");
    c1.save();
    ridgePath(c1, p, H + 30);
    c1.clip();
    for (let i = 1; i < p.length; i++) {
      const [x, y] = p[i];
      if (y < R * (B[0] - 0.08)) {
        c1.fillStyle = "#dfe2ff55";
        c1.beginPath();
        c1.moveTo(x, y);
        c1.lineTo(x + 26, y + 18);
        c1.lineTo(x + 8, y + 14);
        c1.lineTo(x - 4, y + 24);
        c1.lineTo(x - 24, y + 16);
        c1.fill();
      }
    }
    c1.restore();
    grain(c1, W, H, 0.2);

    // Middle hills: deodars and houses with lit windows
    p = hill(c2, B[1], 0.12, 8, 150, "#253d7a", "#385494", "#7f90d8");
    for (let x = 0; x < W; x += 40 + r() * 110) pine(c2, x, ridgeY(p, x) + 8, 46 + r() * 50, "#1a3266");
    for (let x = W * 0.12; x < W; x += 260 + r() * 280) {
      const y = ridgeY(p, x + 20) + 8, k = m ? 0.7 : 1;
      c2.fillStyle = "#b5aedb";
      c2.fillRect(x, y - 26 * k, 40 * k, 26 * k);
      c2.fillStyle = "#654c97";
      c2.beginPath();
      c2.moveTo(x - 6 * k, y - 24 * k);
      c2.lineTo(x + 20 * k, y - 44 * k);
      c2.lineTo(x + 46 * k, y - 24 * k);
      c2.fill();
      g = c2.createRadialGradient(x + 13 * k, y - 15 * k, 0, x + 13 * k, y - 15 * k, 40 * k);
      g.addColorStop(0, "#ffd27a80");
      g.addColorStop(1, "#ffd27a00");
      c2.fillStyle = g;
      c2.fillRect(x - 40 * k, y - 60 * k, 100 * k, 90 * k);
      c2.fillStyle = "#f4c25a";
      c2.fillRect(x + 8 * k, y - 19 * k, 10 * k, 9 * k);
    }
    grain(c2, W, H, 0.2);

    // Near meadow with small flowers
    p = hill(c3, B[2], 0.05, 21, 130, "#16304f", "#23456a", "#6f86c8");
    for (let i = 0; i < W / 10; i++) {
      const x = r() * W, y0 = ridgeY(p, x), y = y0 + 10 + r() * Math.max(10, H - y0 - 10);
      c3.strokeStyle = "#2f5a6a";
      c3.lineWidth = 1.5;
      c3.beginPath();
      c3.moveTo(x, y + 14);
      c3.quadraticCurveTo(x + 3, y + 6, x, y);
      c3.stroke();
      c3.fillStyle = ["#f6ecd8", "#e9a8c0", "#f4c25a", "#c2b6f2"][i % 4];
      for (let k = 0; k < 5; k++) {
        c3.beginPath();
        c3.ellipse(x + Math.cos(k * 1.26) * 3.4, y + Math.sin(k * 1.26) * 3.4, 3, 2.1, k * 1.26, 0, 7);
        c3.fill();
      }
    }

    // A rock for him to sit on, warmed by the jar.
    // Everything here is in layer space: the layers start 4% left of and above the section.
    const ox = w * 0.04, oy = h * 0.04;
    const base = m ? 2 : h >= 860 ? 3 : 2;
    let scale = base;
    let sw = SPRITE_W * scale, sh = SPRITE_H * scale;
    let cx = W * (m ? 0.55 : 0.79);
    let gy = ridgeY(p, cx) + (m ? 18 : 22);
    const size = (k: number) => { scale = k; sw = SPRITE_W * k; sh = SPRITE_H * k; };
    if (m) {
      // On phones the name is stacked; never let the figure cover it or sit on the card.
      const title = roleRef.current?.querySelector(".nt-role") ?? nameRef.current?.querySelector(".nt-namebox");
      if (title) {
        const nameBottom = title.getBoundingClientRect().bottom - b.top + oy + 12;
        const maxGy = scene + oy - 6;
        const steps = [2, 1.5, 1.25, 1];
        const fit = steps.find((k) => nameBottom + SPRITE_H * k <= maxGy) ?? 1;
        size(fit);
        gy = Math.min(Math.max(gy, nameBottom + sh), maxGy);
      }
    } else {
      // On wide screens the name runs right across; keep his head clear of "Kumar".
      const words = roleRef.current?.querySelectorAll(".nt-ghost .nt-word");
      const last = words && words.length ? words[words.length - 1] : null;
      if (last) {
        const r = last.getBoundingClientRect();
        const nameRight = r.right - b.left + ox + 16;
        const nameBottom = r.bottom - b.top + oy + 14;
        const maxCx = w + ox - 24;
        const maxGy = h + oy - Math.max(28, h * 0.035);
        const steps = [base, 2.5, 2, 1.5].filter((k, i, a) => k <= base && a.indexOf(k) === i);
        for (const k of steps) {
          size(k);
          // Already clear of the name: leave him where the hill puts him.
          if (cx - sw / 2 >= nameRight || gy - sh >= nameBottom) break;
          // First try sliding him right, past the end of the name.
          const rightCx = nameRight + sw / 2;
          if (rightCx + sw / 2 <= maxCx) {
            cx = Math.max(cx, rightCx);
            gy = ridgeY(p, cx) + 22;
            break;
          }
          // Otherwise sit him lower on the hill, below the name.
          if (nameBottom + sh <= maxGy) {
            gy = Math.max(gy, nameBottom + sh);
            break;
          }
        }
      }
    }
    c3.fillStyle = "#22355c";
    c3.beginPath();
    c3.ellipse(cx, gy, sw * 0.5, sh * 0.06, 0, 0, 7);
    c3.fill();
    c3.fillStyle = "#2f4577";
    c3.beginPath();
    c3.ellipse(cx - sw * 0.05, gy - sh * 0.02, sw * 0.38, sh * 0.035, 0, 0, 7);
    c3.fill();
    g = c3.createRadialGradient(cx + sw * 0.38, gy - sh * 0.12, 0, cx + sw * 0.38, gy - sh * 0.12, sw * 0.6);
    g.addColorStop(0, "#ffcf7a55");
    g.addColorStop(1, "#ffcf7a00");
    c3.globalCompositeOperation = "screen";
    c3.fillStyle = g;
    c3.fillRect(cx - sw, gy - sh, sw * 2, sh * 1.4);
    c3.globalCompositeOperation = "source-over";
    grain(c3, W, H, 0.2);

    setMe({ left: cx - sw / 2, top: gy - sh, scale, ready: true, mobile: m });

    const st = s.current;
    st.w = w; st.h = h; st.scene = scene;
    const n = m ? 8 : 14;
    st.flies = Array.from({ length: n }, () => newFly(w, scene));
    if (!st.sprite) st.sprite = glowSprite("#ffe08a");
    place();
  }, [place]);

  /* ── Firefly loop (paused when the hero is off screen) ── */
  useEffect(() => {
    const st = s.current;
    const fx = fxRef.current;
    const loop = (t: number) => {
      st.raf = 0;
      const c = fx?.getContext("2d");
      if (!c || !st.sprite || !st.visible) return;
      c.clearRect(0, 0, st.w, st.h);
      for (const q of st.flies) {
        q.vx += (Math.random() - 0.5) * 0.08;
        q.vy += (Math.random() - 0.5) * 0.08;
        const dx = st.mx - q.x, dy = st.my - q.y, d = Math.hypot(dx, dy);
        if (d < 200 && d > 24) { q.vx += (dx / d) * 0.018; q.vy += (dy / d) * 0.018; }
        q.vx *= 0.97; q.vy *= 0.97;
        q.x += q.vx; q.y += q.vy;
        if (q.x < 0) q.x = st.w;
        if (q.x > st.w) q.x = 0;
        if (q.y < st.scene * 0.3) q.vy += 0.05;
        if (q.y > st.scene) q.vy -= 0.06;
        const b = 0.4 + 0.6 * Math.max(0, Math.sin(t / 520 + q.ph));
        const z = 22 * b + 6;
        c.globalAlpha = b * 0.9;
        c.drawImage(st.sprite, q.x - z / 2, q.y - z / 2, z, z);
      }
      c.globalAlpha = 1;
      const target = jarTarget();
      for (const f of st.flights) {
        f.k = Math.min(1, f.k + 0.024);
        const k = f.k * f.k * (3 - 2 * f.k);
        const [ex, ey] = target;
        const cx = (f.x + ex) / 2, cy = Math.min(f.y, ey) - 120;
        const x = (1 - k) * (1 - k) * f.x + 2 * (1 - k) * k * cx + k * k * ex;
        const y = (1 - k) * (1 - k) * f.y + 2 * (1 - k) * k * cy + k * k * ey;
        c.drawImage(st.sprite, x - 15, y - 15, 30, 30);
      }
      const landed = st.flights.filter((f) => f.k >= 1).length;
      if (landed) {
        st.flights = st.flights.filter((f) => f.k < 1);
        addCatch(landed);
      }
      st.raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      st.visible = e.isIntersecting;
      if (st.visible && !reduced && !st.raf) st.raf = requestAnimationFrame(loop);
    });
    if (sectionRef.current) io.observe(sectionRef.current);
    return () => { io.disconnect(); cancelAnimationFrame(st.raf); st.raf = 0; };
    // jarTarget and addCatch read refs only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  /* ── Size, scroll and clock ── */
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    let lastW = 0;
    let lastH = 0;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      // Phones change height as the address bar hides; only repaint on real changes.
      if (Math.abs(width - lastW) < 1 && Math.abs(height - lastH) < 120) return;
      lastW = width;
      lastH = height;
      paint();
    });
    ro.observe(sec);
    // The name and card change size once the web fonts arrive, so place him again then.
    let alive = true;
    document.fonts?.ready.then(() => { if (alive) paint(); });
    let sr = 0;
    const onScroll = () => { if (!sr) sr = requestAnimationFrame(() => { sr = 0; if (s.current.visible) place(); }); };
    window.addEventListener("scroll", onScroll, { passive: true });
    const clockId = window.setInterval(() => setClock(dharamshalaTime()), 30000);
    return () => { alive = false; ro.disconnect(); window.removeEventListener("scroll", onScroll); window.clearInterval(clockId); };
  }, [paint, place]);

  useEffect(() => () => window.clearTimeout(bubbleTimer.current), []);

  function jarTarget(): [number, number] {
    const sec = sectionRef.current?.getBoundingClientRect();
    const box = meBoxRef.current?.getBoundingClientRect();
    if (!sec || !box) return [0, 0];
    return [
      box.left - sec.left + (JAR_CENTER.x * box.width) / SPRITE_W,
      box.top - sec.top + (JAR_CENTER.y * box.height) / SPRITE_H,
    ];
  }

  function addCatch(n: number) {
    const st = s.current;
    st.caught = Math.min(JAR_GOAL, st.caught + n);
    setCaught(st.caught);
    window.dispatchEvent(new CustomEvent("nt:fireflies", { detail: { caught: st.caught, goal: JAR_GOAL } }));
    if (st.caught >= JAR_GOAL) say("A full jar. Thank you!");
    else if (st.caught === 1) say("Thank you! A few more?");
    else say(`${st.caught} of ${JAR_GOAL}.`);
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const b = sec.getBoundingClientRect();
    const st = s.current;
    st.mx = e.clientX - b.left;
    st.my = e.clientY - b.top;
    if (e.pointerType === "mouse") {
      st.px = st.mx / b.width;
      st.py = st.my / b.height;
      place();
    }
  };

  const onSceneClick = (e: ReactMouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button, .nt-herocard")) return;
    const sec = sectionRef.current;
    if (!sec) return;
    const st = s.current;
    if (st.caught + st.flights.length >= JAR_GOAL) return;
    const b = sec.getBoundingClientRect();
    const x = e.clientX - b.left, y = e.clientY - b.top;
    let best = -1, bd = 52;
    st.flies.forEach((q, i) => { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = i; } });
    if (best < 0) return;
    const q = st.flies[best];
    st.flies[best] = newFly(st.w, st.scene);
    if (reduced) addCatch(1);
    else st.flights.push({ x: q.x, y: q.y, k: 0 });
  };

  const poke = () => {
    const st = s.current;
    say(LINES[st.line++ % LINES.length]);
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-name"
      className="nt-hero"
      onPointerMove={onPointerMove}
      onPointerLeave={() => { s.current.mx = -999; s.current.my = -999; }}
      onClick={onSceneClick}
    >
      <div className="nt-stage">
        <canvas ref={(el) => { layers.current[0] = el; }} className="nt-layer" aria-hidden />
        <div ref={nameRef} className="nt-namewrap">
          <div className="nt-namebox">
            <h1 id="hero-name" className="nt-name" aria-label="Kreshant Kumar">
              {["Kreshant", "Kumar"].map((word, w) => (
                <span key={word} className="nt-word" aria-hidden>
                  {word.split("").map((ch, i) => (
                    <span key={i} className="nt-ch" style={{ ["--i" as string]: w * 8 + i }}>{ch}</span>
                  ))}
                </span>
              ))}
            </h1>
          </div>
        </div>
        <canvas ref={(el) => { layers.current[1] = el; }} className="nt-layer" aria-hidden />
        <canvas ref={(el) => { layers.current[2] = el; }} className="nt-layer" aria-hidden />
        <canvas ref={(el) => { layers.current[3] = el; }} className="nt-layer" aria-hidden />
        <div ref={meLayerRef} className="nt-layer nt-melayer">
          {me.ready && (
            <div ref={meBoxRef} className="nt-mebox" style={{ left: me.left, top: me.top }}>
              <MiniMe
                scale={me.scale}
                jar={caught}
                mood={mood}
                onPoke={poke}
                label="Say hi to pixel Kreshant"
              />
            </div>
          )}
          <p
            className={`nt-bubble ${bubble ? "is-on" : ""}`}
            aria-live="polite"
            style={{
              left: me.mobile ? Math.max(12, me.left - 10) : me.left + SPRITE_W * me.scale * 0.42,
              top: me.top - 18,
            }}
          >
            {bubble}
          </p>
        </div>
        {/* Same box as the name, in front of the hills, so the subtitle is never covered. */}
        <div ref={roleRef} className="nt-namewrap nt-namewrap-front">
          <div className="nt-namebox">
            <span className="nt-name nt-ghost" aria-hidden>
              <span className="nt-word">Kreshant</span><span className="nt-word">Kumar</span>
            </span>
            <p className="nt-role">Graphic designer</p>
          </div>
        </div>
        <canvas ref={fxRef} className="nt-fx" aria-hidden />
      </div>

      <div className="nt-herocard">
        <p className="nt-status">
          <span><span className="nt-dot" aria-hidden />Available for freelance</span>
          <span>{clock} in Dharamshala</span>
        </p>
        <p className="nt-intro">
          Graphic designer from Dharamshala, Himachal Pradesh. I design bold, concept-driven
          visuals that blend culture, emotion and digital aesthetics.
        </p>
        <div className="nt-actions">
          <a href="#work" className="nt-btn nt-btn-primary">See my work</a>
          <a
            href="/doc/Kreshant_Fresher_Designer_CV.pdf"
            download
            className="nt-btn nt-btn-ghost"
            aria-label="Download my resume (PDF)"
          >
            <Download className="h-4 w-4" aria-hidden />
            Resume
          </a>
        </div>
        <p className="nt-tip font-pixel">
          Tip: tap the fireflies, or say hi to the pixel me.
        </p>
      </div>
    </section>
  );
};

function newFly(w: number, scene: number): Fly {
  return { x: Math.random() * w, y: scene * (0.3 + Math.random() * 0.62), vx: 0, vy: 0, ph: Math.random() * 9 };
}

export default Hero;
