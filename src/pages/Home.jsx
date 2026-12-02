import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import HomeHero from "../components/HomeHero";
import { stageClasses } from "../config/colors";
import { stageMetaByKey } from "../config/stageMeta";
import { documentsByPage } from "../data/documents";
import useProgress from "../worksheets/useProgress";
import { fillableIds, percent } from "../worksheets/api";
import SupportersGrid from "../components/SupportersGrid";
import Reveal from "../components/Reveal";

const STAGE_CARDS = [
  { key: "getStarted", to: "/get-started", label: "Get Started", short: "Get Started", color: "stage-1", darkInk: false },
  { key: "potential", to: "/potential", label: "Potential", short: "Potential", color: "stage-2", darkInk: false },
  { key: "practicalPhases", to: "/practical-phases", label: "Practical Phases", short: "Practical", color: "stage-3", darkInk: true },
  { key: "training", to: "/training", label: "Training", short: "Training", color: "stage-4", darkInk: true },
  { key: "documents", to: "/documents", label: "Documents", short: "Documents", color: "stage-5", darkInk: false },
  { key: "conclusion", to: "/conclusion", label: "Conclusion", short: "Conclusion", color: "stage-6", darkInk: false },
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
  return null;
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
      <HomeHero nextItem={nextItem} stageStats={stageStats} />

      <section className="px-4 pb-6 pt-10 sm:hidden">
        <div className="mx-auto max-w-md space-y-4">
          <div className="rounded-3xl bg-stage-1 p-6 shadow-lg">
            <h2 className="font-display text-xl font-bold leading-snug">{nextItem?.doc.title || "All worksheets complete"}</h2>
            <Link to={nextItem ? `/worksheets/${nextItem.doc.id}` : "/documents"} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-1.5 text-xs font-semibold text-navy">
              {nextItem ? "Continue" : "View documents"} <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-white"><ArrowRight size={15} aria-hidden="true" /></span>
            </Link>
          </div>
          <div className="flex items-center gap-5 rounded-3xl bg-paper px-6 py-5 shadow-sm">
            <div aria-hidden="true" className="relative grid size-14 shrink-0 place-items-center rounded-full" style={{background:`conic-gradient(var(--color-stage-2) ${overallPct}%, var(--color-card-icon) 0)`}}>
              <div className="size-11 rounded-full bg-paper" />
            </div>
            <p className="font-display text-base font-semibold text-ink">{overallPct}% of the guide</p>
          </div>
        </div>
      </section>

      {/* ── Section 2: Welcome Back Dashboard ──────────────────────────── */}
      <section className="home-content hidden py-14 sm:block lg:pt-[122px] lg:pb-0">
        <Reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">
            Welcome back, {firstName}.
          </h2>
        </Reveal>

        <div className="mt-8 grid gap-3.5 lg:grid-cols-[1.7fr_1.35fr_1fr]">
          {/* Next up card */}
          <Reveal className="flex flex-col justify-between rounded-[30px] bg-stage-1 p-7 text-white shadow-lg lg:min-h-[490px] lg:p-[34px]">
              <p className="font-display text-base font-semibold text-white/85 lg:text-lg">
                {nextItem ? `Next up · ${nextItem.stage.label}` : "Your worksheets"}
              </p>
            <div className="my-6">
              <h3 className="font-display text-2xl font-bold leading-[1.08] tracking-tight lg:text-[44px]">
                {nextItem ? nextItem.doc.title : "All worksheets complete"}
              </h3>
              {nextItem && (
                <>
                  <div className="mt-8 h-1 w-full overflow-hidden rounded-full bg-white/20 lg:mt-14">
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

            <div>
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
          <Reveal delay={80} className="rounded-[30px] border border-line bg-paper p-7 shadow-lg lg:p-[34px]">
            <p className="font-display text-base font-semibold text-slate lg:text-lg">Progress</p>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-display text-5xl font-bold tracking-tight text-ink lg:text-[72px]">{overallPct}<span className="text-[.42em]">%</span></span>
              <span className="text-sm text-slate">of the guide done</span>
            </div>

            <div className="mt-4 divide-y divide-line border-t border-line">
              {STAGE_CARDS.map((s) => {
                const st = stageStats[s.key];
                const c = stageClasses[s.color];
                return (
                  <div key={s.key} className="grid grid-cols-[84px_1fr_42px] items-center gap-3 py-2.5 text-xs">
                    <span className="truncate font-medium text-slate">{s.short}</span>
                    <div className="h-0.5 overflow-hidden rounded-full bg-card-icon">
                      <div className={`h-full rounded-full ${c.bg}`} style={{ width: `${st.pct}%` }} />
                    </div>
                    <span className="text-right font-display font-semibold text-ink">{st.pct}%</span>
                  </div>
                );
              })}
            </div>
          </Reveal>

          {/* Workshop photo + started count */}
          <Reveal as={Link} to="/documents" delay={140} className="relative min-h-[260px] overflow-hidden rounded-[30px] border border-line bg-card shadow-lg">
            <img
              src="/photos/potential-hero.jpg"
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full bg-black/60 px-3.5 py-1.5 font-display text-xs font-semibold text-white backdrop-blur-sm">
              {startedCount} of {fillableIds.length} worksheets started
            </span>
          </Reveal>
        </div>
      </section>

      {/* ── Section 3: Your Mission Path (6 Stage Cards) ───────────────── */}
      <section id="mission-path" className="home-content scroll-mt-32 py-8 lg:pt-[122px] lg:pb-0">
        <Reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">
            Your mission path.
          </h2>
        </Reveal>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:mt-8 lg:grid-cols-3 lg:gap-5">
          {STAGE_CARDS.map((s, i) => {
            const c = stageClasses[s.color];
            const st = stageStats[s.key];
            const inkCls = s.darkInk ? "text-[#022d51]" : "text-white";
            const hero = stageMetaByKey[s.key].hero;
            const photoSrc = typeof hero === "string" ? hero : hero?.src;
            return (
              <Reveal key={s.key} delay={i * 50}>
                <Link
                  to={s.to}
                  className={`group relative flex h-44 flex-col justify-between overflow-hidden rounded-[20px] p-4 shadow-lg transition-transform hover:-translate-y-1 sm:h-56 sm:rounded-[30px] lg:h-[302px] lg:p-7 ${c.bg} ${inkCls}`}
                >
                  {photoSrc && (
                    <img
                      src={photoSrc}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      style={{ objectPosition: hero?.position }}
                      className="pointer-events-none absolute inset-y-0 right-0 h-full w-[65%] object-cover opacity-30 mix-blend-luminosity transition-[opacity,scale] duration-300 group-hover:opacity-65 group-hover:mix-blend-normal group-focus-visible:opacity-65 group-focus-visible:mix-blend-normal motion-safe:group-hover:scale-105"
                    />
                  )}
                  <div className="relative z-10 flex justify-end">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current/25 bg-white/15 backdrop-blur-sm">
                      <ArrowUpRight size={16} aria-hidden="true" className="motion-safe:transition-transform group-hover:-rotate-45 group-focus-visible:-rotate-45" />
                    </span>
                  </div>

                  <div className="relative z-10">
                    <h3 className="font-display text-lg font-bold leading-[1.05] tracking-tight sm:text-2xl lg:text-[40px]">{s.label}</h3>
                    <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                      <div
                        className="h-full rounded-full bg-current"
                        style={{ width: `${st.pct}%` }}
                      />
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── Section 4: Editorial Statement ─────────────────────────────── */}
      <section className="home-content hidden py-16 sm:block lg:pt-[145px] lg:pb-[112px]">
        <Reveal>
          <p className="home-editorial font-display font-bold text-ink">
            <span>Read <img src="/photos/get-started-hero.jpg" alt="" loading="lazy" /> <span className="text-stage-2">the stage,</span></span>
            <span><img src="/photos/potential-hero.jpg" alt="" loading="lazy" /> fill <span className="text-stage-4">it in,</span></span>
            <span><span className="text-stage-5">reflect</span> <img src="/photos/practical-hero.jpg" alt="" loading="lazy" />.</span>
          </p>
        </Reveal>
      </section>

      {/* ── Section 5: Stuck? Just Ask. (Career Helper Banner) ─────────── */}
      <section className="home-content pb-10 lg:pb-0">
        <Reveal
          className="grid items-center gap-6 overflow-hidden rounded-[26px] p-6 text-white shadow-lg md:p-10 lg:min-h-[344px] lg:grid-cols-[1.1fr_1fr] lg:rounded-[32px] lg:p-12"
          style={{
            background: "radial-gradient(ellipse at 93% 5%, #0577ac 0%, #03375e 34%, #022d51 58%)",
          }}
        >
          <div>
            <h2 className="font-display text-3xl font-bold leading-none tracking-tight lg:text-[54px]">
              <span className="sm:hidden">Stuck? Ask the career helper.</span>
              <span className="hidden sm:inline">Stuck? Just ask.</span>
            </h2>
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

          <div className="space-y-3">
            <div className="ml-auto w-fit rounded-2xl rounded-br-sm bg-[#287cda] px-4 py-3 text-sm text-white shadow">
              Which jobs fit someone who likes space and drawing?
            </div>
            <div className="max-w-lg rounded-2xl rounded-bl-sm border border-white/15 bg-white/10 px-4 py-3 text-sm text-white/95 backdrop-blur-sm">
              Great mix! You could look at <strong>satellite image analyst</strong>,{" "}
              <strong>mission graphics designer</strong> or <strong>3D visualisation</strong> for space agencies.
            </div>
            <div className="ml-auto w-fit rounded-2xl rounded-br-sm bg-[#287cda] px-4 py-3 text-sm text-white shadow">
              Mühəndis olmaq üçün hansı fənlər vacibdir?
            </div>
            <div className="flex items-center gap-1.5 pl-2 pt-1" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-white/40" />
              <span className="h-2 w-2 rounded-full bg-white/60" />
              <span className="h-2 w-2 rounded-full bg-white/40" />
            </div>
          </div>
        </Reveal>
      </section>


      {/* ── Section 6: Supported By ────────────────────────────────────── */}
      <SupportersGrid />
    </div>
  );
}
