import { Eye } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import useProgress from "../worksheets/useProgress";
import { activityStats } from "../worksheets/api";
import { stageMetaByKey } from "../config/stageMeta";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav } from "../config/site";
import { documentsByPage } from "../data/documents";

const reading = [
  { id: "01-intro-icons-guide", title: "Icons & orientation guide" },
  {
    id: "02-welcome-career-orientation",
    title: "Welcome to your career orientation",
  },
];
const books = "/documents?stage=getStarted&book=";

export default function GetStarted() {
  const progress = useProgress();
  const { search, hash } = useLocation();
  const book = new URLSearchParams(search).get("book");
  // Keep existing worksheet back links and stage-lock shortcuts working.
  if (book || hash === "#books") {
    return (
      <Navigate
        replace
        to={books + (book === "workbook" ? "workbook" : "student") + "#books"}
      />
    );
  }

  const { pct } = activityStats(documentsByPage.getStarted, progress);
  return (
    <div className="figma-stage-page bg-page-bg bg-constellations">
      <section className="relative isolate overflow-hidden bg-stage-1 text-white">
        <div aria-hidden="true" className="absolute inset-y-0 right-0 w-full md:w-[65%]">
          <img src={stageMetaByKey.getStarted.eventPhoto.src} alt="" className="h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-stage-1/65" />
          <div className="absolute inset-0 bg-gradient-to-r from-stage-1 via-stage-1/30 to-transparent" />
        </div>
        <div className="stage-content relative flex min-h-[440px] flex-col justify-center py-20 lg:min-h-[570px] lg:py-28">
          <h1 className="font-body text-[clamp(52px,7vw,104px)] font-bold leading-none tracking-[-.05em] text-white">
            Get Started
          </h1>
          <p className="mt-6 text-lg text-white md:text-xl">
            Prepare to explore your career options.
          </p>
        </div>
      </section>
      <section className="stage-content py-16 md:py-20 lg:py-[115px]">
        <Reveal
          as="h2"
          className="max-w-[923px] text-[clamp(27px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink"
        >
          My Plan
        </Reveal>
        <div className="min-h-[240px] md:min-h-[300px]" />
      </section>
      <section className="bg-stage-1 text-white">
        <div className="stage-content py-16 md:py-20 lg:py-[115px]">
          <Reveal
            as="blockquote"
            className="max-w-[911px] text-[clamp(27px,3.8vw,54.72px)] font-medium leading-[1.12] tracking-[-.045em]"
          >
            “There is no wrong way to begin. If you already have a career idea in
            mind, jump to the next stage and use it as a hypothesis to test
            rather than a fixed answer.”
          </Reveal>
        </div>
      </section>
      <section className="stage-content py-16 lg:pt-[115px] lg:pb-[59px]">
        <h2 className="font-body text-[clamp(32px,3.9vw,56.16px)] font-bold leading-none tracking-[-.05em] text-ink">
          Short Question
        </h2>
        <div className="min-h-[240px] md:min-h-[300px]" />
        <div className="grid gap-3.5 md:grid-cols-[5fr_4fr]">
          <div className="flex flex-col justify-between rounded-[30px] border border-line bg-paper p-6 text-ink lg:min-h-[340px] lg:p-[34px]">
            <h2 className="font-body text-[23px] font-bold leading-[1.1] tracking-tight">
              Your progress
            </h2>
            <p className="my-5 text-[clamp(64px,6vw,86.4px)] font-bold leading-none tracking-[-.055em]">
              {progress ? (
                <>
                  {pct}
                  <span className="align-middle text-[.42em]">%</span>
                </>
              ) : (
                "-"
              )}
            </p>
            <div>
              {reading.map(({ id, title }) => (
                <Link
                  key={id}
                  to={"/worksheets/" + id}
                  className="flex items-center justify-between gap-3 border-t border-line py-3 text-[14.5px] hover:underline"
                >
                  {title}
                  <span className="shrink-0 font-medium text-slate">
                    Read online
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <img
            src="/photos/documents-hero.jpg"
            loading="lazy"
            alt=""
            className="h-full w-full rounded-[30px] object-cover md:h-0 md:min-h-full"
          />
        </div>
        <h2 className="mt-16 font-body text-[clamp(32px,3.9vw,56.16px)] font-bold leading-none tracking-[-.05em] text-ink lg:mt-[115px]">
          Worksheets for this stage
        </h2>
        <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:mt-[46px] lg:grid-cols-3">
          {reading.map(({ id, title }) => (
            <Link
              key={id}
              to={`/worksheets/03-self-perception-worksheet${id === "01-intro-icons-guide" ? "#answers" : "#overview"}`}
              state={{ fromGetStarted: true }}
              className="group overflow-hidden rounded-[26px] border border-line bg-paper motion-safe:transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
            >
              <div className="flex h-[190px] justify-center overflow-hidden bg-stage-1/10 pt-7">
                <img
                  src="/worksheet-pages/03-self-perception-worksheet/1.webp"
                  loading="lazy"
                  alt=""
                  className="h-fit w-[62%] rounded-md shadow-lg motion-safe:transition-transform group-hover:-translate-y-1.5"
                />
              </div>
              <div className="p-[23px]">
                <h3 className="font-body text-[19px] font-bold leading-tight tracking-tight text-ink">
                  {title}
                </h3>
                <span className="mt-3.5 flex items-center gap-2.5 text-[13px] font-medium text-slate">
                  <Eye size={16} aria-hidden="true" />
                  {id === "01-intro-icons-guide" ? "Open answers" : "View worksheet"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <StageNav next={nav[1]} />
    </div>
  );
}
