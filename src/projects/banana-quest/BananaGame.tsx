// BananaGame.tsx
// The Banana Quest screens wired up as a playable game, the same loop as the
// Figma prototype: Home → Question → Success / Error → … → Finish → Home.
// Invisible buttons sit over the buttons and letters painted on each screen.
// A right answer pops pixel bananas (the homepage card's "bounce" effect).

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { CardFx } from "../../components/home/cardEffects";

const S = "/images/projects/bquest/";

type Spot = { label: string; to: Screen; x: number; y: number; w: number; h: number; win?: boolean };
type Screen = "home" | "q1" | "q2" | "q3" | "e1" | "e2" | "e3" | "finish" | "congrats";

// Hotspots in % of the screen, measured from the artwork
const letter = (label: string, x: number, to: Screen, win = false): Spot => ({ label: `Letter ${label}`, to, x: x - 6, y: 48, w: 12, h: 19, win });
const homeBtn: Spot = { label: "Home", to: "home", x: 17, y: 69, w: 17, h: 12 };
const retry = (to: Screen): Spot => ({ label: "Retry", to, x: 17, y: 69, w: 17, h: 12 });

const SCREENS: Record<Screen, { src: string; name: string; say: string; spots: Spot[] }> = {
  home: { src: "Home-Screen", name: "Home screen", say: "Banana Quest, ABC Fun. Press Start.", spots: [{ label: "Start", to: "q1", x: 35, y: 69, w: 30, h: 17 }] },
  q1: { src: "Question-1", name: "Question 1", say: "Find the letter A.", spots: [letter("A", 30, "q2", true), letter("F", 49, "e1"), letter("L", 66, "e1"), homeBtn] },
  q2: { src: "Question-2", name: "Question 2", say: "Woohoo, good job! Now find the letter B.", spots: [letter("B", 31, "q3", true), letter("F", 49, "e2"), letter("I", 65, "e2"), homeBtn] },
  q3: { src: "Question-3", name: "Question 3", say: "Woohoo, good job! Now find the letter C.", spots: [letter("G", 31, "e3"), letter("C", 49, "finish", true), letter("A", 66, "e3"), homeBtn] },
  e1: { src: "Error-1", name: "Try again", say: "Uh oh! Don't worry, let's try again.", spots: [retry("q1")] },
  e2: { src: "Error-2", name: "Try again", say: "Uh oh! Don't worry, let's try again.", spots: [retry("q2")] },
  e3: { src: "Error-3", name: "Try again", say: "Uh oh! Don't worry, let's try again.", spots: [retry("q3")] },
  finish: { src: "Finish-Screen", name: "Round complete", say: "Amazing! You did it, lil champ.", spots: [{ label: "Yay", to: "congrats", x: 39, y: 66, w: 17, h: 12 }] },
  congrats: { src: "Congratulations-screen", name: "Congratulations", say: "Congratulations!", spots: [{ label: "Home", to: "home", x: 76, y: 81, w: 16, h: 11 }] },
};

export function BananaGame({ color }: { color: string }) {
  const [screen, setScreen] = useState<Screen>("home");
  const [moves, setMoves] = useState(0);
  const cv = useRef<HTMLCanvasElement>(null);
  const fx = useRef<CardFx | null>(null);
  const timer = useRef<number>(0);
  const cur = SCREENS[screen];

  useEffect(() => {
    // Preload every screen so taps feel instant
    Object.values(SCREENS).forEach((s) => { const i = new Image(); i.src = `${S}${s.src}.webp`; });
    const c = cv.current;
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { fx.current = new CardFx(c, "bounce", color); fx.current.resize(); } catch { /* no canvas */ }
    const ro = new ResizeObserver(() => fx.current?.resize());
    ro.observe(c);
    return () => { ro.disconnect(); window.clearTimeout(timer.current); fx.current?.destroy(); fx.current = null; };
  }, [color]);

  const go = (spot: Spot, el: HTMLElement) => {
    if (spot.win && fx.current && cv.current) {
      const a = cv.current.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      fx.current.enter(b.left + b.width / 2 - a.left, b.top + b.height / 2 - a.top);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => fx.current?.leave(), 700);
    }
    setScreen(spot.to);
    setMoves((m) => m + 1);
  };

  return (
    <figure className="bq-game">
      <div className="bq-device">
        <div className="bq-screen">
          <img src={`${S}${cur.src}.webp`} alt={`${cur.name}: ${cur.say}`} width={1512} height={982} />
          {cur.spots.map((s) => (
            <button
              key={`${screen}-${s.label}-${s.x}`}
              type="button"
              className={`bq-spot ${s.label.startsWith("Letter") ? "is-letter" : ""}`}
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%` }}
              onClick={(e) => go(s, e.currentTarget)}
            >
              <span className="sr-only">{s.label}</span>
            </button>
          ))}
          <canvas ref={cv} aria-hidden />
        </div>
      </div>
      <figcaption className="bq-game-cap">
        <span aria-live="polite">{moves === 0 ? "Press Start to play. Tap the letter the monkey asks for." : cur.say}</span>
        {screen !== "home" && (
          <button type="button" className="bq-restart" onClick={() => { setScreen("home"); setMoves(0); }}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Start over
          </button>
        )}
      </figcaption>
    </figure>
  );
}

export default BananaGame;
