import { Link, Navigate, useSearchParams } from "react-router-dom";
import StageLock from "../components/StageLock";
import { useAuth } from "../auth/AuthContext";
import useProgress from "../worksheets/useProgress";
import Checklist from "../components/Checklist";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import StageSummary from "../components/StageSummary";
import Reveal from "../components/Reveal";
import { nav } from "../config/site";

const phases = [
  [
    "Half a day to a day",
    "Job shadowing",
    "Follow someone through a normal working day without taking on tasks yourself. Low commitment, high information.",
  ],
  [
    "1–2 weeks",
    "Short work experience",
    "Take on light real tasks under supervision. Good for testing whether an industry feels right before committing further.",
  ],
  [
    "Several weeks or more",
    "Extended internship",
    "Work close to a real role with real responsibility. Best once you have already narrowed down a direction.",
  ],
];
const checklist = [
  "Write down two or three questions you want answered by the end",
  "Confirm dress code, start time and what to bring the day before",
  "Bring a notebook — small details fade fast once you are back home",
  "Ask if a supervisor would fill in feedback afterwards",
];
const materials = [
  ["05-practical-research-worksheet", "My researches — career field worksheet"],
  ["13-practice-elements-at-a-glance", "My practice elements — at a glance"],
];
const heading =
  "font-body text-[clamp(32px,3.9vw,56.16px)] font-bold leading-none tracking-[-.05em] text-ink";

export default function PracticalPhases() {
  const progress = useProgress();
  const { user } = useAuth();
  const [params] = useSearchParams();
  const book = params.get("book");
  if (book === "student" || book === "workbook") {
    return (
      <Navigate
        replace
        to={"/documents?stage=practicalPhases&book=" + book + "#books"}
      />
    );
  }
  const lockedBy = progress?.[materials[0][0]]?.lockedBy;
  return (
    <div
      data-stage="stage-3"
      className="figma-stage-page bg-page-bg bg-constellations"
    >
      <div className="[&_h1]:font-body [&_h1_span]:text-[#022d51]">
        <PageHero
          lines={["Time to get", "practical."]}
          accentIndex={1}
          color="stage-3"
          image={{
            src: "/photos/practical-hero.jpg",
            alt: "Two scientists examining a sample in a laboratory",
          }}
          subtitle="Try real work for a day."
        />
      </div>
      <section className="stage-content py-16 md:py-20 lg:py-[115px]">
        <Reveal
          as="p"
          id="roadmap"
          className="max-w-[923px] scroll-mt-28 text-[clamp(27px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink"
        >
          Reading about a job and doing it for a day are{" "}
          <span className="stage-ink">completely different experiences</span>.
          Get real information from real workplaces.
        </Reveal>
        <div id="phases" className="mt-16 scroll-mt-28 lg:mt-[180px]">
          <h2 className={heading}>Ways to get hands-on experience</h2>
          <div className="mt-12 grid gap-x-3.5 gap-y-10 md:grid-cols-3 lg:mt-[100px]">
            {phases.map(([duration, title, description]) => (
              <article key={title} className="pr-2.5">
                <div
                  aria-hidden="true"
                  className="mt-1.5 mb-7 h-0.5 bg-stage-3/35 lg:mb-[38px]"
                >
                  <div className="size-3.5 -translate-y-1.5 rounded-full bg-stage-3 shadow-[0_0_0_6px_#f5ebce]" />
                </div>
                <p className="stage-ink text-sm font-medium leading-[1.55]">
                  {duration}
                </p>
                <h3 className="my-3.5 font-body text-[clamp(24px,2.2vw,31.68px)] font-bold leading-[1.04] tracking-[-.04em] text-ink">
                  {title}
                </h3>
                <p className="max-w-[362px] text-[15.5px] leading-[1.6] text-slate">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
        <div className="mt-16 lg:mt-[115px]">
          <h2 className={heading}>Before you go in</h2>
          <div className="mt-7 lg:mt-[43px]">
            {lockedBy ? (
              <StageLock required={lockedBy} />
            ) : (
              (progress || user.dev) && (
                <Checklist items={checklist} stage="practical-phases" />
              )
            )}
          </div>
        </div>
        <div className="mt-14 rounded-[32px] bg-[#fef2d3] p-6 text-[#06213a] md:grid md:grid-cols-[5fr_7fr] md:gap-8 md:p-8 lg:mt-[115px] lg:min-h-[277px] lg:gap-[57.6px] lg:p-[57.6px]">
          <h2 className="font-body text-3xl font-bold leading-none tracking-[-.045em] lg:text-[46.08px]">
            After it is over
          </h2>
          <p className="mt-4 text-base leading-[1.5] md:mt-0 lg:text-[21.6px]">
            The placement itself is only half the value — what you write down
            afterwards is what informs your next decision. Use the{" "}
            <Link
              className="hover:underline"
              to="/worksheets/pass-placement-review"
            >
              reflection log
            </Link>{" "}
            on the{" "}
            <Link
              className="hover:underline"
              to="/documents?stage=practicalPhases&book=workbook#books"
            >
              Documents page
            </Link>{" "}
            to capture what surprised you, what you would want more of, and what
            you would avoid.
          </p>
        </div>
      </section>
      <section className="bg-stage-3 text-[#022d51]">
        <div className="stage-content py-16 md:py-20 lg:py-[115px]">
          <Reveal
            as="blockquote"
            className="max-w-[911px] text-[clamp(27px,3.8vw,54.72px)] font-medium leading-[1.12] tracking-[-.045em] lg:min-h-[245px]"
          >
            “A placement that confirms a job is not for you is just as useful as
            one that confirms it is. Both are progress.”
          </Reveal>
        </div>
      </section>
      <StageSummary
        stage="practicalPhases"
        progress={progress}
        materials={materials}
        photo="/photos/home-hero.jpg"
      />
      <StageNav next={nav[3]} />
    </div>
  );
}
