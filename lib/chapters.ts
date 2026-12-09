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

const chapter2Lessons: Lesson[] = [
  {
    title: "Input and Output Devices",
    blocks: [
      {
        type: "text",
        text: "Businesses use computer systems to record sales, prepare financial reports, manage employee records, and communicate with customers. Understanding a computer's components helps business students choose equipment and software suited to these tasks.",
      },
      {
        type: "prompt",
        text: "Think about it. What features would matter when choosing a computer for preparing payroll, designing advertisements, or recording daily sales?",
      },
      {
        type: "text",
        lead: "A computer system",
        text: "combines hardware and software to carry out tasks. Hardware refers to physical components, while software refers to programs and instructions that tell the hardware what to do.",
      },
      {
        type: "text",
        lead: "Input devices",
        text: "enter data and instructions into a computer. Output devices present the results of processing.",
      },
      {
        type: "table",
        head: ["Device", "Classification", "Connection to BSBA courses"],
        rows: [
          ["Keyboard", "Input", "Encode transaction details in accounting exercises."],
          ["Mouse or touchpad", "Input", "Navigate spreadsheets and business presentations."],
          ["Barcode scanner", "Input", "Record products sold or received in Operations Management."],
          ["Microphone", "Input", "Record narration for marketing presentations."],
          ["Monitor", "Output", "Display financial reports, inventory records, and advertisements."],
          ["Printer", "Output", "Produce receipts, invoices, and business documents."],
          ["Speakers", "Output", "Play audio during presentations and online meetings."],
          ["Touchscreen", "Input and output", "Display product choices and accept selections in a sales system."],
        ],
      },
      {
        type: "prompt",
        text: "Discussion question. How does a barcode scanner help a store record sales more efficiently, and what errors could still occur?",
      },
    ],
  },
  {
    title: "Processors",
    blocks: [
      {
        type: "text",
        lead: "The central processing unit (CPU)",
        text: "executes program instructions. It performs calculations and coordinates many operations within the computer.",
      },
      {
        type: "text",
        text: "When a student calculates totals in a spreadsheet, the processor executes the instructions needed to produce the results.",
      },
      {
        type: "text",
        text: "Processor performance depends on factors such as its design, number of cores, clock speed, and cooling. A clock-speed figure alone gives an incomplete basis for comparing different processors.",
      },
      {
        type: "table",
        head: ["BSBA course", "Example involving the processor"],
        rows: [
          ["Financial Management", "Calculate projections and compare financial scenarios."],
          ["Business Statistics", "Process data and calculate statistical results."],
          ["Marketing Management", "Edit promotional images or export videos."],
          ["Operations Management", "Calculate inventory requirements and summarize transactions."],
        ],
      },
      {
        type: "prompt",
        text: "Discussion point. Writing a short business letter generally requires less processing work than editing a video or calculating a large spreadsheet.",
      },
    ],
  },
  {
    title: "Memory",
    blocks: [
      {
        type: "text",
        lead: "Random-access memory (RAM)",
        text: "temporarily holds programs and data that are currently in use. Its contents are normally lost when the computer shuts down.",
      },
      {
        type: "text",
        text: "A student working with a spreadsheet, a presentation, and several browser tabs needs enough RAM to keep those tasks active. When memory becomes insufficient, the system may move some data to storage, which can slow switching between tasks.",
      },
      {
        type: "text",
        lead: "BSBA connection.",
        text: "Students preparing a business plan may use financial spreadsheets, research pages, and presentation software at the same time.",
      },
      {
        type: "prompt",
        text: "Discussion question. Why might a computer become slower as more applications and browser tabs are opened?",
      },
    ],
  },
  {
    title: "Storage",
    blocks: [
      {
        type: "text",
        lead: "Storage",
        text: "keeps files, applications, and the operating system for later use, including after the computer shuts down.",
      },
      {
        type: "table",
        head: ["Storage option", "Characteristics", "Business use"],
        rows: [
          ["Solid-state drive (SSD)", "Provides fast access and has no moving mechanical parts.", "Open applications and retrieve business files."],
          ["Hard disk drive (HDD)", "Uses moving mechanical parts and often offers substantial capacity at a lower cost per unit of storage.", "Keep large collections of records or media files."],
          ["USB flash drive", "Portable and easy to connect to compatible devices.", "Transfer presentations and documents."],
          ["Cloud storage", "Keeps files on remote systems accessed through a network.", "Share files and access documents from different locations."],
        ],
      },
      {
        type: "text",
        text: "Cloud storage may provide synchronization and offline features depending on the service and settings. Files needed for a presentation should be checked for availability before class.",
      },
      {
        type: "heading",
        text: "Memory and Storage Compared",
      },
      {
        type: "table",
        head: ["Basis", "RAM", "Storage"],
        rows: [
          ["Main purpose", "Hold programs and data currently in use", "Keep files and programs for later use"],
          ["After shutdown", "Contents are normally lost", "Saved contents remain"],
          ["Example", "An open spreadsheet's working data", "The saved spreadsheet file"],
        ],
      },
      {
        type: "text",
        lead: "BSBA connection.",
        text: "Financial records, employee files, and marketing materials need organized storage and suitable backups.",
      },
    ],
  },
  {
    title: "Operating Systems and Applications",
    blocks: [
      {
        type: "heading",
        text: "Operating Systems",
      },
      {
        type: "text",
        lead: "An operating system (OS)",
        text: "manages hardware resources and provides services that applications use. Examples include Windows, macOS, Linux, Android, and iOS.",
      },
      {
        type: "text",
        text: "The operating system:",
      },
      {
        type: "list",
        items: [
          "Allocates processor time and memory.",
          "Organizes files and folders.",
          "Manages connected devices through device drivers.",
          "Provides user accounts, permissions, and other security features.",
          "Enables applications to access hardware and system services.",
        ],
      },
      {
        type: "text",
        lead: "BSBA connection.",
        text: "A business must check that its accounting, payroll, or sales applications work with the chosen operating system.",
      },
      {
        type: "prompt",
        text: "Discussion question. What problems could arise if a business buys a device before checking whether its required application supports that device's operating system?",
      },
      {
        type: "heading",
        text: "Applications",
      },
      {
        type: "text",
        lead: "Application software",
        text: "helps users perform particular tasks.",
      },
      {
        type: "table",
        head: ["Application type", "Examples of tasks", "Related BSBA course"],
        rows: [
          ["Word processing", "Prepare letters, proposals, and reports", "Business Communication"],
          ["Spreadsheets", "Calculate budgets and analyze numerical data", "Financial Management and Business Statistics"],
          ["Presentation software", "Present business plans and research findings", "Entrepreneurship and Marketing Management"],
          ["Accounting software", "Record transactions and produce accounting reports", "Accounting"],
          ["Human resource software", "Organize employee records, attendance, and payroll information", "Human Resource Management"],
          ["Design and video-editing software", "Produce advertisements and promotional content", "Marketing Management"],
          ["Inventory or point-of-sale software", "Record sales and monitor stock", "Operations Management"],
        ],
      },
      {
        type: "text",
        text: "System software, including operating systems and device drivers, supports the computer's operation. Application software performs user tasks.",
      },
      {
        type: "heading",
        text: "How the Components Work Together",
      },
      {
        type: "text",
        text: "Consider the preparation of a monthly sales report.",
      },
      {
        type: "table",
        head: ["Step", "Component involved", "What happens"],
        rows: [
          ["1", "Keyboard and mouse", "The user enters sales figures and selects spreadsheet commands."],
          ["2", "Application", "The spreadsheet interprets entries and provides formulas for calculations."],
          ["3", "Operating system", "The OS manages the application's access to memory, processing time, files, and devices."],
          ["4", "Processor and RAM", "The processor executes instructions while RAM holds working data."],
          ["5", "Monitor", "The calculated report appears on screen."],
          ["6", "Storage", "The user saves the report for later retrieval."],
          ["7", "Printer", "The application and OS send the report for printing through the printer driver."],
        ],
      },
      {
        type: "text",
        text: "These components cooperate throughout the task, with the operating system continually managing resources.",
      },
    ],
  },
  {
    title: "Performance Task — Recommend a Setup",
    blocks: [
      {
        type: "text",
        text: "In groups of three to four, assign students one user profile.",
      },
      {
        type: "table",
        head: ["User", "Needs"],
        rows: [
          ["BSBA student", "Prepare reports, analyze spreadsheets, create presentations, and bring the device to school."],
          ["Community store owner", "Record daily sales, monitor inventory, and print receipts from a fixed counter."],
          ["Small-business marketing assistant", "Create digital posters, edit short videos, and manage customer messages."],
          ["Community organization secretary", "Prepare minutes and letters, maintain membership records, and present reports during meetings."],
        ],
      },
      {
        type: "text",
        text: "Each group submits a one-page recommendation identifying:",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "A suitable device type.",
          "Necessary input and output devices.",
          "Suitable processor capability, RAM, and storage.",
          "A compatible operating system and required application types.",
          "Reasons connecting each choice to the assigned user's needs.",
        ],
      },
      {
        type: "text",
        text: "Groups may use the illustrative setups or propose another setup with a clear justification. No purchase or laboratory session is required.",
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
  2: {
    lessons: chapter2Lessons.map((lesson) => lesson.title),
    lessonDetails: chapter2Lessons,
    essayQuestion:
      "How do hardware, operating systems, and application software work together to support business operations and decision-making?",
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
