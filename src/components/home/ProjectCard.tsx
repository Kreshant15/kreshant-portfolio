// ProjectCard.tsx
// One project in "Selected work": a dithered cover that develops into full
// colour, a per-project hover effect, and the title, category and year.

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { DitherImage } from "./DitherImage";
import { CardFx, type Preset } from "./cardEffects";

export type CardInfo = {
  id: string;
  title: string;
  category: string;
  image: string;
  accent: string;
  preset: Preset;
  description?: string;
  meta?: string;
};

export const ProjectCard = ({ card, large = false }: { card: CardInfo; large?: boolean }) => {
  const [reveal, setReveal] = useState(0);
  const [origin, setOrigin] = useState<[number, number]>([0.5, 0.5]);
  const imgRef = useRef<HTMLSpanElement>(null);
  const fxCanvas = useRef<HTMLCanvasElement>(null);
  const fx = useRef<CardFx | null>(null);
  const canHover = useRef(false);

  useEffect(() => {
    canHover.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cv = fxCanvas.current;
    if (cv && !reduced) {
      try {
        fx.current = new CardFx(cv, card.preset, card.accent);
        fx.current.resize();
      } catch { fx.current = null; }
    }
    const ro = new ResizeObserver(() => fx.current?.resize());
    if (cv) ro.observe(cv);

    // Touch screens: develop the colour once, when the card is well in view.
    let io: IntersectionObserver | undefined;
    if (!canHover.current && imgRef.current) {
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { setOrigin([0.5, 0.35]); setReveal(1); io?.disconnect(); }
      }, { threshold: 0.6 });
      io.observe(imgRef.current);
    }
    return () => { ro.disconnect(); io?.disconnect(); fx.current?.destroy(); fx.current = null; };
  }, [card.preset, card.accent]);

  const local = (e: ReactPointerEvent) => {
    const b = imgRef.current?.getBoundingClientRect();
    if (!b) return null;
    return { x: e.clientX - b.left, y: e.clientY - b.top, w: b.width, h: b.height };
  };

  const onEnter = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const p = local(e);
    if (!p) return;
    setOrigin([p.x / p.w, 1 - p.y / p.h]);
    setReveal(1);
    fx.current?.enter(p.x, p.y);
  };
  const onMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const p = local(e);
    if (p) fx.current?.move(p.x, p.y);
  };
  const onLeave = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const p = local(e);
    if (p) setOrigin([p.x / p.w, 1 - p.y / p.h]);
    setReveal(0);
    fx.current?.leave();
  };
  // Keyboard focus develops the colour from the centre.
  const onFocus = () => { if (canHover.current) { setOrigin([0.5, 0.5]); setReveal(1); } };
  const onBlur = () => { if (canHover.current) setReveal(0); };

  return (
    <Link
      to={`/projects/${card.id}`}
      className={`nt-card ${large ? "nt-card-lg" : ""}`}
      style={{ ["--c" as string]: card.accent }}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <span ref={imgRef} className="nt-card-img">
        <DitherImage src={card.image} accent={card.accent} reveal={reveal} origin={origin} />
        <canvas ref={fxCanvas} className="nt-card-fx" aria-hidden />
      </span>
      <span className="nt-card-body">
        <span className="nt-chip font-pixel"><span className="nt-chip-dot" aria-hidden />{card.category}</span>
        <h3 className="nt-card-title">{card.title}</h3>
        {large && card.description && <span className="nt-card-desc">{card.description}</span>}
        {card.meta && <span className="nt-card-meta">{card.meta}</span>}
        <span className="nt-card-cta">
          View project <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </span>
    </Link>
  );
};

export default ProjectCard;
