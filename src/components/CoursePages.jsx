import { activityPages } from "../../shared/pages.js";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, BookOpen, PencilLine } from "lucide-react";

function Response({ field, value, readOnly, update }) {
  const input = {
    className: "mt-2 block min-h-12 w-full min-w-0 rounded-xl border border-line bg-page-bg px-4 py-3 text-base font-normal text-ink focus:outline-2 focus:outline-stage-2",
    disabled: readOnly,
    value: value ?? "",
    name: field.id,
    onChange: event => update(field.id, event.target.value),
  };
  return (
    <label className="block min-w-0 font-medium text-ink">
      {field.label}
      {field.options ? (
        <select {...input}>
          <option value="">Select a response</option>
          {field.options.map(option => <option key={option}>{option}</option>)}
        </select>
      ) : field.type === "date" ? <input {...input} type="date" /> : (
        <textarea {...input} rows={3} maxLength={2000} placeholder="Write your response…" />
      )}
    </label>
  );
}

export default function CoursePages({ sheet, answers, readOnly, update, pageIndex, remember }) {
  const pages=activityPages(sheet);
  const index=Math.max(0,Math.min(pageIndex,pages.length-1));
  const heading = useRef(null);
  const current = pages[index];
  const Icon = sheet.fieldCount ? PencilLine : BookOpen;
  function turn(next) {
    remember(next);
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: "start" });
  }
  return (
    <article className="mx-auto max-w-5xl rounded-[28px] border border-line bg-paper p-5 shadow-sm sm:p-10 lg:p-14">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-slate">
        <span className="flex items-center gap-2"><Icon size={20} aria-hidden="true" />{sheet.fieldCount ? "Workbook" : "Student Book"}</span>
        <span>Career Choice Pass · p. {current.number}</span>
      </div>
      {pages.length > 1 && (
        <nav aria-label="Activity pages" className="mt-6 flex flex-wrap gap-2">
          {pages.map((part, i) => (
            <button type="button" key={i} onClick={() => turn(i)} aria-label={`Page ${i + 1}, ${part.title}`}
              aria-current={i === index ? "page" : undefined} className="size-11 rounded-full bg-card font-semibold aria-[current=page]:bg-stage-1 aria-[current=page]:text-white">
              {i + 1}
            </button>
          ))}
        </nav>
      )}
      <h2 ref={heading} tabIndex={-1} aria-live="polite" className="mt-7 scroll-mt-60 font-display text-3xl font-bold tracking-tight text-ink outline-none lg:text-4xl">{current.title}</h2>
      <div className="mt-5 max-w-3xl space-y-5 text-base leading-relaxed text-slate md:text-lg">
        {current.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </div>
      {current.fields.length > 0 && (
        <div className="mt-8 grid gap-6 border-t border-line pt-8 md:grid-cols-2">
          {current.fields.map(field => (
            <Response key={field.id} field={field} value={answers[field.id]} update={update} readOnly={readOnly} />
          ))}
        </div>
      )}
      {pages.length > 1 && (
        <div className="mt-10 flex items-center justify-between gap-2 border-t border-line pt-6 text-sm font-semibold">
          <button type="button" disabled={!index} onClick={() => turn(index - 1)} className="flex min-h-11 items-center gap-1 disabled:opacity-40"><ArrowLeft size={16} />Previous</button>
          <span>{index + 1} / {pages.length}</span>
          <button type="button" disabled={index === pages.length - 1} onClick={() => turn(index + 1)} className="flex min-h-11 items-center gap-1 rounded-full bg-stage-1 px-4 text-white disabled:opacity-40">Next<ArrowRight size={16} /></button>
        </div>
      )}
    </article>
  );
}
