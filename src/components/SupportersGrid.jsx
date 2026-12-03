import { touchFeedback } from "../interactions/touchFeedback";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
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
  const [paused, setPaused] = useState(false);
  if (site.supporters.length === 0) return null;

  return (
    <section id="supported-by" className="home-content scroll-mt-24 py-10 md:py-14 lg:py-24">
      <div className="mb-5 flex items-center justify-between gap-3 md:mb-8 lg:mb-10">
        <Reveal as="h2" className="font-display text-[26px] font-bold tracking-tight text-ink lg:text-[44px]">
          Supported by
        </Reveal>
        <button type="button" onClick={() => setPaused(value => !value)} aria-controls="supporter-logos"
          aria-label={paused ? "Play logo animation" : "Pause logo animation"}
          className="supporter-toggle grid size-11 shrink-0 place-items-center rounded-full text-slate hover:bg-card">
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      </div>
      <div id="supporter-logos" ref={ref} className="supporter-viewport" data-visible={visible} data-paused={paused}>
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
