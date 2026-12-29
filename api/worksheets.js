// Students' answers on the fill-in worksheets.
//
//   GET /api/worksheets                     → { progress: { <docId>: { filled, total, updatedAt } } }
//   GET /api/worksheets?doc=<docId>         → { doc, answers, filled, total, updatedAt, readOnly: false }
//   PUT /api/worksheets  { doc, answers }   → { filled, total, updatedAt }   (saves your own answers)
//
// Admins can add &user=<id> to either GET to see a student's progress or
// answers (read-only).

import { documentById } from "../src/data/documents.js";
import { stageResults } from "../shared/progression.js";
import { prerequisiteFor, requireStage } from "../server/progression.js";
import { reviews } from "../server/reviews.js";
import { requireUser, publicUser } from "../server/auth.js";
import { getDb } from "../server/db.js";
import * as learning from "../server/learning.js";

import { HttpError, handle, json, readJson } from "../server/http.js";
import {
  assertWorksheet,
  cleanAnswers,
  totalFor,
  worksheetIds,
} from "../server/worksheets.js";

export const POST = learning.POST;

async function resolveTarget(request, me) {
  const param = new URL(request.url).searchParams.get("user");
  if (!param || Number(param) === Number(me.id))
    return { userId: Number(me.id), student: null };
  if (me.role !== "admin")
    throw new HttpError(403, "You can only see your own answers.");
  const id = Number(param);
  if (!Number.isInteger(id) || id <= 0)
    throw new HttpError(400, "Invalid user.");
  const db = await getDb();
  const {
    rows: [student],
  } = await db.query("SELECT * FROM app_users WHERE id = $1", [id]);
  if (!student) throw new HttpError(404, "Account not found.");
  return { userId: id, student: publicUser(student) };
}

export const GET = handle(async (request) => {
  if (new URL(request.url).searchParams.has("learning")) return learning.GET(request);
  const { user: me } = await requireUser(request);
  const { userId, student } = await resolveTarget(request, me);
  const docId = new URL(request.url).searchParams.get("doc");
  const db = await getDb();

  if (!docId) {
    const { rows } = await db.query(
      "SELECT doc_id, filled, updated_at FROM app_worksheet_answers WHERE user_id = $1",
      [userId],
    );
    const progress = {};
    for (const id of worksheetIds())
      progress[id] = { filled: 0, total: totalFor(id), updatedAt: null };
    for (const r of rows) {
      if (progress[r.doc_id])
        progress[r.doc_id] = {
          filled: r.filled,
          total: totalFor(r.doc_id),
          updatedAt: r.updated_at,
        };
    }
    const {
      rows: [record],
    } = await db.query("SELECT completed FROM app_profiles WHERE user_id=$1", [
      userId,
    ]);
    const feedback = await reviews(db, userId);
    for (const item of feedback)
      if (progress[item.doc]) progress[item.doc].review = item;
    const stages = stageResults(feedback);
    if (me.role !== "admin") {
      for (const [id, entry] of Object.entries(progress)) {
        entry.lockedBy = stages.find(s => s.to === documentById[id].stagePath).prerequisite;
      }
    }
    return json({ progress, stages, student, completed: record?.completed ?? [] });
  }

  assertWorksheet(docId);
  const lockedBy = await prerequisiteFor(db, me, documentById[docId].stagePath);
  const {
    rows: [row],
  } = await db.query(
    "SELECT answers, filled, updated_at FROM app_worksheet_answers WHERE user_id = $1 AND doc_id = $2",
    [userId, docId],
  );
  return json({
    doc: docId,
    review: (await reviews(db, userId, docId))[0] ?? null,
    answers: row?.answers ?? {},
    filled: row?.filled ?? 0,
    total: totalFor(docId),
    updatedAt: row?.updated_at ?? null,
    lockedBy,
    readOnly: Boolean(student || lockedBy),
    student,
  });
});

export const PUT = handle(async (request) => {
  if (new URL(request.url).searchParams.has("learning")) return learning.PUT(request);
  const { user: me } = await requireUser(request);
  const body = await readJson(request, 256 * 1024);
  const docId = String(body.doc ?? "");
  if (body.owner != null && body.owner !== Number(me.id))
    throw new HttpError(403, "Sign back in to the original account.");
  if (body.patch) {
    assertWorksheet(docId);
    if (
      body.owner !== Number(me.id) ||
      typeof body.patch !== "object" ||
      Array.isArray(body.patch)
    )
      throw new HttpError(400, "Invalid worksheet update.");
    // Serialise edits per student, preserving unrelated fields changed on a different device.
    const client = await (await getDb()).connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT id FROM app_users WHERE id=$1 FOR UPDATE", [
        me.id,
      ]);
      await requireStage(client, me, documentById[docId].stagePath);
      const {
        rows: [previous],
      } = await client.query(
        "SELECT answers FROM app_worksheet_answers WHERE user_id=$1 AND doc_id=$2",
        [me.id, docId],
      );
      const { answers, filled, total } = cleanAnswers(docId, {
        ...previous?.answers,
        ...body.patch,
      });
      const {
        rows: [saved],
      } = await client.query(
        `INSERT INTO app_worksheet_answers(user_id,doc_id,answers,filled,total,updated_at)
        VALUES ($1,$2,$3,$4,$5,clock_timestamp()) ON CONFLICT(user_id,doc_id) DO UPDATE SET
        answers=excluded.answers, filled=excluded.filled, total=excluded.total,
        updated_at=CASE WHEN app_worksheet_answers.answers=excluded.answers THEN app_worksheet_answers.updated_at ELSE excluded.updated_at END RETURNING updated_at`,
        [me.id, docId, answers, filled, total],
      );
      await client.query("COMMIT");
      return json({ filled, total, updatedAt: saved.updated_at });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
  const { answers, filled, total } = cleanAnswers(docId, body.answers);
  const db = await getDb();
  await requireStage(db, me, documentById[docId].stagePath);
  const {
    rows: [row],
  } = await db.query(
    `INSERT INTO app_worksheet_answers (user_id, doc_id, answers, filled, total, updated_at)
     VALUES ($1, $2, $3, $4, $5, now())
     ON CONFLICT (user_id, doc_id) DO UPDATE
       SET answers = EXCLUDED.answers, filled = EXCLUDED.filled, total = EXCLUDED.total, updated_at = now()
     RETURNING updated_at`,
    [me.id, docId, JSON.stringify(answers), filled, total],
  );
  return json({ filled, total, updatedAt: row.updated_at });
});
