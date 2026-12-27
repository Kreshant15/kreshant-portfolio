// About.tsx
// A short introduction with a taped polaroid of the real Kreshant,
// a few facts, and the tools he works with.

import { motion } from "motion/react";
import { SectionHeading } from "./home/SectionHeading";
import { Scenery } from "./home/Scenery";

const facts = [
  { term: "Based in", detail: "Dharamshala, Himachal Pradesh, India" },
  { term: "Studied", detail: "Diploma in Graphic & Web Design; BA in Journalism & Mass Communication" },
  { term: "Open to", detail: "Freelance projects and design roles" },
];

// Tools listed on the previous version of the site.
const tools = [
  { short: "Ps", name: "Photoshop", color: "#8fc3ff" },
  { short: "Ai", name: "Illustrator", color: "#ffb86b" },
  { short: "Fg", name: "Figma", color: "#c9b8ff" },
  { short: "Id", name: "InDesign", color: "#ff9fb8" },
  { short: "Cv", name: "Canva", color: "#8fe6e0" },
  { short: "Ae", name: "After Effects", color: "#d9b8ff" },
  { short: "Dr", name: "DaVinci Resolve", color: "#9fb8ff" },
  { short: "Cd", name: "CorelDRAW", color: "#9fe6b8" },
  { short: "</>", name: "HTML / CSS", color: "#f4c25a" },
];

export const About = () => (
  <section id="about" aria-labelledby="about-title" className="nt-section nt-about-sec">
    <Scenery kind="flags" className="nt-flags" />
    <div className="nt-wrap nt-about">
      <motion.figure
        className="nt-polaroid"
        initial={{ opacity: 0, rotate: -8, y: 20 }}
        whileInView={{ opacity: 1, rotate: -4, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <img
          src="/images/me/kresh.webp"
          alt="Kreshant Kumar"
          width={430}
          height={440}
          loading="lazy"
        />
        <figcaption className="font-hand">That's me.</figcaption>
      </motion.figure>

      <div>
        <SectionHeading id="about-title">A bit about me</SectionHeading>
        <p className="nt-lead">
          I'm a graphic designer who sees design as more than visuals: it's a way to explore
          ideas, emotions and meaning. My work blends digital culture, philosophy and
          experimental aesthetics. Whether it's a streetwear brand or a conceptual poster
          series, I want the work to say something, not only look good.
        </p>

        <dl className="nt-facts">
          {facts.map((f) => (
            <div key={f.term}>
              <dt className="font-pixel">{f.term}</dt>
              <dd>{f.detail}</dd>
            </div>
          ))}
        </dl>

        <h3 id="skills" className="nt-h3">Tools I use</h3>
        <ul className="nt-tools" aria-labelledby="skills">
          {tools.map((t) => (
            <li key={t.name}>
              <span className="nt-tool-tile font-pixel" style={{ background: t.color }} aria-hidden>
                {t.short}
              </span>
              {t.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default About;
