import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles } from "lucide-react";

export function MissionCard({
  missionNumber,
  topicName,
  questionId,
  estimatedMinutes = 15,
}: {
  missionNumber: number;
  topicName: string;
  questionId: string | null;
  estimatedMinutes?: number;
}) {
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-accent/60 to-card">
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="size-3" /> Mission {String(missionNumber).padStart(3, "0")}
            </Badge>
            <span className="text-xs text-muted-foreground">~{estimatedMinutes} min</span>
          </div>
          <h3 className="mt-2 text-xl font-semibold">{topicName}</h3>
          <p className="text-sm text-muted-foreground">Good evening. Ready for today&apos;s speaking mission?</p>
        </div>
        <Button asChild size="lg" className="w-full sm:w-auto" disabled={!questionId}>
          <Link href={questionId ? `/practice/${questionId}` : "/practice"}>
            Start Mission <ArrowRight className="size-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
