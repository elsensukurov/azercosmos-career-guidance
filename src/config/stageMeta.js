import { site } from "./site";

export const stageMetaByKey = {
  getStarted: { color: "stage-1", label: "Get Started", hero: site.heroImages.getStarted },
  potential: { color: "stage-2", label: "Potential", hero: site.heroImages.potential },
  practicalPhases: { color: "stage-3", label: "Practical Phases", hero: site.heroImages.practicalPhases },
  training: { color: "stage-4", label: "Training", hero: site.heroImages.training },
  documents: { color: "stage-5", label: "Documents", hero: site.heroImages.documents },
  conclusion: { color: "stage-6", label: "Conclusion", hero: site.heroImages.conclusion },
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
