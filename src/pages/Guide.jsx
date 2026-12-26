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
  "/get-started": "Organise your notes, choose someone to give you feedback and prepare for the first activities.",
  "/potential": "Compare your self-assessment with feedback from others. Identify strengths you can apply at work.",
  "/practical-phases": "Research a career field, prepare for a placement and record what you learn from observation.",
  "/training": "Compare entry requirements, qualifications and costs. Select a study or training route to investigate.",
  "/documents": "Review your saved work, identify missing evidence and organise your records for applications.",
  "/conclusion": "Use your findings to write a one-page career plan. Choose an action for the next month and download your plan.",
};

// Coordinates in the existing 420 × 594 worksheet layout keep the symbols
// identical to the ones students see in the original activity sheets.
const iconGroups = [
  {
    heading: "Career planning",
    icons: [
      [25, 192, "Preparation and follow-up", "Set a goal before an activity. Afterwards, compare your experience with your expectations."],
      [116, 192, "Information", "Read the background material before starting the activity."],
      [209, 192, "Counselling", "Discuss your questions with a teacher, mentor or careers adviser."],
      [302, 192, "Documentation", "Keep a record of your findings and any supporting evidence."],
    ],
  },
  {
    heading: "Working methods",
    icons: [
      [23, 377, "Individual work", "Work independently and use examples from your own experience."],
      [116, 377, "Pair or group work", "Exchange ideas with others and agree on how to share the work."],
      [209, 377, "Take notes", "Write down key observations, decisions and questions for later review."],
      [302, 377, "Important", "Check the highlighted instruction before you continue."],
    ],
  },
];

const instructions = [
  ["Study the examples", "Open the Student Book in each stage. After reading a section, return to the list and select “Mark as read”. You can clear the tick if you need to revisit it."],
  ["Work through the activities", "Open the Workbook. Where levels are shown, start with Level A and continue to Level B. Otherwise start with the first activity. Use Next and Previous to move between pages of the same task."],
  ["Open an activity", "Choose a stage and select a worksheet. “Read online” indicates a reference page. For an interactive worksheet, select a field and enter your response."],
  ["Check that your work is saved", "Wait for “All changes saved” before leaving the worksheet. If saving fails, keep the page open and check your connection. Academy administrators can review saved responses."],
  ["Track completed activities", "A worksheet receives a green tick when all response fields are complete. In Practical Phases, tick the placement box after you finish your placement. Reading and placement ticks are saved to your account."],
  ["Use your portfolio", "Open My Profile from your account menu to see deadlines and mentor feedback. Select View to read your saved responses, download a PDF or print a copy. Choose Edit worksheet to make changes. Download portfolio PDF combines your saved worksheets."],
  ["Receive your certificate", "The academy reviews your work and publishes your certificate in My Profile once it has approved your completion."],
  ["Keep your notes together", "Preparation checklists and reflection notes sync to your account. If your connection drops, use the same browser and account to finish syncing before clearing browser data."],
  ["Review your progress", "Stage progress counts finished activities, including reading and placement. Worksheet percentages count individual fields. Completion and mentor approval are separate. Open Documents and select “In progress” to resume a worksheet."],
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
            <h1 className="font-display text-5xl font-bold leading-none tracking-tight lg:text-7xl">Programme guide</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-blue-100">
              Over six months, you will explore your interests, investigate careers and use evidence from your activities to plan your next step.
            </p>
            <nav aria-label="On this page" className="mt-7 flex flex-wrap gap-x-6 gap-y-3 font-semibold">
              <Link className="underline underline-offset-4" to="#stages">Six stages</Link>
              <Link className="underline underline-offset-4" to="#symbols">Icon guide</Link>
              <Link className="underline underline-offset-4" to="#worksheets">Using worksheets</Link>
            </nav>
          </div>
          <img src={photo.src} alt={photo.alt} className="aspect-[3/2] w-full rounded-[30px] object-cover" />
        </div>
      </section>

      <div className="home-content space-y-16 py-14 lg:space-y-24 lg:py-24">
        <section id="stages" className="scroll-mt-28">
          <h2 className={title}>Six stages of career planning</h2>
          <p className="mt-4 text-slate">Select a stage to begin. Your teacher will confirm activity dates and deadlines.</p>
          {failed && <p role="alert">The programme could not be loaded. Refresh to try again.</p>}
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
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[3fr_2fr] lg:gap-16">
            <ol className="divide-y divide-line">
              {instructions.map(([label, description], index) => (
                <li key={label} className="py-5 first:pt-0">
                  <h3 className="font-display text-xl font-semibold">{index + 1}. {label}</h3>
                  <p className="mt-2 leading-relaxed text-slate">{description}</p>
                </li>
              ))}
            </ol>
            <aside className="rounded-[30px] bg-hero-dark p-8 text-white lg:p-10">
              <p className="font-semibold text-stage-3">Example</p>
              <h3 className="mt-3 font-display text-3xl font-bold">Jamil explores a career in IT</h3>
              <p className="mt-5 leading-relaxed text-blue-100">
                Jamil keeps his questionnaires, notes from guidance meetings and internship reports together. Before choosing a training programme, he compares his findings with the skills employers request.
              </p>
              <p className="mt-4 leading-relaxed">Choose a career that interests you. What evidence could help you decide whether it suits you?</p>
              <Link to="/get-started" className="mt-7 inline-flex items-center gap-4 rounded-full bg-stage-3 px-6 py-3 font-semibold text-[#022d51]">
                Get Started <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
