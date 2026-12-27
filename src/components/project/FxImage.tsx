// FxImage.tsx
// A project image that plays its project's homepage-card effect on hover
// (drips, comic burst, bouncing coins…) and opens full size when clicked.

import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { CardFx, type Preset } from "../home/cardEffects";

type Props = {
  src: string;
  alt: string;
  onOpen: () => void;
  preset: Preset;
  color: string;
  className?: string;
};

export function FxImage({ src, alt, onOpen, preset, color, className = "" }: Props) {
  const cv = useRef<HTMLCanvasElement>(null);
  const fx = useRef<CardFx | null>(null);

  useEffect(() => {
    const c = cv.current;
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { fx.current = new CardFx(c, preset, color); fx.current.resize(); } catch { /* no canvas */ }
    const ro = new ResizeObserver(() => fx.current?.resize());
    ro.observe(c);
    return () => { ro.disconnect(); fx.current?.destroy(); fx.current = null; };
  }, [preset, color]);

  const pos = (e: ReactPointerEvent) => {
    const b = cv.current!.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top] as const;
  };

  return (
    <button
      type="button"
      className={`fx-img ${className}`}
      onClick={onOpen}
      aria-label={`Open ${alt}`}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") fx.current?.enter(...pos(e)); }}
      onPointerMove={(e) => { if (e.pointerType === "mouse") fx.current?.move(...pos(e)); }}
      onPointerLeave={() => fx.current?.leave()}
    >
      <img src={src} alt="" loading="lazy" decoding="async" />
      <canvas ref={cv} aria-hidden />
    </button>
  );
}

export default FxImage;
