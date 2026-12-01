import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { nav } from "../config/site";
import { stageClasses } from "../config/colors";
import { documentsByPage } from "../data/documents";
import useProgress from "../worksheets/useProgress";
import { fillableIds, percent } from "../worksheets/api";
import SupportersGrid from "../components/SupportersGrid";
import Reveal from "../components/Reveal";

const STAGE_CARDS = [
  { key: "getStarted", to: "/get-started", label: "Get Started", color: "stage-1", img: "/images/figma/stage-1.png", darkInk: false },
  { key: "potential", to: "/potential", label: "Potential", color: "stage-2", img: "/images/figma/stage-2.png", darkInk: false },
  { key: "practical", to: "/practical-phases", label: "Practical Phases", color: "stage-3", img: "/images/figma/stage-3.png", darkInk: true },
  { key: "training", to: "/training", label: "Training", color: "stage-4", img: "/images/figma/stage-4.png", darkInk: true },
  { key: "documents", to: "/documents", label: "Documents", color: "stage-5", img: "/images/figma/stage-5.png", darkInk: false },
  { key: "conclusion", to: "/conclusion", label: "Conclusion", color: "stage-6", img: "/images/figma/stage-6.png", darkInk: false },
];

const HERO_CARDS = [
  { role: "Future engineer", img: "/images/figma/hero-center.png", cls: "col-span-2 row-span-2 min-h-[210px]" },
  { role: "Lab scientist", img: "/images/figma/stage-3.png", cls: "min-h-[100px]" },
  { role: "Data analyst", img: "/images/figma/stage-2.png", cls: "min-h-[100px]" },
  { role: "Mission lawyer", img: "/images/figma/stage-5.png", cls: "col-span-2 min-h-[96px]" },
];

function computeStageStats(progress) {
  const stats = {};
  for (const s of STAGE_CARDS) {
    const docs = (documentsByPage[s.key] || []).filter((d) => fillableIds.includes(d.id));
    let filled = 0;
    let total = 0;
    for (const d of docs) {
      const p = progress?.[d.id];
      if (p) {
        filled += p.filled || 0;
        total += p.total || 0;
      }
    }
    stats[s.key] = { filled, total, pct: percent(filled, total) };
  }
  return stats;
}

function findNextWorksheet(progress) {
  for (const s of STAGE_CARDS) {
    for (const doc of documentsByPage[s.key] || []) {
      if (!fillableIds.includes(doc.id)) continue;
      const p = progress?.[doc.id];
      if (!p || p.filled < p.total) {
        return { doc, stage: s, filled: p?.filled ?? 0, total: p?.total ?? 0 };
      }
    }
  }
  const firstId = fillableIds[0];
  const allDocs = Object.values(documentsByPage).flat();
  const firstDoc = allDocs.find((d) => d.id === firstId);
  return firstDoc ? { doc: firstDoc, stage: STAGE_CARDS[0], filled: progress?.[firstId]?.filled ?? 0, total: progress?.[firstId]?.total ?? 0 } : null;
}

export default function Home() {
  const { user } = useAuth();
  const progress = useProgress();

  const firstName = (user?.name || user?.email?.split("@")[0] || "Explorer").split(" ")[0];
  const stageStats = computeStageStats(progress);
  const nextItem = findNextWorksheet(progress);

  const allItems = fillableIds.map((id) => progress?.[id]).filter(Boolean);
  const totalFilled = allItems.reduce((n, p) => n + p.filled, 0);
  const totalBlanks = allItems.reduce((n, p) => n + p.total, 0);
  const overallPct = percent(totalFilled, totalBlanks);
  const startedCount = allItems.filter((p) => p.filled > 0).length;

  return (
    <div className="bg-page-bg bg-space-grid">
      {/* ── Space Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-space-hero text-white">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[520px] w-[520px] rounded-full opacity-25"
          style={{ background: "radial-gradient(circle, rgba(248,181,0,0.5) 0%, transparent 65%)" }}
          aria-hidden="true"
        />

        <div className="mx-auto max-w-7xl px-5 pt-14 pb-10 md:px-8 md:pt-20 md:pb-14">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl md:text-7xl">
                Find your
                <span className="mt-1 block text-lime">
                  future.<span className="ml-2 inline-block h-10 w-1 align-middle bg-lime/80 md:h-12" aria-hidden="true" />
                </span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 md:text-lg">
                Discover your strengths, explore real career paths, and build your personal orientation plan across six guided stages.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to={nextItem ? `/worksheets/${nextItem.doc.id}` : "/get-started"}
                  className="inline-flex items-center gap-3 rounded-full bg-white py-2 pr-2 pl-6 font-display text-sm font-bold text-[#06213a] shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  Continue journey
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stage-1 text-white">
                    <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
                <a
                  href="#mission-path"
                  className="inline-flex items-center rounded-full border border-white/25 bg-white/5 px-6 py-3 font-display text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  See all stages
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative mx-auto grid max-w-md grid-cols-3 gap-3 rounded-3xl border border-white/15 bg-white/5 p-3 backdrop-blur-sm">
                {HERO_CARDS.map((card) => (
                  <div key={card.role} className={`relative overflow-hidden rounded-2xl ${card.cls}`}>
                    <img src={card.img} alt={card.role} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-0.5 font-display text-[11px] font-medium text-white backdrop-blur-sm">
                      {card.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 6-stop horizontal mission timeline */}
          <nav aria-label="Mission timeline" className="mt-12 border-t border-white/15 pt-6">
            <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {nav.map((item, idx) => {
                const isNext = nextItem?.stage.to === item.to;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group flex flex-col items-start gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/10"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125 ${
                            isNext ? "bg-white ring-4 ring-white/25" : "border border-white/60 bg-transparent"
                          }`}
                        />
                        <span className="font-display text-[11px] font-semibold uppercase tracking-wider text-white/60">
                          0{idx + 1}
                        </span>
                      </span>
                      <span className={`font-display text-xs font-semibold ${isNext ? "text-white" : "text-white/80 group-hover:text-white"}`}>
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </section>

      {/* ── Welcome Back Dashboard ─────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-16">
        <Reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            Welcome back, {firstName}.
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-5 lg:grid-cols-12">
          {/* Next up card */}
          <Reveal className="flex flex-col justify-between rounded-3xl bg-stage-1 p-7 text-white shadow-sm lg:col-span-4">
            <div>
              <p className="font-display text-xs font-semibold uppercase tracking-wider text-white/75">
                Next up · {nextItem?.stage.label || "Get Started"}
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold leading-snug">
                {nextItem ? nextItem.doc.title : "All worksheets complete"}
              </h3>
              {nextItem && (
                <>
                  <div className="mt-5 h-1.5 w-24 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-stage-3"
                      style={{ width: `${percent(nextItem.filled, nextItem.total)}%` }}
                    />
                  </div>
                  <p className="mt-2.5 text-xs text-white/80">
                    {percent(nextItem.filled, nextItem.total)}% filled in · {nextItem.filled} of {nextItem.total} blanks
                  </p>
                </>
              )}
            </div>

            <div className="mt-8">
              <Link
                to={nextItem ? `/worksheets/${nextItem.doc.id}` : "/documents"}
                className="inline-flex items-center gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-5 font-display text-xs font-bold text-[#06213a] transition-transform hover:-translate-y-0.5"
              >
                {nextItem ? "Continue worksheet" : "View documents"}
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#06213a] text-white">
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            </div>
          </Reveal>

          {/* Progress breakdown card */}
          <Reveal delay={80} className="rounded-3xl border border-line bg-paper p-7 shadow-sm lg:col-span-5">
            <p className="font-display text-xs font-semibold uppercase tracking-wider text-slate">Progress</p>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-display text-4xl font-bold text-ink">{overallPct}%</span>
              <span className="text-sm text-slate">of the guide done</span>
            </div>

            <div className="mt-5 space-y-3">
              {STAGE_CARDS.map((s) => {
                const st = stageStats[s.key];
                const c = stageClasses[s.color];
                return (
                  <div key={s.key} className="grid grid-cols-[112px_1fr_38px] items-center gap-3 text-xs">
                    <span className="truncate font-medium text-slate">{s.label}</span>
                    <div className="h-2 overflow-hidden rounded-full bg-card">
                      <div className={`h-full rounded-full ${c.bg}`} style={{ width: `${st.pct}%` }} />
                    </div>
                    <span className="text-right font-display font-semibold text-ink">{st.pct}%</span>
                  </div>
                );
              })}
            </div>
          </Reveal>

          {/* Workshop photo + started count */}
          <Reveal delay={140} className="relative min-h-[260px] overflow-hidden rounded-3xl border border-line bg-card shadow-sm lg:col-span-3">
            <img
              src="/photos/home-hero.jpg"
              alt="Students collaborating on career orientation activities"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full bg-black/60 px-3.5 py-1.5 font-display text-xs font-semibold text-white backdrop-blur-sm">
              {startedCount} of {fillableIds.length} worksheets started
            </span>
          </Reveal>
        </div>
      </section>

      {/* ── Your Mission Path (6 Stage Cards) ──────────────────────────── */}
      <section id="mission-path" className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
        <Reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            Your mission path.
          </h2>
        </Reveal>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STAGE_CARDS.map((s, i) => {
            const c = stageClasses[s.color];
            const st = stageStats[s.key];
            const inkCls = s.darkInk ? "text-[#022d51]" : "text-white";
            return (
              <Reveal key={s.key} delay={i * 50}>
                <Link
                  to={s.to}
                  className={`group relative flex h-52 flex-col justify-between overflow-hidden rounded-3xl p-6 shadow-sm transition-transform hover:-translate-y-1 ${c.bg} ${inkCls}`}
                >
                  <img
                    src={s.img}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 h-full w-2/3 object-cover opacity-30 mix-blend-luminosity transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-display text-xs font-bold uppercase tracking-widest opacity-80">
                      0{i + 1}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current/25 bg-white/15 backdrop-blur-sm transition-transform group-hover:rotate-12">
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </div>

                  <div className="relative z-10">
                    <h3 className="font-display text-2xl font-bold">{s.label}</h3>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/15">
                      <div
                        className="h-full rounded-full bg-white/85"
                        style={{ width: `${st.total ? Math.max(st.pct, 6) : 15}%` }}
                      />
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── Editorial Statement ────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-5 py-16 text-center md:px-8 md:py-24">
        <Reveal>
          <p className="font-display text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl md:text-6xl">
            Read{" "}
            <img
              src="/images/figma/stage-2.png"
              alt=""
              className="mx-1 inline-block h-11 w-20 rounded-full object-cover align-middle shadow-sm sm:h-14 sm:w-28"
            />{" "}
            <span className="text-stage-2">the stage,</span>
            <br className="hidden sm:inline" />{" "}
            <img
              src="/images/figma/stage-1.png"
              alt=""
              className="mx-1 inline-block h-11 w-20 rounded-full object-cover align-middle shadow-sm sm:h-14 sm:w-28"
            />{" "}
            fill <span className="text-stage-4">it in,</span>
            <br />
            <span className="text-stage-5">reflect</span>{" "}
            <img
              src="/images/figma/stage-3.png"
              alt=""
              className="mx-1 inline-block h-11 w-20 rounded-full object-cover align-middle shadow-sm sm:h-14 sm:w-28"
            />{" "}
            .
          </p>
        </Reveal>
      </section>

      {/* ── Stuck? Just Ask. (Career Helper Banner) ────────────────────── */}
      <section className="mx-auto max-w-7xl px-5 pb-14 md:px-8">
        <Reveal className="grid items-center gap-8 overflow-hidden rounded-3xl bg-space-hero p-8 text-white shadow-lg md:p-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              Stuck? Just ask.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80 md:text-base">
              Ask the Career Helper about internships, CVs, study paths, or how to tackle any worksheet.
            </p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-career-chat"))}
              className="mt-6 inline-flex items-center gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-5 font-display text-sm font-bold text-[#06213a] shadow-md transition-transform hover:-translate-y-0.5"
            >
              Ask a question
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white">
                <MessageCircle size={16} aria-hidden="true" />
              </span>
            </button>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <div className="ml-auto max-w-md rounded-2xl rounded-br-sm bg-stage-2 px-4 py-3 text-sm text-white shadow">
              Which jobs fit someone who likes space and drawing?
            </div>
            <div className="max-w-lg rounded-2xl rounded-bl-sm border border-white/15 bg-white/10 px-4 py-3 text-sm text-white/95 backdrop-blur-sm">
              Great mix! You could look at <strong>satellite image analyst</strong>,{" "}
              <strong>mission graphics designer</strong>, or <strong>3D visualisation</strong> for space agencies.
            </div>
            <div className="ml-auto max-w-sm rounded-2xl rounded-br-sm bg-stage-2 px-4 py-3 text-sm text-white shadow">
              Mühəndis olmaq üçün hansı fənlər vacibdir?
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── Supported By ───────────────────────────────────────────────── */}
      <SupportersGrid />
    </div>
  );
}
