// Validation and normalization for a student's one-page career plan.
import { HttpError } from "./http.js";

export const PLAN_KEYS = ["direction", "practical", "route", "action"];
export const MAX_PLAN_FIELD_LENGTH = 4000;

export function emptyPlan() {
  return { direction: "", practical: "", route: "", action: "" };
}

export function cleanPlan(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new HttpError(400, "Plan must be an object.");
  }
  const out = emptyPlan();
  for (const key of PLAN_KEYS) {
    const raw = input[key];
    if (raw === undefined || raw === null) continue;
    if (typeof raw !== "string") throw new HttpError(400, `Plan field "${key}" must be text.`);
    if (raw.length > MAX_PLAN_FIELD_LENGTH) {
      throw new HttpError(400, `Plan field "${key}" exceeds ${MAX_PLAN_FIELD_LENGTH} characters.`);
    }
    out[key] = raw;
  }
  return out;
}
