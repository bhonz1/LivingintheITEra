import { getChapterContent } from "./chapters";

export interface ScoreRecommendation {
  score: number;
  organization: number;
  completeness: number;
  orgLevel: string;
  completenessLevel: string;
  confidence: "low" | "medium" | "high";
  reasons: string[];
}

const LEVELS: Record<number, string> = {
  5: "Goes Beyond",
  4: "Improved",
  3: "Meets the Target",
  2: "Lacks Detail",
  1: "No Connection",
};

const STOPWORDS = new Set([
  "that", "this", "with", "from", "they", "their", "there", "where", "which",
  "what", "when", "does", "have", "your", "about", "into", "each", "them",
  "would", "could", "should", "between", "difference", "explain", "give",
]);

const TRANSITIONS =
  /\b(first|second|third|also|however|therefore|because|so that|in addition|additionally|for example|for instance|meanwhile|then|next|finally|in conclusion|as a result|while|since|thus|furthermore|moreover)\b/gi;

const CONCLUDING =
  /\b(therefore|thus|in short|in conclusion|as a result|this means|so |that's why|overall)\b/i;

const keywordsOf = (text: string) =>
  [...new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !STOPWORDS.has(word)),
  )];

const countSentences = (text: string) =>
  text.split(/[.!?]+/).map((part) => part.trim()).filter(Boolean).length;

interface ChapterRubric {
  concepts: { label: string; pattern: RegExp; reason: string }[];
}

const chapterRubrics: Record<number, ChapterRubric> = {
  1: {
    concepts: [
      {
        label: "data",
        pattern: /\bdata\b/i,
        reason: 'Mentions "data" explicitly',
      },
      {
        label: "data-defined",
        pattern: /raw|facts?|observ|record(ed|s)?|unprocessed/i,
        reason: "Describes data as raw facts or recorded values",
      },
      {
        label: "information",
        pattern: /\binformation\b/i,
        reason: 'Mentions "information" explicitly',
      },
      {
        label: "information-defined",
        pattern: /organiz|process|interpret|meaningful|useful|answer|decision/i,
        reason: "Describes information as organized/processed data that answers a question",
      },
      {
        label: "contrast",
        pattern: /differ|while|whereas|unlike|\bbut\b|versus|\bvs\b|distinguish/i,
        reason: "Contrasts the two terms to show the difference",
      },
      {
        label: "example",
        pattern:
          /example|instance|such as|e\.g\.|for ex|app\b|portal|wallet|gcash|maya|teams|atm|pos\b|enroll|lms|platform|website|system|receipt/i,
        reason: "Gives an example from a digital service",
      },
    ],
  },
};

export function recommendEssayScore(essay: string, chapterId: number): ScoreRecommendation {
  const text = essay.trim();
  const reasons: string[] = [];

  const words = text.split(/\s+/).filter(Boolean).length;
  const sentences = countSentences(text);
  const transitions = text.match(TRANSITIONS)?.length ?? 0;
  const hasConclusion = CONCLUDING.test(text);

  // ── Organization (1–5): sequence, transitions, conclusion ──────────
  let organization = 1;
  const orgNotes: string[] = [];

  if (sentences >= 2) {
    organization += 1; // basic sequence — Meets the Target floor
  }
  if (transitions >= 1 || (sentences >= 2 && words >= 25)) {
    organization += 1; // transitions/grouping — Improved floor
  }
  if (sentences >= 3 && transitions >= 2) {
    organization += 1; // logical grouping, easy to follow
  }
  if (hasConclusion || (sentences >= 4 && transitions >= 3)) {
    organization += 1; // purposeful sequence tied together — Goes Beyond
  }
  if (words < 10 || sentences < 1) {
    organization = 1; // disconnected fragment
  }
  organization = Math.min(organization, 5);

  if (transitions > 0) orgNotes.push(`${transitions} transition${transitions > 1 ? "s" : ""} used`);
  if (hasConclusion) orgNotes.push("Closing statement ties the answer together");
  if (sentences < 2) orgNotes.push("Single-sentence response limits organization");

  // ── Completeness (1–5): coverage of rubric/question ────────────────
  const rubric = chapterRubrics[chapterId];
  const question = getChapterContent(chapterId)?.essayQuestion ?? "";
  let conceptHits = 0;
  let conceptTotal = 0;
  const compNotes: string[] = [];

  if (rubric) {
    conceptTotal = rubric.concepts.length;
    for (const concept of rubric.concepts) {
      if (concept.pattern.test(text)) {
        conceptHits += 1;
        compNotes.push(`✓ ${concept.reason}`);
      }
    }
    compNotes.push(`${conceptHits} of ${conceptTotal} rubric points covered`);
  } else if (question) {
    const required = keywordsOf(question);
    conceptTotal = required.length;
    conceptHits = required.filter((word) =>
      new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(text),
    ).length;
    compNotes.push(`${conceptHits} of ${conceptTotal} question keywords addressed`);
  }

  const coverage = conceptTotal > 0 ? conceptHits / conceptTotal : 0;
  const completeness =
    conceptTotal === 0
      ? words >= 15
        ? 3
        : 2
      : coverage >= 0.9
        ? 5
        : coverage >= 0.7
          ? 4
          : coverage >= 0.5
            ? 3
            : coverage >= 0.25
              ? 2
              : 1;

  const score = Math.max(2, Math.min(organization + completeness, 10) - ((organization + completeness) % 2));
  const confidence =
    words < 10 || conceptTotal === 0 ? "low" : coverage >= 0.7 ? "high" : "medium";

  reasons.push(
    `Organization ${organization}/5 — ${LEVELS[organization]}${orgNotes.length ? ` (${orgNotes.join("; ")})` : ""}`,
    `Completeness ${completeness}/5 — ${LEVELS[completeness]}`,
    ...compNotes,
  );

  return {
    score,
    organization,
    completeness,
    orgLevel: LEVELS[organization],
    completenessLevel: LEVELS[completeness],
    confidence,
    reasons,
  };
}
