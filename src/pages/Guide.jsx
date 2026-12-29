import { useEffect, useState } from "react";
import ProgrammeEditor from "../components/ProgrammeEditor";
import { useAuth } from "../auth/AuthContext";
import { request } from "../worksheets/api";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { nav } from "../config/site";
import { stageClasses } from "../config/colors";
import { stageMetaByKey } from "../config/stageMeta";

const outcomes = {
  "/get-started": "Set your career planning objectives, agree on a schedule and identify someone who can give you feedback.",
  "/potential": "Compare your assessment of your strengths with feedback from others. Identify examples of how you have used these strengths.",
  "/practical-phases": "Research an occupation and prepare for a work placement. Record what you observe and reflect on how the work compares with your expectations.",
  "/training": "Compare the entry requirements, costs and qualifications associated with different education and training routes. Identify the route that best meets your objectives.",
  "/documents": "Organise your certificates, placement reports and other supporting documents. Check which documents you still need for each application.",
  "/conclusion": "Summarise your findings in a one-page career plan. Specify one action you will take in the next month and set a deadline.",
};

// Coordinates in the existing 420 × 594 worksheet layout keep the symbols
// identical to the ones students see in the original activity sheets.
const iconGroups = [
  {
    heading: "Career planning",
    icons: [
      [25, 192, "Preparation and follow-up", "Define the purpose of the activity. Afterwards, compare the outcome with your initial expectations."],
      [116, 192, "Information", "Read the background material before starting the activity."],
      [209, 192, "Counselling", "Discuss your career goals and any questions you have with a teacher, mentor or careers adviser."],
      [302, 192, "Documentation", "Keep a record of your findings and any supporting evidence."],
    ],
  },
  {
    heading: "Approaches to learning",
    icons: [
      [23, 377, "Individual work", "Work independently and use examples from your own experience."],
      [116, 377, "Pair or group work", "Exchange ideas with others and agree on how to share the work."],
      [209, 377, "Note-taking", "Write down key observations, decisions and questions for later review."],
      [302, 377, "Key instructions", "Review the highlighted instructions before proceeding."],
    ],
  },
];

const instructions = [
  ["Review the learning materials", "Open the Student Book for your chosen stage. Select a text labelled ‘Read online’. When you have finished, return to the list and select ‘Mark as read’."],
  ["Select an activity", "Open the Workbook for the same stage. If the activities are grouped by level, complete Level A before starting Level B. Otherwise, follow the order shown."],
  ["Record your responses", "Read the worksheet instructions and enter your responses in the spaces provided. Where an activity has several pages, use ‘Next’ and ‘Previous’ to move between them."],
  ["Check that your work has been saved", "Wait for ‘All changes saved’ before closing a worksheet. If you lose your internet connection, reconnect using the same browser and account. Keep your browser data until your changes have been saved."],
  ["Review your notes", "Use the preparation checklists to identify outstanding tasks. Record what you have learnt in your reflection notes. The site saves both the checklists and your notes to your account."],
  ["Track your progress", "Stage progress counts completed readings and worksheets. In My Career Fields, select ‘I have completed my practical placement’ when you finish your placement. This counts as one additional activity."],
  ["Unlock the next stage", "Your mentor marks each worksheet out of 100. An average of 80 or more in a stage unlocks the next one. Unmarked worksheets do not affect your average. If you edit a marked answer, your mentor will need to mark it again. Check My Profile for your scores and completion percentages."],
  ["Resume an activity", "In Documents, select ‘In progress’ to find unfinished worksheets. The percentage for each worksheet shows the proportion of response fields you have completed. Your mentor reviews your work separately."],
  ["Review your portfolio", "Open ‘My Profile’ to check deadlines and read your mentor’s feedback. Select ‘View’ to review, download or print a worksheet. Select ‘Edit worksheet’ to revise your responses or ‘Download portfolio PDF’ to save all your work in one file."],
  ["Access your certificate", "The Academy reviews your work to confirm that you have met the program requirements. Once the Academy approves and publishes your certificate, you can download it from ‘My Profile’."],
];

const title = "font-display text-3xl font-bold tracking-tight text-ink md:text-5xl";
const photo = stageMetaByKey.documents.eventPhoto;

export default function Guide() {
  const { user } = useAuth();
  const [programme, setProgramme] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (user.dev) return;
    let active = true;
    request("/api/programme")
      .then(data => { if (active) setProgramme(data); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [user.dev]);
  return (
    <div className="bg-page-bg bg-constellations">
      <section className="bg-space-hero text-white">
        <div className="home-content grid items-center gap-8 py-12 md:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            <p className="mb-4 font-display text-sm font-semibold uppercase tracking-widest text-stage-3">Career Guidance</p>
            <h1 className="font-display text-[clamp(2rem,5vw,4.5rem)] font-bold leading-tight tracking-tight">Program Guide</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-blue-100">
              During this six-month program, you will assess your strengths and interests, explore occupations and compare education and training routes. You will use evidence from your activities and work placement to develop a career plan.
            </p>
            <nav aria-label="On this page" className="mt-7 flex flex-wrap gap-x-6 gap-y-3 font-semibold">
              <Link className="underline underline-offset-4" to="#stages">Program stages</Link>
              <Link className="underline underline-offset-4" to="#symbols">Worksheet icons</Link>
              <Link className="underline underline-offset-4" to="#worksheets">Using worksheets</Link>
            </nav>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-[30px]">
            <img src={photo.src} alt="A Space Academy instructor presenting My Potential on two screens" className="h-full w-full object-cover" />
            {/* Align just the two corrected letters with the original 1448 × 1086 photograph. */}
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 1448 1086" preserveAspectRatio="xMidYMid slice">
              <rect x="387" y="343" width="9" height="12" fill="#026dc8" />
              <rect x="842" y="347" width="6.8" height="11" fill="#1073c0" />
              <g fill="#f2faff" fontFamily="Arial, sans-serif" fontWeight="700">
                <text x="387.3" y="353.3" fontSize="13">T</text>
                <text x="842.2" y="356.3" fontSize="11">T</text>
              </g>
            </svg>
          </div>
        </div>
      </section>

      <div className="home-content space-y-16 py-14 lg:space-y-24 lg:py-24">
        <section id="stages" className="scroll-mt-28">
          <h2 className={title}>Six stages of career planning</h2>
          <p className="mt-4 text-slate">Select a stage to view the learning materials and activities. Your teacher will confirm the schedule and submission deadlines.</p>
          {failed && <p role="alert">The program schedule is unavailable. Refresh the page to try again.</p>}
          {user.role === "admin" && programme && <ProgrammeEditor programme={programme} publish={setProgramme} />}
          <ol className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {nav.map(({ to, label, color }, index) => (
              <li key={to}>
                <Link to={to} className="block h-full rounded-[26px] border border-line bg-paper p-6 hover:shadow-md lg:p-8">
                  <div className="flex items-center gap-3">
                    <span className={`grid size-10 shrink-0 place-items-center rounded-full font-bold ${stageClasses[color].bg} ${index === 2 || index === 3 ? "text-[#022d51]" : "text-white"}`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="flex-1 font-display text-xl font-semibold">{label}</h3>
                    <ArrowUpRight aria-hidden="true" size={20} />
                  </div>
                  <p className="mt-4 leading-relaxed text-slate">{outcomes[to]}</p>
                  {programme?.stages?.[to]?.timing && <p className="mt-4 font-semibold [overflow-wrap:anywhere]">{programme.stages[to].timing}</p>}
                  {programme?.stages?.[to]?.plan && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed [overflow-wrap:anywhere]">{programme.stages[to].plan}</p>}
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section id="symbols" className="scroll-mt-28">
          <h2 className={title}>Worksheet icons</h2>
          {iconGroups.map(({ heading, icons }) => (
            <div key={heading} className="mt-8">
              <h3 className="mb-4 font-display text-xl font-semibold">{heading}</h3>
              <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {icons.map(([x, y, label, description]) => (
                  <div key={label} className="rounded-[24px] border border-line bg-paper p-6">
                    <dt className="font-display text-lg font-semibold">
                      <svg aria-hidden="true" viewBox={`${x} ${y} 88 73`} className="mb-4 h-[73px] w-[88px] overflow-hidden rounded-xl bg-white">
                        <image href="/worksheet-pages/01-intro-icons-guide/1.webp" width="420" height="594" />
                      </svg>
                      {label}
                    </dt>
                    <dd className="mt-2 leading-relaxed text-slate">{description}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </section>

        <section id="worksheets" className="scroll-mt-28">
          <h2 className={title}>Using worksheets</h2>
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
            <ol className="divide-y divide-line">
              {instructions.map(([label, description], index) => (
                <li key={label} className="py-5 first:pt-0">
                  <h3 className="font-display text-xl font-semibold">{index + 1}. {label}</h3>
                  <p className="mt-2 leading-relaxed text-slate">{description}</p>
                </li>
              ))}
            </ol>
            <Link to="/get-started" className="inline-flex justify-self-start items-center gap-4 rounded-full bg-stage-3 px-6 py-3 font-semibold text-[#022d51]">
              Get Started <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
