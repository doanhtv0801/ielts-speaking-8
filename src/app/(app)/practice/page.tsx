import Link from "next/link";
import { auth } from "@/auth";
import { listQuestions } from "@/lib/data/practice";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, ChevronRight } from "lucide-react";

const DIFFICULTY_VARIANT: Record<string, "secondary" | "success" | "warning" | "destructive"> = {
  EASY: "success",
  MEDIUM: "secondary",
  ADVANCED: "warning",
  BAND8_CHALLENGE: "destructive",
};

export default async function PracticePage() {
  const session = await auth();
  const questions = await listQuestions(session!.user!.id!, "PART1");

  const byTopic = new Map<string, typeof questions>();
  for (const q of questions) {
    byTopic.set(q.topicName, [...(byTopic.get(q.topicName) ?? []), q]);
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Practice — Part 1</h1>
        <p className="text-muted-foreground">Pick a question. Speak first, read feedback after.</p>
      </div>

      {questions.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">
            No questions are seeded yet. Run the seed script to populate the question bank.
          </CardContent>
        </Card>
      ) : (
        [...byTopic.entries()].map(([topicName, qs]) => (
          <div key={topicName}>
            <h2 className="mb-2 px-1 text-sm font-medium text-muted-foreground">{topicName}</h2>
            <div className="flex flex-col gap-2">
              {qs.map((q) => (
                <Link key={q.id} href={`/practice/${q.id}`}>
                  <Card className="py-4 transition-colors hover:bg-secondary/60">
                    <CardContent className="flex items-center justify-between gap-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-secondary">
                          <Mic className="size-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{q.text}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <Badge variant={DIFFICULTY_VARIANT[q.difficulty] ?? "secondary"} className="text-[10px]">
                              {q.difficulty.replace("_", " ")}
                            </Badge>
                            {q.attemptCount > 0 && (
                              <span className="text-xs text-muted-foreground">
                                Best: {q.bestBand?.toFixed(1)} · {q.attemptCount} attempt{q.attemptCount > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
