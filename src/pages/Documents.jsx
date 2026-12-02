import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import DocumentCard from "../components/DocumentCard";
import AiSummary from "../components/AiSummary";
import { nav, site } from "../config/site";
import { documents } from "../data/documents";
import useProgress from "../worksheets/useProgress";
import { fillableIds, percent, worksheetStatus } from "../worksheets/api";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "progress", label: "In progress" },
  { id: "not-started", label: "Not started" },
  { id: "complete", label: "Complete" },
  { id: "read", label: "Read online" },
];
function classifyDoc(doc, progress) {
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
  const [filter, setFilter] = useState("all");
  const stats = overall(progress);
  const counts = useMemo(() => {
    const map = {all:0,progress:0,"not-started":0,complete:0,read:0};
    for (const group of documents) for (const doc of group.items) {map.all++; map[classifyDoc(doc,progress)]++;}
    return map;
  },[progress]);
  const filteredGroups = useMemo(() => filter === "all" ? documents : documents.map(group => ({...group,items:group.items.filter(doc => classifyDoc(doc,progress) === filter)})).filter(group => group.items.length),[filter,progress]);
  return <div className="figma-stage-page bg-page-bg bg-space-grid">
    <PageHero lines={["All your","documents."]} accentIndex={1} color="stage-5" image={site.heroImages.documents} subtitle="Everything you filled in, in one place."/>
    <section className="stage-content pb-10 pt-14 md:pb-20 md:pt-20 lg:pt-[112px]">
      <Reveal as="h2" className="max-w-[870px] font-display text-[clamp(29px,4.2vw,62px)] font-medium leading-[1.09] tracking-[-.035em] text-ink">
        You've started <span className="text-stage-5">{stats.started} of {stats.totalCount} worksheets.</span> Keep going — every answer makes your summary sharper.
      </Reveal>
      <Reveal className="mt-12 grid items-stretch gap-3.5 md:grid-cols-[5fr_4fr] lg:mt-[110px]">
        <div className="flex min-h-[255px] flex-col justify-between rounded-[30px] border border-line bg-paper p-7 shadow-sm md:p-9 lg:min-h-[340px]">
          <div><h3 className="font-display text-base font-semibold text-ink">Your progress</h3><div className="mt-3 font-display text-6xl font-semibold tracking-tight text-ink">{stats.pct}<span className="ml-0.5 text-2xl">%</span></div><p className="mt-2 text-xs text-slate">of all fill-in boxes · {stats.started} of {stats.totalCount} worksheets started · {stats.done} complete</p></div>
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
    <section className="stage-content pb-16 md:pb-24">
      <div className="mb-8"><h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">All {counts.all} worksheets</h2>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter worksheets">{FILTERS.map(f => <button key={f.id} type="button" role="tab" aria-selected={filter===f.id} onClick={() => setFilter(f.id)} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-display text-xs font-semibold transition-colors ${filter === f.id ? "border-navy bg-navy text-white" : "border-line bg-paper text-slate hover:bg-card hover:text-ink"}`}>{f.label}<span className={filter === f.id ? "text-white/80" : "text-muted"}>{counts[f.id]}</span></button>)}</div>
      </div>
      {filteredGroups.length === 0 && <p className="rounded-2xl border border-line bg-paper p-7 text-sm text-slate">No worksheets in this category yet.</p>}
      <div className="space-y-5">{filteredGroups.map(group => <Reveal key={group.category} className="rounded-[30px] border border-line bg-paper p-4 shadow-lg md:p-7">
        <div className="flex items-baseline justify-between gap-3 border-b border-line pb-4"><h3 className="font-display text-xl font-bold text-ink">{group.category}</h3><span className="text-xs text-slate">{group.items.length} worksheet{group.items.length === 1 ? "" : "s"}</span></div>
        <div className="divide-y divide-line">{group.items.map((doc,i) => <DocumentCard key={doc.id} doc={doc} progress={progress} delay={i*40} color="stage-5" surface="bg-paper hover:bg-card" variant="directory"/>)}</div>
      </Reveal>)}</div>
    </section>
    <section className="stage-quote bg-stage-5 text-white"><div className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-24"><Reveal as="blockquote" className="max-w-4xl font-display text-2xl font-medium leading-[1.35] md:text-[38px]">“Start collecting certificates now — internship letters, club memberships and course results are easier to find today than in two years.”</Reveal></div></section>
    <StageNav prev={{to:nav[3].to,label:nav[3].label}} next={{to:nav[5].to,label:nav[5].label}}/>
  </div>;
}
