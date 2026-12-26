import { date, page, review, select, text, unit } from "./activities.js";

export const training = [
  unit("study", "Routes into higher education", "Compare entry routes and the demands of university study.",
    page(41, "Preparing for university", [
      "University entry may follow a school qualification or vocational training. Check which qualifications each institution accepts. Compare course content, assessment methods, entry requirements and application deadlines.",
      "Plan a university visit. Ask a current student how lectures, independent reading, laboratory work and group projects fit into a typical week. Note which skills you need to practise before applying.",
    ]),
    page(42, "Study, research and employment", [
      "At university, students evaluate existing evidence and contribute to research. Independent work, communication and time management help you turn information into a reasoned argument.",
      "Consider a vacancy for a geoinformatics specialist. The employer requests a relevant degree, remote sensing and environmental knowledge, database and web programming skills, and experience of public communication.",
      "The same vacancy calls for initiative, creativity, organisation, flexibility, teamwork, intercultural awareness and English. Other languages are an advantage. Which of these requirements could you demonstrate through a project?",
    ])),
  unit("job-fit", "Is this occupation a good fit?", "Compare a specific occupation with your working preferences.",
    page(38, "Rate the occupation", ["Consult employer websites, advisers, employees, family, students or trainees. List the sources you used and rate how well each aspect matches your goals."], [
      text("role", "Occupation"), text("sources", "Sources and what I learnt"),
      ...["Daily routine and working hours", "Main activities", "Tools and materials", "Working conditions", "Enjoyment", "Entry qualifications", "Earnings", "Career development"].map((label, i) =>
        select("fit" + i, label, ["Very good fit", "Good fit", "Limited fit", "Poor fit"])),
    ])),
  unit("study-skills", "Am I ready for university?", "Assess your readiness using evidence from school or a placement.",
    page(42, "Five questions about studying", ["Give a brief example for each response. Identify one skill to practise before applying."], [
      text("independent", "How well do you work independently?"), text("express", "How clearly do you communicate in writing and in discussion?"),
      text("time", "How do you meet deadlines under pressure?"), text("reason", "How do you defend a position using evidence?"), text("team", "How do you solve problems with others?"),
      text("profile", "Which requirements in the geoinformatics example could you meet? What would you develop next?"),
    ])),
];

export const documents = [
  unit("evidence", "Your internship certificate", "Check the evidence issued by your placement provider.",
    page(35, "What to check", [
      "An internship certificate is a factual record of your placement. Check your details, the company name and address, start and end dates, activities and any absences. Look for the place and date of issue and the responsible person’s signature.",
      "The certificate may also describe your new skills, the field and the tools you used. Ask the organisation to correct any errors. Keep the original in a protective sleeve and use copies for applications.",
      "Keep your personal details and signed documents offline. This certificate records workplace experience and is separate from programme completion.",
    ])),
  unit("applications", "Preparing an application", "Plan your application and learn from Nicat’s example.",
    page(44, "From career exploration to an application", [
      "Review your profile and the skills you have developed through placements. Choose an opportunity, read the requirements and link each one to a specific example from your experience.",
      "Ask family or friends to help you practise. Teachers can review a letter or rehearse an interview. Employer representatives, social workers and careers advisers can help with practical questions or finding vacancies.",
    ]),
    page(45, "Nicat prepares for an interview", [
      "Nicat records opportunities from several sources and asks a careers adviser about unfamiliar requirements. He drafts, checks and submits each application with the requested documents.",
      "When invited, he confirms the appointment, reviews the role and prepares examples of his strengths. He chooses suitable clothing and allows extra travel time.",
      "While waiting for a response, he keeps an alternative option open. Which part of his preparation would help you most?",
    ]),
    page(47, "Your application documents", [
      "Address the cover letter to the appropriate person. Include current contact details, the role, your qualifications and relevant placements. Explain why you chose this organisation. List attachments and close the letter appropriately.",
      "Your CV should cover education and dates, qualifications, work experience, languages, technical skills and relevant interests. Follow the recipient’s requirements for signatures, photographs and cover pages.",
      "Check spelling and file names. Send copies of certificates, transcripts and references in the requested format. Keep original documents secure.",
    ])),
  unit("opportunities", "Training and study opportunities", "Compare potential employers and institutions before applying.",
    page(46, "Research log", ["Use vacancy databases, careers centres and advertisements. Record the opportunity, institution, contact department, source and deadline. Use one line per opportunity in each field. Keep personal contact details offline."], [
      text("titles", "Job titles or degree programmes"), text("providers", "Employers or universities"), text("contacts", "Contact departments"), text("sources", "Where you found the opportunities"), text("due", "Application deadlines"),
    ])),
  unit("check-application", "Application checklist", "Check your letter, CV and supporting evidence before submission.",
    page(47, "Final checks", ["Review your own files offline. Mark each item after checking it. Record anything you still need to revise."], [
      review("recipient", "Correct recipient, addresses and contact details"), review("education", "School qualifications and relevant experience"),
      review("motivation", "Reasons for choosing the role and organisation"), review("letter", "Salutation, closing, attachments and signature where required"),
      review("cv", "CV with schools, dates and qualifications"), review("skills", "Relevant skills, placement dates and interests"),
      review("proof", "Copies of certificates, transcripts and references"), review("format", "Cover page, file format and submission instructions checked"),
      text("next", "Final revisions or confirmation that the application is ready"),
    ])),
  unit("tracking", "Application tracker", "Keep a record of submissions and responses.",
    page(49, "My applications", ["Add a line for each application in the same order. Enter “pending” while you wait for feedback."], [
      text("roles", "Occupation or study programme"), text("provider", "Employer or institution"), text("sent", "Submission dates"), text("deadline", "Closing dates"), text("reply", "Feedback dates and outcomes"),
    ])),
];

export const conclusion = [
  unit("transition", "From school to work or study", "Prepare for selection and decide how to respond to each outcome.",
    page(43, "Planning your transition", [
      "In your final school year, compare suitable apprenticeships and university places. Choose where to apply, prepare the required documents and allow time for interviews or entrance examinations.",
      "Keep a record of submissions and responses. Discuss your preferred option and an alternative with an adviser before making a final decision.",
    ]),
    page(48, "After submission", [
      "A reply may take days or weeks. Check the closing date and any stated response period. If necessary, ask the organisation to confirm receipt. Reply promptly to invitations or request another appointment if you cannot attend.",
      "For an interview, prepare examples of strengths and areas for improvement. Explain your motivation and prepare questions about the position.",
      "Aptitude tests may assess reasoning and concentration. Practise sample questions and decide how to handle difficult tasks. At an assessment centre you may work individually, in pairs or in a group discussion.",
    ])),
  unit("advisory", "Transition planning meeting", "Review your applications with an adviser and agree on next steps.",
    page(50, "My transition plan", ["Bring your records and discuss the evidence for each answer. Agree on two actions and dates. Share the outcome with your teacher and family."], [
      select("route", "My intended route", ["Vocational training", "University study", "Another route", "Undecided"]),
      review("fields", "I know which fields match my profile."), review("career", "I have chosen occupations to pursue."), review("research", "I have researched suitable placements."),
      review("places", "I have identified suitable openings."), review("applied", "I have applied."), review("response", "I have received a reply."),
      review("interview", "I have attended an interview."), review("offer", "I have received an offer."), review("backup", "I have identified alternative routes."),
      text("comments", "Evidence and advice"), text("first", "First action"), date("first-date", "First action deadline"), text("second", "Second action"), date("second-date", "Second action deadline"),
    ])),
  unit("reflection", "My final reflection", "Evaluate how career guidance has influenced your plans.",
    page(51, "Looking back", ["Use examples from your activities. Share your reflections in a discussion, a short presentation or an article for the school newspaper."], [
      review("strength", "Did the programme help you identify and develop strengths?"), text("why-strength", "Explain how your strengths developed."),
      review("goals", "Did the programme help you set goals?"), text("why-goals", "Explain how your goals changed."),
      review("path", "Did the programme help you choose training, study or an alternative?"), text("why-path", "What influenced your decision?"),
      text("useful", "What was particularly helpful?"), text("improve", "What would you improve for future students?"),
    ])),
];
