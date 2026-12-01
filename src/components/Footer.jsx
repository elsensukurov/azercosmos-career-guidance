import { Link } from "react-router-dom";
import { nav, site } from "../config/site";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      {/* 6-color stage accent bar */}
      <div className="flex h-1.5 w-full" aria-hidden="true">
        <span className="flex-1 bg-stage-1" />
        <span className="flex-1 bg-stage-2" />
        <span className="flex-1 bg-stage-3" />
        <span className="flex-1 bg-stage-4" />
        <span className="flex-1 bg-stage-5" />
        <span className="flex-1 bg-stage-6" />
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-12 pb-6 md:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo/space-academy-logo-white.png"
                alt={site.organization}
                className="h-8 w-auto"
              />
              <div>
                <p className="font-display text-sm font-bold tracking-wide text-white">
                  CAREER GUIDANCE
                </p>
                <p className="font-display text-xs font-medium">
                  <span className="text-[#7fb2ee]">my strengths</span>{" "}
                  <span className="text-stage-3">my path</span>{" "}
                  <span className="text-white/90">my goals</span>
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs text-white/60">
              © {new Date().getFullYear()} {site.copyrightHolder}
            </p>
          </div>

          <div className="md:col-span-5">
            <p className="font-display text-xs font-semibold uppercase tracking-wider text-white/50">
              Stages
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-white/80">
              {nav.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-display text-xs font-semibold uppercase tracking-wider text-white/50">
              Help
            </p>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <a href={`mailto:${site.contactEmail}`} className="hover:text-white transition-colors break-all">
                  {site.contactEmail}
                </a>
              </li>
              {site.legalLinks.map((l) => (
                <li key={l.label}>
                  {l.href.startsWith("/") ? (
                    <Link to={l.href} className="hover:text-white transition-colors">
                      {l.label}
                    </Link>
                  ) : (
                    <a href={l.href} className="hover:text-white transition-colors">
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Display wordmark */}
        <div className="relative mt-12 select-none border-t border-white/10 pt-8 pb-4 text-center" aria-hidden="true">
          <div className="inline-flex flex-wrap items-baseline justify-center gap-x-4 font-display text-5xl font-bold tracking-tight sm:text-7xl md:text-8xl">
            <span className="text-stage-3">Career</span>
            <span className="text-white">guidance</span>
          </div>
        </div>

        <p className="mt-2 pb-2 pr-16 text-center text-xs text-white/50 sm:pr-0">
          {site.credit.label} {site.credit.name} ·{" "}
          <a href={`mailto:${site.credit.email}`} className="hover:text-white">
            {site.credit.email}
          </a>
        </p>
      </div>
    </footer>
  );
}
