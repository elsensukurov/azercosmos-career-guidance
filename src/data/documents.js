import { course } from "../../shared/course/index.js";
// ─────────────────────────────────────────────────────────────────────────
// DOCUMENTS
// Organized by the page they belong to. Each stage page pulls its own
// section here; the central Documents page shows everything.
//
// Documents open inside the site (/worksheets/<id>) as page images with
// fill-in fields; the PDFs themselves are not published. To add one:
//   1. Put the PDF in /worksheets/source/ (its file name, without .pdf,
//      is the id)
//   2. Run `python3 scripts/worksheets/build.py --preview` and check the
//      detected fields (fix any in scripts/worksheets/overrides.json)
//   3. Add an entry in the relevant section below.
// ─────────────────────────────────────────────────────────────────────────

const existing = {

  getStarted: [
    {
      title: "Guide to worksheet icons",
      description: "Learn how the four career guidance icons and four activity icons help you follow the worksheet instructions.",
      id: "01-intro-icons-guide",
      pages: "pp. 1–2",
    },
    {
      title: "Introduction to career planning",
      description: "Explore the programme and learn how to organise your Career Choice Pass folder.",
      id: "02-welcome-career-orientation",
      pages: "pp. 3–4",
    },
  ],

  potential: [
    {
      title: "Self-perception & perception by others",
      description: "List positive traits in alphabetical order, consider different roles and select your five strongest qualities. Share constructive feedback with classmates.",
      id: "03-self-perception-worksheet",
      pages: "pp. 5–6",
    },
    {
      title: "Paper aeroplane activity",
      description: "Work in a group, record observations and assess your contribution to the task.",
      id: "04-potential-analysis-task",
      pages: "pp. 7–9",
    },
    {
      title: "Overview of personal strengths",
      description: "Review the workshop topics, schedule and materials to keep in your folder.",
      id: "12-my-potential-at-a-glance",
      pages: "p. 81",
    },
  ],

  practicalPhases: [
    {
      title: "Career research worksheet",
      description: "Identify reliable sources, investigate a career field and present your findings in a poster.",
      id: "05-practical-research-worksheet",
      pages: "pp. 21–24",
    },
    {
      title: "Work experience overview",
      description: "Explore internships and taster days. Review the schedule and identify which records to keep.",
      id: "13-practice-elements-at-a-glance",
      pages: "p. 83",
    },
  ],

  training: [
    {
      title: "Six steps to plan an internship",
      description: "Research placements, prepare your CV, submit applications and document your experience.",
      id: "06-planning-my-internship",
      pages: "pp. 43–48",
    },
    {
      title: "Applying for an apprenticeship",
      description: "Compare apprenticeship programmes and prepare a profile for your application.",
      id: "07-apprenticeship-application",
      pages: "p. 67",
    },
    {
      title: "Job interview preparation",
      description: "Prepare responses to 12 common interview questions and keep a record of your applications.",
      id: "08-job-interview-preparation",
      pages: "pp. 68–71",
    },
    {
      title: "Higher education overview",
      description: "Explore university options, identify sources of advice and organise your records.",
      id: "14-my-studies-at-a-glance",
      pages: "p. 85",
    },
  ],

  documents: [
    {
      title: "Document checklist",
      description: "Check that you have collected your assessment results, career exploration records and internship certificates.",
      id: "09-documents-checklist",
      pages: "p. 75",
    },
    {
      title: "Additional activities and qualifications",
      description: "Record relevant courses, competitions, voluntary work and participation in clubs or sports.",
      id: "10-further-evidence-log",
      pages: "p. 76",
    },
  ],

  conclusion: [
    {
      title: "Upper secondary education",
      description: "Review the stages of career planning in upper secondary education and prepare for further study or employment.",
      id: "11-upper-secondary-overview",
      pages: "pp. 79–80",
    },
  ],
};

export const documentsByPage = Object.fromEntries(
  Object.entries(existing).map(([stage, items]) => [stage, [...items, ...course[stage]]]),
);

// Flat list used on the central Documents page (all items in one place)
export const documents = Object.entries(documentsByPage).map(([key, items]) => ({
  category: {
    getStarted: "Get Started",
    potential: "Potential",
    practicalPhases: "Practical Phases",
    training: "Training & Careers",
    documents: "Documents",
    conclusion: "Conclusion",
  }[key],
  items,
}));

const stageLinks = {
  getStarted: "/get-started",
  potential: "/potential",
  practicalPhases: "/practical-phases",
  training: "/training",
  documents: "/documents",
  conclusion: "/conclusion",
};

// id → { ...doc, stage: <category label>, stagePath }
export const documentById = Object.fromEntries(
  Object.entries(documentsByPage).flatMap(([key, items]) =>
    items.map((doc) => [
      doc.id,
      { ...doc, stage: documents.find((g) => g.items === items)?.category, stagePath: stageLinks[key] },
    ]),
  ),
);
