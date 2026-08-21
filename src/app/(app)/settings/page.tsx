import { auth } from "@/auth";
import { getUserWithProfile } from "@/lib/data/profile";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SignOutButton } from "@/components/settings/sign-out-button";

export default async function SettingsPage() {
  const session = await auth();
  const record = await getUserWithProfile(session!.user!.id!);
  const { user, profile } = record!;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span>{user.name}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{user.email}</span></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your plan</CardTitle>
          <CardDescription>Set during onboarding — used to personalize daily missions.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Target band</span><span>{profile?.targetBand.toFixed(1)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Current estimate</span><span>{profile?.currentBandEst.toFixed(1)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Daily study time</span><span>{profile?.dailyStudyMinutes} min</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Weakest skill (self-reported)</span><span>{profile?.weakestSkill ?? "—"}</span></div>
          <div className="flex justify-between flex-wrap gap-1"><span className="text-muted-foreground">Preferred topics</span>
            <span className="flex flex-wrap justify-end gap-1">
              {profile?.preferredTopics.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI configuration</CardTitle>
          <CardDescription>Server-side only — never exposed to the browser.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Evaluation provider</span><Badge variant="secondary">{process.env.AI_PROVIDER || "demo"}</Badge></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Speech-to-text</span><Badge variant="secondary">{process.env.STT_PROVIDER || "demo"}</Badge></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Text-to-speech</span><Badge variant="secondary">{process.env.TTS_PROVIDER || "browser"}</Badge></div>
        </CardContent>
      </Card>

      <SignOutButton />
    </div>
  );
}
