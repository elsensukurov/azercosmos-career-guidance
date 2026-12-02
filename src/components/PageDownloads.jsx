import Reveal from "./Reveal";
import DocumentCard from "./DocumentCard";
import useProgress from "../worksheets/useProgress";
import { isFillable, percent, progressLabel } from "../worksheets/api";

const STAGE_IMAGES = {
  "stage-1": "/images/figma/stage-1.png",
  "stage-2": "/images/figma/stage-2.png",
  "stage-3": "/images/figma/stage-3.png",
  "stage-4": "/images/figma/stage-4.png",
  "stage-5": "/images/figma/stage-5.png",
  "stage-6": "/images/figma/stage-6.png",
};

// The worksheets for one stage page, paired with a stage progress summary.
export default function PageDownloads({ items, color = "stage-2", progressImage = null }) {
  const progress = useProgress();
  if (!items || items.length === 0) return null;

  const fillable = items.filter((d) => isFillable(d.id));
  let pct = 100;
  if (fillable.length > 0) {
    const filled = fillable.reduce((n, d) => n + (progress?.[d.id]?.filled ?? 0), 0);
    const total = fillable.reduce((n, d) => n + (progress?.[d.id]?.total ?? 0), 0);
    pct = total ? percent(filled, total) : 0;
  }

  return (
    <section className="border-t border-line bg-page-bg">
      <div className="mx-auto max-w-5xl px-5 py-12 md:px-8 md:py-16">
        {/* Stage Progress + Photo Bento */}
        <Reveal className="mb-10 grid gap-5 md:grid-cols-12">
          <div className="flex flex-col justify-between rounded-3xl border border-line bg-paper p-6 shadow-sm md:col-span-7">
            <div>
              <p className="font-display text-xs font-semibold uppercase tracking-wider text-slate">Your progress</p>
              <p className="mt-2 font-display text-4xl font-bold text-ink">{pct}%</p>
            </div>
            <ul className="mt-5 divide-y divide-line text-sm">
              {items.map((doc) => {
                const p = progress?.[doc.id];
                const status = isFillable(doc.id) ? (progress ? progressLabel(p) : "Fill in online") : "Read online";
                return (
                  <li key={doc.id} className="flex items-center justify-between gap-4 py-2.5">
                    <span className="truncate font-medium text-ink">{doc.title}</span>
                    <span className="shrink-0 text-xs font-medium text-slate">{status}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="min-h-[200px] overflow-hidden rounded-3xl border border-line bg-card shadow-sm md:col-span-5">
            <img
              src={progressImage || STAGE_IMAGES[color] || STAGE_IMAGES["stage-2"]}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover"
            />
          </div>
        </Reveal>

        <Reveal>
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Worksheets for this stage</h2>
          <p className="mt-1.5 text-sm text-slate">
            Open them right here and fill in the blanks — your answers are saved automatically.
          </p>
        </Reveal>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {items.map((doc, i) => (
            <DocumentCard key={doc.id} doc={doc} progress={progress} color={color} delay={i * 70} />
          ))}
        </div>
      </div>
    </section>
  );
}
