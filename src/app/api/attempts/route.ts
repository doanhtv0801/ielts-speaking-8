import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { speakingAttempts, transcripts, speakingEvaluations } from "@/lib/db/schema";
import { newId } from "@/lib/db/id";
import { CreateAttemptSchema } from "@/lib/validations/attempts";
import { getQuestionById, getPreviousAttemptsWithTranscript } from "@/lib/data/practice";
import { analyzeTranscript } from "@/lib/transcript-analysis";
import { getAIProvider } from "@/lib/ai";
import { applyAttemptSideEffects } from "@/lib/data/record-attempt";

// AI evaluation calls run only here — server-side, authenticated, rate-limit
// point for the future (spec sections 61-62: usage tracking / daily limits
// would hook in right after the auth check, before calling the provider).
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = CreateAttemptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { questionId, transcript, durationSec } = parsed.data;

  const question = await getQuestionById(questionId);
  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const wordCount = transcript.split(/\s+/).filter(Boolean).length;
  const fluencyMetrics = analyzeTranscript(transcript, durationSec);
  const previousAttempts = await getPreviousAttemptsWithTranscript(userId, questionId);
  const attemptNumber = previousAttempts.length + 1;

  const provider = getAIProvider();
  let evaluation;
  try {
    evaluation = await provider.evaluateAnswer({
      questionText: question.text,
      questionPart: question.part,
      cueCardPoints: question.cueCardPoints,
      transcript,
      durationSec,
      wordCount,
      fluencyMetrics,
      previousAttempts: previousAttempts.map((a) => ({
        transcript: a.transcriptText,
        overallBand: a.overallBand,
      })),
    });
  } catch (err) {
    console.error("[api/attempts] AI evaluation failed", err);
    return NextResponse.json(
      { error: "The evaluation service is temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }

  const attemptId = newId();

  await db.transaction(async (tx) => {
    await tx.insert(speakingAttempts).values({
      id: attemptId,
      userId,
      questionId,
      durationSec: Math.round(durationSec),
      wordCount,
      attemptNumber,
    });

    await tx.insert(transcripts).values({
      id: newId(),
      attemptId,
      text: transcript,
      fillers: fluencyMetrics.fillerCounts,
      pauses: { longPauseCount: fluencyMetrics.longPauseCount },
      wpm: fluencyMetrics.wpm,
    });

    await tx.insert(speakingEvaluations).values({
      id: newId(),
      attemptId,
      overallBand: evaluation.overallBand,
      fluencyBand: evaluation.fluency.score,
      lexicalBand: evaluation.lexicalResource.score,
      grammarBand: evaluation.grammar.score,
      pronunciationBand: evaluation.pronunciation.score,
      fluencyFeedback: evaluation.fluency,
      lexicalFeedback: evaluation.lexicalResource,
      grammarFeedback: evaluation.grammar,
      pronunciationFeedback: evaluation.pronunciation,
      sentenceIssues: evaluation.sentenceIssues,
      correctedAnswer: evaluation.correctedAnswer,
      band8Answer: evaluation.band8Answer,
      usefulExpressions: evaluation.usefulExpressions,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      nextFocus: evaluation.nextFocus,
      answerDevelopment: evaluation.answerDevelopment.level,
      aiProvider: provider.name,
    });
  });

  await applyAttemptSideEffects(userId, evaluation, durationSec, wordCount);

  return NextResponse.json({ attemptId });
}
