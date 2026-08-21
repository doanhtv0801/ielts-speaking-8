import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getAttemptResult, getAttemptsForQuestion } from "@/lib/data/practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TranscriptViewer } from "@/components/practice/transcript-viewer";
import { FeedbackPanel } from "@/components/practice/feedback-panel";
import { CompareAnswers } from "@/components/practice/band8-answer";
import { AttemptComparison } from "@/components/practice/attempt-comparison";
import { Info, RotateCcw } from "lucide-react";
import type { EvaluationResult } from "@/lib/ai/types";
import type { IssueCategory } from "@/components/practice/error-highlight";

export default async function AttemptResultPage(props: PageProps<"/practice/result/[attemptId]">) {
  const { attemptId } = await props.params;
  const session = await auth();
  const userId = session!.user!.id!;

  const row = await getAttemptResult(attemptId, userId);
  if (!row) notFound();

  const { attempt, transcript, evaluation, question, topicName } = row;

  const evalResult: EvaluationResult = {
    overallBand: evaluation.overallBand,
    fluency: evaluation.fluencyFeedback as EvaluationResult["fluency"],
    lexicalResource: evaluation.lexicalFeedback as EvaluationResult["lexicalResource"],
    grammar: evaluation.grammarFeedback as EvaluationResult["grammar"],
    pronunciation: (evaluation.pronunciationFeedback as EvaluationResult["pronunciation"]) ?? {
      score: null,
      issues: [],
      fromAudioAnalysis: false,
    },
    sentenceIssues: evaluation.sentenceIssues as EvaluationResult["sentenceIssues"],
    answerDevelopment: { level: evaluation.answerDevelopment as "weak" | "adequate" | "strong", note: "" },
    correctedAnswer: evaluation.correctedAnswer,
    band8Answer: evaluation.band8Answer,
    usefulExpressions: evaluation.usefulExpressions as EvaluationResult["usefulExpressions"],
    strengths: evaluation.strengths,
    weaknesses: evaluation.weaknesses,
    nextFocus: evaluation.nextFocus,
  };

  const allAttempts = await getAttemptsForQuestion(userId, attempt.questionId);
  const currentIndex = allAttempts.findIndex((a) => a.id === attempt.id);
  const previous = currentIndex > 0 ? allAttempts[currentIndex - 1] : null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">
            {topicName} · Attempt {attempt.attemptNumber}
          </p>
          <h1 className="text-lg font-medium">{question.text}</h1>
        </div>
      </div>

      <Card className="border-primary/20">
        <CardContent className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              Estimated Band
              <Tooltip>
                <TooltipTrigger><Info className="size-3.5" /></TooltipTrigger>
                <TooltipContent>
                  This is an AI-generated estimate for practice purposes and is not an official IELTS result.
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="text-4xl font-semibold">{evaluation.overallBand.toFixed(1)}</p>
          </div>
          <Badge variant="secondary">{evaluation.aiProvider} evaluation</Badge>
        </CardContent>
      </Card>

      <TranscriptViewer
        transcript={transcript.text}
        issues={(evalResult.sentenceIssues as Array<{ span: string; category: IssueCategory; problem?: string; suggestion?: string }>) ?? []}
      />

      <FeedbackPanel evaluation={evalResult} />

      <CompareAnswers
        yourAnswer={transcript.text}
        improvedAnswer={evaluation.correctedAnswer}
        band8Answer={evaluation.band8Answer}
        usefulExpressions={evalResult.usefulExpressions}
      />

      {previous && (
        <AttemptComparison
          previous={{
            attemptNumber: previous.attemptNumber,
            overallBand: previous.overallBand,
            fluencyBand: previous.fluencyBand,
            lexicalBand: previous.lexicalBand,
            grammarBand: previous.grammarBand,
            weaknesses: previous.weaknesses ?? [],
          }}
          current={{
            attemptNumber: attempt.attemptNumber,
            overallBand: evaluation.overallBand,
            fluencyBand: evaluation.fluencyBand,
            lexicalBand: evaluation.lexicalBand,
            grammarBand: evaluation.grammarBand,
            weaknesses: evaluation.weaknesses,
          }}
        />
      )}

      <div className="flex gap-3 pb-6">
        <Button asChild size="lg" className="flex-1">
          <Link href={`/practice/${attempt.questionId}`}>
            <RotateCcw className="size-4" /> Try Again
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="flex-1">
          <Link href="/practice">More Questions</Link>
        </Button>
      </div>
    </div>
  );
}
