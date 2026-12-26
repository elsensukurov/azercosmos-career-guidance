import { stageMetaByKey } from "../config/stageMeta";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, CloudOff, Download, Loader2, RefreshCw, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import PageDownloads from "../components/PageDownloads";
import { documentsByPage } from "../data/documents";
import { NoBackend, fetchPlan, savePlan } from "../worksheets/api";
import { downloadPlanPdf, planPdfName } from "../worksheets/planPdf";

const PLAN_PROMPTS = [
  { key: "direction", label: "Which career path would you like to investigate further, and why?" },
  { key: "practical", label: "How did your practical experience influence your choice?" },
  { key: "route", label: "Which education or training route best suits your goals and circumstances?" },
  { key: "action", label: "What specific action will you take in the next month?" },
];

const EMPTY_PLAN = { direction: "", practical: "", route: "", action: "" };
const SAVE_DELAY = 800;

function hasContent(plan) {
  return PLAN_PROMPTS.some((p) => typeof plan?.[p.key] === "string" && plan[p.key].trim() !== "");
}

function PlanSaveStatus({ status, error, onRetry }) {
  if (status === "loading") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85" role="status">
        <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading plan…
      </span>
    );
  }
  if (status === "pending" || status === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90" role="status">
        <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Saving…
      </span>
    );
  }
  if (status === "saved" || status === "ready") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90" role="status">
        <Check size={14} aria-hidden="true" /> {status === "saved" ? "All changes saved" : "Saves automatically"}
      </span>
    );
  }
  if (status === "local") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85" role="status">
        <CloudOff size={14} aria-hidden="true" /> Local preview (saved in this browser only)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white" role="alert">
      <CloudOff size={14} aria-hidden="true" />
      <span>{error || "Not saved yet"}</span>
      <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-bold underline">
        <RefreshCw size={12} aria-hidden="true" /> Retry
      </button>
    </span>
  );
}

export default function Conclusion() {
  const { user } = useAuth();
  const storeKey = `azc-one-page-plan-${user?.id || "guest"}`;

  const [plan, setPlan] = useState(EMPTY_PLAN);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [editable, setEditable] = useState(false);
  const [preview, setPreview] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const previewDialog = useRef(null);

  const planRef = useRef(EMPTY_PLAN);
  const dirty = useRef(false);
  const inflight = useRef(false);
  const queued = useRef(false);
  const timer = useRef(null);
  const canSave = useRef(false);

  const flush = useCallback(async () => {
    if (!dirty.current || !canSave.current) return;
    if (inflight.current) {
      queued.current = true;
      return;
    }
    inflight.current = true;
    dirty.current = false;
    setStatus("saving");
    setError("");
    try {
      await savePlan(planRef.current);
      setStatus(dirty.current ? "pending" : "saved");
    } catch (err) {
      dirty.current = true;
      setError(err.message || "Unable to save your plan.");
      setStatus("error");
    } finally {
      inflight.current = false;
      if (queued.current) {
        queued.current = false;
        flush();
      }
    }
  }, []);

  useEffect(() => {
    let alive = true;
    clearTimeout(timer.current);
    dirty.current = false;
    canSave.current = false;
    setEditable(false);
    setStatus("loading");
    setError("");

    let localDraft = null;
    try {
      const raw = localStorage.getItem(storeKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && hasContent(parsed)) {
          localDraft = {
            direction: String(parsed.direction || ""),
            practical: String(parsed.practical || ""),
            route: String(parsed.route || ""),
            action: String(parsed.action || ""),
          };
        }
      }
    } catch {
      // ignore invalid localStorage
    }

    fetchPlan()
      .then(async (data) => {
        if (!alive) return;
        const serverPlan = { ...EMPTY_PLAN, ...(data.plan || {}) };
        canSave.current = !data.readOnly;

        // Safe one-time migration: only migrate localStorage if server has no saved plan yet.
        if (!data.updatedAt && !hasContent(serverPlan) && localDraft && canSave.current) {
          planRef.current = localDraft;
          setPlan(localDraft);
          try {
            await savePlan(localDraft);
            if (!alive) return;
            try {
              localStorage.removeItem(storeKey);
            } catch {
              // ignore
            }
            setStatus("saved");
          } catch (err) {
            if (!alive) return;
            dirty.current = true;
            setError(err.message || "Unable to migrate your local plan.");
            setStatus("error");
          }
          if (alive) setEditable(true);
          return;
        }

        // Server already has authoritative data (or no local draft): clear legacy key.
        if (localDraft && (data.updatedAt || hasContent(serverPlan))) {
          try {
            localStorage.removeItem(storeKey);
          } catch {
            // ignore
          }
        }

        planRef.current = serverPlan;
        setPlan(serverPlan);
        setEditable(!data.readOnly);
        setStatus("ready");
      })
      .catch((err) => {
        if (!alive) return;
        if (err instanceof NoBackend) {
          const fallback = localDraft || EMPTY_PLAN;
          planRef.current = fallback;
          setPlan(fallback);
          setEditable(true);
          setStatus("local");
        } else {
          setError(err.message || "Unable to load your plan.");
          setStatus("error");
        }
      });

    return () => {
      alive = false;
    };
  }, [storeKey, loadAttempt]);

  useEffect(() => {
    const leave = () => {
      if (dirty.current && canSave.current && !inflight.current) {
        dirty.current = false;
        savePlan(planRef.current, { keepalive: true }).catch(() => {});
      } else if (dirty.current && inflight.current) {
        queued.current = true;
      }
    };
    const onVisibility = () => document.visibilityState === "hidden" && leave();
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(timer.current);
      leave();
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);


  const studentName = user?.name || user?.email || "Student";

  useEffect(() => {
    if (preview && !previewDialog.current.open) previewDialog.current.showModal();
  }, [preview]);

  const downloadPlan = async () => {
    setExporting(true);
    setExportError("");
    try {
      const snapshot = { ...planRef.current };
      await downloadPlanPdf(studentName, PLAN_PROMPTS, snapshot);
      setPreview(snapshot);
    } catch {
      setExportError("Unable to create the PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const updatePlan = (key, value) => {
    const next = { ...planRef.current, [key]: value };
    planRef.current = next;
    setPlan(next);
    if (status === "local") {
      try {
        localStorage.setItem(storeKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return;
    }
    if (!canSave.current) return;
    dirty.current = true;
    setStatus("pending");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY);
  };

  return (
    <div className="figma-stage-page bg-page-bg bg-space-grid">
      <PageHero lines={["Bring it all", "together."]} accentIndex={1} color="stage-6" subtitle="Develop a career plan based on your findings." image={stageMetaByKey.conclusion.eventPhoto} />

      <section>
        <div className="stage-content py-12 md:py-16 lg:py-[112px]">
          <Reveal as="p" className="max-w-[910px] font-display text-3xl font-medium leading-[1.08] tracking-tight text-ink lg:text-[62px]">
            Use your findings to identify <span className="text-stage-6">your next step.</span>
          </Reveal>

          <h2 className="mt-14 font-display text-2xl font-bold tracking-tight text-ink lg:mt-[106px] lg:text-[56px]">Write your one-page plan</h2>
          <p className="mt-2 text-sm text-slate">
            Draw on your earlier work to answer each question in a few sentences.
          </p>

          <Reveal className="mt-6 overflow-hidden rounded-[32px] border border-line bg-paper shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-stage-6 px-7 py-6 text-white lg:px-[43px] lg:py-[38px]">
              <div>
                <h3 className="font-display text-2xl font-bold leading-tight tracking-tight lg:text-[46px]">My one-page plan</h3>
                <p className="mt-0.5 text-sm text-white/80">{studentName}</p>
              </div>
              <div className="relative flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={downloadPlan}
                  disabled={exporting || status === "loading" || (!editable && status === "error")}
                  className="inline-flex min-h-11 items-center gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-[18px] font-display text-sm font-medium text-navy shadow-sm hover:bg-white/90 disabled:opacity-65 sm:min-h-12 sm:gap-4 sm:pl-5 sm:text-base"
                >
                  {exporting ? "Creating PDF…" : "Download PDF"}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy text-white sm:size-9">
                    <Download size={16} aria-hidden="true" />
                  </span>
                </button>
                <div className={status === "ready" || status === "saved" ? "sr-only" : ""}>
                  <PlanSaveStatus
                    status={status}
                    error={error}
                    onRetry={() => editable ? flush() : setLoadAttempt((attempt) => attempt + 1)}
                  />
                </div>
                {exportError && <p role="alert" className="text-sm">{exportError}</p>}
              </div>
            </div>
            <div className="grid gap-px bg-line md:grid-cols-2">
              {PLAN_PROMPTS.map((item) => (
                <div key={item.key} className="bg-paper p-6 lg:min-h-[270px] lg:p-10">
                  <label htmlFor={`plan-${item.key}`} className="block max-w-[430px] font-display text-base font-medium leading-snug text-ink lg:text-[21px]">
                    {item.label}
                  </label>
                  <textarea
                    id={`plan-${item.key}`}
                    rows={3}
                    maxLength={4000}
                    disabled={!editable}
                    value={plan[item.key] || ""}
                    onChange={(e) => updatePlan(item.key, e.target.value)}
                    placeholder="Write a few sentences…"
                    className="mt-4 w-full resize-y rounded-xl border border-transparent bg-transparent py-2 text-sm text-stage-2 placeholder:text-slate/75 focus:border-stage-6 focus:bg-page-bg focus:px-2 focus:outline-none disabled:opacity-60 lg:text-base"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <PageDownloads items={documentsByPage.conclusion} color="stage-6" progressImage="/photos/practical-hero.jpg" overallProgress />

      {/* Full-width stage quote band */}
      <section className="bg-stage-6 py-14 text-white md:py-16 lg:py-[112px]">
        <div className="stage-content">
          <Reveal as="blockquote" className="max-w-[920px] font-display text-2xl font-medium leading-tight tracking-tight lg:text-[53px]">
            “Review your plan as you gain experience. Revisit earlier stages when new information affects your decisions.”
          </Reveal>
        </div>
      </section>

      <StageNav next={{ to: "/", label: "Back to your overview" }} />

      <dialog
        ref={previewDialog}
        onClose={() => setPreview(null)}
        aria-label="My one-page plan PDF preview"
        className="m-auto max-h-[90dvh] w-[min(96vw,1377px)] overflow-auto rounded-3xl bg-page-bg text-ink shadow-2xl backdrop:bg-[#02162d]/65"
      >
        <div className="sticky top-0 z-10 flex items-center gap-4 bg-[#022d51] px-5 py-3 text-white">
          <span className="text-sm font-semibold">{planPdfName}</span>
          <span className="text-xs text-[#9bd8ad]">Download started</span>
          <button type="button" aria-label="Close PDF preview" onClick={() => previewDialog.current.close()} className="ml-auto grid size-9 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/25">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {preview && (
          <article className="m-4 overflow-hidden rounded-3xl bg-paper shadow-lg md:m-8">
            <header className="bg-stage-6 p-7 text-white md:p-10">
              <h2 className="font-display text-3xl font-bold md:text-5xl">My one-page plan</h2>
              <p className="mt-2 text-white/85">{studentName}</p>
            </header>
            <div className="grid gap-px bg-line md:grid-cols-2">
              {PLAN_PROMPTS.map(({ key, label }) => (
                <section key={key} className="min-w-0 bg-paper p-7 md:min-h-60 md:p-10">
                  <h3 className="max-w-xs text-lg font-semibold">{label}</h3>
                  <p className={`mt-5 whitespace-pre-wrap break-words text-sm leading-relaxed ${preview[key]?.trim() ? "text-stage-2" : "text-slate"}`}>
                    {preview[key]?.trim() || "Write a few sentences…"}
                  </p>
                </section>
              ))}
            </div>
          </article>
        )}
      </dialog>
    </div>
  );
}
