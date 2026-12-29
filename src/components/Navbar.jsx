import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowRight, LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { site, nav as stages } from "../config/site";
import { stageClasses } from "../config/colors";

const menuLabels = {
  "/training": "My Apprenticeship",
  "/documents": "My Mentorship",
  "/conclusion": "My Transition",
};
const nav = stages.map(item => ({
  ...item,
  label: menuLabels[item.to] ?? item.label,
}));

// These pages are outside the numbered programme stages.
const overviewLinks = [
  {
    to: "/", label: "Home",
    active: "bg-ink text-paper",
    idle: "text-ink/80 hover:text-ink",
    mobile: "bg-paper text-ink",
  },
  {
    to: "/guide", label: "Guide",
    active: "bg-[#7145c2] text-white",
    idle: "text-[#7145c2] [[data-theme=dark]_&]:text-[#c4a8ff]",
    mobile: "bg-paper text-[#7145c2] [[data-theme=dark]_&]:text-[#c4a8ff]",
  },
];

function SectionLinks({ item, close }) {
  return (
    <ul className="rounded-2xl border border-line bg-paper p-1.5 shadow-sm">
      {item.sections.map(({ id, label }) => (
        <li key={id}>
          <Link to={`${item.to}#${id}`} onClick={close}
            className="flex min-h-11 items-center rounded-full border border-transparent px-3 text-sm font-semibold whitespace-nowrap text-ink hover:border-line hover:bg-card hover:shadow-sm focus-visible:border-line focus-visible:bg-card active:border-line active:bg-card">
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function StageLink({ item }) {
  const [expanded, setExpanded] = useState(false);
  const c = stageClasses[item.color];
  const darkInk = item.color === "stage-3" || item.color === "stage-4";
  const close = () => setExpanded(false);
  return (
    <li className="relative flex items-center"
      onMouseLeave={close}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={event => {
        if (event.key === "Escape" && expanded) {
          close();
          event.currentTarget.querySelector("button").focus();
        }
      }}>
      <NavLink to={item.to} onClick={close}
        onMouseEnter={() => setExpanded(Boolean(item.sections))}
        className={({ isActive }) =>
          `inline-flex min-h-10 items-center rounded-full px-1.5 font-display text-xs font-semibold whitespace-nowrap transition-all hover:scale-[1.04] min-[1440px]:px-3 min-[1440px]:text-sm 2xl:px-4 ${isActive
            ? `${c.bg} ${darkInk ? "text-[#022d51]" : "text-white"} shadow-sm`
            : `${c.text} hover:bg-card hover:shadow-sm`}`
        }>
        {item.label}
      </NavLink>
      {item.sections && (
        <>
          <button type="button" aria-label={`${item.label} sections`} aria-expanded={expanded}
            onClick={() => setExpanded(value => !value)}
            className={`grid h-10 w-6 place-items-center rounded-full hover:bg-card ${c.text}`}>
            <ChevronDown size={15} aria-hidden="true" className={expanded ? "rotate-180" : ""} />
          </button>
          {expanded && (
            <div className="absolute top-full left-1/2 z-10 min-w-56 -translate-x-1/2 pt-2">
              <SectionLinks item={item} close={close} />
            </div>
          )}
        </>
      )}
    </li>
  );
}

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
    <header className="figma-nav-header relative z-30 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="home-content flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-3" onClick={() => setOpen(false)}>
          {logoSrc && (
            <img src={logoSrc} alt={site.organization} className="h-6 w-auto shrink-0 sm:h-8 xl:h-9" />
          )}
          <span className="flex min-w-0 flex-col">
            <span className="font-display text-[13px] font-bold leading-tight tracking-tight text-ink sm:text-base xl:text-lg">
              CAREER GUIDANCE
            </span>
            <span className="font-display text-[9px] font-medium leading-snug text-slate sm:text-[11px] sm:tracking-wide">
              {site.taglineWords.map((w, i) => (
                <span key={w} className={i > 0 ? "ml-1" : ""}>
                  <span className={tagColors[i % tagColors.length]}>{w}</span>
                </span>
              ))}
            </span>
          </span>
        </Link>

        <nav className="hidden min-[1200px]:block" aria-label="Primary">
          <ul className="flex items-center gap-0.5 rounded-full border border-line/45 bg-paper p-1.5 min-[1440px]:gap-1.5">
            {overviewLinks.map(({ to, label, active, idle }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    `inline-flex min-h-10 items-center rounded-full px-1.5 font-display text-xs font-semibold transition-all hover:scale-[1.04] min-[1440px]:px-3 min-[1440px]:text-sm 2xl:px-4 ${isActive
                      ? `${active} shadow-sm`
                      : `${idle} hover:bg-card`}`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
            {nav.map(item => <StageLink key={item.to} item={item} />)}
          </ul>
        </nav>

        <button
          type="button"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink hover:bg-card min-[1200px]:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav className="max-h-[calc(100dvh-var(--header-height))] overflow-y-auto border-t border-line bg-page-bg min-[1200px]:hidden" aria-label="Mobile stage menu">
          <div className="mx-auto max-w-xl space-y-2.5 px-4 py-5 md:py-7">
            <div className="grid grid-cols-2 gap-2.5">
              {overviewLinks.map(({ to, label, active, mobile }) => (
                <NavLink key={to} to={to} end onClick={() => setOpen(false)}
                  className={({ isActive }) => `rounded-2xl border border-line py-3 text-center font-display font-semibold ${isActive ? active : mobile}`}>
                  {label}
                </NavLink>
              ))}
            </div>
            {nav.map((item, idx) => {
              const c = stageClasses[item.color];
              const isGold = item.color === "stage-3";
              return (
                <div key={item.to} className="grid gap-1">
                <NavLink to={item.to} onClick={() => setOpen(false)}
                  className={`relative flex min-h-[76px] items-center gap-3 overflow-hidden rounded-[22px] px-[18px] py-3 font-display text-xl font-semibold transition-transform active:scale-[.99] ${c.bg} ${isGold || item.color === "stage-4" ? "text-[#06213a]" : "text-white"}`}>
                  <span className="pointer-events-none absolute -top-[31px] right-10 size-[90px] rounded-full bg-white/10" aria-hidden="true" />
                  <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 text-xs font-bold">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="relative flex-1">{item.label}</span>
                  <span className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full ${isGold || item.color === "stage-4" ? "bg-[#06213a] text-white" : `bg-white ${c.text}`}`}>
                    <ArrowRight size={19} aria-hidden="true" />
                  </span>
                </NavLink>
                {item.sections && <SectionLinks item={item} close={() => setOpen(false)} />}
                </div>
              );
            })}
            <div className="flex items-center justify-between gap-3 pt-4 text-xs text-slate">
              <Link to="/profile" onClick={() => setOpen(false)} className="font-semibold text-ink underline">My Profile</Link>
              {!user?.dev && <button type="button" onClick={() => { setOpen(false); logout(); }} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-2 hover:bg-card"><LogOut size={16}/>Log out</button>}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
