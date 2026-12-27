// SelectedWork.tsx
// The six projects on the homepage. The first two are large, with their
// description; the rest sit in a row below. Each has its own accent colour
// and hover effect.

import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { projectCards } from "../../data/projectCards";
import { projects } from "../../data/projects";
import { SectionHeading } from "./SectionHeading";
import { ProjectCard, type CardInfo } from "./ProjectCard";
import type { Preset } from "./cardEffects";

const details = new Map(projects.map((p) => [p.id, p]));

// Accent colours are taken from each project's own visuals.
const STYLE: Record<string, { accent: string; preset: Preset }> = {
  driphive: { accent: "#a6f06a", preset: "drips" },
  vexel: { accent: "#ff7ab6", preset: "burst" },
  "aura-app": { accent: "#a98bff", preset: "orb" },
  "banana-quest": { accent: "#ffc94d", preset: "bounce" },
  "pixel-era": { accent: "#5ad1f0", preset: "pixels" },
  antaryatra: { accent: "#ff8f6b", preset: "embers" },
};

export const cards: CardInfo[] = projectCards.map((c) => {
  const d = details.get(c.id);
  const s = STYLE[c.id] ?? { accent: "#f4c25a", preset: "embers" as Preset };
  return {
    id: c.id,
    title: c.title,
    category: c.category,
    image: c.image,
    accent: s.accent,
    preset: s.preset,
    description: d?.description,
    meta: d ? `${d.client}, ${d.date}` : undefined,
  };
});

export const SelectedWork = () => {
  const [first, second, ...rest] = cards;
  const featured = [first, second].filter(Boolean);

  return (
    <section id="work" aria-labelledby="work-title" className="nt-section nt-work">
      <div className="nt-wrap">
        <div className="nt-section-top">
          <div>
            <SectionHeading id="work-title">Selected work</SectionHeading>
            <p className="nt-lead">
              Brand identities, interfaces and poster series. Hover a cover to bring out its colours.
            </p>
          </div>
          <Link to="/projects" className="nt-textlink">
            All projects <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <ul className="nt-featured">
          {featured.map((card) => (
            <li key={card.id}><ProjectCard card={card} large /></li>
          ))}
        </ul>
        <ul className="nt-grid">
          {rest.map((card) => (
            <li key={card.id}><ProjectCard card={card} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default SelectedWork;
