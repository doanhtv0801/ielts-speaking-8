import { auth } from "@/auth";
import { getUserWithProfile } from "@/lib/data/profile";
import { getTodaySecondsSpoken, getRecentAttempts, getTopWeaknesses, getNextMission } from "@/lib/data/dashboard";
import { BandScoreCard } from "@/components/dashboard/band-score-card";
import { SkillScoreCard } from "@/components/dashboard/skill-score-card";
import { StreakCard } from "@/components/dashboard/streak-card";
import { WeaknessCard } from "@/components/dashboard/weakness-card";
import { MissionCard } from "@/components/dashboard/mission-card";
import { RecentScoresCard } from "@/components/dashboard/recent-scores-card";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const record = await getUserWithProfile(userId);
  const profile = record!.profile!;
  const firstName = (record!.user.name || record!.user.email).split(" ")[0];

  const [secondsToday, recentAttempts, weaknesses, mission] = await Promise.all([
    getTodaySecondsSpoken(userId),
    getRecentAttempts(userId),
    getTopWeaknesses(userId),
    getNextMission(userId, profile.preferredTopics),
  ]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {greeting()}, {firstName}.
        </h1>
        <p className="text-muted-foreground">Ready for today&apos;s speaking mission?</p>
      </div>

      <MissionCard missionNumber={mission.missionNumber} topicName={mission.topicName} questionId={mission.questionId} />

      <BandScoreCard current={profile.currentBandEst} target={profile.targetBand} />

      <SkillScoreCard
        scores={{
          fluency: profile.fluencyBandEst,
          lexical: profile.lexicalBandEst,
          grammar: profile.grammarBandEst,
          pronunciation: null,
        }}
      />

      <StreakCard
        currentStreak={profile.currentStreak}
        secondsToday={secondsToday}
        totalAnswers={profile.totalAnswers}
        totalWordsSpoken={profile.totalWordsSpoken}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <WeaknessCard weaknesses={weaknesses} />
        <RecentScoresCard rows={recentAttempts} />
      </div>
    </div>
  );
}
