// Each companion represents a skill a student can practise, never a career track.
export const companions = [
  [
    "Koala",
    "Self-awareness",
    "Notice what gives you energy and what matters to you.",
    "List three activities that energise you and two skills you would like to develop.",
  ],
  [
    "Kangaroo",
    "Setting goals",
    "Turn a big goal into small steps you can track.",
    "Choose a field and plan three steps to explore it this month.",
  ],
  [
    "Rabbit",
    "Love of learning",
    "Ask questions and find new ways to learn.",
    "Pick a job you have never explored. Write three questions about it.",
  ],
  [
    "Deer",
    "Thoughtful choices",
    "Look closely at your options before deciding.",
    "Compare two jobs. Name a benefit, a challenge and a question for each.",
  ],
  [
    "Panda",
    "Balance and wellbeing",
    "Make space for rest, relationships and your values.",
    "Name three things you need to feel comfortable at work. Why does each matter?",
  ],
  [
    "Fox",
    "Creative thinking",
    "Look at everyday problems from unexpected angles.",
    "Choose a problem at school and sketch three different ways to solve it.",
  ],
  [
    "Lion",
    "Leadership",
    "Bring people together around a shared goal.",
    "Imagine leading a school project. How would you give everyone a part to play?",
  ],
  [
    "Owl",
    "Critical thinking",
    "Check the evidence behind an idea.",
    "Find two reliable sources about a job. Where do they agree or differ?",
  ],
  [
    "Raccoon",
    "Problem solving",
    "Break a problem into parts and test possible solutions.",
    "Pick a daily problem. Find its cause, two possible fixes and a way to measure success.",
  ],
  [
    "Penguin",
    "Teamwork",
    "Listen to different views and share responsibilities.",
    "Plan a project for four people and suggest a different role for each person.",
  ],
  [
    "Beaver",
    "Practical skills",
    "Build a model, test it and improve it.",
    "Sketch something that could make school life easier and explain how it works.",
  ],
  [
    "Cat",
    "Independent initiative",
    "Start a project of your own and ask for help when needed.",
    "Choose a small project you could start on your own this week.",
  ],
  [
    "Dog",
    "Reliability",
    "Keep commitments and speak up when plans change.",
    "What would you do if you could not finish your part of a team project on time?",
  ],
  [
    "Elephant",
    "Empathy",
    "Understand what others need and how your work can help.",
    "Identify a need in your community. Which jobs could help meet it?",
  ],
  [
    "Hedgehog",
    "Attention and boundaries",
    "Notice details, check risks and protect your boundaries.",
    "List three safety checks you would make before joining a course or placement.",
  ],
  [
    "Giraffe",
    "Long-term thinking",
    "Consider how your choices today might shape your future.",
    "How might a job change in five years? Name a skill that could help you prepare.",
  ],
  [
    "Zebra",
    "Individuality and inclusion",
    "Respect different paths and question stereotypes.",
    "Describe a stereotype about a job and explain why it is misleading.",
  ],
  [
    "Hippo",
    "Resilience",
    "Learn from setbacks and try a different approach.",
    "Think of an obstacle to a goal. Write down two other ways forward.",
  ],
  [
    "Frog",
    "Adaptability",
    "Adjust your plans as you discover new interests.",
    "What would you like to learn now that you once found uninteresting? What changed?",
  ],
  [
    "Monkey",
    "Discovery through experience",
    "Try small experiments and learn from feedback.",
    "Plan a safe one-day activity to try part of a job that interests you.",
  ],
].map(([name, skill, tip, challenge], index) => ({
  id: name.toLowerCase(),
  name,
  skill,
  tip,
  challenge,
  index,
}));

export const findCompanion = (id) => companions.find((item) => item.id === id);

export const topics = [
  [
    "Interests",
    [
      "What activity makes you lose track of time?",
      "What do you like to learn about outside school?",
      "Which part of a school day gives you the most energy?",
      "What would you spend a free afternoon doing?",
      "If you started a club, what would it be about?",
      "What do friends often ask you to help with?",
      "What is something you could talk about for hours?",
      "Which school project would you happily do again?",
      "What is the last thing you learned just for fun?",
      "What is one activity you would like to teach a friend?",
    ],
  ],
  [
    "Creativity",
    [
      "What would you invent to make school easier?",
      "How would you turn an empty room into a place to learn?",
      "How would you explain a difficult idea without using words?",
      "What would you make from a box of spare parts?",
      "If you could redesign a school rule, what would you change?",
      "Where do you look for ideas when you feel stuck?",
      "What would you add to your favourite game?",
      "What would you create for a school exhibition?",
      "How would you make an ordinary lesson more interesting?",
      "What would you design for someone new to your school?",
    ],
  ],
  [
    "Problem solving",
    [
      "What do you do first when a plan goes wrong?",
      "How do you decide which of two answers to trust?",
      "When a project seems too big, how do you begin?",
      "What helped you get past a recent challenge?",
      "How would you check whether a new idea works?",
      "If a model you built kept falling over, what would you try?",
      "How do you choose between two good options?",
      "What do you do when instructions are unclear?",
      "What would you try if your usual study method stopped working?",
      "How would you handle two deadlines on the same day?",
    ],
  ],
  [
    "Teamwork",
    [
      "What part of a group project do you enjoy most?",
      "How would you help a teammate who feels left out?",
      "When your team disagrees, what do you usually do?",
      "How would you divide the work for a class event?",
      "What makes someone a good teammate in your eyes?",
      "How would you welcome a new member to a club?",
      "What do you like to bring to a team?",
      "How do you help a friend understand something new?",
      "Your group is running out of time. What would you suggest?",
      "What made a team you enjoyed working with special?",
    ],
  ],
  [
    "Future goals",
    [
      "What is one skill you would like to build this year?",
      "If you could try a job for a day, what would you explore?",
      "What would you like to change in your community?",
      "What is one goal you would like help with?",
      "What do you hope to learn from your first work experience?",
      "What would make a future job feel meaningful to you?",
      "What kind of place would you enjoy working in?",
      "What do you hope to be able to do in five years?",
      "What would you ask someone in a field you like?",
      "What is one thing you hope to try before leaving school?",
    ],
  ],
];

export const drawQuestions = () =>
  topics.map(([, bank]) => Math.floor(Math.random() * bank.length));
export const answerLimit = 500;
