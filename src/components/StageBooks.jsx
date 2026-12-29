import StageLock from "./StageLock";
import {activityPages} from "../../shared/pages.js";
import { useState } from "react";
import { writeProfile } from "../worksheets/portfolio";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, BookOpen, CheckCircle2, PencilLine } from "lucide-react";
import { activityStats, isFillable, progressLabel } from "../worksheets/api";

function Contents({ items, progress, title, workbook, mark }) {
  if (!items.length) return null;
  return (
    <div className="mt-8">
      <h3 className="mb-4 font-display text-xl font-semibold text-ink">
        {title}
      </h3>
      <ol className="grid gap-4 md:grid-cols-2">
        {items.map((doc, i) => {
          const entry = progress?.[doc.id];
          const complete = entry && entry.filled >= entry.total;
          return (
            <li
              key={doc.id}
              className="flex flex-col rounded-[24px] border border-line bg-paper transition-shadow hover:shadow-md"
            >
              <Link
                to={`/worksheets/${doc.id}`}
                state={{ fromBooks: true }}
                className="group flex flex-1 gap-3 rounded-[24px] p-5 focus-visible:outline-stage-1 sm:gap-4 sm:p-7"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card font-display font-bold text-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h4 className="font-display text-lg font-semibold leading-tight text-ink">
                    {doc.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate">
                    {doc.description}
                  </p>
                  {workbook && (
                    <div className="mt-auto pt-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate">
                      {complete && (
                        <CheckCircle2
                          size={16}
                          className="text-emerald-600"
                          aria-hidden="true"
                        />
                      )}
                      {progress ? progressLabel(entry) : "Fill in online"}
                      {entry?.review?.score != null && <span>Score: {entry.review.score}/100</span>}
                      {entry?.review?.due && <span className={entry.review.overdue?"text-red-600":""}>{entry.review.overdue?"Overdue":"Due"} · {entry.review.due}</span>}
                      {entry?.review?.decision && <span>{entry.review.decision==="revise"?"Changes requested":entry.review.decision==="approved"?"Approved":"Mentor feedback"}</span>}
                      {doc.course && (
                        <span className="rounded-full bg-card px-3 py-1">
                          {activityPages(doc).length}{" "}
                          {doc.id==="pass-roadmap"?"short steps":doc.pages.length === 1 ? "page" : "pages"}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <ArrowUpRight
                  size={20}
                  aria-hidden="true"
                  className="shrink-0 text-ink"
                />
              </Link>
              {!workbook && (
                <div className="mx-5 flex flex-wrap items-center justify-between gap-2 border-t border-line py-3 sm:mx-7">
                  <span className="inline-flex items-center gap-2 text-sm text-slate">
                    <BookOpen size={16} aria-hidden="true" />
                    {doc.course
                      ? doc.pages.length +
                        (doc.pages.length === 1 ? " page" : " pages")
                      : "Read online"}
                  </span>
                  {mark(doc.id, "Mark as read", doc.title)}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function StageBooks({ children, items, progress, onSaved, careerSections = false }) {
  const [marks, setMarks] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const done = marks ?? progress?.completed ?? [];
  async function change(id, checked) {
    setMarks(checked ? [...done, id] : done.filter((key) => key !== id));
    setBusy(true);
    setError("");
    try {
      const result = await writeProfile({ action: "mark", id, done: checked });
      setMarks(result.completed);
      onSaved?.(result.completed);
    } catch (e) {
      setMarks(done);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function mark(id, label, name) {
    const checked = done.includes(id);
    return (
      <label
        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-stage-1 has-[:disabled]:cursor-wait ${checked ? "bg-[#e0f2e6] text-[#176139]" : "bg-card text-ink hover:bg-stage-1/15"}`}
      >
        <input
          type="checkbox"
          aria-label={label + " " + name}
          className="sr-only"
          checked={checked}
          disabled={busy || !progress}
          onChange={(e) => change(id, e.target.checked)}
        />
        {checked ? (
          <CheckCircle2 size={18} aria-hidden="true" />
        ) : (
          <span
            aria-hidden="true"
            className="size-[18px] shrink-0 rounded-full border-2 border-current opacity-60"
          />
        )}
        {checked
          ? id === "placement"
            ? "Placement completed"
            : "Read"
          : label}
      </label>
    );
  }
  const [params] = useSearchParams();
  const workbook = params.get("book") === "workbook";
  const reading = items.filter((doc) => !isFillable(doc.id));
  const tasks = items.filter((doc) => isFillable(doc.id));
  const lockedBy = progress?.[tasks[0]?.id]?.lockedBy;
  const {practical,total,completed}=activityStats(items,progress,done);
  return (
    <section id="books" className="scroll-mt-28" aria-label="Stage materials">
      {children}
      <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-5xl">
        {careerSections ? "My Career Toolkit" : "Learning materials"}
      </h2>
      <p className="mt-3 text-slate">
        Read the explanations and examples in the Student Book. Open the
        Workbook to complete the activities.
      </p>
      <nav
        className="mt-6 grid max-w-xl grid-cols-2 gap-2 rounded-[22px] border border-line bg-paper p-1.5"
        aria-label="Choose a book"
      >
        {[
          [false, BookOpen, "Student Book", reading.length],
          [true, PencilLine, "Workbook", tasks.length],
        ].map(([practice, Icon, label, count]) => (
          <Link
            key={label}
            to={"?"+new URLSearchParams({...Object.fromEntries(params),book:practice?"workbook":"student"})+"#books"}
            replace
            aria-current={practice === workbook ? "page" : undefined}
            className="flex flex-wrap items-center justify-center gap-2 rounded-2xl px-2 py-4 text-sm font-semibold text-ink aria-[current=page]:bg-stage-1 aria-[current=page]:text-white sm:text-base"
          >
            <Icon size={18} aria-hidden="true" />
            {label} ({count})
          </Link>
        ))}
      </nav>
      {workbook && lockedBy ? <StageLock required={lockedBy} /> : workbook ? (
        <>
          <Contents
            title="Level A · Foundation"
            items={tasks.filter((doc) => !doc.course)}
            progress={progress}
            workbook
          />
          <Contents
            title={tasks.some(doc=>!doc.course)?"Level B · Career Choice Pass":"Career Choice Pass activities"}
            items={tasks.filter((doc) => doc.course)}
            progress={progress}
            workbook
          />
        </>
      ) : (
        <Contents
          title="Reading and examples"
          items={reading}
          progress={progress}
          mark={mark}
        />
      )}
      {practical && !lockedBy && (
        <div className="mt-6 rounded-2xl border border-line bg-paper p-2">
          {mark("placement", "I have completed my practical placement", "")}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {careerSections && (
        <h2 id="evaluation" className="mt-12 scroll-mt-28 font-display text-3xl font-bold tracking-tight text-ink lg:text-5xl">
          My Evaluation
        </h2>
      )}
      {progress && (
        <div className="mt-6 rounded-2xl bg-paper border border-line p-5">
          <div className="flex items-center justify-start gap-2 font-semibold text-ink max-sm:pr-7 max-sm:text-sm sm:justify-between">
            <p aria-live="polite">
              {completed === total
                ? "✓ Stage complete"
                : completed + " of " + total + " activities complete"}
            </p>
            <span className="tabular-nums max-sm:order-first max-sm:text-sm">
              {Math.round((completed * 100) / total)}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Stage activities"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={completed}
            className="my-3 h-2.5 overflow-hidden rounded-full bg-line"
          >
            <div
              className="h-full rounded-full bg-emerald-600 motion-safe:transition-[width]"
              style={{ width: (completed * 100) / total + "%" }}
            />
          </div>
          <p className="text-sm text-slate">
            Each reading and completed worksheet counts as one activity.
            {practical ? " Your placement also counts as one activity." : ""}{" "}
            Worksheet progress measures individual responses.
          </p>
        </div>
      )}
    </section>
  );
}
