import test from "node:test";
import assert from "node:assert/strict";
import { stageResults } from "../shared/progression.js";

test("only graded worksheets contribute, including a mark of zero", () => {
  const first = { doc: "pass-personal-record", score: 100 };
  const results = score => stageResults([first, { doc: "pass-roadmap", score }]);
  assert.equal(results(null)[0].score, 100);
  assert.equal(results(null)[1].prerequisite, null);
  assert.equal(results(0)[0].score, 50);
  assert.equal(results(59)[0].score, 79.5);
  assert.equal(results(59)[1].prerequisite.score, 79.5);
  assert.equal(results(60)[1].prerequisite, null);
});

test("all later stages require every earlier stage to pass", () => {
  const stages = stageResults([
    { doc: "01-intro-icons-guide", score: 100 },
    { doc: "03-self-perception-worksheet", score: 90 },
  ]);
  assert.equal(stages.length, 6);
  assert.equal(stages[0].graded, 0);
  assert.equal(stages[0].prerequisite, null);
  for (const stage of stages.slice(1)) assert.equal(stage.prerequisite.to, "/get-started");
});
