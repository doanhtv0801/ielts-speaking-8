import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getQuestionById, getAttemptsForQuestion } from "@/lib/data/practice";
import { QuestionCard } from "@/components/practice/question-card";
import { PracticeSession } from "@/components/practice/practice-session";
import { Badge } from "@/components/ui/badge";

export default async function PracticeQuestionPage(props: PageProps<"/practice/[questionId]">) {
  const { questionId } = await props.params;
  const session = await auth();
  const userId = session!.user!.id!;

  const question = await getQuestionById(questionId);
  if (!question) notFound();

  const attempts = await getAttemptsForQuestion(userId, questionId);
  const attemptNumber = attempts.length + 1;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">
          {attemptNumber > 1 ? `Attempt ${attemptNumber}` : "Practice"}
        </h1>
        {attempts.length > 0 && (
          <Badge variant="secondary">
            Best so far: {Math.max(...attempts.map((a) => a.overallBand)).toFixed(1)}
          </Badge>
        )}
      </div>

      <QuestionCard text={question.text} part={question.part} topicName={question.topicName} cueCardPoints={question.cueCardPoints} />

      <PracticeSession questionId={questionId} />
    </div>
  );
}
