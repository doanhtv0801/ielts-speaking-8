import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface RecentScoreRow {
  id: string;
  questionText: string;
  overallBand: number;
  createdAt: Date;
}

function bandVariant(band: number): "success" | "secondary" | "warning" {
  if (band >= 7) return "success";
  if (band >= 6) return "secondary";
  return "warning";
}

export function RecentScoresCard({ rows }: { rows: RecentScoreRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent Scores</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">Your recent attempts will show up here.</p>
        ) : (
          rows.map((r) => (
            <Link
              key={r.id}
              href={`/practice/result/${r.id}`}
              className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-secondary"
            >
              <span className="truncate text-foreground/90">{r.questionText}</span>
              <Badge variant={bandVariant(r.overallBand)} className="shrink-0">
                {r.overallBand.toFixed(1)}
              </Badge>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}
