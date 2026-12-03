import { site } from "../config/site";
import Reveal from "./Reveal";

function SupporterLogo({ supporter, label }) {
  return (
    <img
      src={supporter.src}
      alt={label}
      loading="lazy"
      className="w-auto max-w-full object-contain opacity-60 grayscale transition-[filter,opacity] group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0"
      style={{ height: supporter.height }}
    />
  );
}

export default function SupportersGrid() {
  if (site.supporters.length === 0) return null;

  return (
    <section id="supported-by" className="home-content scroll-mt-24 py-14 lg:py-24">
      <Reveal as="h2" className="mb-8 font-display text-[26px] font-bold tracking-tight text-ink lg:mb-10 lg:text-[44px]">
        Supported by
      </Reveal>
      <div className="supporter-viewport">
        <div className="supporter-track">
          <ul className="supporter-row">
            {site.supporters.map((supporter) => (
              <li className="min-w-0" key={supporter.name}>
                {supporter.href ? (
                  <a href={supporter.href} target="_blank" rel="noreferrer" className="group flex h-full items-center justify-center">
                    <SupporterLogo supporter={supporter} label={supporter.name} />
                  </a>
                ) : (
                  <div className="group flex h-full items-center justify-center"><SupporterLogo supporter={supporter} label={supporter.name} /></div>
                )}
              </li>
            ))}
          </ul>
          <div aria-hidden="true" className="supporter-row supporter-repeat">
            {site.supporters.map((supporter) => (
              supporter.href ? (
                <a tabIndex={-1} href={supporter.href} target="_blank" rel="noreferrer" className="group flex min-w-0 items-center justify-center" key={supporter.name}>
                  <SupporterLogo supporter={supporter} label={supporter.name} />
                </a>
              ) : (
                <div className="group flex min-w-0 items-center justify-center" key={supporter.name}>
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
