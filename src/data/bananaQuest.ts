// bananaQuest.ts
// Banana Quest case study content (moved unchanged from BananaQuestProject.tsx).

export const caseStudy = {
  title: "Banana Quest",
  subtitle: "ABC Fun — A Learning Game for Little Explorers",
  tagline: "Find the letter. Win the banana. Save the jungle.",
  category: "UI Design · Game Design",
  date: "August 2024",
  client: "Academic Project",
  tags: ["UI Design", "Game Design", "Figma", "Kids App", "Education", "Interaction Design"],

  overview: `Banana Quest: ABC Fun is a children's educational game concept designed for young learners ages 3–6. The goal: make learning the alphabet feel like an adventure.

The game follows a lovable monkey mascot through a lush jungle world where letters are the key to progress. Each round presents a challenge — find the matching letter — and rewards success with celebration, animations, and banana-collecting mayhem.

The project was designed entirely in Figma, including a working interactive prototype with real navigation, question flows, success states, and error handling.`,

  sections: [
    {
      title: "The Design Challenge",
      content: `Educational games for young children face a specific tension: they need to be simple enough for a 3-year-old to navigate, but engaging enough to hold attention beyond the first five minutes.

Most educational apps err too far toward "educational" — clean, clinical, forgettable. Banana Quest went the other way. The learning is real, but it's wrapped in a world that feels genuinely fun to be in.

The monkey mascot, the jungle environment, the wood-panel UI, the "YAY!" and "UH OH!" feedback moments — all of it exists to make the act of finding the right letter feel like an actual event worth celebrating.`,
      images: [
        "/images/projects/bquest/Home-Screen.webp",
        "/images/projects/bquest/Question-1.webp",
      ],
    },
    {
      title: "Visual Design System",
      content: `The visual language draws from classic cartoon aesthetics — thick black outlines, saturated fills, wood-panel textures that feel tangible and inviting.

Color is used as an emotional signal system. The jungle greens create a sense of adventure and exploration. Banana yellow serves as the primary accent — reward, attention, delight. Wood browns ground the UI in something warm and tactile. Sky blue appears in success moments, suggesting open space and freedom.

Typography is bold, rounded, and warm — the "Banana Quest ABC Fun" logotype sits in the center of the home screen with the authority of a children's book cover. All instructional text is large, high-contrast, and child-readable.

The monkey mascot appears on every screen — celebrating on the finish screen, looking sad-but-encouraging on error screens, cheering on question screens. He's the emotional anchor of the entire experience.`,
      images: [
        "/images/projects/bquest/Finish-Screen.webp",
        "/images/projects/bquest/Congratulations-screen.webp",
      ],
    },
    {
      title: "Game Flow & Interactions",
      content: `The game loop is deliberately tight: Home → Question → Success/Error → Next Question → Finish → Home.

Each question screen presents three letter choices at large, tappable scale. The challenge text at the top ("Find The Letter — A") is clear and consistent. No visual noise around the choices — just the letters, the monkey, and the jungle backdrop.

Error states are handled warmly: "UH OH! Don't worry! Let's try again." with a RETRY button. No penalty, no discouragement — just an invitation to try once more. The monkey's expression softens to match.

Success states escalate in energy: "AMAZING! YOU DID IT LIL CHAMP" with a YAY button. The language is enthusiastic without being patronizing.

The final CONGRATULATIONS screen is the big payoff — the monkey waves, confetti implied by the composition, and a HOME button closes the loop.`,
      images: [
        "/images/projects/bquest/Question-2.webp",
        "/images/projects/bquest/Error-1.webp",
        "/images/projects/bquest/Question-3.webp",
      ],
    },
    {
      title: "Prototype",
      content: `The Figma prototype implements the full game loop with real interactions — tapping letters triggers responses, retry buttons return to the question, the home button resets the experience.

Every state is connected: the prototype can be walked through as a real product demo, which was a deliberate decision. Static screens are easy. A working prototype demonstrates that the interaction logic holds up, that the experience flows correctly, that a child could actually use it.

The prototype also served as a UX validation tool — tracing through it revealed small friction points (question text placement, button sizing) that were fixed before the final frames were locked.`,
      images: [
        "/images/projects/bquest/Error-2.webp",
        "/images/projects/bquest/Error-3.webp",
      ],
    },
    {
      title: "Reflection",
      content: `Banana Quest was a lesson in designing for an audience that gives you almost no margin for error. Children have zero patience for confusing interfaces and perfect instincts for what feels genuinely fun versus what is designed to seem fun.

The constraints were generative: limited vocabulary, maximum simplicity, complete emotional clarity. Every design decision had to pass the test of "would a 4-year-old immediately understand this?"

The project also proved the value of a complete prototype. Presenting a working game feels fundamentally different from presenting static screens — it shifts the conversation from "what it looks like" to "how it works," which is where good design actually lives.`,
      images: [],
    },
  ],

  screens: [
    { src: "/images/projects/bquest/Home-Screen.webp", label: "Home Screen" },
    { src: "/images/projects/bquest/Question-1.webp", label: "Question — A" },
    { src: "/images/projects/bquest/Question-2.webp", label: "Question — B" },
    { src: "/images/projects/bquest/Question-3.webp", label: "Question — C" },
    { src: "/images/projects/bquest/Error-1.webp", label: "Error State" },
    { src: "/images/projects/bquest/Error-2.webp", label: "Error State 2" },
    { src: "/images/projects/bquest/Error-3.webp", label: "Error State 3" },
    { src: "/images/projects/bquest/Finish-Screen.webp", label: "Round Complete" },
    { src: "/images/projects/bquest/Congratulations-screen.webp", label: "Congratulations" },
  ],
};
