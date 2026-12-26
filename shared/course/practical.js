import { meeting, page, review, sectors, select, text, unit } from "./activities.js";

const decision = ["Yes", "Unsure", "No"];
const ratings = ["Very good", "Good", "Fair", "Poor"];
const repeat = (count, make) => Array.from({ length: count }, (_, i) => make(i + 1)).flat();
const field = () => select("sector", "Career field", sectors);
const evidence = "Use a role or department instead of a person’s name. Keep contact details and photographs in your own records. Ask permission before taking photographs or recording interviews.";

export const practicalPhases = [
  unit("fields", "Exploring career fields", "Prepare for visits and compare roles in different organisations.",
    page(17, "A question for each visit", [
      "Choose several fields that relate to your profile. Visit organisations, interview employees and record what happens at a specific workstation. Compare your observations with your expectations.",
      "A visit helps you decide which occupations deserve a longer placement. Keep your records for a guidance meeting and prepare three questions about your next steps.",
    ]),
    page(18, "From a sector to a workplace", [
      "A career field groups occupations by the kind of work people do. The same employer may need technicians, administrators and designers. Ask a trainer or apprentice to explain how these roles interact.",
      "Fields to explore include " + sectors.slice(0, -1).join(", ").toLowerCase() + ".",
      "At each workstation, identify the task, tools and materials. Observe who makes decisions, who checks the result and how colleagues cooperate. Compare your observations with the employee’s account.",
    ]),
    page(19, "Hasan compares three visits", [
      "Hasan enjoys technology and is confident with tools, mathematics and computers. He explored three settings before applying for training.",
      "At a hospital training centre he practised with students and teachers, away from patients. At a manufacturing company he followed the production process and made paper. At a logistics centre he tracked a shipment and noticed how much work depended on computers.",
      "Which skills transfer across all three settings? Consider which visit would help you choose a placement.",
    ])),
  unit("visits", "My workplace visits", "Compare the activities, workplaces and questions from four visits.",
    page(20, "Exploration log", ["Include open days and careers fairs. For each visit, record the date, organisation, location and activity. Mark an unused row as pending."],
      repeat(4, n => [
        text("visit" + n, "Visit " + n + " • Date, company, location and activities"),
        ...["Does it interest me?", "Does it suit me?", "Do I need further information?"].map((q, i) =>
          select("rating" + n + "-" + i, "Visit " + n + " • " + q, [...decision, "Pending"])),
      ]))),
  unit("interview", "A workplace interview", "Prepare questions for a professional and record what you learn.",
    page(21, "Interview notes", [evidence], [
      text("company", "Company and interview date"), field(), text("role", "Occupation and department"),
      text("tasks", "What do you do in a typical day?"), text("tools", "What equipment and materials do you use?"),
      text("people", "Who do you work with?"), text("enjoy", "What do you enjoy most?"),
      text("education", "Which qualifications are required?"), text("future", "What progression opportunities are available?"), text("questions", "Additional questions and responses"),
    ])),
  unit("observation", "Workplace observation", "Describe the organisation and the working environment.",
    page(22, "Workplace record", [evidence], [
      text("company", "Company, location and date"), text("size", "Workforce size and composition, if published"), field(),
      select("clients", "Main customers", ["Individuals", "Organisations", "Both", "Other"]),
      text("work", "Occupation and workstation"), text("output", "Products and services"), text("tools", "Tools and materials"),
      text("tasks", "Activities you observed"), text("conditions", "Temperature, noise and safety arrangements"), text("material", "Description of a work sample or other evidence"),
    ])),
  unit("discovery", "Girls’ Day and Boys’ Day", "Explore careers in which your gender is under-represented.",
    page(23, "Plan a discovery day", [
      "Girls’ Day and Boys’ Day introduce students to occupations where their gender is under-represented. Activities may include a laboratory visit, a design challenge, a measurement exercise or a discussion with a recruiter.",
      "Ask your teacher about permission to attend. Research local events, register in advance and plan transport. Use the interview and observation sheets during your visit. Keep your participation certificate.",
    ], [text("offer", "Event, date, organisation and location"), text("plan", "Permission, registration and travel arrangements"), text("activity", "Activities and findings"), text("next", "Other events or follow-up questions")])),
  unit("evaluate-field", "Evaluate a career field", "Assess the advantages, challenges and opportunities for further learning.",
    page(24, "My evaluation", ["Discuss your conclusions with a parent or guardian."], [
      field(), text("job", "Profession"), select("rating", "Overall experience", ratings), text("pros", "Advantages"), text("cons", "Challenges"),
      ...repeat(3, n => text("skill" + n, "Activity " + n + " and where I could learn it")),
      select("fit", "Does the work match my strengths and interests?", decision), select("next", "Would I like to explore it through advice or a placement?", decision),
    ])),
  unit("mind-map", "Map occupations to fields", "Create a shortlist by grouping roles and comparing your preferences.",
    page(25, "My career map", [
      "Hasan grouped physiotherapists and doctors under health, freight specialists and railway workers under logistics, and paper technologists under manufacturing.",
      "Start with three fields. List related occupations under each one and explain which you would rule out. Discuss your shortlist with your family.",
    ], [...repeat(3, n => [select("field" + n, "Field " + n, sectors), text("roles" + n, "Field " + n + " • Related occupations")]), text("choice", "Which roles remain on your shortlist and why?")])),
  unit("midpoint", "Grades 7 and 8 review", "Assess your progress before your guidance meeting.",
    page(26, "My review checklist", ["For each statement, decide how much evidence you have. Bring your examples to the meeting."], [
      review("academic", "I can name my academic strengths."), review("methods", "I can describe my working methods."), review("social", "I can name my social strengths."),
      review("goal", "I know what to learn next."), review("family", "I have discussed my profile with my family."),
      review("roles", "I can name ten professions."), review("fields", "I have explored three career fields."), review("day", "I have attended a discovery day."),
      review("places", "I can describe three workplaces."), review("more", "I can identify three occupations to investigate."), text("notes", "Evidence, remarks and teacher recommendations"),
    ])),
  unit("first-meeting", "Career exploration meeting", "Agree on goals for your profile and your next visits.",
    page(27, "Discussion record", ["Bring your pass and completed checklist. Discuss the agreed actions with your family."], [
      review("profile", "Have you created your profile?"), review("explore", "Have you explored career fields?"), review("choose", "Have you selected roles for further investigation?"),
      ...meeting("Career fields"),
    ])),
  unit("internships", "Learning through a placement", "Find out what to expect before, during and after an internship.",
    page(28, "Choose a placement", [
      "Review your profile and the occupations on your shortlist. Choose a placement that lets you test a specific interest. Contact the employer and agree on what you will be able to observe or practise.",
      "Keep daily notes, prepare a workplace profile and request a certificate. Use this evidence when evaluating the placement and preparing your report.",
    ]),
    page(29, "Three phases of work experience", [
      "The school example describes a placement of two to three weeks in Grade 9, Grade 10 or upper secondary school. Confirm your actual dates with your teacher.",
      "Before the placement, agree on learning objectives. During the placement, follow your supervisor’s instructions and observe how colleagues use tools and share responsibilities. Record tasks you can already perform.",
      "Afterwards, discuss your evidence with your teacher. Further experience may be available through voluntary work, holiday employment or a school enterprise.",
    ]),
    page(30, "Selina chooses carpentry", [
      "After visiting large industrial companies, Selina realised that she preferred small teams, direct contact with customers and made-to-order products.",
      "At a carpentry workshop she observed measurements, manufacture and installation of windows and doors. The noise of saws and milling machines made safety procedures particularly important.",
      "An adviser helped her compare vocational courses and apprenticeship opportunities. Competition for places encouraged her to consider alternatives.",
    ])),
  unit("placement-idea", "From interests to an internship", "Match activities to occupations and potential employers.",
    page(31, "Build a shortlist", ["Update your strengths profile. Choose three to five activities and match each to an occupation. Use local employer directories and careers services to identify placement opportunities."], [
      text("update", "What has changed since your last assessment?"), ...repeat(3, n => text("idea" + n, "Option " + n + " • Activity, occupation and possible employer")),
      text("more", "Additional options or reasons for your shortlist"), text("search", "Where will you look for a placement?"),
    ])),
  unit("prepare-placement", "Placement preparation", "Work through research, interviews, arrangements and safety.",
    page(32, "Before the first day", ["Contact your preferred organisation first. Ask about vacancies, application documents and interview dates. Review the rules for young workers with your teacher."], [
      text("rank", "Rank three to five organisations"), text("contact", "Contact method and response from each employer"), text("help", "Who else could help you find a placement?"),
      review("apply", "Have you submitted any required application?"), text("interview", "Interview arrangements and questions to prepare"),
      text("agreement", "Agreed duties and placement dates"), text("schedule", "Supervisor’s role, working hours and meeting point"), text("equipment", "Clothing and equipment to bring"), text("rights", "Local workplace rights, responsibilities and safety rules"),
    ])),
  unit("placement-record", "Internship profile", "Combine a company profile and daily observations in one record.",
    page(33, "The organisation", [evidence, "Use daily logs and interview notes to prepare your report."], [
      text("company", "Organisation and location"), text("staff", "Workforce size and composition, if known"), text("output", "Products or services"), text("clients", "Customers"), field(),
      text("contact", "Supervisor’s role, department and meeting point"),
    ]),
    page(34, "The workplace", ["Use examples from your daily notes. Describe supporting materials you have permission to keep."], [
      text("role", "Occupation and work setting"), text("tools", "Tools and materials"), text("team", "Who works there?"), text("routine", "A typical day"),
      text("conditions", "Working conditions"), text("safety", "Safety regulations"), text("qualification", "Entry qualifications"), text("subjects", "Relevant school subjects"), text("extra", "Work samples and experiences to include in my report"),
    ])),
  unit("placement-review", "Internship evaluation", "Assess the placement and plan how to build on it.",
    page(36, "Assess the experience", ["File this evaluation with your daily notes and workplace profile. Refer to them when writing your report."], [
      text("role", "Occupation"), select("overall", "Overall experience", ratings), select("prep", "My preparation", ratings), select("delivery", "Organisation of the placement", ratings),
      select("decision", "Did the placement help you make a decision?", ["Yes", "Mostly", "Slightly", "No"]), text("pros", "Benefits of this profession"),
    ]),
    page(37, "Plan the next placement", ["Discuss your conclusions with a parent or guardian."], [
      text("cons", "Disadvantages of this profession"), text("again", "What would you repeat?"), text("change", "What would you change?"),
      ...repeat(4, n => text("activity" + n, "Activity " + n + " and where to develop the skill")),
      review("fit", "Do this employer and occupation suit you?"), text("alternative", "An alternative to consider"),
    ])),
  unit("grade-nine", "Grade 9 review", "Check your evidence and prepare for a guidance discussion.",
    page(39, "My experience checklist", ["Review your progress since Grade 8 and add examples to support your answers."], [
      review("profile", "I have updated my profile."), review("goals", "I have met my previous goals."), review("prep", "I have arranged a placement independently."),
      review("complete", "I have completed a placement."), review("describe", "I can describe the occupations I observed."), review("report", "I have written a report."),
      review("voluntary", "I have completed a voluntary placement."), review("experience", "I have other practical experience."), review("apply", "I know which jobs or courses to apply for."), text("notes", "Evidence and comments"),
    ])),
  unit("placement-meeting", "Placement guidance meeting", "Agree on actions with your teacher or adviser.",
    page(40, "Discussion and next steps", ["Bring your profile, placement records and Grade 9 checklist. Confirm who will support each action and when you will review it."], [
      review("updated", "Have you revised your strengths profile?"), review("work", "Have you completed an internship?"), review("extra", "Have you gained further practical experience?"), ...meeting("Work or study options"),
    ])),
];
