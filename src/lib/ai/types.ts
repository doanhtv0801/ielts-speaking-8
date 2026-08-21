import { z } from "zod";
import type { FluencyMetrics } from "@/lib/transcript-analysis";

// ---------------------------------------------------------------------------
// AI evaluation JSON contract (spec section 46).
// Every AIProvider implementation MUST return data that validates against
// this schema. Callers should always parse provider output through
// `EvaluationResultSchema.parse(...)` (see ai/index.ts) rather than trusting
// raw provider output, since LLM responses can be malformed.
// ---------------------------------------------------------------------------

export const SkillFeedbackSchema = z.object({
  score: z.number().min(0).max(9),
  strengths: z.array(z.string()).default([]),
  issues: z.array(z.string()).default([]),
  suggestions: z.array(z.string()).default([]),
});
export type SkillFeedback = z.infer<typeof SkillFeedbackSchema>;

export const GrammarErrorSchema = z.object({
  original: z.string(),
  problem: z.string(),
  correction: z.string(),
});
export type GrammarError = z.infer<typeof GrammarErrorSchema>;

export const GrammarFeedbackSchema = z.object({
  score: z.number().min(0).max(9),
  errors: z.array(GrammarErrorSchema).default([]),
  suggestions: z.array(z.string()).default([]),
});
export type GrammarFeedback = z.infer<typeof GrammarFeedbackSchema>;

export const PronunciationFeedbackSchema = z.object({
  score: z.number().min(0).max(9).nullable(),
  issues: z.array(z.string()).default([]),
  // true when this came from real audio analysis rather than a text-only estimate.
  fromAudioAnalysis: z.boolean().default(false),
});
export type PronunciationFeedback = z.infer<typeof PronunciationFeedbackSchema>;

export const SentenceIssueCategory = z.enum([
  "grammar",
  "vocabulary",
  "filler",
  "good",
  "band8",
]);

export const SentenceIssueSchema = z.object({
  // exact substring from the transcript this issue points at
  span: z.string(),
  category: SentenceIssueCategory,
  problem: z.string().default(""),
  suggestion: z.string().default(""),
});
export type SentenceIssue = z.infer<typeof SentenceIssueSchema>;

export const UsefulExpressionSchema = z.object({
  phrase: z.string(),
  meaning: z.string(),
  ipa: z.string().optional().default(""),
  example: z.string().optional().default(""),
});
export type UsefulExpression = z.infer<typeof UsefulExpressionSchema>;

export const AnswerDevelopmentSchema = z.object({
  level: z.enum(["weak", "adequate", "strong"]),
  note: z.string().default(""),
});

export const EvaluationResultSchema = z.object({
  overallBand: z.number().min(0).max(9),
  fluency: SkillFeedbackSchema,
  lexicalResource: SkillFeedbackSchema,
  grammar: GrammarFeedbackSchema,
  pronunciation: PronunciationFeedbackSchema,
  sentenceIssues: z.array(SentenceIssueSchema).default([]),
  answerDevelopment: AnswerDevelopmentSchema,
  correctedAnswer: z.string(),
  band8Answer: z.string(),
  usefulExpressions: z.array(UsefulExpressionSchema).default([]),
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
  nextFocus: z.array(z.string()).default([]),
});
export type EvaluationResult = z.infer<typeof EvaluationResultSchema>;

// ---------------------------------------------------------------------------
// Provider input
// ---------------------------------------------------------------------------

export interface EvaluateAnswerInput {
  questionText: string;
  questionPart: "PART1" | "PART2" | "PART3";
  cueCardPoints?: string[];
  transcript: string;
  durationSec: number;
  wordCount: number;
  /** Fluency signals computed deterministically from the transcript (see lib/transcript-analysis.ts) */
  fluencyMetrics: FluencyMetrics;
  /** Prior attempts for the same question, oldest first — enables "Try Again" comparisons. */
  previousAttempts?: Array<{ transcript: string; overallBand: number }>;
}

export interface WeaknessSummary {
  weaknesses: Array<{ label: string; detail: string }>;
  suggestedFocus: string[];
}

// ---------------------------------------------------------------------------
// AIProvider — the single seam the rest of the app depends on. Swap Claude /
// OpenAI / Gemini in behind this interface without touching call sites
// (spec section 42).
// ---------------------------------------------------------------------------

export interface AIProvider {
  readonly name: string;
  evaluateAnswer(input: EvaluateAnswerInput): Promise<EvaluationResult>;
  /** Phase 2: analyze the last N evaluations to surface recurring weaknesses. */
  analyzeWeakness(recentEvaluations: EvaluationResult[]): Promise<WeaknessSummary>;
  /** Phase 2: generate a fresh practice question targeting a weak skill/topic. */
  generatePracticeMission(topic: string, focus: string): Promise<{ questionText: string }>;
}
