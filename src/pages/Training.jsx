import { touchFeedback } from "../interactions/touchFeedback";
import { stageMetaByKey } from "../config/stageMeta";
import AnswerCards from "../components/AnswerCards";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav, site } from "../config/site";
import PageDownloads from "../components/PageDownloads";
import { documentsByPage } from "../data/documents";

const routes = [
  {
    title: "Vocational training",
    description:
      "An apprenticeship combines paid work with structured study. You develop practical skills under supervision.",
    style: "solid",
  },
  {
    title: "Further or higher education",
    description:
      "Study towards a qualification at a college or university. Check whether your chosen profession requires a specific degree.",
    style: "image",
    image: site.heroImages.documents,
  },
  {
    title: "Dual study programmes",
    description:
      "Combine degree studies with periods of practical training at a partner organisation.",
    style: "plain",
  },
];

const questions = [
  "What entry requirements does this route have, and do you meet them?",
  "When could you expect to earn a full salary? How would you cover your costs until then?",
  "Do employers in your chosen field recognise this qualification?",
  "What advice would a current participant give to a new applicant?",
];

export default function Training() {
  return (
    <div data-stage="stage-4" className="figma-stage-page bg-page-bg bg-constellations">
      <PageHero lines={["Education", "and training."]} accentIndex={1} color="stage-4" image={stageMetaByKey.training.eventPhoto} subtitle={"Compare the qualifications and experience each option offers."} />

      <section className="stage-content py-14 md:py-16 lg:py-[115px]">
        <div>
          <Reveal
            as="p"
            className="max-w-[923px] text-[clamp(28px,4.2vw,60.48px)] font-medium leading-[1.08] tracking-[-.045em] text-ink"
          >
            Many professions offer <span className="stage-ink">several entry routes</span>. Explore how professionals in your chosen field began their careers.
          </Reveal>

          <Reveal as="div" id="routes" className="mt-16 lg:mt-[115px]">
            <h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">Common routes</h2>
            <div className="mt-7 grid gap-3.5 md:grid-cols-3 lg:mt-[43px]">
              {routes.map((item, i) => {
                if (item.style === "image") {
                  const src = typeof item.image === "string" ? item.image : item.image?.src;
                  const alt = typeof item.image === "object" ? item.image?.alt : "";
                  const position = typeof item.image === "object" ? item.image?.position : "center";
                  return (
                    <Reveal
                      key={item.title}
                      delay={i * 90}
                      {...touchFeedback}
                      className="relative stage-info-card flex min-h-[240px] overflow-hidden rounded-[30px] lg:min-h-[374px]"
                    >
                      <img src={src} alt={alt || ""} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#021428]/85 to-transparent to-65%" />
                      <div className="relative flex flex-col justify-end p-6 text-white lg:p-[34.56px]">
                        <h3 className="text-[21px] font-bold leading-[1.02] tracking-[-.045em] lg:max-w-[330px] lg:text-[34.56px]">{item.title}</h3>
                        <p className="mt-3 text-sm leading-[1.55] lg:text-[15.5px] text-white/90">{item.description}</p>
                      </div>
                    </Reveal>
                  );
                }

                return (
                  <Reveal
                    key={item.title}
                    delay={i * 90}
                    {...touchFeedback}
                    className={`stage-info-card flex min-h-[240px] rounded-[30px] border p-6 lg:min-h-[374px] lg:p-[34.56px] ${
                      item.style === "solid"
                        ? "border-stage-4 bg-stage-4 text-[#022d51]"
                        : "border-line bg-paper text-ink"
                    }`}
                  >
                    <div className="flex flex-col justify-end">
                      <h3 className="text-[21px] font-bold leading-[1.02] tracking-[-.045em] lg:max-w-[330px] lg:text-[34.56px]">{item.title}</h3>
                      <p className={`mt-3 text-sm leading-[1.55] lg:text-[15.5px] ${item.style === "solid" ? "text-[#022d51]/85" : "text-slate"}`}>
                        {item.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </Reveal>

          <Reveal as="div" className="mt-16 lg:mt-[115px]">
            <h2 className="text-3xl font-bold leading-none tracking-[-.05em] text-ink lg:text-[56.16px]">Questions to ask before choosing</h2>
            <AnswerCards questions={questions} stage="training" color="stage-4" />
          </Reveal>
        </div>
      </section>

      <PageDownloads items={documentsByPage.training} color="stage-4" progressImage="/photos/get-started-hero.jpg" />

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
