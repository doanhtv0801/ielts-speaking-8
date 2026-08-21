import Anthropic from "@anthropic-ai/sdk";
import {
  AIProvider,
  EvaluateAnswerInput,
  EvaluationResult,
  EvaluationResultSchema,
  WeaknessSummary,
} from "./types";

// ---------------------------------------------------------------------------
// ClaudeProvider — real AIProvider implementation backed by the Anthropic
// API. Activated by setting AI_PROVIDER=claude and ANTHROPIC_API_KEY in the
// environment. Never called from the client — always through server-side
// route handlers (spec section 61).
// ---------------------------------------------------------------------------

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";

function buildPrompt(input: EvaluateAnswerInput): string {
  const previous =
    input.previousAttempts && input.previousAttempts.length > 0
      ? `\n\nPrevious attempt(s) at this same question, oldest first:\n${input.previousAttempts
          .map((a, i) => `Attempt ${i + 1} (Band ${a.overallBand}): "${a.transcript}"`)
          .join("\n")}`
      : "";

  return `You are an IELTS Speaking examiner and coach. Score the candidate's spoken answer against the four official IELTS Speaking criteria (Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation) and produce natural, spoken-register corrections — not academic writing.

Question (Part ${input.questionText ? input.questionPart : ""}): "${input.questionText}"
${input.cueCardPoints?.length ? `Cue card points: ${input.cueCardPoints.join("; ")}` : ""}

Candidate transcript (from speech-to-text, so punctuation may be imperfect):
"""
${input.transcript}
"""

Computed fluency signals (already measured programmatically — use them, don't recompute): speaking rate ${input.fluencyMetrics.wpm} WPM, filler words ${JSON.stringify(input.fluencyMetrics.fillerCounts)}, duration ${input.durationSec}s, word count ${input.wordCount}.
${previous}

Rules:
- Feedback must be specific and reference the candidate's actual words — never generic praise like "good vocabulary".
- The "band8Answer" must stay conversational and spontaneous, easy to pronounce, and must NOT turn into a written essay or overuse idioms.
- Only claim pronunciation score if you have real signal; otherwise return pronunciation.score = null and fromAudioAnalysis = false — text transcripts alone cannot assess pronunciation.
- All band scores are ESTIMATES for practice purposes, not official IELTS scores.

Respond with ONLY a single JSON object matching this exact shape (no markdown fences, no commentary):
{
  "overallBand": number,
  "fluency": { "score": number, "strengths": string[], "issues": string[], "suggestions": string[] },
  "lexicalResource": { "score": number, "strengths": string[], "issues": string[], "suggestions": string[] },
  "grammar": { "score": number, "errors": [{ "original": string, "problem": string, "correction": string }], "suggestions": string[] },
  "pronunciation": { "score": number | null, "issues": string[], "fromAudioAnalysis": boolean },
  "sentenceIssues": [{ "span": string, "category": "grammar"|"vocabulary"|"filler"|"good"|"band8", "problem": string, "suggestion": string }],
  "answerDevelopment": { "level": "weak"|"adequate"|"strong", "note": string },
  "correctedAnswer": string,
  "band8Answer": string,
  "usefulExpressions": [{ "phrase": string, "meaning": string, "ipa": string, "example": string }],
  "strengths": string[],
  "weaknesses": string[],
  "nextFocus": string[]
}`;
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object found in AI response");
  return JSON.parse(trimmed.slice(start, end + 1));
}

export class ClaudeAIProvider implements AIProvider {
  readonly name = "claude";
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async evaluateAnswer(input: EvaluateAnswerInput): Promise<EvaluationResult> {
    const prompt = buildPrompt(input);

    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      const message = await this.client.messages.create({
        model: MODEL,
        max_tokens: 4096,
        messages: [{ role: "user", content: prompt }],
      });
      const textBlock = message.content.find((b) => b.type === "text");
      const raw = textBlock && "text" in textBlock ? textBlock.text : "";
      try {
        const parsed = extractJson(raw);
        return EvaluationResultSchema.parse(parsed);
      } catch (err) {
        lastError = err;
      }
    }
    throw new Error(
      `ClaudeAIProvider: failed to obtain a schema-valid evaluation after retries: ${String(lastError)}`
    );
  }

  async analyzeWeakness(recentEvaluations: EvaluationResult[]): Promise<WeaknessSummary> {
    if (recentEvaluations.length === 0) return { weaknesses: [], suggestedFocus: [] };
    const prompt = `Given these recent IELTS speaking evaluations (JSON), identify the top recurring weaknesses holding the candidate back from Band 8. Respond with ONLY JSON: { "weaknesses": [{"label": string, "detail": string}], "suggestedFocus": string[] }\n\n${JSON.stringify(
      recentEvaluations.slice(-30)
    )}`;
    const message = await this.client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });
    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "{}";
    return extractJson(raw) as WeaknessSummary;
  }

  async generatePracticeMission(topic: string, focus: string): Promise<{ questionText: string }> {
    const message = await this.client.messages.create({
      model: MODEL,
      max_tokens: 256,
      messages: [
        {
          role: "user",
          content: `Write one natural IELTS Speaking practice question about "${topic}" that specifically requires the candidate to demonstrate "${focus}". Respond with ONLY JSON: { "questionText": string }`,
        },
      ],
    });
    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "{}";
    return extractJson(raw) as { questionText: string };
  }
}
