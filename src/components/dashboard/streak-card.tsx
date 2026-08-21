import { Card, CardContent } from "@/components/ui/card";
import { Flame, Clock, MessageSquareText } from "lucide-react";
import { formatSeconds } from "@/lib/utils";

export function StreakCard({
  currentStreak,
  secondsToday,
  totalAnswers,
  totalWordsSpoken,
}: {
  currentStreak: number;
  secondsToday: number;
  totalAnswers: number;
  totalWordsSpoken: number;
}) {
  const items = [
    { icon: Flame, label: "Day Streak", value: `${currentStreak}` },
    { icon: Clock, label: "Speaking Time Today", value: formatSeconds(secondsToday) },
    { icon: MessageSquareText, label: "Answers Given", value: totalAnswers.toLocaleString() },
  ];
  return (
    <Card>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {items.map((it) => (
          <div key={it.label} className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-secondary">
              <it.icon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-xl font-semibold leading-none">{it.value}</p>
              <p className="text-xs text-muted-foreground">{it.label}</p>
            </div>
          </div>
        ))}
      </CardContent>
      <CardContent className="pt-0">
        <p className="text-xs text-muted-foreground">{totalWordsSpoken.toLocaleString()} words spoken in total</p>
      </CardContent>
    </Card>
  );
}
