import { site } from "./site";

export const stageMetaByKey = {
  getStarted: {
    color: "stage-1",
    label: "Get Started",
    hero: site.heroImages.getStarted,
    eventPhoto: {
      src: "/photos/academy-get-started.png",
      thumbnail: "/photos/academy-event-1.webp",
      fullFrame: true,
      alt: "Space Academy workshop introducing career guidance",
    },
  },
  potential: {
    color: "stage-2",
    label: "Potential",
    hero: site.heroImages.potential,
    eventPhoto: {
      src: "/photos/academy-event-2.webp",
      alt: "Students attending a career path workshop at Space Academy",
    },
  },
  practicalPhases: {
    color: "stage-3",
    label: "Practical Phases",
    hero: site.heroImages.practicalPhases,
    eventPhoto: {
      src: "/photos/academy-practical-phases.png",
      thumbnail: "/photos/academy-event-3.webp",
      fullFrame: true,
      alt: "A Space Academy presenter discussing career guidance with students",
    },
  },
  training: {
    color: "stage-4",
    label: "Training",
    hero: site.heroImages.training,
    eventPhoto: {
      src: "/photos/academy-event-4.webp",
      alt: "Students taking part in a hands-on STEAM workshop at Space Academy",
    },
  },
  documents: {
    color: "stage-5",
    label: "Documents",
    hero: site.heroImages.documents,
    eventPhoto: {
      src: "/photos/academy-my-potential.png",
      alt: "A Space Academy instructor discussing self-assessment and feedback during the My Potential workshop",
    },
  },
  conclusion: {
    color: "stage-6",
    label: "Conclusion",
    hero: site.heroImages.conclusion,
    eventPhoto: {
      src: "/photos/academy-event-6.webp",
      alt: "Students discussing their future careers at Space Academy",
    },
  },
};

export const stageKeyByPath = {
  "/get-started": "getStarted",
  "/potential": "potential",
  "/practical-phases": "practicalPhases",
  "/training": "training",
  "/documents": "documents",
  "/conclusion": "conclusion",
};

export function getStageMetaFromPath(path) {
  return stageMetaByKey[stageKeyByPath[path]] ?? stageMetaByKey.potential;
}
