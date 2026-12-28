// VexelsProject.tsx
// Vexel case study, laid out like a comic book in Vexel's own colours
// (the red, yellow, mint and purple of its brand values, black ink on white paper).
// - Every image is a comic panel that bursts in pink on hover, like the Vexel
//   card on the homepage
// - The starburst in the hero is a toy: tap it to change the sound effect
// Text comes from src/data/projects.ts; nothing here is invented.

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { projects } from "../data/projects";
import { FxImage } from "../components/project/FxImage";
import { Lightbox, type BoxState, type Shot } from "../components/project/Lightbox";
import { ProjectBar, nextProject } from "../components/project/ProjectBar";
import { HomeFooter } from "../components/home/HomeFooter";
import { PAGE_FONTS, usePageFonts } from "../lib/pageFonts";
import "./vexel/vexel.css";

const project = projects.find((p) => p.id === "vexel")!;
const PINK = "#ff7ab6";
const INKS = ["red", "yellow", "mint", "purple"] as const;
const SFX = ["POW!", "ZAP!", "BAM!", "WHAM!", "BOOM!", "KAPOW!"];

/** Web-sized copy of a Vexel image (see public/images/projects/vexels/web). */
const web = (src: string) => src.replace("/vexels/", "/vexels/web/");
const section = (title: string) => project.sections?.find((s) => s.title === title);
const paras = (text?: string) => (text ?? "").split("\n\n").filter(Boolean);
const nameOf = (src: string) =>
  src.split("/").pop()!.replace(/\.[a-z]+$/i, "").replace(/[-_]+/g, " ").replace(/(\d+)$/, " $1").replace(/\s+/g, " ").trim();

export const VexelsProject = () => {
  usePageFonts(PAGE_FONTS.vexel);
  const [box, setBox] = useState<BoxState>(null);
  const [sfx, setSfx] = useState(0);
  const next = nextProject("vexel");

  useEffect(() => {
    document.body.classList.add("is-night");
    window.scrollTo(0, 0);
    return () => document.body.classList.remove("is-night");
  }, []);

  /** Turn a list of image paths into lightbox shots and open one. */
  const shots = (list: string[]): Shot[] => list.map((s) => ({ src: web(s), alt: `Vexel ${nameOf(s)}` }));
  const panel = (list: string[], i: number, className = "") => (
    <FxImage
      key={list[i]}
      src={web(list[i])}
      alt={`Vexel ${nameOf(list[i])}`}
      onOpen={() => setBox({ list: shots(list), i })}
      preset="burst"
      color={PINK}
      className={`vx-panel ${className}`}
    />
  );

  const [lead, ...overview] = paras(project.fullDescription);
  const gallery = project.gallery ?? [];
  const concept = section("Concept");
  const guide = section("Brand Guidelines");
  const identity = section("Identity System");
  const print = section("Print & Packaging");
  const editorial = section("Editorial & Comic System");
  const social = section("Social Media");
  const apps = section("Applications & Mockups");
  const end = section("Conclusion");

  return (
    <div className="vx">
      <a href="#vx-main" className="nt-skip">Skip to content</a>
      <ProjectBar id="vexel" title={<span className="vx-bar-title">VEXEL</span>} />

      <main id="vx-main">
        {/* ── Hero: the cover of the comic ── */}
        <section className="vx-cover" aria-labelledby="vx-title">
          <div className="vx-cover-type">
            <button
              type="button"
              className="vx-burst"
              onClick={() => setSfx((n) => (n + 1) % SFX.length)}
            >
              <svg viewBox="0 0 200 200" aria-hidden>
                <polygon points={burstPoints(100, 100, 98, 62, 14)} />
              </svg>
              <span key={sfx} className="vx-burst-word">{SFX[sfx]}</span>
              <span className="sr-only">, tap to change the sound effect</span>
            </button>
            <h1 id="vx-title" className="vx-title">Vexel</h1>
            <p className="vx-strap">{lead.replace(/^Vexel\s*[—-]\s*/, "").replace(/\.$/, "")}</p>
            <p className="vx-bubble">{project.description}</p>
          </div>
          <div className="vx-cover-art">
            {panel([project.hero ?? project.image], 0, "is-hero")}
          </div>
          <dl className="vx-facts">
            {[["Client", project.client], ["Category", project.category], ["Date", project.date], ["Work", project.tags.join(", ")]].map(([k, v], i) => (
              <div key={k} className={`vx-fact is-${INKS[i]}`}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </section>

        {/* ── Overview and concept ── */}
        <Page title="The story" ink="yellow" text={[...overview, ...paras(concept?.content)]}>
          <div className="vx-grid is-strip">
            {gallery.map((_, i) => panel(gallery, i, i === 0 ? "is-wide" : ""))}
          </div>
        </Page>

        {guide && (
          <Page title={guide.title} ink="red" text={paras(guide.content)}>
            <div className="vx-grid is-two">{guide.images.map((_, i) => panel(guide.images, i, "is-tall"))}</div>
          </Page>
        )}

        {identity && (
          <Page title={identity.title} ink="mint" text={paras(identity.content)}>
            <div className="vx-grid is-stack">{identity.images.map((_, i) => panel(identity.images, i, "is-wide"))}</div>
          </Page>
        )}

        {print && (
          <Page title={print.title} ink="purple" text={paras(print.content)}>
            <div className="vx-grid is-bento">{print.images.map((_, i) => panel(print.images, i, `is-b${i}`))}</div>
          </Page>
        )}

        {editorial && (
          <Page title={editorial.title} ink="yellow" text={paras(editorial.content)}>
            <div className="vx-grid is-two">{editorial.images.map((_, i) => panel(editorial.images, i))}</div>
          </Page>
        )}

        {social && (
          <Page title={social.title} ink="red" text={paras(social.content)}>
            <div className="vx-grid is-posts">{social.images.map((_, i) => panel(social.images, i, "is-post"))}</div>
          </Page>
        )}

        {apps && (
          <Page title={apps.title} ink="mint" text={paras(apps.content)}>
            <div className="vx-grid is-apps">{apps.images.map((_, i) => panel(apps.images, i, i === 0 ? "is-poster" : "is-wide"))}</div>
          </Page>
        )}

        {end && (
          <section className="vx-end" aria-labelledby="vx-end-title">
            <h2 id="vx-end-title" className="vx-h2 is-purple">The end</h2>
            <div className="vx-end-bubble">{paras(end.content).map((p, i) => <p key={i}>{p}</p>)}</div>
          </section>
        )}

        <section className="vx-next" aria-label="Next project">
          <Link to={`/projects/${next.id}`} className="vx-next-card">
            <span className="vx-next-label">To be continued in…</span>
            <span className="vx-next-title">{next.title}</span>
            <span className="vx-next-cat">{next.category} <ArrowUpRight className="h-5 w-5" aria-hidden /></span>
            <img src={next.image} alt="" loading="lazy" />
          </Link>
        </section>
      </main>

      <HomeFooter />
      <Lightbox box={box} setBox={setBox} />
    </div>
  );
};

/** One comic page: a coloured title band, a narration box, then its panels. */
function Page({ title, ink, text, children }: { title: string; ink: (typeof INKS)[number]; text: string[]; children: ReactNode }) {
  const id = `vx-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section className="vx-page" aria-labelledby={id}>
      <h2 id={id} className={`vx-h2 is-${ink}`}>{title}</h2>
      {text.length > 0 && (
        <div className="vx-caption">
          {text.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      )}
      {children}
    </section>
  );
}

/** Points for a comic starburst polygon. */
function burstPoints(cx: number, cy: number, outer: number, inner: number, spikes: number) {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 ? inner : outer * (0.86 + 0.14 * Math.abs(Math.sin(i * 1.7)));
    const a = (Math.PI * i) / spikes - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

export default VexelsProject;
