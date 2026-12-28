import { touchFeedback } from "../interactions/touchFeedback";
import { site } from "../config/site";
import Reveal from "./Reveal";
import useInViewport from "../hooks/useInViewport";

function SupporterLogo({ supporter, label }) {
  return (
    <img
      src={supporter.src}
      alt={label}
      fetchPriority="low"
      decoding="async"
      className="supporter-logo w-auto max-w-full object-contain opacity-60 grayscale motion-safe:transition-[filter,opacity] group-engaged:opacity-100 group-engaged:grayscale-0"
      style={{ height: supporter.height }}
    />
  );
}

export default function SupportersGrid() {
  const [ref, visible] = useInViewport();
  if (site.supporters.length === 0) return null;

  return (
    <section id="supported-by" className="home-content scroll-mt-24 py-10 md:py-14 lg:py-24">
      <div className="mb-5 md:mb-8 lg:mb-10">
        <Reveal as="h2" className="font-display text-[26px] font-bold tracking-tight text-ink lg:text-[44px]">
          International partners
        </Reveal>
      </div>
      <div id="supporter-logos" ref={ref} className="supporter-viewport" data-visible={visible}>
        <div className="supporter-track">
          <ul className="supporter-row">
            {site.supporters.map((supporter) => (
              <li className="min-w-0" key={supporter.name}>
                {supporter.href ? (
                  <a href={supporter.href} {...touchFeedback} target="_blank" rel="noreferrer" className="group flex touch-manipulation h-full items-center justify-center">
                    <SupporterLogo supporter={supporter} label={supporter.name} />
                  </a>
                ) : (
                  <div className="group flex touch-manipulation h-full items-center justify-center"><SupporterLogo supporter={supporter} label={supporter.name} /></div>
                )}
              </li>
            ))}
          </ul>
          <div aria-hidden="true" className="supporter-row supporter-repeat">
            {site.supporters.map((supporter) => (
              supporter.href ? (
                <a tabIndex={-1} href={supporter.href} {...touchFeedback} target="_blank" rel="noreferrer" className="group flex touch-manipulation min-w-0 items-center justify-center" key={supporter.name}>
                  <SupporterLogo supporter={supporter} label={supporter.name} />
                </a>
              ) : (
                <div className="group flex touch-manipulation min-w-0 items-center justify-center" key={supporter.name}>
                  <SupporterLogo supporter={supporter} label="" />
                </div>
              )
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
