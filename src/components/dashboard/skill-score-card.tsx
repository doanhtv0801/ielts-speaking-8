import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const SKILLS = [
  { key: "fluency", label: "Fluency", colorVar: "var(--band-fluency)" },
  { key: "lexical", label: "Lexical Resource", colorVar: "var(--band-lexical)" },
  { key: "grammar", label: "Grammar", colorVar: "var(--band-grammar)" },
  { key: "pronunciation", label: "Pronunciation", colorVar: "var(--band-pronunciation)" },
] as const;

export function SkillScoreCard({
  scores,
}: {
  scores: { fluency: number; lexical: number; grammar: number; pronunciation: number | null };
}) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {SKILLS.map((s) => {
        const value = scores[s.key];
        return (
          <Card key={s.key} className="py-4">
            <CardContent className="px-4">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span className="size-2 rounded-full" style={{ backgroundColor: s.colorVar }} />
                {s.label}
              </div>
              <div className={cn("mt-1.5 text-2xl font-semibold", value === null && "text-muted-foreground")}>
                {value === null ? "—" : value.toFixed(1)}
              </div>
              {value === null && <p className="mt-0.5 text-[11px] text-muted-foreground">Needs audio analysis</p>}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
