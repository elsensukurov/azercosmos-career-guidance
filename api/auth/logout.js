// POST /api/auth/logout  → clears the session cookie

import { getSession } from "../../server/auth.js";
import { getDb } from "../../server/db.js";
import { assertSameOrigin, handle, json } from "../../server/http.js";
import { clearSessionCookie } from "../../server/session.js";

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  // Always clear the cookie, even during a database outage.
  try {
    const session = await getSession(request);
    if (session) await (await getDb()).query("INSERT INTO app_access_events(user_id,event) VALUES ($1,'logout')", [session.user.id]);
  } catch {
    console.warn("Could not record logout");
  }
  return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie(request) });
});
