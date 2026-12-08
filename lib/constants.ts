import {
  BookOpenCheck,
  Cpu,
  Database,
  Globe2,
  Hand,
  Leaf,
  MonitorSmartphone,
  Network,
  Rocket,
  ShieldCheck,
  Users,
  Wifi,
  type LucideIcon,
} from "lucide-react";

export const portalName = "Living in the IT Era";
export const portalTagline = "IT learning portal";

export const studentNumberRegex = /^\d{3}-\d{4}$/;
export const studentNumberInputPattern = "\\d{3}-\\d{4}";
export const studentNumberHint = "e.g. 241-1234";

export const navigation = [
  { label: "Home", href: "/" },
  { label: "Student Registration", href: "/registration" },
  { label: "About", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export interface Feature {
  number: string;
  title: string;
  description: string;
  outcomes: string[];
  icon: LucideIcon;
}

export const features: Feature[] = [
  {
    number: "01",
    title: "Digital Literacy",
    description:
      "Build the skills to find, evaluate, and use digital information with confidence.",
    outcomes: [
      "Evaluate the credibility of online content",
      "Use digital tools productively and safely",
      "Manage a positive digital footprint",
    ],
    icon: MonitorSmartphone,
  },
  {
    number: "02",
    title: "Computer Systems",
    description:
      "Understand the hardware and software that power every digital experience.",
    outcomes: [
      "Identify core hardware and software components",
      "Explain how computers process and store data",
      "Choose the right device for a given task",
    ],
    icon: Cpu,
  },
  {
    number: "03",
    title: "Internet & Networks",
    description:
      "See how networks connect people, devices, and services around the world.",
    outcomes: [
      "Describe how data travels across the internet",
      "Distinguish common network types and services",
      "Practice safe, reliable browsing habits",
    ],
    icon: Wifi,
  },
  {
    number: "04",
    title: "Cybersecurity & Privacy",
    description:
      "Learn to spot threats and protect your accounts, identity, and personal data.",
    outcomes: [
      "Recognize phishing and social engineering",
      "Create strong passwords and use MFA",
      "Apply privacy settings that fit your needs",
    ],
    icon: ShieldCheck,
  },
  {
    number: "05",
    title: "Digital Citizenship",
    description:
      "Explore the rights, responsibilities, and ethics of life online.",
    outcomes: [
      "Practice respectful online communication",
      "Apply academic integrity in digital work",
      "Understand your digital rights and duties",
    ],
    icon: Users,
  },
  {
    number: "06",
    title: "Data & Information",
    description:
      "Turn raw data into meaningful information for everyday decisions.",
    outcomes: [
      "Differentiate data, information, and knowledge",
      "Organize files and cloud storage effectively",
      "Interpret simple charts and data summaries",
    ],
    icon: Database,
  },
  {
    number: "07",
    title: "Emerging Technologies",
    description:
      "Survey the technologies reshaping what's possible — AI, cloud, IoT, and more.",
    outcomes: [
      "Describe how AI and automation affect work",
      "Explain cloud computing and IoT basics",
      "Assess opportunities and risks of new tech",
    ],
    icon: Rocket,
  },
  {
    number: "08",
    title: "Social Impact of IT",
    description:
      "Examine how technology transforms education, work, health, and society.",
    outcomes: [
      "Analyze IT's effects on jobs and education",
      "Discuss the digital divide and inclusion",
      "Evaluate technology's role in social change",
    ],
    icon: Globe2,
  },
];

export const heroHighlights = [
  { icon: BookOpenCheck, value: "6", label: "Guided chapters" },
  { icon: Hand, value: "3", label: "Hands-on practice" },
  { icon: Leaf, value: "100%", label: "Digital skills" },
];

export const chapterIcons: Record<string, LucideIcon> = {
  history: BookOpenCheck,
  cpu: Cpu,
  network: Network,
  shield: ShieldCheck,
  users: Users,
  rocket: Rocket,
};

export interface Policy {
  letter: string;
  title: string;
  items: string[];
}

// Policy text is kept here for easy instructor review and editing.
export const policies: Policy[] = [
  {
    letter: "A",
    title: "Attendance",
    items: [
      "Students are expected to attend every scheduled class session and arrive on time. Entering the class more than 15 minutes after the scheduled start is counted as an absence.",
      "A student who is absent must present an excuse slip or admission slip from the appropriate office before being readmitted to class. Attach a medical certificate for absences due to illness.",
      "A student whose absences exceed 20% of the total required class hours for the semester may be dropped from the class roll, following the institution's student handbook.",
      "Missed quizzes, activities, or examinations due to an excused absence (official school business, conferences, approved field trips) may be completed in coordination with the instructor.",
    ],
  },
  {
    letter: "B",
    title: "Assessments",
    items: [
      "Two major examinations are given each semester — the midterm and the final examination — following the schedule released by the Registrar.",
      "Quizzes may be announced or unannounced and are drawn from chapter readings, discussions, and portal activities.",
      "A student who misses a scheduled examination must secure an excuse slip and coordinate with the instructor for rescheduling, subject to the provisions of the student handbook.",
      "All submitted work must be original. Any form of academic dishonesty — cheating, plagiarism, fabrication, or facilitating dishonesty — is subject to school rules and sanctions.",
    ],
  },
  {
    letter: "C",
    title: "Classroom Conduct",
    items: [
      "Observe courtesy and respect toward instructors and classmates at all times, whether in the classroom or in online discussions.",
      "Keep the learning space clean and orderly. Practice CLAYGO (Clean As You Go) before and after each class period.",
      "Consultations are welcome during the instructor's posted consultation hours. Please avoid making transactions during break and lunch times.",
      "Rules on uniform and dress code are implemented as stated in the student handbook.",
    ],
  },
  {
    letter: "D",
    title: "Responsible Technology Use",
    items: [
      "Devices brought to class must be used for coursework only. Off-task use of phones, laptops, or tablets during discussions and assessments is not allowed.",
      "Practice responsible use of artificial intelligence tools: verify AI-generated facts and figures, restate content in your own words, and disclose AI assistance in submitted work following the required citation style.",
      "Protect your portal credentials. Do not share passwords, and log out of shared or laboratory computers after each session.",
      "Respect intellectual property online — cite sources properly and do not redistribute course materials without permission.",
    ],
  },
];
