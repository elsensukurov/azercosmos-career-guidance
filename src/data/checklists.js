export const getStartedChecklist = [
  "Get a folder or notebook (paper or digital) to keep your notes together",
  "Set aside about 30 minutes for the first two stages",
  "Ask a teacher, mentor, or family member if they'd give feedback later",
  "Keep an open mind — early answers are a starting point, not a final decision",
];

export const checklistKey = (userId, stage) => `azc-checklist-v1:${userId ?? "guest"}:${stage}`;

export function loadChecklist(key) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

