"use client";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type IssueCategory = "grammar" | "vocabulary" | "filler" | "good" | "band8";

export const CATEGORY_STYLE: Record<IssueCategory, string> = {
  grammar: "bg-status-critical/15 text-status-critical decoration-status-critical",
  vocabulary: "bg-status-serious/15 text-status-serious decoration-status-serious",
  filler: "bg-status-warning/20 text-warning-foreground decoration-status-warning",
  good: "bg-band-fluency/15 decoration-band-fluency",
  band8: "bg-status-good/15 text-status-good decoration-status-good",
};

export const CATEGORY_LABEL: Record<IssueCategory, string> = {
  grammar: "Grammar error",
  vocabulary: "Unnatural vocabulary",
  filler: "Repetition / filler",
  good: "Good expression",
  band8: "Band 8 expression",
};

export function ErrorHighlight({
  text,
  category,
  problem,
  suggestion,
}: {
  text: string;
  category: IssueCategory;
  problem?: string;
  suggestion?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <mark className={cn("cursor-help rounded px-0.5 underline decoration-2 decoration-dotted", CATEGORY_STYLE[category])}>
          {text}
        </mark>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-medium">{CATEGORY_LABEL[category]}</p>
        {problem && <p className="mt-0.5 opacity-90">{problem}</p>}
        {suggestion && <p className="mt-0.5 opacity-90">→ {suggestion}</p>}
      </TooltipContent>
    </Tooltip>
  );
}

export function IssueLegend() {
  const items: IssueCategory[] = ["grammar", "vocabulary", "filler", "good", "band8"];
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {items.map((c) => (
        <span key={c} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-full", CATEGORY_STYLE[c].split(" ")[0])} />
          {CATEGORY_LABEL[c]}
        </span>
      ))}
    </div>
  );
}
