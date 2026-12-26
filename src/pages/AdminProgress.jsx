import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import StudentReview from "../components/StudentReview";
import { documents } from "../data/documents";
import { Download, Search, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import AdminTabs from "../components/AdminTabs";
import AiSummary from "../components/AiSummary";
import { documentById } from "../data/documents";
import { NoBackend, fetchAllProgress, percent } from "../worksheets/api";

// ─────────────────────────────────────────────────────────────────────────
// Admin: every student's progress on every fill-in worksheet. Each cell
// opens that student's answers (read-only).
// ─────────────────────────────────────────────────────────────────────────

const shortTitle = (id) => (documentById[id]?.title || id).split(/ — | – /)[0];

function summarize(student, worksheets) {
  let filled = 0;
  let total = 0;
  let last = null;
  for (const w of worksheets) {
    const p = student.progress[w.id];
    total += w.total;
    filled += p?.filled ?? 0;
    if (p?.updatedAt && (!last || p.updatedAt > last)) last = p.updatedAt;
  }
  return { filled, total, pct: percent(filled, total), last };
}

function downloadCsv(worksheets, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = [
    "email",
    "name",
    "overall %",
    ...worksheets.map((w) => `${shortTitle(w.id)} %`),
    "last activity",
  ];
  const lines = rows.map(({ s, sum }) =>
    [
      s.email,
      s.name,
      sum.pct,
      ...worksheets.map((w) => percent(s.progress[w.id]?.filled ?? 0, w.total)),
      sum.last ? new Date(sum.last).toISOString() : "",
    ]
      .map(esc)
      .join(","),
  );
  const url = URL.createObjectURL(
    new Blob(["﻿" + [header.map(esc).join(","), ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `worksheet-progress-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AdminProgress() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const filterKey = "mentor-filters:" + user.id;
  const [filters] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(filterKey)) || {};
    } catch {
      return {};
    }
  });
  const [query, setQuery] = useState(filters.query ?? "");
  const [summaryFor, setSummaryFor] = useState(null); // student whose AI summary is open
  const summaryRef = useRef(null);

  useEffect(() => {
    if (summaryFor)
      summaryRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
  }, [summaryFor]);

  useEffect(() => {
    fetchAllProgress()
      .then(setData)
      .catch((err) =>
        setError(
          err instanceof NoBackend
            ? "Progress needs the backend (see README)."
            : err.message,
        ),
      );
  }, []);

  const [stage, chooseStage] = useState(filters.stage ?? "");
  const [group, chooseGroup] = useState(filters.group ?? "");
  const [late, onlyLate] = useState(filters.late ?? false);
  useEffect(() => {
    try {
      sessionStorage.setItem(
        filterKey,
        JSON.stringify({ query, stage, group, late }),
      );
    } catch {
      /* Storage is optional. */
    }
  }, [filterKey, query, stage, group, late]);
  useEffect(() => {
    if (group && data && !data.students.some((s) => s.className === group))
      chooseGroup("");
  }, [data, group]);
  const classes = [
    ...new Set(data?.students.map((s) => s.className).filter(Boolean)),
  ].sort();
  const worksheets = useMemo(
    () =>
      data?.worksheets.filter(
        (w) => !stage || documentById[w.id].stage === stage,
      ) ?? [],
    [data, stage],
  );
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.students ?? [])
      .filter(
        (s) =>
          (!group || s.className === group) &&
          (!q || [s.name, s.email].join(" ").toLowerCase().includes(q)),
      )
      .map((s) => {
        const visible = late
          ? worksheets.filter((w) => s.progress[w.id]?.review?.overdue)
          : worksheets;
        return { s, visible, sum: summarize(s, visible) };
      })
      .filter((row) => row.visible.length);
  }, [data, query, group, late, worksheets]);
  function update(id, doc, result) {
    setData((current) => ({
      ...current,
      students: current.students.map((s) => {
        if (s.id !== id) return s;
        if (!doc) return { ...s, ...result };
        return {
          ...s,
          progress: { ...s.progress, [doc]: { ...s.progress[doc], ...result } },
        };
      }),
    }));
  }
  if (user?.role !== "admin") return <Navigate to="/" replace />;

  const all = data
    ? data.students.map((s) => summarize(s, data.worksheets))
    : [];
  const started = all.filter((x) => x.filled > 0).length;
  const avg = all.length
    ? Math.round(all.reduce((n, x) => n + x.pct, 0) / all.length)
    : 0;

  return (
    <div className="bg-page-bg bg-space-grid">
      <section className="figma-admin-layout mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-6">
        <AdminTabs title="Track" accent="progress." />
        <p className="max-w-2xl text-sm text-slate md:text-base">
          Open a student to assign a class or deadline. Select a worksheet to
          review answers. Dates follow Baku time. Clear the date and save to
          remove a deadline.
        </p>

        {data && (
          <p className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full border border-line bg-paper px-3.5 py-1 text-ink">
              {data.students.length} student
              {data.students.length === 1 ? "" : "s"}
            </span>
            <span className="rounded-full border border-line bg-paper px-3.5 py-1 text-ink">
              {started} started
            </span>
            <span className="rounded-full border border-line bg-paper px-3.5 py-1 text-ink">
              {avg}% average completion
            </span>
          </p>
        )}

        <div className="figma-admin-table mt-7 rounded-[24px] border border-line bg-paper p-6 shadow-sm md:rounded-[28px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-ink">
              Student progress
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <label className="relative w-full sm:w-64">
                <span className="sr-only">Search students</span>
                <Search
                  size={15}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search students"
                  className="w-full rounded-full border border-line bg-page-bg py-2 pr-4 pl-9 text-xs text-ink focus:border-stage-2 focus:ring-2 focus:ring-stage-2/20 focus:outline-none"
                />
              </label>
              {data && data.students.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      worksheets,
                      rows.map(({ s }) => ({
                        s,
                        sum: summarize(s, worksheets),
                      })),
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-page-bg px-4 py-2 font-display text-xs font-semibold text-ink hover:bg-card"
                >
                  <Download size={14} aria-hidden="true" /> Download CSV
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3 text-sm">
            <datalist id="class-options">
              {classes.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <select
              className="min-w-0 rounded-xl bg-card p-3"
              aria-label="Group filter"
              value={group}
              onChange={(e) => chooseGroup(e.target.value)}
            >
              <option value="">All groups</option>
              {[...new Set([...classes, group])].filter(Boolean).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              className="min-w-0 rounded-xl bg-card p-3"
              aria-label="Stage filter"
              value={stage}
              onChange={(e) => chooseStage(e.target.value)}
            >
              <option value="">All stages</option>
              {documents.map((g) => (
                <option key={g.category}>{g.category}</option>
              ))}
            </select>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={late}
                onChange={(e) => onlyLate(e.target.checked)}
              />
              Overdue only
            </label>
          </div>
          <p className="mt-4 text-xs text-slate">
            {rows.length} students shown · Percentages count response fields in
            the activities shown. CSV includes the selected stage for these
            students.
          </p>
        </div>

        {summaryFor && (
          <div ref={summaryRef} className="relative mt-4 scroll-mt-4">
            <AiSummary
              key={summaryFor.id}
              className="pr-12"
              userId={summaryFor.id}
              title={`AI summary for ${summaryFor.name || summaryFor.email}`}
            />
            <button
              type="button"
              onClick={() => setSummaryFor(null)}
              className="absolute top-2 right-2 rounded-md p-1.5 text-slate hover:bg-card-icon hover:text-ink"
              aria-label="Close summary"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="mt-4">
          {error && (
            <p className="rounded-md bg-[#fdecec] px-3 py-2.5 text-sm text-[#9b1c1d]">
              {error}
            </p>
          )}
          {!data && !error && (
            <p className="text-sm text-slate">Loading progress…</p>
          )}
          {data && data.students.length === 0 && (
            <p className="text-sm text-slate">
              No student accounts yet. Add students on the{" "}
              <Link to="/admin" className="text-stage-2 underline">
                Accounts
              </Link>{" "}
              tab.
            </p>
          )}
          {data && data.students.length > 0 && (
            <div className="space-y-3">
              {rows.length === 0 && (
                <p>No students match the current filters.</p>
              )}
              {rows.map(({ s, sum, visible }) => (
                <StudentReview
                  key={s.id}
                  s={s}
                  sum={sum}
                  worksheets={visible}
                  update={update}
                  summary={setSummaryFor}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
