import { test } from "node:test";
import assert from "node:assert/strict";
import { companions, topics, drawQuestions } from "../shared/companions.js";
import { parseMatch, validateQuiz } from "../server/companion.js";

test("twenty unique companions each have a skill, tip and activity", () => {
  assert.equal(new Set(companions.map((item) => item.id)).size, 20);
  for (const item of companions) {
    assert.ok(item.skill && item.tip && item.challenge);
    assert.deepEqual(
      parseMatch(JSON.stringify({ id: item.id, reason: item.tip })),
      { id: item.id, reason: item.tip },
    );
  }
});

test("only one question from each topic and a nonempty answer per question", () => {
  assert.equal(topics.length, 5);
  assert.equal(new Set(topics.flatMap(([, questions]) => questions)).size, 50);
  const questions = drawQuestions();
  const answers = Array(5).fill("A short answer");
  const data = validateQuiz({ questions, answers });
  assert.deepEqual(
    data.map((pair) => pair.question),
    topics.map(([, bank], i) => bank[questions[i]]),
  );
  for (const value of [" ", null, 12, "x".repeat(501)]) {
    assert.throws(() =>
      validateQuiz({ questions, answers: [value, ...answers.slice(1)] }),
    );
  }
});

test("unknown IDs, missing reasons and external links cannot be saved as a match", () => {
  for (const value of [
    { id: "bad", reason: "hi" },
    { id: "fox" },
    { id: "fox", reason: "https://example.com" },
  ]) {
    assert.throws(() => parseMatch(JSON.stringify(value)));
  }
});
