// AuraProject.tsx
// Aura case study. The page works like the app: pick a mood and the whole page
// re-tunes to it (glow, accents, the orb hover on images), using the five moods
// and colours from the Aura prototype (src/data/auraMoods.ts).
// Text comes from src/data/projects.ts; nothing here is invented.

import { useEffect, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Play } from "lucide-react";
import { projects } from "../data/projects";
import { MOODS, MOOD_ORDER, type MoodId } from "../data/auraMoods";
import { FxImage } from "../components/project/FxImage";
import { Lightbox, type BoxState, type Shot } from "../components/project/Lightbox";
import { ProjectBar, nextProject } from "../components/project/ProjectBar";
import { HomeFooter } from "../components/home/HomeFooter";
import { PAGE_FONTS, usePageFonts } from "../lib/pageFonts";
import "./aura/aura.css";

const project = projects.find((p) => p.id === "aura-app")!;

/** Web-sized copy of an Aura image (see public/images/projects/aura/web). */
const web = (src: string) => src.replace("/aura/", "/aura/web/");
const paras = (text?: string) => (text ?? "").split("\n\n").filter(Boolean);
const nameOf = (src: string) => src.split("/").pop()!.replace(/\.[a-z]+$/i, "").replace(/[-_]+/g, " ");

export const AuraProject = () => {
  usePageFonts(PAGE_FONTS.aura);
  const [mood, setMood] = useState<MoodId>("serenity");
  const [box, setBox] = useState<BoxState>(null);
  const m = MOODS[mood];
  const next = nextProject("aura-app");

  useEffect(() => {
    document.body.classList.add("is-night");
    window.scrollTo(0, 0);
    return () => document.body.classList.remove("is-night");
  }, []);

  const shots = (list: string[]): Shot[] => list.map((s) => ({ src: web(s), alt: `Aura ${nameOf(s)}` }));
  const img = (list: string[], i: number, className = "") => (
    <FxImage
      key={list[i]}
      src={web(list[i])}
      alt={`Aura ${nameOf(list[i])}`}
      onOpen={() => setBox({ list: shots(list), i })}
      preset="orb"
      color={m.accent}
      className={`au-img ${className}`}
    />
  );

  // Arrow keys move between moods, like a radio group
  const onMoodKey = (e: KeyboardEvent) => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!k) return;
    e.preventDefault();
    const n = MOOD_ORDER[(MOOD_ORDER.indexOf(mood) + k + MOOD_ORDER.length) % MOOD_ORDER.length];
    setMood(n);
    document.getElementById(`au-mood-${n}`)?.focus();
  };

  const vars = {
    "--m": m.accent,
    "--m-glow": m.glow1,
    "--m-blob1": m.blob1,
    "--m-blob2": m.blob2,
    "--m-orb": `radial-gradient(circle at 35% 30%, ${m.orb.join(", ")})`,
  } as CSSProperties;

  const gallery = project.gallery ?? [];
  const sections = project.sections ?? [];
  const proto = sections.find((s) => s.title === "Live Prototype");
  const body = sections.filter((s) => s !== proto);

  return (
    <div className="au" style={vars}>
      <a href="#au-main" className="nt-skip">Skip to content</a>
      <ProjectBar id="aura-app" title={<span className="au-bar-title">AURA</span>} />
      <div className="au-sky" aria-hidden />

      <main id="au-main">
        {/* ── Hero: tune the page ── */}
        <section className="au-hero" aria-labelledby="au-title">
          <div className="au-hero-type">
            <img className="au-mark" src="/images/projects/aura/logo-mark.webp" alt="" width={56} height={56} />
            <h1 id="au-title" className="au-title">Aura</h1>
            <p className="au-lede">{project.description}</p>
            <dl className="au-facts">
              {[["Client", project.client], ["Date", project.date], ["Category", project.category], ["Work", project.tags.join(", ")]].map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>

          <div className="au-tuner">
            <div className="au-orb-wrap" aria-hidden>
              <span className="au-ring" />
              <span className="au-ring is-2" />
              <span key={mood} className="au-orb" />
            </div>
            <p className="au-now" aria-live="polite">
              <b>{m.label}</b> <span>{m.desc.replace(/\s*·\s*/g, ", ")}</span>
            </p>
            <div className="au-moods" role="radiogroup" aria-label="Tune this page to a mood" onKeyDown={onMoodKey}>
              {MOOD_ORDER.map((id) => (
                <button
                  key={id}
                  id={`au-mood-${id}`}
                  type="button"
                  role="radio"
                  aria-checked={id === mood}
                  tabIndex={id === mood ? 0 : -1}
                  className="au-mood"
                  style={{ "--c": MOODS[id].accent } as CSSProperties}
                  onClick={() => setMood(id)}
                >
                  <span className="au-dot" aria-hidden />
                  {MOODS[id].label}
                </button>
              ))}
            </div>
            <p className="au-hint">Pick a mood. The page tunes itself to it, the way Aura does.</p>
          </div>
        </section>

        {/* ── Overview ── */}
        <section className="au-wrap au-overview" aria-labelledby="au-ov">
          <h2 id="au-ov" className="au-h2">Overview</h2>
          <div className="au-text">{paras(project.fullDescription).map((p, i) => <p key={i} className={i === 0 ? "au-pull" : ""}>{p}</p>)}</div>
        </section>
        <div className="au-wrap au-gallery">{gallery.map((_, i) => img(gallery, i, `is-g${i}`))}</div>

        {/* ── Sections ── */}
        {body.map((s, n) => {
          const flow = s.content.match(/^(.+→.+)\.?$/m)?.[1];
          const text = paras(s.content).filter((p) => !p.includes("→"));
          const steps = flow?.split(/\s*→\s*/).map((x) => x.replace(/\.$/, ""));
          return (
            <section key={s.title} className={`au-wrap au-sec ${n % 2 ? "is-flip" : ""}`} aria-labelledby={`au-s${n}`}>
              <div className="au-sec-text">
                <h2 id={`au-s${n}`} className="au-h2">{s.title}</h2>
                <div className="au-text">{text.map((p, i) => <p key={i}>{p}</p>)}</div>
                {steps && (
                  <ol className="au-flow" aria-label="How mood drives the experience">
                    {steps.map((x) => <li key={x}>{x}</li>)}
                  </ol>
                )}
              </div>
              {s.images.length > 0 && <div className="au-sec-art">{s.images.map((_, i) => img(s.images, i))}</div>}
            </section>
          );
        })}

        {/* ── Live prototype ── */}
        {proto && (
          <section className="au-wrap au-proto" aria-labelledby="au-proto">
            <div className="au-proto-text">
              <h2 id="au-proto" className="au-h2">{proto.title}</h2>
              <div className="au-text">{paras(proto.content).map((p, i) => <p key={i}>{p}</p>)}</div>
              <Link to="/aura" className="au-btn"><Play className="h-5 w-5" aria-hidden /> Open the live prototype</Link>
            </div>
            <div className="au-proto-art">{proto.images.map((_, i) => img(proto.images, i))}</div>
          </section>
        )}

        {project.hero && <div className="au-wrap au-closer">{img([project.hero], 0, "is-wide")}</div>}

        <section className="au-wrap au-next" aria-label="Next project">
          <Link to={`/projects/${next.id}`} className="au-next-card">
            <span className="au-next-label">Next project</span>
            <span className="au-next-title">{next.title}</span>
            <span className="au-next-cat">{next.category} <ArrowUpRight className="h-5 w-5" aria-hidden /></span>
            <img src={next.image} alt="" loading="lazy" />
          </Link>
        </section>
      </main>

      <HomeFooter />
      <Lightbox box={box} setBox={setBox} />
    </div>
  );
};

export default AuraProject;
