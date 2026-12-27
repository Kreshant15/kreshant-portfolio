// DitherImage.tsx
// A project cover drawn with WebGL (OGL). At rest it is an ordered-dither
// print in three tones: night indigo, the project's accent and cream.
// `reveal` (0–1) develops the real colours outward from `origin`, with a
// pixelated edge. Falls back to the plain image without WebGL or when the
// visitor prefers reduced motion.

import { useEffect, useRef, useState } from "react";
import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";

const vertex = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tMap;
uniform vec2 uRes;      // canvas size in device pixels
uniform vec2 uImg;      // image size
uniform vec2 uOrigin;   // 0–1, where the colour starts
uniform float uReveal;  // 0–1
uniform float uPx;      // dither cell size in device pixels
uniform vec3 uDark;
uniform vec3 uAccent;
uniform vec3 uLight;
varying vec2 vUv;

// Ordered (Bayer) dither threshold, 8 × 8
float b2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float b4(vec2 a) { return b2(0.5 * a) * 0.25 + b2(a); }
float b8(vec2 a) { return b4(0.5 * a) * 0.25 + b2(a); }

vec2 cover(vec2 uv) {
  float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;
  vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  return uv * s + (1.0 - s) * 0.5;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uPx);
  vec2 cellUv = (cell * uPx + uPx * 0.5) / uRes;
  vec3 full = texture2D(tMap, cover(vUv)).rgb;
  vec3 coarse = texture2D(tMap, cover(cellUv)).rgb;

  float lum = dot(coarse, vec3(0.299, 0.587, 0.114));
  lum = clamp((lum - 0.08) * 1.15, 0.0, 1.0);
  float t = b8(cell);
  // three tones: dark → accent → light
  float level = floor(lum * 2.0 + t);
  vec3 tone = level < 0.5 ? uDark : (level < 1.5 ? uAccent * 0.78 + uDark * 0.22 : uLight);

  float aspect = uRes.x / uRes.y;
  vec2 p = vUv * vec2(aspect, 1.0);
  vec2 o = uOrigin * vec2(aspect, 1.0);
  float d = distance(p, o);
  float radius = uReveal * (1.25 + aspect * 0.4);
  float mask = step(d + (t - 0.5) * 0.16, radius);
  // a thin accent band riding the edge of the reveal
  float edge = step(d + (t - 0.5) * 0.16, radius + 0.035) - mask;

  vec3 col = mix(tone, full, mask);
  col = mix(col, uAccent, edge * 0.9);
  gl_FragColor = vec4(col, 1.0);
}
`;

const hex = (h: string): [number, number, number] => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

type Props = {
  src: string;
  accent: string;
  /** 0 = dithered, 1 = full colour */
  reveal: number;
  /** 0–1 coordinates (y up) where the colour starts */
  origin: [number, number];
};

export const DitherImage = ({ src, accent, reveal, origin }: Props) => {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const gl = useRef<{
    renderer: Renderer;
    program: Program;
    mesh: Mesh;
    draw: () => void;
  } | null>(null);
  const [mode, setMode] = useState<"pending" | "gl" | "plain">("pending");
  const target = useRef({ reveal, origin });
  target.current = { reveal, origin };
  const anim = useRef({ value: 0, raf: 0 });

  // Set up WebGL once the card is near the viewport.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setMode("plain"); return; }
    let disposed = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || gl.current || disposed) return;
      io.disconnect();
      try {
        const renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 1.5), alpha: false, antialias: false });
        const ctx = renderer.gl;
        ctx.clearColor(0.06, 0.08, 0.22, 1);
        const texture = new Texture(ctx, { generateMipmaps: false, minFilter: ctx.LINEAR, magFilter: ctx.LINEAR });
        const program = new Program(ctx, {
          vertex,
          fragment,
          uniforms: {
            tMap: { value: texture },
            uRes: { value: [1, 1] },
            uImg: { value: [1, 1] },
            uOrigin: { value: [0.5, 0.5] },
            uReveal: { value: 0 },
            uPx: { value: 3 },
            uDark: { value: hex("#141b47") },
            uAccent: { value: hex(accent) },
            uLight: { value: hex("#f6ecd8") },
          },
        });
        const mesh = new Mesh(ctx, { geometry: new Triangle(ctx), program });
        const canvas = ctx.canvas as HTMLCanvasElement;
        canvas.setAttribute("aria-hidden", "true");
        wrap.appendChild(canvas);
        const draw = () => renderer.render({ scene: mesh });
        const resize = () => {
          const b = wrap.getBoundingClientRect();
          if (!b.width) return;
          renderer.setSize(b.width, b.height);
          program.uniforms.uRes.value = [ctx.drawingBufferWidth, ctx.drawingBufferHeight];
          program.uniforms.uPx.value = Math.max(2, Math.round(3 * renderer.dpr));
          draw();
        };
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (disposed) return;
          texture.image = img;
          program.uniforms.uImg.value = [img.naturalWidth, img.naturalHeight];
          gl.current = { renderer, program, mesh, draw };
          resize();
          setMode("gl");
        };
        img.onerror = () => setMode("plain");
        img.src = src;
        const ro = new ResizeObserver(resize);
        ro.observe(wrap);
        cleanup = () => {
          ro.disconnect();
          ctx.getExtension("WEBGL_lose_context")?.loseContext();
          canvas.remove();
        };
      } catch {
        setMode("plain");
      }
    }, { rootMargin: "300px" });
    let cleanup = () => {};
    io.observe(wrap);
    return () => { disposed = true; io.disconnect(); cancelAnimationFrame(anim.current.raf); cleanup(); gl.current = null; };
  }, [src, accent]);

  // Ease the reveal toward its target and redraw only while it moves.
  useEffect(() => {
    if (mode !== "gl") return;
    const a = anim.current;
    const tick = () => {
      a.raf = 0;
      const g = gl.current;
      if (!g) return;
      const { reveal: goal, origin: o } = target.current;
      const speed = goal > a.value ? 0.06 : 0.09;
      a.value += (goal - a.value) * speed;
      if (Math.abs(goal - a.value) < 0.002) a.value = goal;
      g.program.uniforms.uReveal.value = a.value;
      g.program.uniforms.uOrigin.value = o;
      g.draw();
      if (a.value !== goal) a.raf = requestAnimationFrame(tick);
    };
    if (!a.raf) a.raf = requestAnimationFrame(tick);
  }, [mode, reveal, origin]);

  return (
    <span ref={wrapRef} className={`nt-dither is-${mode}`}>
      <img src={src} alt="" loading="lazy" decoding="async" />
    </span>
  );
};

export default DitherImage;
