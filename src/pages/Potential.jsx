import { findCompanion } from "../../shared/companions";
import { PotentialCompanion } from "../components/SpaceCompanion";
import StageSummary, { StageProgress } from "../components/StageSummary";
import { Navigate, useSearchParams } from "react-router-dom";
import StageLock from "../components/StageLock";
import { useAuth } from "../auth/AuthContext";
import useProgress from "../worksheets/useProgress";
import AnswerCards from "../components/AnswerCards";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav } from "../config/site";
import { potentialQuestions } from "../data/potentialQuestions";

const materials = [
  ["03-self-perception-worksheet", "Self-perception & perception by others"],
  ["04-potential-analysis-task", "Potential analysis - paper airplane task"],
  ["12-my-potential-at-a-glance", "My potential - at a glance"],
];
const heading =
  "font-body text-[clamp(32px,3.9vw,56.16px)] font-bold leading-none tracking-[-.05em] text-ink";

export default function Potential() {
  const progress = useProgress();
  const { user } = useAuth();
  const match = findCompanion(user.companion?.id);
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
          subtitle="Find what you are good at."
        />
      </div>
      <section className="py-16 md:py-20 lg:py-[115px]">
        <div className="bg-stage-2 text-white">
        <div className="stage-content py-12 md:py-16 lg:py-[80px]">
          <Reveal
            as="blockquote"
            id="next-steps"
            className="max-w-[911px] text-[clamp(27px,3.8vw,54.72px)] font-medium leading-[1.12] tracking-[-.045em] "
          >
            “Do not filter your answers by what sounds impressive. "I am good at
            calming people down" is just as useful here as "I am good at
            maths."”
          </Reveal>
        </div>
        </div>
      </section>
      <div
        id="assessment"
        className="stage-content pt-16 md:pt-20 lg:pt-[115px] lg:[&_form]:mt-[43px]"
      >
        <h2 className={heading}>What Makes You Unique?</h2>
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
      <StageSummary stage="potential" progress={progress} materials={materials}>
        <Reveal
          as="p"
          id="roadmap"
          className="max-w-[923px] scroll-mt-[var(--header-height)] text-[clamp(27px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink"
        >
          Strengths are often{" "}
          <span className="text-[#006a9f]">
            invisible to the person who has them
          </span>{" "}
          - ask someone who knows you well.
        </Reveal>
        <div className="mt-16 lg:mt-[115px]">
          <StageProgress
            stage="potential"
            progress={progress}
            materials={materials}
          >
            {match && <PotentialCompanion match={match} />}
          </StageProgress>
        </div>
      </StageSummary>
      <StageNav next={nav[2]} />
    </div>
  );
}
