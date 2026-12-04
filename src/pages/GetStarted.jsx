import { touchFeedback } from "../interactions/touchFeedback";
import { stageMetaByKey } from "../config/stageMeta";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import Checklist from "../components/Checklist";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import PageDownloads from "../components/PageDownloads";
import { nav } from "../config/site";
import { documentsByPage } from "../data/documents";
import { getStartedChecklist } from "../data/checklists";

const phases = [
  { title: "Know yourself", desc: "Stages to figure out your strengths and interests", to: "/potential", style: "bg-stage-1 text-white" },
  { title: "Test it for real", desc: "Stages to test ideas against the real world", to: "/practical-phases", style: "stage-link-card-photo bg-[#143e65] text-white", image: stageMetaByKey.training.eventPhoto.src },
  { title: "Make a plan", desc: "Stages to organise everything into a plan", to: "/conclusion", style: "bg-paper text-ink border border-line" },
];
export default function GetStarted() {
  return <div className="figma-stage-page bg-page-bg bg-constellations">
    <PageHero lines={["Let's get", "started."]} accentIndex={1} color="stage-1" image={stageMetaByKey.getStarted.eventPhoto} subtitle={"Six stages. One plan. Start here."} />
    <section className="stage-content pb-14 pt-16 md:pb-20 md:pt-20 lg:pt-[112px]">
      <Reveal as="p" className="max-w-[923px] font-display text-[clamp(27px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink">This guide is built around <span className="text-stage-1">six stages</span>. You don't need to finish them in one sitting, and it's fine to come back as your thinking changes.</Reveal>
      <Reveal as="div" className="mt-16 lg:mt-[115px]" id="how-it-works"><h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">How this works</h2><p className="mt-2 text-sm text-slate lg:text-[16.56px]">Revisiting an earlier stage is normal, not a sign you're behind.</p>
        <div className="mt-7 grid gap-3.5 md:grid-cols-3 lg:mt-[43px]">{phases.map((phase) => <Link key={phase.title} to={phase.to} {...touchFeedback} className={`group relative flex min-h-[245px] flex-col justify-end overflow-hidden rounded-[30px] p-6 stage-link-card touch-manipulation motion-safe:transition-transform motion-safe:engaged:-translate-y-1 lg:min-h-[374px] lg:p-[34px] ${phase.style}`}>
          {phase.image && <><img src={phase.image} alt="" className="absolute inset-0 h-full w-full object-cover motion-safe:transition-[scale] duration-300 motion-safe:group-engaged:scale-105"/><span className="absolute inset-0 bg-gradient-to-b from-[#001a33]/85 via-[#001a33]/25 via-65% to-[#001a33]/80"/></>}
          <span className="stage-link-icon absolute right-7 top-7 grid size-12 place-items-center rounded-full border border-current/50"><ArrowUpRight size={17} aria-hidden="true" /></span><div className="stage-link-copy"><h3 className="text-xl font-bold leading-[1.02] tracking-[-.045em] lg:text-[34.56px]">{phase.title}</h3><p className="mt-1 max-w-[320px] text-xs leading-relaxed opacity-80 lg:mt-3 lg:text-[15.5px]">{phase.desc}</p></div>
        </Link>)}</div>
      </Reveal>
      <Reveal as="div" id="checklist" className="mt-16 lg:mt-[112px]"><h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">Before you start</h2><p className="mb-6 mt-2 text-sm text-slate">A little preparation makes the rest of the guide go faster.</p><Checklist items={getStartedChecklist}/></Reveal>
    </section>
    <section className="stage-quote bg-stage-1 text-white"><div className="stage-content py-16 lg:py-[112px]"><Reveal as="blockquote" className="max-w-[950px] font-display text-3xl font-medium leading-[1.12] tracking-tight lg:text-[56px]">“There's no wrong way to begin. If you already have a career idea in mind, jump to the next stage and use it as a hypothesis to test rather than a fixed answer.”</Reveal></div></section>
    <PageDownloads items={documentsByPage.getStarted} color="stage-1" progressImage="/photos/documents-hero.jpg"/>
    <StageNav next={{to:nav[1].to,label:nav[1].label}}/>
  </div>;
}
