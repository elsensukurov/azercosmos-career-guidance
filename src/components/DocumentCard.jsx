import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, PencilLine } from "lucide-react";
import Reveal from "./Reveal";
import { isFillable, percent, progressLabel } from "../worksheets/api";

const colorMap = {
  "stage-1": "bg-stage-1/12 text-stage-1",
  "stage-2": "bg-stage-2/12 text-stage-2",
  "stage-3": "bg-stage-3/20 text-stage-3",
  "stage-4": "bg-stage-4/15 text-stage-4",
  "stage-5": "bg-stage-5/12 text-stage-5",
  "stage-6": "bg-stage-6/12 text-stage-6",
};

// One document in a list: opens the in-site viewer. Fill-in worksheets
// show the student's progress; the rest are marked as reading.
export default function DocumentCard({ doc, progress, color = "stage-2", delay = 0, surface = "bg-paper hover:bg-paper-dim", variant = "card" }) {
  const fillable = isFillable(doc.id);
  const p = progress?.[doc.id];
  const done = p && p.total && p.filled >= p.total;
  const pct = p ? percent(p.filled, p.total) : 0;

  return (
    <Reveal
      as={Link}
      to={`/worksheets/${doc.id}`}
      delay={delay}
      className={`group flex items-center gap-4 p-4 transition-colors ${variant === "directory" ? "rounded-none border-0 shadow-none first:pt-5 last:pb-1" : "rounded-2xl border border-line shadow-xs hover:-translate-y-0.5 hover:shadow-md"} ${surface}`}
    >
      <div className={`relative shrink-0 overflow-hidden rounded-lg border border-line bg-card ${variant === "directory" ? "h-[80px] w-[59px]" : "h-16 w-12"}`}>
        <img
          src={`/worksheet-pages/${doc.id}/1.webp`}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />
      </div>

      <span className="min-w-0 flex-1">
        <span className="block font-display text-[15px] font-bold text-ink">{doc.title}</span>
        <span className="mt-0.5 block text-sm leading-relaxed text-slate line-clamp-2">{doc.description}</span>
        {fillable ? (
          <span className="mt-2.5 flex flex-wrap items-center gap-3">
            <span className="h-1.5 w-24 overflow-hidden rounded-full bg-card-icon" aria-hidden="true">
              <span className={`block h-full rounded-full ${done ? "bg-[#2f8a4c]" : "bg-stage-2"}`} style={{ width: `${pct}%` }} />
            </span>
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              done ? "bg-[#e8f5ec] text-[#1d5b33]" : `${colorMap[color] ?? colorMap["stage-2"]}`
            }`}>
              {done ? <CheckCircle2 size={12} /> : <PencilLine size={12} />}
              {progress ? progressLabel(p) : "Fill in online"}
            </span>
          </span>
        ) : (
          <span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-0.5 text-xs font-medium text-slate">
            <BookOpen size={12} />
            Read online
          </span>
        )}
      </span>

      <span className="hidden shrink-0 rounded-full bg-card px-2.5 py-1 font-mono text-[11px] font-medium text-slate sm:inline-block">
        {doc.pages}
      </span>
      <ArrowRight size={16} className="shrink-0 text-slate transition-transform group-hover:translate-x-1 group-hover:text-ink" aria-hidden="true" />
    </Reveal>
  );
}
