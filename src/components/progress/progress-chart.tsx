"use client";
import { useMemo, useState } from "react";
import { useTheme } from "next-themes";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { BandHistoryPoint } from "@/lib/data/progress";

const RANGE_OPTIONS = [
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "all", label: "All time" },
] as const;

// Validated categorical palette slots 1/3/2 (see dataviz skill palette.md) —
// same hues as --band-fluency/--band-lexical/--band-grammar in globals.css.
const SERIES = [
  { key: "fluencyBand" as const, label: "Fluency", light: "#2a78d6", dark: "#3987e5" },
  { key: "lexicalBand" as const, label: "Lexical Resource", light: "#1baf7a", dark: "#199e70" },
  { key: "grammarBand" as const, label: "Grammar", light: "#eb6834", dark: "#d95926" },
];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-medium text-foreground">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-1.5 text-muted-foreground">
          <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
          {p.name}: <span className="font-medium text-foreground">{p.value.toFixed(1)}</span>
        </p>
      ))}
    </div>
  );
}

export function ProgressChart({ history }: { history: BandHistoryPoint[] }) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [range, setRange] = useState<(typeof RANGE_OPTIONS)[number]["key"]>("30");

  const filtered = useMemo(() => {
    if (range === "all") return history;
    const days = Number(range);
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return history.filter((h) => new Date(h.date).getTime() >= cutoff);
  }, [history, range]);

  const chartData = filtered.map((h, i) => ({
    ...h,
    label: `#${i + 1}`,
  }));

  const gridColor = isDark ? "#2c2c2a" : "#e1e0d9";
  const axisColor = isDark ? "#898781" : "#898781";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Band Progress</CardTitle>
        <div className="flex gap-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setRange(opt.key)}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                range === opt.key ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {/* Legend — dot + muted text, never colored text (dataviz: text wears text tokens) */}
        <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
          {SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: isDark ? s.dark : s.light }} />
              {s.label}
            </span>
          ))}
        </div>

        {chartData.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            No attempts in this range yet — practice a question to start your trend.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={gridColor} vertical={false} />
              <XAxis dataKey="label" stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 9]} ticks={[0, 3, 6, 9]} stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip content={<CustomTooltip />} />
              {SERIES.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={isDark ? s.dark : s.light}
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 2, stroke: isDark ? "#1a1a19" : "#fcfcfb" }}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: isDark ? "#1a1a19" : "#fcfcfb" }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
