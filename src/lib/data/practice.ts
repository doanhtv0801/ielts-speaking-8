import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { questions, topics, speakingAttempts, speakingEvaluations, transcripts } from "@/lib/db/schema";

export interface QuestionListRow {
  id: string;
  text: string;
  part: "PART1" | "PART2" | "PART3";
  difficulty: string;
  topicName: string;
  topicSlug: string;
  bestBand: number | null;
  attemptCount: number;
}

export async function listQuestions(userId: string, part: "PART1" | "PART2" | "PART3" = "PART1"): Promise<QuestionListRow[]> {
  const rows = await db
    .select({
      id: questions.id,
      text: questions.text,
      part: questions.part,
      difficulty: questions.difficulty,
      topicName: topics.name,
      topicSlug: topics.slug,
      bestBand: sql<number | null>`max(${speakingEvaluations.overallBand})`,
      attemptCount: sql<number>`count(${speakingAttempts.id})`,
    })
    .from(questions)
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .leftJoin(
      speakingAttempts,
      and(eq(speakingAttempts.questionId, questions.id), eq(speakingAttempts.userId, userId))
    )
    .leftJoin(speakingEvaluations, eq(speakingEvaluations.attemptId, speakingAttempts.id))
    .where(eq(questions.part, part))
    .groupBy(questions.id, topics.name, topics.slug, topics.order)
    .orderBy(topics.order, questions.id);

  return rows.map((r) => ({ ...r, attemptCount: Number(r.attemptCount) }));
}

export async function getQuestionById(questionId: string) {
  const [row] = await db
    .select({
      id: questions.id,
      text: questions.text,
      part: questions.part,
      cueCardPoints: questions.cueCardPoints,
      difficulty: questions.difficulty,
      followUpQuestions: questions.followUpQuestions,
      suggestedVocabulary: questions.suggestedVocabulary,
      topicName: topics.name,
      topicSlug: topics.slug,
    })
    .from(questions)
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .where(eq(questions.id, questionId));
  return row ?? null;
}

export async function getAttemptsForQuestion(userId: string, questionId: string) {
  const rows = await db
    .select({
      id: speakingAttempts.id,
      attemptNumber: speakingAttempts.attemptNumber,
      createdAt: speakingAttempts.createdAt,
      overallBand: speakingEvaluations.overallBand,
      fluencyBand: speakingEvaluations.fluencyBand,
      lexicalBand: speakingEvaluations.lexicalBand,
      grammarBand: speakingEvaluations.grammarBand,
      weaknesses: speakingEvaluations.weaknesses,
    })
    .from(speakingAttempts)
    .innerJoin(speakingEvaluations, eq(speakingEvaluations.attemptId, speakingAttempts.id))
    .where(and(eq(speakingAttempts.userId, userId), eq(speakingAttempts.questionId, questionId)))
    .orderBy(speakingAttempts.attemptNumber);
  return rows;
}

export async function getAttemptResult(attemptId: string, userId: string) {
  const [row] = await db
    .select({
      attempt: speakingAttempts,
      transcript: transcripts,
      evaluation: speakingEvaluations,
      question: questions,
      topicName: topics.name,
    })
    .from(speakingAttempts)
    .innerJoin(transcripts, eq(transcripts.attemptId, speakingAttempts.id))
    .innerJoin(speakingEvaluations, eq(speakingEvaluations.attemptId, speakingAttempts.id))
    .innerJoin(questions, eq(questions.id, speakingAttempts.questionId))
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .where(and(eq(speakingAttempts.id, attemptId), eq(speakingAttempts.userId, userId)));
  return row ?? null;
}

export async function getPreviousAttemptsWithTranscript(userId: string, questionId: string) {
  const rows = await db
    .select({
      transcriptText: transcripts.text,
      overallBand: speakingEvaluations.overallBand,
      attemptNumber: speakingAttempts.attemptNumber,
    })
    .from(speakingAttempts)
    .innerJoin(transcripts, eq(transcripts.attemptId, speakingAttempts.id))
    .innerJoin(speakingEvaluations, eq(speakingEvaluations.attemptId, speakingAttempts.id))
    .where(and(eq(speakingAttempts.userId, userId), eq(speakingAttempts.questionId, questionId)))
    .orderBy(speakingAttempts.attemptNumber);
  return rows;
}
