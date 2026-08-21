import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { speakingAttempts, speakingEvaluations } from "@/lib/db/schema";

export interface BandHistoryPoint {
  date: string;
  overallBand: number;
  fluencyBand: number;
  lexicalBand: number;
  grammarBand: number;
}

export async function getBandHistory(userId: string): Promise<BandHistoryPoint[]> {
  const rows = await db
    .select({
      createdAt: speakingAttempts.createdAt,
      overallBand: speakingEvaluations.overallBand,
      fluencyBand: speakingEvaluations.fluencyBand,
      lexicalBand: speakingEvaluations.lexicalBand,
      grammarBand: speakingEvaluations.grammarBand,
    })
    .from(speakingAttempts)
    .innerJoin(speakingEvaluations, eq(speakingEvaluations.attemptId, speakingAttempts.id))
    .where(eq(speakingAttempts.userId, userId))
    .orderBy(asc(speakingAttempts.createdAt));

  return rows.map((r) => ({
    date: r.createdAt.toISOString(),
    overallBand: r.overallBand,
    fluencyBand: r.fluencyBand,
    lexicalBand: r.lexicalBand,
    grammarBand: r.grammarBand,
  }));
}
