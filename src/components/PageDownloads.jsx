import Reveal from "./Reveal";
import DocumentCard from "./DocumentCard";
import useProgress from "../worksheets/useProgress";
import { fillableIds, isFillable, percent, progressLabel } from "../worksheets/api";

const STAGE_IMAGES = {
  "stage-1": "/images/figma/stage-1.png",
  "stage-2": "/images/figma/stage-2.png",
  "stage-3": "/images/figma/stage-3.png",
  "stage-4": "/images/figma/stage-4.png",
  "stage-5": "/images/figma/stage-5.png",
  "stage-6": "/images/figma/stage-6.png",
};

// The worksheets for one stage page, paired with a stage progress summary.
export default function PageDownloads({ items, color = "stage-2", progressImage = null, overallProgress = false }) {
  const progress = useProgress();
  if (!items || items.length === 0) return null;

  const ids = overallProgress ? fillableIds : items.map((doc) => doc.id).filter(isFillable);
  const filled = ids.reduce((count, id) => count + (progress?.[id]?.filled ?? 0), 0);
  const total = ids.reduce((count, id) => count + (progress?.[id]?.total ?? 0), 0);
  const pct = ids.length ? percent(filled, total) : 100;

  return (
    <section>
      <div className="stage-content mx-auto max-w-5xl px-5 py-12 md:px-8 md:py-16 lg:pt-[112px]">
        {/* Stage Progress + Photo Bento */}
        <Reveal className="mb-12 grid grid-cols-1 gap-3.5 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:mb-[106px]">
          <div className="flex flex-col justify-between rounded-[30px] border border-line bg-paper p-6 shadow-sm lg:min-h-[340px] lg:p-[34px]">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Your progress</h2>
              <p className="mt-2 font-display text-5xl font-bold tracking-tight text-ink lg:text-[80px]">
                {progress || !ids.length ? <>{pct}<span className="text-[.42em]">%</span></> : "—"}
              </p>
            </div>
            <ul className="mt-5 divide-y divide-line text-sm">
              {items.map((doc) => {
                const p = progress?.[doc.id];
                const status = isFillable(doc.id) ? (progress ? progressLabel(p) : "Fill in online") : "Read online";
                return (
                  <li key={doc.id} className="flex items-center justify-between gap-4 py-2.5">
                    <span className="min-w-0 truncate font-medium text-ink">{doc.title}</span>
                    <span className="shrink-0 text-xs font-medium text-slate">{status}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="relative min-h-[200px] overflow-hidden rounded-[30px] bg-card shadow-sm">
            <img
              src={progressImage || STAGE_IMAGES[color] || STAGE_IMAGES["stage-2"]}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </Reveal>

        <Reveal as="h2" className="font-display text-2xl font-bold tracking-tight text-ink lg:text-[56px]">
          Worksheets for this stage
        </Reveal>

        <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} progress={progress} color={color} variant="stage" />
          ))}
        </div>
      </div>
    </section>
  );
}
