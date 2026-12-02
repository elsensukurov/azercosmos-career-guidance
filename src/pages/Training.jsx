import AnswerCards from "../components/AnswerCards";
import PageHero from "../components/PageHero";
import AcademyPhotoFeature from "../components/AcademyPhotoFeature";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav, site } from "../config/site";
import PageDownloads from "../components/PageDownloads";
import { documentsByPage } from "../data/documents";

const routes = [
  {
    title: "Apprenticeship / vocational training",
    description:
      "Learn on the job while earning a wage, with part-time classroom study. Best if you learn by doing.",
    style: "solid",
  },
  {
    title: "Further or higher education",
    description:
      "Full-time study toward a qualification. Best if your field needs a degree or you want more time to explore.",
    style: "image",
    image: site.heroImages.documents,
  },
  {
    title: "Dual study programmes",
    description:
      "Study and on-the-job training in parallel with one employer. Great if you want a degree without stepping away from paid work.",
    style: "plain",
  },
];

const questions = [
  "What entry requirements does this route have, and do you meet them?",
  "How long until you're earning a full wage, and does that work for you?",
  "Is the qualification recognised by the employers you're interested in?",
  "What does someone two years into this route wish they'd known?",
];

export default function Training() {
  return (
    <div className="figma-stage-page bg-page-bg">
      <PageHero lines={["Find your", "route in."]} accentIndex={1} color="stage-4" image={site.heroImages.training} subtitle={"Pick your route into work."} />

      <section className="figma-stage-page bg-page-bg bg-space-grid">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal
            as="p"
            className="max-w-[860px] font-display text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.12] tracking-[-0.035em] text-ink"
          >
            There's usually <span className="text-stage-4">more than one route in.</span> Compare how people actually got into the field you like.
          </Reveal>

          <Reveal as="div" id="routes" className="mt-16">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-[40px]">Common routes</h2>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {routes.map((item, i) => {
                if (item.style === "image") {
                  const src = typeof item.image === "string" ? item.image : item.image?.src;
                  const alt = typeof item.image === "object" ? item.image?.alt : "";
                  const position = typeof item.image === "object" ? item.image?.position : "center";
                  return (
                    <Reveal
                      key={item.title}
                      delay={i * 90}
                      className="relative min-h-[215px] overflow-hidden rounded-[24px] border border-line shadow-sm"
                    >
                      <img src={src} alt={alt || ""} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#021b33]/82 via-[#021b33]/45 to-transparent" />
                      <div className="relative flex h-full flex-col justify-end p-6 text-white">
                        <h3 className="font-display text-[17px] font-bold leading-tight">{item.title}</h3>
                        <p className="mt-2 text-xs leading-relaxed text-white/90">{item.description}</p>
                      </div>
                    </Reveal>
                  );
                }

                return (
                  <Reveal
                    key={item.title}
                    delay={i * 90}
                    className={`min-h-[215px] rounded-[24px] border p-6 shadow-sm ${
                      item.style === "solid"
                        ? "border-stage-4 bg-stage-4 text-[#022d51]"
                        : "border-line bg-paper text-ink"
                    }`}
                  >
                    <div className="flex h-full flex-col justify-end">
                      <h3 className="font-display text-[17px] font-bold leading-tight">{item.title}</h3>
                      <p className={`mt-2 text-xs leading-relaxed ${item.style === "solid" ? "text-[#022d51]/85" : "text-slate"}`}>
                        {item.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </Reveal>

          <Reveal as="div" className="mt-16">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-[40px]">Questions to ask before choosing</h2>
            <AnswerCards questions={questions} stage="training" color="stage-4" />
          </Reveal>
        </div>
      </section>

      <section className="bg-stage-4 text-[#022d51]">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal as="blockquote" className="max-w-[900px] font-display text-[clamp(28px,3.2vw,48px)] font-medium leading-[1.16] tracking-[-0.035em]">
            “Reach out to one person who's already on a route you're considering. A 15-minute conversation usually tells you more than an hour of reading.”
          </Reveal>
        </div>
      </section>

      <AcademyPhotoFeature title={"Skills in action"} description={"Hands-on activities connect classroom learning with real interests."} photos={[{"file": 4, "alt": "Space Academy practical workshop about robotics and engineering", "caption": "Building and testing ideas together."}, {"file": 5, "alt": "Students taking part in a hands-on STEM activity", "caption": "Learning through practical experience."}]} />
      <PageDownloads items={documentsByPage.training} color="stage-4" />
      <StageNav prev={{ to: nav[2].to, label: nav[2].label }} next={{ to: nav[4].to, label: nav[4].label }} />
    </div>
  );
}
