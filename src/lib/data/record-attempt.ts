import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { dailyPracticeLogs, userProfiles } from "@/lib/db/schema";
import type { EvaluationResult } from "@/lib/ai/types";

function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function isSameDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

function isYesterday(a: Date, b: Date): boolean {
  const y = new Date(startOfDay(b));
  y.setDate(y.getDate() - 1);
  return startOfDay(a).getTime() === y.getTime();
}

/** Exponential smoothing so one attempt doesn't swing the headline band wildly. */
function smooth(previous: number, latest: number, weight = 0.3): number {
  return Math.round((previous * (1 - weight) + latest * weight) * 2) / 2;
}

/**
 * Applies all the side effects of a completed, scored attempt: rolling band
 * estimates, streak accounting, lifetime totals, and today's practice log.
 * Called once per attempt from the /api/attempts route handler.
 */
export async function applyAttemptSideEffects(
  userId: string,
  evaluation: EvaluationResult,
  durationSec: number,
  wordCount: number
) {
  const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
  if (!profile) return;

  const now = new Date();
  let currentStreak = profile.currentStreak;
  if (!profile.lastPracticeDate) {
    currentStreak = 1;
  } else if (isSameDay(profile.lastPracticeDate, now)) {
    // already practiced today — streak unchanged
  } else if (isYesterday(profile.lastPracticeDate, now)) {
    currentStreak += 1;
  } else {
    currentStreak = 1;
  }
  const longestStreak = Math.max(profile.longestStreak, currentStreak);

  const newFluency = smooth(profile.fluencyBandEst, evaluation.fluency.score);
  const newLexical = smooth(profile.lexicalBandEst, evaluation.lexicalResource.score);
  const newGrammar = smooth(profile.grammarBandEst, evaluation.grammar.score);
  const newPronunciation = evaluation.pronunciation.score
    ? smooth(profile.pronunciationBandEst, evaluation.pronunciation.score)
    : profile.pronunciationBandEst;
  const newOverall = Math.round(((newFluency + newLexical + newGrammar) / 3) * 2) / 2;

  await db
    .update(userProfiles)
    .set({
      fluencyBandEst: newFluency,
      lexicalBandEst: newLexical,
      grammarBandEst: newGrammar,
      pronunciationBandEst: newPronunciation,
      currentBandEst: newOverall,
      currentStreak,
      longestStreak,
      lastPracticeDate: now,
      totalSpeakingSeconds: profile.totalSpeakingSeconds + durationSec,
      totalAnswers: profile.totalAnswers + 1,
      totalWordsSpoken: profile.totalWordsSpoken + wordCount,
      xp: profile.xp + 10 + Math.round(evaluation.overallBand),
      updatedAt: now,
    })
    .where(eq(userProfiles.userId, userId));

  const today = startOfDay(now);
  const [existingLog] = await db
    .select()
    .from(dailyPracticeLogs)
    .where(and(eq(dailyPracticeLogs.userId, userId), eq(dailyPracticeLogs.date, today)));

  if (existingLog) {
    const newCount = existingLog.answersCount + 1;
    const newAvg = existingLog.avgBand
      ? (existingLog.avgBand * existingLog.answersCount + evaluation.overallBand) / newCount
      : evaluation.overallBand;
    await db
      .update(dailyPracticeLogs)
      .set({
        secondsSpoken: existingLog.secondsSpoken + durationSec,
        answersCount: newCount,
        wordsSpoken: existingLog.wordsSpoken + wordCount,
        avgBand: Math.round(newAvg * 2) / 2,
      })
      .where(eq(dailyPracticeLogs.id, existingLog.id));
  } else {
    const { newId } = await import("@/lib/db/id");
    await db.insert(dailyPracticeLogs).values({
      id: newId(),
      userId,
      date: today,
      secondsSpoken: durationSec,
      answersCount: 1,
      wordsSpoken: wordCount,
      avgBand: evaluation.overallBand,
    });
  }
}
