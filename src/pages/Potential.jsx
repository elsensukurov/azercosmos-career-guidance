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

const exerciseCards = [
  "List three ways in which you have helped others.",
  "List three subjects or activities you enjoy.",
  "Describe a typical afternoon in your preferred working environment.",
  "Identify one aspect of a job you would prefer to avoid.",
];

export default function Potential() {
  const progress = useProgress();
  const { user } = useAuth();
  const lockedBy = progress?.[documentsByPage.potential[0].id]?.lockedBy;
  return (
    <div className="figma-stage-page bg-page-bg">
      <PageHero lines={["Discover your", "strengths."]} accentIndex={1} color="stage-2" image={stageMetaByKey.potential.eventPhoto} subtitle={"Consider how your skills and interests influence your career choices."} />

      <section className="figma-stage-page bg-page-bg bg-space-grid">
        <div className="mx-auto max-w-5xl px-5 pb-4 pt-14 md:px-8 md:pb-6 md:pt-16">
          <h2 id="roadmap" className="mb-6 scroll-mt-28 font-display text-3xl font-bold tracking-tight text-ink lg:text-5xl">
            My Career Roadmap
          </h2>
          <Reveal
            as="p"
            className="max-w-[840px] font-display text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.12] tracking-[-0.035em] text-ink"
          >
            Ask someone who knows you well to identify <span className="text-stage-2">strengths you may overlook</span>.
          </Reveal>
        </div>
      </section>

      <section className="bg-page-bg bg-space-grid">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal as="div" id="assessment">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">A short exercise</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate md:text-[15px]">
              Consider the following prompts before completing the worksheet.
            </p>
            {lockedBy ? <StageLock required={lockedBy} /> : (progress || user.dev) && <AnswerCards questions={exerciseCards} stage="potential" color="stage-2" />}
          </Reveal>
        </div>
      </section>

      <PageDownloads progress={progress} careerSections items={documentsByPage.potential} color="stage-2" progressImage="/photos/conclusion-hero.jpg" />

      <section className="stage-quote bg-stage-2 text-white">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal as="blockquote" id="next-steps" className="max-w-[900px] font-display text-[clamp(28px,3.2vw,48px)] font-medium leading-[1.16] tracking-[-0.035em]">
            “Consider both interpersonal and academic strengths. Helping a classmate resolve a disagreement is one example of a skill you can apply at work.”
          </Reveal>
        </div>
      </section>

      <StageNav next={{ to: nav[2].to, label: nav[2].label }} />
    </div>
  );
}
