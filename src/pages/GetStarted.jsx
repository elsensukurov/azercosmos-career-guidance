import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import AcademyPhotoFeature from "../components/AcademyPhotoFeature";
import Checklist from "../components/Checklist";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import PageDownloads from "../components/PageDownloads";
import { nav, site } from "../config/site";
import { documentsByPage } from "../data/documents";

const phases = [
  { title: "Know yourself", desc: "Stages to figure out your strengths and interests", to: "/potential", style: "bg-stage-1 text-white" },
  { title: "Test it for real", desc: "Stages to test ideas against the real world", to: "/practical-phases", style: "bg-[#143e65] text-white", image: "/photos/practical-hero.jpg" },
  { title: "Make a plan", desc: "Stages to organise everything into a plan", to: "/conclusion", style: "bg-paper text-ink border border-line" },
];
const checks = [
  "Get a folder or notebook (paper or digital) to keep your notes together",
  "Set aside about 30 minutes for the first two stages",
  "Ask a teacher, mentor, or family member if they'd give feedback later",
  "Keep an open mind — early answers are a starting point, not a final decision",
];
export default function GetStarted() {
  return <div className="figma-stage-page bg-page-bg bg-space-grid">
    <PageHero lines={["Let's get", "started."]} accentIndex={1} color="stage-1" image={site.heroImages.getStarted} subtitle={"Six stages. One plan. Start here."} />
    <section className="mx-auto max-w-5xl px-5 pb-14 pt-16 md:px-8 md:pb-20 md:pt-20">
      <Reveal as="p" className="max-w-[850px] font-display text-[clamp(27px,3.3vw,43px)] font-semibold leading-[1.22] tracking-[-0.035em] text-ink">This guide is built around <span className="text-stage-1">six stages.</span> You don't need to finish them in one sitting, and it's fine to come back as your thinking changes.</Reveal>
      <Reveal as="div" className="mt-16" id="how-it-works"><h2 className="font-display text-3xl font-bold tracking-tight text-ink">How this works</h2><p className="mt-2 text-sm text-slate">Revisiting an earlier stage is normal, not a sign you're behind.</p>
        <div className="mt-7 grid gap-3 md:grid-cols-3">{phases.map((phase) => <Link key={phase.title} to={phase.to} className={`group relative flex min-h-[245px] flex-col justify-end overflow-hidden rounded-[22px] p-6 transition-transform hover:-translate-y-1 ${phase.style}`}>
          {phase.image && <><img src={phase.image} alt="Students applying what they have learned" className="absolute inset-0 h-full w-full object-cover"/><span className="absolute inset-0 bg-gradient-to-t from-[#001a33]/90 via-[#001a33]/20 to-[#001a33]/10"/></>}
          <span className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-current/40"><ArrowUpRight size={17}/></span><div className="relative"><h3 className="font-display text-xl font-bold">{phase.title}</h3><p className="mt-1 text-xs leading-relaxed opacity-80">{phase.desc}</p></div>
        </Link>)}</div>
      </Reveal>
      <Reveal as="div" id="checklist" className="mt-16"><h2 className="font-display text-3xl font-bold tracking-tight text-ink">Before you start</h2><p className="mb-6 mt-2 text-sm text-slate">A little preparation makes the rest of the guide go faster.</p><Checklist items={checks}/></Reveal>
    </section>
    <section className="bg-stage-1 text-white"><div className="mx-auto max-w-5xl px-5 py-16 md:px-8 md:py-24"><Reveal as="blockquote" className="max-w-[850px] font-display text-2xl font-medium leading-[1.35] tracking-tight md:text-[38px]">“There's no wrong way to begin. If you already have a career idea in mind, jump to the next stage and use it as a hypothesis to test rather than a fixed answer.”</Reveal></div></section>
      <AcademyPhotoFeature title={"Take a look inside Space Academy"} description={"A real introduction to exploring interests and preparing your career journey."} photos={[{"file": 2, "alt": "Space Academy introductory career guidance presentation", "caption": "Career guidance: explore, plan and achieve."}]} />
    <PageDownloads items={documentsByPage.getStarted} color="stage-1" progressImage="/photos/documents-hero.jpg"/>
    <StageNav next={{to:nav[1].to,label:nav[1].label}}/>
  </div>;
}
