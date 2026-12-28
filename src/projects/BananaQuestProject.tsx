// BananaQuestProject.tsx
// Banana Quest case study, set in the game's own jungle: leafy greens, wood
// sign panels and banana yellow, in Fredoka.
// - The hero is the game itself, playable with the real screens
// - Images pop pixel bananas on hover, like the Banana Quest card on the homepage
// Text comes from src/data/bananaQuest.ts; nothing here is invented.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Play } from "lucide-react";
import { caseStudy as cs } from "../data/bananaQuest";
import { BananaGame } from "./banana-quest/BananaGame";
import { FxImage } from "../components/project/FxImage";
import { Lightbox, type BoxState, type Shot } from "../components/project/Lightbox";
import { ProjectBar, nextProject } from "../components/project/ProjectBar";
import { HomeFooter } from "../components/home/HomeFooter";
import { PAGE_FONTS, usePageFonts } from "../lib/pageFonts";
import "./banana-quest/banana-quest.css";

const BANANA = "#ffc94d";
const PROTOTYPE = "https://www.figma.com/proto/FHiOchiVssaJna6FBLWpIe/Kids-Learning-Project?node-id=2-2&starting-point-node-id=2%3A2&t=QbJsLcK9wTItFSy3-1";
const paras = (text: string) => text.split("\n\n").filter(Boolean);
const labelOf = (src: string) => cs.screens.find((s) => s.src === src)?.label ?? "Screen";

export const BananaQuestProject = () => {
  usePageFonts(PAGE_FONTS.bananaQuest);
  const [box, setBox] = useState<BoxState>(null);
  const next = nextProject("banana-quest");

  useEffect(() => {
    document.body.classList.add("is-night");
    window.scrollTo(0, 0);
    return () => document.body.classList.remove("is-night");
  }, []);

  const shots = (list: string[]): Shot[] => list.map((s) => ({ src: s, alt: `Banana Quest ${labelOf(s)}` }));
  const [subName, subLine] = cs.subtitle.split(/\s+—\s+/);

  return (
    <div className="bq">
      <a href="#bq-main" className="nt-skip">Skip to content</a>
      <ProjectBar id="banana-quest" title={<span className="bq-bar-title">Banana Quest</span>} />

      <main id="bq-main">
        {/* ── Hero: the game, playable ── */}
        <section className="bq-hero" aria-labelledby="bq-title">
          <div className="bq-hero-type">
            <p className="bq-kicker">{subName}</p>
            <h1 id="bq-title" className="bq-title">{cs.title}</h1>
            <p className="bq-sub">{subLine}</p>
            <p className="bq-sign">{cs.tagline}</p>
            <dl className="bq-facts">
              {[["Client", cs.client], ["Date", cs.date], ["Category", cs.category.replace(/\s*·\s*/g, ", ")]].map(([k, v]) => (
                <div key={k} className="bq-fact"><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="bq-hero-game">
            <h2 className="bq-play-label">Play it right here</h2>
            <BananaGame color={BANANA} />
          </div>
        </section>

        {/* ── Overview ── */}
        <section className="bq-block" aria-labelledby="bq-overview">
          <div className="bq-board">
            <h2 id="bq-overview" className="bq-h2">Overview</h2>
            {paras(cs.overview).map((p, i) => <p key={i} className={i === 0 ? "bq-lead" : ""}>{p}</p>)}
            <ul className="bq-tags" aria-label="Tags">{cs.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </section>

        {/* ── Sections ── */}
        {cs.sections.map((s, n) => (
          <section key={s.title} className={`bq-block ${n % 2 ? "is-flip" : ""}`} aria-labelledby={`bq-s${n}`}>
            <div className="bq-board">
              <h2 id={`bq-s${n}`} className="bq-h2">{s.title}</h2>
              {paras(s.content).map((p, i) => <p key={i}>{p}</p>)}
              {s.title === "Prototype" && (
                <a className="bq-btn" href={PROTOTYPE} target="_blank" rel="noopener noreferrer">
                  <Play className="h-5 w-5" aria-hidden /> Open the Figma prototype <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
            {s.images.length > 0 && (
              <div className={`bq-shots is-${s.images.length}`}>
                {s.images.map((src, i) => (
                  <figure key={src} className="bq-shot">
                    <FxImage src={src} alt={`Banana Quest ${labelOf(src)}`} onOpen={() => setBox({ list: shots(s.images), i })} preset="bounce" color={BANANA} className="bq-img" />
                    <figcaption>{labelOf(src)}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>
        ))}

        <section className="bq-next" aria-label="Next project">
          <Link to={`/projects/${next.id}`} className="bq-next-card">
            <span className="bq-next-label">Next level</span>
            <span className="bq-next-title">{next.title}</span>
            <span className="bq-next-cat">{next.category} <ArrowUpRight className="h-5 w-5" aria-hidden /></span>
            <img src={next.image} alt="" loading="lazy" />
          </Link>
        </section>
      </main>

      <HomeFooter />
      <Lightbox box={box} setBox={setBox} />
    </div>
  );
};

export default BananaQuestProject;
