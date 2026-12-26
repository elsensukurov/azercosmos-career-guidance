import { useState } from "react";
import { writeProfile } from "../worksheets/portfolio";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, BookOpen, CheckCircle2, PencilLine } from "lucide-react";
import { isFillable, progressLabel } from "../worksheets/api";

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
            <li key={doc.id} className="flex flex-col gap-2">
              <Link
                to={`/worksheets/${doc.id}`}
                state={{ fromBooks: true }}
                className="group flex flex-1 gap-4 rounded-[24px] border border-line bg-paper p-5 transition-shadow hover:shadow-md sm:p-7"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card font-display font-bold text-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h4 className="font-display text-lg font-semibold leading-tight text-ink">
                    {doc.title}
                  </h4>
                  <p className="mb-5 mt-2 text-sm leading-relaxed text-slate">
                    {doc.description}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 text-xs font-semibold text-slate">
                    {complete && (
                      <CheckCircle2
                        size={16}
                        className="text-emerald-600"
                        aria-hidden="true"
                      />
                    )}
                    {workbook
                      ? progress
                        ? progressLabel(entry)
                        : "Fill in online"
                      : "Read online"}
                    {doc.course && (
                      <span className="rounded-full bg-card px-3 py-1">
                        {doc.pages.length}{" "}
                        {doc.pages.length === 1 ? "page" : "pages"}
                      </span>
                    )}
                  </div>
                </div>
                <ArrowUpRight
                  size={20}
                  aria-hidden="true"
                  className="shrink-0 text-ink"
                />
              </Link>
              {!workbook && mark(doc.id, "Mark as read", doc.title)}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function StageBooks({ items, progress }) {
  const [marks, setMarks] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const done = marks ?? progress?.completed ?? [];
  async function change(id, checked) {
    setMarks(checked ? [...done, id] : done.filter(key => key !== id));
    setBusy(true);
    setError("");
    try {
      const result = await writeProfile({ action: "mark", id, done: checked });
      setMarks(result.completed);
    } catch (e) {
      setMarks(done);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function mark(id, label, name) {
    return (
      <label className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-ink has-checked:text-emerald-700">
        <input
          type="checkbox"
          aria-label={label + " " + name}
          className="size-5 accent-emerald-600"
          checked={done.includes(id)}
          disabled={busy || !progress}
          onChange={(e) => change(id, e.target.checked)}
        />
        {done.includes(id)
          ? "✓ " + (id === "placement" ? "Placement completed" : "Read")
          : label}
      </label>
    );
  }
  const [params] = useSearchParams();
  const workbook = params.get("book") === "workbook";
  const reading = items.filter((doc) => !isFillable(doc.id));
  const tasks = items.filter((doc) => isFillable(doc.id));
  const practical = items.some(
    (d) => d.id === "05-practical-research-worksheet",
  );
  const total = items.length + Number(practical);
  const completed =
    items.filter(({ id }) =>
      isFillable(id)
        ? progress?.[id]?.filled > 0 &&
          progress[id].filled === progress[id].total
        : done.includes(id),
    ).length + Number(practical && done.includes("placement"));
  return (
    <section id="books" className="scroll-mt-28" aria-label="Stage materials">
      <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-5xl">
        Learning materials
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
            to={practice ? "?book=workbook#books" : "?book=student#books"}
            replace
            aria-current={practice === workbook ? "page" : undefined}
            className="flex flex-wrap items-center justify-center gap-2 rounded-2xl px-2 py-4 text-sm font-semibold text-ink aria-[current=page]:bg-stage-1 aria-[current=page]:text-white sm:text-base"
          >
            <Icon size={18} aria-hidden="true" />
            {label} ({count})
          </Link>
        ))}
      </nav>
      {workbook ? (
        <>
          <Contents
            title="Level A · Foundation"
            items={tasks.filter((doc) => !doc.course)}
            progress={progress}
            workbook
          />
          <Contents
            title="Level B · Career Choice Pass"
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
      {practical && (
        <div className="mt-6 rounded-2xl border border-line bg-paper p-2">
          {mark("placement", "I have completed my practical placement", "")}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {progress && (
        <div className="mt-6 rounded-2xl bg-paper border border-line p-5">
          <p className="font-semibold text-ink">
            {completed === total
              ? "✓ Stage complete"
              : completed + " of " + total + " activities complete"}
          </p>
          <progress
            className="mt-2 w-full accent-emerald-600"
            aria-label="Stage activities"
            max={total}
            value={completed}
          />
          <p className="text-sm text-slate">
            Includes reading, finished worksheets
            {practical ? " and your placement" : ""}. The worksheet percentage
            counts individual responses.
          </p>
        </div>
      )}
    </section>
  );
}
