"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SaveVocabularyButton } from "@/components/practice/save-vocabulary-button";
import { Sparkles } from "lucide-react";
import type { UsefulExpression } from "@/lib/ai/types";

export function CompareAnswers({
  yourAnswer,
  improvedAnswer,
  band8Answer,
  usefulExpressions,
}: {
  yourAnswer: string;
  improvedAnswer: string;
  band8Answer: string;
  usefulExpressions: UsefulExpression[];
}) {
  const [open, setOpen] = useState<UsefulExpression | null>(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-status-good" />
          Band 8 Upgrade
        </CardTitle>
        <CardDescription>Learn the language, not the answer — compare, don&apos;t memorize.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border p-3">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Your Answer</p>
            <p className="text-sm">{yourAnswer}</p>
          </div>
          <div className="rounded-lg border border-border bg-secondary/50 p-3">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Improved Answer</p>
            <p className="text-sm">{improvedAnswer}</p>
          </div>
          <div className="rounded-lg border border-status-good/40 bg-status-good/10 p-3">
            <p className="mb-1.5 text-xs font-medium text-status-good">Band 8 Answer</p>
            <p className="text-sm">{band8Answer}</p>
          </div>
        </div>

        {usefulExpressions.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Tap an expression to learn it</p>
            <div className="flex flex-wrap gap-2">
              {usefulExpressions.map((e, i) => (
                <Badge
                  key={i}
                  variant="success"
                  className="cursor-pointer px-2.5 py-1 text-sm"
                  onClick={() => setOpen(e)}
                >
                  {e.phrase}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent>
          {open && (
            <>
              <DialogHeader>
                <DialogTitle>{open.phrase}</DialogTitle>
                {open.ipa && <DialogDescription className="font-mono">{open.ipa}</DialogDescription>}
              </DialogHeader>
              <p className="text-sm">{open.meaning}</p>
              {open.example && <p className="text-sm text-muted-foreground italic">&ldquo;{open.example}&rdquo;</p>}
              <SaveVocabularyButton phrase={open.phrase} meaning={open.meaning} ipa={open.ipa} example={open.example} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
