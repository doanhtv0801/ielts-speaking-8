// Deterministic, provider-independent transcript analysis (spec section 10).
// Runs on every transcript regardless of which STT/AI provider produced it.
// Word-level timestamps (when a provider supplies them) unlock real pause
// detection later — see the `words`/`pauses` jsonb columns on `transcripts`.

export const FILLER_WORDS = [
  "um",
  "uh",
  "erm",
  "you know",
  "like",
  "kind of",
  "sort of",
  "basically",
  "actually",
  "i mean",
] as const;

export interface FluencyMetrics {
  wordCount: number;
  wpm: number;
  fillerCounts: Record<string, number>;
  totalFillers: number;
  longPauseCount: number;
  repeatedWords: Array<{ word: string; count: number }>;
}

const STOPWORDS = new Set([
  "the","a","an","and","or","but","so","to","of","in","on","at","is","are","was","were",
  "i","you","he","she","it","we","they","my","your","his","her","its","our","their",
  "this","that","these","those","for","with","as","be","been","have","has","had","do",
  "does","did","not","if","because","then","than","also","just","very","really",
]);

export function analyzeTranscript(text: string, durationSec: number): FluencyMetrics {
  const cleaned = text.trim();
  const words = cleaned.length ? cleaned.split(/\s+/) : [];
  const wordCount = words.length;
  const wpm = durationSec > 0 ? Math.round((wordCount / durationSec) * 60) : 0;

  const lower = ` ${cleaned.toLowerCase()} `;
  const fillerCounts: Record<string, number> = {};
  let totalFillers = 0;
  for (const filler of FILLER_WORDS) {
    const re = new RegExp(`\\b${filler.replace(/\s+/g, "\\s+")}\\b`, "g");
    const count = (lower.match(re) || []).length;
    if (count > 0) {
      fillerCounts[filler] = count;
      totalFillers += count;
    }
  }

  const freq = new Map<string, number>();
  for (const raw of words) {
    const w = raw.toLowerCase().replace(/[^a-z']/g, "");
    if (!w || w.length < 4 || STOPWORDS.has(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  const repeatedWords = [...freq.entries()]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  // Without real word timestamps we approximate long pauses from hard sentence
  // breaks combined with a low speaking rate; a real STT provider with
  // per-word timing should replace this with actual gap detection.
  const longPauseCount = wpm > 0 && wpm < 90 ? Math.max(1, Math.round(wordCount / 40)) : 0;

  return { wordCount, wpm, fillerCounts, totalFillers, longPauseCount, repeatedWords };
}
