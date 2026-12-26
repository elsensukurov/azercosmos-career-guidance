// Validate answers for existing worksheets and native Career Choice Pass activities.

import worksheets from "../shared/catalogue.js";
import { HttpError } from "./http.js";

export const MAX_TEXT_LENGTH = 2000;

const fieldsByDoc = new Map(
  Object.entries(worksheets).map(([docId, doc]) => [
    docId,
    new Map(doc.pages.flatMap((p) => p.fields.map((f) => [f.id, f]))),
  ]),
);

export function worksheetIds() {
  return Object.keys(worksheets).filter((id) => worksheets[id].fieldCount > 0);
}

export function totalFor(docId) {
  return worksheets[docId]?.fieldCount ?? 0;
}

export function assertWorksheet(docId) {
  if (!fieldsByDoc.has(docId)) throw new HttpError(404, "Unknown worksheet.");
  if (totalFor(docId) === 0) throw new HttpError(400, "This document has nothing to fill in.");
}

// Keeps only known fields with the right kind of value; drops empty ones.
// Returns { answers, filled, total }.
export function cleanAnswers(docId, input) {
  assertWorksheet(docId);
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new HttpError(400, "Answers must be an object.");
  }
  const fields = fieldsByDoc.get(docId);
  const answers = {};
  for (const [id, value] of Object.entries(input)) {
    const field = fields.get(id);
    if (!field) continue; // field no longer exists — ignore rather than fail the whole save
    if (field.type === "checkbox") {
      if (value === true) answers[id] = true;
    } else if (typeof value === "string") {
      if (value && field.options && !field.options.includes(value)) throw new HttpError(400, "Invalid selection.");
      if (value && field.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new HttpError(400, "Invalid date.");
      if (value.length > MAX_TEXT_LENGTH) throw new HttpError(400, `An answer is longer than ${MAX_TEXT_LENGTH} characters.`);
      if (value.trim()) answers[id] = value;
    }
  }
  return { answers, filled: Object.keys(answers).length, total: totalFor(docId) };
}
