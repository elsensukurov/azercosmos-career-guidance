import { touchFeedback } from "../interactions/touchFeedback";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { nav } from "../config/site";
import { stageKeyByPath } from "../config/stageMeta";
import useInViewport from "../hooks/useInViewport";

const words = ["future.", "profession.", "path.", "strengths."];
const featuredCareers = [
  { image: "engineer", label: "Future Engineers" },
  { image: "pilot", label: "Future Pilots" },
  { image: "scientist", label: "Future Scientists" },
  { image: "designer", label: "Future Designers" },
];
const careerTiles = [
  ["lab", "Lab scientist", "/images/figma/stage-3.png"],
  ["lawyer", "Cosmic Lawyer", "/images/figma/stage-5.png"],
  ["data", "Data analyst", "/images/figma/stage-4.png"],
];

function FeaturedCareer({ active }) {
  const [index, setIndex] = useState(0);
  const loaded = useRef(new Set());

  const advance = useCallback(() => {
    // Keep the current pair visible if the next photo is still loading.
    for (let offset = 1; offset < featuredCareers.length; offset++) {
      const next = (index + offset) % featuredCareers.length;
      if (loaded.current.has(next)) {
        setIndex(next);
        break;
      }
    }
  }, [index]);

  useEffect(() => {
    if (!active) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let interval;
    const update = () => {
      clearInterval(interval);
      if (!preference.matches) interval = setInterval(advance, 4000);
    };
    update();
    preference.addEventListener("change", update);
    return () => {
      clearInterval(interval);
      preference.removeEventListener("change", update);
    };
  }, [active, advance]);

  return (
    <div className="home-career-tile home-career-engineer" {...touchFeedback}
      onPointerEnter={advance}>
      <figure>
        {featuredCareers.map(({ image }, i) => (
          <img key={image} src={`/images/careers/${image}.jpg`} alt=""
            hidden={i !== index} onLoad={() => loaded.current.add(i)} />
        ))}
        <figcaption>{featuredCareers[index].label}</figcaption>
      </figure>
      <span className="home-career-light" aria-hidden="true" />
    </div>
  );
}

function RotatingHeadline({ active }) {
  const [word, setWord] = useState(words[0]);

  useEffect(() => {
    if (!active) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    const start = () => {
      clearTimeout(timer);
      setWord(words[0]);
      if (preference.matches) return;

      let index = 0;
      let length = words[0].length;
      let deleting = true;
      const tick = () => {
        if (deleting) {
          length -= 1;
          if (length === 0) {
            index = (index + 1) % words.length;
            length = 1;
            deleting = false;
          }
          setWord(words[index].slice(0, length));
          timer = setTimeout(tick, deleting ? 50 : 180);
        } else {
          length += 1;
          setWord(words[index].slice(0, length));
          deleting = length === words[index].length;
          timer = setTimeout(tick, deleting ? 2200 : 92);
        }
      };
      timer = setTimeout(tick, 2400);
    };
    start();
    preference.addEventListener("change", start);
    return () => {
      preference.removeEventListener("change", start);
      clearTimeout(timer);
    };
  }, [active]);

  return (
    <h1 className="home-hero-headline font-display font-bold text-white">
      <span className="sr-only">Find your future.</span>
      <span aria-hidden="true">
        Find your
        <span className="home-hero-word">{word}<span className="home-hero-cursor" /></span>
      </span>
    </h1>
  );
}

function Globe() {
  const id = useId();
  return (
    <svg viewBox="0 0 640 580" className="home-globe" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-sphere`} cx="31%" cy="26%" r="82%">
          <stop offset="0" stopColor="#154373" />
          <stop offset=".56" stopColor="#0b2544" />
          <stop offset="1" stopColor="#020b19" />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x2="1" y2="1">
          <stop stopColor="#7bd8ff" stopOpacity=".84" />
          <stop offset=".58" stopColor="#30586f" stopOpacity=".54" />
          <stop offset="1" stopColor="#8cc5f5" stopOpacity=".38" />
        </linearGradient>
        <clipPath id={`${id}-clip`}><circle cx="320" cy="290" r="266" /></clipPath>
      </defs>
      <circle cx="320" cy="290" r="268" fill={`url(#${id}-sphere)`} stroke={`url(#${id}-rim)`} strokeWidth="2" />
      <g clipPath={`url(#${id}-clip)`} fill="none" stroke="#a2d0f8" strokeOpacity=".32">
        <g transform="rotate(-24 320 290)">
          <g className="home-globe-meridians">
            {[72, 144, 212].map((rx) => <ellipse key={rx} cx="320" cy="290" rx={rx} ry="267" />)}
          </g>
          {[-218, -156, -80, 0, 80, 156, 218].map((offset) => (
            <ellipse key={offset} cx="320" cy={290 + offset} rx={Math.sqrt(266 ** 2 - offset ** 2)} ry={56 - Math.abs(offset) / 8} />
          ))}
        </g>
      </g>
      <ellipse cx="320" cy="290" rx="319" ry="76" transform="rotate(-17 320 290)" stroke="#83c6ff" strokeOpacity=".5" strokeDasharray="1 7" fill="none" />
    </svg>
  );
}

function Satellite() {
  const id = useId();
  return (
    <div className="home-satellite" aria-hidden="true">
      <span className="home-satellite-pulse" />
      <span className="home-satellite-pulse" />
      <span className="home-satellite-pulse" />
      <svg viewBox="0 0 270 68" className="home-satellite-model">
        <defs>
          <linearGradient id={`${id}-panel`} x2="0" y2="1">
            <stop stopColor="#287cce" /><stop offset="1" stopColor="#043e83" />
          </linearGradient>
          <linearGradient id={`${id}-chassis`} x2="1" y2="1">
            <stop stopColor="#f6fbff" /><stop offset="1" stopColor="#8295ac" />
          </linearGradient>
        </defs>
        <path d="M35 34H235" stroke="#a0b6cb" strokeWidth="3" />
        {[4, 175].map((start) => (
          <g key={start} transform={`translate(${start} 21)`}>
            <rect width="91" height="26" rx="1" fill={`url(#${id}-panel)`} stroke="#3173a6" />
            {[8, 16].map((y) => <path key={y} d={`M0 ${y}h91`} stroke="#052f68" strokeOpacity=".75" />)}
            {[11, 22, 33, 44, 55, 66, 77, 88].map((x) => <path key={x} d={`M${x} 0v26`} stroke="#7cadde" strokeOpacity=".32" />)}
          </g>
        ))}
        <path d="m119 22 8-8h25l7 9v30l-8 4h-26l-6-5z" fill="#8397ac" stroke="#60748b" />
        <path d="m119 22 8-8h25l-4 7z" fill="#e5f0fa" />
        <path d="m151 21 8 2v30l-8 4z" fill="#536b82" />
        <rect x="119" y="18" width="33" height="37" rx="4" fill={`url(#${id}-chassis)`} stroke="#8e9daf" />
        <path d="M120 30h31m-31 12h31m-21-23v35m11-35v35" stroke="#71839b" strokeOpacity=".65" />
        <ellipse cx="130" cy="13" rx="9" ry="5" fill="#e9f5ff" />
        <ellipse cx="143" cy="58" rx="9" ry="5" fill="#b9ccde" />
        <circle cx="150" cy="24" r="2.5" fill="#fff5c9" className="home-satellite-light" />
      </svg>
    </div>
  );
}

function MissionOrbit({ stageStats, nextStage, mobile = false }) {
  const label = nav.find((item) => item.to === nextStage)?.label;
  const width = mobile ? 390 : 1440;
  const baseline = mobile ? 48 : 90;
  const bend = mobile ? 32 : 180;
  const inset = mobile ? 58 : 200;
  const height = mobile ? 72 : 140;
  const getY = (x) => baseline - bend * (x / width - .5) ** 2 * 2;
  const edge = getY(0);
  const curve = `M0 ${edge} Q ${width / 2} ${2 * baseline - edge} ${width} ${edge}`;

  return (
    <nav aria-label="Mission timeline" className={`home-orbit ${mobile ? "home-orbit-mobile" : "home-orbit-desktop"}`}>
      {mobile && label && <span className="home-orbit-mobile-label">{label}</span>}
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d={curve} stroke="#71b6e3" strokeOpacity=".65" strokeWidth="1.25" />
        <path d={curve} pathLength="100" stroke="#72bfff" strokeWidth="2" className="home-orbit-travel" />
      </svg>
      {nav.map(({ to, label }, index) => {
        const active = to === nextStage;
        const complete = stageStats[stageKeyByPath[to]]?.pct === 100;
        const x = inset + index * (width - 2 * inset) / (nav.length - 1);
        return (
          <Link
            key={to}
            to={to}
            aria-label={label}
            aria-current={active ? "step" : undefined}
            className={`home-orbit-link ${active ? "is-next" : complete ? "is-complete" : ""}`}
            style={{ left: `${x / width * 100}%`, top: `${getY(x) / height * 100}%` }}
          >
            {!mobile && <span className="home-orbit-label">{label}</span>}
            <span className="home-orbit-dot" aria-hidden="true" />
          </Link>
        );
      })}
    </nav>
  );
}

export default function HomeHero({ nextItem, stageStats }) {
  const [ref, visible] = useInViewport();
  const next = nextItem ? `/worksheets/${nextItem.doc.id}` : "/documents";
  return (
    <section ref={ref} className="home-hero" data-visible={visible}>
      <div className="home-hero-stars" aria-hidden="true" />
      <div className="home-hero-glow home-hero-glow-blue" aria-hidden="true" />
      <div className="home-hero-glow home-hero-glow-violet" aria-hidden="true" />
      <div className="home-hero-inner">
        <div className="home-hero-copy">
          <RotatingHeadline active={visible} />
          <div className="home-hero-actions">
            <Link to={next} {...touchFeedback} className="home-hero-continue continue-action">
              {nextItem ? "Continue journey" : "View documents"}
              <span className="grid size-11 place-items-center rounded-full bg-stage-1 text-white">
                <ArrowRight size={18} aria-hidden="true" />
              </span>
            </Link>
            <a href="#mission-path" className="home-hero-see-all">See all stages</a>
          </div>
        </div>

        <div className="home-hero-art">
          <Globe />
          <svg viewBox="0 0 628 580" preserveAspectRatio="none" fill="none" className="home-hero-beams" aria-hidden="true">
            <path d="M402 94 177 422 M402 94 545 226 M402 94 505 406" stroke="#a2daff" strokeWidth="1.5" strokeOpacity=".66" strokeDasharray="6 8" />
            <path d="M402 94 177 422 M402 94 545 226 M402 94 505 406" stroke="#59b8ff" strokeWidth="4" strokeOpacity=".24" strokeDasharray="6 8" />
          </svg>
          <Satellite />
          <FeaturedCareer active={visible} />
          {careerTiles.map(([key, label, src]) => (
            <div className={`home-career-tile home-career-${key}`} key={key} {...touchFeedback}>
              <figure>
                <img src={src} alt="" decoding="async" />
                <figcaption>{label}</figcaption>
              </figure>
              <span className="home-career-light" aria-hidden="true" />
            </div>
          ))}
        </div>

        <MissionOrbit stageStats={stageStats} nextStage={nextItem?.stage.to} />
        <MissionOrbit stageStats={stageStats} nextStage={nextItem?.stage.to} mobile />
      </div>
    </section>
  );
}
