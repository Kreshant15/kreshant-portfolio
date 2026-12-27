// SketchbookPage.tsx
// "Kreshant's desk, after dark." Drawings lie scattered on a night-time desk
// lit by a lamp that follows the pointer. Visitors can pick drawings up and
// toss them, tidy or scatter the pile, filter by kind, doodle on the desk,
// and open any drawing for a closer look.
// On touch screens it becomes a scrolling collage; with reduced motion the
// lights are on and the drawings sit in tidy rows.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Eraser, LayoutGrid, Pencil, Shuffle, X } from "lucide-react";
import { ARTWORKS, largeOf, thumbOf, type Artwork } from "../data/sketchbook";
import { paintDesk } from "../components/sketchbook/deskArt";
import { MiniMe } from "../components/home/MiniMe";
import { rng } from "../components/home/nightScene";

const FILTERS = [
  { id: "all", label: "Everything" },
  { id: "character", label: "Characters" },
  { id: "illustration", label: "Illustrations" },
  { id: "environment", label: "Places" },
  { id: "study", label: "Studies" },
];
const INK = ["#2b2a30", "#f4c25a", "#e9a8c0", "#9fe0d0"];
const TAPE = ["#f4c25a99", "#9fe0d099", "#e9a8c099", "#c2b6f299"];
const LINES = [
  "Welcome to my desk. Mind the mess.",
  "Most of these were drawn way past midnight.",
  "Go on, pick one up.",
  "Double-click a drawing to look closer.",
];

type Body = { x: number; y: number; r: number; vx: number; vy: number; vr: number; tx?: number; ty?: number; tr?: number; z: number };

export default function SketchbookPage() {
  const deskRef = useRef<HTMLDivElement>(null);
  const woodRef = useRef<HTMLCanvasElement>(null);
  const doodleRef = useRef<HTMLCanvasElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bodies = useRef<Body[]>([]);
  const sim = useRef({ raf: 0, w: 0, h: 0, cw: 190, zTop: 30, drag: -1, dx: 0, dy: 0, lastX: 0, lastY: 0, lastT: 0, moved: 0, lx: 0.5, ly: 0.3, tlx: 0.5, tly: 0.3 });

  const isCollage = () => typeof window !== "undefined" && window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const [mode, setMode] = useState<"desk" | "collage">(() => (isCollage() ? "collage" : "desk"));
  const [reduced, setReduced] = useState(false);
  const [lightsOn, setLightsOn] = useState(() => isCollage());
  const [doodle, setDoodle] = useState(false);
  const [ink, setInk] = useState(INK[0]);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const [say, setSay] = useState("");
  const [deskH, setDeskH] = useState(900);
  const lineIdx = useRef(0);
  const sayTimer = useRef<number | undefined>(undefined);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const shown = useMemo(() => ARTWORKS.map((a, i) => ({ a, i })).filter(({ a }) => filter === "all" || a.tag === filter), [filter]);

  // Page setup: theme class, mode, reduced motion
  useEffect(() => {
    document.body.classList.add("is-night");
    document.title = "Sketchbook: Kreshant Kumar";
    const mq = window.matchMedia("(max-width: 760px), (pointer: coarse)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setMode(mq.matches ? "collage" : "desk");
      setReduced(rm.matches);
      if (rm.matches || mq.matches) setLightsOn(true);
    };
    apply();
    mq.addEventListener("change", apply);
    rm.addEventListener("change", apply);
    return () => { document.body.classList.remove("is-night"); mq.removeEventListener("change", apply); rm.removeEventListener("change", apply); };
  }, []);

  const talk = useCallback((text: string) => {
    setSay(text);
    window.clearTimeout(sayTimer.current);
    sayTimer.current = window.setTimeout(() => setSay(""), 3200);
  }, []);
  useEffect(() => { const t = window.setTimeout(() => talk(LINES[0]), 1200); return () => window.clearTimeout(t); }, [talk]);

  /* ── Layout helpers ─────────────────────────────────────────── */
  const gridTargets = useCallback((indices: number[]) => {
    const { w, cw } = sim.current;
    const gap = 28;
    const cols = Math.max(2, Math.floor((w - 80) / (cw + gap)));
    const left = (w - (cols * cw + (cols - 1) * gap)) / 2;
    const head = document.querySelector(".sk-head") as HTMLElement | null;
    const top = (head ? head.offsetTop + head.offsetHeight : 260) + 40;
    const rowH = cw * 1.42 + gap;
    const out = new Map<number, { x: number; y: number; r: number }>();
    indices.forEach((idx, k) => {
      const col = k % cols, row = Math.floor(k / cols);
      out.set(idx, { x: left + col * (cw + gap), y: top + row * rowH, r: (k % 2 ? 1 : -1) * 1.2 });
    });
    return { out, height: top + Math.ceil(indices.length / cols) * rowH + 140 };
  }, []);

  const scatterTargets = useCallback((seed: number) => {
    const { w, h, cw } = sim.current;
    const r = rng(seed);
    return ARTWORKS.map(() => ({
      x: 30 + r() * Math.max(40, w - cw - 60),
      y: 250 + r() * Math.max(60, h - cw * 1.4 - 330),
      r: (r() - 0.5) * 34,
    }));
  }, []);

  /* ── Physics loop: only runs while something moves ──────────── */
  const render = useCallback(() => {
    bodies.current.forEach((b, i) => {
      const el = cardRefs.current[i];
      if (el) { el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.r}deg)`; el.style.zIndex = String(b.z); }
    });
    const lamp = lampRef.current;
    if (lamp) { lamp.style.setProperty("--lx", `${sim.current.lx * 100}%`); lamp.style.setProperty("--ly", `${sim.current.ly * 100}%`); }
  }, []);

  const step = useCallback(() => {
    const s = sim.current;
    s.raf = 0;
    let busy = false;
    const maxX = s.w - s.cw * 0.6, maxY = s.h - s.cw * 0.9;
    bodies.current.forEach((b, i) => {
      if (i === s.drag) return;
      if (b.tx !== undefined && b.ty !== undefined && b.tr !== undefined) {
        // ease toward a target (tidy / scatter)
        const k = reduced ? 1 : 0.14;
        b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; b.r += (b.tr - b.r) * k;
        if (Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) + Math.abs(b.tr - b.r) < 0.4) { b.x = b.tx; b.y = b.ty; b.r = b.tr; b.tx = b.ty = b.tr = undefined; }
        else busy = true;
        return;
      }
      if (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) > 0.05) {
        b.x += b.vx; b.y += b.vy; b.r += b.vr;
        b.vx *= 0.92; b.vy *= 0.92; b.vr *= 0.9;
        // bounce off the desk edges
        if (b.x < -s.cw * 0.4) { b.x = -s.cw * 0.4; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x > maxX) { b.x = maxX; b.vx = -Math.abs(b.vx) * 0.5; }
        if (b.y < 120) { b.y = 120; b.vy = Math.abs(b.vy) * 0.5; }
        if (b.y > maxY) { b.y = maxY; b.vy = -Math.abs(b.vy) * 0.5; }
        busy = true;
      }
    });
    // lamp follows the pointer smoothly
    const dl = Math.abs(s.tlx - s.lx) + Math.abs(s.tly - s.ly);
    if (dl > 0.001) { s.lx += (s.tlx - s.lx) * 0.18; s.ly += (s.tly - s.ly) * 0.18; busy = true; }
    render();
    if (busy || s.drag >= 0) s.raf = requestAnimationFrame(step);
  }, [render, reduced]);

  const wake = useCallback(() => { if (!sim.current.raf) sim.current.raf = requestAnimationFrame(step); }, [step]);

  /* ── Size the desk, paint the wood, place drawings ─────────── */
  useEffect(() => {
    if (mode !== "desk") return;
    const desk = deskRef.current;
    if (!desk) return;
    const s = sim.current;
    let first = bodies.current.length === 0;
    const layout = () => {
      const w = desk.clientWidth;
      s.w = w;
      s.cw = Math.max(150, Math.min(220, w * 0.13));
      const grid = gridTargets(ARTWORKS.map((_, i) => i));
      const h = Math.max(window.innerHeight, grid.height, 900);
      s.h = h;
      setDeskH(h);
      const wood = woodRef.current;
      if (wood) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
        wood.width = Math.round(w * dpr); wood.height = Math.round(h * dpr);
        const c = wood.getContext("2d");
        if (c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); paintDesk(c, w, h); }
      }
      const doodleCv = doodleRef.current;
      if (doodleCv && (doodleCv.width !== w || doodleCv.height !== h)) { doodleCv.width = w; doodleCv.height = h; }
      if (first) {
        first = false;
        const targets = reduced ? null : scatterTargets(7);
        bodies.current = ARTWORKS.map((_, i) => {
          const t = targets ? targets[i] : grid.out.get(i)!;
          return { x: t.x, y: t.y, r: t.r, vx: 0, vy: 0, vr: 0, z: i + 1 };
        });
        if (!reduced) {
          // drop in from above, one after another
          bodies.current.forEach((b, i) => { b.tx = b.x; b.ty = b.y; b.tr = b.r; b.y = -300 - i * 60; b.r += (i % 2 ? 30 : -30); });
        }
      } else {
        bodies.current.forEach((b) => { b.x = Math.min(b.x, w - s.cw * 0.6); });
      }
      render();
      wake();
    };
    layout();
    const ro = new ResizeObserver(() => { if (Math.abs(desk.clientWidth - s.w) > 2) layout(); });
    ro.observe(desk);
    return () => ro.disconnect();
  }, [mode, reduced, gridTargets, scatterTargets, render, wake]);

  // Filter: matching drawings come forward into tidy rows; others fade back.
  useEffect(() => {
    if (mode !== "desk" || !bodies.current.length) return;
    if (filter === "all") return;
    const { out } = gridTargets(shown.map(({ i }) => i));
    out.forEach((t, i) => { const b = bodies.current[i]; b.tx = t.x; b.ty = t.y; b.tr = t.r; b.z = ++sim.current.zTop; });
    wake();
  }, [filter, mode, shown, gridTargets, wake]);

  const tidy = () => {
    const { out } = gridTargets(shown.map(({ i }) => i));
    out.forEach((t, i) => { const b = bodies.current[i]; b.tx = t.x; b.ty = t.y; b.tr = t.r; });
    talk("Ahh, so much better.");
    wake();
  };
  const scatter = () => {
    const t = scatterTargets(Math.floor(Math.random() * 1e6));
    bodies.current.forEach((b, i) => { b.tx = t[i].x; b.ty = t[i].y; b.tr = t[i].r; b.z = 1 + Math.floor(Math.random() * 40); });
    talk("Whoosh! Back to normal, then.");
    wake();
  };

  /* ── Dragging and throwing ───────────────────────────────────── */
  const onCardDown = (i: number) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (mode !== "desk" || doodle || e.button !== 0) return;
    const s = sim.current, b = bodies.current[i];
    const rect = deskRef.current!.getBoundingClientRect();
    s.drag = i; s.moved = 0;
    s.dx = e.clientX - rect.left - b.x; s.dy = e.clientY - rect.top - b.y;
    s.lastX = e.clientX; s.lastY = e.clientY; s.lastT = performance.now();
    b.tx = b.ty = b.tr = undefined; b.vx = b.vy = b.vr = 0;
    b.z = ++s.zTop;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add("is-lifted");
    wake();
  };
  const onCardMove = (i: number) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    const s = sim.current;
    if (s.drag !== i) return;
    const rect = deskRef.current!.getBoundingClientRect();
    const b = bodies.current[i];
    const now = performance.now(), dt = Math.max(8, now - s.lastT);
    const mvx = ((e.clientX - s.lastX) / dt) * 16, mvy = ((e.clientY - s.lastY) / dt) * 16;
    s.moved += Math.abs(e.clientX - s.lastX) + Math.abs(e.clientY - s.lastY);
    s.lastX = e.clientX; s.lastY = e.clientY; s.lastT = now;
    b.x = e.clientX - rect.left - s.dx; b.y = e.clientY - rect.top - s.dy;
    b.vx = mvx; b.vy = mvy;
    b.r += Math.max(-12, Math.min(12, mvx * 0.6)) * 0.05; // tilt into the motion
  };
  const onCardUp = (i: number) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    const s = sim.current;
    if (s.drag !== i) return;
    const b = bodies.current[i];
    b.vr = Math.max(-6, Math.min(6, b.vx * 0.25));
    if (reduced) { b.vx = b.vy = b.vr = 0; }
    s.drag = -1;
    e.currentTarget.classList.remove("is-lifted");
    wake();
  };

  /* ── Lamp follows the pointer ────────────────────────────────── */
  const onDeskMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== "desk") return;
    const rect = deskRef.current!.getBoundingClientRect();
    sim.current.tlx = (e.clientX - rect.left) / rect.width;
    sim.current.tly = (e.clientY - rect.top) / rect.height;
    wake();
  };

  /* ── Doodling on the desk ────────────────────────────────────── */
  const pen = useRef<{ x: number; y: number } | null>(null);
  const onDoodleDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!doodle) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pen.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDoodleMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const p = pen.current;
    const c = e.currentTarget.getContext("2d");
    if (!p || !c) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    c.strokeStyle = ink;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.globalAlpha = ink === INK[0] ? 0.85 : 0.9;
    c.lineWidth = ink === INK[0] ? 2.2 : 3;
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(x, y); c.stroke();
    // a little graphite texture
    if (ink === INK[0] && Math.random() < 0.5) { c.globalAlpha = 0.25; c.fillStyle = ink; c.fillRect(x + (Math.random() - 0.5) * 3, y + (Math.random() - 0.5) * 3, 1, 1); }
    c.globalAlpha = 1;
    pen.current = { x, y };
  };
  const onDoodleUp = () => { pen.current = null; };
  const clearDoodles = () => {
    const cv = doodleRef.current;
    cv?.getContext("2d")?.clearRect(0, 0, cv.width, cv.height);
  };

  /* ── Viewer ──────────────────────────────────────────────────── */
  const openArt = (i: number, from: HTMLElement) => {
    returnTo.current = from;
    setOpen(i);
    talk(ARTWORKS[i].caption ? "Ooh, that one." : "Ah, I remember drawing this.");
  };
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);
  const order = shown.map(({ i }) => i);
  const stepArt = (dir: number) => setOpen((cur) => {
    if (cur === null) return cur;
    const k = order.indexOf(cur);
    return order[(k + dir + order.length) % order.length];
  });
  const closeArt = () => { setOpen(null); returnTo.current?.focus(); };
  const art: Artwork | null = open === null ? null : ARTWORKS[open];

  const visible = new Set(shown.map(({ i }) => i));
  const collageR = useMemo(() => { const r = rng(3); return ARTWORKS.map(() => (r() - 0.5) * 8); }, []);

  return (
    <div className={`sk ${mode === "desk" ? "is-desk" : "is-collage"} ${lightsOn ? "lights-on" : ""} ${doodle ? "is-doodling" : ""}`}>
      <a href="#desk" className="nt-skip">Skip to the drawings</a>

      <header className="sk-head">
        <Link to="/" className="sk-back"><ArrowLeft className="h-4 w-4" aria-hidden /> Back to the night</Link>
        <h1 className="sk-title">Sketchbook</h1>
        <p className="sk-sub font-hand">
          {mode === "desk"
            ? "Fan art, characters and late-night studies. Pick them up, toss them around, double-click to look closer."
            : "Fan art, characters and late-night studies. Tap a drawing to look closer."}
        </p>
        <p className="sk-count font-pixel">{shown.length} of {ARTWORKS.length} drawings on the desk</p>
      </header>

      {mode === "desk" && !reduced && (
        <button type="button" className="sk-chain" onClick={() => { setLightsOn((v) => !v); talk(lightsOn ? "Cosy lamp light it is." : "Lights on! Now you can see everything."); }} aria-pressed={lightsOn}>
          <span className="sk-chain-cord" aria-hidden />
          <span className="sk-chain-bead" aria-hidden />
          <span className="sk-chain-label font-hand">{lightsOn ? "Lamp only" : "Lights on"}</span>
        </button>
      )}

      <main
        id="desk"
        ref={deskRef}
        className="sk-desk"
        style={mode === "desk" ? { height: deskH } : undefined}
        onPointerMove={onDeskMove}
        aria-label="Drawings on the desk"
      >
        {mode === "desk" && <canvas ref={woodRef} className="sk-wood" aria-hidden />}
        {mode === "desk" && (
          <canvas
            ref={doodleRef}
            className="sk-doodle"
            aria-hidden
            onPointerDown={onDoodleDown}
            onPointerMove={onDoodleMove}
            onPointerUp={onDoodleUp}
            onPointerCancel={onDoodleUp}
          />
        )}
        {mode === "desk" && <p className="sk-note font-hand" aria-hidden>hi! this is where<br />the drawings live ✎</p>}

        <ul className="sk-cards">
          {ARTWORKS.map((a, i) => (
            <li key={a.id}>
              <button
                ref={(el) => { cardRefs.current[i] = el; }}
                type="button"
                className={`sk-card ${visible.has(i) ? "" : "is-away"}`}
                style={mode === "collage" ? { rotate: `${collageR[i]}deg`, ["--tape" as string]: TAPE[i % TAPE.length] } : { width: sim.current.cw, ["--tape" as string]: TAPE[i % TAPE.length] }}
                tabIndex={visible.has(i) ? 0 : -1}
                aria-hidden={visible.has(i) ? undefined : true}
                aria-label={`${a.title}, ${a.year}. Open for a closer look.`}
                onPointerDown={onCardDown(i)}
                onPointerMove={onCardMove(i)}
                onPointerUp={onCardUp(i)}
                onPointerCancel={onCardUp(i)}
                onClick={(e) => {
                  // In desk mode a click after dragging doesn't open; double-click does.
                  if (mode === "collage") openArt(i, e.currentTarget);
                  else if (e.detail === 0) openArt(i, e.currentTarget); // keyboard Enter / Space
                }}
                onDoubleClick={(e) => { if (sim.current.moved < 8) openArt(i, e.currentTarget); }}
              >
                <img src={thumbOf(a)} alt="" loading={i < 8 ? "eager" : "lazy"} decoding="async" draggable={false} />
                <span className="sk-card-label font-hand">{a.title}</span>
              </button>
            </li>
          ))}
        </ul>

        {mode === "desk" && (
          <div className="sk-me">
            <MiniMe scale={2} jar={open === null ? 1 : 5} mood={say ? "happy" : "idle"} label="Pixel Kreshant. Press for a tip." onPoke={() => talk(LINES[++lineIdx.current % LINES.length])} />
            <p className={`sk-me-say ${say ? "is-on" : ""}`} aria-live="polite">{say}</p>
          </div>
        )}

        {mode === "desk" && <div ref={lampRef} className="sk-lamp" aria-hidden />}
      </main>

      {/* Tools, like a pencil case at the bottom of the screen */}
      <aside className="sk-tools" aria-label="Desk tools">
        <div className="sk-tabs" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className="sk-tab" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        {mode === "desk" && (
          <div className="sk-actions">
            <button type="button" className="sk-tool" onClick={tidy}><LayoutGrid className="h-4 w-4" aria-hidden /> Tidy up</button>
            <button type="button" className="sk-tool" onClick={scatter}><Shuffle className="h-4 w-4" aria-hidden /> Scatter</button>
            <button type="button" className="sk-tool" aria-pressed={doodle} onClick={() => { setDoodle((v) => !v); if (!doodle) talk("Doodle away! It won't be saved."); }}>
              <Pencil className="h-4 w-4" aria-hidden /> {doodle ? "Stop doodling" : "Doodle"}
            </button>
            {doodle && (
              <span className="sk-inks" role="group" aria-label="Pencil colour">
                {INK.map((c, k) => (
                  <button key={c} type="button" className="sk-ink" style={{ background: c }} aria-pressed={ink === c} aria-label={["Graphite", "Saffron", "Pink", "Mint"][k]} onClick={() => setInk(c)} />
                ))}
                <button type="button" className="sk-tool sk-tool-icon" onClick={clearDoodles} aria-label="Clear doodles"><Eraser className="h-4 w-4" aria-hidden /></button>
              </span>
            )}
          </div>
        )}
      </aside>

      <dialog
        ref={dialogRef}
        className="sk-viewer"
        aria-label={art ? `${art.title}, ${art.year}` : "Drawing"}
        onClose={closeArt}
        onClick={(e) => { if (e.target === dialogRef.current) closeArt(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") stepArt(1); if (e.key === "ArrowLeft") stepArt(-1); }}
      >
        {art && (
          <figure className="sk-viewer-paper" style={{ ["--accent" as string]: art.accentColor }}>
            <span className="sk-viewer-tape" aria-hidden />
            <img src={largeOf(art)} alt={art.title} />
            <figcaption>
              <span className="sk-viewer-title">{art.title}</span>
              <span className="sk-viewer-meta font-pixel">{FILTERS.find((f) => f.id === art.tag)?.label ?? art.tag}, {art.year}</span>
              {art.caption && <span className="sk-viewer-note font-hand">{art.caption}</span>}
            </figcaption>
          </figure>
        )}
        <div className="sk-viewer-ctl">
          <button type="button" className="nt-iconbtn" onClick={() => stepArt(-1)} aria-label="Previous drawing"><ChevronLeft className="h-5 w-5" aria-hidden /></button>
          <button type="button" className="nt-iconbtn" onClick={() => stepArt(1)} aria-label="Next drawing"><ChevronRight className="h-5 w-5" aria-hidden /></button>
          <button type="button" className="nt-iconbtn" onClick={closeArt} aria-label="Close" autoFocus><X className="h-5 w-5" aria-hidden /></button>
        </div>
      </dialog>
      <div className="nt-grain" aria-hidden />
    </div>
  );
}
