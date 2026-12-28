// PixelEraProject.tsx
// Pixel Era poster series, shown on an old CRT: every poster is a channel and
// changing channel glitches the signal (cyan and magenta split, scan lines).
// The written sections sit in old-OS dialog windows; the full set hangs on a
// wall where each poster pixelates on hover, like its homepage card.
// Text comes from src/data/pixelEra.ts; nothing here is invented.

import { useEffect, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { caseStudy as cs } from "../data/pixelEra";
import { FxImage } from "../components/project/FxImage";
import { Lightbox, type BoxState } from "../components/project/Lightbox";
import { ProjectBar, nextProject } from "../components/project/ProjectBar";
import { HomeFooter } from "../components/home/HomeFooter";
import { PAGE_FONTS, usePageFonts } from "../lib/pageFonts";
import "./pixel-era/pixel-era.css";

const CYAN = "#5ad1f0";
const HERO = "/images/projects/pixel/phero.webp";
const paras = (t: string) => t.split("\n\n").filter(Boolean);
const two = (n: number) => String(n).padStart(2, "0");

export const PixelEraProject = () => {
  usePageFonts(PAGE_FONTS.pixelEra);
  const [ch, setCh] = useState(0);
  const [box, setBox] = useState<BoxState>(null);
  const next = nextProject("pixel-era");
  const posters = cs.posters;
  const shots = posters.map((p) => ({ src: p.src, alt: `Pixel Era poster: ${p.name}` }));

  useEffect(() => {
    document.body.classList.add("is-night");
    window.scrollTo(0, 0);
    posters.forEach((p) => { const i = new Image(); i.src = p.src; });
    return () => document.body.classList.remove("is-night");
  }, [posters]);

  const tune = (k: number) => setCh((c) => (c + k + posters.length) % posters.length);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); tune(1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); tune(-1); }
  };
  const cur = posters[ch];

  // Spread the poster wall between the written sections, three at a time
  const rows = [posters.slice(0, 3), posters.slice(3, 6), posters.slice(6, 9)];

  return (
    <div className="pe">
      <a href="#pe-main" className="nt-skip">Skip to content</a>
      <ProjectBar id="pixel-era" title={<span className="pe-bar-title">PIXEL ERA</span>} />

      <main id="pe-main">
        {/* ── Hero: the TV ── */}
        <section className="pe-hero" aria-labelledby="pe-title">
          <div className="pe-hero-type">
            <h1 id="pe-title" className="pe-title" data-text="Pixel Era">Pixel Era</h1>
            <p className="pe-sub">{cs.subtitle}</p>
            <p className="pe-tag">{cs.tagline}</p>
            <dl className="pe-facts">
              {[["Type", cs.category], ["Client", cs.client], ["Year", cs.date]].map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>

          <div className="pe-tv-wrap">
            <div className="pe-tv" role="group" aria-roledescription="poster viewer" aria-label="Pixel Era posters on a TV" tabIndex={0} onKeyDown={onKey}>
              <div className="pe-screen">
                <button type="button" className="pe-screen-btn" onClick={() => setBox({ list: shots, i: ch })} aria-label={`Open ${cur.name} full size`}>
                  <span key={ch} className="pe-signal">
                    <img src={cur.src} alt="" />
                    <img src={cur.src} alt="" className="pe-ghost is-c" aria-hidden />
                    <img src={cur.src} alt="" className="pe-ghost is-m" aria-hidden />
                  </span>
                </button>
                <span className="pe-scan" aria-hidden />
              </div>
              <div className="pe-tv-panel">
                <p className="pe-now" aria-live="polite"><span className="pe-osd" aria-hidden>CH {two(ch + 1)}</span><span className="sr-only">Channel {ch + 1} of {posters.length}: </span>{cur.name}</p>
                <div className="pe-knobs">
                  <button type="button" className="pe-knob" onClick={() => tune(-1)} aria-label="Previous poster"><ChevronLeft className="h-5 w-5" aria-hidden /></button>
                  <button type="button" className="pe-knob" onClick={() => tune(1)} aria-label="Next poster"><ChevronRight className="h-5 w-5" aria-hidden /></button>
                </div>
              </div>
            </div>
            <ol className="pe-guide" aria-label="Channels">
              {posters.map((p, i) => (
                <li key={p.src}>
                  <button type="button" aria-current={i === ch ? "true" : undefined} onClick={() => setCh(i)}>
                    <span aria-hidden>{two(i + 1)}</span> {p.name}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Overview ── */}
        <Win title="readme.txt" heading="Overview">
          {paras(cs.overview).map((p, i) => <p key={i}>{p}</p>)}
          <ul className="pe-tags" aria-label="Tags">{cs.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        </Win>

        {/* ── Sections, with the poster wall in between ── */}
        {cs.sections.map((s, n) => (
          <div key={s.title}>
            <Win title={`${s.title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")}.txt`} heading={s.title} flip={n % 2 === 1}>
              {paras(s.content).map((p, i) => {
                // "Key Pieces" paragraphs start with the poster name and a dash
                const m = p.match(/^(.+?) — (.+)$/s);
                return m && s.title === "Key Pieces" ? <p key={i}><b>{m[1]}</b> {m[2]}</p> : <p key={i}>{p}</p>;
              })}
            </Win>
            {rows[n] && rows[n].length > 0 && (
              <div className="pe-wall">
                {rows[n].map((p) => {
                  const i = posters.indexOf(p);
                  return (
                    <figure key={p.src} className="pe-poster">
                      <FxImage src={p.src} alt={`Pixel Era poster: ${p.name}`} onOpen={() => setBox({ list: shots, i })} preset="pixels" color={CYAN} className="pe-img" />
                      <figcaption><span aria-hidden>{two(i + 1)}</span> {p.name}</figcaption>
                    </figure>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        <div className="pe-closer">
          <FxImage src={HERO} alt="The Pixel Era series displayed together" onOpen={() => setBox({ list: [{ src: HERO, alt: "The Pixel Era series displayed together" }], i: 0 })} preset="pixels" color={CYAN} className="pe-img is-wide" />
        </div>

        <section className="pe-next" aria-label="Next project">
          <Link to={`/projects/${next.id}`} className="pe-next-card">
            <span className="pe-next-label">Next project</span>
            <span className="pe-next-title">{next.title}</span>
            <span className="pe-next-cat">{next.category} <ArrowUpRight className="h-5 w-5" aria-hidden /></span>
            <img src={next.image} alt="" loading="lazy" />
          </Link>
        </section>
      </main>

      <HomeFooter />
      <Lightbox box={box} setBox={setBox} />
    </div>
  );
};

/** An old-OS dialog window holding one written section. */
function Win({ title, heading, flip, children }: { title: string; heading: string; flip?: boolean; children: ReactNode }) {
  const id = `pe-${heading.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section className={`pe-win ${flip ? "is-flip" : ""}`} aria-labelledby={id}>
      <div className="pe-win-bar" aria-hidden>
        <span>{title}</span>
        <span className="pe-win-btns"><i /><i /><i /></span>
      </div>
      <div className="pe-win-body">
        <h2 id={id} className="pe-h2">{heading}</h2>
        {children}
      </div>
    </section>
  );
}

export default PixelEraProject;
