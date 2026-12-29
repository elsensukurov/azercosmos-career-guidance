import StageBooks from "../components/StageBooks";
import { stageMetaByKey } from "../config/stageMeta";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import DocumentCard from "../components/DocumentCard";
import AiSummary from "../components/AiSummary";
import { nav } from "../config/site";
import { documentById, documents, documentsByPage } from "../data/documents";
import useProgress from "../worksheets/useProgress";
import { fillableIds, percent, worksheetStatus } from "../worksheets/api";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "progress", label: "In progress" },
  { id: "not-started", label: "Not started" },
  { id: "complete", label: "Complete" },
  { id: "read", label: "Unread" },
];
function classifyDoc(doc, progress, readIds) {
  if((readIds??progress?.completed)?.includes(doc.id))return "complete";
  return worksheetStatus(doc.id, progress?.[doc.id]);
}
function overall(progress) {
  const items = fillableIds.map((id) => progress?.[id]).filter(Boolean);
  const filled = items.reduce((n, p) => n + (p.filled || 0), 0);
  const total = items.reduce((n, p) => n + (p.total || 0), 0);
  return { started: items.filter((p) => p.filled > 0).length, done: items.filter((p) => p.total && p.filled >= p.total).length, totalCount: fillableIds.length, pct: percent(filled,total) };
}
export default function Documents() {
  const progress = useProgress();
  const [params,setParams]=useSearchParams();
  const filter=FILTERS.find(item=>item.id===params.get("filter"))?.id??"all";
  function setFilter(value){const next=new URLSearchParams(params);next.set("filter",value);setParams(next,{replace:true,preventScrollReset:true})}
  const [readIds, setReadIds] = useState(null);
  const bookStages = [["getStarted", "Get Started"], ["potential", "My Potential"], ["practicalPhases", "My Career Fields"], ["documents", "Documents"]];
  const bookStage = bookStages.find(([key]) => key === params.get("stage"))?.[0] ?? "documents";
  const stats = overall(progress);
  const counts = useMemo(() => {
    const map = {all:0,progress:0,"not-started":0,complete:0,read:0};
    for (const group of documents) for (const doc of group.items) {map.all++; map[classifyDoc(doc,progress,readIds)]++;}
    return map;
  },[progress,readIds]);
  const filteredGroups = useMemo(() => filter === "all" ? documents : documents.map(group => ({...group,items:group.items.filter(doc => classifyDoc(doc,progress,readIds) === filter)})).filter(group => group.items.length),[filter,progress,readIds]);
  return <div className="figma-stage-page bg-page-bg bg-constellations">
    <PageHero lines={["All your","documents."]} accentIndex={1} color="stage-5" image={stageMetaByKey.documents.eventPhoto} subtitle="Review your worksheets and saved responses."/>
    <section className="stage-content pt-14 md:pt-20 lg:pt-[112px]">
      <StageBooks items={documentsByPage[bookStage]} progress={progress} onSaved={setReadIds}>
        <nav aria-label="Choose learning materials" className="mb-6 flex flex-wrap gap-5 font-semibold text-slate">
          {bookStages.map(([key, label]) => (
            <Link key={key} aria-current={bookStage === key ? "page" : undefined}
              className="aria-[current=page]:underline underline-offset-4 hover:underline"
              to={"?stage=" + key + "#books"}>{label}</Link>
          ))}
        </nav>
      </StageBooks>
      <h2 id="directory" className="scroll-mt-28 mt-16 text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">All learning materials ({counts.all})</h2>
      <div className="mt-7 flex flex-wrap gap-2 lg:mt-[43px]" role="tablist" aria-label="Filter worksheets">
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            onClick={() => setFilter(id)}
            className={`inline-flex min-h-10 items-center gap-3 rounded-full border pl-4 pr-2 text-sm font-medium transition-colors lg:min-h-[46px] lg:pl-5 lg:text-[15px] ${filter === id ? "border-[#06213a] bg-[#06213a] text-white" : "border-line bg-paper text-slate hover:bg-card hover:text-ink"}`}
          >
            {label}
            <span className={`grid size-7 place-items-center rounded-full text-xs font-semibold ${filter === id ? "bg-white/15 text-white" : "bg-card text-slate"}`}>{counts[id]}</span>
          </button>
        ))}
      </div>
      {filteredGroups.length === 0 && <p className="mt-8 rounded-2xl border border-line bg-paper p-7 text-sm text-slate">No materials in this category yet.</p>}
      <div className="mt-8 space-y-[16px] lg:mt-9">
        {filteredGroups.map(({ category, items }) => {
          const stage = nav.find(({ to }) => to === documentById[items[0].id].stagePath);
          const done = items.filter(doc => classifyDoc(doc,progress,readIds) === "complete").length;
          const started = items.filter(doc => classifyDoc(doc,progress,readIds) === "progress").length;
          return (
            <details key={category} data-stage={stage.color} className="group/directory overflow-hidden rounded-[30px] border border-line bg-paper shadow-sm">
              <summary className="flex cursor-pointer list-none items-center gap-3 p-4 transition-colors hover:bg-[color-mix(in_srgb,var(--stage-arrow)_20%,transparent)] md:gap-5 md:px-8 md:py-6 [&::-webkit-details-marker]:hidden">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--stage-arrow)] font-bold text-[var(--stage-arrow-text,white)]">{String(nav.indexOf(stage)+1).padStart(2,"0")}</span>
                <span className="flex flex-1 flex-wrap items-center justify-between gap-1">
                  <span className="stage-ink text-lg font-bold tracking-tight lg:text-[24px]">{stage.label}</span>
                  <span className="text-xs text-slate lg:text-sm">{items.length} item{items.length === 1 ? "" : "s"} · {done} complete{started ? " · "+started+" in progress" : ""}</span>
                </span>
                <ChevronDown aria-hidden="true" className="size-9 shrink-0 rounded-full border border-line p-2 text-ink transition-transform group-open/directory:rotate-180"/>
              </summary>
              <div className="divide-y divide-line border-t border-line px-4 md:px-8">
                {items.map((doc, i) => <DocumentCard markedRead={(readIds ?? progress?.completed)?.includes(doc.id)} key={doc.id} doc={doc} progress={progress} delay={Math.min(i, 4) * 40} color={stage.color} variant="directory" />)}
              </div>
            </details>
          );
        })}
      </div>
    </section>
    <section className="stage-content pb-10 pt-14 md:pb-20 md:pt-20 lg:pt-[112px]">
      <Reveal as="h2" className="max-w-[870px] font-display text-[clamp(29px,4.2vw,62px)] font-medium leading-[1.09] tracking-[-.035em] text-ink">
        You have started <span className="text-stage-5">{stats.started} of {stats.totalCount} worksheets.</span> Complete the remaining fields to include more detail in your summary.
      </Reveal>
      <Reveal className="mt-12 grid items-stretch gap-3.5 md:grid-cols-[5fr_4fr] lg:mt-[110px]">
        <div className="flex min-h-[255px] flex-col justify-between rounded-[30px] border border-line bg-paper p-7 shadow-sm md:p-9 lg:min-h-[340px]">
          <div><h3 className="font-display text-base font-semibold text-ink">All worksheet fields</h3><div className="mt-3 font-display text-6xl font-semibold tracking-tight text-ink">{stats.pct}<span className="ml-0.5 text-2xl">%</span></div><p className="mt-2 text-xs text-slate">of worksheet fields completed · {stats.started} of {stats.totalCount} worksheets started · {stats.done} complete</p></div>
          <div className="mt-8 flex h-2.5 gap-1.5" role="progressbar" aria-valuenow={stats.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Overall worksheet progress">
            {Array.from({length:stats.totalCount},(_,i) => <span key={i} className="h-full flex-1 overflow-hidden rounded-full bg-card-icon"><span className="block h-full rounded-full bg-stage-5 transition-all" style={{width:`${Math.max(0,Math.min(100,(stats.pct*stats.totalCount)-i*100))}%`}}/></span>)}
          </div>
        </div>
        <div className="relative min-h-[200px] overflow-hidden rounded-[30px] shadow-sm"><img src="/photos/conclusion-hero.jpg" alt="Graduates celebrating their achievements" loading="lazy" className="absolute inset-0 h-full w-full object-cover"/></div>
      </Reveal>
      {progress && <AiSummary color="stage-5" surface="bg-paper border border-line shadow-sm" className="mt-8"/>}
      <Link to="/summary" className="mt-5 inline-flex items-center gap-2 rounded-full bg-stage-1 px-5 py-3 font-display text-sm font-semibold text-white hover:bg-stage-1/90">
        View full summary <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </section>
    <section className="stage-quote bg-stage-5 text-white"><div className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-24"><Reveal as="blockquote" className="max-w-4xl font-display text-2xl font-medium leading-[1.35] md:text-[38px]">“Keep your certificates, internship letters and course results together so you can document your experience when applying for a position.”</Reveal></div></section>
    <StageNav next={{to:nav[5].to,label:nav[5].label}}/>
  </div>;
}
