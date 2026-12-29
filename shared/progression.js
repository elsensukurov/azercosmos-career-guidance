import { nav } from "../src/config/site.js";
import { documentById } from "../src/data/documents.js";
import catalogue from "./catalogue.js";

export const PASS_MARK = 80;

// Only Workbook tasks are graded. Readings and placement count towards completion.
const stages = nav.map(({ to, label }) => ({
  to, label,
  ids: Object.values(documentById)
    .filter(doc => doc.stagePath === to && catalogue[doc.id].fieldCount > 0)
    .map(doc => doc.id),
}));

export function stageResults(reviews) {
  const marks = new Map(reviews.map(r => [r.doc, r.score]));
  let prerequisite = null;
  return stages.map(({ to, label, ids }) => {
    const grades = ids.map(id => marks.get(id)).filter(Number.isInteger);
    const sum = grades.reduce((a, b) => a + b, 0);
    const count = grades.length;
    const score = count ? Math.floor(sum * 100 / count) / 100 : null;
    const passed = count > 0 && sum >= PASS_MARK * count;
    const result = { to, label, score, graded: grades.length, tasks: ids.length, passed, prerequisite };
    if (!passed && !prerequisite) prerequisite = { to, label, score };
    return result;
  });
}
