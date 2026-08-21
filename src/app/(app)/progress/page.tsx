import { auth } from "@/auth";
import { getUserWithProfile } from "@/lib/data/profile";
import { getBandHistory } from "@/lib/data/progress";
import { getTopWeaknesses } from "@/lib/data/dashboard";
import { ProgressChart } from "@/components/progress/progress-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatSeconds } from "@/lib/utils";

function nextTarget(current: number, target: number): number {
  if (current >= target) return target;
  return Math.min(target, Math.round((current + 0.5) * 2) / 2);
}

export default async function ProgressPage() {
  const session = await auth();
  const userId = session!.user!.id!;
  const record = await getUserWithProfile(userId);
  const profile = record!.profile!;

  const [history, weaknesses] = await Promise.all([getBandHistory(userId), getTopWeaknesses(userId, 5)]);

  const next = nextTarget(profile.currentBandEst, profile.targetBand);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Progress</h1>
        <p className="text-muted-foreground">Your speaking data over time — not just scores, but the habit itself.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="py-4"><CardContent className="px-4"><p className="text-2xl font-semibold">{profile.currentStreak}</p><p className="text-xs text-muted-foreground">Day streak</p></CardContent></Card>
        <Card className="py-4"><CardContent className="px-4"><p className="text-2xl font-semibold">{formatSeconds(profile.totalSpeakingSeconds)}</p><p className="text-xs text-muted-foreground">Total speaking time</p></CardContent></Card>
        <Card className="py-4"><CardContent className="px-4"><p className="text-2xl font-semibold">{profile.totalAnswers}</p><p className="text-xs text-muted-foreground">Answers given</p></CardContent></Card>
        <Card className="py-4"><CardContent className="px-4"><p className="text-2xl font-semibold">{profile.totalWordsSpoken.toLocaleString()}</p><p className="text-xs text-muted-foreground">Words spoken</p></CardContent></Card>
      </div>

      <ProgressChart history={history} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Road to Band {profile.targetBand.toFixed(1)}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-2xl font-semibold">
            <span className="text-muted-foreground">{profile.currentBandEst.toFixed(1)}</span>
            <span className="text-muted-foreground">→</span>
            <span>{next.toFixed(1)}</span>
          </div>
          {weaknesses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Keep practicing — specific next steps will appear here.</p>
          ) : (
            <ul className="flex flex-col gap-1.5 text-sm">
              {weaknesses.map((w, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-status-good">✓</span> {w}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
