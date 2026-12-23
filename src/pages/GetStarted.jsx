import { stageMetaByKey } from "../config/stageMeta";
import PageHero from "../components/PageHero";
import Checklist from "../components/Checklist";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import PageDownloads from "../components/PageDownloads";
import { nav } from "../config/site";
import { documentsByPage } from "../data/documents";
import { getStartedChecklist } from "../data/checklists";

export default function GetStarted() {
  return <div className="figma-stage-page bg-page-bg bg-constellations">
    <PageHero lines={["Let's get", "started."]} accentIndex={1} color="stage-1" image={stageMetaByKey.getStarted.eventPhoto} subtitle={"Six stages. One plan. Start here."} />
    <section className="stage-content pb-14 pt-16 md:pb-20 md:pt-20 lg:pt-[112px]">
      <Reveal as="p" className="max-w-[923px] font-display text-[clamp(27px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink">This guide is built around <span className="text-stage-1">six stages</span>. You don't need to finish them in one sitting, and it's fine to come back as your thinking changes.</Reveal>
      <Reveal as="div" id="checklist" className="mt-16 lg:mt-[112px]"><h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">Before you start</h2><p className="mb-6 mt-2 text-sm text-slate">A little preparation makes the rest of the guide go faster.</p><Checklist items={getStartedChecklist}/></Reveal>
    </section>
    <section className="stage-quote bg-stage-1 text-white"><div className="stage-content py-16 lg:py-[112px]"><Reveal as="blockquote" className="max-w-[950px] font-display text-3xl font-medium leading-[1.12] tracking-tight lg:text-[56px]">“There's no wrong way to begin. If you already have a career idea in mind, jump to the next stage and use it as a hypothesis to test rather than a fixed answer.”</Reveal></div></section>
    <PageDownloads items={documentsByPage.getStarted} color="stage-1" progressImage="/photos/documents-hero.jpg"/>
    <StageNav next={{to:nav[1].to,label:nav[1].label}}/>
  </div>;
}
