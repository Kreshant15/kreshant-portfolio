// smoothScroll.ts
// Lenis smooth scrolling for the homepage only. Off when the visitor prefers
// reduced motion. Other components can pause it (for example while a dialog
// is open) through pauseScroll / resumeScroll.

import { useEffect } from "react";
import Lenis from "lenis";

let lenis: Lenis | null = null;

export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({
      autoRaf: true,
      anchors: { offset: -10 },
      lerp: 0.12,
      // Touch scrolling stays native so phones feel normal.
      syncTouch: false,
    });
    document.documentElement.classList.add("lenis");
    return () => {
      lenis?.destroy();
      lenis = null;
      document.documentElement.classList.remove("lenis");
    };
  }, []);
}
