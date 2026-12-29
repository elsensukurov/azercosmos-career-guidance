// Student's one-page career plan (Conclusion page).
//
//   GET /api/plan              → { plan: { direction, practical, route, action }, updatedAt, readOnly: false }
//   PUT /api/plan  { plan }    → { plan, updatedAt }
//
// Students can only read and update their own plan. Admins can add ?user=<id>
// to GET to read a student's plan read-only.

import { requireStage, prerequisiteFor } from "../server/progression.js";
import { publicUser, requireUser } from "../server/auth.js";
import { getDb } from "../server/db.js";
import { HttpError, handle, json, readJson } from "../server/http.js";
import { cleanPlan, emptyPlan } from "../server/plan.js";

async function resolveTarget(request, me) {
  const param = new URL(request.url).searchParams.get("user");
  if (!param || Number(param) === Number(me.id)) return { userId: Number(me.id), student: null };
  if (me.role !== "admin") throw new HttpError(403, "You can only see your own plan.");
  const id = Number(param);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Invalid user.");
  const db = await getDb();
  const { rows: [student] } = await db.query("SELECT * FROM app_users WHERE id = $1", [id]);
  if (!student) throw new HttpError(404, "Account not found.");
  return { userId: id, student: publicUser(student) };
}

export const GET = handle(async (request) => {
  const { user: me } = await requireUser(request);
  const { userId, student } = await resolveTarget(request, me);
  const db = await getDb();
  const { rows: [row] } = await db.query(
    "SELECT plan, updated_at FROM app_career_plans WHERE user_id = $1",
    [userId],
  );
  const lockedBy = await prerequisiteFor(db, me, "/conclusion");
  return json({
    lockedBy,
    plan: { ...emptyPlan(), ...(row?.plan || {}) },
    updatedAt: row?.updated_at ?? null,
    readOnly: Boolean(student || lockedBy),
    student,
  });
});

export const PUT = handle(async (request) => {
  const { user: me } = await requireUser(request);
  const body = await readJson(request, 32 * 1024);
  if (body?.patch !== undefined && body.owner !== Number(me.id)) throw new HttpError(403, "Wrong account.");
  const plan = cleanPlan(body?.patch ?? body?.plan);
  if (body?.patch) {
    for (const key of Object.keys(plan)) if (!Object.hasOwn(body.patch,key)) delete plan[key];
  }
  const db = await getDb();
  await requireStage(db, me, "/conclusion");
  const { rows: [row] } = await db.query(
    `INSERT INTO app_career_plans (user_id, plan, updated_at)
     VALUES ($1, $2, now())
     ON CONFLICT (user_id) DO UPDATE
       SET plan = app_career_plans.plan || EXCLUDED.plan, updated_at = now()
     RETURNING plan, updated_at`,
    [me.id, JSON.stringify(plan)],
  );
  return json({ plan: { ...emptyPlan(), ...row.plan }, updatedAt: row.updated_at });
});
