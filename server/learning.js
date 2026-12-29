import { requireStage } from "./progression.js";
import { requireAdmin, requireUser } from "./auth.js";
import { getDb } from "./db.js";
import { HttpError, handle, json, readJson } from "./http.js";
import { assertWorksheet } from "./worksheets.js";
import { activityPages } from "../shared/pages.js";
import catalogue from "../shared/catalogue.js";
import { reviews } from "./reviews.js";

const bad = (message = "Invalid request.") => {
  throw new HttpError(400, message);
};
const topics = ["get-started", "potential", "practical-phases", "training"];
export const GET = handle(async (request) => {
  const { user } = await requireUser(request);
  const db = await getDb();
  const { rows } = await db.query(
    "SELECT topic,content FROM app_learning WHERE user_id=$1",
    [user.id],
  );
  return json(Object.fromEntries(rows.map((row) => [row.topic, row.content])));
});

export const PUT = handle(async (request) => {
  const { user } = await requireUser(request);
  const { topic, patch, owner, initial } = (await readJson(request)) ?? {};
  if (owner !== Number(user.id)) throw new HttpError(403, "Wrong account.");
  const doc = topic?.startsWith?.("page:") ? topic.slice(5) : null;
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) bad();
  if (doc && Object.hasOwn(catalogue, doc)) {
    if (
      !Number.isInteger(patch.index) ||
      patch.index < 0 ||
      patch.index >= activityPages(catalogue[doc]).length ||
      Object.keys(patch).length !== 1
    )
      bad();
  } else {
    if (!topics.includes(topic)) bad();
    const check = topic === "get-started" || topic === "practical-phases";
    for (const [key, value] of Object.entries(patch))
      if (
        !/^\d{1,2}$/.test(key) ||
        (check
          ? typeof value !== "boolean"
          : typeof value !== "string" || value.length > 10000)
      )
        bad();
  }
  const db = await getDb();
  if (!doc) await requireStage(db, user, "/" + topic);
  await db.query(
    `INSERT INTO app_learning(user_id,topic,content) VALUES($1,$2,$3)
 ON CONFLICT(user_id,topic) ${initial ? "DO NOTHING" : "DO UPDATE SET content=app_learning.content || excluded.content"}`,
    [user.id, topic, patch],
  );
  return json({ ok: true });
});

export const POST = handle(async (request) => {
  const { user } = await requireAdmin(request);
  const { student, doc, action, value, decision, feedback, version, score = null } =
    (await readJson(request)) ?? {};
  if (!Number.isSafeInteger(student) || student < 1) bad();
  const db = await getDb();
  const {
    rows: [account],
  } = await db.query(
    "SELECT id FROM app_users WHERE role='student' AND id=$1",
    [student],
  );
  if (!account) throw new HttpError(404, "Student not found.");
  if (action === "class") {
    if (typeof value !== "string" || value.length > 70) bad();
    await db.query(
      "INSERT INTO app_classes(user_id,class_name) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET class_name=excluded.class_name",
      [student, value.trim()],
    );
    return json({ className: value.trim() });
  }
  assertWorksheet(doc);
  if (action === "deadline") {
    if (
      value !== "" &&
      (typeof value !== "string" ||
        !/^\d{4}-\d\d-\d\d$/.test(value) ||
        !Number.isFinite(Date.parse(value)) ||
        new Date(value).toISOString().slice(0, 10) !== value ||
        value.startsWith("0000"))
    )
      bad("Choose a valid date.");
    await db.query(
      "INSERT INTO app_reviews(user_id,doc_id,due) VALUES($1,$2,$3) ON CONFLICT(user_id,doc_id) DO UPDATE SET due=excluded.due",
      [student, doc, value || null],
    );
  } else if (action === "review") {
    if (score !== null && (!Number.isInteger(score) || score < 0 || score > 100))
      bad("Enter a whole number from 0 to 100.");
    if (
      !["approved", "revise", "comment"].includes(decision) ||
      typeof feedback !== "string" ||
      feedback.length > 3000 ||
      (!feedback.trim() && decision !== "approved" && (decision === "revise" || score === null))
    )
      bad("Add feedback before sending.");
    if (!version || !Number.isFinite(Date.parse(version)))
      bad("Open saved work before reviewing.");
    const result = await db.query(
      `INSERT INTO app_reviews(user_id,doc_id,feedback,decision,reviewed_at,reviewer,score)
 SELECT user_id,doc_id,$3,$4,updated_at,$5,$7 FROM app_worksheet_answers
 WHERE user_id=$1 AND doc_id=$2 AND filled>0 AND date_trunc('milliseconds',updated_at)=$6::timestamptz
 ON CONFLICT(user_id,doc_id) DO UPDATE SET feedback=excluded.feedback,decision=excluded.decision,
 reviewed_at=excluded.reviewed_at,reviewer=excluded.reviewer,score=excluded.score`,
      [student, doc, feedback.trim(), decision, user.id, version, score],
    );
    if (!result.rowCount)
      throw new HttpError(
        409,
        "Answers changed. Reopen the worksheet and review the latest responses.",
      );
  } else bad();
  return json({ review: (await reviews(db, student, doc))[0] });
});
