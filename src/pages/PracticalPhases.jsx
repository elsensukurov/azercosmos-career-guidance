import StageLock from "../components/StageLock";
import { useAuth } from "../auth/AuthContext";
import useProgress from "../worksheets/useProgress";
import { stageMetaByKey } from "../config/stageMeta";
import { useState } from "react";
import Checklist from "../components/Checklist";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav } from "../config/site";
import PageDownloads from "../components/PageDownloads";
import { documentsByPage } from "../data/documents";

const phases = [
  {
    title: "Job shadowing",
    length: "Half a day to one day",
    description:
      "Observe a professional during a typical working day. Note their responsibilities and the skills they use.",
  },
  {
    title: "Short placement",
    length: "1–2 weeks",
    description:
      "Complete supervised tasks to assess whether the work suits your interests and abilities.",
  },
  {
    title: "Extended internship",
    length: "Several weeks or more",
    description:
      "Take responsibility for assigned tasks over several weeks and apply your skills in a professional setting.",
  },
];

const checklist = [
  "Prepare two or three questions to explore during your placement.",
  "Confirm the start time, dress code and required materials in advance.",
  "Bring a notebook to record your observations.",
  "Ask your supervisor to provide feedback after the placement.",
];

export default function PracticalPhases() {
  const progress = useProgress();
  const { user } = useAuth();
  const lockedBy = progress?.[documentsByPage.practicalPhases[0].id]?.lockedBy;
  const [selectedPhase, setSelectedPhase] = useState(0);
  return (
    <div data-stage="stage-3" className="figma-stage-page bg-page-bg bg-constellations">
      <PageHero lines={["Workplace", "experience."]} accentIndex={1} color="stage-3" image={stageMetaByKey.practicalPhases.eventPhoto} subtitle={"Explore careers through observation and supervised practice."} />

      <section className="stage-content py-14 md:py-16 lg:py-[115px]">
        <div>
          <h2 id="roadmap" className="mb-6 scroll-mt-28 font-display text-3xl font-bold tracking-tight text-ink lg:text-5xl">
            My Career Roadmap
          </h2>
          <Reveal
            as="p"
            className="max-w-[923px] text-[clamp(28px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink"
          >
            A placement helps you compare <span className="stage-ink">your expectations</span> with the daily responsibilities of a role.
          </Reveal>

          <Reveal as="div" id="phases" className="mt-16 lg:mt-[115px]">
            <h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">Types of work experience</h2>
            {/* Mobile: Figma tabs with stacked cards. Desktop keeps original 3 columns. */}
            <div className="mt-7 md:hidden">
              <div className="grid grid-cols-3 gap-1 border-b border-line" role="tablist" aria-label="Experience types">
                {phases.map((item, i) => (
                  <button key={item.title} id={`phase-tab-${i}`} type="button" role="tab" aria-selected={selectedPhase === i}
                    aria-controls={`phase-panel-${i}`} onClick={() => {
                      setSelectedPhase(i);
                      document.getElementById(`phase-panel-${i}`)?.scrollIntoView({behavior:"smooth",block:"center"});
                    }}
                    className={`min-w-0 border-b-[3px] px-1.5 py-3 text-center text-[11px] leading-tight font-semibold transition-colors ${selectedPhase === i ? "border-stage-3 text-ink" : "border-transparent text-slate"}`}>
                    {item.title}
                  </button>
                ))}
              </div>
              <div className="relative mt-6 space-y-4 border-l border-stage-3/30 pl-5">
                {phases.map((item,i) => (
                  <article id={`phase-panel-${i}`} key={item.title} role="tabpanel" aria-labelledby={`phase-tab-${i}`}
                    className={`relative scroll-mt-28 rounded-[25px] border bg-paper p-5 shadow-sm transition-colors ${selectedPhase===i ? "border-stage-3/60" : "border-line"}`}>
                    <span aria-hidden="true" className="absolute -left-[25px] top-9 h-3 w-3 rounded-full bg-stage-3 shadow-[0_0_0_5px_#f8f9fb]" />
                    <h3 className="font-display text-lg font-bold text-ink">{item.title}</h3>
                    <p className="mt-2 text-[13px] leading-6 text-slate">{item.description}</p>
                    <span className="mt-4 inline-flex rounded-full border border-line px-3 py-1.5 text-[11px] font-semibold text-slate">{item.length}</span>
                  </article>
                ))}
              </div>
            </div>
            <div className="mt-10 hidden gap-3.5 md:grid md:grid-cols-3 lg:mt-[68px]">
              {phases.map((item, i) => (
                <Reveal key={item.title} delay={i * 90} className="relative pt-[43px] pr-4">
                  <div className="absolute left-0 right-0 top-0 h-px bg-stage-3/35" />
                  <span className="absolute left-0 top-0 size-3.5 -translate-y-1/2 rounded-full bg-stage-3 shadow-[0_0_0_6px_#f8b50030]" />
                  <p className="text-sm font-medium stage-ink">{item.length}</p>
                  <h3 className="mt-3 text-[clamp(22px,2.2vw,31.68px)] font-bold leading-[1.04] tracking-[-.04em] text-ink">{item.title}</h3>
                  <p className="mt-3 max-w-[362px] text-[15.5px] leading-[1.6] text-slate">{item.description}</p>
                </Reveal>
              ))}
            </div>
          </Reveal>

          <Reveal as="div" className="mt-16 lg:mt-[115px]">
            <h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">Before your placement</h2>
            <div className="mt-7 lg:mt-[43px]">{lockedBy ? <StageLock required={lockedBy} /> : (progress || user.dev) && <Checklist items={checklist} stage="practical-phases" color="stage-3" />}</div>
          </Reveal>

          <Reveal as="div" className="mt-14 lg:mt-[115px]">
            <div className="rounded-[32px] bg-[#fef2d3] p-6 text-[#06213a] md:grid md:grid-cols-[5fr_7fr] md:gap-8 md:p-8 lg:min-h-[277px] lg:gap-[57.6px] lg:p-[57.6px]">
              <h2 className="text-3xl font-bold leading-none tracking-[-.045em] lg:text-[46.08px]">After your placement</h2>
              <p className="mt-4 text-base leading-[1.5] md:mt-0 lg:text-[21.6px]">
                Record what surprised you, which tasks you enjoyed and which you would prefer to avoid. Explain how these observations affect your career plans.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <PageDownloads progress={progress} careerSections items={documentsByPage.practicalPhases} color="stage-3" progressImage="/photos/home-hero.jpg" />

      <section className="stage-quote bg-stage-3 text-[#022d51]">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal as="blockquote" className="max-w-[900px] font-display text-[clamp(28px,3.2vw,48px)] font-medium leading-[1.16] tracking-[-0.035em]">
            “Discovering that a role does not suit you can help you identify what to look for in your next placement.”
          </Reveal>
        </div>
      </section>

      <StageNav next={{ to: nav[3].to, label: nav[3].label }} />
    </div>
  );
}
