import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, CloudOff, Eye, Loader2 } from "lucide-react";
import AiSummary from "../components/AiSummary";
import { documentById } from "../data/documents";
import { stageClasses } from "../config/colors";
import { getStageMetaFromPath } from "../config/stageMeta";
import worksheetLabels from "../../shared/worksheet-labels.js";
import { NoBackend, countFilled, fetchAnswers, isFillable, percent, saveAnswers, worksheets } from "../worksheets/api";

// ─────────────────────────────────────────────────────────────────────────
// A worksheet inside the site: each page is an image of the PDF page with
// fill-in fields placed over its blanks (positions from
// shared/worksheet-fields.js). Answers save automatically. There is no
// download or print — the PDFs themselves aren't published.
//
// Admins can open /worksheets/<id>?student=<userId> to read a student's
// answers (read-only).
// ─────────────────────────────────────────────────────────────────────────

const ZOOMS = [1, 1.25, 1.5, 2];
const SAVE_DELAY = 800;
const RETRY_DELAY = 5000;

function Field({ field, value, onChange, readOnly, label }) {
  const style = {
    left: `${field.x * 100}%`,
    top: `${field.y * 100}%`,
    width: `${field.w * 100}%`,
    height: `${field.h * 100}%`,
  };

  if (field.type === "checkbox") {
    const checked = value === true;
    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={label}
        disabled={readOnly}
        onClick={() => onChange(field.id, !checked)}
        className={`ws-field ws-check absolute flex items-center justify-center ${checked ? "is-filled" : ""}`}
        style={style}
      >
        {checked && <Check strokeWidth={3} className="h-[85%] w-[85%]" aria-hidden="true" />}
      </button>
    );
  }

  const props = {
    "aria-label": label,
    value: value ?? "",
    readOnly,
    maxLength: 2000,
    onChange: (e) => onChange(field.id, e.target.value),
    className: `ws-field absolute ${value ? "is-filled" : ""}`,
    style,
  };
  return field.type === "textarea" ? <textarea {...props} /> : <input type="text" autoComplete="off" {...props} />;
}

function SaveStatus({ status, error }) {
  const map = {
    loading: [<Loader2 key="i" size={14} className="animate-spin" />, "Loading…"],
    pending: [<Loader2 key="i" size={14} className="animate-spin" />, "Saving…"],
    saving: [<Loader2 key="i" size={14} className="animate-spin" />, "Saving…"],
    saved: [<Check key="i" size={14} />, "All changes saved"],
    ready: [<Check key="i" size={14} />, "Answers save automatically"],
    error: [<CloudOff key="i" size={14} />, "Not saved yet — retrying"],
    local: [<CloudOff key="i" size={14} />, "Local preview — answers aren't saved"],
    readonly: [<Eye key="i" size={14} />, "Read-only"],
    read: [<Eye key="i" size={14} />, "Reading only — nothing to fill in"],
    failed: [<CloudOff key="i" size={14} />, error || "Couldn't load your answers"],
  };
  const [icon, text] = map[status] || map.ready;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        status === "error" || status === "failed" ? "text-[#9b1c1d]" : "text-slate"
      }`}
      role="status"
      aria-live="polite"
      title={status === "error" ? error : undefined}
    >
      {icon}
      {text}
    </span>
  );
}

export default function Worksheet() {
  const { docId } = useParams();
  const [params] = useSearchParams();
  const studentId = params.get("student");
  const doc = documentById[docId];
  const sheet = worksheets[docId];
  const fillable = isFillable(docId);

  const [answers, setAnswers] = useState({});
  const [status, setStatus] = useState(fillable ? "loading" : "read");
  const [error, setError] = useState("");
  const [student, setStudent] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [edits, setEdits] = useState(0);
  const [panelMode, setPanelMode] = useState("list");
  const [activeId, setActiveId] = useState(null);

  const answersRef = useRef({});
  const dirty = useRef(false);
  const inflight = useRef(false);
  const queued = useRef(false);
  const timer = useRef(null);
  const canSave = useRef(false);

  // ── load ───────────────────────────────────────────────────────────────
  useEffect(() => {
    let alive = true;
    clearTimeout(timer.current);
    dirty.current = false;
    canSave.current = false;
    answersRef.current = {};
    setAnswers({});
    setStudent(null);
    setEdits(0);
    if (!fillable) {
      setStatus("read");
      return;
    }
    setStatus("loading");
    fetchAnswers(docId, studentId)
      .then((data) => {
        if (!alive) return;
        answersRef.current = data.answers;
        setAnswers(data.answers);
        setStudent(data.student);
        canSave.current = !data.readOnly;
        setStatus(data.readOnly ? "readonly" : "ready");
      })
      .catch((err) => {
        if (!alive) return;
        if (err instanceof NoBackend) {
          setStatus("local");
        } else {
          setError(err.message);
          setStatus("failed");
        }
      });
    return () => {
      alive = false;
    };
  }, [docId, studentId, fillable]);

  // ── save ───────────────────────────────────────────────────────────────
  const flush = useCallback(async () => {
    if (!dirty.current || !canSave.current) return;
    if (inflight.current) {
      queued.current = true;
      return;
    }
    inflight.current = true;
    dirty.current = false;
    setStatus("saving");
    try {
      await saveAnswers(docId, answersRef.current);
      setStatus(dirty.current ? "pending" : "saved");
    } catch (err) {
      dirty.current = true;
      setError(err.message);
      setStatus("error");
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, RETRY_DELAY);
    } finally {
      inflight.current = false;
      if (queued.current) {
        queued.current = false;
        flush();
      }
    }
  }, [docId]);

  const update = useCallback(
    (id, value) => {
      const next = { ...answersRef.current, [id]: value };
      answersRef.current = next;
      setAnswers(next);
      if (!canSave.current) return;
      setEdits((n) => n + 1);
      dirty.current = true;
      setStatus("pending");
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, SAVE_DELAY);
    },
    [flush],
  );

  // Save straight away when leaving the page or switching tabs.
  useEffect(() => {
    const leave = () => {
      if (dirty.current && canSave.current) {
        dirty.current = false;
        saveAnswers(docId, answersRef.current, { keepalive: true }).catch(() => {});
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
  }, [docId]);

  if (!doc || !sheet) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center md:px-8">
        <h1 className="font-display text-2xl font-bold text-ink">Worksheet not found</h1>
        <Link to="/documents" className="mt-4 inline-block text-stage-2 underline">
          See all documents
        </Link>
      </section>
    );
  }

  const readOnly = !["ready", "pending", "saving", "saved", "error", "local"].includes(status);
  const filled = countFilled(answers);
  const pct = percent(filled, sheet.fieldCount);
  const back = student ? { to: "/admin/progress", label: "Progress" } : { to: doc.stagePath, label: doc.stage };
  const stageMeta = getStageMetaFromPath(doc.stagePath);
  const stageTone = stageClasses[stageMeta.color] ?? stageClasses["stage-2"];

  return (
    <div className="figma-worksheet-page bg-page-bg bg-space-grid">
      {/* Stage-colored worksheet hero */}
      <section className={`figma-worksheet-hero ${stageTone.bg} text-white`}>
        <div className="figma-worksheet-hero-inner mx-auto grid max-w-7xl gap-6 px-5 py-8 md:grid-cols-[minmax(0,1fr)_380px] md:items-center md:px-8 md:py-10">
          <div className="max-w-2xl">
            <Link to={back.to} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-display text-xs font-semibold text-white hover:bg-white/25">
              <ArrowLeft size={14} aria-hidden="true" />
              {back.label}
            </Link>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl">
              {doc.title}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/85 md:text-base">{doc.description}</p>
            {fillable && (
              <>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <span className="font-display text-sm font-bold">
                    {filled} of {sheet.fieldCount} <span className="font-normal text-white/80">answers filled in</span>
                  </span>
                  <div className="h-2 w-40 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Blanks filled in">
                    <div className="h-full rounded-full bg-white transition-all duration-300" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="font-display text-xs font-bold">{pct}%</span>
                </div>
                <div className="mt-5">
                  <a href="#worksheet-pages" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-display text-sm font-semibold text-ink shadow-sm hover:bg-white/90">
                    Continue answering
                  </a>
                </div>
              </>
            )}
          </div>

          <div className="figma-worksheet-hero-image overflow-hidden rounded-[22px] border border-white/20 bg-white/10 shadow-2xl md:rounded-[30px]">
            <img
              src={stageMeta.hero?.src}
              alt={stageMeta.hero?.alt || ""}
              className="figma-worksheet-photo h-[260px] w-full object-cover"
              style={{ objectPosition: stageMeta.hero?.position || "center" }}
            />
          </div>
        </div>
      </section>

      {/* sticky toolbar */}
      <div className="figma-worksheet-toolbar sticky top-[62px] z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-2.5 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate font-display text-sm font-bold text-ink">{doc.title}</span>
            {fillable && (
              <span className="hidden text-xs font-medium text-slate sm:inline">
                {filled}/{sheet.fieldCount} filled
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SaveStatus status={status} error={error} />
            <div className="flex items-center rounded-full border border-line bg-page-bg p-0.5" role="group" aria-label="Zoom">
              {ZOOMS.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoom(z)}
                  className={`rounded-full px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                    zoom === z ? "bg-ink text-paper" : "text-slate hover:text-ink"
                  }`}
                >
                  {Math.round(z * 100)}%
                </button>
              ))}
            </div>
          </div>
        </div>
        {student && (
          <div className="bg-navy text-white">
            <p className="mx-auto max-w-7xl px-5 py-2 text-xs md:px-8">
              Viewing the answers of <b>{student.name || student.email}</b>
              {student.name ? ` (${student.email})` : ""} — read-only.
            </p>
          </div>
        )}
      </div>

      {/* pages + Your answers side panel */}
      <p className="ws-print-note hidden p-10 text-center">Printing is turned off for worksheets.</p>
      <div id="worksheet-pages" className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
        <div className={fillable && panelMode === "list" ? "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]" : ""}>
          <div className="ws-pages min-w-0 overflow-x-auto">
            <div className="mx-auto space-y-6" style={{ width: `calc(min(880px, 100%) * ${zoom})` }}>
              {sheet.pages.map((page, pi) => (
                <div
                  key={pi}
                  className={`ws-page relative select-none overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-black/10 ${
                    readOnly ? "ws-readonly" : ""
                  }`}
                  style={{ aspectRatio: `1 / ${page.aspect}` }}
                  onContextMenu={(e) => {
                    if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) e.preventDefault();
                  }}
                >
                  <img
                    src={`/worksheet-pages/${docId}/${pi + 1}.webp`}
                    alt={`${doc.title} — page ${pi + 1} of ${sheet.pages.length}`}
                    draggable={false}
                    loading={pi === 0 ? "eager" : "lazy"}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  />
                  {page.fields.map((f, fi) => (
                    <div key={f.id} onFocus={() => setActiveId(f.id)}>
                      <Field
                        field={f}
                        value={answers[f.id]}
                        onChange={update}
                        readOnly={readOnly}
                        label={`Page ${pi + 1}, ${f.type === "checkbox" ? "tick box" : "answer"} ${fi + 1} of ${page.fields.length}`}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {fillable && (
            <aside
              aria-label="Your answers"
              className={`rounded-3xl border border-line bg-paper p-5 shadow-sm lg:sticky lg:top-[126px] ${
                panelMode === "page" ? "hidden" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-line">
                <h2 className="font-display text-base font-bold text-ink">Your answers</h2>
                <div className="inline-flex rounded-full border border-line bg-page-bg p-0.5 text-xs font-medium" role="group" aria-label="Answer view">
                  <button
                    type="button"
                    onClick={() => setPanelMode("list")}
                    className={`rounded-full px-3 py-1 transition-colors ${panelMode === "list" ? "bg-ink text-paper" : "text-slate hover:text-ink"}`}
                  >
                    List
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelMode("page")}
                    className={`rounded-full px-3 py-1 transition-colors ${panelMode === "page" ? "bg-ink text-paper" : "text-slate hover:text-ink"}`}
                  >
                    Page
                  </button>
                </div>
              </div>

              <div className="mt-4 max-h-[62vh] space-y-3 overflow-y-auto pr-1">
                {sheet.pages
                  .flatMap((p, pi) => p.fields.map((f) => ({ ...f, page: pi + 1 })))
                  .map((f, idx) => {
                    const prompt = worksheetLabels[docId]?.[f.id];
                    const label = prompt && prompt.length > 2 ? prompt : `Page ${f.page} · Question ${idx + 1}`;
                    const val = answers[f.id];
                    const isActive = activeId === f.id;
                    return (
                      <div
                        key={f.id}
                        className={`rounded-2xl border p-3 transition-colors ${
                          isActive ? "border-stage-2 bg-stage-2/5 ring-2 ring-stage-2/15" : "border-line bg-page-bg"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stage-2/15 font-display text-[11px] font-bold text-stage-2">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium leading-snug text-ink">{label}</p>
                            {f.type === "checkbox" ? (
                              <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-slate">
                                <input
                                  type="checkbox"
                                  checked={val === true}
                                  disabled={readOnly}
                                  onFocus={() => setActiveId(f.id)}
                                  onChange={(e) => update(f.id, e.target.checked)}
                                  className="h-4 w-4 rounded border-line text-stage-2 focus:ring-stage-2"
                                />
                                {val === true ? "Checked" : "Unchecked"}
                              </label>
                            ) : (
                              <textarea
                                value={val ?? ""}
                                readOnly={readOnly}
                                rows={3}
                                maxLength={2000}
                                placeholder="Tap to answer"
                                onFocus={() => setActiveId(f.id)}
                                onChange={(e) => update(f.id, e.target.value)}
                                className="mt-2 w-full resize-y rounded-xl border border-line bg-paper px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-slate/60 focus:border-stage-2 focus:outline-none"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </aside>
          )}
        </div>

        {fillable && panelMode === "page" && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setPanelMode("list")}
              className="rounded-full border border-line bg-paper px-4 py-1.5 font-display text-xs font-semibold text-ink hover:bg-card"
            >
              Show “Your answers” list
            </button>
          </div>
        )}

        {["ready", "pending", "saving", "saved", "error", "readonly"].includes(status) && (
          <div className="mx-auto mt-8 max-w-4xl">
            <AiSummary
              docId={docId}
              userId={student ? studentId : undefined}
              edits={edits}
              busy={["pending", "saving", "error"].includes(status)}
              surface={`${stageTone.bg} shadow-sm`}
              color={stageMeta.color}
              variant="band"
            />
          </div>
        )}
      </div>
    </div>
  );
}
