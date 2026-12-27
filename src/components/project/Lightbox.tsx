// Lightbox.tsx
// Full-size image viewer shared by the project pages. Arrow keys step through,
// Escape closes, focus returns to what opened it.

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type Shot = { src: string; alt: string };
export type BoxState = { list: Shot[]; i: number } | null;

export function Lightbox({ box, setBox, className = "" }: { box: BoxState; setBox: (b: BoxState) => void; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const from = useRef<Element | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (box && !d.open) { from.current = document.activeElement; d.showModal(); }
    if (!box && d.open) d.close();
  }, [box]);
  const close = () => { setBox(null); (from.current as HTMLElement | null)?.focus(); };
  const step = (k: number) => box && setBox({ list: box.list, i: (box.i + k + box.list.length) % box.list.length });
  const cur = box?.list[box.i];
  const many = !!box && box.list.length > 1;
  return (
    <dialog
      ref={ref}
      className={`px-box ${className}`}
      aria-label={cur?.alt ?? "Image"}
      onClose={close}
      onClick={(e) => { if (e.target === ref.current) close(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
    >
      {cur && <img src={cur.src} alt={cur.alt} />}
      <div className="px-box-ctl">
        {many && <span className="px-box-count">{box!.i + 1} / {box!.list.length}</span>}
        {many && <button type="button" className="nt-iconbtn" onClick={() => step(-1)} aria-label="Previous image"><ChevronLeft className="h-5 w-5" aria-hidden /></button>}
        {many && <button type="button" className="nt-iconbtn" onClick={() => step(1)} aria-label="Next image"><ChevronRight className="h-5 w-5" aria-hidden /></button>}
        <button type="button" className="nt-iconbtn" onClick={close} aria-label="Close" autoFocus><X className="h-5 w-5" aria-hidden /></button>
      </div>
    </dialog>
  );
}

export default Lightbox;
