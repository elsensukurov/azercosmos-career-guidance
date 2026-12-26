import { touchFeedback } from "../interactions/touchFeedback";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { stageClasses } from "../config/colors";

const STAGE_META = {
  "/potential": { color: "stage-2", img: "/images/figma/stage-2.png", desc: "Identify your strengths, interests and preferred working conditions." },
  "/practical-phases": { color: "stage-3", img: "/images/figma/stage-3.png", desc: "Explore work placements and reflect on your experience." },
  "/training": { color: "stage-4", img: "/images/figma/stage-4.png", desc: "Compare apprenticeships, further education and dual study programmes." },
  "/documents": { color: "stage-5", img: "/images/figma/stage-5.png", desc: "Review your progress and request an AI summary of your responses." },
  "/conclusion": { color: "stage-6", img: "/images/figma/stage-6.png", desc: "Prepare a one-page career plan." },
  "/": { color: "stage-1", img: "/images/figma/hero-center.png", desc: "Review your progress across all six stages." },
};

export default function StageNav({ next }) {
  const meta = STAGE_META[next.to];
  const { bg } = stageClasses[meta.color];
  const isLight = meta.color === "stage-3" || meta.color === "stage-4";

  return (
    <nav aria-label="Stage navigation" className="stage-content py-12 lg:pt-[56px] lg:pb-[120px]">
      <Link
        to={next.to}
        {...touchFeedback}
        className={`stage-next-card touch-manipulation relative block overflow-hidden rounded-[32px] focus-visible:outline-2 focus-visible:outline-offset-4 ${bg} ${isLight ? "text-[#022d51]" : "text-white"}`}
      >
        <div className="stage-next-copy relative min-h-[224px] p-7 md:min-h-[320px] lg:min-h-[403px]">
          <span className="stage-next-arrow absolute flex size-11 items-center justify-center rounded-full border border-current lg:size-16">
            <ArrowRight size={20} aria-hidden="true" />
          </span>
          <div className="stage-next-text">
            <h2 className="font-bold leading-[.95] tracking-[-.055em] text-[clamp(34px,5.4vw,77.76px)]">{next.label}</h2>
            <p className="mt-[14px] max-w-[404px] text-sm leading-[1.5] opacity-85 lg:text-[17.28px]">{meta.desc}</p>
          </div>
        </div>
        <div className="stage-next-photo h-52 w-full overflow-hidden md:absolute md:inset-y-0 md:right-0 md:h-full">
          <img src={meta.img} alt="" loading="lazy" className="block size-full object-cover" />
        </div>
      </Link>
    </nav>
  );
}
