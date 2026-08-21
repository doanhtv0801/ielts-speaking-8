import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export function WeaknessCard({ weaknesses }: { weaknesses: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="size-4 text-status-serious" />
          What&apos;s holding you back from Band 8
        </CardTitle>
        <CardDescription>Based on your last few speaking attempts.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {weaknesses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Complete a few practice questions and we&apos;ll surface specific, actionable patterns here.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {weaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-status-serious" />
                {w}
              </li>
            ))}
          </ul>
        )}
        <Button asChild variant="outline" className="w-fit">
          <Link href="/practice">Practice my weaknesses</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
