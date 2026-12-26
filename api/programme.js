import { requireAdmin, requireUser } from "../server/auth.js";
import { getDb } from "../server/db.js";
import { handle, HttpError, json, readJson } from "../server/http.js";
import { nav } from "../src/config/site.js";

export const GET = handle(async (request) => {
  await requireUser(request);
  const db = await getDb();
  const { rows } = await db.query(
    "SELECT revision, stages FROM app_programme WHERE id = 1",
  );
  return json(rows[0] ?? { revision: 0, stages: {} });
});

export const PUT = handle(async (request) => {
  await requireAdmin(request);
  const { revision, stages } = (await readJson(request, 16000)) ?? {};
  if (
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !stages ||
    Object.keys(stages).length !== nav.length
  ) {
    throw new HttpError(400, "Provide a plan for all six stages.");
  }
  const clean = {};
  for (const { to } of nav) {
    const { timing, plan } = stages[to] ?? {};
    if (
      typeof timing !== "string" ||
      timing.length > 100 ||
      typeof plan !== "string" ||
      plan.length > 600
    ) {
      throw new HttpError(400, "Check the stage dates and lesson notes.");
    }
    clean[to] = { timing: timing.trim(), plan: plan.trim() };
  }

  const db = await getDb();
  const result =
    revision === 0
      ? await db.query(
          "INSERT INTO app_programme(id, revision, stages) VALUES (1, 1, $1) ON CONFLICT DO NOTHING RETURNING revision, stages",
          [clean],
        )
      : await db.query(
          "UPDATE app_programme SET revision=revision+1, stages=$1 WHERE id=1 AND revision=$2 RETURNING revision, stages",
          [clean, revision],
        );
  if (!result.rowCount)
    throw new HttpError(
      409,
      "The plan changed. Copy your edits and reload the page to review the latest version.",
    );
  return json(result.rows[0]);
});
