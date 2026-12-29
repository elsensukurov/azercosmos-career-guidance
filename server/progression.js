import { stageResults, PASS_MARK } from "../shared/progression.js";
import { reviews } from "./reviews.js";
import { HttpError } from "./http.js";

export async function prerequisiteFor(db, user, path) {
  if (user.role === "admin" || path === "/get-started") return null;
  const stages = stageResults(await reviews(db, user.id));
  const stage = stages.find(s => s.to === path);
  if (!stage) throw new HttpError(400, "Unknown stage.");
  return stage.prerequisite;
}

export async function requireStage(db, user, path) {
  const required = await prerequisiteFor(db, user, path);
  if (required) throw new HttpError(403,
    `Earn at least ${PASS_MARK}/100 in ${required.label} to unlock this task.`,
    { code: "stage_locked" });
}
