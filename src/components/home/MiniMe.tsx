// MiniMe.tsx
// The pixel-art Kreshant who sits in the hero scene.
// Four frames (open, half-closed, closed, happy) live in /public/images/me.
// The fireflies inside his jar are drawn on top, one more for each catch.

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

export type Mood = "idle" | "happy";

const FRAMES = {
  idle: "/images/me/mini-me.png",
  half: "/images/me/mini-me-half.png",
  blink: "/images/me/mini-me-blink.png",
  happy: "/images/me/mini-me-happy.png",
} as const;

// Sprite is 113 × 144 pixels. Points inside the jar for firefly sparks.
export const SPRITE_W = 113;
export const SPRITE_H = 144;
export const JAR_CENTER = { x: 102, y: 126 };
const JAR_SPOTS: [number, number][] = [
  [98, 132], [104, 130], [100, 127], [106, 125], [97, 123],
  [103, 121], [107, 131], [101, 134], [105, 134],
];

type Props = {
  scale: number;
  /** Fireflies caught so far; two are already inside. */
  jar?: number;
  mood?: Mood;
  /** "bust" shows head and shoulders only, for peeking. */
  variant?: "full" | "bust";
  onPoke?: () => void;
  /** Accessible name, used when the figure is a button. */
  label?: string;
};

export const MiniMe = ({ scale, jar = 0, mood = "idle", variant = "full", onPoke, label }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<Record<string, HTMLImageElement>>({});
  const [loaded, setLoaded] = useState(false);
  // 0 open, 1 half-closed, 2 closed
  const [lid, setLid] = useState(0);
  const [tick, setTick] = useState(0);
  const reduced = useReducedMotion();
  const rows = variant === "bust" ? 62 : SPRITE_H;

  // Load the three frames once.
  useEffect(() => {
    let left = Object.keys(FRAMES).length;
    Object.entries(FRAMES).forEach(([k, src]) => {
      const im = new Image();
      im.onload = () => { left -= 1; if (left === 0) setLoaded(true); };
      im.src = src;
      imgs.current[k] = im;
    });
  }, []);

  // Blink every few seconds: open → half → closed → half → open.
  useEffect(() => {
    if (reduced) return;
    const timers: number[] = [];
    const blinkOnce = () => {
      [1, 2, 1, 0].forEach((v, i) => timers.push(window.setTimeout(() => setLid(v), i * 55)));
      // Sometimes blink twice
      if (Math.random() < 0.25) [1, 2, 1, 0].forEach((v, i) => timers.push(window.setTimeout(() => setLid(v), 330 + i * 55)));
    };
    const id = window.setInterval(blinkOnce, 3600 + Math.random() * 1800);
    return () => { window.clearInterval(id); timers.forEach(window.clearTimeout); };
  }, [reduced]);

  // Twinkle the jar a few times a second (full figure only).
  useEffect(() => {
    if (reduced || variant === "bust") return;
    const id = window.setInterval(() => setTick((n) => n + 1), 180);
    return () => window.clearInterval(id);
  }, [reduced, variant]);

  useEffect(() => {
    const c = canvasRef.current?.getContext("2d");
    if (!c || !loaded) return;
    const frame = mood === "happy" ? imgs.current.happy : [imgs.current.idle, imgs.current.half, imgs.current.blink][lid];
    c.clearRect(0, 0, SPRITE_W, rows);
    c.drawImage(frame, 0, 0, SPRITE_W, rows, 0, 0, SPRITE_W, rows);
    if (variant === "bust") return;
    const n = Math.min(JAR_SPOTS.length, 2 + jar);
    for (let i = 0; i < n; i++) {
      const [x, y] = JAR_SPOTS[i];
      const tw = reduced ? 1 : 0.5 + 0.5 * Math.sin(tick * 0.7 + i * 1.9);
      c.globalAlpha = 0.3 + 0.45 * tw;
      c.fillStyle = "#ffd86a";
      c.fillRect(x - 1, y, 3, 1);
      c.fillRect(x, y - 1, 1, 3);
      c.globalAlpha = 1;
      c.fillStyle = tw > 0.35 ? "#fff6b0" : "#ffe08a";
      c.fillRect(x, y, 1, 1);
    }
  }, [loaded, lid, mood, jar, tick, rows, variant, reduced]);

  const glow = Math.min(1, 0.35 + jar * 0.13);
  // Interactive only when it has something to do; otherwise purely decorative.
  const Tag = onPoke ? "button" : "span";

  return (
    <Tag
      {...(onPoke ? { type: "button" as const, onClick: onPoke, "aria-label": label } : { "aria-hidden": true })}
      className={`nt-minime ${variant === "bust" ? "is-bust" : ""}`}
      style={{ width: SPRITE_W * scale, height: rows * scale, ["--px" as string]: `${scale}px` }}
    >
      {variant === "full" && (
        <span
          className="nt-jarglow"
          aria-hidden
          style={{ left: JAR_CENTER.x * scale, top: JAR_CENTER.y * scale, opacity: glow }}
        />
      )}
      <canvas ref={canvasRef} width={SPRITE_W} height={rows} className="pixelated" aria-hidden />
    </Tag>
  );
};

export default MiniMe;
