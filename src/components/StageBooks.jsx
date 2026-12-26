import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, BookOpen, CheckCircle2, PencilLine } from "lucide-react";
import { isFillable, progressLabel } from "../worksheets/api";

function Contents({ items, progress, title, workbook }) {
  if (!items.length) return null;
  return (
    <div className="mt-8">
      <h3 className="mb-4 font-display text-xl font-semibold text-ink">{title}</h3>
      <ol className="grid gap-4 md:grid-cols-2">
        {items.map((doc, i) => {
          const entry = progress?.[doc.id];
          const complete = entry && entry.filled >= entry.total;
          return (
            <li key={doc.id}>
              <Link to={`/worksheets/${doc.id}`} state={{ fromBooks: true }}
                className="group flex h-full gap-4 rounded-[24px] border border-line bg-paper p-5 transition-shadow hover:shadow-md sm:p-7">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card font-display font-bold text-ink">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h4 className="font-display text-lg font-semibold leading-tight text-ink">{doc.title}</h4>
                  <p className="mb-5 mt-2 text-sm leading-relaxed text-slate">{doc.description}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 text-xs font-semibold text-slate">
                    {complete && <CheckCircle2 size={16} className="text-emerald-600" aria-hidden="true" />}
                    {workbook ? progressLabel(entry) : "Read online"}
                    {doc.course && <span className="rounded-full bg-card px-3 py-1">{doc.pages.length} {doc.pages.length === 1 ? "page" : "pages"}</span>}
                  </div>
                </div>
                <ArrowUpRight size={20} aria-hidden="true" className="shrink-0 text-ink" />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function StageBooks({ items, progress }) {
  const [params] = useSearchParams();
  const workbook = params.get("book") === "workbook";
  const reading = items.filter(doc => !isFillable(doc.id));
  const tasks = items.filter(doc => isFillable(doc.id));
  return (
    <section id="books" className="scroll-mt-28" aria-label="Stage materials">
      <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-5xl">Learning materials</h2>
      <p className="mt-3 text-slate">Read the explanations and examples in the Student Book. Open the Workbook to complete the activities.</p>
      <nav className="mt-6 grid max-w-xl grid-cols-2 gap-2 rounded-[22px] border border-line bg-paper p-1.5" aria-label="Choose a book">
        {[[false, BookOpen, "Student Book", reading.length], [true, PencilLine, "Workbook", tasks.length]].map(([practice, Icon, label, count]) => (
          <Link key={label} to={practice ? "?book=workbook#books" : "?book=student#books"} replace
            aria-current={practice === workbook ? "page" : undefined}
            className="flex flex-wrap items-center justify-center gap-2 rounded-2xl px-2 py-4 text-sm font-semibold text-ink aria-[current=page]:bg-stage-1 aria-[current=page]:text-white sm:text-base">
            <Icon size={18} aria-hidden="true" />{label} ({count})
          </Link>
        ))}
      </nav>
      {workbook ? (
        <>
          <Contents title="Level A · Foundation" items={tasks.filter(doc => !doc.course)} progress={progress} workbook />
          <Contents title="Level B · Career Choice Pass" items={tasks.filter(doc => doc.course)} progress={progress} workbook />
        </>
      ) : <Contents title="Reading and examples" items={reading} progress={progress} />}
    </section>
  );
}
