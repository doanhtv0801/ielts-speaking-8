"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Target } from "lucide-react";

const TOPICS = [
  "Hometown", "Work", "Technology", "Education", "Travel", "Food", "Environment",
  "Health", "Family", "Books", "Music", "Social Media", "Culture", "Nature", "Society",
];

const WEAK_SKILLS = [
  { value: "FLUENCY", label: "Fluency & Coherence" },
  { value: "VOCABULARY", label: "Lexical Resource" },
  { value: "GRAMMAR", label: "Grammatical Range & Accuracy" },
  { value: "PRONUNCIATION", label: "Pronunciation" },
  { value: "IDEA_DEVELOPMENT", label: "Idea Development" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [targetBand, setTargetBand] = useState("8");
  const [currentBandEst, setCurrentBandEst] = useState("6");
  const [dailyStudyMinutes, setDailyStudyMinutes] = useState("20");
  const [examDate, setExamDate] = useState("");
  const [weakestSkill, setWeakestSkill] = useState("FLUENCY");
  const [topics, setTopics] = useState<string[]>(["Technology", "Work", "Education"]);
  const [loading, setLoading] = useState(false);

  function toggleTopic(t: string) {
    setTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetBand: Number(targetBand),
          currentBandEst: Number(currentBandEst),
          dailyStudyMinutes: Number(dailyStudyMinutes),
          examDate: examDate ? new Date(examDate).toISOString() : null,
          weakestSkill,
          preferredTopics: topics,
          nativeLanguage: "vi",
        }),
      });
      if (!res.ok) {
        toast.error("Could not save your plan — please try again.");
        return;
      }
      toast.success("Your personalized plan is ready.");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/40 p-4 py-10">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Target className="size-5" />
          </div>
          <CardTitle className="text-xl">Let&apos;s build your plan</CardTitle>
          <CardDescription>A few questions so your daily missions target the right gaps.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Current estimated band</Label>
                <Select value={currentBandEst} onValueChange={setCurrentBandEst}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5"].map((b) => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Target band</Label>
                <Select value={targetBand} onValueChange={setTargetBand}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["6.5", "7", "7.5", "8", "8.5", "9"].map((b) => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Daily study time</Label>
                <Select value={dailyStudyMinutes} onValueChange={setDailyStudyMinutes}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["10", "15", "20", "30", "45", "60"].map((m) => (
                      <SelectItem key={m} value={m}>{m} min / day</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="examDate">Exam date (optional)</Label>
                <Input id="examDate" type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Which skill feels weakest right now?</Label>
              <Select value={weakestSkill} onValueChange={setWeakestSkill}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {WEAK_SKILLS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Topics you&apos;d like to focus on</Label>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => toggleTopic(t)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm transition-colors",
                      topics.includes(t)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-accent"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={loading} size="lg" className="mt-2">
              {loading ? "Building your plan…" : "Start my Band 8.0 mission"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
