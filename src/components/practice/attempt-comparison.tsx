import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AttemptSummary {
  attemptNumber: number;
  overallBand: number;
  fluencyBand: number;
  lexicalBand: number;
  grammarBand: number;
  weaknesses: string[];
}

function DeltaIcon({ delta }: { delta: number }) {
  if (delta > 0) return <TrendingUp className="size-3.5 text-status-good" />;
  if (delta < 0) return <TrendingDown className="size-3.5 text-status-critical" />;
  return <Minus className="size-3.5 text-muted-foreground" />;
}

export function AttemptComparison({ previous, current }: { previous: AttemptSummary; current: AttemptSummary }) {
  const improvements: string[] = [];
  if (current.grammarBand > previous.grammarBand) improvements.push("Fewer grammar mistakes");
  if (current.lexicalBand > previous.lexicalBand) improvements.push("Wider, more natural vocabulary");
  if (current.fluencyBand > previous.fluencyBand) improvements.push("Smoother fluency and flow");
  if (current.overallBand > previous.overallBand && improvements.length === 0) improvements.push("Small overall improvement");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Attempt Comparison</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-center gap-6">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Attempt {previous.attemptNumber}</p>
            <p className="text-2xl font-semibold text-muted-foreground">{previous.overallBand.toFixed(1)}</p>
          </div>
          <DeltaIcon delta={current.overallBand - previous.overallBand} />
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Attempt {current.attemptNumber}</p>
            <p className={cn("text-2xl font-semibold", current.overallBand > previous.overallBand && "text-status-good")}>
              {current.overallBand.toFixed(1)}
            </p>
          </div>
        </div>

        {improvements.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Improvements</p>
            <ul className="flex flex-col gap-1 text-sm">
              {improvements.map((s, i) => (
                <li key={i} className="flex gap-2 text-status-good">
                  ✓ <span className="text-foreground">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {current.weaknesses.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Still improve</p>
            <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
              {current.weaknesses.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
