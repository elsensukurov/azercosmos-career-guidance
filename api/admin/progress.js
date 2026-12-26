// GET /api/admin/progress → every student's progress on every worksheet.
//   { worksheets: [{ id, total }],
//     students: [{ id, email, name, active, lastLoginAt,
//                  progress: { <docId>: { filled, total, updatedAt } } }] }

import { reviews } from "../../server/reviews.js";
import { publicUser, requireAdmin } from "../../server/auth.js";
import { getDb } from "../../server/db.js";
import { handle, json } from "../../server/http.js";
import { totalFor, worksheetIds } from "../../server/worksheets.js";

export const GET = handle(async (request) => {
  await requireAdmin(request);
  const db = await getDb();
  // independent queries: run them side by side
  const [{ rows: users }, { rows: answers }] = await Promise.all([
    db.query(
      "SELECT u.*,c.class_name FROM app_users u LEFT JOIN app_classes c ON c.user_id=u.id WHERE role = 'student' ORDER BY (name = ''), lower(name), email",
    ),
    db.query(
      `SELECT a.user_id, a.doc_id, a.filled, a.updated_at
         FROM app_worksheet_answers a JOIN app_users u ON u.id = a.user_id
        WHERE u.role = 'student'`,
    ),
  ]);

  const ids = worksheetIds();
  const known = new Set(ids);
  const byUser = new Map();
  for (const a of answers) {
    if (!known.has(a.doc_id)) continue;
    const key = Number(a.user_id);
    if (!byUser.has(key)) byUser.set(key, {});
    byUser.get(key)[a.doc_id] = {
      filled: a.filled,
      total: totalFor(a.doc_id),
      updatedAt: a.updated_at,
    };
  }

  for (const item of await reviews(db)) {
    const key = Number(item.student);
    if (!known.has(item.doc)) continue;
    if (!byUser.has(key)) byUser.set(key, {});
    const progress = byUser.get(key);
    progress[item.doc] ??= {
      filled: 0,
      total: totalFor(item.doc),
      updatedAt: null,
    };
    progress[item.doc].review = item;
  }
  return json({
    worksheets: ids.map((id) => ({ id, total: totalFor(id) })),
    students: users.map((u) => ({
      ...publicUser(u),
      className: u.class_name || "",
      progress: byUser.get(Number(u.id)) || {},
    })),
  });
});
