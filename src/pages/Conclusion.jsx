import { useCallback, useEffect, useRef, useState } from "react";
import { Check, CloudOff, Download, Loader2, RefreshCw } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav, site } from "../config/site";
import PageDownloads from "../components/PageDownloads";
import { documentsByPage } from "../data/documents";
import { NoBackend, fetchPlan, savePlan } from "../worksheets/api";

const PLAN_PROMPTS = [
  { key: "direction", label: "What direction feels most worth exploring right now, and why?" },
  { key: "practical", label: "What did the practical phase confirm or change about that direction?" },
  { key: "route", label: "Which training route fits that direction and your situation best?" },
  { key: "action", label: "What is the one concrete thing you'll do in the next month?" },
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
        <CloudOff size={14} aria-hidden="true" /> Local preview — stored in browser only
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
      setError(err.message || "Couldn't save your plan.");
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
          setStatus("saving");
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
            setError(err.message || "Couldn't migrate your local plan.");
            setStatus("error");
          }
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
        setStatus("ready");
      })
      .catch((err) => {
        if (!alive) return;
        if (err instanceof NoBackend) {
          const fallback = localDraft || EMPTY_PLAN;
          planRef.current = fallback;
          setPlan(fallback);
          setStatus("local");
        } else {
          setError(err.message || "Couldn't load your plan.");
          setStatus("error");
        }
      });

    return () => {
      alive = false;
    };
  }, [storeKey]);

  useEffect(() => {
    const leave = () => {
      if (dirty.current && canSave.current) {
        dirty.current = false;
        savePlan(planRef.current, { keepalive: true }).catch(() => {});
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


  const downloadPlan = () => {
    const studentName = user?.name || user?.email || "Student";
    const body = PLAN_PROMPTS.map((item) => `${item.label}\n${plan[item.key] || ""}`).join("\n\n");
    const content = `My one-page plan\n${studentName}\n\n${body}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "one-page-plan.txt";
    a.click();
    URL.revokeObjectURL(url);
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
      <PageHero lines={["Bring it all", "together."]} accentIndex={1} color="stage-6" subtitle="Turn it all into one plan." image={site.heroImages.conclusion} />

      <section>
        <div className="mx-auto max-w-4xl px-5 py-12 md:px-8 md:py-16">
          <Reveal as="p" className="font-display text-2xl font-bold leading-snug tracking-tight text-ink md:text-4xl">
            You don't need certainty — <span className="text-stage-6">you need a next step.</span>
          </Reveal>

          <h2 className="mt-10 font-display text-2xl font-bold text-ink">Write your one-page plan</h2>
          <p className="mt-2 text-sm text-slate">
            Use what you collected in the earlier stages to answer these in a few sentences each.
          </p>

          <Reveal className="mt-6 overflow-hidden rounded-3xl border border-line bg-paper shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-stage-6 px-7 py-6 text-white">
              <div>
                <h3 className="font-display text-2xl font-bold">My one-page plan</h3>
                <p className="mt-0.5 text-sm text-white/80">{user?.name || user?.email || "Student"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={downloadPlan}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-display text-xs font-bold text-stage-6 shadow-sm hover:bg-white/90"
                >
                  <Download size={14} aria-hidden="true" /> Download plan
                </button>
                <PlanSaveStatus status={status} error={error} onRetry={flush} />
              </div>
            </div>
            <div className="grid divide-y divide-line md:grid-cols-2 md:divide-x">
              {PLAN_PROMPTS.map((item) => (
                <div key={item.key} className="p-6">
                  <label htmlFor={`plan-${item.key}`} className="block font-display text-sm font-semibold leading-snug text-ink">
                    {item.label}
                  </label>
                  <textarea
                    id={`plan-${item.key}`}
                    rows={3}
                    maxLength={4000}
                    disabled={status === "loading"}
                    value={plan[item.key] || ""}
                    onChange={(e) => updatePlan(item.key, e.target.value)}
                    placeholder="Write a few sentences…"
                    className="mt-3 w-full resize-none rounded-xl border border-line bg-page-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-slate/60 focus:border-stage-6 focus:outline-none disabled:opacity-60"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Full-width stage quote band */}
      <section className="bg-stage-6 py-14 text-white md:py-16">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <Reveal as="blockquote" className="font-display text-2xl font-medium leading-snug md:text-3xl">
            “Plans change, and that's expected — you can come back to any stage as new information comes in.”
          </Reveal>
        </div>
      </section>

      <PageDownloads items={documentsByPage.conclusion} color="stage-6" />
      <StageNav prev={{ to: nav[4].to, label: nav[4].label }} next={{ to: "/", label: "Back to your overview" }} />
    </div>
  );
}
