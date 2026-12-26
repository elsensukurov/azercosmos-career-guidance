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
      "Which tasks do others ask you to help with? Which skills do you use when you help them?",
    style: "solid",
  },
  {
    title: "Interests",
    description:
      "Which topics do you explore in your own time? Consider how these interests relate to different careers.",
    style: "image",
    image: site.heroImages.practicalPhases,
  },
  {
    title: "Working style",
    description:
      "Do you prefer working with people, data, objects or ideas? Consider where you work best and whether you prefer individual or group tasks.",
    style: "plain",
  },
];

const exerciseCards = [
  "List three ways in which you have helped others.",
  "List three subjects or activities you enjoy.",
  "Describe a typical afternoon in your preferred working environment.",
  "Identify one aspect of a job you would prefer to avoid.",
];

export default function Potential() {
  return (
    <div className="figma-stage-page bg-page-bg">
      <PageHero lines={["Discover your", "strengths."]} accentIndex={1} color="stage-2" image={stageMetaByKey.potential.eventPhoto} subtitle={"Consider how your skills and interests influence your career choices."} />

      <section className="figma-stage-page bg-page-bg bg-space-grid">
        <div className="mx-auto max-w-5xl px-5 pb-4 pt-14 md:px-8 md:pb-6 md:pt-16">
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
          <Reveal as="div" id="assess-yourself">
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink lg:text-[56px]">Three areas for reflection</h2>
            <p className="mt-2 max-w-[720px] text-sm leading-relaxed text-slate md:text-[15px]">
              Use these three areas to compare careers with your personal preferences.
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
              Consider the following prompts before completing the worksheet.
            </p>
            <AnswerCards questions={exerciseCards} stage="potential" color="stage-2" />
          </Reveal>
        </div>
      </section>

      <PageDownloads items={documentsByPage.potential} color="stage-2" progressImage="/photos/conclusion-hero.jpg" />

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
