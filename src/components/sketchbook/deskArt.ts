// deskArt.ts
// Paints the night-time desk: dark walnut planks with grain, a couple of
// pencils, an eraser, a washi-tape roll and chai-cup rings. Drawn once per
// size onto a canvas behind the drawings.

import { rng } from "../home/nightScene";

export function paintDesk(c: CanvasRenderingContext2D, w: number, h: number) {
  const r = rng(17);
  // Planks
  const plank = Math.max(160, Math.min(240, w / 6));
  for (let x = 0, i = 0; x < w; x += plank, i++) {
    const tone = 0.9 + r() * 0.2;
    const g = c.createLinearGradient(x, 0, x + plank, 0);
    g.addColorStop(0, shade("#2b1e27", tone * 0.95));
    g.addColorStop(0.5, shade("#33232c", tone));
    g.addColorStop(1, shade("#2a1d26", tone * 0.92));
    c.fillStyle = g;
    c.fillRect(x, 0, plank + 1, h);
    // grain: long wavy lines
    c.lineWidth = 1;
    for (let k = 0; k < plank / 5; k++) {
      const gx = x + r() * plank;
      const amp = 2 + r() * 6;
      const freq = 0.004 + r() * 0.006;
      const ph = r() * 10;
      c.strokeStyle = r() > 0.5 ? `rgba(255,220,190,${0.02 + r() * 0.04})` : `rgba(10,5,10,${0.08 + r() * 0.1})`;
      c.beginPath();
      for (let y = 0; y <= h; y += 12) {
        const xx = gx + Math.sin(y * freq + ph) * amp + Math.sin(y * freq * 3.1 + ph) * amp * 0.3;
        if (y === 0) c.moveTo(xx, y);
        else c.lineTo(xx, y);
      }
      c.stroke();
    }
    // a knot now and then
    if (r() < 0.5) {
      const kx = x + plank * (0.2 + r() * 0.6), ky = r() * h;
      for (let k = 6; k > 0; k--) {
        c.strokeStyle = `rgba(12,6,12,${0.05 + k * 0.012})`;
        c.beginPath();
        c.ellipse(kx, ky, k * 3.2, k * 7, 0, 0, Math.PI * 2);
        c.stroke();
      }
    }
    // seam
    c.fillStyle = "rgba(8,4,10,0.55)";
    c.fillRect(x, 0, 2, h);
    c.fillStyle = "rgba(255,220,190,0.05)";
    c.fillRect(x + 2, 0, 1, h);
  }

  // Chai-cup rings
  const ring = (x: number, y: number, rad: number) => {
    c.strokeStyle = "rgba(120,74,40,0.22)";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, rad, 0.3, Math.PI * 1.85);
    c.stroke();
    c.lineWidth = 1;
    c.beginPath();
    c.arc(x + 4, y + 2, rad * 0.96, 2, Math.PI * 2.6);
    c.stroke();
  };
  ring(w * 0.86, h * 0.2, 34);
  ring(w * 0.12, h * 0.78, 30);

  // Pencils
  pencil(c, w * 0.62, h * 0.08, Math.min(220, w * 0.18), 0.32, "#e8b84a");
  pencil(c, w * 0.08, h * 0.45, Math.min(200, w * 0.16), -1.2, "#5b7fd1");
  pencil(c, w * 0.9, h * 0.62, Math.min(180, w * 0.15), 2.1, "#d0645a");

  // Eraser
  c.save();
  c.translate(w * 0.3, h * 0.93);
  c.rotate(-0.25);
  c.fillStyle = "rgba(0,0,0,0.35)";
  c.fillRect(-28, -10, 60, 26);
  c.fillStyle = "#e9a8c0";
  c.fillRect(-30, -14, 60, 24);
  c.fillStyle = "#5b7fd1";
  c.fillRect(2, -14, 28, 24);
  c.restore();

  // Washi tape roll
  c.save();
  c.translate(w * 0.75, h * 0.92);
  c.fillStyle = "rgba(0,0,0,0.35)";
  c.beginPath();
  c.arc(4, 6, 30, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#9fe0d0";
  c.beginPath();
  c.arc(0, 0, 30, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#2b1e27";
  c.beginPath();
  c.arc(0, 0, 15, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.35)";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 0, 24, -2.4, -1.2);
  c.stroke();
  c.restore();
}

function pencil(c: CanvasRenderingContext2D, x: number, y: number, len: number, rot: number, col: string) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = "rgba(0,0,0,0.35)";
  c.fillRect(-len / 2 + 4, 4, len, 12);
  c.fillStyle = col;
  c.fillRect(-len / 2, -6, len * 0.82, 12);
  c.fillStyle = "rgba(255,255,255,0.22)";
  c.fillRect(-len / 2, -6, len * 0.82, 3);
  c.fillStyle = "#c9c4bd";
  c.fillRect(-len / 2 - 12, -6, 12, 12);
  c.fillStyle = "#e9a8c0";
  c.fillRect(-len / 2 - 22, -6, 10, 12);
  // sharpened tip
  c.fillStyle = "#e7c9a0";
  c.beginPath();
  c.moveTo(len * 0.32, -6);
  c.lineTo(len / 2 + 2, 0);
  c.lineTo(len * 0.32, 6);
  c.closePath();
  c.fill();
  c.fillStyle = "#2b2a30";
  c.beginPath();
  c.moveTo(len / 2 - 6, -2);
  c.lineTo(len / 2 + 2, 0);
  c.lineTo(len / 2 - 6, 2);
  c.closePath();
  c.fill();
  c.restore();
}

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
