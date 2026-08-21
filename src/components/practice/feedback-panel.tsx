import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Lightbulb } from "lucide-react";
import type { EvaluationResult } from "@/lib/ai/types";
import { cn } from "@/lib/utils";

const SKILL_META = {
  fluency: { label: "Fluency and Coherence", colorVar: "var(--band-fluency)" },
  lexicalResource: { label: "Lexical Resource", colorVar: "var(--band-lexical)" },
  grammar: { label: "Grammatical Range and Accuracy", colorVar: "var(--band-grammar)" },
} as const;

function SkillBlock({
  label,
  colorVar,
  score,
  strengths,
  issues,
  suggestions,
}: {
  label: string;
  colorVar: string;
  score: number;
  strengths: string[];
  issues: string[];
  suggestions: string[];
}) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: colorVar }} />
          {label}
        </div>
        <Badge variant="outline" className="text-sm font-semibold">{score.toFixed(1)}</Badge>
      </div>
      {strengths.map((s, i) => (
        <p key={`s${i}`} className="flex gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-status-good" /> {s}
        </p>
      ))}
      {issues.map((s, i) => (
        <p key={`i${i}`} className="flex gap-2 text-sm text-muted-foreground">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-status-serious" /> {s}
        </p>
      ))}
      {suggestions.map((s, i) => (
        <p key={`g${i}`} className="flex gap-2 text-sm text-muted-foreground">
          <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-status-warning" /> {s}
        </p>
      ))}
    </div>
  );
}

export function FeedbackPanel({ evaluation }: { evaluation: EvaluationResult }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Score Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <SkillBlock
          label={SKILL_META.fluency.label}
          colorVar={SKILL_META.fluency.colorVar}
          score={evaluation.fluency.score}
          strengths={evaluation.fluency.strengths}
          issues={evaluation.fluency.issues}
          suggestions={evaluation.fluency.suggestions}
        />
        <SkillBlock
          label={SKILL_META.lexicalResource.label}
          colorVar={SKILL_META.lexicalResource.colorVar}
          score={evaluation.lexicalResource.score}
          strengths={evaluation.lexicalResource.strengths}
          issues={evaluation.lexicalResource.issues}
          suggestions={evaluation.lexicalResource.suggestions}
        />
        <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: SKILL_META.grammar.colorVar }} />
              {SKILL_META.grammar.label}
            </div>
            <Badge variant="outline" className="text-sm font-semibold">{evaluation.grammar.score.toFixed(1)}</Badge>
          </div>
          {evaluation.grammar.errors.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recurring grammar errors detected this time.</p>
          ) : (
            evaluation.grammar.errors.map((e, i) => (
              <div key={i} className="rounded-md bg-secondary/60 p-2.5 text-sm">
                <p>
                  <span className="text-status-critical line-through">{e.original}</span>{" "}
                  <span className="text-muted-foreground">→</span>{" "}
                  <span className="font-medium text-status-good">{e.correction}</span>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{e.problem}</p>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Pronunciation</span>
            {evaluation.pronunciation.score ? (
              <Badge variant="outline" className="text-sm font-semibold">{evaluation.pronunciation.score.toFixed(1)}</Badge>
            ) : (
              <Badge variant="secondary">Needs audio analysis</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {evaluation.pronunciation.fromAudioAnalysis
              ? evaluation.pronunciation.issues.join(" ")
              : "Text transcripts alone can't assess pronunciation — this unlocks once an audio-analysis provider is connected (see Pronunciation Lab, Phase 3)."}
          </p>
        </div>

        <div
          className={cn(
            "flex flex-col gap-1 rounded-lg p-4 text-sm",
            evaluation.answerDevelopment.level === "weak" && "bg-status-serious/10",
            evaluation.answerDevelopment.level === "strong" && "bg-status-good/10",
            evaluation.answerDevelopment.level === "adequate" && "bg-secondary/60"
          )}
        >
          <p className="font-medium">
            Answer Development: {evaluation.answerDevelopment.level === "weak" ? "Weak" : evaluation.answerDevelopment.level === "strong" ? "Strong" : "Adequate"}
          </p>
          <p className="text-muted-foreground">{evaluation.answerDevelopment.note}</p>
        </div>
      </CardContent>
    </Card>
  );
}
