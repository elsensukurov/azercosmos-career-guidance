// A decision applies only to the version of the answers the mentor reviewed.
export async function reviews(db, student = null, doc = null) {
  const { rows } = await db.query(
    `
    SELECT r.user_id AS student,r.doc_id AS doc,r.feedback,r.due::text AS due,
      CASE WHEN a.updated_at = r.reviewed_at AND a.filled > 0 THEN r.score END AS score,
      CASE WHEN a.updated_at > r.reviewed_at THEN 'updated' ELSE r.decision END AS decision,
      r.reviewed_at AS "reviewedAt",
      coalesce(r.due < (now() AT TIME ZONE 'Asia/Baku')::date AND
        ((coalesce(a.filled,0)<coalesce(a.total,1)
          AND (r.decision IS DISTINCT FROM 'approved' OR a.updated_at>r.reviewed_at)) OR
        (r.decision='revise' AND a.updated_at<=r.reviewed_at)), false) AS overdue
    FROM app_reviews r LEFT JOIN app_worksheet_answers a USING(user_id,doc_id)
    WHERE ($1::bigint IS NULL OR r.user_id=$1) AND ($2::text IS NULL OR r.doc_id=$2)`,
    [student, doc],
  );
  return rows;
}
