import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const MASTERY_VARIANT: Record<string, "secondary" | "success" | "warning" | "outline"> = {
  NEW: "outline",
  LEARNING: "warning",
  CAN_RECOGNIZE: "secondary",
  CAN_USE: "success",
  MASTERED: "success",
};

export interface VocabularyItem {
  id: string;
  phrase: string;
  ipa: string | null;
  meaning: string;
  example: string | null;
  isCollocation: boolean;
  timesUsed: number;
  isActive: boolean;
  masteryLevel: string;
  favorite: boolean;
}

export function VocabularyCard({ item }: { item: VocabularyItem }) {
  return (
    <Card className="py-4">
      <CardContent className="flex flex-col gap-1.5 px-4">
        <div className="flex items-center justify-between">
          <p className="font-medium">{item.phrase}</p>
          <Star className={cn("size-4", item.favorite ? "fill-status-warning text-status-warning" : "text-muted-foreground/40")} />
        </div>
        {item.ipa && <p className="font-mono text-xs text-muted-foreground">{item.ipa}</p>}
        <p className="text-sm text-muted-foreground">{item.meaning}</p>
        {item.example && <p className="text-sm italic text-muted-foreground">&ldquo;{item.example}&rdquo;</p>}
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <Badge variant={MASTERY_VARIANT[item.masteryLevel] ?? "outline"} className="text-[10px]">
            {item.masteryLevel.replace("_", " ")}
          </Badge>
          <Badge variant={item.isActive ? "success" : "outline"} className="text-[10px]">
            {item.isActive ? "Active" : "Passive"} · used {item.timesUsed}×
          </Badge>
          {item.isCollocation && <Badge variant="secondary" className="text-[10px]">Collocation</Badge>}
        </div>
      </CardContent>
    </Card>
  );
}
