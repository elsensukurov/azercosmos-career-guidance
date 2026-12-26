import { useState } from "react";
import { Link } from "react-router-dom";
import { documentById } from "../data/documents";
import { progressLabel } from "../worksheets/api";
import { decisions, sendReview } from "../worksheets/reviews";

const control =
  "rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink max-w-full";
export default function StudentReview({ s, sum, worksheets, update, summary }) {
  const [opened, expand] = useState(false);
  const [busy, working] = useState(false),
    [message, say] = useState("");
  async function save(e, doc) {
    e.preventDefault();
    const form = e.currentTarget;
    const value = new FormData(form).get("value");
    working(true);
    say("");
    try {
      const result = await sendReview({
        student: s.id,
        action: doc ? "deadline" : "class",
        value,
        doc,
      });
      update(s.id, doc, result);
      say(
        doc
          ? value
            ? "Deadline saved."
            : "Deadline removed."
          : "Class saved.",
      );
    } catch (err) {
      say(err.message);
    } finally {
      working(false);
    }
  }
  return (
    <details
      onToggle={(e) => expand(e.currentTarget.open)}
      className="rounded-2xl border border-line bg-paper text-ink"
    >
      <summary className="cursor-pointer p-4">
        <span className="font-bold [overflow-wrap:anywhere]">
          {s.name || s.email}
        </span>{" "}
        · {sum.pct}% filled
        {s.className && (
          <span className="ml-2 text-sm [overflow-wrap:anywhere]">
            {s.className}
          </span>
        )}
        {!s.active && <span> · Disabled</span>}
        {worksheets.some((w) => s.progress[w.id]?.review?.overdue) && (
          <span className="font-semibold text-red-600"> · Overdue</span>
        )}
      </summary>
      {opened && (
        <div className="space-y-4 px-4 pb-5">
          {sum.last && (
            <p className="text-sm">
              Last worksheet update ·{" "}
              {new Date(sum.last).toLocaleDateString("en-GB")}
            </p>
          )}
          <p className="break-all text-sm text-slate">{s.email}</p>
          <div className="flex flex-wrap gap-4 font-semibold text-sm">
            <Link className="underline" to={"/profile?student=" + s.id}>
              Portfolio, history &amp; certificate
            </Link>
            {sum.filled > 0 && (
              <button
                type="button"
                onClick={() => summary(s)}
                className="underline"
              >
                AI summary
              </button>
            )}
          </div>
          <form onSubmit={(e) => save(e)} className="flex flex-wrap gap-2">
            <input
              className={control}
              aria-label="Class or group"
              name="value"
              list="class-options"
              maxLength={70}
              placeholder="Class or group"
              defaultValue={s.className}
            />
            <button disabled={busy} className={control}>
              Save class
            </button>
          </form>
          <p
            role="status"
            className="sticky top-24 bg-paper text-sm font-semibold"
          >
            {message}
          </p>
          {worksheets.map(({ id }) => {
            const p = s.progress[id],
              review = p?.review;
            return (
              <div
                key={id}
                className="flex flex-wrap justify-between gap-3 border-t border-line pt-4"
              >
                <div className="min-w-0 flex-auto">
                  <p className="text-xs text-slate">{documentById[id].stage}</p>
                  <Link
                    className="font-semibold underline underline-offset-4"
                    to={"/worksheets/" + id + "?student=" + s.id}
                  >
                    {documentById[id].title}
                  </Link>
                  <p className="mt-1 text-sm">
                    {progressLabel(p)}{" "}
                    {review?.decision && " · " + decisions[review.decision]}{" "}
                    {review?.overdue && (
                      <strong className="text-red-600"> · Overdue</strong>
                    )}
                  </p>
                </div>
                <form
                  onSubmit={(e) => save(e, id)}
                  className="flex max-w-full flex-wrap items-center gap-2"
                >
                  <input
                    type="date"
                    aria-label={"Due date for " + documentById[id].title}
                    defaultValue={review?.due || ""}
                    name="value"
                    className={control}
                  />
                  <button disabled={busy} className={control}>
                    Save deadline
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </details>
  );
}
