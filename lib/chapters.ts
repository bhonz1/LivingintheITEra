import { weeklySchedule, type CourseScheduleCategory } from "./course-outline-data";

export type LessonBlock =
  | { type: "heading"; text: string }
  | { type: "text"; text: string; lead?: string }
  | { type: "prompt"; text: string }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "list"; ordered?: boolean; items: string[] };

export interface Lesson {
  title: string;
  blocks: LessonBlock[];
}

export interface ChapterContent {
  id: number;
  title: string;
  week: string;
  category: CourseScheduleCategory;
  summary: string;
  duration: string;
  topics: string[];
  lessons: string[];
  lessonDetails: Lesson[];
  objectives: string[];
  iloIntro: string;
  essentialQuestion?: string;
  essayQuestion?: string;
  essayInstruction?: string;
}

const summaries: Record<number, string> = {
  1: "What information technology is, how raw data becomes useful information, and where IT shows up in everyday life.",
  2: "The hardware, processors, memory, storage, operating systems, and applications that make computers work.",
  3: "File formats, folders, naming conventions, and local vs. cloud storage — plus how to back up your work.",
  4: "Copyright, attribution, and fair use under RA 8293, and lawful personal-data handling under RA 10173.",
  5: "Search strategies, lateral reading, and source evaluation for spotting misinformation online.",
  6: "Social engineering, strong passwords, multifactor authentication, updates, and privacy settings.",
  7: "Netiquette, consent, copyright, open licenses, and accessible digital communication.",
  8: "How IoT, automation, and digital platforms reshape daily routines, culture, and social behavior.",
  9: "Cloud services, connected devices, and generative AI — their uses, risks, and how to evaluate them.",
  10: "AI-generated misinformation, privacy risks, and the digital divide — ending with an evidence-based needs statement.",
  11: "Mechanics, eligibility, entry requirements, judging criteria, and team roles for the six contests.",
  12: "Practice rounds for Spot the Scam, the GE-IT Quiz Bee, and Digital for Good poster making.",
  13: "Entry specifications and judging for the vlog, photojournalism, and video spoof contests.",
  14: "Event sequence, staff assignments, deadlines, and a full dry run of the Week 17 program.",
  15: "The one-day program where you administer contests and seminar-workshops for non-IT students.",
};

const chapter1Lessons: Lesson[] = [
  {
    title: "Data and Information",
    blocks: [
      {
        type: "text",
        lead: "Data",
        text: "are raw facts or observations that can be recorded. Examples include a student number, a selected program, and the date an enrollment form was submitted.",
      },
      {
        type: "text",
        lead: "Information",
        text: 'is data organized, processed, or interpreted to answer a question. When an enrollment portal displays "Application received on August 10," it uses the recorded submission and its date to answer the student\'s question, "Did the university receive my application?"',
      },
      {
        type: "text",
        lead: "Information technology (IT)",
        text: "is the use of digital devices, software, and networks to collect, process, store, and share data. An online enrollment portal is an example of IT. It uses a web form to collect data, software to check the entries, and a database to keep the submission record.",
      },
      {
        type: "image",
        src: "/lessons/week-1/data-vs-information.svg",
        alt: "Diagram showing raw data — student number, program, submission date — being organized and processed into information that answers the question 'Did the university receive my application?'",
        caption: "Data becomes information once it is organized to answer a question.",
      },
      {
        type: "prompt",
        text: "Quick check. Identify two pieces of data entered in an enrollment form. What useful information could the portal give the student after submission?",
      },
    ],
  },
  {
    title: "The Information-Processing Cycle",
    blocks: [
      {
        type: "text",
        text: "The information-processing cycle describes how a digital system receives data, works with it, saves records, and presents results.",
      },
      {
        type: "image",
        src: "/lessons/week-1/processing-cycle.svg",
        alt: "Diagram of the information-processing cycle: Input captures data, Processing checks and calculates, Storage saves and reads records, and Output shows the result — with storage also feeding records back into processing.",
        caption: "The four components of the information-processing cycle, traced through an enrollment submission.",
      },
      {
        type: "heading",
        text: "Guided Discussion — What Happens When You Click Submit?",
      },
      {
        type: "text",
        text: "Imagine that a student enters a student number, selects a program, and clicks Submit on an online enrollment form. Follow the submission through the system.",
      },
      {
        type: "table",
        head: ["Component", "What it does", "Online enrollment example"],
        rows: [
          ["Input", "Captures data entered by a user or received from another source.", "The portal receives the student number and selected program."],
          ["Processing", "Checks, compares, organizes, or calculates using the data.", "The portal checks whether required fields are complete and whether the student number matches a record."],
          ["Storage", "Saves data or results and makes stored records available for later use.", "The portal retrieves the student record and saves the submission with a reference number."],
          ["Output", "Presents the result to the user.", "The portal displays a confirmation and reference number. If a required field is blank, it displays a message asking the student to complete it."],
        ],
      },
      {
        type: "text",
        text: "Storage can support processing at different points. In this example, the portal reads an existing student record during validation and saves a new submission before displaying the confirmation.",
      },
      {
        type: "prompt",
        text: "Pause and think. If the student leaves the program field blank, what does the system check, and what output should the student see?",
      },
    ],
  },
  {
    title: "IT in Everyday Life",
    blocks: [
      {
        type: "text",
        text: "Digital services use the same components to support different tasks. A payment app confirms a transaction, a learning platform shows whether an assignment was submitted, and a point-of-sale system calculates the amount due.",
      },
      {
        type: "image",
        src: "/lessons/week-1/everyday-it.svg",
        alt: "Three digital services that follow the same information-processing cycle: an assignment upload showing submission status, an e-wallet showing a confirmed payment, and a point-of-sale system showing a total and receipt.",
        caption: "Assignment uploads, e-wallets, and point-of-sale systems all follow the same cycle.",
      },
      {
        type: "table",
        head: ["Digital service", "Input", "Processing", "Storage", "Output"],
        rows: [
          ["Assignment submission in Microsoft Teams", "Assignment file and submission details", "Associates the file with the student and the correct assignment", "Keeps the submitted file and submission time", "Displays the submission status"],
          ["E-wallet payment", "Recipient details and payment amount", "Checks the transaction details and available balance", "Records the transaction and its status", "Displays a payment confirmation or failure message"],
          ["Point-of-sale system", "Scanned product codes and quantities", "Looks up prices and calculates the total", "Saves the items sold and the transaction total", "Displays the amount due and generates a receipt"],
        ],
      },
      {
        type: "prompt",
        text: "Quick check. Choose one digital service you use. What data do you provide, and what information do you receive in return?",
      },
    ],
  },
  {
    title: "Activity 1 — Map the Flow of Data in a Digital Service",
    blocks: [
      {
        type: "heading",
        text: "Performance Task — Pair work",
      },
      {
        type: "text",
        text: "With a partner, choose a familiar digital service such as an ATM withdrawal, an e-wallet payment, or an online assignment submission. Focus on one transaction, such as paying for an item or uploading an assignment.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Name the service and describe the transaction in one sentence.",
          "Draw a diagram with four labeled components: Input, Processing, Storage, and Output.",
          "In each component, show what happens in your chosen transaction. Specify what data the service receives, what it does with the data, what record it reads or saves, and what result the user sees.",
          "Connect the components with arrows to show how the data moves. Place Storage where the system reads or saves a record during the transaction.",
          "Explain to your partner how the output helps the user complete a task or make a decision.",
        ],
      },
      {
        type: "image",
        src: "/lessons/week-1/processing-cycle.svg",
        alt: "Example diagram of the four labeled components — Input, Processing, Storage, Output — connected in sequence, with Storage also feeding records back into Processing.",
        caption: "Your diagram should show these four labeled components connected by arrows, applied to your chosen transaction.",
      },
      {
        type: "heading",
        text: "Assessment",
      },
      {
        type: "table",
        head: ["Assessment", "What to submit", "What will be checked"],
        rows: [
          ["1. Individual exit ticket (Marked Chapter as Complete to answer)", "In two to three sentences, explain the difference between data and information. Give one example of each from the same digital service.", "The explanation distinguishes raw facts from useful information, and the examples show how they are related."],
          ["2. Pair diagram (Submit your answer in MSTeams)", "Submit one labeled diagram from Activity 1 showing Input, Processing, Storage, and Output.", "All four components are accurately labeled, the examples match the chosen transaction, and the arrows show a logical flow."],
        ],
      },
    ],
  },
];

const lessonOverrides: Record<
  number,
  {
    lessons: string[];
    lessonDetails: Lesson[];
    essentialQuestion?: string;
    essayQuestion?: string;
    essayInstruction?: string;
  }
> = {
  1: {
    lessons: chapter1Lessons.map((lesson) => lesson.title),
    lessonDetails: chapter1Lessons,
    essayQuestion:
      "Explain the difference between data and information. Give one example of each from the same digital service.",
    essayInstruction:
      "Answer the Question briefly but substantial. Answer in 2-3 sentences only. We encourage you to not use Gen-AI to answer the Question.",
  },
};

export const chapters: ChapterContent[] = weeklySchedule
  .filter((entry) => entry.subject.startsWith("Chapter"))
  .map((entry) => {
    const match = entry.subject.match(/^Chapter (\d+) — (.+)$/);
    const id = match ? Number(match[1]) : 0;
    const override = lessonOverrides[id];
    return {
      id,
      title: match?.[2] ?? entry.subject,
      week: entry.week,
      category: entry.category,
      summary: summaries[id] ?? "",
      duration: entry.week === "Week 12–13" ? "6 hours of lecture" : "3 hours of lecture",
      topics: entry.topics,
      lessons: override?.lessons ?? entry.topics,
      lessonDetails: override?.lessonDetails ?? [],
      objectives: entry.outcomes,
      iloIntro: entry.iloIntro,
      essentialQuestion: override?.essentialQuestion,
      essayQuestion: override?.essayQuestion,
      essayInstruction: override?.essayInstruction,
    };
  })
  .filter((chapter) => chapter.id > 0);

export const getChapterContent = (id: number) => chapters.find((c) => c.id === id);
