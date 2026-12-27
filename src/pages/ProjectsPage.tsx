// ProjectsPage.tsx
// All projects, in the same night as the homepage: the night nav, the same
// project cards with their own hover effects, and filters by kind of work.
// Ends with ways into the posters and the sketchbook.

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { NightNav } from "../components/home/NightNav";
import { HomeFooter } from "../components/home/HomeFooter";
import { ProjectCard } from "../components/home/ProjectCard";
import { cards } from "../components/home/SelectedWork";
import { ARTWORKS, thumbOf } from "../data/sketchbook";
import { ALL_POSTERS, POSTER_SERIES } from "../data/posters";

const ALL = "All work";

export const ProjectsPage = () => {
  const kinds = useMemo(() => [ALL, ...Array.from(new Set(cards.map((c) => c.category)))], []);
  const [kind, setKind] = useState(ALL);
  const shown = kind === ALL ? cards : cards.filter((c) => c.category === kind);
  const peek = ARTWORKS.slice(0, 5);

  useEffect(() => {
    document.title = "All projects: Kreshant Kumar, graphic designer";
    document.body.classList.add("is-night");
    return () => document.body.classList.remove("is-night");
  }, []);

  return (
    <div className="night nt-projects">
      <a href="#main" className="nt-skip">Skip to content</a>
      <NightNav away />
      <main id="main" tabIndex={-1}>
        <section className="nt-section nt-pj-head" aria-labelledby="pj-title">
          <div className="nt-wrap">
            <div className="nt-heading">
              <h1 id="pj-title" className="font-serif-display">All projects</h1>
            </div>
            <p className="nt-lead">
              A comprehensive archive of my creative journey, from commercial branding to experimental digital art and UI explorations.
            </p>

            <div className="nt-pj-filters" role="group" aria-label="Show projects by kind">
              {kinds.map((k) => {
                const n = k === ALL ? cards.length : cards.filter((c) => c.category === k).length;
                return (
                  <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="nt-pj-chip">
                    {k} <span aria-hidden>{n}</span><span className="sr-only">, {n} projects</span>
                  </button>
                );
              })}
            </div>
            <p className="sr-only" aria-live="polite">{shown.length} projects shown</p>

            <h2 className="sr-only">{kind === ALL ? "All projects" : kind}</h2>
            <ul className="nt-pj-grid">
              {shown.map((card) => (
                <li key={card.id}><ProjectCard card={card} large /></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="nt-section nt-pj-sketch" aria-label="More work">
          <div className="nt-wrap">
            <Link to="/posters" className="nt-pj-sketchcard is-posters">
              <span className="nt-pj-sketchtext">
                <span id="pj-posters" className="nt-pj-sketchtitle">Posters</span>
                <span>{ALL_POSTERS.length} posters across {POSTER_SERIES.map((s) => s.name).join(", ")}, as shared on Instagram.</span>
                <span className="nt-textlink is-static">See all posters <ArrowUpRight className="h-4 w-4" aria-hidden /></span>
              </span>
              <span className="nt-pj-fan" aria-hidden>
                {POSTER_SERIES.flatMap((s) => s.posters.slice(0, 2)).slice(0, 5).map((p, i) => (
                  <img key={p.src} src={p.thumb} alt="" loading="lazy" style={{ "--i": i - 2 } as CSSProperties} />
                ))}
              </span>
            </Link>
            <Link to="/sketchbook" className="nt-pj-sketchcard">
              <span className="nt-pj-sketchtext">
                <span id="pj-sketch" className="nt-pj-sketchtitle">The sketchbook</span>
                <span>Characters, illustrations, places and studies, spread out on a desk after dark.</span>
                <span className="nt-textlink is-static">Open the sketchbook <ArrowUpRight className="h-4 w-4" aria-hidden /></span>
              </span>
              <span className="nt-pj-fan" aria-hidden>
                {peek.map((a, i) => (
                  <img key={a.id} src={thumbOf(a)} alt="" loading="lazy" style={{ "--i": i - 2 } as CSSProperties} />
                ))}
              </span>
            </Link>
          </div>
        </section>
      </main>
      <HomeFooter />
      <div className="nt-grain" aria-hidden />
    </div>
  );
};

export default ProjectsPage;
