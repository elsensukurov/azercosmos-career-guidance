import { useState } from "react";
import Checklist from "../components/Checklist";
import PageHero from "../components/PageHero";
import AcademyPhotoFeature from "../components/AcademyPhotoFeature";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav, site } from "../config/site";
import PageDownloads from "../components/PageDownloads";
import { documentsByPage } from "../data/documents";

const phases = [
  {
    title: "Job shadowing",
    length: "Half a day to a day",
    description:
      "Follow someone through a normal working day without taking on tasks yourself. Low commitment, high information.",
  },
  {
    title: "Short work experience",
    length: "1–2 weeks",
    description:
      "Take on light real tasks under supervision. Good for testing whether an industry feels right before committing further.",
  },
  {
    title: "Extended internship",
    length: "Several weeks or more",
    description:
      "Work close to a real role with real responsibility. Best once you've already narrowed down a direction.",
  },
];

const checklist = [
  "Write down two or three questions you want answered by the end",
  "Confirm dress code, start time, and what to bring the day before",
  "Bring a notebook — small details fade fast once you're back home",
  "Ask if a supervisor would fill in feedback afterwards",
];

export default function PracticalPhases() {
  const [selectedPhase, setSelectedPhase] = useState(0);
  return (
    <div className="figma-stage-page bg-page-bg">
      <PageHero lines={["Time to get", "practical."]} accentIndex={1} color="stage-3" image={site.heroImages.practicalPhases} subtitle={"Try real work for a day."} />

      <section className="figma-stage-page bg-page-bg bg-space-grid">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal
            as="p"
            className="max-w-[820px] font-display text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.12] tracking-[-0.035em] text-ink"
          >
            Reading about a job and doing it for a day are <span className="text-stage-3">completely different experiences.</span> Get real information from real workplaces.
          </Reveal>

          <Reveal as="div" id="phases" className="mt-16">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-[40px]">Ways to get hands-on experience</h2>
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
            <div className="mt-8 hidden gap-8 md:grid md:grid-cols-3">
              {phases.map((item, i) => (
                <Reveal key={item.title} delay={i * 90} className="relative pt-7">
                  <div className="absolute left-0 right-0 top-0 h-px bg-stage-3/35" />
                  <span className="absolute left-0 top-0 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-stage-3" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.02em] text-stage-3">{item.length}</p>
                  <h3 className="mt-2 font-display text-[17px] font-bold leading-tight text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">{item.description}</p>
                </Reveal>
              ))}
            </div>
          </Reveal>

          <Reveal as="div" className="mt-16">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-[40px]">Before you go in</h2>
            <div className="mt-6"><Checklist items={checklist} stage="practical-phases" color="stage-3" /></div>
          </Reveal>

          <Reveal as="div" className="mt-14">
            <div className="rounded-[28px] border border-[#f1dfb0] bg-[#f8edc7] px-6 py-6 md:grid md:grid-cols-[240px_1fr] md:gap-8 md:px-8">
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink">After it's over</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate md:mt-1">
                The placement itself is only half the value — what you write down afterwards is what actually informs your next decision. Use the reflection log from the documents page to capture what surprised you, what you'd want more of, and what you'd want to avoid.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-stage-3 text-[#022d51]">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal as="blockquote" className="max-w-[900px] font-display text-[clamp(28px,3.2vw,48px)] font-medium leading-[1.16] tracking-[-0.035em]">
            “A placement that confirms a job isn't for you is just as useful as one that confirms it is. Both are progress.”
          </Reveal>
        </div>
      </section>

      <AcademyPhotoFeature title={"Exploring paths together"} description={"Career guidance becomes clearer when ideas are discussed and tested."} photos={[{"file": 3, "alt": "Participants exploring the stages of career planning", "caption": "Making career plans more practical."}]} />
      <PageDownloads items={documentsByPage.practicalPhases} color="stage-3" />
      <StageNav prev={{ to: nav[1].to, label: nav[1].label }} next={{ to: nav[3].to, label: nav[3].label }} />
    </div>
  );
}
