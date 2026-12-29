import useProgress from "../worksheets/useProgress";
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
  const progress = useProgress();
  return <div className="figma-stage-page bg-page-bg bg-constellations">
    <PageHero lines={["Get", "Started"]} accentIndex={1} color="stage-1" image={stageMetaByKey.getStarted.eventPhoto} subtitle={"Prepare to explore your career options."} />
    <section className="stage-content pb-14 pt-16 md:pb-20 md:pt-20 lg:pt-[112px]">
      <Reveal as="p" className="max-w-[923px] font-display text-[clamp(27px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink">This programme has <span className="text-stage-1">six stages</span>. Work through each stage at your own pace. Revisit earlier activities as your interests develop.</Reveal>
      <Reveal as="div" id="checklist" className="mt-16 lg:mt-[112px]"><h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">Before you start</h2><p className="mb-6 mt-2 text-sm text-slate">Use this checklist to prepare for the first two stages.</p><Checklist items={getStartedChecklist}/></Reveal>
    </section>
    <PageDownloads progress={progress} items={documentsByPage.getStarted} color="stage-1" progressImage="/photos/documents-hero.jpg"/>
    <section className="stage-quote bg-stage-1 text-white"><div className="stage-content py-16 lg:py-[112px]"><Reveal as="blockquote" className="max-w-[950px] font-display text-3xl font-medium leading-[1.12] tracking-tight lg:text-[56px]">“If you already have a career in mind, use the next stage to assess how well it aligns with your interests, abilities and long-term goals.”</Reveal></div></section>
    <StageNav next={{to:nav[1].to,label:nav[1].label}}/>
  </div>;
}
