import { useState } from "react";
import { decisions, sendReview } from "../worksheets/reviews";
export function Review({ student, doc, record }) {
  const [saved, set] = useState(null),
    [message, say] = useState(""),
    [busy, working] = useState(false);
  const review = saved ?? record.review;
  if (!student && !review) return null;
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    working(true);
    say("");
    try {
      const { review } = await sendReview({
        student: Number(student),
        doc,
        action: "review",
        version: record.updatedAt,
        score: data.get("score") === "" ? null : Number(data.get("score")),
        decision: data.get("decision"),
        feedback: data.get("feedback"),
      });
      set(review);
      say("Review saved. The student can see it in My Profile.");
    } catch (err) {
      say(err.message);
    } finally {
      working(false);
    }
  }
  return (
    <section className="mt-6 rounded-2xl border border-line bg-paper p-5 text-ink">
      {review?.due && (
        <p className="mb-2 text-sm font-bold">
          {review.overdue ? "Overdue" : "Due"} · {review.due}
        </p>
      )}
      {review?.score != null && <p className="font-semibold">Score: {review.score}/100</p>}
      {review?.decision && (
        <h2 className="font-display text-xl font-bold">
          {decisions[review.decision]}
        </h2>
      )}
      {review?.feedback && (
        <p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">
          {review.feedback}
        </p>
      )}
      {student &&
        (record.filled ? (
          <form onSubmit={submit} className="grid gap-3">
            <label className="mt-2 font-semibold">
              Worksheet score (out of 100)
              <input type="number" name="score" min="0" max="100" step="1"
                defaultValue={review?.score ?? ""} placeholder="Ungraded"
                className="mt-2 block w-full rounded-xl bg-card p-3" />
            </label>
            <label className="font-semibold">
              Review decision
              <select
                name="decision"
                defaultValue={review?.decision === "updated" ? "comment" : review?.decision || "comment"}
                className="block mt-2 w-full rounded-xl bg-card p-3"
              >
                <option value="comment">Leave feedback</option>
                <option value="revise">Return for revision</option>
                <option value="approved">Approve work</option>
              </select>
            </label>
            <label>
              Feedback for the student
              <textarea
                name="feedback"
                rows={3}
                maxLength={3000}
                defaultValue={record.review?.feedback || ""}
                className="block mt-2 w-full rounded-xl bg-card p-3"
              />
            </label>
            <button
              disabled={busy}
              className="justify-self-start rounded-full bg-stage-1 px-5 py-3 font-semibold text-white"
            >
              Save review
            </button>
            <p role="status" className="text-sm">
              {message}
            </p>
          </form>
        ) : (
          <p>Waiting for the first saved response.</p>
        ))}
    </section>
  );
}
