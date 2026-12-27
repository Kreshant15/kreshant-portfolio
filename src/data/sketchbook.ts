// sketchbook.ts
// Drawings shown on the sketchbook page. `src` is the original file;
// smaller copies live in /sketchbook/thumb (browsing) and /sketchbook/large (close-up).

export interface Artwork {
  id: number;
  title: string;
  tag: string;
  year: string;
  src: string;
  accentColor: string;
  /** A short note shown with the drawing */
  caption?: string;
}

export const ARTWORKS: Artwork[] = [
  {
    id: 1,
    title: "Naruto Mood",
    tag: "character",
    year: "2022",
    src: "/sketchbook/naruto2.webp",
    accentColor: "#EF9B0F",
    caption: "late night sprint through neon streets",
  },
  {
    id: 2,
    title: "Doodles",
    tag: "study",
    year: "2022",
    src: "/sketchbook/doodles.webp",
    accentColor: "#AFB15C",
    caption: "a city that never dims",
  },
  {
    id: 3,
    title: "Deku",
    tag: "character",
    year: "2022",
    src: "/sketchbook/deku.webp",
    accentColor: "#177245",
    caption: "Deku from My Hero Academia, going plus ultra",
  },
  {
    id: 4,
    title: "Animegirl",
    tag: "character",
    year: "2017",
    src: "/sketchbook/anigirl.webp",
    accentColor: "#ff6ec7",
    caption: "Random anime girl, drawn in 2017, I was bad at drawing faces back then",
  },
  {
    id: 5,
    title: "Naruto",
    tag: "illustration",
    year: "2024",
    src: "/sketchbook/Naruto-illustration.webp",
    accentColor: "#D47C74",
    caption: "Naruto Uzumaki, drawn while listening to the Wind Rises",
  },
  {
    id: 6,
    title: "Neko Girl",
    tag: "character",
    year: "2023",
    src: "/sketchbook/nekogirl.webp",
    accentColor: "#8AFEF4",
    caption: "cat ears, city vibes",
  },
  {
    id: 7,
    title: "Spirit Bomb Goku",
    tag: "character",
    year: "2022",
    src: "/sketchbook/spiritgoku.webp",
    accentColor: "#007FFF",
    caption: "when in doubt, go super saiyan",
  },
  {
    id: 8,
    title: "Samurai",
    tag: "illustration",
    year: "2023",
    src: "/sketchbook/Japanesesamu.webp",
    accentColor: "#E13E41",
    caption: "study girl with a playlist and rain",
  },
  {
    id: 9,
    title: "One Piece Panel",
    tag: "study",
    year: "2022",
    src: "/sketchbook/onepiece.webp",
    accentColor: "#F0FFFF",
    caption: "One Piece manga panel, really had fun drawing this one",
  },
  {
    id: 10,
    title: "Master Chief",
    tag: "character",
    year: "2017",
    src: "/sketchbook/chief.webp",
    accentColor: "#7D7F47",
    caption: "Halo being one of my favorite gamees, I had to draw the chief at some point. #Spartan Never Dies",
  },
  {
    id: 11,
    title: "Yamato One Piece",
    tag: "character",
    year: "2023",
    src: "/sketchbook/yamato.webp",
    accentColor: "#5E3574",
    caption: "Yamato, drawn while watching wano arc",
  },
  {
    id: 12,
    title: "Landscape",
    tag: "environment",
    year: "2022",
    src: "/sketchbook/landscape.webp",
    accentColor: "#F7282D",
    caption: "My first landscape illustration, made in illustrator with a mouse, I was new to graphic design",
  },
  {
    id: 13,
    title: "Skeleton Alienscape",
    tag: "character",
    year: "2023",
    src: "/sketchbook/astroskele.webp",
    accentColor: "#F31A81",
    caption: "Skeleton Landscape, taditionally drawn digitally colored",
  },
  {
    id: 14,
    title: "Sakura",
    tag: "character",
    year: "2022",
    src: "/sketchbook/sakura.webp",
    accentColor: "#CE7D8C",
    caption: "Sakura from Naruto, drawn late night while listening to J-Pop",
  },
  {
    id: 15,
    title: "Elle",
    tag: "character",
    year: "2026",
    src: "/sketchbook/Elle.webp",
    accentColor: "#72686F",
    caption: "custom character, oc drawing and design",
  },
  {
    id: 16,
    title: "Boa Hancock",
    tag: "character",
    year: "2026",
    src: "/sketchbook/boa.webp",
    accentColor: "#404047",
    caption: "Boa Hancock from One Piece, drawn while time skipping",
  },
  {
    id: 17,
    title: "Eye",
    tag: "study",
    year: "2025",
    src: "/sketchbook/eye.jpg",
    accentColor: "#7F8078",
    caption: "eye study",
  },
  {
    id: 18,
    title: "Indian Boa Hancock",
    tag: "character",
    year: "2026",
    src: "/sketchbook/Indian-boa.webp",
    accentColor: "#AF6283",
    caption: "Indian version of Boa Hancock",
  },
  {
    id: 19,
    title: "Cyber girl",
    tag: "character",
    year: "2025",
    src: "/sketchbook/project.webp",
    accentColor: "#ff6ec7",
    caption: "Custom character drawing, colored in Illustrator and Photoshop",
  },
  {
    id: 20,
    title: "Deku",
    tag: "character",
    year: "2022",
    src: "/sketchbook/deku-reference.webp",
    accentColor: "#ff6ec7",
    caption: "Deku from MHA, Drawing turned to hyper realistic image using AI",
  },
];

const base = (src: string) => src.split("/").pop()!.replace(/\.[a-z]+$/i, "");
export const thumbOf = (a: Artwork) => `/sketchbook/thumb/${base(a.src)}.webp`;
export const largeOf = (a: Artwork) => `/sketchbook/large/${base(a.src)}.webp`;
