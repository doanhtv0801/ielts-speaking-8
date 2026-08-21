import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function QuestionCard({
  text,
  part,
  topicName,
  cueCardPoints,
}: {
  text: string;
  part: "PART1" | "PART2" | "PART3";
  topicName: string;
  cueCardPoints?: string[];
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Badge>{part === "PART1" ? "Part 1" : part === "PART2" ? "Part 2 · Cue Card" : "Part 3"}</Badge>
          <Badge variant="outline">{topicName}</Badge>
        </div>
        <p className="text-xl font-medium leading-snug">{text}</p>
        {cueCardPoints && cueCardPoints.length > 0 && (
          <div className="mt-1 rounded-lg bg-secondary/60 p-4">
            <p className="mb-1.5 text-sm font-medium text-muted-foreground">You should say:</p>
            <ul className="flex flex-col gap-1 text-sm">
              {cueCardPoints.map((p, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-muted-foreground">•</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
