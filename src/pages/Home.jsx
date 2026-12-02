import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { nav } from "../config/site";
import { stageClasses } from "../config/colors";
import { documentsByPage } from "../data/documents";
import useProgress from "../worksheets/useProgress";
import { fillableIds, percent } from "../worksheets/api";
import SupportersGrid from "../components/SupportersGrid";
import AcademyPhotoGallery from "../components/AcademyPhotoGallery";
import Reveal from "../components/Reveal";

const STAGE_CARDS = [
  { key: "getStarted", to: "/get-started", label: "Get Started", short: "Get Started", color: "stage-1", img: "/images/figma/stage-1.png", darkInk: false },
  { key: "potential", to: "/potential", label: "Potential", short: "Potential", color: "stage-2", img: "/images/figma/stage-2.png", darkInk: false },
  { key: "practical", to: "/practical-phases", label: "Practical Phases", short: "Practical", color: "stage-3", img: "/images/figma/stage-3.png", darkInk: true },
  { key: "training", to: "/training", label: "Training", short: "Training", color: "stage-4", img: "/images/figma/stage-4.png", darkInk: true },
  { key: "documents", to: "/documents", label: "Documents", short: "Documents", color: "stage-5", img: "/images/figma/stage-5.png", darkInk: false },
  { key: "conclusion", to: "/conclusion", label: "Conclusion", short: "Conclusion", color: "stage-6", img: "/images/figma/stage-6.png", darkInk: false },
];

// Positioned along a parabolic arc matching Figma 836:2's curved mission timeline
const TIMELINE_OFFSETS = [
  "lg:-translate-y-4",
  "lg:translate-y-0",
  "lg:translate-y-3",
  "lg:translate-y-3",
  "lg:translate-y-0",
  "lg:-translate-y-4",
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
      {/* ── Space Hero (Figma 836:2) ───────────────────────────────────── */}
      <section
        className="figma-home-hero relative overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(circle at 74% 44%, #0d3c66 0%, #07223d 32%, #041426 65%, #020914 100%)",
        }}
      >
        {/* Subtle starfield */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75"
          style={{
            backgroundImage: [
              "radial-gradient(1.5px 1.5px at 8% 18%, rgba(255,255,255,0.75), transparent)",
              "radial-gradient(1px 1px at 22% 35%, rgba(255,255,255,0.55), transparent)",
              "radial-gradient(1.5px 1.5px at 34% 14%, rgba(255,255,255,0.65), transparent)",
              "radial-gradient(1px 1px at 48% 28%, rgba(255,255,255,0.5), transparent)",
              "radial-gradient(1.5px 1.5px at 62% 12%, rgba(255,255,255,0.75), transparent)",
              "radial-gradient(1px 1px at 78% 22%, rgba(255,255,255,0.6), transparent)",
              "radial-gradient(1.5px 1.5px at 91% 42%, rgba(255,255,255,0.7), transparent)",
              "radial-gradient(1px 1px at 14% 72%, rgba(255,255,255,0.55), transparent)",
              "radial-gradient(1.5px 1.5px at 42% 82%, rgba(255,255,255,0.65), transparent)",
              "radial-gradient(1px 1px at 68% 76%, rgba(255,255,255,0.5), transparent)",
              "radial-gradient(1.5px 1.5px at 86% 68%, rgba(255,255,255,0.65), transparent)",
            ].join(", "),
          }}
        />

        <div className="figma-home-inner relative mx-auto max-w-7xl px-5 pt-14 pb-10 md:px-8 md:pt-16 md:pb-12">
          <div className="figma-home-grid grid items-center gap-6 lg:gap-10 lg:grid-cols-12">
            {/* Left headline + CTAs */}
            <div className="figma-home-head lg:col-span-5">
              <h1 className="font-display text-[clamp(40px,11vw,58px)] font-bold leading-[1.05] tracking-[-0.04em] sm:text-6xl lg:text-[72px]">
                Find your
                <span className="figma-home-keyword mt-1 block text-[#6cc4ff]">
                  future.
                  <span
                    className="figma-home-cursor ml-2 inline-block h-11 w-[3px] align-middle bg-[#6cc4ff] shadow-[0_0_18px_rgba(61,139,255,.9)] sm:h-14"
                    aria-hidden="true"
                  />
                </span>
              </h1>

              <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
                <Link
                  to={nextItem ? `/worksheets/${nextItem.doc.id}` : "/get-started"}
                  className="figma-home-cta inline-flex items-center gap-3 rounded-full bg-white py-2 pr-2 pl-6 font-display text-sm font-bold text-[#06213a] shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  Continue journey
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stage-1 text-white">
                    <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
                <a
                  href="#mission-path"
                  className="hidden sm:inline-flex items-center rounded-full border border-white/25 bg-white/5 px-6 py-3 font-display text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  See all stages
                </a>
              </div>
            </div>

            {/* Right orbital wireframe globe + satellite + 4 floating career cards */}
            <div className="figma-home-art-column lg:col-span-7">
              <div className="figma-home-art relative mx-auto h-[320px] w-full max-w-[540px] sm:h-[400px]">
                {/* On mobile the globe is smaller and has a 3D spherical glow/depth.
                    Desktop remains the original wireframe design. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[224px] w-[224px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:hidden"
                  style={{
                    background: "radial-gradient(circle at 30% 23%, rgba(68,160,232,.16) 0%, rgba(19,85,151,.13) 37%, rgba(3,25,56,.18) 65%, rgba(0,7,22,.42) 87%, transparent 100%)",
                    boxShadow: "inset -19px -21px 30px rgba(0,6,24,.6), inset 8px 9px 24px rgba(92,178,253,.12), 0 0 36px rgba(17,109,194,.17)",
                  }}
                />
                {/* Desktop only: smaller, shaded globe, preserving mobile layout. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[52%] top-[51%] hidden h-[252px] w-[252px] -translate-x-1/2 -translate-y-1/2 rounded-full lg:block"
                  style={{
                    background: "radial-gradient(circle at 31% 24%, rgba(78,174,250,.23), rgba(23,92,160,.13) 43%, rgba(4,25,62,.25) 74%, rgba(0,8,25,.59) 100%)",
                    boxShadow: "inset -26px -28px 42px rgba(0,5,19,.72), inset 12px 12px 30px rgba(93,173,241,.14), 0 0 42px rgba(20,105,192,.18)",
                  }}
                />
                {/* Orbital wireframe globe + satellite SVG */}
                <svg
                  viewBox="0 0 520 400"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full max-sm:scale-[.78] sm:scale-100 lg:scale-[.84]"
                >
                  {/* Outer atmosphere glow */}
                  <circle cx="275" cy="205" r="175" stroke="rgba(127,178,238,0.18)" strokeWidth="1" />
                  <circle cx="275" cy="205" r="158" stroke="rgba(127,178,238,0.24)" strokeWidth="1.2" />
                  {/* Latitude rings */}
                  <ellipse cx="275" cy="205" rx="158" ry="44" stroke="rgba(127,178,238,0.18)" strokeWidth="1" />
                  <ellipse cx="275" cy="205" rx="158" ry="96" stroke="rgba(127,178,238,0.14)" strokeWidth="1" />
                  <ellipse cx="275" cy="205" rx="146" ry="136" stroke="rgba(127,178,238,0.12)" strokeWidth="1" />
                  {/* Longitude arcs */}
                  <ellipse cx="275" cy="205" rx="48" ry="158" stroke="rgba(127,178,238,0.18)" strokeWidth="1" />
                  <ellipse cx="275" cy="205" rx="104" ry="158" stroke="rgba(127,178,238,0.14)" strokeWidth="1" />
                  <line x1="117" y1="205" x2="433" y2="205" stroke="rgba(127,178,238,0.14)" strokeWidth="1" />
                  <line x1="275" y1="47" x2="275" y2="363" stroke="rgba(127,178,238,0.14)" strokeWidth="1" />
                  {/* Dashed orbital trajectory */}
                  <ellipse
                    cx="275"
                    cy="205"
                    rx="225"
                    ry="86"
                    transform="rotate(-16 275 205)"
                    stroke="rgba(127,178,238,0.38)"
                    strokeWidth="1.2"
                    strokeDasharray="4 5"
                  />
                  {/* Satellite icon at top-right */}
                  <g transform="translate(392, 46) rotate(-22)">
                    <rect x="-34" y="-6" width="24" height="12" rx="2" fill="#2563eb" stroke="#93c5fd" strokeWidth="1" />
                    <rect x="10" y="-6" width="24" height="12" rx="2" fill="#2563eb" stroke="#93c5fd" strokeWidth="1" />
                    <rect x="-7" y="-8" width="14" height="16" rx="3" fill="#e2e8f0" />
                    <circle cx="0" cy="11" r="2.5" fill="#38bdf8" />
                  </g>
                </svg>

                {/* Card 1: Future engineer (center-large) */}
                <div className="figma-home-main-photo absolute left-[29%] top-[22%] z-10 h-[45%] w-[34%] overflow-hidden rounded-3xl border border-white/25 bg-navy/70 shadow-2xl sm:left-[22%] sm:top-[14%] sm:h-[56%] sm:w-[41%] lg:left-[31%] lg:top-[18%] lg:h-[48%] lg:w-[32%]">
                  <img src="/images/figma/hero-center.png" alt="Future engineer" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 font-display text-[11px] font-bold text-[#06213a] shadow">
                    Future engineer
                  </span>
                </div>

                {/* Card 2: Lab scientist (top-right) */}
                <div className="figma-home-lab hidden sm:block absolute right-[2%] top-[28%] lg:right-[4%] lg:top-[29%] z-20 h-[28%] w-[30%] overflow-hidden rounded-2xl border border-white/20 bg-navy/70 shadow-xl">
                  <img src="/images/figma/stage-3.png" alt="Lab scientist" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 font-display text-[10px] font-semibold text-white backdrop-blur-sm">
                    Lab scientist
                  </span>
                </div>

                {/* Card 3: Data analyst (bottom-left, clear of Future engineer) */}
                <div className="figma-home-data hidden sm:block absolute left-[2%] bottom-[6%] lg:left-[9%] z-20 h-[27%] w-[27%] overflow-hidden rounded-2xl border border-white/20 bg-navy/70 shadow-xl">
                  <img src="/images/figma/stage-2.png" alt="Data analyst" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 font-display text-[10px] font-semibold text-white backdrop-blur-sm">
                    Data analyst
                  </span>
                </div>

                {/* Card 4: Lawyer (bottom-right) */}
                <div className="figma-home-lawyer hidden sm:block absolute right-[6%] bottom-[4%] lg:right-[8%] z-20 h-[28%] w-[29%] overflow-hidden rounded-2xl border border-white/20 bg-navy/70 shadow-xl">
                  <img src="/images/figma/stage-5.png" alt="Lawyer" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 font-display text-[10px] font-semibold text-white backdrop-blur-sm">
                    Lawyer
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile orbit: SVG curve and interactive dots share EXACTLY the same coordinates. */}
          <nav aria-label="Mission timeline" className="figma-home-mobile-timeline relative mx-auto mt-1 max-w-[520px] pb-3 sm:hidden">
            <p className="mb-2 text-center font-display text-sm font-semibold text-white/85">
              {nextItem?.stage.short || "Get Started"}
            </p>
            <div className="figma-home-mobile-curve relative h-[76px] w-full">
              <svg viewBox="0 0 600 85" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                <path d="M 0 19 Q 300 74 600 19" fill="none" stroke="rgba(116,191,255,.65)" strokeWidth="2" />
              </svg>
              {nav.map((item, idx) => {
                const active = nextItem?.stage.to === item.to;
                // Quadratic Bezier y(t): endpoints y=19, control point y=93.
                // The same curve is drawn in the SVG above, so dots are centered ON it.
                const t = (idx + 0.5) / nav.length;
                const y = 19 + 110 * t * (1 - t);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-label={item.label}
                    aria-current={active ? "step" : undefined}
                    className={`absolute z-10 grid h-8 w-8 place-items-center rounded-full transition-transform active:scale-110 ${active ? "bg-[#173c62]/75 shadow-[0_0_0_5px_rgba(84,168,241,.18),0_0_20px_rgba(64,157,241,.4)]" : ""}`}
                    style={{ left: `${t * 100}%`, top: `${y / 85 * 100}%`, transform: "translate(-50%, -50%)" }}
                  >
                    <span
                      className={`block rounded-full border ${active ? "h-[19px] w-[19px] border-white/90" : "h-[13px] w-[13px] border-white/75"}`}
                      style={{
                        background: active
                          ? "radial-gradient(circle at 33% 24%, #ffffff 0%, #f2faff 33%, #a5cef9 70%, #5599d6 100%)"
                          : "radial-gradient(circle at 34% 25%, #f5fbff 0%, #8db4d9 40%, #3d719f 76%, #1b476f 100%)",
                        boxShadow: active
                          ? "inset -2px -3px 4px rgba(13,79,142,.3), 0 1px 4px rgba(0,0,0,.6), 0 0 19px 5px rgba(115,199,255,.48)"
                          : "inset -2px -3px 3px rgba(0,23,53,.65), 0 1px 3px rgba(0,0,0,.6), 0 0 5px rgba(70,165,244,.22)",
                      }}
                    />
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Desktop/tablet timeline remains unchanged. */}
          <nav aria-label="Mission timeline" className="relative mt-8 hidden pt-4 pb-2 sm:block lg:hidden">
            <svg viewBox="0 0 1200 72" fill="none" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-1 hidden h-16 w-full lg:block">
              <path d="M 0 10 Q 600 74 1200 10" stroke="rgba(127, 178, 238, 0.32)" strokeWidth="1.5" />
            </svg>
            <ol className="relative grid grid-cols-3 gap-4 lg:grid-cols-6 lg:items-end">
              {nav.map((item, idx) => {
                const isNext = nextItem?.stage.to === item.to;
                return (
                  <li key={item.to} className={TIMELINE_OFFSETS[idx]}>
                    <Link to={item.to} className="group flex flex-col items-center gap-2.5 rounded-xl px-2 py-1.5 text-center transition-colors hover:bg-white/5">
                      <span className={`font-display text-xs ${isNext ? "font-bold text-white" : "font-medium text-white/65 group-hover:text-white"}`}>{item.label}</span>
                      <span className={`h-3 w-3 rounded-full transition-transform group-hover:scale-125 ${isNext ? "bg-white shadow-[0_0_0_5px_rgba(255,255,255,0.22),0_0_16px_rgba(56,182,255,0.85)]" : "border-2 border-white/60 bg-[#05182d]"}`} />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
          {/* Desktop orbit: ONE SVG renders the curve AND its six visible dots.
              This makes it mathematically impossible for a dot to drift off the line. */}
          <nav aria-label="Mission timeline" className="relative mt-10 hidden h-[116px] lg:block">
            <svg
              viewBox="0 0 1200 150"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 w-full"
              style={{ top: 0, height: 150 }}
            >
              <defs>
                <radialGradient id="homeOrbitDot" cx="32%" cy="25%" r="80%">
                  <stop offset="0%" stopColor="#f2fbff" />
                  <stop offset="48%" stopColor="#8ec4ef" />
                  <stop offset="100%" stopColor="#24587d" />
                </radialGradient>
                <radialGradient id="homeOrbitActive" cx="32%" cy="25%" r="80%">
                  <stop offset="0%" stopColor="#fff" />
                  <stop offset="50%" stopColor="#d8f3ff" />
                  <stop offset="100%" stopColor="#5aa5e5" />
                </radialGradient>
                <filter id="homeOrbitGlow" x="-250%" y="-250%" width="600%" height="600%">
                  <feGaussianBlur stdDeviation="6" />
                </filter>
              </defs>
              <path
                d="M 0 8.375 Q 600 143.375 1200 8.375"
                stroke="rgba(132,194,252,.65)"
                strokeWidth="1.6"
              />
              {nav.map((item, idx) => {
                const active = nextItem?.stage.to === item.to;
                const t = (idx + 0.5) / nav.length;
                const cx = 1200 * t;
                const cy = 8.375 + 270 * t * (1 - t);
                return (
                  <g key={item.to}>
                    {active && (
                      <>
                        <circle cx={cx} cy={cy} r="19" fill="#4ab2ff" opacity=".43" filter="url(#homeOrbitGlow)" />
                        <circle cx={cx} cy={cy} r="13" fill="none" stroke="#92d3ff" strokeOpacity=".45" strokeWidth="4" />
                      </>
                    )}
                    <circle cx={cx} cy={cy} r={active ? 8 : 6} fill={active ? "url(#homeOrbitActive)" : "url(#homeOrbitDot)"} stroke="#e6f5ff" strokeOpacity=".85" strokeWidth="1.5" />
                    <circle cx={cx - 1.6} cy={cy - 1.8} r="1.8" fill="white" opacity=".8" />
                  </g>
                );
              })}
            </svg>
            {nav.map((item, idx) => {
              const isNext = nextItem?.stage.to === item.to;
              const t = (idx + 0.5) / nav.length;
              const y = 8.375 + 270 * t * (1 - t);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-label={item.label}
                  aria-current={isNext ? "step" : undefined}
                  className="group absolute top-0 z-10 flex h-[150px] w-[145px] flex-col items-center"
                  style={{ left: `${t * 100}%`, transform: "translateX(-50%)" }}
                >
                  <span className={`absolute -top-3 whitespace-nowrap font-display text-xs ${isNext ? "font-bold text-white" : "font-medium text-white/75 group-hover:text-white"}`}>{item.label}</span>
                  {/* Invisible 36px hit target for the SVG dot directly beneath it. */}
                  <span aria-hidden="true" className="absolute h-9 w-9 rounded-full" style={{ top: `${y}px`, transform: "translateY(-50%)" }} />
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Mobile: compact Figma dashboard below orbital hero, matching dark surface. */}
      <section className="bg-[#06172c] px-5 pb-9 pt-4 text-white sm:hidden">
        <div className="mx-auto max-w-md space-y-4">
          <div className="rounded-3xl bg-stage-1 p-6 shadow-lg">
            <h2 className="font-display text-xl font-bold leading-snug">{nextItem?.doc.title || "All worksheets complete"}</h2>
            <Link to={nextItem ? `/worksheets/${nextItem.doc.id}` : "/documents"} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-1.5 text-xs font-semibold text-navy">
              Continue <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-white"><ArrowRight size={15}/></span>
            </Link>
          </div>
          <div className="flex items-center gap-5 rounded-3xl border border-white/15 bg-white/5 px-6 py-5">
            <div className="relative grid h-[72px] w-[72px] shrink-0 place-items-center rounded-full" style={{background:`conic-gradient(#38b6ff ${overallPct}%, rgba(255,255,255,.12) 0)`}}>
              <div className="grid h-[54px] w-[54px] place-items-center rounded-full bg-[#091e39] text-xs font-semibold">{overallPct}%</div>
            </div>
            <p className="font-display text-base font-semibold">{overallPct}% of the guide</p>
          </div>
          <h2 className="pt-5 font-display text-3xl font-bold">Your mission path.</h2>
        </div>
      </section>

      {/* ── Section 2: Welcome Back Dashboard ──────────────────────────── */}
      <section className="mx-auto hidden max-w-7xl px-5 py-14 sm:block md:px-8 md:py-16">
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
                    <span className="truncate font-medium text-slate">{s.short}</span>
                    <div className="h-1.5 overflow-hidden rounded-full bg-card">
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

      {/* ── Section 3: Your Mission Path (6 Stage Cards) ───────────────── */}
      <section id="mission-path" className="mx-auto max-w-7xl bg-[#06172c] px-5 py-8 sm:bg-transparent md:px-8 md:py-14">
        <Reveal>
          <h2 className="hidden font-display text-3xl font-bold tracking-tight text-ink sm:block md:text-4xl">
            Your mission path.
          </h2>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:mt-7 sm:gap-5 lg:grid-cols-3">
          {STAGE_CARDS.map((s, i) => {
            const c = stageClasses[s.color];
            const st = stageStats[s.key];
            const inkCls = s.darkInk ? "text-[#022d51]" : "text-white";
            return (
              <Reveal key={s.key} delay={i * 50}>
                <Link
                  to={s.to}
                  className={`group relative flex h-40 flex-col justify-between overflow-hidden rounded-3xl p-4 shadow-sm transition-transform hover:-translate-y-1 sm:h-56 sm:p-6 ${c.bg} ${inkCls}`}
                >
                  <img
                    src={s.img}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 h-full w-2/3 object-cover opacity-35 mix-blend-luminosity transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="relative z-10 flex justify-end">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current/25 bg-white/15 backdrop-blur-sm transition-transform group-hover:rotate-12">
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </div>

                  <div className="relative z-10">
                    <h3 className="font-display text-base font-bold sm:text-2xl">{s.label}</h3>
                    <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-black/15">
                      <div
                        className="h-full rounded-full bg-white/90"
                        style={{ width: `${st.total ? Math.max(st.pct, 6) : 14}%` }}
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

      {/* ── Section 5: Stuck? Just Ask. (Career Helper Banner) ─────────── */}
      <section className="mx-auto max-w-7xl px-5 pb-14 md:px-8">
        <Reveal
          className="grid items-center gap-8 overflow-hidden rounded-3xl p-8 text-white shadow-lg md:p-12 lg:grid-cols-12"
          style={{
            background: "radial-gradient(circle at 80% 50%, #0d3c66 0%, #051e36 55%, #020f1d 100%)",
          }}
        >
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              Stuck? Just ask.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75 md:text-base">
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
              <strong>mission graphics designer</strong> or <strong>3D visualisation</strong> for space agencies.
            </div>
            <div className="ml-auto max-w-sm rounded-2xl rounded-br-sm bg-stage-2 px-4 py-3 text-sm text-white shadow">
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

      {/* ── Space Academy activity gallery — below the original Figma Home */}
      <AcademyPhotoGallery />

      {/* ── Section 6: Supported By ────────────────────────────────────── */}
      <SupportersGrid />
    </div>
  );
}
