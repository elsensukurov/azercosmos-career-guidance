import { potentialQuestions } from "../data/potentialQuestions";
import useNotes from "../worksheets/useNotes";
import StageLock from "../components/StageLock";
import CoursePages from "../components/CoursePages";
import { touchFeedback } from "../interactions/touchFeedback";
import { useAuth } from "../auth/AuthContext";
import { request } from "../worksheets/api";
import { stageEdit, pending, flush, local, keep } from "../worksheets/sync";
import { Review } from "../components/Review";
import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, CloudOff, Loader2 } from "lucide-react";
import AiSummary from "../components/AiSummary";
import { documentById } from "../data/documents";
import { stageClasses } from "../config/colors";
import { getStageMetaFromPath } from "../config/stageMeta";
import worksheetLabels from "../../shared/worksheet-labels.js";
import {
  NoBackend,
  countFilled,
  fetchAnswers,
  isFillable,
  percent,
  worksheets,
} from "../worksheets/api";

// ─────────────────────────────────────────────────────────────────────────
// A worksheet inside the site: each page is an image of the PDF page with
// fill-in fields placed over its blanks (positions from
// shared/worksheet-fields.js). Saved responses can be printed from the portfolio.
//
// Admins can open /worksheets/<id>?student=<userId> to read a student's
// answers (read-only).
// ─────────────────────────────────────────────────────────────────────────

function PotentialNotes() {
  const [answers] = useNotes("potential");
  if (!potentialQuestions.some((_, index) => answers[index]?.trim())) return null;
  return (
    <details className="mb-6 rounded-2xl border border-line bg-paper p-5 text-ink print:hidden">
      <summary className="cursor-pointer font-semibold">A short exercise · Your private answers</summary>
      <dl className="mt-4 space-y-4">
        {potentialQuestions.map((question, index) => answers[index]?.trim() && (
          <div key={question}>
            <dt className="font-semibold">{question}</dt>
            <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{answers[index]}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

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
        {checked && (
          <Check
            strokeWidth={3}
            className="h-[85%] w-[85%]"
            aria-hidden="true"
          />
        )}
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
  return field.type === "textarea" ? (
    <textarea {...props} />
  ) : (
    <input type="text" autoComplete="off" {...props} />
  );
}

function SaveStatus({ status, error }) {
  const map = {
    loading: [
      <Loader2 key="i" size={14} className="animate-spin" />,
      "Loading…",
    ],
    pending: [
      <Loader2 key="i" size={14} className="animate-spin" />,
      "Saving…",
    ],
    saving: [<Loader2 key="i" size={14} className="animate-spin" />, "Saving…"],
    saved: [<Check key="i" size={14} />, "All changes saved"],
    ready: [<Check key="i" size={14} />, "Answers save automatically"],
    error: [
      <CloudOff key="i" size={14} />,
      "Saved on device · waiting to sync",
    ],
    volatile: [
      <CloudOff key="i" size={14} />,
      "Keep this page open until saved",
    ],
    local: [
      <CloudOff key="i" size={14} />,
      "Local preview (responses are not saved)",
    ],
    readonly: [null, "Read-only"],
    read: [null, "Reading material"],
    failed: [
      <CloudOff key="i" size={14} />,
      error || "Unable to load your answers",
    ],
  };
  const [icon, text] = map[status] || map.ready;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        status === "error" || status === "failed"
          ? "text-[#9b1c1d]"
          : status === "saved"
            ? "rounded-full bg-[#e1f4e8] px-3 py-1.5 text-[#21633e]"
            : "text-slate"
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
  const { state, hash } = useLocation();
  const [params] = useSearchParams();
  const studentId = params.get("student");
  const doc = documentById[docId];
  const sheet = worksheets[docId];
  const fillable = isFillable(docId);

  const [answers, setAnswers] = useState({});
  const [status, setStatus] = useState(fillable ? "loading" : "read");
  const [error, setError] = useState("");
  const [student, setStudent] = useState(null);
  const [edits, setEdits] = useState(0);
  const single = docId === "03-self-perception-worksheet";
  const [zoom, setZoom] = useState(100);
  const [panelMode, setPanelMode] = useState("list");
  const [activeId, setActiveId] = useState(null);

  const answersRef = useRef({});
  const { user } = useAuth();
  const owner = user.id;
  const topic = "doc:" + docId;
  const [record, setRecord] = useState(null);
  const positionKey =
    "azc-page:" + owner + ":" + docId + (studentId ? ":" + studentId : "");
  const [page, setPage] = useState(() => local(positionKey, 0));
  const moved = useRef(false);
  function remember(index) {
    moved.current = true;
    keep(positionKey, index);
    setPage(index);
    if (!studentId && !user.dev) stageEdit(owner, "page:" + docId, { index });
  }
  useEffect(() => {
    let alive = true;
    if (!doc || !sheet) return;
    if (!studentId && !user.dev) {
      if (!pending(owner, "page:" + docId))
        request("/api/worksheets?learning=1")
          .then((data) => {
            const index = data["page:" + docId]?.index;
            if (alive && index != null && !moved.current) {
              keep(positionKey, index);
              setPage(index);
            }
          })
          .catch(() => {});
    }
    if (!fillable) {
      setStatus("read");
      return () => {
        alive = false;
      };
    }
    let loaded = false;
    const onSync = ({ detail: d }) => {
      if (
        !alive ||
        !loaded ||
        studentId ||
        d.owner !== owner ||
        d.topic !== topic
      )
        return;
      setStatus(d.status);
      if (d.status === "error") setError(d.detail);
      if (d.status === "saved")
        setRecord((old) => ({
          ...old,
          updatedAt: d.detail.updatedAt,
          review:
            old?.review?.decision && old.updatedAt !== d.detail.updatedAt
              ? { ...old.review, decision: "updated", score: null }
              : old?.review,
        }));
    };
    window.addEventListener("learning-sync", onSync);
    const leave = () => {
      if (!studentId) flush(owner, topic);
    };
    window.addEventListener("pagehide", leave);
    const draft = studentId ? null : pending(owner, topic);
    setStatus("loading");
    fetchAnswers(docId, studentId)
      .then((data) => {
        if (!alive) return;
        const next = {
          ...data.answers,
          ...draft?.patch,
          ...(!studentId && pending(owner, topic)?.patch),
        };
        answersRef.current = next;
        setAnswers(next);
        loaded = true;
        setStudent(data.student);
        setRecord(data);
        setStatus(
          data.readOnly
            ? "readonly"
            : pending(owner, topic)
              ? "pending"
              : "ready",
        );
      })
      .catch((err) => {
        if (!alive) return;
        if (err instanceof NoBackend && user.dev) setStatus("local");
        else {
          setError(err.message);
          setStatus("failed");
        }
      });
    return () => {
      alive = false;
      window.removeEventListener("learning-sync", onSync);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [
    docId,
    studentId,
    owner,
    topic,
    fillable,
    user.dev,
    positionKey,
    doc,
    sheet,
  ]);
  function update(id, value) {
    if (studentId || record?.lockedBy) return;
    const next = { ...answersRef.current, [id]: value };
    answersRef.current = next;
    setAnswers(next);
    setEdits((n) => n + 1);
    if (!user.dev) stageEdit(owner, topic, { [id]: value });
  }
  const loading = status === "loading";
  useEffect(() => {
    if (!sheet || sheet.course || loading || moved.current) return;
    // Explicit entry points take priority over the last saved page.
    if (single && hash !== "#answers") return;
    if (hash === "#overview") return;
    if (hash === "#answers") {
      document.querySelector("#legacy-0 .ws-field")?.scrollIntoView({
        block: "center",
        behavior: "instant",
      });
      return;
    }
    if (!page) return;
    const node = document.getElementById("legacy-" + page);
    if (node) node.scrollIntoView({ block: "start" });
  }, [sheet, page, loading, hash, single]);
  if (!doc || !sheet) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center md:px-8">
        <h1 className="font-display text-2xl font-bold text-ink">
          Worksheet not found
        </h1>
        <Link
          to="/documents"
          className="mt-4 inline-block text-stage-2 underline"
        >
          See all documents
        </Link>
      </section>
    );
  }

  if (record?.lockedBy && !state?.portfolio) {
    return <section className="mx-auto max-w-3xl px-5 py-12"><StageLock required={record.lockedBy} /></section>;
  }
  const readOnly = Boolean(record?.lockedBy) || ![
    "ready",
    "pending",
    "saving",
    "saved",
    "error",
    "volatile",
    "local",
  ].includes(status);
  const filled = countFilled(answers);
  const pct = percent(filled, sheet.fieldCount);
  let back = { to: doc.stagePath, label: doc.stage };
  if (state?.fromBooks || (fillable && !studentId)) {
    back = {
      to:
        doc.stagePath +
        (fillable ? "?book=workbook#books" : "?book=student#books"),
      label: fillable ? "Workbook" : "Student Book",
    };
  }
  if (state?.fromGetStarted) back = { to: "/get-started", label: "Get Started" };
  if (student) {
    back = { to: "/admin/progress", label: "Progress" };
  } else if (state?.fromDirectory) {
    back = { to: state.directory || "/documents", label: "Documents" };
  }
  if (state?.portfolio && studentId)
    back = {
      to: "/profile?student=" + encodeURIComponent(studentId),
      label: "portfolio",
    };
  if (state?.portfolio && !studentId)
    back = { to: "/profile", label: "portfolio" };
  const stageMeta = getStageMetaFromPath(doc.stagePath);
  const stageTone = stageClasses[stageMeta.color] ?? stageClasses["stage-2"];

  const lightHero = ["stage-3", "stage-4"].includes(stageMeta.color);
  const heroText = lightHero ? "text-ink" : "text-white";
  const heroMuted = lightHero ? "text-ink/85" : "text-white/90";
  const titleParts =
    docId === "03-self-perception-worksheet" ? doc.title.split(" & ") : [];

  return (
    <div className="figma-worksheet-page bg-page-bg bg-space-grid" data-self={single || undefined}>
      {/* Stage-colored worksheet hero */}
      <section className={`figma-worksheet-hero ${stageTone.bg} ${heroText}`}>
        <div
          className={`figma-worksheet-hero-inner mx-auto grid max-w-7xl gap-6 px-5 py-8 md:items-center md:px-8 lg:gap-14 ${fillable ? "md:grid-cols-[minmax(0,1fr)_43%]" : "md:grid-cols-[minmax(0,1fr)_29%]"}`}
        >
          <div className={fillable ? "max-w-3xl" : "max-w-xl"}>
            <Link
              to={back.to}
              {...touchFeedback}
              className="group inline-flex min-h-11 items-center rounded-full touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold motion-safe:transition-colors ${
                  lightHero
                    ? "border-ink/20 bg-white/25 group-engaged:bg-white/50"
                    : "border-white/40 bg-navy/25 group-engaged:bg-navy/45"
                }`}
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Back to {back.label}
              </span>
            </Link>
            <h1
              className={`mt-3 font-display font-bold leading-[1.03] tracking-tight ${fillable ? "text-3xl lg:text-[clamp(2.5rem,4vw,4.5rem)]" : "text-3xl lg:text-4xl"}`}
            >
              {titleParts.length === 2 ? (
                <>
                  {titleParts[0]} &amp;
                  <span className="block font-normal">{titleParts[1]}</span>
                </>
              ) : (
                doc.title
              )}
            </h1>
            <p className={`mt-3 max-w-xl text-sm md:text-base ${heroMuted}`}>
              {doc.description}
            </p>
            {fillable && (
              <>
                <div className="mt-6 max-w-lg">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="font-display text-xl font-bold">
                      {filled} of {sheet.fieldCount}{" "}
                      <span className={`ml-1 text-sm font-normal ${heroMuted}`}>
                        answers filled in
                      </span>
                    </span>
                    <span className="font-display text-sm font-bold">
                      {pct}%
                    </span>
                  </div>
                  <div
                    className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/35"
                    aria-hidden="true"
                  >
                    <div
                      className={`h-full rounded-full motion-safe:transition-[width] ${lightHero ? "bg-ink" : "bg-white"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                {!readOnly && (
                  <a
                    href="#worksheet-pages"
                    {...touchFeedback}
                    className="continue-action mt-6 inline-flex min-h-11 items-center gap-3 rounded-full bg-white py-1.5 pl-5 pr-1.5 font-display text-sm font-semibold text-ink shadow-sm"
                  >
                    Continue answering
                    <span className="grid size-8 place-items-center rounded-full bg-stage-1 text-white">
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </a>
                )}
              </>
            )}
          </div>

          <div className="figma-worksheet-hero-image overflow-hidden rounded-[22px] border border-white/20 bg-white/10 shadow-2xl md:rounded-[30px]">
            <img
              src={stageMeta.hero?.src}
              alt={stageMeta.hero?.alt || ""}
              className={`figma-worksheet-photo w-full object-cover ${fillable ? "aspect-[1.3] md:aspect-[1.08]" : "aspect-[1.45]"}`}
              style={{ objectPosition: stageMeta.hero?.position || "center" }}
            />
          </div>
        </div>
      </section>

      {/* sticky toolbar */}
      <div className="figma-worksheet-toolbar sticky top-[var(--header-height)] z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-2.5 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate font-display text-sm font-bold text-ink">
              {doc.title}
            </span>
            {fillable && (
              <span className="shrink-0 text-xs font-medium text-slate">
                {filled}/{sheet.fieldCount} filled
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SaveStatus status={status} error={error} />
            {single && (
              <div className="flex rounded-full bg-page-bg p-1 text-[13px]" role="group" aria-label="Worksheet zoom">
                {[100,125,150,200].map(value => (
                  <button key={value} type="button" aria-pressed={zoom === value}
                    onClick={() => setZoom(value)}
                    className="rounded-full px-3 py-2 aria-pressed:bg-white aria-pressed:shadow-sm">
                    {value}%
                  </button>
                ))}
              </div>
            )}
            {fillable && !sheet.course && !single && (
              <div
                className="inline-flex rounded-full border border-line bg-page-bg p-0.5 text-xs font-medium"
                role="group"
                aria-label="Answer view"
              >
                <button
                  type="button"
                  onClick={() => setPanelMode("list")}
                  aria-pressed={panelMode === "list"}
                  className={`rounded-full px-3 py-1 transition-colors ${panelMode === "list" ? "bg-ink text-paper" : "text-slate hover:text-ink"}`}
                >
                  List
                </button>
                <button
                  type="button"
                  onClick={() => setPanelMode("page")}
                  aria-pressed={panelMode === "page"}
                  className={`rounded-full px-3 py-1 transition-colors ${panelMode === "page" ? "bg-ink text-paper" : "text-slate hover:text-ink"}`}
                >
                  Page
                </button>
              </div>
            )}
            {fillable && (
              <div className="flex items-center gap-2">
                <div
                  className="h-1.5 w-16 overflow-hidden rounded-full bg-page-bg sm:w-24"
                  role="progressbar"
                  aria-label="Answers filled in"
                  aria-valuenow={pct}
                  aria-valuetext={`${filled} of ${sheet.fieldCount} answers filled in (${pct}%)`}
                >
                  <div
                    className={`h-full rounded-full motion-safe:transition-[width] ${stageTone.bg}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span
                  className="text-xs font-bold tabular-nums text-ink"
                  aria-hidden="true"
                >
                  {pct}%
                </span>
              </div>
            )}
          </div>
        </div>
        {student && (
          <div className="bg-navy text-white">
            <p className="mx-auto max-w-7xl px-5 py-2 text-xs md:px-8">
              Viewing responses from <b>{student.name || student.email}</b>
              {student.name ? ` (${student.email})` : ""} (read-only).
            </p>
          </div>
        )}
      </div>

      {record && (
        <div className="mx-auto max-w-5xl px-5">
          <Review key={docId + ":" + studentId} student={student?.id} doc={docId} record={record} />
        </div>
      )}
      {status === "failed" && (
        <button
          className="block mx-auto p-3 underline"
          onClick={() => window.location.reload()}
        >
          Retry loading responses
        </button>
      )}
      <p className="ws-print-note hidden p-10 text-center">
        To print saved responses, open My Profile and select View in your
        portfolio.
      </p>
      <div
        id="worksheet-pages"
        className="mx-auto [overflow-anchor:none] max-w-7xl scroll-mt-40 px-4 py-8 md:px-8 md:py-10"
      >
        {docId === "03-self-perception-worksheet" && !studentId && !readOnly && <PotentialNotes />}
        {sheet.course ? (
          <CoursePages
            key={docId}
            pageIndex={page}
            remember={remember}
            sheet={sheet}
            answers={answers}
            readOnly={readOnly}
            update={update}
          />
        ) : (
          <div
            className={
              fillable && (single || panelMode === "list")
                ? "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
                : ""
            }
          >
            <div className="ws-pages min-w-0 overflow-x-auto">
              <div
                className={`mx-auto space-y-6 ${fillable ? "max-w-[880px]" : "max-w-[840px]"}`}
              >
                {(single ? sheet.pages.slice(0,1) : sheet.pages).map((page, pi) => (
                  <div
                    key={pi}
                    id={"legacy-" + pi}
                    onFocusCapture={() => remember(pi)}
                    className={`scroll-mt-48 ws-page relative select-none overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-black/10 ${
                      readOnly ? "ws-readonly" : ""
                    }`}
                    style={{ aspectRatio: `1 / ${page.aspect}`, width: single ? zoom + "%" : undefined }}
                    onContextMenu={(e) => {
                      if (!(
                        e.target instanceof HTMLInputElement ||
                        e.target instanceof HTMLTextAreaElement
                      ))
                        e.preventDefault();
                    }}
                  >
                    <img
                      src={`/worksheet-pages/${docId}/${pi + 1}.webp`}
                      alt={`${doc.title}, page ${pi + 1} of ${sheet.pages.length}`}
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

            {fillable && (single || panelMode === "list") && (
              <aside
                aria-label="Your answers"
                className="rounded-3xl border border-line bg-paper p-5 shadow-sm lg:sticky lg:top-40"
              >
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-line">
                  <h2 className="font-display text-base font-bold text-ink">
                    Your answers
                  </h2>
                  {single && (
                    <div className="rounded-full bg-page-bg p-1 text-xs" role="group" aria-label="Answer view">
                      {["list", "page"].map(mode => (
                        <button key={mode} type="button" aria-pressed={panelMode === mode}
                          onClick={() => setPanelMode(mode)}
                          className="rounded-full px-3 py-2 capitalize aria-pressed:bg-white aria-pressed:shadow-sm">
                          {mode}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 max-h-[62vh] space-y-3 overflow-y-auto pr-1">
                  {sheet.pages
                    .flatMap((p, pi) =>
                      p.fields.map((f) => ({ ...f, page: pi + 1 })),
                    )
                    .map((f, idx) => {
                      if (single && panelMode === "page" && f.page !== 1) return null;
                      const prompt = single ? ({
                        "p1-f7": "First role",
                        "p1-f8": `As a ${answers["p1-f7"] || "…"}, I am`,
                        "p1-f9": "Second role",
                        "p1-f10": `As a ${answers["p1-f9"] || "…"}, I am`,
                      }[f.id] || (f.page === 2 ? "Top five traits · " + f.id.slice(-1) : worksheetLabels[docId]?.[f.id])) : worksheetLabels[docId]?.[f.id];
                      const label =
                        prompt && prompt.length > 2
                          ? prompt
                          : `Page ${f.page} · Question ${idx + 1}`;
                      const val = answers[f.id];
                      const isActive = activeId === f.id;
                      return (
                        <div
                          key={f.id}
                          onFocusCapture={() => remember(single ? 0 : f.page - 1)}
                          className={`rounded-2xl border p-3 transition-colors ${
                            isActive
                              ? "border-stage-2 bg-stage-2/5 ring-2 ring-stage-2/15"
                              : "border-line bg-page-bg"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stage-2/15 font-display text-[11px] font-bold text-stage-2">
                              {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium leading-snug text-ink">
                                {label}
                              </p>
                              {f.type === "checkbox" ? (
                                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-slate">
                                  <input
                                    type="checkbox"
                                    checked={val === true}
                                    disabled={readOnly}
                                    onFocus={() => setActiveId(f.id)}
                                    onChange={(e) =>
                                      update(f.id, e.target.checked)
                                    }
                                    className="h-4 w-4 rounded border-line text-stage-2 focus:ring-stage-2"
                                  />
                                  {val === true ? "Checked" : "Unchecked"}
                                </label>
                              ) : (
                                <textarea
                                  value={val ?? ""}
                                  readOnly={readOnly}
                                  rows={single ? 1 : 3}
                                  aria-label={label}
                                  maxLength={2000}
                                  placeholder="Tap to answer"
                                  data-filled={Boolean(val?.trim())}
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
        )}

        {["ready", "pending", "saving", "saved", "error", "readonly"].includes(
          status,
        ) && (
          <div className={single ? "mt-14" : "mx-auto mt-8 max-w-4xl"}>
            <AiSummary
              className={single ? "self-summary" : ""}
              docId={docId}
              userId={student ? studentId : undefined}
              edits={edits}
              busy={["pending", "saving", "error"].includes(status)}
              color={stageMeta.color}
            />
          </div>
        )}
      </div>
    </div>
  );
}
