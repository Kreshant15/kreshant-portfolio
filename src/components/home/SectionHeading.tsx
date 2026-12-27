// SectionHeading.tsx
// Serif section title with a hand-drawn line and a firefly at its end.
// The line draws in once when the heading scrolls into view.

import type { ReactNode } from "react";
import { motion } from "motion/react";

export const SectionHeading = ({ id, children }: { id: string; children: ReactNode }) => (
  <div className="nt-heading">
    <h2 id={id} className="font-serif-display">{children}</h2>
    <svg viewBox="0 0 220 24" className="nt-swoosh" aria-hidden focusable="false">
      <motion.path
        d="M3 17 C 60 3, 130 25, 206 8"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
      <motion.circle
        cx="206"
        cy="8"
        r="3.5"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ delay: 1, duration: 0.4 }}
      />
    </svg>
  </div>
);

export default SectionHeading;
