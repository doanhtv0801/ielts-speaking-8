import { and, desc, eq, gte, inArray, lt, notInArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  dailyPracticeLogs,
  questions,
  speakingAttempts,
  speakingEvaluations,
  topics,
  userProfiles,
} from "@/lib/db/schema";

function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export async function getTodaySecondsSpoken(userId: string): Promise<number> {
  const today = startOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [row] = await db
    .select({ seconds: dailyPracticeLogs.secondsSpoken })
    .from(dailyPracticeLogs)
    .where(and(eq(dailyPracticeLogs.userId, userId), gte(dailyPracticeLogs.date, today), lt(dailyPracticeLogs.date, tomorrow)));
  return row?.seconds ?? 0;
}

export interface RecentAttemptRow {
  id: string;
  questionText: string;
  overallBand: number;
  createdAt: Date;
}

export async function getRecentAttempts(userId: string, limit = 6): Promise<RecentAttemptRow[]> {
  const rows = await db
    .select({
      id: speakingAttempts.id,
      questionText: questions.text,
      overallBand: speakingEvaluations.overallBand,
      createdAt: speakingAttempts.createdAt,
    })
    .from(speakingAttempts)
    .innerJoin(speakingEvaluations, eq(speakingEvaluations.attemptId, speakingAttempts.id))
    .innerJoin(questions, eq(questions.id, speakingAttempts.questionId))
    .where(eq(speakingAttempts.userId, userId))
    .orderBy(desc(speakingAttempts.createdAt))
    .limit(limit);
  return rows;
}

export async function getTopWeaknesses(userId: string, limit = 4): Promise<string[]> {
  const rows = await db
    .select({ weaknesses: speakingEvaluations.weaknesses })
    .from(speakingEvaluations)
    .innerJoin(speakingAttempts, eq(speakingAttempts.id, speakingEvaluations.attemptId))
    .where(eq(speakingAttempts.userId, userId))
    .orderBy(desc(speakingEvaluations.createdAt))
    .limit(10);

  const counts = new Map<string, number>();
  for (const row of rows) {
    for (const w of row.weaknesses ?? []) {
      counts.set(w, (counts.get(w) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w);
}

export interface NextMission {
  questionId: string | null;
  topicName: string;
  missionNumber: number;
}

export async function getNextMission(userId: string, preferredTopics: string[]): Promise<NextMission> {
  const attemptedRows = await db
    .select({ questionId: speakingAttempts.questionId })
    .from(speakingAttempts)
    .where(eq(speakingAttempts.userId, userId));
  const attemptedIds = attemptedRows.map((r) => r.questionId);

  const [profileRow] = await db
    .select({ totalAnswers: userProfiles.totalAnswers })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId));
  const missionNumber = Math.min(365, (profileRow?.totalAnswers ?? 0) + 1);

  const whereClause =
    attemptedIds.length > 0
      ? and(eq(questions.part, "PART1"), notInArray(questions.id, attemptedIds))
      : eq(questions.part, "PART1");

  const candidates = await db
    .select({ id: questions.id, topicName: topics.name, topicSlug: topics.slug })
    .from(questions)
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .where(whereClause)
    .limit(50);

  if (candidates.length === 0) {
    // Every Part 1 question has been attempted — recycle from the top.
    const [fallback] = await db
      .select({ id: questions.id, topicName: topics.name })
      .from(questions)
      .innerJoin(topics, eq(topics.id, questions.topicId))
      .where(eq(questions.part, "PART1"))
      .orderBy(sql`random()`)
      .limit(1);
    return { questionId: fallback?.id ?? null, topicName: fallback?.topicName ?? "General", missionNumber };
  }

  const preferred = candidates.find((c) => preferredTopics.includes(c.topicName));
  const chosen = preferred ?? candidates[0];
  return { questionId: chosen.id, topicName: chosen.topicName, missionNumber };
}
