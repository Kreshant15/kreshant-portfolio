// AntaryatraProject.tsx
// Antaryatra poster series: saffron, gold and temple-wall ochre in the dark.
// - The hero is a wheel of the nine concepts in Devanagari; turn it to bring a
//   poster to the centre
// - Images sit in temple-arch frames and give off embers on hover, like the
//   Antaryatra card on the homepage
// Text comes from src/data/antaryatra.ts; nothing here is invented.

import { useEffect, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { caseStudy as cs } from "../data/antaryatra";
import { FxImage } from "../components/project/FxImage";
import { Lightbox, type BoxState, type Shot } from "../components/project/Lightbox";
import { ProjectBar, nextProject } from "../components/project/ProjectBar";
import { HomeFooter } from "../components/home/HomeFooter";
import { PAGE_FONTS, usePageFonts } from "../lib/pageFonts";
import "./antaryatra/antaryatra.css";

const EMBER = "#ff8f6b";
const HERO = "/images/projects/antaryatra/ahero.webp";
const paras = (t: string) => t.split("\n\n").filter(Boolean);

export const AntaryatraProject = () => {
  usePageFonts(PAGE_FONTS.antaryatra);
  const [sel, setSel] = useState(0);
  const [turn, setTurn] = useState(0);
  const [box, setBox] = useState<BoxState>(null);
  const next = nextProject("antaryatra");
  const posters = cs.posters;
  const step = 360 / posters.length;
  const byName = (src: string) => posters.find((p) => p.src === src);
  const shot = (src: string): Shot => ({ src, alt: `Antaryatra poster: ${byName(src)?.name ?? "poster"}` });
  const all = posters.map((p) => shot(p.src));

  useEffect(() => {
    document.body.classList.add("is-night");
    window.scrollTo(0, 0);
    posters.forEach((p) => { const i = new Image(); i.src = p.src; });
    return () => document.body.classList.remove("is-night");
  }, [posters]);

  const choose = (i: number, focus = false) => {
    // Turn the shortest way round
    let d = (((i - sel) % posters.length) + posters.length) % posters.length;
    if (d > posters.length / 2) d -= posters.length;
    setTurn((t) => t - d * step);
    setSel(i);
    if (focus) document.getElementById(`at-c-${i}`)?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!k) return;
    e.preventDefault();
    choose((sel + k + posters.length) % posters.length, true);
  };
  const cur = posters[sel];
  const [lead, ...overview] = paras(cs.overview);

  return (
    <div className="at">
      <a href="#at-main" className="nt-skip">Skip to content</a>
      <ProjectBar id="antaryatra" title={<span className="at-bar-title" lang="sa">अन्तर्यात्रा</span>} />

      <main id="at-main">
        {/* ── Hero: the wheel ── */}
        <section className="at-hero" aria-labelledby="at-title">
          <div className="at-hero-type">
            <p className="at-deva" lang="sa" aria-hidden>{cs.devanagari}</p>
            <h1 id="at-title" className="at-title">{cs.title}</h1>
            <p className="at-sub">{cs.subtitle}</p>
            <p className="at-lead">{lead}</p>
            <dl className="at-facts">
              {[["Type", cs.category], ["Client", cs.client], ["Year", cs.date]].map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>

          <div className="at-wheel" style={{ "--turn": `${turn}deg` } as CSSProperties}>
            <div className="at-ring" aria-hidden><span /><span /><span /></div>
            <div className="at-names" role="radiogroup" aria-label="Choose a concept" onKeyDown={onKey}>
              {posters.map((p, i) => (
                <button
                  key={p.src}
                  id={`at-c-${i}`}
                  type="button"
                  role="radio"
                  aria-checked={i === sel}
                  aria-label={p.name}
                  tabIndex={i === sel ? 0 : -1}
                  className="at-name"
                  style={{ "--a": `${i * step}deg` } as CSSProperties}
                  onClick={() => choose(i)}
                >
                  <span lang="sa">{p.devanagari}</span>
                </button>
              ))}
            </div>
            <div className="at-centre">
              <FxImage key={cur.src} src={cur.src} alt={`Antaryatra poster: ${cur.name}`} onOpen={() => setBox({ list: all, i: sel })} preset="embers" color={EMBER} className="at-img is-centre" />
              <p className="at-cur" aria-live="polite"><span lang="sa" aria-hidden>{cur.devanagari}</span> {cur.name}</p>
            </div>
          </div>
        </section>

        {/* ── Overview ── */}
        <section className="at-wrap at-overview" aria-labelledby="at-ov">
          <h2 id="at-ov" className="at-h2">Overview</h2>
          <div className="at-text">{overview.map((p, i) => <p key={i} className={i === overview.length - 1 ? "at-pull" : ""}>{p}</p>)}</div>
          <ul className="at-tags" aria-label="Tags">{cs.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>

        {/* ── Sections ── */}
        {cs.sections.map((s, n) => (
          <section key={s.title} className={`at-wrap at-sec ${n % 2 ? "is-flip" : ""} ${s.images.length ? "" : "is-text"}`} aria-labelledby={`at-s${n}`}>
            <div className="at-sec-text">
              <h2 id={`at-s${n}`} className="at-h2">{s.title}</h2>
              <div className="at-text">
                {paras(s.content).map((p, i) => {
                  const m = s.title === "Key Pieces" ? p.match(/^(.+?) — (.+)$/s) : null;
                  return m ? <p key={i}><b>{m[1]}</b> {m[2]}</p> : <p key={i}>{p}</p>;
                })}
              </div>
            </div>
            {s.images.length > 0 && (
              <div className={`at-arches is-${s.images.length}`}>
                {s.images.map((src, i) => (
                  <figure key={src} className="at-arch">
                    <FxImage src={src} alt={shot(src).alt} onOpen={() => setBox({ list: s.images.map(shot), i })} preset="embers" color={EMBER} className="at-img" />
                    <figcaption><span lang="sa" aria-hidden>{byName(src)?.devanagari}</span> {byName(src)?.name}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>
        ))}

        <div className="at-wrap at-closer">
          <FxImage src={HERO} alt="The Antaryatra series laid out in a circle" onOpen={() => setBox({ list: [{ src: HERO, alt: "The Antaryatra series laid out in a circle" }], i: 0 })} preset="embers" color={EMBER} className="at-img is-wide" />
        </div>

        <section className="at-wrap at-next" aria-label="Next project">
          <Link to={`/projects/${next.id}`} className="at-next-card">
            <span className="at-next-label">Back to the start</span>
            <span className="at-next-title">{next.title}</span>
            <span className="at-next-cat">{next.category} <ArrowUpRight className="h-5 w-5" aria-hidden /></span>
            <img src={next.image} alt="" loading="lazy" />
          </Link>
        </section>
      </main>

      <HomeFooter />
      <Lightbox box={box} setBox={setBox} />
    </div>
  );
};

export default AntaryatraProject;
