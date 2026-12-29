import { touchFeedback } from "../interactions/touchFeedback";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Rocket } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import HomeHero from "../components/HomeHero";
import { stageClasses } from "../config/colors";
import { stageMetaByKey } from "../config/stageMeta";
import { documentsByPage } from "../data/documents";
import useProgress from "../worksheets/useProgress";
import { activityStats, fillableIds, findNextWorksheet, percent } from "../worksheets/api";
import SupportersGrid from "../components/SupportersGrid";
import Reveal from "../components/Reveal";

const STAGE_CARDS = [
  { key: "getStarted", to: "/get-started", label: "Get Started", short: "Get Started", color: "stage-1", darkInk: false },
  { key: "potential", to: "/potential", label: "My Potential", short: "My Potential", color: "stage-2", darkInk: false },
  { key: "practicalPhases", to: "/practical-phases", label: "My Career Fields", short: "My Career Fields", color: "stage-3", darkInk: true },
  { key: "training", to: "/training", label: "Apprenticeship", short: "Apprenticeship", color: "stage-4", darkInk: true },
  { key: "documents", to: "/documents", label: "Documents", short: "Documents", color: "stage-5", cardBg: "bg-[#e51221]", darkInk: false },
  { key: "conclusion", to: "/conclusion", label: "Conclusion", short: "Conclusion", color: "stage-6", cardBg: "bg-[#800020]", darkInk: false },
];

function computeStageStats(progress) {
  const stats = {};
  for (const s of STAGE_CARDS) {
    stats[s.key] = activityStats(documentsByPage[s.key], progress);
  }
  return stats;
}

export default function Home() {
  const { user } = useAuth();
  const progress = useProgress();

  const firstName = (user?.name?.trim() || user?.email?.split("@")[0] || "Explorer").split(" ")[0];
  const stageStats = computeStageStats(progress);
  const nextWorksheet = findNextWorksheet(progress);
  const nextItem = nextWorksheet && {
    ...nextWorksheet,
    stage: STAGE_CARDS.find(({ to }) => to === nextWorksheet.doc.stagePath),
  };

  const allItems = fillableIds.map((id) => progress?.[id]).filter(Boolean);
  const waitingForScore = !nextItem && allItems.some(item => item.lockedBy);
  const stages=Object.values(stageStats);
  const overallPct=percent(stages.reduce((n,s)=>n+s.completed,0),stages.reduce((n,s)=>n+s.total,0));
  const startedCount = allItems.filter((p) => p.filled > 0).length;

  return (
    <div className="bg-page-bg bg-constellations">
      <HomeHero nextItem={nextItem} stageStats={stageStats} />

      {/* ── Section 2: Welcome Dashboard ──────────────────────────── */}
      <section className="home-content py-9 sm:py-14 lg:pt-[122px] lg:pb-0">
        <Reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">
            Welcome, {firstName}&nbsp;<Rocket aria-hidden="true" className="inline-block size-[0.75em] align-baseline text-stage-1" />
          </h2>
        </Reveal>

        <div className="mt-5 grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-2.5 sm:mt-8 sm:gap-3.5 xl:grid-cols-[1.7fr_1.35fr_1fr]">
          {/* Next up card */}
          <Reveal className="col-span-2 flex min-w-0 flex-col justify-between rounded-[22px] bg-stage-1 p-5 text-white shadow-lg sm:rounded-[30px] sm:p-7 xl:col-span-1 xl:min-h-[490px] xl:p-[34px]">
              <p className="font-display text-base font-semibold text-white/85 lg:text-lg">
                {nextItem ? (
                  <Link to="/guide" className="hover:underline focus-visible:underline">
                    Next up · Guide
                  </Link>
                ) : "Your worksheets"}
              </p>
            <div className="my-6">
              <h3 className="font-display text-2xl font-bold leading-[1.08] tracking-tight lg:text-[44px]">
                {nextItem ? nextItem.doc.title : waitingForScore ? "Check your scores in My Profile" : "All worksheets complete"}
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
                    {percent(nextItem.filled, nextItem.total)}% filled in · {nextItem.filled} of {nextItem.total} fields
                  </p>
                </>
              )}
            </div>

            <div>
              <Link
                to={nextItem ? `/worksheets/${nextItem.doc.id}` : waitingForScore ? "/profile" : "/documents"}
                {...touchFeedback}
                className="continue-action inline-flex min-h-11 items-center gap-2.5 rounded-full bg-white pr-1.5 pl-[18px] text-sm font-medium tracking-[-.01em] text-[#022d51] sm:min-h-[52px] sm:pr-2 sm:pl-6 sm:text-[15px]"
              >
                {nextItem ? "Continue worksheet" : waitingForScore ? "My Profile" : "View documents"}
                <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-[#022d51] text-white sm:size-[38px]">
                  <ArrowRight size={18} aria-hidden="true" />
                </span>
              </Link>
            </div>
          </Reveal>

          {/* Progress breakdown card */}
          <Reveal delay={80} className="min-w-0 rounded-[22px] border border-line bg-paper p-3 shadow-lg sm:rounded-[30px] sm:p-7 xl:p-[34px]">
            <p className="font-display text-base font-semibold text-slate lg:text-lg">Progress</p>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5">
              <span className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-[72px]">{overallPct}<span className="text-[.42em]">%</span></span>
              <span className="text-xs text-slate sm:text-sm">of activities complete, including reading and placement</span>
            </div>

            <div className="mt-4 divide-y divide-line border-t border-line">
              {STAGE_CARDS.map((s) => {
                const st = stageStats[s.key];
                const c = stageClasses[s.color];
                return (
                  <div key={s.key} className="grid grid-cols-[minmax(47px,1.3fr)_1fr_2rem] items-center gap-1 py-2 text-[10px] sm:grid-cols-[84px_1fr_42px] sm:gap-3 sm:py-2.5 sm:text-xs">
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
          <Reveal as={Link} to="/documents" delay={140} className="relative min-h-[200px] min-w-0 overflow-hidden rounded-[22px] sm:min-h-[260px] sm:rounded-[30px] border border-line bg-card shadow-lg">
            <img
              src={stageMetaByKey.training.eventPhoto.src}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] rounded-full bg-black/65 px-2 py-1.5 text-[10px] font-semibold text-white sm:bottom-4 sm:left-4 sm:px-3.5 sm:text-xs">
              {startedCount} of {fillableIds.length} worksheets started
            </span>
          </Reveal>
        </div>
      </section>

      {/* ── Section 3: Your Mission Path (6 Stage Cards) ───────────────── */}
      <section id="mission-path" className="home-content scroll-mt-32 py-8 lg:pt-[122px] lg:pb-0">
        <Reveal>
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">
            Your career path.
          </h2>
        </Reveal>

        <div className="mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3 lg:mt-8 lg:gap-5">
          {STAGE_CARDS.map((s, i) => {
            const c = stageClasses[s.color];
            const st = stageStats[s.key];
            const inkCls = s.darkInk ? "text-[#022d51]" : "text-white";
            const { src, thumbnail } = stageMetaByKey[s.key].eventPhoto;
            return (
              <Reveal key={s.key} delay={i * 50}>
                <Link
                  to={s.to}
                  {...touchFeedback}
                  className={`group relative flex h-[clamp(106px,23vw,176px)] flex-col justify-between overflow-hidden rounded-[14px] p-2 sm:p-4 shadow-lg touch-manipulation motion-safe:transition-transform motion-safe:engaged:-translate-y-1 sm:h-56 sm:rounded-[30px] lg:h-[302px] lg:p-7 ${s.cardBg ?? c.bg} ${inkCls}`}
                >
                  <img
                    src={thumbnail ?? src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="pointer-events-none absolute inset-y-0 right-0 h-full w-[65%] object-cover opacity-30 mix-blend-luminosity motion-safe:transition-[opacity,scale] duration-300 group-engaged:opacity-65 group-engaged:mix-blend-normal motion-safe:group-engaged:scale-105"
                  />
                  <div className="relative z-10 flex justify-end">
                    <span className="flex size-6 items-center justify-center rounded-full border sm:size-9 border-current/25 bg-white/15">
                      <ArrowUpRight size={16} aria-hidden="true" className="size-3 motion-safe:transition-transform group-engaged:-rotate-45 sm:size-4" />
                    </span>
                  </div>

                  <div className="relative z-10">
                    <h3 className="font-display text-[clamp(12px,3.25vw,18px)] font-bold leading-[1.05] tracking-tight sm:text-2xl lg:text-[40px]">{s.label}</h3>
                    <div className="mt-2 h-[3px] w-full sm:mt-4 overflow-hidden rounded-full bg-white/25">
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
      <section className="home-content py-10 sm:py-16 lg:pt-[145px] lg:pb-[112px]">
        <Reveal>
          <p className="home-editorial font-display font-bold text-ink">
            <span>Read <img src="/photos/get-started-hero.jpg" alt="" loading="lazy" /> <span className="text-stage-2">the stage,</span></span>
            <span><img src="/photos/potential-hero.jpg" alt="" loading="lazy" /> fill <span className="text-stage-4">it in,</span></span>
            <span><span className="text-stage-5">reflect</span> <img src="/photos/practical-hero.jpg" alt="" loading="lazy" /> .</span>
          </p>
        </Reveal>
      </section>

      {/* ── Section 5: Stuck? Just Ask. (Career Helper Banner) ─────────── */}
      <section className="home-content pb-3 lg:pb-0">
        <Reveal
          className="relative isolate grid items-center gap-4 overflow-hidden rounded-[22px] p-4 text-white shadow-lg sm:gap-6 sm:p-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:p-8 lg:min-h-[344px] lg:rounded-[32px] lg:p-12"
          style={{
            background: "radial-gradient(ellipse at 93% 5%, #0577ac 0%, #03375e 34%, #022d51 58%)",
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 460 460" className="pointer-events-none absolute -right-36 -bottom-52 -z-10 size-[480px] text-white/20" fill="none" stroke="currentColor">
            <circle cx="230" cy="230" r="222"/>
            {[55,112,166,204].map(r=><g key={r}>
              <ellipse cx="230" cy="230" rx={r} ry="222"/>
              <ellipse cx="230" cy="230" rx="222" ry={r}/>
            </g>)}
            <ellipse cx="230" cy="230" rx="275" ry="80" transform="rotate(-25 230 230)" strokeDasharray="2 7"/>
          </svg>
          <div>
            <h2 className="font-display text-2xl font-bold leading-none tracking-tight sm:text-3xl lg:text-[54px]">
              Stuck? Just ask.
            </h2>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-career-chat"))}
              className="mt-6 inline-flex items-center gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-5 font-display text-sm font-bold text-[#06213a] shadow-md transition-transform hover:-translate-y-0.5"
            >
              Ask a question
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="ml-auto w-fit rounded-2xl rounded-br-sm bg-[#287cda] px-4 py-3 text-sm text-white shadow">
              Which jobs fit someone who likes space and drawing?
            </div>
            <div className="max-w-lg rounded-2xl rounded-bl-sm border border-white/15 bg-white/10 px-4 py-3 text-sm text-white/95">
              Great mix! You could look at <strong>satellite image analyst</strong>,{" "}
              <strong>mission graphics designer</strong> or <strong>3D visualisation</strong> for space agencies.
            </div>
            <div className="ml-auto w-fit rounded-2xl rounded-br-sm bg-[#287cda] px-4 py-3 text-sm text-white shadow">
              Mühəndis olmaq üçün hansı fənlər vacibdir?
            </div>
          </div>
        </Reveal>
      </section>


      {/* ── Section 6: International partners ────────────────────────────────────── */}
      <SupportersGrid />
    </div>
  );
}
