import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import { bandLabel } from "@/lib/utils";

export function BandScoreCard({ current, target }: { current: number; target: number }) {
  const pct = Math.min(100, Math.round((current / target) * 100));
  return (
    <Card>
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            Current Estimated Speaking Band
            <Tooltip>
              <TooltipTrigger>
                <Info className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent>
                This is an AI-generated estimate for practice purposes and is not an official IELTS result.
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-5xl font-semibold tracking-tight">{current.toFixed(1)}</span>
            <span className="text-sm font-medium text-muted-foreground">{bandLabel(current)}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2 sm:max-w-xs">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress to target</span>
            <span className="font-medium">
              {current.toFixed(1)} <span className="text-muted-foreground">→</span> {target.toFixed(1)}
            </span>
          </div>
          <Progress value={pct} />
        </div>
      </CardContent>
    </Card>
  );
}
