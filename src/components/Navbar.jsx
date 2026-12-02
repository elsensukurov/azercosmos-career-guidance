import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, ArrowRight, LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { site, nav } from "../config/site";
import { stageClasses } from "../config/colors";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const [isDark, setIsDark] = useState(() => document.documentElement.dataset.theme === "dark");

  useEffect(() => {
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === "dark");
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  const tagColors = ["text-stage-2", "text-stage-3", "text-ink"];
  const logoSrc = isDark ? "/logo/space-academy-logo-white.png" : site.logoSrc;

  return (
    <header className="figma-nav-header sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
        <Link to="/" className="flex items-center gap-3 shrink-0" onClick={() => setOpen(false)}>
          {logoSrc && (
            <img src={logoSrc} alt={site.organization} className="h-8 w-auto md:h-9" />
          )}
          <span className="flex flex-col">
            <span className="font-display text-base font-bold tracking-tight text-ink md:text-lg leading-tight">
              CAREER GUIDANCE
            </span>
            <span className="font-display text-[11px] font-medium tracking-wide text-slate">
              {site.taglineWords.map((w, i) => (
                <span key={w} className={i > 0 ? "ml-1" : ""}>
                  <span className={tagColors[i % tagColors.length]}>{w}</span>
                </span>
              ))}
            </span>
          </span>
        </Link>

        <nav className="hidden xl:block" aria-label="Primary">
          <ul className="flex items-center gap-1.5">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `inline-flex items-center rounded-full px-4 py-2 font-display text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-ink text-paper shadow-sm"
                      : "text-ink/80 hover:bg-card hover:text-ink"
                  }`
                }
              >
                Home
              </NavLink>
            </li>
            {nav.map((item) => {
              const c = stageClasses[item.color];
              const isGold = item.color === "stage-3";
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center rounded-full px-4 py-2 font-display text-xs font-semibold transition-all ${
                        isActive
                          ? `${c.bg} ${isGold ? "text-[#022d51]" : "text-white"} shadow-sm`
                          : `${c.text} hover:bg-card`
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          className="rounded-full p-2 text-ink hover:bg-card xl:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-line bg-page-bg xl:hidden" aria-label="Mobile stage menu">
          <div className="mx-auto max-w-xl space-y-2.5 px-5 py-5 md:py-7">
            {nav.map((item, idx) => {
              const c = stageClasses[item.color];
              const isGold = item.color === "stage-3";
              return (
                <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)}
                  className={`flex min-h-[66px] items-center gap-3 rounded-[22px] px-4 py-3 font-display text-[17px] font-semibold shadow-sm transition-transform active:scale-[.99] ${c.bg} ${isGold || item.color === "stage-4" ? "text-[#06213a]" : "text-white"}`}>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 text-xs font-bold">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="flex-1">{item.label}</span>
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${isGold || item.color === "stage-4" ? "bg-[#163d74] text-white" : "bg-white text-[#1e4f97]"}`}>
                    <ArrowRight size={19} aria-hidden="true" />
                  </span>
                </NavLink>
              );
            })}
            <div className="flex items-center justify-between gap-3 pt-4 text-xs text-slate">
              <span className="truncate">{user?.name || user?.email || "Career Guidance"}</span>
              {!user?.dev && <button type="button" onClick={() => { setOpen(false); logout(); }} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-2 hover:bg-card"><LogOut size={16}/>Log out</button>}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
