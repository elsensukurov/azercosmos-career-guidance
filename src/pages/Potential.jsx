import { Check, Eye, LockKeyhole } from "lucide-react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import StageLock from "../components/StageLock";
import { useAuth } from "../auth/AuthContext";
import useProgress from "../worksheets/useProgress";
import {
  activityStats,
  isFillable,
  percent,
  progressLabel,
} from "../worksheets/api";
import AnswerCards from "../components/AnswerCards";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav } from "../config/site";
import { documentsByPage } from "../data/documents";
import { potentialQuestions } from "../data/potentialQuestions";

const materials = [
  ["03-self-perception-worksheet", "Self-perception & perception by others"],
  ["04-potential-analysis-task", "Potential analysis — paper airplane task"],
  ["12-my-potential-at-a-glance", "My potential — at a glance"],
];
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

function StageSummary({ progress }) {
  const { pct } = activityStats(documentsByPage.potential, progress);
  const rows = materials.map(([id, title]) => ({
    id,
    title,
    to: "/worksheets/" + id,
    ...statusFor(id, progress),
  }));
  return (
    <section className="stage-content py-16 lg:pt-[115px] lg:pb-[59px]">
      <div
        id="evaluation"
        className="grid scroll-mt-28 gap-3.5 md:grid-cols-[5fr_4fr]"
      >
        <div className="rounded-[30px] border border-line bg-paper p-6 text-ink lg:min-h-[356px] lg:p-[34px]">
          <h2 className="font-body text-[23px] font-bold leading-[1.1] tracking-tight">
            Your progress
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
        <img
          className="h-full w-full rounded-[30px] object-cover md:h-0 md:min-h-full"
          src="/photos/conclusion-hero.jpg"
          alt=""
          loading="lazy"
        />
      </div>
      <h2 id="books" className={heading + " mt-16 scroll-mt-28 lg:mt-[115px]"}>
        Worksheets for this stage
      </h2>
      <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:mt-[46px] lg:grid-cols-3">
        {rows.map(({ id, title, to, label, pct, icon: Icon }) => (
          <Link
            key={id}
            to={to}
            className="group flex flex-col overflow-hidden rounded-[26px] border border-line bg-paper motion-safe:transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
          >
            <div className="flex h-[190px] justify-center overflow-hidden bg-stage-2/10 pt-7">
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
                        (pct === 100 ? "bg-green-600" : "bg-stage-2")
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

export default function Potential() {
  const progress = useProgress();
  const { user } = useAuth();
  const [params] = useSearchParams();
  const book = params.get("book");
  if (book === "student" || book === "workbook")
    return (
      <Navigate
        replace
        to={"/documents?stage=potential&book=" + book + "#books"}
      />
    );
  const lockedBy = progress?.[materials[0][0]]?.lockedBy;
  return (
    <div className="figma-stage-page bg-page-bg bg-constellations">
      <div className="[&_h1]:font-body [&_h1_span]:text-white">
        <PageHero
          lines={["Discover your", "strengths."]}
          accentIndex={1}
          color="stage-2"
          image={{
            src: "/photos/potential-hero.jpg",
            alt: "Pupils taking part in a science experiment",
          }}
          subtitle="Find what you're good at."
        />
      </div>
      <section className="stage-content py-16 md:py-20 lg:py-[115px]">
        <Reveal
          as="p"
          id="roadmap"
          className="max-w-[923px] scroll-mt-28 text-[clamp(27px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink"
        >
          Strengths are often{" "}
          <span className="text-[#006a9f]">
            invisible to the person who has them
          </span>{" "}
          — ask someone who knows you well.
        </Reveal>
        <div
          id="assessment"
          className="mt-16 scroll-mt-28 lg:mt-[180px] lg:[&_form]:mt-[43px]"
        >
          <h2 className={heading}>A short exercise</h2>
          <p className="mt-4 text-[16.56px] leading-[1.55] text-slate">
            Open the worksheet, then answer these before you fill it in:
          </p>
          {lockedBy ? (
            <StageLock required={lockedBy} />
          ) : (
            (progress || user.dev) && (
              <AnswerCards
                questions={potentialQuestions}
                stage="potential"
                color="stage-2"
              />
            )
          )}
        </div>
      </section>
      <section className="bg-stage-2 text-white">
        <div className="stage-content py-16 md:py-20 lg:py-[115px]">
          <Reveal
            as="blockquote"
            id="next-steps"
            className="max-w-[911px] text-[clamp(27px,3.8vw,54.72px)] font-medium leading-[1.12] tracking-[-.045em] lg:min-h-[306px]"
          >
            “Don't filter your answers by what sounds impressive. "I'm good at
            calming people down" is just as useful here as "I'm good at maths."”
          </Reveal>
        </div>
      </section>
      <StageSummary progress={progress} />
      <StageNav next={nav[2]} />
    </div>
  );
}
