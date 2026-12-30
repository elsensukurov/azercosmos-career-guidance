import { Check, Eye, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import {
  activityStats,
  isFillable,
  percent,
  progressLabel,
} from "../worksheets/api";
import { documentsByPage } from "../data/documents";

const heading =
  "font-body text-[clamp(32px,3.9vw,56.16px)] font-bold leading-none tracking-[-.05em] text-ink";

function statusFor(id, progress) {
  const item = progress?.[id];
  if (!isFillable(id))
    return {
      label: progress?.completed?.includes(id) ? "Complete" : "Read online",
      icon: Eye,
    };
  if (item?.lockedBy) return { label: "Locked", icon: LockKeyhole };
  const pct = percent(item?.filled ?? 0, item?.total);
  return { label: progressLabel(item), pct, icon: pct === 100 ? Check : null };
}

function materialRows(materials, progress) {
  return materials.map(([id, title]) => ({
    id,
    title,
    to: "/worksheets/" + id,
    ...statusFor(id, progress),
  }));
}
export function StageProgress({ progress, stage, materials, photo, children }) {
  const { pct } = activityStats(documentsByPage[stage], progress);
  const rows = materialRows(materials, progress);
  return (
    <div
      id="evaluation"
      className={
        "grid scroll-mt-[var(--header-height)] gap-3.5" +
        (children || photo ? " md:grid-cols-[5fr_4fr]" : "")
      }
    >
      <div className="rounded-[30px] border border-line bg-paper p-6 text-ink lg:min-h-[356px] lg:p-[34px]">
        <h2 className="font-body text-[23px] font-bold leading-[1.1] tracking-tight">
          My Progress
        </h2>
        <p className="mb-2 mt-7 text-[clamp(64px,6vw,86.4px)] font-bold leading-none tracking-[-.055em]">
          {progress ? (
            <>
              {pct}
              <span className="align-middle text-[.42em]">%</span>
            </>
          ) : (
            "—"
          )}
        </p>
        {rows.map(({ id, title, to, label }) => (
          <Link
            key={id}
            to={to}
            className="flex items-center justify-between gap-3 border-t border-line py-3 text-[14.5px] hover:underline"
          >
            {title}
            <span className="shrink-0 font-medium text-slate">{label}</span>
          </Link>
        ))}
      </div>
      {children ??
        (photo && (
          <img
            className="h-full w-full rounded-[30px] object-cover md:h-0 md:min-h-full"
            src={photo}
            alt=""
            loading="lazy"
          />
        ))}
    </div>
  );
}

export default function StageSummary({
  progress,
  stage,
  materials,
  photo,
  children,
}) {
  const practical = stage === "practicalPhases";
  const rows = materialRows(materials, progress);
  return (
    <section className="stage-content py-16 lg:pt-[115px] lg:pb-[59px]">
      {children ?? <StageProgress {...{ progress, stage, materials, photo }} />}
      <h2 id="books" className={heading + " mt-16 scroll-mt-28 lg:mt-[115px]"}>
        Resources
      </h2>
      <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:mt-[46px] lg:grid-cols-3">
        {rows.map(({ id, title, to, label, pct, icon: Icon }) => (
          <Link
            key={id}
            to={to}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-line bg-paper motion-safe:transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
          >
            <div
              className={
                "flex h-[190px] justify-center overflow-hidden pt-7 " +
                (practical ? "bg-[#fef2d3]" : "bg-stage-2/10")
              }
            >
              <img
                className="h-fit w-[62%] rounded-md shadow-lg motion-safe:transition-transform group-hover:-translate-y-1.5"
                src="/worksheet-pages/03-self-perception-worksheet/1.webp"
                alt=""
                loading="lazy"
              />
            </div>
            <div className="flex min-h-[126px] flex-1 flex-col justify-between gap-4 p-[23px]">
              <h3 className="font-body text-[19px] font-bold leading-tight tracking-tight text-ink">
                {title}
              </h3>
              <div
                className={
                  "flex items-center gap-2.5 text-[13px] font-medium " +
                  (label === "Complete" ? "text-green-700" : "text-slate")
                }
              >
                {Icon && <Icon size={16} aria-hidden="true" />}
                {label}
                {pct != null && (
                  <span className="ml-2 h-[3px] flex-1 rounded-full bg-line">
                    <span
                      style={{ width: pct + "%" }}
                      className={
                        "block h-full rounded-full " +
                        (pct === 100
                          ? "bg-green-600"
                          : practical
                            ? "bg-stage-3"
                            : "bg-stage-2")
                      }
                    />
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
