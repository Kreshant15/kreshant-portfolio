// ProjectBar.tsx
// Top bar for project pages: back to the work on the homepage, the project
// name, and the next project (in homepage order). Colours come from CSS
// variables set by each page (--pb-bg, --pb-ink, --pb-accent, --pb-on-accent).

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projectCards } from "../../data/projectCards";

export const nextProject = (id: string) => {
  const i = projectCards.findIndex((c) => c.id === id);
  return projectCards[(i + 1) % projectCards.length];
};

export function ProjectBar({ id, title, back }: { id: string; title: ReactNode; back?: { to: string; label: string } }) {
  const next = nextProject(id);
  return (
    <header className="pb-bar">
      <Link to={back?.to ?? "/#work"} className="pb-back"><ArrowLeft className="h-4 w-4" aria-hidden /> {back?.label ?? "All work"}</Link>
      <span className="pb-title" aria-hidden>{title}</span>
      <Link to={`/projects/${next.id}`} className="pb-next">Next: {next.title} <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
    </header>
  );
}

export default ProjectBar;
