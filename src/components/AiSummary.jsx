import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RefreshCw, Sparkles } from "lucide-react";
import { stageClasses } from "../config/colors";
import { NoBackend, createSummary, fetchSummary } from "../worksheets/api";

function ListCard({ title, items }) {
  if (!items?.length) return null;
  return (
    <div className="rounded-2xl border border-line bg-page-bg p-4">
      <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.15em] text-slate">{title}</h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-ink marker:text-stage-2">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "";
}

export default function AiSummary({ docId, userId, edits = 0, busy = false, color = "stage-2", title, surface = "bg-paper border border-line shadow-sm", className = "" }) {
  const [state, setState] = useState({ phase: "loading" });
  const running = useRef(false);
  const editsSeen = useRef(edits);
  const latestEdits = useRef(edits);
  useEffect(() => {
    latestEdits.current = edits;
  }, [edits]);
  const c = stageClasses[color] ?? stageClasses["stage-2"];
  const forStudent = Boolean(userId);

  useEffect(() => {
    let alive = true;
    setState({ phase: "loading" });
    editsSeen.current = latestEdits.current;
    fetchSummary(docId, userId)
      .then((data) => alive && setState({ phase: "idle", data }))
      .catch((err) => {
        if (!alive) return;
        setState(err instanceof NoBackend ? { phase: "hidden" } : { phase: "idle", data: null, error: err.message });
      });
    return () => {
      alive = false;
    };
  }, [docId, userId]);

  const generate = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setState((s) => ({ ...s, phase: "working", error: "" }));
    const at = edits;
    try {
      const data = await createSummary(docId, userId);
      editsSeen.current = at;
      setState({ phase: "idle", data });
    } catch (err) {
      setState((s) => ({
        ...s,
        phase: "idle",
        error: err instanceof NoBackend ? "AI summaries need the backend." : err.message,
        empty: err.code === "empty",
      }));
    } finally {
      running.current = false;
    }
  }, [docId, userId, edits]);

  if (state.phase === "hidden") return null;

  const data = state.data;
  const changed = edits > editsSeen.current;
  const summary = data?.summary;
  const working = state.phase === "working";
  const empty = (state.empty || data?.status === "empty") && !changed;
  const outdated = summary && (data.status === "stale" || changed);
  const unavailable = data && data.available === false;
  const single = docId === "03-self-perception-worksheet";
  const heading = title || (docId ? "AI summary of this worksheet" : "AI summary of your worksheets");

  const label = working ? "Summarising…" : summary ? "Update summary" : forStudent ? "Summarise answers" : "Summarise my answers";

  return (
    <section className={`rounded-3xl p-6 ${surface} ${className}`} aria-labelledby={`ai-summary-${docId || "all"}`} aria-busy={working}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${c.iconBg} ${c.text}`}>
            <Sparkles size={18} aria-hidden="true" />
          </span>
          <div>
            <h2 id={`ai-summary-${docId || "all"}`} className="font-display text-lg font-bold text-ink">
              {heading}
            </h2>
            <p className="text-xs text-slate">{single && !forStudent ? "A short read of what your answers show, with ideas for next steps." : "Review the main findings and suggested next steps."}</p>
          </div>
        </div>
        {state.phase !== "loading" && !unavailable && !(empty && !summary) && (
          <button
            type="button"
            onClick={generate}
            disabled={working || busy}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-display text-xs font-bold text-white shadow-xs transition-transform hover:-translate-y-0.5 disabled:opacity-60 ${c.bg} ${c.bgHover}`}
          >
            {working ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : summary ? <RefreshCw size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
            {label}
          </button>
        )}
      </div>

      <div role="status" aria-live="polite">
        {state.phase === "loading" && <p className="mt-4 text-sm text-slate">Loading…</p>}

        {state.phase !== "loading" && !summary && !working && !state.error && (
          <p className="mt-4 text-sm leading-relaxed text-slate">
            {unavailable
              ? "AI summaries are not yet available."
              : empty
                ? forStudent
                  ? "There are no saved responses to summarise."
                  : "Save your responses before requesting a summary."
                : forStudent
                  ? "Get a short summary of what these answers show."
                  : "Get a short summary of what your answers show, with ideas for next steps."}
          </p>
        )}

        {working && !summary && <p className="mt-4 text-sm text-slate">Analysing responses and preparing your summary…</p>}

        {state.error && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-[#fdecec] px-4 py-3 text-sm text-[#9b1c1d]">
            <span className="flex-1">{state.error}</span>
            {!state.empty && !working && (
              <button type="button" onClick={generate} className="font-semibold underline">
                Try again
              </button>
            )}
          </div>
        )}
      </div>

      {summary && (
        <div className={`mt-5 space-y-4 ${working ? "opacity-60 transition-opacity" : "transition-opacity"}`}>
          <div className="rounded-2xl border border-line bg-page-bg p-4">
            <h3 className="font-display text-[11px] font-bold uppercase tracking-[0.15em] text-slate">Overview</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{summary.overview}</p>
            {single && summary.keyPoints?.length > 0 && (
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer">Key points</summary>
                <ul>{summary.keyPoints.map((point, i) => <li key={i}>{point}</li>)}</ul>
              </details>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {!single && <ListCard title="Key points" items={summary.keyPoints} />}
            <ListCard title="Strengths" items={summary.strengths} />
            <ListCard title="Next steps" items={summary.nextSteps} />
            <ListCard title="Still open" items={summary.gaps} />
          </div>
          <p className="text-xs text-slate">
            {outdated ? "The answers have changed since this summary was written. " : ""}
            AI generated this summary from the saved responses{data.generatedAt ? ` on ${formatDate(data.generatedAt)}` : ""}. Check the summary for errors.
          </p>
        </div>
      )}
    </section>
  );
}
