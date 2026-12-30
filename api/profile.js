import { findCompanion } from "../shared/companions.js";
import { saveCompanion } from "../server/companion.js";
import { requireStage } from "../server/progression.js";
import { requireUser, requireAdmin } from "../server/auth.js";
import { getDb } from "../server/db.js";
import { handle, HttpError, json, readJson } from "../server/http.js";
import catalogue from "../shared/catalogue.js";
import { documentById } from "../src/data/documents.js";

async function target(db, id) {
  if (!Number.isSafeInteger(Number(id)) || Number(id) < 1)
    throw new HttpError(400, "Invalid account.");
  const {
    rows: [student],
  } = await db.query(
    "SELECT id,name,email,active FROM app_users WHERE id=$1 AND role='student'",
    [id],
  );
  if (!student) throw new HttpError(404, "Student not found.");
  return student;
}

export const GET = handle(async (request) => {
  const { user } = await requireUser(request);
  const params = new URL(request.url).searchParams;
  const reviewing = params.has("student");
  if (reviewing && user.role !== "admin")
    throw new HttpError(403, "Admins only.");
  const db = await getDb();
  const person = reviewing ? await target(db, params.get("student")) : user;
  const id = person.id;
  if (params.has("certificate")) {
    const {
      rows: [file],
    } = await db.query("SELECT pdf FROM app_certificates WHERE user_id=$1", [
      id,
    ]);
    if (!file) throw new HttpError(404, "Certificate not issued.");
    return new Response(file.pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="academy-certificate.pdf"',
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  const {
    rows: [profile],
  } = await db.query(
    "SELECT display_name,bio,photo,completed FROM app_profiles WHERE user_id=$1",
    [id],
  );
  const {
    rows: [certificate],
  } = await db.query(
    "SELECT approved_at FROM app_certificates WHERE user_id=$1",
    [id],
  );
  const history = reviewing
    ? (
        await db.query(
          "SELECT event,at FROM app_access_events WHERE user_id=$1 ORDER BY id DESC",
          [id],
        )
      ).rows
    : [];
  return json({
    name: person.name,
    email: person.email,
    displayName: profile?.display_name || person.name || "",
    bio: profile?.bio || "",
    photo: profile?.photo || "",
    completed: profile?.completed || [],
    certificate: certificate?.approved_at || null,
    history,
  });
});

export const PUT = handle(async (request) => {
  const { user } = await requireUser(request);
  const data = await readJson(request);
  const db = await getDb();
  if (data?.action === "companion") {
    const { id } = data;
    if (id !== null && !findCompanion(id)) throw new HttpError(400, "Unknown companion.");
    return json(await saveCompanion(db, user.id, id ? { id } : null));
  }
  if (data?.action === "mark") {
    const { id, done } = data;
    if (
      typeof done !== "boolean" ||
      typeof id !== "string" ||
      !(
        id === "placement" ||
        (Object.hasOwn(documentById, id) && catalogue[id]?.fieldCount === 0)
      )
    )
      throw new HttpError(400, "Invalid activity.");
    if (id === "placement" && done) await requireStage(db, user, "/practical-phases");
    const {
      rows: [row],
    } = await db.query(
      `INSERT INTO app_profiles(user_id,completed) VALUES ($1,CASE WHEN $3 THEN ARRAY[$2::text] ELSE '{}'::text[] END)
 ON CONFLICT(user_id) DO UPDATE SET completed=array_remove(app_profiles.completed,$2)||excluded.completed RETURNING completed`,
      [user.id, id, done],
    );
    return json(row);
  }
  const { displayName, bio, photo } = data || {};
  if (
    typeof displayName !== "string" ||
    !displayName.trim() ||
    displayName.length > 100 ||
    typeof bio !== "string" ||
    bio.length > 800 ||
    typeof photo !== "string" ||
    photo.length > 240000 ||
    (photo && !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(photo))
  )
    throw new HttpError(400, "Check your name, biography and photo.");
  await db.query(
    `INSERT INTO app_profiles(user_id,display_name,bio,photo) VALUES($1,$2,$3,$4)
 ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,bio=excluded.bio,photo=excluded.photo`,
    [user.id, displayName.trim(), bio.trim(), photo],
  );
  return json({ ok: true });
});

export const POST = handle(async (request) => {
  const { user } = await requireAdmin(request);
  const { student, action, pdf } = await readJson(request, 3000000);
  const db = await getDb();
  const person = await target(db, student);
  if (action === "revoke") {
    await db.query("DELETE FROM app_certificates WHERE user_id=$1", [
      person.id,
    ]);
    return json({ certificate: null });
  }
  if (!person.active || action !== "approve" || typeof pdf !== "string")
    throw new HttpError(
      400,
      "An active student and an approved PDF are required.",
    );
  const bytes = Buffer.from(pdf, "base64");
  if (
    bytes.length > 2097152 ||
    bytes.subarray(0, 5).toString() !== "%PDF-" ||
    !bytes.subarray(-1024).includes("%%EOF")
  )
    throw new HttpError(400, "Choose a PDF up to 2 MB.");
  const {
    rows: [result],
  } = await db.query(
    `INSERT INTO app_certificates(user_id,pdf,approved_by) VALUES($1,$2,$3)
 ON CONFLICT(user_id) DO UPDATE SET pdf=excluded.pdf,approved_by=excluded.approved_by,approved_at=now() RETURNING approved_at`,
    [person.id, bytes, user.id],
  );
  return json({ certificate: result.approved_at });
});
