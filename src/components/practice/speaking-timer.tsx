import { formatMMSS } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function SpeakingTimer({
  seconds,
  warnAfter,
  className,
}: {
  seconds: number;
  warnAfter?: number;
  className?: string;
}) {
  const warn = warnAfter !== undefined && seconds >= warnAfter;
  return (
    <span
      className={cn(
        "font-mono text-2xl font-semibold tabular-nums",
        warn ? "text-status-serious" : "text-foreground",
        className
      )}
    >
      {formatMMSS(seconds)}
    </span>
  );
}
