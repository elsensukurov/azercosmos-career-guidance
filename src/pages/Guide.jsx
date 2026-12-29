import { useEffect, useState, useRef } from "react";
import { useAuth } from "../auth/AuthContext";
import { request } from "../worksheets/api";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { nav } from "../config/site";
import Reveal from "../components/Reveal";
import "./Guide.css";
import { stageMetaByKey } from "../config/stageMeta";

const outcomes = [
  "Organise your notes, choose someone to give you feedback and prepare for the first activities.",
  "Compare your self-assessment with feedback from others. Identify strengths you can apply at work.",
  "Research a career field, prepare for a placement and record what you learn from observation.",
  "Compare entry requirements, qualifications and costs. Select a study or training route to investigate.",
  "Review your saved work, identify missing evidence and organise your records for applications.",
  "Use your findings to write a one-page career plan. Choose an action for the next month and download your plan.",
];

// Coordinates in the existing 420 × 594 worksheet layout keep the symbols
// identical to the ones students see in the original activity sheets.
const iconGroups = [
  {
    heading: "Career planning",
    icons: [
      [
        25,
        192,
        "Preparation and follow-up",
        "Set a goal before an activity. Afterwards, compare your experience with your expectations.",
      ],
      [
        116,
        192,
        "Information",
        "Read the background material before starting the activity.",
      ],
      [
        209,
        192,
        "Counselling",
        "Discuss your questions with a teacher, mentor or careers adviser.",
      ],
      [
        302,
        192,
        "Documentation",
        "Keep a record of your findings and any supporting evidence.",
      ],
    ],
  },
  {
    heading: "Working methods",
    icons: [
      [
        23,
        377,
        "Individual work",
        "Work independently and use examples from your own experience.",
      ],
      [
        116,
        377,
        "Pair or group work",
        "Exchange ideas with others and agree on how to share the work.",
      ],
      [
        209,
        377,
        "Take notes",
        "Write down key observations, decisions and questions for later review.",
      ],
      [
        302,
        377,
        "Important",
        "Check the highlighted instruction before you continue.",
      ],
    ],
  },
];

const instructions = [
  [
    "Study the examples",
    "Open the Student Book for your stage. Select a text labelled ‘Read online’. When you finish, return to the list and select ‘Mark as read’.",
  ],
  [
    "Work through the activities",
    "Open the Workbook. Where levels are shown, start with Level A and continue to Level B. Otherwise start with the first activity. Use Next and Previous to move between pages of the same task.",
  ],
  [
    "Open an activity",
    "Select a worksheet, read the instructions and enter your responses in the spaces provided. You can return to unfinished worksheets from Documents by selecting ‘In progress’.",
  ],
  [
    "Check that your work is saved",
    "Wait for ‘All changes saved’ before leaving a worksheet. If saving fails, keep the page open and check your connection. Academy administrators can review saved responses.",
  ],
  [
    "Track completed activities",
    "A worksheet receives a green tick when all response fields are complete. In My Career Fields, tick the placement box after you finish your placement. Reading and placement ticks are saved to your account.",
  ],
  [
    "Use your portfolio",
    "Open My Profile to see deadlines and mentor feedback. Select View to read, download or print your work. Choose Edit worksheet to make changes. Download portfolio PDF combines your saved worksheets.",
  ],
  [
    "Receive your certificate",
    "The academy reviews your work and publishes your certificate in My Profile once it has approved your completion.",
  ],
  [
    "Keep your notes together",
    "Preparation checklists and reflection notes sync to your account. If your connection drops, use the same browser and account to finish syncing before clearing browser data.",
  ],
  [
    "Review your progress",
    "Check My Profile for completion percentages and marks. An average of 80/100 on marked worksheets unlocks the next stage. Unmarked work does not count. Edited answers need a new mark.",
  ],
];

const photo = stageMetaByKey.documents.eventPhoto;
const colours = [
  "#2a5aa8",
  "#0080c2",
  "#f8b500",
  "#ff8337",
  "#e51221",
  "#800020",
];

function useViewport(ref, update, watchScroll = true) {
  useEffect(() => {
    const node = ref.current;
    let frame;
    function refresh() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => update(node));
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(node);
    if (watchScroll)
      window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("resize", refresh);
    refresh();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("resize", refresh);
    };
  }, [ref, update, watchScroll]);
}

function drawPath(node) {
  const rows = [...node.querySelectorAll("li")];
  const stops = rows.map((row) => row.offsetTop + 72);
  let path = "M 0 " + stops[0];
  stops.forEach((y, i) => {
    if (!i) return;
    const previous = stops[i - 1];
    const bend = i % 2 ? 90 : -90;
    path += ` C ${bend} ${previous + 70}, ${bend} ${y - 70}, 0 ${y}`;
  });
  for (const line of node.querySelectorAll("path[data-route]")) {
    if (line.getAttribute("d") !== path) line.setAttribute("d", path);
  }
}

function Roadmap({ programme }) {
  const ref = useRef(null);
  useViewport(ref, drawPath, false);
  return (
    <ol className="roadmap" ref={ref}>
      {nav.map(({ to, label }, i) => (
        <li key={to} style={{ "--tone": colours[i] }}>
          {i === 0 && (
            <svg className="route-line" aria-hidden="true" width="160">
              <g transform="translate(80 0)" fill="none" strokeLinecap="round">
                <path
                  data-route=""
                  stroke="#96b6d4"
                  strokeWidth="3"
                  strokeDasharray="1 11"
                />
              </g>
            </svg>
          )}
          <Link to={to}>
            <b>{String(i + 1).padStart(2, "0")}</b>
            <div>
              <h3>
                {label} <ArrowRight size={20} aria-hidden="true" />
              </h3>
              <p>{outcomes[i]}</p>
              {programme?.stages?.[to]?.timing && (
                <p className="font-semibold">{programme.stages[to].timing}</p>
              )}
              {programme?.stages?.[to]?.plan && (
                <p className="whitespace-pre-line">
                  {programme.stages[to].plan}
                </p>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}

// Reserve a full scroll interval for the last card before releasing the wheel.
function stepPosition(node) {
  const pin = node.firstElementChild;
  const top = parseFloat(getComputedStyle(pin).top);
  if (!Number.isFinite(top)) return null;
  const stride = (node.offsetHeight - pin.offsetHeight) / instructions.length;
  if (stride <= 0) return null;
  const distance = Math.round(top - node.getBoundingClientRect().top);
  const index = Math.max(
    0,
    Math.min(instructions.length - 1, Math.floor(distance / stride)),
  );
  return { stride, distance, index };
}

function trackStep(node) {
  const position = stepPosition(node);
  if (!position) return;
  const { index } = position;
  node.querySelectorAll("article").forEach((card, i) => {
    card.style.setProperty("--offset", i - index);
    card.toggleAttribute("data-away", Math.abs(i - index) > 1);
    card.toggleAttribute("data-side", i !== index);
  });
  node.querySelectorAll("button").forEach((button, i) => {
    button.setAttribute("aria-current", String(i === index));
  });
}

function Steps() {
  const ref = useRef(null);
  const drag = useRef(null);
  useViewport(ref, trackStep);
  useEffect(() => {
    const node = ref.current;
    // Limit large wheel jumps to one card. Keep normal scrolling at either end.
    function limitJump(event) {
      if (
        !event.cancelable ||
        event.ctrlKey ||
        event.shiftKey ||
        !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      )
        return;
      const position = stepPosition(node);
      if (!position) return;
      const { distance, stride, index } = position;
      const delta =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (
        (delta > 0 && index === instructions.length - 1) ||
        (delta < 0 && index === 0)
      )
        return;
      const limit = distance < 0 ? -distance : stride;
      if (Math.abs(delta) <= limit) return;
      event.preventDefault();
      window.scrollBy({ top: Math.sign(delta) * limit, behavior: "instant" });
    }
    node.addEventListener("wheel", limitJump, { passive: false });
    return () => node.removeEventListener("wheel", limitJump);
  }, []);
  function go(index) {
    const position = stepPosition(ref.current);
    if (!position || index < 0 || index >= instructions.length) return;
    window.scrollBy({
      top: Math.ceil(position.stride * index - position.distance),
      behavior: "instant",
    });
  }
  return (
    <section id="worksheets" ref={ref} aria-labelledby="steps-title">
      <div
        className="wheel"
        onKeyDown={(event) => {
          if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          const buttons = [...event.currentTarget.querySelectorAll("button")];
          const next =
            buttons.findIndex(
              (b) => b.getAttribute("aria-current") === "true",
            ) + (event.key === "ArrowRight" ? 1 : -1);
          go(next);
          buttons[next]?.focus({ preventScroll: true });
        }}
      >
        <h2 id="steps-title" className="guide-width">
          How to use the platform
        </h2>
        <div
          className="steps"
          style={{ touchAction: "pan-y pinch-zoom" }}
          onPointerDown={(e) => {
            drag.current = e.clientX;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onPointerUp={(e) => {
            if (drag.current === null) return;
            const dx = drag.current - e.clientX;
            drag.current = null;
            if (Math.abs(dx) > 55) {
              const current = [
                ...ref.current.querySelectorAll("button"),
              ].findIndex((b) => b.getAttribute("aria-current") === "true");
              go(current + Math.sign(dx));
              drag.current = "swiped";
            }
          }}
        >
          {instructions.map(([title, body], i) => (
            <article
              key={title}
              onClick={() => {
                if (drag.current !== "swiped") go(i);
              }}
              style={{ "--tone": colours[i % 6], "--offset": i }}
            >
              <b aria-hidden="true">{i + 1}</b>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <div className="pager">
          {instructions.map(([title], i) => (
            <button
              type="button"
              key={title}
              aria-label={`Step ${i + 1}: ${title}`}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Guide() {
  const { user } = useAuth();
  const [programme, setProgramme] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (user.dev) return;
    let active = true;
    request("/api/programme")
      .then((data) => {
        if (active) setProgramme(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [user.dev]);
  return (
    <div className="guide bg-page-bg bg-constellations">
      <section className="bg-space-hero text-white">
        <div className="guide-width intro">
          <div>
            <h1>
              Program
              <br />
              <span>guide.</span>
            </h1>
            <p>
              During this one-year program, you will assess your strengths and
              interests, explore future occupations and compare education and
              training routes. You will use evidence from your activities and
              work placement to develop a career plan.
            </p>
            <nav
              aria-label="On this page"
              className="sr-only focus-within:not-sr-only"
            >
              <Link to="#stages">Program stages</Link>{" "}
              <Link to="#symbols">Worksheet icons</Link>{" "}
              <Link to="#worksheets">Using worksheets</Link>
            </nav>
          </div>
          <div className="collage">
            <div className="classroom">
              <img
                src={photo.src}
                alt="A Space Academy instructor presenting My Potential on two screens"
                className="h-full w-full object-cover"
              />
              {/* Align just the two corrected letters with the original 1448 × 1086 photograph. */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 1448 1086"
                preserveAspectRatio="xMidYMid slice"
              >
                <rect x="387" y="343" width="9" height="12" fill="#026dc8" />
                <rect x="842" y="347" width="6.8" height="11" fill="#1073c0" />
                <g
                  fill="#f2faff"
                  fontFamily="Arial, sans-serif"
                  fontWeight="700"
                >
                  <text x="387.3" y="353.3" fontSize="13">
                    T
                  </text>
                  <text x="842.2" y="356.3" fontSize="11">
                    T
                  </text>
                </g>
              </svg>
            </div>
            <img
              className="robotics"
              src={stageMetaByKey.training.eventPhoto.src}
              alt="Robotics workshop"
            />
            <span>
              one year,
              <br />
              six stages
            </span>
            <img src="/images/guide-arrow.png" className="sketch" alt="" />
          </div>
        </div>
      </section>
      <div className="guide-body">
        <section id="stages" className="guide-width">
          <h2>Six stages of career planning</h2>
          <p className="mt-4 text-slate">
            Select a stage to begin. Your teacher will confirm activity dates
            and deadlines.
          </p>
          {failed && (
            <p role="alert">
              The program schedule is unavailable. Refresh the page to try
              again.
            </p>
          )}
          <Roadmap programme={programme} />
        </section>
        <section id="symbols" className="guide-width">
          <h2>Icons</h2>
          {iconGroups.map(({ heading, icons }) => (
            <div key={heading} className="icon-group">
              <h3>{heading}</h3>
              <dl>
                {icons.map(([x, y, label, description]) => (
                  <Reveal key={label}>
                    <dt>{label}</dt>
                    <dd>{description}</dd>
                    <dd className="sticker" aria-hidden="true">
                      <svg viewBox={`${x} ${y} 88 73`}>
                        <image
                          href="/worksheet-pages/01-intro-icons-guide/1.webp"
                          width="420"
                          height="594"
                        />
                      </svg>
                    </dd>
                  </Reveal>
                ))}
              </dl>
            </div>
          ))}
        </section>
        <Steps />
        <section className="guide-width example">
          <img
            src={stageMetaByKey.conclusion.eventPhoto.src}
            alt="Space Academy career guidance session"
            loading="lazy"
          />
          <div>
            <span className="font-body text-2xl font-bold text-stage-3">Example</span>
            <h2>Jamil explores a career in IT</h2>
            <p className="text-blue-100">
              Jamil keeps his questionnaires, notes from guidance meetings and
              internship reports together. Before choosing a training programme,
              he compares his findings with the skills employers request.
            </p>
            <p>
              Choose a career that interests you. What evidence could help you
              decide whether it suits you?
            </p>
            <Link
              to="/get-started"
              className="inline-flex items-center gap-4 rounded-full bg-stage-3 px-6 py-3 font-semibold text-[#022d51]"
            >
              Get Started <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
