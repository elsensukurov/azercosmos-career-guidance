export const getStartedChecklist = [
  "Choose a folder or notebook for your notes, either on paper or online.",
  "Allow approximately 30 minutes for the first two stages.",
  "Ask a teacher, mentor or family member to review your work and provide feedback.",
  "Keep an open mind. Your initial responses may change as you explore different careers.",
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
