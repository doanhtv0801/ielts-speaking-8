import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { LucideIcon } from "lucide-react";

export function ComingSoon({
  icon: Icon,
  title,
  description,
  phase = "Phase 2",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  phase?: string;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary">
        <Icon className="size-6 text-muted-foreground" />
      </div>
      <Badge variant="secondary">{phase}</Badge>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <Card className="mt-2 w-full">
        <CardContent className="text-sm text-muted-foreground">{description}</CardContent>
      </Card>
    </div>
  );
}
