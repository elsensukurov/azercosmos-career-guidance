import { test } from "node:test";
import assert from "node:assert/strict";
import { course } from "../shared/course/index.js";
import { documentsByPage, documentById } from "../src/data/documents.js";
import { cleanAnswers, totalFor, worksheetIds } from "../server/worksheets.js";
import { worksheetInput } from "../server/summary.js";
import legacy from "../shared/worksheet-fields.js";

const units = Object.values(course).flat();
test("all 51 source pages are represented and all six stages offer reading and practice", () => {
  const covered = new Set(units.flatMap(unit => unit.pages.map(p => p.number)));
  assert.deepEqual([...covered].sort((a,b) => a-b), Array.from({length:51}, (_,i) => i+1));
  assert.equal(new Set(units.map(u => u.id)).size, units.length);
  for (const items of Object.values(documentsByPage)) {
    assert.ok(items.some(item => totalFor(item.id) === 0));
    assert.ok(items.some(item => totalFor(item.id) > 0));
  }
  for (const [id, sheet] of Object.entries(legacy)) {
    assert.ok(documentById[id]);
    assert.equal(totalFor(id), sheet.fieldCount);
  }
});

test("all new fields round-trip through worksheet validation with unique IDs and summary prompts", () => {
  for (const unit of units) {
    assert.equal(documentById[unit.id].title, unit.title);
    assert.equal(worksheetIds().includes(unit.id), Boolean(unit.fieldCount));
    if (!unit.fieldCount) continue;
    const fields = unit.pages.flatMap(p => p.fields);
    const input = Object.fromEntries(fields.map(f => [f.id, f.options?.[0] ?? (f.type === "date" ? "2026-12-01" : "Example")]));
    assert.deepEqual(cleanAnswers(unit.id, input), { answers: input, total: fields.length, filled: fields.length });
    assert.deepEqual(worksheetInput(unit.id, input).answers.map(a => a.prompt), fields.map(f => f.label));
  }
  assert.throws(() => cleanAnswers("pass-compare", { "p12-self0": "invalid" }), /Invalid selection/);
  assert.throws(() => cleanAnswers("pass-orientation", {}), /nothing to fill/);
});
