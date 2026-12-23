import { useState } from "react";
import { Link } from "react-router-dom";
import { nav, site } from "../config/site";

export default function Footer() {
  const [copyStatus, setCopyStatus] = useState("");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.contactEmail);
      setCopyStatus("Copied!");
    } catch {
      setCopyStatus("Select the address above to copy it.");
    }
  }

  return (
    <footer className="relative overflow-hidden rounded-t-[30px] bg-[#011b33] text-white lg:rounded-t-[44px]">
      {/* 6-color stage accent bar */}
      <div className="flex h-[3px] w-full" aria-hidden="true">
        <span className="flex-1 bg-stage-1" />
        <span className="flex-1 bg-stage-2" />
        <span className="flex-1 bg-stage-3" />
        <span className="flex-1 bg-stage-4" />
        <span className="flex-1 bg-stage-5" />
        <span className="flex-1 bg-stage-6" />
      </div>

      <div className="home-content pt-10 lg:pt-[72px]">
        <div className="grid gap-9 md:grid-cols-[1.3fr_1.9fr_1fr]">
          <div>
            <div className="flex items-center gap-4">
              <img
                src="/logo/space-academy-logo-white.png"
                alt={site.organization}
                className="w-[105px] shrink-0 object-contain lg:w-[110px]"
              />
              <div className="border-l border-white/20 pl-4">
                <p className="font-display text-sm font-bold tracking-wide text-white lg:text-lg">
                  CAREER GUIDANCE
                </p>
                <p className="font-display text-xs font-medium">
                  <span className="text-[#7fb2ee]">my strengths</span>{" "}
                  <span className="text-stage-3">my path</span>{" "}
                  <span className="text-white/90">my goals</span>
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="font-display text-sm font-semibold text-white lg:text-base">
              Stages
            </p>
            <ul className="mt-4 grid grid-flow-col grid-rows-3 gap-x-4 gap-y-3 text-sm text-[#aac1d4]">
              {nav.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display text-sm font-semibold text-white lg:text-base">
              Help
            </p>
            <ul className="mt-4 space-y-3 text-sm text-[#aac1d4]">
              <li>
                <button type="button" className="hover:text-white transition-colors" onClick={() => window.dispatchEvent(new Event("open-career-chat"))}>Career helper</button>
              </li>
              <li>
                <a href={`mailto:${site.contactEmail}`} className="hover:text-white transition-colors break-all">
                  {site.contactEmail}
                </a>
                <div className="mt-1 flex flex-wrap gap-x-4 text-xs">
                  <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(site.contactEmail)}`}
                    target="_blank" rel="noreferrer" className="py-2 underline hover:text-white">
                    Open in Gmail
                  </a>
                  <button type="button" onClick={copyEmail} onBlur={() => setCopyStatus("")}
                    className="py-2 underline hover:text-white">
                    Copy email
                  </button>
                  <span className="self-center" role="status">{copyStatus}</span>
                </div>
              </li>
              {site.legalLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.href} className="hover:text-white transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Display wordmark */}
        <div className="footer-wordmark" aria-hidden="true">
          <span className="footer-career text-stage-3">Career</span>
          <span className="footer-guidance text-white">guidance</span>
          <i className="footer-square bg-stage-1" />
          <i className="footer-square bg-stage-2" />
          <i className="footer-square bg-stage-3" />
          <i className="footer-square bg-stage-4" />
          <i className="footer-square bg-stage-5" />
          <i className="footer-square bg-stage-6" />
        </div>


      </div>
    </footer>
  );
}
