export type CourseScheduleCategory = "core" | "culminating" | "exam";

export interface ScheduleEntry {
  week: string;
  subject: string;
  topics: string[];
  iloIntro: string;
  outcomes: string[];
  category: CourseScheduleCategory;
}

export const weeklySchedule: ScheduleEntry[] = [
  {
    week: "Week 1",
    subject: "Orientation",
    topics: [
      "V, M, DGs, CVs, ILOs, and QP of the University",
      "Overview of the Course",
      "Classroom Policies",
      "Grading System",
    ],
    iloIntro: "At the end of the discussion, the students should be able to:",
    outcomes: [
      "Explain the concepts related to the V, M, DGs, CVs, ILOs, and QP of the university, and to the course (subject), classroom policies, and the grading system.",
    ],
    category: "core",
  },
  {
    week: "Week 1",
    subject: "Chapter 1 — Introduction to IT",
    topics: ["Data and information", "The information-processing cycle", "IT in everyday life"],
    iloIntro: "At the end of the discussion, students should be able to:",
    outcomes: [
      "Define information technology, data, and information.",
      "Explain how digital systems turn raw data into useful information.",
      "Map the flow of data through a familiar digital service.",
    ],
    category: "core",
  },
  {
    week: "Week 2",
    subject: "Chapter 2 — Computer Systems",
    topics: [
      "Input and output devices",
      "Processors",
      "Memory",
      "Storage",
      "Operating systems",
      "Applications",
    ],
    iloIntro: "At the end of the discussion, students should be able to:",
    outcomes: [
      "Identify hardware components and types of software.",
      "Explain how hardware, operating systems, and applications work together.",
      "Match a device and software setup to a user's needs.",
    ],
    category: "core",
  },
  {
    week: "Week 3",
    subject: "Chapter 3 — Data and File Management",
    topics: [
      "File formats",
      "Folders",
      "Naming conventions",
      "Local and cloud storage",
      "Backups",
    ],
    iloIntro: "At the end of the discussion, students should be able to:",
    outcomes: [
      "Identify common file types and storage options.",
      "Explain how file format and storage choices affect access and sharing.",
      "Organize, export, and back up files for a given task.",
    ],
    category: "core",
  },
  {
    week: "Week 4",
    subject: "Chapter 4 — Intellectual Property and Data Privacy Act",
    topics: [
      "Review the Intellectual Property Code of the Philippines (RA 8293, as amended), focusing on copyright, attribution, permission, and fair use",
      "Review the Data Privacy Act of 2012 (RA 10173), focusing on personal data, lawful processing, and safeguards",
    ],
    iloIntro: "At the end of the discussion, students should be able to:",
    outcomes: [
      "Identify key concepts in the Philippine Intellectual Property Code and the Data Privacy Act of 2012.",
      "Explain how copyright rules apply to the reuse of digital materials and how privacy principles apply to the handling of personal data.",
      "Analyze one case on each law and justify a recommended action using the relevant provisions or principles.",
    ],
    category: "core",
  },
  {
    week: "Week 5",
    subject: "Chapter 5 — Information and Media Literacy",
    topics: [
      "Search strategies",
      "Lateral reading",
      "Misinformation",
      "Source evaluation",
      "Attribution",
    ],
    iloIntro: "At the end of the discussion, students should be able to:",
    outcomes: [
      "Identify indicators of source credibility and misleading content.",
      "Explain how evidence, context, and author intent affect credibility.",
      "Verify a claim using independent sources.",
    ],
    category: "core",
  },
  {
    week: "Week 6",
    subject: "Chapter 6 — Cybersecurity and Privacy",
    topics: [
      "Social engineering",
      "Passwords",
      "Multifactor authentication",
      "Updates",
      "Privacy settings",
      "Safe data handling",
    ],
    iloIntro: "At the end of the discussion, students should be able to:",
    outcomes: [
      "Recognize phishing, malware, and common account risks.",
      "Explain how layered security and limited data collection reduce exposure.",
      "Identify suspicious messages and select suitable safeguards.",
    ],
    category: "core",
  },
  {
    week: "Week 7",
    subject: "Chapter 7 — Digital Citizenship and Ethics",
    topics: ["Netiquette", "Consent", "Copyright", "Open licenses", "Accessibility"],
    iloIntro: "At the end of the discussion, students should be able to:",
    outcomes: [
      "Define digital citizenship, digital footprint, copyright, and open licensing.",
      "Explain how online choices affect rights, reputation, and inclusion.",
      "Create an accessible, properly attributed digital message.",
    ],
    category: "core",
  },
  {
    week: "Week 8",
    subject: "Chapter 8 — IT, Culture, and the Society",
    topics: [
      "The Impact of IT on Society",
      "Internet of Things (IoT)",
      "Automation",
      "The Influence of IT on Culture and Social Behavior",
    ],
    iloIntro: "At the end of the discussion, students should be able to:",
    outcomes: [
      "Define the Internet of Things (IoT) and automation, and identify examples of each in everyday life.",
      "Explain how connected devices, automated processes, and digital platforms affect daily routines, cultural practices, and social behavior.",
      "Analyze a scenario involving IT use in a school or community, identify who benefits and who may face barriers, and propose a responsible response.",
    ],
    category: "core",
  },
  {
    week: "Week 9",
    subject: "Midterm Examination",
    topics: [],
    iloIntro: "",
    outcomes: [],
    category: "exam",
  },
  {
    week: "Week 10",
    subject: "Chapter 9 — Emerging Technologies",
    topics: [
      "Cloud services",
      "Connected devices",
      "Generative AI",
      "Output verification",
      "Privacy",
    ],
    iloIntro: "At the end of the activity, students should be able to:",
    outcomes: [
      "Describe basic uses of cloud computing, the Internet of Things, and generative AI.",
      "Explain how emerging tools depend on data and can introduce errors or risks.",
      "Evaluate an emerging technology for a defined use case.",
    ],
    category: "core",
  },
  {
    week: "Week 11",
    subject: "Chapter 10 — IT Trends, Issues, and Challenges",
    topics: [
      "IT trends in education and everyday services",
      "AI-generated misinformation and reliability",
      "Cybersecurity and data privacy risks",
      "The digital divide, accessibility, and digital skills",
    ],
    iloIntro: "At the end of the activity, students should be able to:",
    outcomes: [
      "Identify selected IT trends and the issues they raise, such as AI-generated misinformation, data privacy risks, and unequal digital access.",
      "Explain how connectivity, cost, digital skills, and accessibility affect who benefits from a technology.",
      "Analyze a campus or community case and write an evidence-based needs statement for a digital skills contest or seminar-workshop.",
    ],
    category: "core",
  },
  {
    week: "Week 12–13",
    subject: "Chapter 11 — Contest Preparation",
    topics: [
      "Contest mechanics",
      "Eligibility",
      "Entry requirements",
      "Judging criteria",
      "Materials",
      "Team roles",
      "Submission deadlines",
    ],
    iloIntro: "At the end of the activity, students should be able to:",
    outcomes: [
      "Identify the objectives, rules, judging criteria, and resource needs of the six contests.",
      "Explain how contest instructions, time limits, and equipment requirements affect participation by non-IT students.",
      "Prepare a contest plan with clear instructions, assigned roles, and scoring procedures.",
    ],
    category: "culminating",
  },
  {
    week: "Week 14",
    subject: "Chapter 12 — Contest Practice I",
    topics: [
      "Spot the Scam",
      "GE-IT Quiz Bee",
      "Digital for Good — Digital Poster Making",
      "Practice covers question delivery, timekeeping, answer validation, and rubric scoring",
    ],
    iloIntro: "At the end of the activity, students should be able to:",
    outcomes: [
      "Identify the instructions, answer keys, and judging criteria needed for the assigned contests.",
      "Explain how consistent timing and scoring support fair competition.",
      "Run practice rounds and use sample responses to check the scoring procedures.",
    ],
    category: "culminating",
  },
  {
    week: "Week 15",
    subject: "Chapter 13 — Contest Practice II",
    topics: [
      "A Day in My Life Vlog",
      "Campus Life Through a Lens — Photojournalism",
      "Video Spoof (Commercial) — Video Making Contest",
      "Practice covers file submission, caption accuracy, playback, and rubric scoring",
    ],
    iloIntro: "At the end of the activity, students should be able to:",
    outcomes: [
      "Identify the entry specifications and judging criteria for photo and video contests.",
      "Explain how captions, consent, attribution, and technical quality affect contest entries.",
      "Test entry submission, screening, and judging procedures using sample files.",
    ],
    category: "culminating",
  },
  {
    week: "Week 16",
    subject: "Chapter 14 — Culminating Activity Rehearsal",
    topics: [
      "Opening orientation",
      "Seminar-workshop transitions",
      "Contest rounds",
      "Entry intake",
      "Video screening",
      "Judging, score tabulation, and awards",
    ],
    iloIntro: "At the end of the activity, students should be able to:",
    outcomes: [
      "Identify the event sequence, staff assignments, deadlines, and backup procedures.",
      "Explain how handoffs between facilitators, judges, and technical staff keep the program on schedule.",
      "Rehearse the Week 17 program and resolve issues found during the dry run.",
    ],
    category: "culminating",
  },
  {
    week: "Week 17",
    subject: "Chapter 15 — GE-IT Digital Skills Challenge",
    topics: [
      "One-day program for non-IT students covering cybersecurity awareness, general IT knowledge, digital poster design, photojournalism, vlogging, and commercial spoof production",
      "Subtopics include event facilitation, contest judging, participant support, and program evaluation",
    ],
    iloIntro: "At the end of the activity, students should be able to:",
    outcomes: [
      "Identify the rules, judging criteria, and digital skills covered by the program.",
      "Explain how the contests and seminar-workshops help non-IT students practice safe technology use, digital communication, and responsible content creation.",
      "Administer the one-day program for non-IT students, facilitate its contests and workshops, and evaluate the results using participant outputs, scores, and feedback.",
    ],
    category: "culminating",
  },
  {
    week: "Week 18",
    subject: "Final Examination",
    topics: [],
    iloIntro: "",
    outcomes: [],
    category: "exam",
  },
];

