// posters.ts
// Kreshant's newer poster series, as posted on Instagram (@kreshrts).
// Titles are the file names he gave them; series names are his folder names.
// Each poster has a web copy (src) and a small copy for browsing (thumb).

export const INSTAGRAM = "https://instagram.com/kreshrts";

export type Poster = { title: string; src: string; thumb: string };
export type PosterSeries = { id: string; name: string; accent: string; posters: Poster[] };

const make = (folder: string, items: [string, string][]): Poster[] =>
  items.map(([title, slug]) => ({
    title,
    src: `/images/posters/${folder}/${slug}.webp`,
    thumb: `/images/posters/${folder}/thumb/${slug}.webp`,
  }));

// Newest series first
export const POSTER_SERIES: PosterSeries[] = [
  {
    id: "elsewhere",
    name: "K15 Elsewhere",
    accent: "#7dff9a",
    posters: make("elsewhere", [
      ["Resurrection", "resurrection"], ["Awakening", "awakening"], ["Remnant", "remnant"],
      ["Activation", "activation"], ["Threshold", "threshold"], ["Beyond", "beyond"],
    ]),
  },
  {
    id: "archive",
    name: "Design Archive",
    accent: "#ff5a4f",
    posters: make("archive", [
      ["Analog", "analog"], ["Baddie Lisa", "baddie-lisa"], ["Lando Norris", "lando-norris"], ["kR$NA", "krsna"],
      ["David Cyber", "david-cyber"], ["Rose", "rose"], ["Shraddha Y2K", "shraddha-y2k"], ["Within Future", "within-future"],
    ]),
  },
  {
    id: "mythology",
    name: "Hindu Mythology",
    accent: "#ffb347",
    posters: make("mythology", [
      ["Shakti", "shakti"], ["Mahabali", "mahabali"], ["Radha", "radha"],
      ["Vishnu", "vishnu"], ["Ganesh", "ganesh"], ["Krishna", "krishna"],
    ]),
  },
];

export const ALL_POSTERS = POSTER_SERIES.flatMap((s) => s.posters.map((p) => ({ ...p, series: s.name })));
