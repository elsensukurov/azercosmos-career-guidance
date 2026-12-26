import { date, page, review, select, text, unit } from "./activities.js";

const preparation = [
  "Agree on learning goals", "Review career and study options", "Assess interests and update your profile",
  "Complete a potential analysis", "Record your strengths", "Discuss your findings",
  "Select career fields to explore", "Research Girls’ Day or Boys’ Day",
];
const exploration = [
  "Visit workplaces", "Review learning goals", "Update your profile", "Organise a career discovery day",
  "Evaluate workplace visits", "Identify careers for an internship", "Seek advice", "Discuss your next steps",
];
const placement = [
  "Agree on learning goals", "Research internships", "Update your profile", "Prepare for a placement",
  "Seek advice", "Agree on placement arrangements", "Practise writing applications", "Complete the placement",
];
const transition = [
  "Complete any outstanding placement", "Update your profile", "Review learning goals", "Evaluate your placement",
  "Choose occupations", "Seek guidance", "Explore further placements", "Discuss what you learnt",
  "Practise applying", "Choose an education route", "Review your decision with an adviser",
  "Check employer requirements", "Submit applications", "Attend interviews", "Review responses",
];
const study = [
  "Agree on learning goals", "Visit a university", "Update your profile", "Compare courses and requirements",
  "Seek advice", "Submit applications", "Review the outcomes",
];

function schedule(key, phase, activities) {
  return activities.map((label, i) => text(key + i, phase + " • " + label));
}
const plan = ["Use the school roadmap as a planning tool. For each activity, enter the planned date and add the completion date after the event. Write “not applicable” for activities outside your programme. Confirm dates with your teacher."];

export const getStarted = [
  unit("orientation", "Your Career Choice Pass", "Plan your career research and organise the evidence you collect.",
    page(1, "Using your pass", [
      "Your Career Choice Pass follows your progress from school to vocational training or university. Use it to record what you learn, who can help and when you need to act.",
      "Begin with the orientation map. Identify people you can consult, read Jamil’s example and create your own record. Use the activity planner to agree on deadlines with your teacher.",
    ]),
    page(2, "From school to a career", [
      "Start with your strengths and interests. Compare your own assessment with feedback from others and choose a skill to develop.",
      "Explore several fields through visits and interviews. Test your ideas during a placement. If you are considering university, compare degree programmes, entry requirements and study methods.",
      "Choose where to apply, prepare your documents and record decisions and alternatives. Discuss the sequence with your family. Ask which activities your school offers and when they take place.",
    ]),
    page(3, "Who can help?", [
      "Family and friends can describe strengths you may overlook. Teachers can link subjects to careers, arrange activities and help you prepare questions.",
      "Ask the school careers coordinator about visits, workshops and appointments. Employers and apprentices can demonstrate daily tasks. University staff can explain course requirements.",
      "A careers adviser can help you compare professions, find training opportunities and discuss alternatives. Bring your profile and a short list of questions.",
    ]),
    page(4, "Jamil organises his evidence", [
      "Jamil is 16 and interested in IT. Since Grade 8, he has kept questionnaires, photographs taken with permission, guidance notes, placement reports and lists of training opportunities in his Career Choice Pass.",
      "He sorts his work after each lesson and selects examples to discuss with his family, teachers and advisers. A dated record helps him explain why his career plans have changed.",
      "Try designing a cover for your own collection. Use a short description and an illustration to introduce a career you would like to explore.",
    ])),
  unit("personal-record", "My Career Choice Pass", "Create a personal learning record and introduce a career you would like to explore.",
    page(5, "My learning record", [
      "Use your school account for identification. Keep your home address, signatures and private contact details on your own paper copy. Academy administrators can review saved responses.",
    ], [text("school", "School and class"), date("received", "Date you received your pass"), text("goal", "A career I would like to explore and why"), text("cover", "My cover design or illustration idea"), text("support", "How my class teacher can support me")])),
  unit("roadmap", "Career activity planner", "Record planned and actual dates for each phase of the school roadmap.",
    page(6, "Grade 7", plan, [...schedule("a", "Phase 1", preparation), ...schedule("b", "Phase 2", exploration)]),
    page(7, "Grade 8 and the start of Grade 9", plan, [...schedule("a", "Grade 8, phase 1", preparation), ...schedule("b", "Grade 8, phase 2", exploration), ...schedule("c", "Grade 9, phase 1", placement)]),
    page(8, "From Grade 9 to Grade 10", plan, [...schedule("a", "Grade 9, phase 2", transition), ...schedule("b", "Grade 10, phase 1", placement)]),
    page(9, "Grade 10 and upper secondary study", plan, [...schedule("a", "Grade 10, phase 2", transition), ...schedule("b", "Upper secondary", study), text("extra", "Other activities and dates"), review("family", "Have you reviewed your plan with a parent or guardian?")])),
];

const skills = [
  "German", "Other languages", "Mathematics", "Computing, technology and science", "Humanities and social sciences", "Music and art", "Sport",
  "Reliability and punctuality", "Planning and problem solving", "Creativity", "Using tools and equipment", "Working independently", "Organisation",
  "Teamwork", "Helping others", "Respect for others", "Responding to criticism and resolving conflict",
];
const scale = ["Strongly agree", "Agree", "Somewhat agree", "Disagree"];

export const potential = [
  unit("strengths", "From strengths to a profile", "Use observations and feedback to identify skills you can develop.",
    page(10, "Preparing for a potential analysis", [
      "Begin by rating your strengths and asking another person for an independent assessment. Compare your results before taking part in practical activities with a partner organisation.",
      "Keep the assessment results and notes from your guidance discussion. Use both sources to create your profile and decide what to learn next.",
    ]),
    page(11, "Connecting skills with occupations", [
      "Think about balancing, making something together, helping a classmate or playing an instrument. Each activity gives you evidence of a skill or interest.",
      "Someone who uses tools accurately might explore mechanical maintenance. A confident speaker might investigate law. Which careers would suit someone who enjoys helping people?",
      "During a potential analysis, observers use questionnaires, practical exercises and discussions to see how you solve problems and work with others. Ask for an example of a strength they noticed.",
    ])),
  unit("aytac", "Aytac compares two assessments", "See how feedback can change a student's understanding of her strengths.",
    page(14, "A second perspective", [
      "Aytac, a Grade 9 student, first wanted her closest friend Samira to rate her. Instead, Ali, a classmate who also volunteers with the Azerbaijan Red Crescent Society, assessed her work habits.",
      "They compared reliability, planning, creativity, practical skills, independence and organisation. Aytac realised that a close friend might have overlooked difficulties.",
      "During a group exercise, students designed packaging from coloured paper and presented it. An external observer noticed that Aytac explained her ideas clearly. She had never recognised presentation as a strength.",
    ]),
    page(15, "Aytac’s profile", [
      "Aytac chose up to three strengths in each category after a guidance discussion. Her academic strengths were Azerbaijani, other languages and mathematics. Her working methods included concentration, reliability and presenting ideas.",
      "She identified empathy, teamwork and resolving disagreements as social strengths. Outside school, she enjoyed swimming, diving, volunteering and spending time with friends.",
      "Her next goals included learning spreadsheet skills and web programming, researching driving requirements and working towards a lifesaving award.",
    ])),
  unit("compare", "My strengths and peer feedback", "Compare two independent ratings and discuss the evidence behind them.",
    page(12, "Two perspectives on my skills", [
      "Rate the statement “This is one of my strengths” for each area. Ask a partner to rate you independently on paper before you enter their responses. Do not share your account.",
    ], skills.flatMap((skill, i) => [select("self" + i, skill + " • My rating", scale), select("peer" + i, skill + " • Partner rating", scale)])),
    page(13, "Compare and reflect", ["Discuss your ratings together. For each area outside school, give three examples."], [
      text("same", "Where do your ratings agree?"), text("different", "Which ratings differ? Do they seem fair?"), text("resolve", "How will you discuss differences?"),
      text("places", "Three places I enjoy visiting"), text("do", "Three activities I enjoy"), text("tools", "Three things I like working with"),
      text("topics", "Three topics I know well"), text("wish", "My greatest wish for the future"), text("best", "When am I at my best? Which strength do I use?"),
    ])),
  unit("profile", "My strengths profile", "Bring your assessment results together and choose a learning goal.",
    page(16, "Evidence for my profile", ["Select up to three examples per area. Compare your choices with the earlier ratings and discuss them with your teacher. Keep any photograph and signed permission to share your profile offline."], [
      date("date", "Profile date"), text("academic", "Academic and technical strengths"), text("methods", "Working methods"), text("social", "Social strengths"),
      text("interests", "Interests outside school"), text("goals", "What do you want to learn next?"), text("evidence", "Which activities demonstrate these strengths? Suggest a related occupation."),
      text("compare", "What did the assessment confirm? What was new or surprising?"), text("observer", "What can an unfamiliar observer notice that a close friend might miss?"),
    ])),
];
