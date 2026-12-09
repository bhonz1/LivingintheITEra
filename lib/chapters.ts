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
    title: "Performance Task — Map the Flow of Data in a Digital Service",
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
          ["2. Pair diagram (Submit your answer in MSTeams)", "Submit one labeled diagram from the Performance Task showing Input, Processing, Storage, and Output.", "All four components are accurately labeled, the examples match the chosen transaction, and the arrows show a logical flow."],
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
        type: "image",
        src: "/lessons/week-2/io-devices.svg",
        alt: "Diagram showing input devices — keyboard, mouse, barcode scanner, microphone, and touchscreen — sending data into a computer, which sends results to output devices: monitor, printer, speakers, and touchscreen.",
        caption: "Input devices send data into the computer; output devices present the results.",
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
        type: "image",
        src: "/lessons/week-2/memory-vs-storage.svg",
        alt: "Side-by-side comparison: RAM holds programs and data currently in use and loses its contents at shutdown, while storage saves files, applications, and the operating system so contents remain.",
        caption: "RAM holds what the computer is working on; storage keeps files for later.",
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
        type: "image",
        src: "/lessons/week-2/hardware-software-stack.svg",
        alt: "Layered diagram of a computer system: applications on top request services from the operating system in the middle, which manages the hardware layer below. Applications and the OS are software; the bottom layer is hardware.",
        caption: "Applications and the OS are software layers sitting above the hardware.",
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
        text: "In pairs, assign students one user profile.",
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
        text: "Each pair submits a one-page recommendation identifying:",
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
        text: "Pairs may use the illustrative setups or propose another setup with a clear justification. No purchase or laboratory session is required.",
      },
    ],
  },
];

const chapter3Lessons: Lesson[] = [
  {
    title: "File Formats",
    blocks: [
      {
        type: "text",
        lead: "A file format",
        text: "determines how information is stored and interpreted by software. A file extension, such as .docx or .pdf, commonly indicates the format.",
      },
      {
        type: "text",
        text: "Choosing a suitable format helps people open, edit, share, and preserve business documents.",
      },
      {
        type: "table",
        head: ["File format", "Common purpose", "Connection to BSBA courses"],
        rows: [
          ["DOCX", "Editable text documents", "Business letters, proposals, and reports in Business Communication"],
          ["XLSX", "Spreadsheets containing calculations, tables, and charts", "Budgets and financial projections in Financial Management"],
          ["CSV", "Plain-text tabular data", "Transferring sales or survey data between applications in Business Statistics"],
          ["PPTX", "Editable presentations", "Business pitches in Entrepreneurship"],
          ["PDF", "Documents with a generally consistent layout across devices", "Sharing approved proposals and financial reports"],
          ["JPG/JPEG", "Compressed photographs", "Product photographs in Marketing Management"],
          ["PNG", "Images that can support transparent backgrounds", "Logos and promotional graphics"],
          ["MP4", "A multimedia container commonly used for video", "Promotional videos and presentations"],
          ["ZIP", "An archive that packages files and folders", "Transferring or backing up a collection of project files"],
        ],
      },
      {
        type: "text",
        text: "A CSV file does not preserve spreadsheet features such as multiple worksheets, formatting, and charts. A PDF is useful for distributing a finished report, while its editable source file should also be retained when revisions may be needed.",
      },
      {
        type: "prompt",
        text: "Discussion question. Why might a business keep both the editable spreadsheet and the PDF version of a financial report?",
      },
    ],
  },
  {
    title: "Folders",
    blocks: [
      {
        type: "text",
        lead: "A folder",
        text: "groups related files. A subfolder creates another level of organization within it.",
      },
      {
        type: "text",
        text: "A clear folder structure helps students and employees locate documents, distinguish projects, and reduce accidental duplication.",
      },
      {
        type: "text",
        text: "For example, a BSBA entrepreneurship project could use the following structure:",
      },
      {
        type: "image",
        src: "/lessons/week-3/folder-structure.svg",
        alt: "Folder tree diagram: a Campus_Cafe_Project root folder containing five numbered subfolders — 01_Business_Plan, 02_Financial_Records, 03_Marketing_Materials, 04_Presentations, and 05_Reference_Materials.",
        caption: "A clear folder structure groups related files and keeps subfolders in a predictable order.",
      },
      {
        type: "text",
        text: "Files should be grouped according to how people will retrieve and use them. A finance team may organize records by year and month, while a marketing team may organize materials by campaign.",
      },
      {
        type: "text",
        lead: "BSBA connection.",
        text: "Operations Management emphasizes consistent procedures, and a shared filing structure helps a team follow the same process when storing and retrieving records.",
      },
      {
        type: "prompt",
        text: "Discussion question. What problems might occur when every member of a business team uses a different folder structure?",
      },
    ],
  },
  {
    title: "Naming Conventions",
    blocks: [
      {
        type: "text",
        lead: "A naming convention",
        text: "is an agreed pattern for naming files. It makes a file's purpose, date, and version easier to recognize.",
      },
      {
        type: "text",
        text: "A practical pattern is:",
      },
      {
        type: "text",
        lead: "Project_Document_Date_Version.extension",
        text: "— for example, CampusCafe_Budget_2026-12-09_v01.xlsx",
      },
      {
        type: "image",
        src: "/lessons/week-3/naming-convention.svg",
        alt: "Anatomy of a filename: CampusCafe_Budget_2026-12-09_v01.xlsx broken into color-coded parts — project, document, date, version, and extension — each labeled underneath.",
        caption: "Every part of the filename answers a question: what project, what document, when, which version, and what format.",
      },
      {
        type: "table",
        head: ["Naming practice", "Purpose", "Example"],
        rows: [
          ["Use descriptive words", "Identify the contents quickly", "CampusCafe_SalesReport"],
          ["Use a consistent date format", "Support chronological sorting", "2026-12-09"],
          ["Include a version when needed", "Distinguish revisions", "v01, v02"],
          ["Use consistent separators", "Improve readability", "Underscores between major parts"],
          ["Preserve the correct extension", "Maintain the file's format identification", ".xlsx for a spreadsheet"],
        ],
      },
      {
        type: "text",
        text: "Renaming Report.docx to Report.pdf does not convert the document into a PDF. Conversion requires the application's export or save function.",
      },
      {
        type: "text",
        text: "Avoid unclear names such as Document1, NewFile, or Final_Final2. Agree on how the team will identify an approved version.",
      },
      {
        type: "text",
        lead: "BSBA connection.",
        text: "Version names help groups distinguish a draft budget from the version approved for a business proposal.",
      },
    ],
  },
  {
    title: "Local and Cloud Storage Backups",
    blocks: [
      {
        type: "text",
        lead: "Local storage",
        text: "keeps files on a device or directly connected storage medium. Cloud storage keeps files on remote systems accessed through a network.",
      },
      {
        type: "table",
        head: ["Storage option", "Advantages", "Considerations"],
        rows: [
          ["Computer's internal drive", "Convenient access, including without internet", "Device damage, loss, or failure can affect access"],
          ["USB drive or external drive", "Portable and useful for a separate copy", "Can be misplaced, damaged, or disconnected incorrectly"],
          ["Cloud storage", "Supports access from different devices and file sharing", "Access depends on accounts, permissions, connectivity, and available offline features"],
        ],
      },
      {
        type: "text",
        lead: "Synchronization",
        text: "keeps files consistent across locations. Depending on the service and settings, deleting or changing a synchronized file may also affect its other copies. Check whether version history, deleted-file recovery, or another backup copy is available.",
      },
      {
        type: "heading",
        text: "Backups",
      },
      {
        type: "text",
        lead: "A backup",
        text: "is an additional copy maintained so that files can be recovered after loss, damage, or an unwanted change. A backup is useful when the needed files can actually be restored.",
      },
      {
        type: "heading",
        text: "Creating a Recoverable Backup",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Organize and save the original files.",
          "Copy the complete folder to a separate storage location.",
          "Label the backup with a clear date.",
          "Restore the backup into a different test folder.",
          "Open the restored files and check their contents.",
        ],
      },
      {
        type: "image",
        src: "/lessons/week-3/backup-restore.svg",
        alt: "Backup and restore flow: the organized original folder is copied to a backup in a separate location (USB, external drive, or cloud), then restored into a different test folder where every file is opened and checked.",
        caption: "A backup only counts if the files can actually be restored — always test it.",
      },
      {
        type: "text",
        text: "Keeping a second copy on the same internal drive provides limited protection if that drive fails.",
      },
      {
        type: "text",
        lead: "BSBA connection.",
        text: "Recoverable backups help a business retain access to sales records, financial reports, proposals, and marketing materials.",
      },
      {
        type: "prompt",
        text: "Discussion question. Why should a business test a backup instead of assuming that copying files was successful?",
      },
    ],
  },
  {
    title: "Performance Task — Apply Correct Naming Conventions",
    blocks: [
      {
        type: "text",
        lead: "Activity title — Fix the File Names.",
        text: "This is an individual activity. The table below lists 20 poorly named files from a fictional Campus Café business project. On paper, write a corrected filename for each item using the naming convention: Project_Document_Date_Version.extension.",
      },
      {
        type: "heading",
        text: "Original Files",
      },
      {
        type: "table",
        head: ["Original filename", "Contents"],
        rows: [
          ["document1.docx", "Business plan draft"],
          ["budgetnew.xlsx", "Proposed first-month budget"],
          ["sales.xlsx", "Monthly sales records for December 2026"],
          ["logo.png", "Approved business logo"],
          ["photo1.jpg", "Product photograph of the signature drink"],
          ["presentation.pptx", "Business pitch for investors"],
          ["supplier.pdf", "Supplier quotation for coffee beans"],
          ["survey.csv", "First round of customer survey responses"],
          ["FINAL.docx", "Letter to the barangay about a stall permit"],
          ["report.docx", "Draft weekly sales report dated January 5, 2027"],
          ["Copy of report.docx", "Second version of the January 5 sales report"],
          ["meeting notes.txt", "Minutes of the January 12 planning meeting"],
          ["poster final final.png", "Marketing poster on its third revision"],
          ["IMG_0231.jpg", "Photo of the café interior for marketing"],
          ["employees.xlsx", "Staff schedule for February 2027"],
          ["marketing plan 2.pptx", "Second draft of the marketing plan"],
          ["receipt.jpg", "Scanned supplier receipt for equipment"],
          ["data (1).csv", "Exported sales data for the first quarter"],
          ["Untitled.docx", "Business letter to a supplier"],
          ["video.mp4", "Thirty-second promotional video"],
        ],
      },
      {
        type: "heading",
        text: "Instructions",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Work individually. Review each original filename and its contents in the table.",
          "On paper, write a corrected filename for each item using the naming convention: Project_Document_Date_Version.extension.",
          "Use CampusCafe as the project name and a consistent date format (YYYY-MM-DD).",
          "Add a version tag when the contents suggest a revision (for example, v02 for a second draft).",
          "Keep each file's original extension.",
          "Submit the paper with all 20 corrected filenames to your instructor.",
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
  2: {
    lessons: chapter2Lessons.map((lesson) => lesson.title),
    lessonDetails: chapter2Lessons,
    essayQuestion:
      "How do hardware, operating systems, and application software work together to support business operations and decision-making?",
    essayInstruction:
      "Answer the Question briefly but substantial. Answer in 2-3 sentences only. We encourage you to not use Gen-AI to answer the Question.",
  },
  3: {
    lessons: chapter3Lessons.map((lesson) => lesson.title),
    lessonDetails: chapter3Lessons,
    essayQuestion:
      "How do file formats, folder organization, naming conventions, and recoverable backups contribute to efficient and reliable business operations?",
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
