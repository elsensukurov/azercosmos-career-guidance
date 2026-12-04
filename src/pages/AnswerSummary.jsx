import { touchFeedback } from "../interactions/touchFeedback";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { stageClasses } from "../config/colors";
import { nav, site } from "../config/site";
import { checklistKey, getStartedChecklist, loadChecklist } from "../data/checklists";
import { documentById } from "../data/documents";
import { countFilled, createSummary, fetchPlan, fetchSummary, fillableIds, findNextWorksheet, percent } from "../worksheets/api";
import useProgress from "../worksheets/useProgress";

const careerPhotos = ["practicalPhases", "potential", "getStarted", "training"].map((key) => site.heroImages[key]);

const sectionSpacing = "pt-14 md:pt-20 xl:pt-[122px]";
const sectionHeading = "font-display text-[clamp(30px,4vw,56px)] font-bold leading-[1.04] tracking-[-.045em]";
const sectionGrid = "mt-7 gap-3.5 xl:mt-[43px]";
const surface = "rounded-[30px] bg-paper p-6 shadow-lg xl:p-[35px]";

function DetailList({ title, items, className }) {
  return (
    <div className={`${surface} ${className}`}>
      <h3 className="font-display text-lg font-bold xl:text-[22px]">{title}</h3>
      {items?.length ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {items.map((item) => <li key={item} className="rounded-full border border-line px-4 py-2 text-sm">{item}</li>)}
        </ul>
      ) : <p className="mt-4 text-sm text-slate">More answers can help identify these.</p>}
    </div>
  );
}

function SummaryDetails({ summary }) {
  const highlight = summary.overviewHighlight || "";
  const highlightIndex = highlight ? summary.overview.indexOf(highlight) : -1;
  const actions = summary.actions?.length ? summary.actions : summary.nextSteps?.map((label) => ({ label }));
  return (
    <>
      <p className={`${sectionSpacing} max-w-[1100px] font-display text-[clamp(26px,3.6vw,52px)] font-medium leading-[1.12] tracking-[-.045em]`}>
        {highlightIndex >= 0 ? (
          <>{summary.overview.slice(0, highlightIndex)}<span className="text-stage-2">{highlight}</span>{summary.overview.slice(highlightIndex + highlight.length)}</>
        ) : summary.overview}
      </p>
      <section className={sectionSpacing} aria-labelledby="summary-details-heading">
        <h2 id="summary-details-heading" className={sectionHeading}>Strengths, interests, next steps.</h2>
        <div className={`grid md:grid-cols-6 ${sectionGrid}`}>
          <DetailList title="Strengths" items={summary.strengths} className="md:col-span-3 xl:min-h-[203px]" />
          <DetailList title="Interests" items={summary.interests} className="md:col-span-3 xl:min-h-[203px]" />
          <div className={`${surface} md:col-span-4 xl:min-h-[295px]`}>
            <h3 className="font-display text-lg font-bold xl:text-[22px]">Next steps</h3>
            {actions?.length ? (
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {actions.map(({ label, stage }, index) => {
                  const target = nav.find(({ to }) => to.slice(1) === stage);
                  return (
                    <li key={index}>
                      {target ? (
                        <Link to={target.to} className="flex min-h-[59px] items-center justify-between gap-3 py-3 pr-1 hover:text-stage-2">
                          <span>{label}</span>
                          <span className="flex shrink-0 items-center gap-2 text-xs text-slate md:gap-4">{target.label}<ArrowUpRight size={14} aria-hidden="true" /></span>
                        </Link>
                      ) : <p className="py-4">{label}</p>}
                    </li>
                  );
                })}
              </ul>
            ) : <p className="mt-4 text-sm text-slate">Next steps will appear when your answers suggest them.</p>}
          </div>
          <div className="rounded-[30px] bg-stage-3 p-6 text-[#06213a] shadow-lg md:col-span-2 xl:p-[35px]">
            <h3 className="font-display text-lg font-bold xl:text-[22px]">Still open</h3>
            {summary.gaps?.length ? (
              <ul className="mt-4 space-y-3 text-base leading-relaxed">
                {summary.gaps.map((gap) => <li key={gap}>{gap}</li>)}
              </ul>
            ) : <p className="mt-4 text-sm">No open questions identified yet.</p>}
          </div>
        </div>
      </section>
      {summary.careers?.length > 0 && (
        <section className={sectionSpacing} aria-labelledby="summary-careers-heading">
          <h2 id="summary-careers-heading" className={sectionHeading}>Where your answers point.</h2>
          <ul className={`grid sm:grid-cols-2 lg:grid-cols-4 ${sectionGrid}`}>
            {summary.careers.map(({ title, reason }, index) => (
              <li key={index} className="relative flex min-h-[320px] min-w-0 items-end overflow-hidden rounded-[30px] bg-stage-1 xl:min-h-[403px]">
                <img src={careerPhotos[index].src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent from-35% to-[#021428d9]" />
                <div className="relative min-w-0 p-6 text-white">
                  <p className="mb-2 text-[13px] text-white/80">{reason}</p>
                  <h3 className="font-display text-[clamp(20px,1.8vw,26px)] font-bold leading-[1.08] tracking-tight">{title}</h3>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function StageProgress({ progress }) {
  const { user } = useAuth();
  const [plan, setPlan] = useState(null);
  const checks = loadChecklist(checklistKey(user?.id, "get-started"));
  const stageEntries = {
    "/get-started": [{
      filled: getStartedChecklist.filter((_, index) => checks[index] === true).length,
      total: getStartedChecklist.length,
    }],
    "/conclusion": plan ? [{ filled: countFilled(plan), total: Object.keys(plan).length }] : [],
  };

  useEffect(() => {
    let active = true;
    fetchPlan()
      .then(({ plan }) => { if (active) setPlan(plan); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <section className={sectionSpacing} aria-labelledby="summary-stages-heading">
      <h2 id="summary-stages-heading" className={sectionHeading}>Stage by stage.</h2>
      <ul className={`divide-y divide-line border-y border-line ${sectionGrid}`}>
        {nav.map(({ to, label, color }) => {
          const entries = stageEntries[to] ?? fillableIds
            .filter((id) => documentById[id].stagePath === to)
            .map((id) => progress?.[id]);
          const filled = entries.reduce((sum, entry) => sum + (entry?.filled ?? 0), 0);
          const total = entries.reduce((sum, entry) => sum + (entry?.total ?? 0), 0);
          const complete = total > 0 && filled >= total;
          const pct = complete ? 100 : Math.min(99, percent(filled, total));
          const status = !total ? "Unavailable" : complete ? "Complete" : filled ? `${pct}%` : "Not started";
          const accent = stageClasses[color].bg;
          return (
            <li key={to}>
              <Link to={to} className="grid min-h-[76px] grid-cols-[1fr_auto] items-center gap-4 hover:text-stage-2 md:grid-cols-[minmax(155px,32fr)_minmax(0,54fr)_minmax(90px,11fr)] md:gap-6">
                <span className="flex items-center gap-3.5 text-base font-medium xl:text-[21px]"><span className={`size-2.5 shrink-0 rounded-full ${accent}`} />{label}</span>
                <span className="hidden h-[3px] overflow-hidden rounded-full bg-line md:block" aria-hidden="true">
                  <span className={`block h-full ${accent}`} style={{ width: `${pct}%` }} />
                </span>
                <span className="text-right text-sm text-slate">{status}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function asOf(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toDateString() === new Date().toDateString()
    ? "Updated today."
    : `Updated ${date.toLocaleDateString(undefined, { dateStyle: "medium" })}.`;
}

export default function AnswerSummary() {
  const progress = useProgress();
  const [data, setData] = useState();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const heroPhoto = site.heroImages.conclusion;
  const next = findNextWorksheet(progress);
  const summary = data?.summary;
  const date = asOf(data?.generatedAt);
  const loading = data === undefined;
  const canGenerate = data && data.available !== false && ["none", "stale"].includes(data.status);

  useEffect(() => {
    let active = true;
    fetchSummary()
      .then((result) => { if (active) setData(result); })
      .catch(() => {
        if (!active) return;
        setData(null);
        setError("The summary couldn’t be loaded. Please try reloading the page.");
      });
    return () => { active = false; };
  }, []);

  async function generate() {
    setWorking(true);
    setError("");
    try {
      const result = await createSummary();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setWorking(false);
    }
  }

  const subtitle = summary?.worksheetCount
    ? `Written from ${summary.worksheetCount} of ${fillableIds.length} worksheets, in the language you answered in.`
    : summary ? "Written from your saved answers, in the language you answered in."
      : "See what your worksheet answers say about your strengths, interests and next steps.";

  return (
    <div className="bg-page-bg text-ink">
      <section className="bg-stage-1 text-white">
        <div className="stage-content summary-hero-inner grid items-center gap-7 py-10 md:grid-cols-[1.174fr_1fr] md:gap-[min(5vw,72px)] xl:min-h-[621px] xl:py-[43px]">
          <div className="min-w-0 xl:pt-8">
            <h1 className="font-display text-[clamp(38px,13.33vw,52px)] md:text-[clamp(44px,6.7vw,96.48px)] font-bold leading-[.92] tracking-[-.055em]">
              What your<br />answers
              <span className="block font-light tracking-[-.05em]">show so far.</span>
            </h1>
            <p className="mt-6 max-w-[427px] text-[clamp(16px,1.35vw,20px)] leading-[1.5] text-white/85 xl:mt-[29px]">{subtitle} {date}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3 xl:mt-[58px]">
              <Link to={next ? `/worksheets/${next.doc.id}` : "/documents"} {...touchFeedback} className="continue-action inline-flex min-h-[50px] items-center gap-3 rounded-full bg-white py-1.5 pl-4 pr-1.5 font-display text-sm font-semibold text-[#06213a] xl:min-h-[60px] xl:pl-7">
                {next ? "Continue worksheet" : "View documents"}
                <span className="grid size-9 place-items-center rounded-full bg-stage-1 text-white xl:size-11"><ArrowRight size={17} aria-hidden="true" /></span>
              </Link>
              <button type="button" onClick={() => window.dispatchEvent(new Event("open-career-chat"))} className="min-h-[50px] rounded-full border border-white/30 bg-white/5 px-4 text-sm hover:bg-white/15 xl:min-h-[60px] xl:px-7">Ask the helper</button>
            </div>
          </div>
          <img src={heroPhoto.src} alt={heroPhoto.alt} fetchPriority="high" className="aspect-[571/535] w-full rounded-[30px] object-cover shadow-xl max-md:aspect-auto max-md:h-[min(82vw,320px)] max-md:rounded-[22px]" style={{ objectPosition: heroPhoto.position }} />
        </div>
      </section>
      <div className="bg-[url(/photos/summary-constellations.png)] bg-size-[720px_385px] bg-repeat">
        <div className="stage-content pb-14 md:pb-20 xl:pb-[120px]">
          <div role="status" className="text-sm text-slate">
            {loading && <p className="pt-10">Loading your summary…</p>}
            {error && <p className="pt-10">{error}</p>}
            {!summary && data?.status === "empty" && <p className="pt-10">Save some worksheet answers to create your summary.</p>}
            {data?.available === false && data.status !== "empty" && <p className="pt-10">AI summaries are currently unavailable.</p>}
            {canGenerate && data.status === "stale" && <p className="pt-10">Update your summary for the latest format and saved answers.</p>}
          </div>
          {canGenerate && (
            <button type="button" onClick={generate} disabled={working} className="mt-5 rounded-full bg-stage-1 px-5 py-3 font-display text-sm font-semibold text-white hover:bg-stage-1/90 disabled:opacity-65">
              {working ? "Summarising…" : summary ? "Update summary" : "Summarise my answers"}
            </button>
          )}
          {summary && <SummaryDetails summary={summary} />}
          <StageProgress progress={progress} />
        </div>
      </div>
    </div>
  );
}
