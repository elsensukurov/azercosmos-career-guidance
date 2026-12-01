import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { stageClasses } from "../config/colors";

const STAGE_META = {
  "/get-started": { color: "stage-1", img: "/images/figma/stage-1.png", desc: "Six stages. One plan. Start here." },
  "/potential": { color: "stage-2", img: "/images/figma/stage-2.png", desc: "Find what you're good at, what you love and how you like to work." },
  "/practical-phases": { color: "stage-3", img: "/images/figma/stage-3.png", desc: "Try real workplaces: shadow, test and reflect." },
  "/training": { color: "stage-4", img: "/images/figma/stage-4.png", desc: "Compare apprenticeships, studies and dual programmes." },
  "/documents": { color: "stage-5", img: "/images/figma/stage-5.png", desc: "Track every worksheet and get an AI summary of your answers." },
  "/conclusion": { color: "stage-6", img: "/images/figma/stage-6.png", desc: "Turn everything into a one-page plan you can act on." },
  "/": { color: "stage-1", img: "/images/figma/hero-center.png", desc: "Come back to any stage whenever something changes." },
};

export default function StageNav({ prev, next }) {
  const meta = next ? STAGE_META[next.to] || STAGE_META["/potential"] : null;
  const c = meta ? stageClasses[meta.color] : null;
  const isLight = meta?.color === "stage-3" || meta?.color === "stage-4";
  const inkCls = isLight ? "text-[#022d51]" : "text-white";

  return (
    <nav aria-label="Stage navigation" className="mx-auto max-w-5xl px-5 py-10 md:px-8">
      {next && meta && c && (
        <Link
          to={next.to}
          className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl shadow-md transition-transform hover:-translate-y-0.5 md:flex-row md:items-stretch ${c.bg} ${inkCls}`}
        >
          <div className="flex flex-1 flex-col justify-between p-7 md:p-9">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-semibold uppercase tracking-wider opacity-80">
                Next stage
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current/30 bg-white/15 transition-transform group-hover:translate-x-1">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </div>
            <div className="mt-8">
              <h2 className="font-display text-2xl font-bold md:text-3xl">{next.label}</h2>
              <p className="mt-1.5 max-w-md text-sm opacity-85">{meta.desc}</p>
            </div>
          </div>
          <div className="h-44 w-full shrink-0 overflow-hidden md:h-auto md:w-[320px]">
            <img
              src={meta.img}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </Link>
      )}

      {prev && (
        <div className="mt-6 flex justify-start">
          <Link
            to={prev.to}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-5 py-2 font-display text-xs font-semibold text-slate transition-colors hover:bg-card hover:text-ink"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to {prev.label}
          </Link>
        </div>
      )}
    </nav>
  );
}
