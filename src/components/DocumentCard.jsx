import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, PencilLine } from "lucide-react";
import Reveal from "./Reveal";
import { percent, progressLabel, worksheetStatus } from "../worksheets/api";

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
export default function DocumentCard({ doc, progress, color = "stage-2", delay = 0, surface = "bg-paper hover:bg-paper-dim", variant = "stage" }) {
  const p = progress?.[doc.id];
  const status = worksheetStatus(doc.id, p);
  const pct = p ? percent(p.filled, p.total) : 0;
  const stage = variant === "stage";
  const accent = colorMap[color] ?? colorMap["stage-2"];

  return (
    <Reveal
      as={Link}
      to={`/worksheets/${doc.id}`}
      delay={delay}
      className={`group overflow-hidden transition-colors ${stage ? "block rounded-[24px] border border-line shadow-sm hover:shadow-md" : "flex items-center gap-3 p-3 sm:gap-4 sm:p-4"} ${surface}`}
    >
      <div className={`relative shrink-0 overflow-hidden ${stage ? `h-[160px] lg:h-[190px] ${accent}` : "h-[66px] w-12 rounded-lg border border-line bg-card sm:h-[80px] sm:w-[59px]"}`}>
        <img
          src={`/worksheet-pages/${doc.id}/1.webp`}
          alt=""
          loading="lazy"
          className={stage ? "absolute left-1/2 top-5 w-[62%] -translate-x-1/2 rounded-t-md shadow-lg" : "h-full w-full object-cover object-top"}
        />
      </div>

      <span className={`min-w-0 flex-1 ${stage ? "block px-4 py-4 lg:px-6" : "sm:flex sm:items-center sm:justify-between sm:gap-3"}`}>
        <span className="block min-w-0">
          <span className="block font-display text-[15px] font-bold text-ink">{doc.title}</span>
          {!stage && <span className="mt-0.5 block text-sm leading-relaxed text-slate line-clamp-2">{doc.description}</span>}
        </span>
        <span className={`flex flex-wrap items-center gap-2 ${stage ? "mt-3" : "mt-2 shrink-0 sm:mt-0"}`}>
          {status === "progress" && (
            <span className={`h-1 w-16 overflow-hidden rounded-full bg-card-icon ${stage ? "" : "hidden lg:block"}`} aria-hidden="true">
              <span className="block h-full rounded-full bg-stage-2" style={{ width: `${pct}%` }} />
            </span>
          )}
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${status === "complete" ? "bg-[#e8f5ec] text-[#1d5b33]" : status === "progress" ? accent : "bg-card text-slate"}`}>
            {status === "read" ? <BookOpen size={12} aria-hidden="true" /> : status === "complete" ? <CheckCircle2 size={12} aria-hidden="true" /> : <PencilLine size={12} aria-hidden="true" />}
            {status === "read" ? "Read online" : progress ? progressLabel(p) : "Fill in online"}
          </span>
        </span>
      </span>

      {!stage && <ArrowRight size={16} className="shrink-0 text-slate transition-transform group-hover:translate-x-1 group-hover:text-ink" aria-hidden="true" />}
    </Reveal>
  );
}
