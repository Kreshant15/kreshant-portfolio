// DripHiveIntro.tsx
// A 6-second looping brand intro for DripHive, made with Remotion and played
// in the page with @remotion/player. Lime paint drips down and reveals the
// campaign image, the wordmark slams in with a burst of spray, the tagline
// types on, then the paint runs back down to black and the loop starts again.

import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";

export const DH = {
  orange: "#FF4500",
  lime: "#DDFE25",
  blue: "#007BFF",
  purple: "#7B2CFF",
  black: "#060606",
  white: "#F5F5F5",
};

export const INTRO_FRAMES = 180;
export const INTRO_FPS = 30;

type Props = { image: string };

const COLS = 14;

/** Drip curtain path: columns that run down from the top, each with a bulb. */
function curtain(w: number, h: number, frame: number, start: number, seed: string, extra = 0) {
  const cw = w / COLS;
  let d = "";
  for (let i = 0; i < COLS; i++) {
    const delay = start + random(`${seed}-d${i}`) * 18;
    const t = interpolate(frame, [delay, delay + 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
    const len = t * (h * 1.25) + (t > 0 ? extra : 0);
    if (len <= 0) continue;
    const x0 = i * cw - 1, x1 = (i + 1) * cw + 1;
    const wobble = random(`${seed}-w${i}`) * cw * 0.25;
    const bulb = cw * (0.32 + random(`${seed}-b${i}`) * 0.18);
    const mid = (x0 + x1) / 2 + wobble - cw * 0.12;
    // body of the drip narrows into a rounded bulb at the bottom
    d += `M${x0} 0 L${x1} 0 L${x1} ${len * 0.82} Q${mid + bulb} ${len * 0.9} ${mid + bulb * 0.6} ${len} `;
    d += `A${bulb * 0.75} ${bulb * 0.75} 0 0 1 ${mid - bulb * 0.6} ${len} Q${mid - bulb} ${len * 0.9} ${x0} ${len * 0.82} Z `;
  }
  return d;
}

export const DripHiveIntro = ({ image }: Props) => {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const tall = H > W;
  const u = Math.min(W, H) / 900; // layout unit

  // Paint in (0–60) and paint out (148–180)
  const reveal = curtain(W, H, frame, 0, "in");
  const revealEdge = curtain(W, H, frame, 0, "in", 26 * u);
  const outEdge = curtain(W, H, frame, 146, "out", 26 * u);
  const out = curtain(W, H, frame, 146, "out");

  const zoom = interpolate(frame, [0, INTRO_FRAMES], [1.14, 1.0]);

  // Wordmark slam
  const hit = 42;
  const s = spring({ frame: frame - hit, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  const markScale = interpolate(s, [0, 1], [2.1, 1]);
  const markOpacity = interpolate(frame, [hit - 2, hit + 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = frame >= hit && frame < hit + 10 ? (random(`sh${frame}`) - 0.5) * 18 * u * (1 - (frame - hit) / 10) : 0;

  // Tagline types on
  const tagline = "The pulse of street culture.";
  const chars = Math.max(0, Math.min(tagline.length, Math.floor((frame - 74) / 1.4)));

  // Spray burst at impact
  const burst = Array.from({ length: 46 }, (_, i) => {
    const a = random(`a${i}`) * Math.PI * 2;
    const v = (0.4 + random(`v${i}`)) * 520 * u;
    const k = interpolate(frame, [hit, hit + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const op = interpolate(frame, [hit, hit + 4, hit + 30], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return { x: Math.cos(a) * v * k, y: Math.sin(a) * v * k * 0.6, r: (2 + random(`r${i}`) * 7) * u, c: [DH.lime, DH.orange, DH.white, DH.purple][i % 4], op };
  });

  const markSize = (tall ? 230 : 250) * u;

  return (
    <AbsoluteFill style={{ background: DH.black, overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="dh-reveal"><path d={reveal} /></clipPath>
          <linearGradient id="dh-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.35" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <path d={revealEdge} fill={DH.lime} />
        <g clipPath="url(#dh-reveal)">
          <image
            href={image}
            x={(W - W * zoom) / 2}
            y={(H - H * zoom) / 2}
            width={W * zoom}
            height={H * zoom}
            preserveAspectRatio="xMidYMid slice"
          />
          <rect width={W} height={H} fill="url(#dh-shade)" />
        </g>
      </svg>

      {/* Spray burst */}
      <div style={{ position: "absolute", left: W / 2, top: tall ? H * 0.58 : H * 0.6 }}>
        {burst.map((p, i) => (
          <span key={i} style={{ position: "absolute", left: p.x, top: p.y, width: p.r * 2, height: p.r * 2, marginLeft: -p.r, marginTop: -p.r, borderRadius: "50%", background: p.c, opacity: p.op }} />
        ))}
      </div>

      {/* Wordmark */}
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: tall ? H * 0.58 : H * 0.6, translate: `${shake}px -50%`,
          textAlign: "center", opacity: markOpacity, transform: `scale(${markScale}) rotate(-3deg)`,
          fontFamily: "Poppins, 'Space Grotesk', sans-serif", fontWeight: 900, fontSize: markSize, lineHeight: 0.9, letterSpacing: "-0.04em",
          textShadow: `${10 * u}px ${10 * u}px 0 ${DH.orange}`,
        }}
      >
        <span style={{ color: DH.white }}>DRIP</span>
        {tall ? <br /> : null}
        <span style={{ color: DH.lime }}>HIVE</span>
      </div>

      {/* Tagline */}
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: tall ? H * 0.8 : H * 0.84, textAlign: "center",
          fontFamily: "'Rubik Wet Paint', Poppins, sans-serif", fontSize: 54 * u, color: DH.lime, letterSpacing: "0.01em",
        }}
      >
        {tagline.slice(0, chars)}
        <span style={{ opacity: frame % 16 < 8 && chars < tagline.length ? 1 : 0 }}>|</span>
      </div>

      {/* Paint runs back down to black, so the loop starts clean */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={outEdge} fill={DH.lime} />
        <path d={out} fill={DH.black} />
      </svg>
    </AbsoluteFill>
  );
};

export default DripHiveIntro;
