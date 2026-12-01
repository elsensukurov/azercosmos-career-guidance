import { useMemo, useState } from "react";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import PageDownloads from "../components/PageDownloads";
import DocumentCard from "../components/DocumentCard";
import AiSummary from "../components/AiSummary";
import { nav, site } from "../config/site";
import { documents, documentsByPage } from "../data/documents";
import useProgress from "../worksheets/useProgress";
import { fillableIds, isFillable, percent } from "../worksheets/api";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "progress", label: "In progress" },
  { id: "not-started", label: "Not started" },
  { id: "complete", label: "Complete" },
  { id: "read", label: "Read online" },
];

function classifyDoc(doc, progress) {
  if (!isFillable(doc.id)) return "read";
  const p = progress?.[doc.id];
  if (!p || (!p.filled && !p.updatedAt)) return "not-started";
  if (p.total && p.filled >= p.total) return "complete";
  return "progress";
}

function OverallProgress({ progress }) {
  if (!progress) return null;
  const items = fillableIds.map((id) => progress[id]).filter(Boolean);
  const filled = items.reduce((n, p) => n + p.filled, 0);
  const total = items.reduce((n, p) => n + p.total, 0);
  const started = items.filter((p) => p.filled > 0).length;
  const done = items.filter((p) => p.total && p.filled >= p.total).length;
  const pct = percent(filled, total);

  return (
    <Reveal className="mt-8 rounded-3xl border border-line bg-paper p-6 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-base font-bold text-ink">Your progress</h2>
        <span className="text-sm text-slate">
          {started} of {items.length} worksheets started · {done} complete
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2.5">
        <span className="font-display text-4xl font-bold text-ink">{pct}%</span>
        <span className="text-xs text-slate">of all blanks filled in</span>
      </div>
      <div
        className="mt-4 h-2.5 overflow-hidden rounded-full bg-card"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Share of all blanks filled in"
      >
        <div className="h-full rounded-full bg-stage-5 transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
    </Reveal>
  );
}

export default function Documents() {
  const progress = useProgress();
  const [filter, setFilter] = useState("all");

  const counts = useMemo(() => {
    const map = { all: 0, progress: 0, "not-started": 0, complete: 0, read: 0 };
    for (const group of documents) {
      for (const doc of group.items) {
        map.all++;
        map[classifyDoc(doc, progress)]++;
      }
    }
    return map;
  }, [progress]);

  const filteredGroups = useMemo(() => {
    if (filter === "all") return documents;
    return documents
      .map((group) => ({
        ...group,
        items: group.items.filter((doc) => classifyDoc(doc, progress) === filter),
      }))
      .filter((group) => group.items.length > 0);
  }, [filter, progress]);

  return (
    <div className="bg-page-bg bg-space-grid">
      <PageHero lines={["All your", "documents."]} accentIndex={1} color="stage-5" image={site.heroImages.documents} />

      <section>
        <div className="mx-auto max-w-4xl px-5 py-12 md:px-8 md:py-16">
          <Reveal as="p" className="text-lg leading-relaxed text-slate md:text-xl">
            Every worksheet in the program is here. Open one to read it or fill it in — your answers are saved to your
            account, so you can stop and continue any time.
          </Reveal>
          <OverallProgress progress={progress} />
          {progress && <AiSummary color="stage-5" surface="bg-paper border border-line shadow-sm" className="mt-5" />}
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-4xl px-5 pb-16 md:px-8 md:pb-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
              All {counts.all} worksheets
            </h2>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter worksheets">
              {FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(f.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-xs font-semibold transition-colors ${
                      active
                        ? "bg-ink text-paper shadow-sm"
                        : "border border-line bg-paper text-slate hover:bg-card hover:text-ink"
                    }`}
                  >
                    {f.label}
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-paper/20 text-paper" : "bg-card text-ink"}`}>
                      {counts[f.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-8">
            {filteredGroups.map((group) => (
              <div key={group.category} className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2 pb-4">
                  <h3 className="font-display text-lg font-bold text-ink">{group.category}</h3>
                  <span className="text-xs font-medium text-slate">
                    {group.items.length} worksheet{group.items.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="space-y-3">
                  {group.items.map((doc, i) => (
                    <DocumentCard
                      key={doc.id}
                      doc={doc}
                      progress={progress}
                      color="stage-5"
                      delay={i * 50}
                      surface="bg-page-bg hover:bg-card"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PageDownloads items={documentsByPage.documents} color="stage-5" />

      <StageNav
        prev={{ to: nav[3].to, label: nav[3].label }}
        next={{ to: nav[5].to, label: nav[5].label }}
      />
    </div>
  );
}
