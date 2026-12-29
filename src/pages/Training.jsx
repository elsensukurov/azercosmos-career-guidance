import StageLock from "../components/StageLock";
import { useAuth } from "../auth/AuthContext";
import useProgress from "../worksheets/useProgress";
import { stageMetaByKey } from "../config/stageMeta";
import AnswerCards from "../components/AnswerCards";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav } from "../config/site";
import PageDownloads from "../components/PageDownloads";
import { documentsByPage } from "../data/documents";

const questions = [
  "What entry requirements does this route have, and do you meet them?",
  "When could you expect to earn a full salary? How would you cover your costs until then?",
  "Do employers in your chosen field recognise this qualification?",
  "What advice would a current participant give to a new applicant?",
];

export default function Training() {
  const progress = useProgress();
  const { user } = useAuth();
  const lockedBy = progress?.[documentsByPage.training[0].id]?.lockedBy;
  return (
    <div data-stage="stage-4" className="figma-stage-page bg-page-bg bg-constellations">
      <PageHero lines={["Education", "and training."]} accentIndex={1} color="stage-4" image={stageMetaByKey.training.eventPhoto} subtitle={"Compare the qualifications and experience each option offers."} />

      <section className="stage-content py-14 md:py-16 lg:py-[115px]">
        <div>
          <h2 id="roadmap" className="mb-6 scroll-mt-28 font-display text-3xl font-bold tracking-tight text-ink lg:text-5xl">
            My Career Roadmap
          </h2>
          <Reveal
            as="p"
            className="max-w-[923px] text-[clamp(28px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink"
          >
            Many professions offer <span className="stage-ink">several entry routes</span>. Explore how professionals in your chosen field began their careers.
          </Reveal>

          <Reveal as="div" className="mt-16 lg:mt-[115px]">
            <h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">Questions to ask before choosing</h2>
            {lockedBy ? <StageLock required={lockedBy} /> : (progress || user.dev) && <AnswerCards questions={questions} stage="training" color="stage-4" />}
          </Reveal>
        </div>
      </section>

      <PageDownloads progress={progress} careerSections items={documentsByPage.training} color="stage-4" progressImage="/photos/get-started-hero.jpg" />

      <section className="stage-quote bg-stage-4 text-[#022d51]">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal as="blockquote" className="max-w-[900px] font-display text-[clamp(28px,3.2vw,48px)] font-medium leading-[1.16] tracking-[-0.035em]">
            “Ask a student or apprentice about the demands of their programme and how they balance study with practical experience.”
          </Reveal>
        </div>
      </section>

      <StageNav next={{ to: nav[4].to, label: nav[4].label }} />
    </div>
  );
}
