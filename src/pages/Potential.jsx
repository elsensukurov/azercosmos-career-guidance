import { touchFeedback } from "../interactions/touchFeedback";
import { stageMetaByKey } from "../config/stageMeta";
import AnswerCards from "../components/AnswerCards";
import PageHero from "../components/PageHero";
import StageNav from "../components/StageNav";
import Reveal from "../components/Reveal";
import { nav, site } from "../config/site";
import PageDownloads from "../components/PageDownloads";
import { documentsByPage } from "../data/documents";

const threeAngles = [
  {
    title: "Strengths",
    description:
      "What do people ask you for help with? What comes more easily to you than to most people around you?",
    style: "solid",
  },
  {
    title: "Interests",
    description:
      "What do you read about, watch or do without anyone telling you to? Interests point at subject areas.",
    style: "image",
    image: site.heroImages.practicalPhases,
  },
  {
    title: "Working style",
    description:
      "People, data, objects or ideas? Indoors or outdoors? Alone or in a team?",
    style: "plain",
  },
];

const exerciseCards = [
  "List three things people thank you for",
  "List three subjects or activities you'd choose freely",
  "Describe your ideal Tuesday afternoon at work",
  "Name one thing you definitely don't want in a job",
];

export default function Potential() {
  return (
    <div className="figma-stage-page bg-page-bg">
      <PageHero lines={["Discover your", "strengths."]} accentIndex={1} color="stage-2" image={stageMetaByKey.potential.eventPhoto} subtitle={"Find what you're good at."} />

      <section className="figma-stage-page bg-page-bg bg-space-grid">
        <div className="mx-auto max-w-5xl px-5 pb-4 pt-14 md:px-8 md:pb-6 md:pt-16">
          <Reveal
            as="p"
            className="max-w-[840px] font-display text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.12] tracking-[-0.035em] text-ink"
          >
            Strengths are often <span className="text-stage-2">invisible to the person who has them</span> — ask
            someone who knows you well.
          </Reveal>
        </div>
      </section>

      <section className="bg-page-bg bg-space-grid">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal as="div" id="assess-yourself">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">Three angles worth checking</h2>
            <p className="mt-2 max-w-[720px] text-sm leading-relaxed text-slate md:text-[15px]">
              Together they narrow things down a lot faster than guessing from a list of career names.
            </p>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {threeAngles.map((item, i) => {
                if (item.style === "image") {
                  const src = typeof item.image === "string" ? item.image : item.image?.src;
                  const alt = typeof item.image === "object" ? item.image?.alt : "";
                  const position = typeof item.image === "object" ? item.image?.position : "center";
                  return (
                    <Reveal
                      key={item.title}
                      delay={i * 90}
                      {...touchFeedback}
                      className="relative stage-info-card flex min-h-[225px] flex-col overflow-hidden rounded-[30px] border border-line shadow-sm lg:min-h-[374px]"
                    >
                      <img src={src} alt={alt || ""} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#021b33]/82 via-[#021b33]/35 to-transparent" />
                      <div className="relative mt-auto p-6 text-white lg:p-[34px]">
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
                    {...touchFeedback}
                    className={`stage-info-card flex min-h-[225px] flex-col justify-end rounded-[30px] border p-6 shadow-sm lg:min-h-[374px] lg:p-[34px] ${
                      item.style === "solid"
                        ? "border-stage-2 bg-stage-2 text-white"
                        : "border-line bg-paper text-ink"
                    }`}
                  >
                    <div>
                      <h3 className="font-display text-[17px] font-bold leading-tight">{item.title}</h3>
                      <p
                        className={`mt-2 text-xs leading-relaxed ${
                          item.style === "solid" ? "text-white/90" : "text-slate"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </Reveal>

          <Reveal as="div" id="assessment" className="mt-16">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">A short exercise</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate md:text-[15px]">
              Open the worksheet, then answer these before you fill it in:
            </p>
            <AnswerCards questions={exerciseCards} stage="potential" color="stage-2" />
          </Reveal>
        </div>
      </section>

      <section className="stage-quote bg-stage-2 text-white">
        <div className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-16">
          <Reveal as="blockquote" id="next-steps" className="max-w-[900px] font-display text-[clamp(28px,3.2vw,48px)] font-medium leading-[1.16] tracking-[-0.035em]">
            “Don't filter your answers by what sounds impressive. "I'm good at calming people down" is just as
            useful here as "I'm good at maths."”
          </Reveal>
        </div>
      </section>

      <PageDownloads items={documentsByPage.potential} color="stage-2" progressImage="/photos/conclusion-hero.jpg" />
      <StageNav next={{ to: nav[2].to, label: nav[2].label }} />
    </div>
  );
}
