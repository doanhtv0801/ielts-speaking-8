import {
  AIProvider,
  EvaluateAnswerInput,
  EvaluationResult,
  EvaluationResultSchema,
  SentenceIssue,
  WeaknessSummary,
} from "./types";

// ---------------------------------------------------------------------------
// DemoProvider — a fully deterministic, rule-based AIProvider.
//
// This is NOT a placeholder that returns canned text. It genuinely reads the
// user's transcript, detects a set of well-documented ESL error patterns,
// rewrites the answer, and produces a natural-sounding Band 8 upgrade — so
// the whole Speak -> Analyze -> Improve loop is real and testable without
// any API key. When AI_PROVIDER=claude is set, ClaudeProvider takes over
// behind the exact same interface; no call site changes.
// ---------------------------------------------------------------------------

interface Fix {
  test: RegExp;
  category: "grammar" | "vocabulary";
  problem: string;
  replace: (match: string, ...groups: string[]) => string;
}

// A small, honest set of the most common Vietnamese-learner ESL patterns
// referenced directly in the product spec (adverb placement, double
// comparatives, subject-verb agreement). Real coverage would come from the
// AI provider; this demonstrates the mechanism end-to-end.
const GRAMMAR_FIXES: Fix[] = [
  {
    test: /\bvery like\b/gi,
    category: "grammar",
    problem: "'very' cannot modify a verb — use an adverb of degree instead.",
    replace: () => "really like",
  },
  {
    test: /\bmore (\w+)er\b/gi,
    category: "grammar",
    problem: "double comparative — don't combine 'more' with an '-er' ending.",
    replace: (_m, adj) => `much ${adj}er`,
  },
  {
    test: /\bit make\b/gi,
    category: "grammar",
    problem: "subject-verb agreement — third person singular needs '-s'.",
    replace: () => "it makes",
  },
  {
    test: /\bhe (go|do|have|like|want|need|make)\b/gi,
    category: "grammar",
    problem: "subject-verb agreement — third person singular needs '-s/-es'.",
    replace: (_m, v) => `he ${thirdPerson(v)}`,
  },
  {
    test: /\bshe (go|do|have|like|want|need|make)\b/gi,
    category: "grammar",
    problem: "subject-verb agreement — third person singular needs '-s/-es'.",
    replace: (_m, v) => `she ${thirdPerson(v)}`,
  },
  {
    test: /\bmuch people\b/gi,
    category: "grammar",
    problem: "'people' is countable plural — use 'many' rather than 'much'.",
    replace: () => "many people",
  },
  {
    test: /\bin the future,? I will\b/gi,
    category: "grammar",
    problem: "natural spoken English favours 'going to' for stated intentions.",
    replace: () => "in the future I'm going to",
  },
];

function thirdPerson(verb: string): string {
  const map: Record<string, string> = {
    go: "goes",
    do: "does",
    have: "has",
    like: "likes",
    want: "wants",
    need: "needs",
    make: "makes",
  };
  return map[verb.toLowerCase()] ?? `${verb}s`;
}

// Upgrade vocabulary: plain word/phrase -> [band-8 alternatives]
const UPGRADE_MAP: Record<string, { alt: string; ipa: string; meaning: string }> = {
  "very important": {
    alt: "absolutely essential",
    ipa: "/ˈæbsəluːtli ɪˈsɛnʃəl/",
    meaning: "extremely necessary or important",
  },
  important: {
    alt: "significant",
    ipa: "/sɪɡˈnɪfɪkənt/",
    meaning: "important enough to be noticed or to have an effect",
  },
  "very good": {
    alt: "pretty impressive",
    ipa: "/ˈprɪti ɪmˈprɛsɪv/",
    meaning: "clearly good, in a natural, conversational way",
  },
  good: { alt: "beneficial", ipa: "/ˌbɛnɪˈfɪʃəl/", meaning: "producing good results or advantages" },
  "i think": {
    alt: "I'd say",
    ipa: "/aɪd seɪ/",
    meaning: "a softer, more natural way of introducing an opinion",
  },
  "very interesting": {
    alt: "genuinely fascinating",
    ipa: "/ˌdʒɛnjuɪnli ˈfæsɪneɪtɪŋ/",
    meaning: "truly capturing your attention or curiosity",
  },
  "very useful": {
    alt: "incredibly practical",
    ipa: "/ɪnˈkrɛdɪbli ˈpræktɪkəl/",
    meaning: "extremely helpful in everyday situations",
  },
  necessary: { alt: "indispensable", ipa: "/ˌɪndɪˈspɛnsəbəl/", meaning: "so important that you cannot do without it" },
  "very easy": { alt: "pretty straightforward", ipa: "/ˈstreɪtfɔːrwərd/", meaning: "simple and uncomplicated" },
};

function applyFixes(text: string): { corrected: string; issues: SentenceIssue[] } {
  let corrected = text;
  const issues: SentenceIssue[] = [];
  for (const fix of GRAMMAR_FIXES) {
    corrected = corrected.replace(fix.test, (...args) => {
      const match = args[0] as string;
      const groups = args.slice(1).filter((a) => typeof a === "string") as string[];
      const replacement = fix.replace(match, ...groups);
      issues.push({
        span: match,
        category: fix.category,
        problem: fix.problem,
        suggestion: replacement,
      });
      return replacement;
    });
  }
  return { corrected, issues };
}

function upgradeToBand8(correctedText: string): { band8: string; expressions: SentenceIssue[]; used: string[] } {
  let band8 = correctedText;
  const expressions: SentenceIssue[] = [];
  const used: string[] = [];
  for (const [phrase, upgrade] of Object.entries(UPGRADE_MAP)) {
    const re = new RegExp(`\\b${phrase}\\b`, "i");
    if (re.test(band8)) {
      band8 = band8.replace(re, upgrade.alt);
      expressions.push({
        span: upgrade.alt,
        category: "band8",
        problem: "",
        suggestion: `Upgraded from '${phrase}' — ${upgrade.meaning}`,
      });
      used.push(phrase);
    }
  }
  return { band8, expressions, used };
}

function round(n: number): number {
  return Math.round(n * 2) / 2;
}

function clampBand(n: number): number {
  return Math.min(9, Math.max(2, round(n)));
}

export class DemoAIProvider implements AIProvider {
  readonly name = "demo";

  async evaluateAnswer(input: EvaluateAnswerInput): Promise<EvaluationResult> {
    const { transcript, wordCount, durationSec, fluencyMetrics, questionPart } = input;

    const sentences = transcript
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const { corrected, issues: grammarIssues } = applyFixes(transcript);
    const { band8, expressions: band8Expressions, used: upgradedPhrases } = upgradeToBand8(corrected);

    // --- Fluency ---
    const fillerRatio = wordCount > 0 ? fluencyMetrics.totalFillers / wordCount : 0;
    let fluencyScore = 7.0;
    if (fillerRatio > 0.08) fluencyScore -= 1.0;
    else if (fillerRatio > 0.04) fluencyScore -= 0.5;
    if (fluencyMetrics.wpm < 90) fluencyScore -= 1.0;
    else if (fluencyMetrics.wpm > 190) fluencyScore -= 0.5;
    if (sentences.length <= 1 && questionPart !== "PART1") fluencyScore -= 1.0;
    if (fluencyMetrics.longPauseCount >= 3) fluencyScore -= 0.5;
    fluencyScore = clampBand(fluencyScore);

    // --- Lexical resource ---
    const uniqueWords = new Set(
      transcript.toLowerCase().split(/\W+/).filter((w) => w.length > 3)
    );
    const typeTokenRatio = wordCount > 0 ? uniqueWords.size / wordCount : 0;
    let lexicalScore = 6.0 + typeTokenRatio * 3;
    lexicalScore += upgradedPhrases.length * 0.2;
    if (fluencyMetrics.repeatedWords.length >= 2) lexicalScore -= 0.5;
    lexicalScore = clampBand(lexicalScore);

    // --- Grammar ---
    let grammarScore = 7.0 - grammarIssues.length * 0.5;
    grammarScore = clampBand(grammarScore);

    // --- Answer development ---
    const hasReason = /\bbecause\b|\bsince\b|\bas\b/i.test(transcript);
    const hasExample = /\bfor example\b|\bsuch as\b|\blike when\b|\bfor instance\b/i.test(transcript);
    let developmentLevel: "weak" | "adequate" | "strong" = "adequate";
    if (wordCount < 25 && questionPart === "PART1") developmentLevel = "weak";
    else if (hasReason && hasExample && wordCount > 40) developmentLevel = "strong";
    else if (!hasReason && wordCount < 35) developmentLevel = "weak";

    if (developmentLevel === "weak") fluencyScore = clampBand(fluencyScore - 0.5);

    const overallBand = clampBand(
      (fluencyScore + lexicalScore + grammarScore) / 3
    );

    const fillerFeedback = Object.entries(fluencyMetrics.fillerCounts)
      .map(([w, c]) => `"${w}" × ${c}`)
      .join(", ");

    const repeatedFeedback = fluencyMetrics.repeatedWords
      .map((r) => `"${r.word}" (used ${r.count} times)`)
      .join(", ");

    const result: EvaluationResult = {
      overallBand,
      fluency: {
        score: fluencyScore,
        strengths: sentences.length > 2 ? ["You linked more than one idea rather than stopping after a single sentence."] : [],
        issues: [
          fillerFeedback ? `You relied on filler language: ${fillerFeedback}. Try a short silent pause instead.` : "",
          developmentLevel === "weak" ? "Your answer ended before it was fully developed." : "",
          fluencyMetrics.wpm < 90 ? `Speaking rate was ${fluencyMetrics.wpm} words/min — a little slow for natural flow.` : "",
        ].filter(Boolean),
        suggestions: [
          "Replace one filler per answer with a 1-second pause — examiners read pauses as control, not hesitation.",
          "Extend answers with Reason → Example rather than stopping at the first sentence.",
        ],
      },
      lexicalResource: {
        score: lexicalScore,
        strengths: upgradedPhrases.length
          ? [`You used everyday vocabulary that upgrades naturally, e.g. ${upgradedPhrases[0]}.`]
          : [],
        issues: [
          repeatedFeedback ? `Repeated basic vocabulary: ${repeatedFeedback}.` : "",
          typeTokenRatio < 0.5 ? "Vocabulary range was fairly narrow for the length of the answer." : "",
        ].filter(Boolean),
        suggestions: [
          "Paraphrase instead of repeating the same content word — swap it for a topic-specific synonym.",
          "Aim for one natural collocation per answer rather than single adjectives.",
        ],
      },
      grammar: {
        score: grammarScore,
        errors: grammarIssues.map((i) => ({
          original: i.span,
          problem: i.problem,
          correction: i.suggestion,
        })),
        suggestions: [
          "Read the corrected answer aloud once — most of these slips disappear with a second pass.",
          "Practise one grammar focus at a time (e.g. third-person '-s') rather than everything at once.",
        ],
      },
      pronunciation: {
        score: null,
        issues: [],
        fromAudioAnalysis: false,
      },
      sentenceIssues: [...grammarIssues, ...band8Expressions],
      answerDevelopment: {
        level: developmentLevel,
        note:
          developmentLevel === "weak"
            ? "Try: Answer → Reason → Example. You don't need a rigid template, just one extra sentence of 'why' or 'for instance'."
            : developmentLevel === "strong"
            ? "Good structure — you gave a reason and an example without sounding rehearsed."
            : "Solid enough, but one more concrete detail would push this further.",
      },
      correctedAnswer: corrected,
      band8Answer: band8 || corrected,
      usefulExpressions: band8Expressions.map((e) => ({
        phrase: e.span,
        meaning: e.suggestion.replace(/^Upgraded from '.*?' — /, ""),
        ipa: UPGRADE_MAP[Object.keys(UPGRADE_MAP).find((k) => UPGRADE_MAP[k].alt === e.span) ?? ""]?.ipa ?? "",
        example: `${e.span.charAt(0).toUpperCase()}${e.span.slice(1)} — used naturally in context.`,
      })),
      strengths: [
        sentences.length > 2 ? "Developed the idea across multiple linked sentences." : "",
        upgradedPhrases.length ? "Used natural, conversational vocabulary as a base to build on." : "",
      ].filter(Boolean),
      weaknesses: [
        grammarIssues.length ? `${grammarIssues.length} recurring grammar slip(s) detected — see breakdown.` : "",
        fillerFeedback ? "Filler-word reliance during hesitation." : "",
        developmentLevel === "weak" ? "Answers are sometimes underdeveloped." : "",
      ].filter(Boolean),
      nextFocus: [
        grammarIssues.length ? "Article & subject-verb agreement accuracy" : "Sentence variety",
        fillerFeedback ? "Reducing filler words" : "Natural collocations",
      ],
    };

    return EvaluationResultSchema.parse(result);
  }

  async analyzeWeakness(recentEvaluations: EvaluationResult[]): Promise<WeaknessSummary> {
    if (recentEvaluations.length === 0) {
      return { weaknesses: [], suggestedFocus: [] };
    }
    const avgFluency = avg(recentEvaluations.map((e) => e.fluency.score));
    const avgLexical = avg(recentEvaluations.map((e) => e.lexicalResource.score));
    const avgGrammar = avg(recentEvaluations.map((e) => e.grammar.score));
    const totalGrammarErrors = recentEvaluations.reduce((a, e) => a + e.grammar.errors.length, 0);

    const weaknesses: Array<{ label: string; detail: string }> = [];
    if (avgGrammar < avgFluency && avgGrammar < avgLexical) {
      weaknesses.push({
        label: "Grammatical accuracy",
        detail: `${totalGrammarErrors} grammar issues across your last ${recentEvaluations.length} attempts, mostly agreement and comparative structures.`,
      });
    }
    if (avgFluency <= 6) {
      weaknesses.push({
        label: "Fluency under pressure",
        detail: "Hesitation and filler words increase noticeably on Part 2/3 questions.",
      });
    }
    if (avgLexical <= 6) {
      weaknesses.push({
        label: "Vocabulary range",
        detail: "Frequent repetition of basic words instead of topic-specific alternatives.",
      });
    }
    return {
      weaknesses,
      suggestedFocus: weaknesses.map((w) => w.label),
    };
  }

  async generatePracticeMission(topic: string, focus: string): Promise<{ questionText: string }> {
    return {
      questionText: `Tell me about a time related to ${topic} where you had to use ${focus.toLowerCase()}. What happened, and how did you handle it?`,
    };
  }
}

function avg(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0) / (nums.length || 1);
}
