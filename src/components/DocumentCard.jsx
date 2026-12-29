import { touchFeedback } from "../interactions/touchFeedback";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, BookOpen, CheckCircle2, PencilLine } from "lucide-react";
import Reveal from "./Reveal";
import { stageClasses } from "../config/colors";
import { percent, progressLabel, worksheetStatus } from "../worksheets/api";

const colorMap = {
  "stage-1": "bg-stage-1/12 text-stage-1",
  "stage-2": "bg-stage-2/12 text-stage-2",
  "stage-3": "bg-stage-3/20 text-stage-3",
  "stage-4": "bg-stage-4/15 text-stage-4",
  "stage-5": "bg-stage-5/12 text-stage-5",
  "stage-6": "bg-stage-6/12 text-stage-6",
};

function DirectoryRow({ doc, markedRead, color, status, pct, delay }) {
  const finished = status === "complete" || markedRead;
  const location=useLocation();
  const { bg } = stageClasses[color];
  const accent = colorMap[color];
  return (
    <Reveal
      as={Link}
      to={`/worksheets/${doc.id}`}
      state={{ fromDirectory: true, directory:"/documents"+location.search+"#directory" }}
      delay={delay}
      {...touchFeedback}
      className="group flex touch-manipulation items-center gap-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-5 lg:gap-7 lg:py-4"
    >
      <span className={`grid h-[62px] w-[50px] shrink-0 place-items-center rounded-[14px] lg:h-[76px] lg:w-[64px] lg:rounded-[16px] ${accent}`}>
        {doc.course ? (status === "read" ? <BookOpen aria-hidden="true" /> : <PencilLine aria-hidden="true" />) :
          <img src={`/worksheet-pages/${doc.id}/1.webp`} alt="" loading="lazy" className="h-[46px] w-8 rounded-[3px] object-cover object-top shadow-md lg:h-[57px] lg:w-10" />}
      </span>
      <span className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-3">
        <span className="block min-w-0">
          <span className="directory-row-title block text-[15px] font-bold leading-snug tracking-[-.015em] text-ink transition-colors lg:text-[17.5px]">{doc.title}</span>
          <span className="mt-[5px] hidden text-sm leading-[1.45] text-slate sm:block lg:text-[14.5px]">{doc.description}</span>
        </span>
        <span className="mt-2 flex shrink-0 items-center gap-3 text-[13.5px] font-medium sm:mt-0">
          {status === "progress" ? (
            <>
              <span className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-card-icon lg:block" aria-hidden="true">
                <span className={`block h-full rounded-full ${bg}`} style={{ width: `${pct}%` }} />
              </span>
              <span className="stage-ink font-semibold" aria-label={`${pct}% filled in`}>{pct}%</span>
            </>
          ) : (
            <span className={`inline-flex min-h-7 items-center gap-1.5 rounded-full px-3 text-xs lg:min-h-[34px] lg:px-3.5 lg:text-[13.5px] ${finished ? "bg-[#e0f2e6] text-[#176139]" : status === "read" ? "bg-card text-slate" : "border border-line text-slate"}`}>
              {status === "read" && !markedRead && <BookOpen size={14} aria-hidden="true" />}
              {finished && <CheckCircle2 size={14} aria-hidden="true" />}
              {markedRead ? "Read" : status === "read" ? "Read online" : status === "complete" ? "Complete" : "Not started"}
            </span>
          )}
        </span>
      </span>
      <span className="directory-row-arrow grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink motion-safe:transition-colors lg:size-11 group-engaged:border-transparent">
        <ArrowUpRight size={17} className="motion-safe:transition-transform group-engaged:rotate-45" aria-hidden="true" />
      </span>
    </Reveal>
  );
}

// One document in a list: opens the in-site viewer. Fill-in worksheets
// show the student's progress; the rest are marked as reading.
export default function DocumentCard({ doc, markedRead, progress, color = "stage-2", delay = 0, surface = "bg-paper hover:bg-paper-dim", variant = "stage" }) {
  const p = progress?.[doc.id];
  if (p?.lockedBy) return (
    <div className="border-b border-line py-4">
      <p className="font-semibold text-ink">{doc.title} · Locked</p>
      <Link to={p.lockedBy.to + "?book=workbook#books"} className="text-sm text-slate underline">
        Go to {p.lockedBy.label} to earn the required score
      </Link>
    </div>
  );
  const status = worksheetStatus(doc.id, p);
  const pct = p ? percent(p.filled, p.total) : 0;
  if (variant === "directory") return <DirectoryRow markedRead={markedRead} doc={doc} status={status} pct={pct} color={color} delay={delay} />;
  const accent = colorMap[color] ?? colorMap["stage-2"];

  return (
    <Reveal
      as={Link}
      to={`/worksheets/${doc.id}`}
      delay={delay}
      className={`group overflow-hidden transition-colors block rounded-[24px] border border-line shadow-sm hover:shadow-md ${surface}`}
    >
      <div className={`relative shrink-0 overflow-hidden h-[160px] lg:h-[190px] ${accent}`}>
        <img
          src={`/worksheet-pages/${doc.id}/1.webp`}
          alt=""
          loading="lazy"
          className="absolute left-1/2 top-5 w-[62%] -translate-x-1/2 rounded-t-md shadow-lg"
        />
      </div>

      <span className="block min-w-0 px-4 py-4 lg:px-6">
        <span className="block min-w-0">
          <span className="block font-display text-[15px] font-bold text-ink">{doc.title}</span>
        </span>
        <span className="mt-3 flex flex-wrap items-center gap-2">
          {status === "progress" && (
            <span className="h-1 w-16 overflow-hidden rounded-full bg-card-icon" aria-hidden="true">
              <span className="block h-full rounded-full bg-stage-2" style={{ width: `${pct}%` }} />
            </span>
          )}
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${status === "complete" ? "bg-[#e8f5ec] text-[#1d5b33]" : status === "progress" ? accent : "bg-card text-slate"}`}>
            {status === "read" ? <BookOpen size={12} aria-hidden="true" /> : status === "complete" ? <CheckCircle2 size={12} aria-hidden="true" /> : <PencilLine size={12} aria-hidden="true" />}
            {status === "read" ? "Read online" : progress ? progressLabel(p) : "Fill in online"}
          </span>
        </span>
      </span>

    </Reveal>
  );
}
